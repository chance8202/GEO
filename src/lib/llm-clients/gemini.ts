/**
 * Gemini Client - Google AI with google_search grounding
 * 
 * Gemini API의 google_search 도구를 사용하여 웹 검색 결과 추출
 * - groundingMetadata.groundingChunks: 웹 출처 (uri/title)
 * - groundingMetadata.groundingSupports: 본문-출처 매핑
 * 
 * @see https://ai.google.dev/gemini-api/docs/grounding
 */

import type { LLMSearchResponse, SearchResult } from '@/types';
import {
    LLMClient,
    LLMClientConfig,
    SearchOptions,
    createSearchResult,
    fetchWithTimeout,
    LLMClientError,
    getApiKey,
} from './index';

interface GeminiConfig extends LLMClientConfig {
    model?: string;
}

interface GroundingChunk {
    web?: {
        uri: string;
        title: string;
    };
}

interface GroundingMetadata {
    groundingChunks?: GroundingChunk[];
    groundingSupports?: {
        segment: { text: string };
        groundingChunkIndices: number[];
    }[];
    webSearchQueries?: string[];
}

interface GeminiResponse {
    candidates?: {
        content?: {
            parts?: { text: string }[];
        };
        groundingMetadata?: GroundingMetadata;
    }[];
}

export class GeminiClient implements LLMClient {
    readonly provider = 'gemini' as const;
    private apiKey: string;
    private baseUrl: string;
    private model: string;
    private timeout: number;

    constructor(config?: Partial<GeminiConfig>) {
        this.apiKey = config?.apiKey || getApiKey('gemini') || '';
        this.baseUrl = config?.baseUrl || 'https://generativelanguage.googleapis.com/v1beta';
        this.model = config?.model || 'gemini-2.0-flash';
        this.timeout = config?.timeout || 60000;
    }

    async validateApiKey(): Promise<boolean> {
        if (!this.apiKey) return false;

        try {
            const response = await fetchWithTimeout(
                `${this.baseUrl}/models?key=${this.apiKey}`,
                { method: 'GET' },
                10000
            );
            return response.ok;
        } catch {
            return false;
        }
    }

    async searchQuery(
        query: string,
        options?: SearchOptions
    ): Promise<LLMSearchResponse> {
        const startTime = Date.now();

        if (!this.apiKey) {
            throw new LLMClientError('gemini', 'API key not configured');
        }

        try {
            // generateContent with google_search grounding
            const requestBody = {
                contents: [{
                    parts: [{ text: query }]
                }],
                tools: [{
                    google_search: {}
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                },
            };

            const response = await fetchWithTimeout(
                `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                },
                this.timeout
            );

            if (!response.ok) {
                const error = await response.text();
                throw new LLMClientError('gemini', `API error: ${error}`, response.status);
            }

            const data: GeminiResponse = await response.json();
            const responseTime = Date.now() - startTime;

            // 응답 파싱
            const { rawResponse, retrievedResults, citedResults } = this.parseResponse(
                data,
                options?.maxResults || 5
            );

            return {
                provider: 'gemini',
                query,
                rawResponse,
                retrievedResults,
                citedResults,
                responseTimeMs: responseTime,
                timestamp: new Date(),
            };
        } catch (error) {
            if (error instanceof LLMClientError) throw error;

            return {
                provider: 'gemini',
                query,
                rawResponse: '',
                retrievedResults: [],
                citedResults: [],
                responseTimeMs: Date.now() - startTime,
                timestamp: new Date(),
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    private parseResponse(
        data: GeminiResponse,
        maxResults: number
    ): { rawResponse: string; retrievedResults: SearchResult[]; citedResults: SearchResult[] } {
        let rawResponse = '';
        const retrievedResults: SearchResult[] = [];
        const citedIndices = new Set<number>();

        const candidate = data.candidates?.[0];
        if (!candidate) {
            return { rawResponse, retrievedResults, citedResults: [] };
        }

        // 텍스트 추출
        if (candidate.content?.parts) {
            rawResponse = candidate.content.parts
                .map(p => p.text || '')
                .join('');
        }

        const metadata = candidate.groundingMetadata;
        if (!metadata) {
            return { rawResponse, retrievedResults, citedResults: [] };
        }

        // groundingChunks에서 URL 추출 (Retrieved)
        if (metadata.groundingChunks) {
            let rank = 1;
            for (const chunk of metadata.groundingChunks) {
                if (rank > maxResults) break;
                if (chunk.web?.uri) {
                    retrievedResults.push(
                        createSearchResult(rank++, chunk.web.title || '', chunk.web.uri, '')
                    );
                }
            }
        }

        // groundingSupports에서 실제 인용된 인덱스 추출 (Cited)
        if (metadata.groundingSupports) {
            for (const support of metadata.groundingSupports) {
                for (const idx of support.groundingChunkIndices || []) {
                    citedIndices.add(idx);
                }
            }
        }

        // Cited 결과 생성
        const citedResults: SearchResult[] = [];
        let citedRank = 1;
        for (const idx of citedIndices) {
            if (citedRank > maxResults) break;
            const chunk = metadata.groundingChunks?.[idx];
            if (chunk?.web?.uri) {
                citedResults.push(
                    createSearchResult(citedRank++, chunk.web.title || '', chunk.web.uri, '')
                );
            }
        }

        return { rawResponse, retrievedResults, citedResults };
    }
}
