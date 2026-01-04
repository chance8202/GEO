// User & Organization Types
export interface User {
    id: string;
    email: string;
    companyName: string;
    planType: 'FREE' | 'PRO' | 'AGENCY';
    createdAt: Date;
}

// Project Types
export interface Project {
    id: string;
    userId: string;
    projectName: string;
    targetDomain: string;
    targetName: string;
    createdAt: Date;
}

// Keyword Types
export interface Keyword {
    id: string;
    projectId: string;
    mainKeyword: string;
    createdAt: Date;
}

// Analysis Types
export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface AnalysisReport {
    id: string;
    keywordId: string;
    mainKeyword: string;
    targetDomain: string;
    status: AnalysisStatus;
    geoScore: number | null;
    exposureRate: number | null;
    progress: number;
    total: number;
    aiInsight: string | null;
    createdAt: Date;
    completedAt?: Date;
}

// Query Types
export type IntentType = 'INFORMATION' | 'COMMERCIAL' | 'NAVIGATIONAL' | 'LOCAL';

export interface ExpandedQuery {
    id: string;
    reportId: string;
    queryText: string;
    intentType: IntentType;
}

// LLM Types
export type LLMType = 'GPT-4' | 'Gemini' | 'Perplexity' | 'Claude' | 'Grok';

export interface RankedBusiness {
    rank: number;
    name: string;
    url?: string;
    mentions?: string;
}

export interface LLMResponse {
    id: string;
    queryId: string;
    llmModel: LLMType;
    rawAnswer: string;
    parsedRankings: RankedBusiness[];
    myRank: number | null;
    responseTimeMs: number;
    createdAt: Date;
}

// GEO Scoring Types
export interface GEOScore {
    totalScore: number;
    modelScores: {
        model: LLMType;
        score: number;
        weight: number;
        exposureCount: number;
        avgRank: number | null;
    }[];
    intentScores: {
        intent: IntentType;
        score: number;
        exposureRate: number;
    }[];
}

// Chart Data Types
export interface LLMChartData {
    model: LLMType;
    mentions: number;
    avgRank: number;
    score: number;
}

export interface TimeSeriesData {
    date: string;
    geoScore: number;
    exposureRate: number;
}

// Competitor Types
export interface Competitor {
    name: string;
    domain?: string;
    totalMentions: number;
    avgRank: number;
    geoScore: number;
    modelBreakdown: {
        model: LLMType;
        mentions: number;
        avgRank: number;
    }[];
}

// API Response Types
export interface AnalysisStartResponse {
    jobId: string;
    status: 'accepted';
}

export interface AnalysisStatusResponse {
    progress: number;
    total: number;
    status: AnalysisStatus;
    currentModel?: LLMType;
    currentQuery?: string;
}

export interface AnalysisReportResponse extends AnalysisReport {
    geoDetails: GEOScore;
    chartData: LLMChartData[];
    queries: ExpandedQuery[];
    results: QueryResult[];
    competitors: Competitor[];
}

export interface QueryResult {
    query: ExpandedQuery;
    responses: LLMResponse[];
    myExposure: {
        model: LLMType;
        rank: number | null;
        mentioned: boolean;
    }[];
}

// Form Types
export interface AnalysisFormData {
    keyword: string;
    targetDomain: string;
    targetName: string;
    location?: string;
    language?: string;
    competitorDomains?: string[];
}

// ============================================
// GEO Service Core Types (Phase 1)
// ============================================

// Analysis Configuration
export interface AnalysisConfig {
    keyword: string;
    targetDomain: string;
    targetName: string;
    location: string;
    language: string;
    competitorDomains: string[];
    queryCount: number;
    llmProviders: LLMProvider[];
}

// LLM Provider Types
export type LLMProvider = 'openai' | 'gemini' | 'claude' | 'perplexity' | 'grok';

export const LLM_PROVIDER_DISPLAY: Record<LLMProvider, LLMType> = {
    openai: 'GPT-4',
    gemini: 'Gemini',
    claude: 'Claude',
    perplexity: 'Perplexity',
    grok: 'Grok',
};

