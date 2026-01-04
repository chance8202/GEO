/**
 * Analysis Engine - GEO 분석 파이프라인
 * 
 * 30개 질문 × 5개 LLM = 150회 API 호출 실행
 * - 병렬 처리로 속도 최적화
 * - Retrieved Top5 / Cited Top5 이중 지표 계산
 * - 노출률, 평균순위, 경쟁분석 집계
 */

import type {
    AnalysisConfig,
    AnalysisQueryResult,
    GeneratedQuery,
    LLMSearchResponse,
    LLMProvider,
    FullAnalysisResult,
    ModelPerformance,
    IntentPerformance,
    CompetitorAnalysis,
    TopDomain,
    SearchResult,
} from '@/types';

import { generateQueries } from './query-generator';
import { extractETLDPlusOne, isSameDomain, aggregateDomainStats } from './url-normalizer';
import {
    OpenAIClient,
    GeminiClient,
    ClaudeClient,
    PerplexityClient,
    GrokClient,
    LLMClient,
} from './llm-clients';

// LLM 클라이언트 팩토리
function createLLMClient(provider: LLMProvider): LLMClient {
    switch (provider) {
        case 'openai':
            return new OpenAIClient();
        case 'gemini':
            return new GeminiClient();
        case 'claude':
            return new ClaudeClient();
        case 'perplexity':
            return new PerplexityClient();
        case 'grok':
            return new GrokClient();
        default:
            throw new Error(`Unknown provider: ${provider}`);
    }
}

// 진행 상황 콜백 타입
export type ProgressCallback = (progress: {
    current: number;
    total: number;
    currentProvider?: LLMProvider;
    currentQuery?: string;
}) => void;

/**
 * 단일 질문에 대해 모든 LLM에 질의 실행
 */
