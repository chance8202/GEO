/**
 * Claude Client - Messages API with web_search tool
 * 
 * Claude의 web_search 도구를 사용하여 웹 검색 결과 추출
 * - web_search_tool_result: 검색 결과 리스트
 * - user_location: 지역 로컬라이징
 * 
 * @see https://docs.anthropic.com/en/docs/build-with-claude/tool-use/web-search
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

interface ClaudeConfig extends LLMClientConfig {
    model?: string;
}

interface WebSearchResult {
    url: string;
    title: string;
    snippet?: string;
    page_age?: string;
}

interface ClaudeContentBlock {
    type: string;
    text?: string;
    tool_use?: {
        id: string;
        name: string;
        input: Record<string, unknown>;
    };
    tool_result?: {
        tool_use_id: string;
        content: WebSearchResult[];
    };
}

interface ClaudeResponse {
    id: string;
    content: ClaudeContentBlock[];
    stop_reason: string;
    usage?: {
        input_tokens: number;
        output_tokens: number;
    };
}

export class ClaudeClient implements LLMClient {
    readonly provider = 'claude' as const;
    private apiKey: string;
    private baseUrl: string;
    private model: string;
    private timeout: number;

    constructor(config?: Partial<ClaudeConfig>) {
        this.apiKey = config?.apiKey || getApiKey('claude') || '';
        this.baseUrl = config?.baseUrl || 'https://api.anthropic.com/v1';
        this.model = config?.model || 'claude-sonnet-4-20250514';
        this.timeout = config?.timeout || 60000;
    }

    async validateApiKey(): Promise<boolean> {
        if (!this.apiKey) return false;

        try {
            // Claude doesn't have a simple validate endpoint, so we try a minimal request
            const response = await fetchWithTimeout(
                `${this.baseUrl}/messages`,
                {
                    method: 'POST',
                    headers: {
                        'x-api-key': this.apiKey,
                        'anthropic-version': '2023-06-01',
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: this.model,
                        max_tokens: 10,
                        messages: [{ role: 'user', content: 'Hi' }],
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
            throw new LLMClientError('claude', 'API key not configured');
        }

        try {
            // Messages API with web_search tool
            const requestBody: Record<string, unknown> = {
                model: this.model,
                max_tokens: 4096,
                tools: [{
                    type: 'web_search_20250305',
                    name: 'web_search',
                }],
                messages: [{
                    role: 'user',
                    content: query,
                }],
            };

            // 지역 설정
            if (options?.location) {
                requestBody.metadata = {
                    user_location: {
                        city: options.location.split(',')[0]?.trim(),
                        country: options.location.split(',')[1]?.trim() || 'South Korea',
                    },
                };
            }

            const response = await fetchWithTimeout(
                `${this.baseUrl}/messages`,
                {
                    method: 'POST',
                    headers: {
                        'x-api-key': this.apiKey,
                        'anthropic-version': '2023-06-01',
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                },
                this.timeout
            );

            if (!response.ok) {
                const error = await response.text();
                throw new LLMClientError('claude', `API error: ${error}`, response.status);
            }

            const data: ClaudeResponse = await response.json();
            const responseTime = Date.now() - startTime;

            // 응답 파싱
            const { rawResponse, retrievedResults, citedResults } = this.parseResponse(
                data,
                options?.maxResults || 5
            );

            return {
                provider: 'claude',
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
                provider: 'claude',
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
        data: ClaudeResponse,
        maxResults: number
    ): { rawResponse: string; retrievedResults: SearchResult[]; citedResults: SearchResult[] } {
        let rawResponse = '';
        const retrievedResults: SearchResult[] = [];
        const citedUrls = new Set<string>();

        for (const block of data.content || []) {
            // 텍스트 블록
            if (block.type === 'text' && block.text) {
                rawResponse += block.text;

                // 텍스트에서 URL 추출 (인용으로 간주)
                const urlRegex = /https?:\/\/[^\s\])"']+/g;
                const matches = block.text.match(urlRegex);
                if (matches) {
                    matches.forEach(url => citedUrls.add(url));
                }
            }

            // web_search 결과 블록
            if (block.type === 'tool_result' && block.tool_result?.content) {
                let rank = 1;
                for (const result of block.tool_result.content) {
                    if (rank > maxResults) break;
                    retrievedResults.push(
                        createSearchResult(rank++, result.title, result.url, '', result.snippet)
                    );
                }
            }
        }

        // Cited 결과 생성 (텍스트에서 추출된 URL)
        const citedResults: SearchResult[] = [];
        let citedRank = 1;
        for (const url of citedUrls) {
            if (citedRank > maxResults) break;
            citedResults.push(
                createSearchResult(citedRank++, '', url, '')
            );
        }

        return { rawResponse, retrievedResults, citedResults };
    }
}