// Generated Query Types (30 queries with intent/persona)
export type QueryIntent =
    | 'explore-best'      // 탐색-베스트
    | 'explore-value'     // 탐색-가성비
    | 'explore-date'      // 탐색-데이트
    | 'explore-family'    // 탐색-가족
    | 'explore-solo'      // 탐색-혼밥
    | 'condition-parking' // 조건-주차
    | 'condition-reservation' // 조건-예약
    | 'condition-room'    // 조건-룸
    | 'condition-pet'     // 조건-반려동물
    | 'condition-vegan'   // 조건-비건
    | 'menu-meat'         // 메뉴-고기
    | 'menu-japanese'     // 메뉴-일식
    | 'menu-chinese'      // 메뉴-중식
    | 'menu-korean'       // 메뉴-한식
    | 'menu-western'      // 메뉴-양식
    | 'menu-snack'        // 메뉴-분식
    | 'menu-cafe'         // 메뉴-카페
    | 'menu-bar'          // 메뉴-술집
    | 'time-lunch'        // 시간-점심
    | 'time-dinner'       // 시간-저녁
    | 'time-late'         // 시간-야식
    | 'compare-review'    // 비교-리뷰
    | 'compare-local'     // 비교-현지인픽
    | 'compare-waiting'   // 비교-웨이팅
    | 'compare-vsvs'      // 비교-가성비vs분위기
    | 'action-course'     // 실행-코스
    | 'action-map'        // 실행-지도
    | 'action-reservation'// 실행-예약
    | 'trend-new'         // 트렌드-신상
    | 'problem-avoid';    // 문제해결-실패회피

export type QueryPersona =
    | 'first-visit'       // 첫 방문
    | 'office-worker'     // 직장인
    | 'couple'            // 커플
    | 'family'            // 가족
    | 'solo'              // 혼밥러
    | 'driver'            // 자차
    | 'organizer'         // 모임 총무
    | 'business'          // 회식
    | 'pet-owner'         // 애견동반
    | 'vegetarian'        // 채식
    | 'meat-lover'        // 고기러버
    | 'trend-seeker'      // 트렌드
    | 'careful'           // 신중파
    | 'time-limited';     // 시간없음

export interface GeneratedQuery {
    id: string;
    intent: QueryIntent;
    persona: QueryPersona;
    query: string;
    intentLabel: string;   // 한글 라벨 (예: "탐색-베스트")
    personaLabel: string;  // 한글 라벨 (예: "첫 방문")
}

// Search Result Types (Retrieved/Cited)
export interface SearchResult {
    rank: number;
    title: string;
    url: string;
    domain: string;        // eTLD+1 추출된 도메인
    snippet?: string;
    isTargetDomain: boolean;
}

export type SearchResultType = 'retrieved' | 'cited';

// LLM Web Search Response (표준화된 응답)
export interface LLMSearchResponse {
    provider: LLMProvider;
    query: string;
    rawResponse: string;
    retrievedResults: SearchResult[];  // 검색 도구가 반환한 결과
    citedResults: SearchResult[];      // 답변에 인용된 결과
    responseTimeMs: number;
    timestamp: Date;
    error?: string;
}

// Analysis Query Result (각 질문별 결과)
export interface AnalysisQueryResult {
    query: GeneratedQuery;
    llmResults: LLMSearchResponse[];
    targetDomainExposure: {
        provider: LLMProvider;
        retrievedRank: number | null;   // Retrieved Top5에서의 순위
        citedRank: number | null;       // Cited Top5에서의 순위
        isExposed: boolean;
    }[];
}

// Model Performance Summary
export interface ModelPerformance {
    provider: LLMProvider;
    displayName: LLMType;
    totalQueries: number;
    retrievedExposureCount: number;
    citedExposureCount: number;
    retrievedExposureRate: number;      // Retrieved Top5 노출률
    citedExposureRate: number;          // Cited Top5 노출률
    avgRetrievedRank: number | null;
    avgCitedRank: number | null;
    score: number;
}

// Intent Performance Summary
export interface IntentPerformance {
    intent: QueryIntent;
    intentLabel: string;
    totalQueries: number;
    exposureCount: number;
    exposureRate: number;
    avgRank: number | null;
}

// Competitor Analysis
export interface CompetitorAnalysis {
    domain: string;
    name?: string;
    totalMentions: number;
    shareOfVoice: number;              // 전체 대비 점유율
    avgRank: number;
    modelBreakdown: {
        provider: LLMProvider;
        mentions: number;
        avgRank: number;
    }[];
}

