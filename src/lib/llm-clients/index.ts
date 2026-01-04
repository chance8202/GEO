/**
 * LLM Client Base Interface
 * 
 * 5개 LLM의 웹검색 API를 통합하는 공통 인터페이스
 * - OpenAI (Responses API + web_search)
 * - Gemini (google_search grounding)
 * - Claude (Messages API + web_search tool)
 * - Perplexity (Chat Completions + search_results)
 * - Grok (xAI Search Tools)
 */

import type { LLMProvider, LLMSearchResponse, SearchResult } from '@/types';

// 각 LLM 클라이언트가 구현해야 하는 인터페이스
export interface LLMClient {
    provider: LLMProvider;

    /**
     * 웹검색 포함 질의 실행
     */
    searchQuery(
        query: string,
        options?: SearchOptions
    ): Promise<LLMSearchResponse>;

    /**
     * API 키 유효성 확인
     */
    validateApiKey(): Promise<boolean>;
}

// 검색 옵션
export interface SearchOptions {
    location?: string;          // 지역 설정 (예: "Seoul, South Korea")
    language?: string;          // 언어 설정 (예: "ko")
    maxResults?: number;        // 최대 결과 수 (기본 5)
    timeout?: number;           // 타임아웃 (ms)
}

// LLM 클라이언트 생성을 위한 설정
export interface LLMClientConfig {
    apiKey: string;
    baseUrl?: string;
    timeout?: number;
    maxRetries?: number;
}

// URL 정규화 유틸리티 함수
export function normalizeUrl(url: string): string {
    try {
        const parsed = new URL(url);
        // UTM 파라미터 제거
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(param => {
            parsed.searchParams.delete(param);
        });
        // 트래킹 파라미터 제거
        ['ref', 'fbclid', 'gclid', 'msclkid'].forEach(param => {
            parsed.searchParams.delete(param);
        });
        return parsed.toString();
    } catch {
        return url;
    }
}

// 도메인 추출 (eTLD+1)
export function extractDomain(url: string): string {
    try {
        const parsed = new URL(url);
        let hostname = parsed.hostname;

        // m. 모바일 서브도메인 제거
        if (hostname.startsWith('m.')) {
            hostname = hostname.slice(2);
        }
        // www. 제거
        if (hostname.startsWith('www.')) {
            hostname = hostname.slice(4);
        }

        return hostname;
    } catch {
        return url;
    }
}

// SearchResult 생성 헬퍼
export function createSearchResult(
    rank: number,
    title: string,
    url: string,
    targetDomain: string,
    snippet?: string
): SearchResult {
    const domain = extractDomain(url);
    const normalizedTargetDomain = extractDomain(targetDomain.startsWith('http') ? targetDomain : `https://${targetDomain}`);

    return {
        rank,
        title,
        url: normalizeUrl(url),
        domain,
        snippet,
        isTargetDomain: domain === normalizedTargetDomain || domain.endsWith(`.${normalizedTargetDomain}`),
    };
}

// 기본 HTTP 요청 유틸리티
export async function fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeout: number = 30000
): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });
        return response;
    } finally {
        clearTimeout(id);
    }
}

// 에러 타입
export class LLMClientError extends Error {
    constructor(
        public provider: LLMProvider,
        message: string,
        public statusCode?: number,
        public originalError?: unknown
    ) {
        super(`[${provider}] ${message}`);
        this.name = 'LLMClientError';
    }
}

// 환경변수에서 API 키 가져오기
export function getApiKey(provider: LLMProvider): string | undefined {
    const envKeys: Record<LLMProvider, string> = {
        openai: 'OPENAI_API_KEY',
        gemini: 'GOOGLE_AI_API_KEY',
        claude: 'ANTHROPIC_API_KEY',
        perplexity: 'PERPLEXITY_API_KEY',
        grok: 'XAI_API_KEY',
    };

    return process.env[envKeys[provider]];
}

// 모든 LLM 클라이언트 초기화
export { OpenAIClient } from './openai';
export { GeminiClient } from './gemini';
export { ClaudeClient } from './claude';
export { PerplexityClient } from './perplexity';
export { GrokClient } from './grok';
