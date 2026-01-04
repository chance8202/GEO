import type {
    AnalysisReport,
    LLMChartData,
    QueryResult,
    ExpandedQuery,
    LLMResponse,
    Competitor,
    GEOScore,
    LLMType,
} from '@/types';

// Mock Analysis Report
export const mockAnalysisReport: AnalysisReport = {
    id: 'report-001',
    keywordId: 'keyword-001',
    mainKeyword: '보라매 맛집',
    targetDomain: 'boramae-galbi.com',
    status: 'COMPLETED',
    geoScore: 72.5,
    exposureRate: 68.3,
    progress: 150,
    total: 150,
    aiInsight: `## 종합 분석 결과

### 현재 상황
귀사의 브랜드 "보라매 갈비집"은 5대 LLM 검색 결과에서 **평균 2.3위**로 노출되고 있으며, 전체 GEO 점수는 **72.5점**입니다.

### 강점
- **Perplexity**: 검색 특화 모델에서 1위 노출 빈도가 가장 높음
- **정보형 검색**: "추천", "맛집 리스트" 등의 질문에서 상위권 유지

### 개선 필요 영역
- **Gemini**: 최신 리뷰 데이터 반영 부족으로 경쟁사 대비 노출 저조
- **상업형 검색**: "예약", "가격" 관련 질문에서 노출률 낮음

### 액션 플랜
1. **콘텐츠 보강**: 네이버 블로그에 "보라매 맛집 예약 방법", "가격대별 메뉴 추천" 콘텐츠 발행
2. **리뷰 관리**: 최근 1개월 내 긍정 리뷰 20건 이상 확보 권장
3. **키워드 최적화**: 웹사이트 메타 태그에 "주차 가능", "단체석" 등 편의시설 키워드 추가`,
    createdAt: new Date('2026-01-02T10:00:00'),
    completedAt: new Date('2026-01-02T10:02:30'),
};

// Mock GEO Score Details
export const mockGEOScore: GEOScore = {
    totalScore: 72.5,
    modelScores: [
        { model: 'GPT-4', score: 78, weight: 1.2, exposureCount: 24, avgRank: 2.1 },
        { model: 'Gemini', score: 62, weight: 1.0, exposureCount: 18, avgRank: 3.2 },
        { model: 'Perplexity', score: 85, weight: 1.5, exposureCount: 28, avgRank: 1.8 },
        { model: 'Claude', score: 70, weight: 1.0, exposureCount: 21, avgRank: 2.5 },
        { model: 'Grok', score: 68, weight: 0.8, exposureCount: 20, avgRank: 2.7 },
    ],
    intentScores: [
        { intent: 'INFORMATION', score: 82, exposureRate: 85 },
        { intent: 'COMMERCIAL', score: 58, exposureRate: 52 },
        { intent: 'LOCAL', score: 75, exposureRate: 78 },
        { intent: 'NAVIGATIONAL', score: 65, exposureRate: 60 },
    ],
};

// Mock Chart Data
export const mockChartData: LLMChartData[] = [
    { model: 'GPT-4', mentions: 24, avgRank: 2.1, score: 78 },
    { model: 'Gemini', mentions: 18, avgRank: 3.2, score: 62 },
    { model: 'Perplexity', mentions: 28, avgRank: 1.8, score: 85 },
    { model: 'Claude', mentions: 21, avgRank: 2.5, score: 70 },
    { model: 'Grok', mentions: 20, avgRank: 2.7, score: 68 },
];

