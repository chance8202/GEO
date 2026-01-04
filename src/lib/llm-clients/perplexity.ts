/**
 * Perplexity Client - Chat Completions API with search_results
 * 
 * Perplexity API는 기본적으로 검색 결과를 포함한 응답 반환
 * - search_results: title/url/date 배열
 * - citations: 자동 반환
 * 
 * @see https://docs.perplexity.ai/reference/post_chat_completions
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

interface PerplexityConfig extends LLMClientConfig {
    model?: string;
}

interface PerplexitySearchResult {
    title: string;
    url: string;
    snippet?: string;
    date?: string;
}

interface PerplexityResponse {
    id: string;
    choices: {
        message: {
            role: string;
            content: string;
        };
        finish_reason: string;
    }[];
    citations?: string[];
    search_results?: PerplexitySearchResult[];
    usage?: {
        prompt_tokens: number;
        completion_tokens: number;
    };
}

export class PerplexityClient implements LLMClient {
    readonly provider = 'perplexity' as const;
    private apiKey: string;
    private baseUrl: string;
    private model: string;
    private timeout: number;

    constructor(config?: Partial<PerplexityConfig>) {
        this.apiKey = config?.apiKey || getApiKey('perplexity') || '';
        this.baseUrl = config?.baseUrl || 'https://api.perplexity.ai';
        this.model = config?.model || 'sonar';
        this.timeout = config?.timeout || 60000;
    }

    async validateApiKey(): Promise<boolean> {
        if (!this.apiKey) return false;

        try {
            // Perplexity doesn't have a validate endpoint, try minimal request
            const response = await fetchWithTimeout(
                `${this.baseUrl}/chat/completions`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: this.model,
                        messages: [{ role: 'user', content: 'test' }],
                        max_tokens: 10,
                    }),
                },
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
            throw new LLMClientError('perplexity', 'API key not configured');
        }

        try {
            const requestBody: Record<string, unknown> = {
                model: this.model,
                messages: [{
                    role: 'user',
                    content: query,
                }],
                search_mode: 'web',           // web search 모드
                return_citations: true,       // citations 반환
                return_related_questions: false,
            };

            // 언어 설정
            if (options?.language) {
                requestBody.search_recency_filter = 'month';
            }

            const response = await fetchWithTimeout(
                `${this.baseUrl}/chat/completions`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                },
                this.timeout
            );

            if (!response.ok) {
                const error = await response.text();
                throw new LLMClientError('perplexity', `API error: ${error}`, response.status);
            }

            const data: PerplexityResponse = await response.json();
            const responseTime = Date.now() - startTime;

            // 응답 파싱
            const { rawResponse, retrievedResults, citedResults } = this.parseResponse(
                data,
                options?.maxResults || 5
            );

            return {
                provider: 'perplexity',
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
                provider: 'perplexity',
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
        data: PerplexityResponse,
        maxResults: number
    ): { rawResponse: string; retrievedResults: SearchResult[]; citedResults: SearchResult[] } {
        const rawResponse = data.choices?.[0]?.message?.content || '';
        const retrievedResults: SearchResult[] = [];
        const citedResults: SearchResult[] = [];

        // search_results에서 Retrieved 결과 추출
        if (data.search_results) {
            let rank = 1;
            for (const result of data.search_results) {
                if (rank > maxResults) break;
                retrievedResults.push(
                    createSearchResult(rank++, result.title, result.url, '', result.snippet)
                );
            }
        }

        // citations에서 Cited 결과 추출
        if (data.citations) {
            let rank = 1;
            for (const url of data.citations) {
                if (rank > maxResults) break;
                citedResults.push(
                    createSearchResult(rank++, '', url, '')
                );
            }
        }

        return { rawResponse, retrievedResults, citedResults };
    }
}