// Top Domain (자주 등장하는 도메인)
export interface TopDomain {
    domain: string;
    mentions: number;
    avgRank: number;
    providers: LLMProvider[];
}

// Full Analysis Result
export interface FullAnalysisResult {
    config: AnalysisConfig;
    queries: GeneratedQuery[];
    queryResults: AnalysisQueryResult[];
    summary: {
        totalQueries: number;
        totalLLMCalls: number;
        overallExposureRate: {
            retrieved: number;
            cited: number;
        };
        geoScore: number;
        modelPerformance: ModelPerformance[];
        intentPerformance: IntentPerformance[];
        competitorAnalysis: CompetitorAnalysis[];
        topDomains: TopDomain[];
    };
    aiInsight: string;
    createdAt: Date;
    completedAt: Date;
}

// Analysis Job (백그라운드 작업)
export interface AnalysisJob {
    id: string;
    config: AnalysisConfig;
    status: AnalysisStatus;
    progress: {
        current: number;
        total: number;
        currentProvider?: LLMProvider;
        currentQuery?: string;
    };
    result?: FullAnalysisResult;
    error?: string;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// 광고대행사 멀티 클라이언트 관리 시스템
// ============================================

// 클라이언트 상태
export type ClientStatus = 'ACTIVE' | 'PAUSED' | 'ARCHIVED';

// 계약 유형
export type ContractType = 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'PROJECT';

// 클라이언트 (광고주)
export interface Client {
    id: string;
    companyName: string;           // 회사명
    brandName: string;             // 브랜드명
    industry: string;              // 업종
    primaryDomain: string;         // 주요 도메인
    additionalDomains: string[];   // 추가 도메인
    contactName: string;           // 담당자명
    contactEmail: string;          // 담당자 이메일
    contactPhone?: string;         // 담당자 전화
    status: ClientStatus;
    contractType: ContractType;
    contractStartDate: Date;
    contractEndDate?: Date;
    monthlyBudget?: number;        // 월 예산
    notes?: string;                // 메모
    tags: string[];                // 태그 (업종, 지역 등)
    createdAt: Date;
    updatedAt: Date;
}

// 클라이언트별 프로젝트 (키워드 그룹)
export interface ClientProject {
    id: string;
    clientId: string;
    projectName: string;           // 프로젝트명 (예: "강남 맛집 캠페인")
    description?: string;
    targetDomain: string;
    targetName: string;
    keywords: TrackedKeyword[];
    status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
    startDate: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

// 추적 키워드
export interface TrackedKeyword {
    id: string;
    projectId: string;
    keyword: string;
    location: string;
    language: string;
    trackingEnabled: boolean;
    trackingFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    lastAnalyzedAt?: Date;
    currentGeoScore?: number;
    scoreChange7d?: number;        // 7일 대비 변화
    scoreChange30d?: number;       // 30일 대비 변화
    createdAt: Date;
}

// ============================================
// 일자별/기간별 순위 추적
// ============================================

// 순위 기록 (일자별)
export interface RankHistory {
    id: string;
    keywordId: string;
    date: Date;
    geoScore: number;
    modelScores: {
        provider: LLMProvider;
        displayName: string;
        score: number;
        exposureRate: number;
        avgRank: number | null;
    }[];
    exposureRate: {
        retrieved: number;
        cited: number;
    };
    topCompetitors: {
        domain: string;
        score: number;
        rank: number;
    }[];
    analysisId?: string;           // 연결된 분석 ID
}

// 순위 트렌드 (기간별 집계)
export interface RankTrend {
    keywordId: string;
    keyword: string;
    period: '7D' | '30D' | '90D';
    startDate: Date;
    endDate: Date;
    dataPoints: {
        date: Date;
        geoScore: number;
        exposureRate: number;
    }[];
    summary: {
        avgScore: number;
        minScore: number;
        maxScore: number;
        scoreChange: number;        // 시작 대비 변화
        trendDirection: 'UP' | 'DOWN' | 'STABLE';
    };
    modelTrends: {
        provider: LLMProvider;
        avgScore: number;
        scoreChange: number;
        trendDirection: 'UP' | 'DOWN' | 'STABLE';
    }[];
}

// 순위 알림
export interface RankAlert {
    id: string;
    keywordId: string;
    clientId: string;
    type: 'SCORE_UP' | 'SCORE_DOWN' | 'NEW_COMPETITOR' | 'EXPOSURE_CHANGE';
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    title: string;
    message: string;
    data: Record<string, any>;
    isRead: boolean;
    createdAt: Date;
}

// ============================================
// 전문 분석 리포트 구조
// ============================================

// SWOT 분석
export interface SWOTAnalysis {
    strengths: {
        title: string;
        description: string;
        evidence: string[];
    }[];
    weaknesses: {
        title: string;
        description: string;
        recommendations: string[];
    }[];
    opportunities: {
        title: string;
        description: string;
        actions: string[];
    }[];
    threats: {
        title: string;
        description: string;
        mitigations: string[];
    }[];
}

// 기간 대비 분석
export interface PeriodComparison {
    currentPeriod: { start: Date; end: Date };
    previousPeriod: { start: Date; end: Date };
    geoScore: {
        current: number;
        previous: number;
        change: number;
        changePercent: number;
    };
    exposureRate: {
        current: number;
        previous: number;
        change: number;
    };
    modelChanges: {
        provider: LLMProvider;
        displayName: string;
        currentScore: number;
        previousScore: number;
        change: number;
        insight: string;
    }[];
    intentChanges: {
        intent: string;
        intentLabel: string;
        currentRate: number;
        previousRate: number;
        change: number;
    }[];
}

// 경쟁사 벤치마킹 상세
export interface CompetitorBenchmark {
    competitor: {
        domain: string;
        name?: string;
    };
    comparison: {
        metric: string;
        ourValue: number;
        theirValue: number;
        difference: number;
        winner: 'US' | 'THEM' | 'TIE';
    }[];
    modelComparison: {
        provider: LLMProvider;
        ourScore: number;
        theirScore: number;
        gap: number;
    }[];
    insights: string[];
    recommendedActions: string[];
}

// 액션 플랜 (우선순위 포함)
export interface ActionPlan {
    id: string;
    category: 'CONTENT' | 'TECHNICAL' | 'PLATFORM' | 'REVIEW' | 'COMPETITOR';
    title: string;
    description: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
    estimatedTime: string;          // 예: "1-2주"
    targetModels?: LLMProvider[];   // 관련 LLM 모델
    targetIntents?: string[];       // 관련 검색 의도
    status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
    dueDate?: Date;
    completedAt?: Date;
}

// 전문 리포트 (광고주 제출용)
export interface ProfessionalReport {
    id: string;
    clientId: string;
    projectId: string;
    keywordId: string;
    title: string;
    reportType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ADHOC';
    period: { start: Date; end: Date };