// Mock Expanded Queries (30 queries)
export const mockQueries: ExpandedQuery[] = [
    { id: 'q1', reportId: 'report-001', queryText: '보라매역 근처 맛있는 고기집 추천해줘', intentType: 'INFORMATION' },
    { id: 'q2', reportId: 'report-001', queryText: '보라매 맛집 예약 가능한 곳 알려줘', intentType: 'COMMERCIAL' },
    { id: 'q3', reportId: 'report-001', queryText: '보라매 주차 가능한 식당 어디 있어?', intentType: 'LOCAL' },
    { id: 'q4', reportId: 'report-001', queryText: '보라매 갈비집 가격대 어떻게 돼?', intentType: 'COMMERCIAL' },
    { id: 'q5', reportId: 'report-001', queryText: '보라매역 점심 특선 맛집 추천', intentType: 'INFORMATION' },
    { id: 'q6', reportId: 'report-001', queryText: '보라매 분위기 좋은 식당 어디야?', intentType: 'INFORMATION' },
    { id: 'q7', reportId: 'report-001', queryText: '보라매 단체 회식 장소 추천해줘', intentType: 'LOCAL' },
    { id: 'q8', reportId: 'report-001', queryText: '보라매 가성비 좋은 맛집 리스트', intentType: 'INFORMATION' },
    { id: 'q9', reportId: 'report-001', queryText: '보라매 데이트하기 좋은 음식점', intentType: 'INFORMATION' },
    { id: 'q10', reportId: 'report-001', queryText: '보라매 맛집 영업시간 알려줘', intentType: 'NAVIGATIONAL' },
];

// Mock LLM Responses for first query
export const mockLLMResponses: LLMResponse[] = [
    {
        id: 'r1',
        queryId: 'q1',
        llmModel: 'GPT-4',
        rawAnswer: '보라매역 근처 맛집을 추천해드립니다. 1위: 보라매 갈비집 - 30년 전통의 숯불 갈비 전문점입니다...',
        parsedRankings: [
            { rank: 1, name: '보라매 갈비집', url: 'boramae-galbi.com', mentions: '30년 전통 숯불갈비' },
            { rank: 2, name: '서울 한우정', mentions: '프리미엄 한우 코스' },
            { rank: 3, name: '신선한 고깃집', mentions: '당일 도축 신선육' },
        ],
        myRank: 1,
        responseTimeMs: 1250,
        createdAt: new Date(),
    },
    {
        id: 'r2',
        queryId: 'q1',
        llmModel: 'Perplexity',
        rawAnswer: '보라매역 인근 인기 고기집을 알려드립니다...',
        parsedRankings: [
            { rank: 1, name: '보라매 갈비집', url: 'boramae-galbi.com', mentions: '네이버 평점 4.8' },
            { rank: 2, name: '명품 한우관', mentions: '미쉐린 빕구르망' },
        ],
        myRank: 1,
        responseTimeMs: 980,
        createdAt: new Date(),
    },
    {
        id: 'r3',
        queryId: 'q1',
        llmModel: 'Gemini',
        rawAnswer: '보라매 지역의 추천 고기집입니다...',
        parsedRankings: [
            { rank: 1, name: '서울 한우정', mentions: '최고급 한우' },
            { rank: 2, name: '고기굽는마을', mentions: '가족 회식 추천' },
            { rank: 3, name: '보라매 갈비집', mentions: '숯불 갈비' },
        ],
        myRank: 3,
        responseTimeMs: 1450,
        createdAt: new Date(),
    },
    {
        id: 'r4',
        queryId: 'q1',
        llmModel: 'Claude',
        rawAnswer: '보라매역 근처 맛집을 정리했습니다...',
        parsedRankings: [
            { rank: 1, name: '명품 한우관', mentions: '프리미엄' },
            { rank: 2, name: '보라매 갈비집', mentions: '전통 맛집' },
        ],
        myRank: 2,
        responseTimeMs: 1100,
        createdAt: new Date(),
    },
    {
        id: 'r5',
        queryId: 'q1',
        llmModel: 'Grok',
        rawAnswer: '보라매 맛집 추천 드립니다...',
        parsedRankings: [
            { rank: 1, name: '보라매 갈비집', mentions: '인기 맛집' },
            { rank: 2, name: '서울 한우정', mentions: '고급스러움' },
        ],
        myRank: 1,
        responseTimeMs: 890,
        createdAt: new Date(),
    },
];

// Mock Query Results
export const mockQueryResults: QueryResult[] = mockQueries.map((query, index) => ({
    query,
    responses: mockLLMResponses.map(r => ({ ...r, queryId: query.id })),
    myExposure: [
        { model: 'GPT-4' as LLMType, rank: index % 3 === 0 ? 1 : index % 3 + 1, mentioned: true },
        { model: 'Gemini' as LLMType, rank: index % 4 === 0 ? null : 3, mentioned: index % 4 !== 0 },
        { model: 'Perplexity' as LLMType, rank: 1, mentioned: true },
        { model: 'Claude' as LLMType, rank: index % 2 === 0 ? 2 : null, mentioned: index % 2 === 0 },
        { model: 'Grok' as LLMType, rank: index % 3 === 0 ? 1 : 2, mentioned: true },
    ],
}));

