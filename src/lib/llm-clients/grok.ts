/**
 * Grok Client - xAI API with Search Tools
 * 
 * xAI의 Search Tools(Agentic tool calling)를 사용하여 웹 검색 결과 추출
 * - response.citations: 전체 인용 목록
 * - response.inline_citations: 본문 내 인라인 인용
 * 
 * @see https://docs.x.ai/docs/guides/search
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

interface GrokConfig extends LLMClientConfig {
    model?: string;
}

interface GrokCitation {
    url: string;
    title?: string;
    snippet?: string;
    position?: {
        start: number;
        end: number;
    };
}

interface GrokResponse {
    id: string;
    choices: {
        message: {
            role: string;
            content: string;
        };
        finish_reason: string;
    }[];
    citations?: GrokCitation[];
    inline_citations?: GrokCitation[];
    usage?: {
        prompt_tokens: number;
        completion_tokens: number;
    };
}

export class GrokClient implements LLMClient {
    readonly provider = 'grok' as const;
    private apiKey: string;
    private baseUrl: string;
    private model: string;
    private timeout: number;

    constructor(config?: Partial<GrokConfig>) {
        this.apiKey = config?.apiKey || getApiKey('grok') || '';
        this.baseUrl = config?.baseUrl || 'https://api.x.ai/v1';
        this.model = config?.model || 'grok-3';
        this.timeout = config?.timeout || 60000;
    }

    async validateApiKey(): Promise<boolean> {
        if (!this.apiKey) return false;

        try {
            const response = await fetchWithTimeout(
                `${this.baseUrl}/models`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                    },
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
            throw new LLMClientError('grok', 'API key not configured');
        }

        try {
            // Chat completions with web_search tool
            const requestBody: Record<string, unknown> = {
                model: this.model,
                messages: [{
                    role: 'user',
                    content: query,
                }],
                tools: [{
                    type: 'function',
                    function: {
                        name: 'web_search',
                        description: 'Search the web for current information',
                    },
                }],
                tool_choice: 'auto',
            };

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
                throw new LLMClientError('grok', `API error: ${error}`, response.status);
            }

            const data: GrokResponse = await response.json();
            const responseTime = Date.now() - startTime;

            // 응답 파싱
            const { rawResponse, retrievedResults, citedResults } = this.parseResponse(
                data,
                options?.maxResults || 5
            );

            return {
                provider: 'grok',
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
                provider: 'grok',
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
        data: GrokResponse,
        maxResults: number
    ): { rawResponse: string; retrievedResults: SearchResult[]; citedResults: SearchResult[] } {
        const rawResponse = data.choices?.[0]?.message?.content || '';
        const retrievedResults: SearchResult[] = [];
        const citedResults: SearchResult[] = [];

        // citations에서 전체 검색 결과 추출 (Retrieved)
        if (data.citations) {
            let rank = 1;
            for (const citation of data.citations) {
                if (rank > maxResults) break;
                retrievedResults.push(
                    createSearchResult(
                        rank++,
                        citation.title || '',
                        citation.url,
                        '',
                        citation.snippet
                    )
                );
            }
        }

        // inline_citations에서 실제 인용된 결과 추출 (Cited)
        if (data.inline_citations) {
            const uniqueUrls = new Set<string>();
            let rank = 1;

            for (const citation of data.inline_citations) {
                if (rank > maxResults) break;
                if (!uniqueUrls.has(citation.url)) {
                    uniqueUrls.add(citation.url);
                    citedResults.push(
                        createSearchResult(
                            rank++,
                            citation.title || '',
                            citation.url,
                            '',
                            citation.snippet
                        )
                    );
                }
            }
        }

        // inline_citations가 없으면 citations를 cited로도 사용
        if (citedResults.length === 0 && retrievedResults.length > 0) {
            return { rawResponse, retrievedResults, citedResults: retrievedResults };
        }

        return { rawResponse, retrievedResults, citedResults };
    }
}