    // 섹션들
    executiveSummary: string;
    swotAnalysis: SWOTAnalysis;
    periodComparison?: PeriodComparison;
    competitorBenchmarks: CompetitorBenchmark[];
    modelAnalysis: ModelPerformance[];
    intentAnalysis: IntentPerformance[];
    actionPlans: ActionPlan[];
    appendix?: string;              // 부록 (상세 데이터)

    // 메타
    generatedAt: Date;
    generatedBy: string;            // 생성자
    status: 'DRAFT' | 'REVIEW' | 'APPROVED' | 'SENT';
    sentAt?: Date;
}

// 대시보드 요약 (전체 클라이언트)
export interface AgencyDashboard {
    totalClients: number;
    activeClients: number;
    totalKeywords: number;
    trackedKeywords: number;

    // 전체 성과
    avgGeoScore: number;
    avgExposureRate: number;

    // 알림
    alerts: RankAlert[];

    // 클라이언트별 요약
    clientSummaries: {
        clientId: string;
        clientName: string;
        keywordCount: number;
        avgGeoScore: number;
        scoreChange7d: number;
        status: ClientStatus;
        topAlert?: RankAlert;
    }[];

    // 성과 Top/Bottom
    topPerformers: {
        keywordId: string;
        keyword: string;
        clientName: string;
        geoScore: number;
        change: number;
    }[];
    needsAttention: {
        keywordId: string;
        keyword: string;
        clientName: string;
        geoScore: number;
        change: number;
        reason: string;
    }[];
}
