/**
 * OpenAI Client - Responses API with web_search tool
 * 
 * OpenAI의 web_search 도구를 사용하여 웹 검색 결과와 인용을 추출
 * - annotations.url_citation: 인용된 URL 정보
 * - sources: 전체 참고 URL 리스트
 * 
 * @see https://platform.openai.com/docs/api-reference/responses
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

interface OpenAIConfig extends LLMClientConfig {
    model?: string;
}

interface OpenAIResponseContent {
    type: string;
    text?: string;
    annotations?: {
        type: string;
        url?: string;
        title?: string;
        start_index?: number;
        end_index?: number;
    }[];
}

interface OpenAIResponse {
    id: string;
    output: {
        type: string;
        content?: OpenAIResponseContent[];
    }[];
    usage?: {
        input_tokens: number;
        output_tokens: number;
    };
}

export class OpenAIClient implements LLMClient {
    readonly provider = 'openai' as const;
    private apiKey: string;
    private baseUrl: string;
    private model: string;
    private timeout: number;

    constructor(config?: Partial<OpenAIConfig>) {
        this.apiKey = config?.apiKey || getApiKey('openai') || '';
        this.baseUrl = config?.baseUrl || 'https://api.openai.com/v1';
        this.model = config?.model || 'gpt-4o';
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
            throw new LLMClientError('openai', 'API key not configured');
        }

        try {
            // Responses API with web_search tool
            const requestBody = {
                model: this.model,
                tools: [{ type: 'web_search' }],
                input: query,
                ...(options?.location && {
                    user_location: {
                        type: 'approximate',
                        city: options.location.split(',')[0]?.trim(),
                        country: options.location.split(',')[1]?.trim() || 'South Korea',
                    },
                }),
            };

            const response = await fetchWithTimeout(
                `${this.baseUrl}/responses`,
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
                throw new LLMClientError('openai', `API error: ${error}`, response.status);
            }

            const data: OpenAIResponse = await response.json();
            const responseTime = Date.now() - startTime;

            // 응답 파싱
            const { rawResponse, citedResults } = this.parseResponse(data, options?.maxResults || 5);

            return {
                provider: 'openai',
                query,
                rawResponse,
                retrievedResults: [], // OpenAI는 retrieved/cited 구분이 명확하지 않음
                citedResults,
                responseTimeMs: responseTime,
                timestamp: new Date(),
            };
        } catch (error) {
            if (error instanceof LLMClientError) throw error;

            return {
                provider: 'openai',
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
        data: OpenAIResponse,
        maxResults: number
    ): { rawResponse: string; citedResults: SearchResult[] } {
        let rawResponse = '';
        const citedUrls: Map<string, { title: string; url: string }> = new Map();

        // output 배열에서 텍스트와 인용 추출
        for (const output of data.output || []) {
            if (output.type === 'message' && output.content) {
                for (const content of output.content) {
                    if (content.type === 'text' && content.text) {
                        rawResponse += content.text;
                    }

                    // url_citation 추출
                    if (content.annotations) {
                        for (const annotation of content.annotations) {
                            if (annotation.type === 'url_citation' && annotation.url) {
                                citedUrls.set(annotation.url, {
                                    title: annotation.title || '',
                                    url: annotation.url,
                                });
                            }
                        }
                    }
                }
            }
        }

        // URL을 순위로 변환 (등장 순서)
        const citedResults: SearchResult[] = [];
        let rank = 1;

        for (const [url, info] of citedUrls) {
            if (rank > maxResults) break;

            citedResults.push(
                createSearchResult(rank++, info.title, url, '')
            );
        }

        return { rawResponse, citedResults };
    }
}