// Mock Competitors
export const mockCompetitors: Competitor[] = [
    {
        name: '서울 한우정',
        domain: 'seoul-hanwoo.com',
        totalMentions: 98,
        avgRank: 2.2,
        geoScore: 68,
        modelBreakdown: [
            { model: 'GPT-4', mentions: 22, avgRank: 2.0 },
            { model: 'Gemini', mentions: 25, avgRank: 1.5 },
            { model: 'Perplexity', mentions: 18, avgRank: 2.8 },
            { model: 'Claude', mentions: 18, avgRank: 2.3 },
            { model: 'Grok', mentions: 15, avgRank: 2.5 },
        ],
    },
    {
        name: '명품 한우관',
        domain: 'myungpum-hanwoo.kr',
        totalMentions: 85,
        avgRank: 2.8,
        geoScore: 58,
        modelBreakdown: [
            { model: 'GPT-4', mentions: 18, avgRank: 2.5 },
            { model: 'Gemini', mentions: 20, avgRank: 2.0 },
            { model: 'Perplexity', mentions: 15, avgRank: 3.2 },
            { model: 'Claude', mentions: 17, avgRank: 3.0 },
            { model: 'Grok', mentions: 15, avgRank: 3.3 },
        ],
    },
    {
        name: '고기굽는마을',
        domain: 'gogi-village.com',
        totalMentions: 72,
        avgRank: 3.5,
        geoScore: 45,
        modelBreakdown: [
            { model: 'GPT-4', mentions: 14, avgRank: 3.5 },
            { model: 'Gemini', mentions: 18, avgRank: 2.8 },
            { model: 'Perplexity', mentions: 12, avgRank: 4.0 },
            { model: 'Claude', mentions: 14, avgRank: 3.8 },
            { model: 'Grok', mentions: 14, avgRank: 3.5 },
        ],
    },
];

// Mock Recent Reports for Dashboard
export const mockRecentReports = [
    { id: 'report-001', keyword: '보라매 맛집', geoScore: 72.5, status: 'COMPLETED' as const, createdAt: new Date('2026-01-02') },
    { id: 'report-002', keyword: '강남 이탈리안', geoScore: 65.2, status: 'COMPLETED' as const, createdAt: new Date('2026-01-01') },
    { id: 'report-003', keyword: '홍대 카페', geoScore: null, status: 'PROCESSING' as const, createdAt: new Date('2026-01-02') },
    { id: 'report-004', keyword: '신촌 삼겹살', geoScore: 58.8, status: 'COMPLETED' as const, createdAt: new Date('2025-12-30') },
];

// Mock Time Series Data
export const mockTimeSeriesData = [
    { date: '2025-12-01', geoScore: 55, exposureRate: 48 },
    { date: '2025-12-08', geoScore: 58, exposureRate: 52 },
    { date: '2025-12-15', geoScore: 62, exposureRate: 58 },
    { date: '2025-12-22', geoScore: 68, exposureRate: 63 },
    { date: '2025-12-29', geoScore: 70, exposureRate: 66 },
    { date: '2026-01-02', geoScore: 72.5, exposureRate: 68.3 },
];

// Helper function to simulate API delay
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Simulate analysis progress
export function* simulateProgress() {
    const models: LLMType[] = ['GPT-4', 'Gemini', 'Perplexity', 'Claude', 'Grok'];
    const queries = mockQueries.slice(0, 10);

    for (let i = 0; i < 150; i++) {
        const modelIndex = Math.floor(i / 30);
        const queryIndex = i % 30;
        yield {
            progress: i + 1,
            total: 150,
            status: 'PROCESSING' as const,
            currentModel: models[modelIndex],
            currentQuery: queries[queryIndex % queries.length]?.queryText || '분석 중...',
        };
    }
}