async function executeQueryOnAllLLMs(
    query: GeneratedQuery,
    providers: LLMProvider[],
    config: AnalysisConfig,
    onProgress?: (provider: LLMProvider) => void
): Promise<LLMSearchResponse[]> {
    const results: LLMSearchResponse[] = [];

    // 병렬로 모든 LLM에 질의 (동시 요청 수 제한을 위해 5개씩)
    const clients = providers.map(p => ({
        provider: p,
        client: createLLMClient(p),
    }));

    const searchPromises = clients.map(async ({ provider, client }) => {
        onProgress?.(provider);

        try {
            const response = await client.searchQuery(query.query, {
                location: config.location,
                language: config.language,
                maxResults: 5,
                timeout: 60000,
            });

            // 타겟 도메인 매칭 업데이트
            const updateWithTargetDomain = (results: SearchResult[]): SearchResult[] => {
                return results.map(r => ({
                    ...r,
                    isTargetDomain: isSameDomain(r.domain, config.targetDomain),
                }));
            };

            return {
                ...response,
                retrievedResults: updateWithTargetDomain(response.retrievedResults),
                citedResults: updateWithTargetDomain(response.citedResults),
            };
        } catch (error) {
            return {
                provider,
                query: query.query,
                rawResponse: '',
                retrievedResults: [],
                citedResults: [],
                responseTimeMs: 0,
                timestamp: new Date(),
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    });

    const responses = await Promise.all(searchPromises);
    results.push(...responses);

    return results;
}

/**
 * 질문별 결과에서 타겟 도메인 노출 정보 추출
 */
function extractTargetDomainExposure(
    llmResults: LLMSearchResponse[],
    targetDomain: string
): AnalysisQueryResult['targetDomainExposure'] {
    return llmResults.map(result => {
        const retrievedRank = result.retrievedResults.find(r =>
            isSameDomain(r.domain, targetDomain)
        )?.rank ?? null;

        const citedRank = result.citedResults.find(r =>
            isSameDomain(r.domain, targetDomain)
        )?.rank ?? null;

        return {
            provider: result.provider,
            retrievedRank,
            citedRank,
            isExposed: retrievedRank !== null || citedRank !== null,
        };
    });
}

/**
 * 모델별 성과 집계
 */
function calculateModelPerformance(
    queryResults: AnalysisQueryResult[],
    providers: LLMProvider[]
): ModelPerformance[] {
    const providerDisplay: Record<LLMProvider, string> = {
        openai: 'GPT-4',
        gemini: 'Gemini',
        claude: 'Claude',
        perplexity: 'Perplexity',
        grok: 'Grok',
    };

    return providers.map(provider => {
        let retrievedExposureCount = 0;
        let citedExposureCount = 0;
        const retrievedRanks: number[] = [];
        const citedRanks: number[] = [];

        for (const qr of queryResults) {
            const exposure = qr.targetDomainExposure.find(e => e.provider === provider);
            if (exposure) {
                if (exposure.retrievedRank !== null) {
                    retrievedExposureCount++;
                    retrievedRanks.push(exposure.retrievedRank);
                }
                if (exposure.citedRank !== null) {
                    citedExposureCount++;
                    citedRanks.push(exposure.citedRank);
                }
            }
        }

        const totalQueries = queryResults.length;
        const retrievedExposureRate = (retrievedExposureCount / totalQueries) * 100;
        const citedExposureRate = (citedExposureCount / totalQueries) * 100;

        const avgRetrievedRank = retrievedRanks.length > 0
            ? retrievedRanks.reduce((a, b) => a + b, 0) / retrievedRanks.length
            : null;
        const avgCitedRank = citedRanks.length > 0
            ? citedRanks.reduce((a, b) => a + b, 0) / citedRanks.length
            : null;

        // 점수 계산: 노출률 + 순위 보너스
        let score = citedExposureRate;
        if (avgCitedRank !== null) {
            score += (5 - avgCitedRank) * 5; // 1위면 +20, 5위면 0
        }
        score = Math.min(100, Math.max(0, score));

        return {
            provider,
            displayName: providerDisplay[provider] as any,
            totalQueries,
            retrievedExposureCount,
            citedExposureCount,
            retrievedExposureRate,
            citedExposureRate,
            avgRetrievedRank,
            avgCitedRank,
            score: Math.round(score * 10) / 10,
        };
    });
}

/**
 * 의도별 성과 집계
 */
function calculateIntentPerformance(
    queryResults: AnalysisQueryResult[]
): IntentPerformance[] {
    const intentMap = new Map<string, {
        intentLabel: string;
        totalQueries: number;
        exposureCount: number;
        ranks: number[];
    }>();

    for (const qr of queryResults) {
        const intent = qr.query.intent;
        const intentLabel = qr.query.intentLabel;

        const existing = intentMap.get(intent) || {
            intentLabel,
            totalQueries: 0,
            exposureCount: 0,
            ranks: [],
        };

        existing.totalQueries++;

        // 하나라도 노출되었으면 카운트
        const isExposed = qr.targetDomainExposure.some(e => e.isExposed);
        if (isExposed) {
            existing.exposureCount++;
            // 최고 순위 기록
            const bestRank = Math.min(
                ...qr.targetDomainExposure
                    .filter(e => e.citedRank !== null)
                    .map(e => e.citedRank!)
            );
            if (isFinite(bestRank)) {
                existing.ranks.push(bestRank);
            }
        }

        intentMap.set(intent, existing);
    }

    return Array.from(intentMap.entries()).map(([intent, stats]) => ({
        intent: intent as any,
        intentLabel: stats.intentLabel,
        totalQueries: stats.totalQueries,
        exposureCount: stats.exposureCount,
        exposureRate: (stats.exposureCount / stats.totalQueries) * 100,
        avgRank: stats.ranks.length > 0
            ? stats.ranks.reduce((a, b) => a + b, 0) / stats.ranks.length
            : null,
    }));
}

/**
 * 경쟁 도메인 분석
 */
function analyzeCompetitors(
    queryResults: AnalysisQueryResult[],
    targetDomain: string,
    providers: LLMProvider[]
): CompetitorAnalysis[] {
    const domainStats = new Map<string, {
        mentions: number;
        ranks: number[];
        providerBreakdown: Map<LLMProvider, { mentions: number; ranks: number[] }>;
    }>();

    let totalMentions = 0;

    for (const qr of queryResults) {
        for (const llmResult of qr.llmResults) {
            // Cited 결과만 사용 (실제 노출)
            for (const result of llmResult.citedResults) {
                const domain = extractETLDPlusOne(result.url);
                if (!domain || isSameDomain(domain, targetDomain)) continue;

                totalMentions++;


                const existing = domainStats.get(domain) || {
                    mentions: 0,
                    ranks: [] as number[],
                    providerBreakdown: new Map<LLMProvider, { mentions: number; ranks: number[] }>(),
                };

                existing.mentions++;
                existing.ranks.push(result.rank);

                // Provider별 집계
                const providerStats = existing.providerBreakdown.get(llmResult.provider) || {
                    mentions: 0,
                    ranks: [] as number[],
                };
                providerStats.mentions++;
                providerStats.ranks.push(result.rank);
                existing.providerBreakdown.set(llmResult.provider, providerStats);

                domainStats.set(domain, existing);
            }
        }
    }

    // 상위 10개 경쟁 도메인 반환
    return Array.from(domainStats.entries())
        .map(([domain, stats]) => ({
            domain,
            totalMentions: stats.mentions,
            shareOfVoice: totalMentions > 0 ? (stats.mentions / totalMentions) * 100 : 0,
            avgRank: stats.ranks.reduce((a, b) => a + b, 0) / stats.ranks.length,
            modelBreakdown: providers.map(provider => {
                const ps = stats.providerBreakdown.get(provider);
                return {
                    provider,
                    mentions: ps?.mentions || 0,
                    avgRank: ps?.ranks.length
                        ? ps.ranks.reduce((a, b) => a + b, 0) / ps.ranks.length
                        : 0,
                };
            }),
        }))
        .sort((a, b) => b.totalMentions - a.totalMentions)
        .slice(0, 10);
}

/**
 * Top 도메인 분석 (자주 등장하는 플랫폼)
 */
function analyzeTopDomains(
    queryResults: AnalysisQueryResult[]
): TopDomain[] {
    const domainMap = new Map<string, {
        mentions: number;
        ranks: number[];
        providers: Set<LLMProvider>;
    }>();

    for (const qr of queryResults) {
        for (const llmResult of qr.llmResults) {
            for (const result of [...llmResult.retrievedResults, ...llmResult.citedResults]) {
                const domain = extractETLDPlusOne(result.url);
                if (!domain) continue;

                const existing = domainMap.get(domain) || {
                    mentions: 0,
                    ranks: [],
                    providers: new Set(),
                };

                existing.mentions++;
                existing.ranks.push(result.rank);
                existing.providers.add(llmResult.provider);

                domainMap.set(domain, existing);
            }
        }
    }

    return Array.from(domainMap.entries())
        .map(([domain, stats]) => ({
            domain,
            mentions: stats.mentions,
            avgRank: stats.ranks.reduce((a, b) => a + b, 0) / stats.ranks.length,
            providers: Array.from(stats.providers),
        }))
        .sort((a, b) => b.mentions - a.mentions)
        .slice(0, 20);
}

/**
 * GEO 점수 계산
 */
function calculateGEOScore(modelPerformance: ModelPerformance[]): number {
    // 가중 평균 (Perplexity와 Claude에 더 높은 가중치)
    const weights: Record<LLMProvider, number> = {
        openai: 0.2,
        gemini: 0.2,
        claude: 0.2,
        perplexity: 0.25,
        grok: 0.15,
    };

    let totalScore = 0;
    let totalWeight = 0;

    for (const perf of modelPerformance) {
        const weight = weights[perf.provider] || 0.2;
        totalScore += perf.score * weight;
        totalWeight += weight;
    }

    return Math.round((totalScore / totalWeight) * 10) / 10;
}

/**
 * 메인 분석 함수
 */
export async function runAnalysis(
    config: AnalysisConfig,
    onProgress?: ProgressCallback
): Promise<FullAnalysisResult> {
    const startTime = new Date();

    // 1. 질문 생성
    const queries = generateQueries(config.keyword).slice(0, config.queryCount);
    const providers = config.llmProviders;
    const totalCalls = queries.length * providers.length;

    let currentCall = 0;

    // 2. 모든 질문에 대해 LLM 질의 실행
    const queryResults: AnalysisQueryResult[] = [];

    for (const query of queries) {
        onProgress?.({
            current: currentCall,
            total: totalCalls,
            currentQuery: query.query,
        });

        const llmResults = await executeQueryOnAllLLMs(
            query,
            providers,
            config,
            (provider) => {
                currentCall++;
                onProgress?.({
                    current: currentCall,
                    total: totalCalls,
                    currentProvider: provider,
                    currentQuery: query.query,
                });
            }
        );

        const targetDomainExposure = extractTargetDomainExposure(
            llmResults,
            config.targetDomain
        );

        queryResults.push({
            query,
            llmResults,
            targetDomainExposure,
        });
    }

    // 3. 결과 집계
    const modelPerformance = calculateModelPerformance(queryResults, providers);
    const intentPerformance = calculateIntentPerformance(queryResults);
    const competitorAnalysis = analyzeCompetitors(queryResults, config.targetDomain, providers);
    const topDomains = analyzeTopDomains(queryResults);

    // 전체 노출률 계산
    let retrievedExposureCount = 0;
    let citedExposureCount = 0;

    for (const qr of queryResults) {
        if (qr.targetDomainExposure.some(e => e.retrievedRank !== null)) {
            retrievedExposureCount++;
        }
        if (qr.targetDomainExposure.some(e => e.citedRank !== null)) {
            citedExposureCount++;
        }
    }

    const geoScore = calculateGEOScore(modelPerformance);

    // 4. AI 인사이트 생성 (placeholder - 실제로는 LLM 호출)
    const aiInsight = generateInsightPlaceholder(
        config,
        modelPerformance,
        intentPerformance,
        competitorAnalysis
    );

    const completedTime = new Date();

    return {
        config,
        queries,
        queryResults,
        summary: {
            totalQueries: queries.length,
            totalLLMCalls: totalCalls,
            overallExposureRate: {
                retrieved: (retrievedExposureCount / queries.length) * 100,
                cited: (citedExposureCount / queries.length) * 100,
            },
            geoScore,
            modelPerformance,
            intentPerformance,
            competitorAnalysis,
            topDomains,
        },
        aiInsight,
        createdAt: startTime,
        completedAt: completedTime,
    };
}

/**
 * AI 인사이트 생성 (임시)
 */
function generateInsightPlaceholder(
    config: AnalysisConfig,
    modelPerformance: ModelPerformance[],
    intentPerformance: IntentPerformance[],
    competitorAnalysis: CompetitorAnalysis[]
): string {
    const bestModel = modelPerformance.reduce((a, b) => a.score > b.score ? a : b);
    const worstModel = modelPerformance.reduce((a, b) => a.score < b.score ? a : b);
    const topCompetitor = competitorAnalysis[0];

    const weakIntents = intentPerformance
        .filter(i => i.exposureRate < 30)
        .map(i => i.intentLabel);

    return `## ${config.keyword} GEO 분석 결과

### 핵심 발견
- **최고 성과 모델**: ${bestModel.displayName} (노출률 ${bestModel.citedExposureRate.toFixed(1)}%)
- **개선 필요 모델**: ${worstModel.displayName} (노출률 ${worstModel.citedExposureRate.toFixed(1)}%)
${topCompetitor ? `- **주요 경쟁 도메인**: ${topCompetitor.domain} (점유율 ${topCompetitor.shareOfVoice.toFixed(1)}%)` : ''}

### 취약 의도 카테고리
${weakIntents.length > 0 ? weakIntents.map(i => `- ${i}`).join('\n') : '- 전반적으로 양호한 노출률을 보이고 있습니다.'}

### 액션 플랜
1. **콘텐츠 보강**: 취약 의도 카테고리에 맞는 콘텐츠 발행
2. **리뷰 관리**: LLM이 자주 인용하는 플랫폼에서 긍정 리뷰 확보
3. **구조화 데이터**: FAQ 스키마, Restaurant 스키마 적용으로 LLM 인식률 향상`;
}

/**
 * 분석 API 키 검증
 */
export async function validateApiKeys(
    providers: LLMProvider[]
): Promise<Record<LLMProvider, boolean>> {
    const results: Record<string, boolean> = {};

    await Promise.all(
        providers.map(async (provider) => {
            const client = createLLMClient(provider);
            results[provider] = await client.validateApiKey();
        })
    );

    return results as Record<LLMProvider, boolean>;
}
