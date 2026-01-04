/**
 * 클라이언트 및 순위 추적 Mock 데이터
 */

import type {
    Client,
    ClientProject,
    TrackedKeyword,
    RankHistory,
    RankTrend,
    RankAlert,
    AgencyDashboard,
    LLMProvider,
} from '@/types';

// ============================================
// 클라이언트 데이터
// ============================================

export const mockClients: Client[] = [
    {
        id: 'client-001',
        companyName: '(주)맛나식품',
        brandName: '보라매갈비',
        industry: '외식업',
        primaryDomain: 'borame-galbi.com',
        additionalDomains: ['blog.naver.com/boramegalbi'],
        contactName: '김철수',
        contactEmail: 'kim@example.com',
        contactPhone: '010-1234-5678',
        status: 'ACTIVE',
        contractType: 'MONTHLY',
        contractStartDate: new Date('2025-01-01'),
        monthlyBudget: 3000000,
        tags: ['서울', '맛집', '고기'],
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-15'),
    },
    {
        id: 'client-002',
        companyName: '강남뷰티클리닉',
        brandName: '강남뷰티',
        industry: '의료/뷰티',
        primaryDomain: 'gangnam-beauty.co.kr',
        additionalDomains: [],
        contactName: '이영희',
        contactEmail: 'lee@example.com',
        status: 'ACTIVE',
        contractType: 'YEARLY',
        contractStartDate: new Date('2025-01-01'),
        contractEndDate: new Date('2025-12-31'),
        monthlyBudget: 5000000,
        tags: ['강남', '피부과', '시술'],
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-10'),
    },
    {
        id: 'client-003',
        companyName: '스마트테크',
        brandName: '스마트앱',
        industry: 'IT/테크',
        primaryDomain: 'smartapp.kr',
        additionalDomains: ['smarttech.io'],
        contactName: '박지성',
        contactEmail: 'park@example.com',
        status: 'ACTIVE',
        contractType: 'QUARTERLY',
        contractStartDate: new Date('2025-01-01'),
        monthlyBudget: 2000000,
        tags: ['앱', 'SaaS', 'B2B'],
        createdAt: new Date('2025-01-05'),
        updatedAt: new Date('2025-01-12'),
    },
    {
        id: 'client-004',
        companyName: '행복부동산',
        brandName: '행복공인',
        industry: '부동산',
        primaryDomain: 'happy-realty.com',
        additionalDomains: [],
        contactName: '최민수',
        contactEmail: 'choi@example.com',
        status: 'PAUSED',
        contractType: 'MONTHLY',
        contractStartDate: new Date('2024-10-01'),
        notes: '캠페인 일시 중단 (예산 조정)',
        tags: ['부동산', '매물', '강남'],
        createdAt: new Date('2024-10-01'),
        updatedAt: new Date('2025-01-02'),
    },
];

// ============================================
// 프로젝트 데이터
// ============================================

export const mockProjects: ClientProject[] = [
    {
        id: 'proj-001',
        clientId: 'client-001',
        projectName: '보라매 맛집 키워드 캠페인',
        description: '보라매역 주변 맛집 키워드 노출 최적화',
        targetDomain: 'borame-galbi.com',
        targetName: '보라매갈비',
        keywords: [],
        status: 'ACTIVE',
        startDate: new Date('2025-01-01'),
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-15'),
    },
    {
        id: 'proj-002',
        clientId: 'client-002',
        projectName: '강남 피부과 키워드',
        description: '강남역 피부과 관련 키워드 최적화',
        targetDomain: 'gangnam-beauty.co.kr',
        targetName: '강남뷰티클리닉',
        keywords: [],
        status: 'ACTIVE',
        startDate: new Date('2025-01-01'),
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-10'),
    },
];

// ============================================
// 추적 키워드 데이터
// ============================================

export const mockTrackedKeywords: TrackedKeyword[] = [
    {
        id: 'kw-001',
        projectId: 'proj-001',
        keyword: '보라매 맛집',
        location: 'Seoul, South Korea',
        language: 'ko',
        trackingEnabled: true,
        trackingFrequency: 'DAILY',
        lastAnalyzedAt: new Date('2025-01-15'),
        currentGeoScore: 72,
        scoreChange7d: 5,
        scoreChange30d: 12,
        createdAt: new Date('2025-01-01'),
    },
    {
        id: 'kw-002',
        projectId: 'proj-001',
        keyword: '보라매 고기집',
        location: 'Seoul, South Korea',
        language: 'ko',
        trackingEnabled: true,
        trackingFrequency: 'DAILY',
        lastAnalyzedAt: new Date('2025-01-15'),
        currentGeoScore: 65,
        scoreChange7d: -3,
        scoreChange30d: 8,
        createdAt: new Date('2025-01-01'),
    },
    {
        id: 'kw-003',
        projectId: 'proj-002',
        keyword: '강남 피부과',
        location: 'Seoul, South Korea',
        language: 'ko',
        trackingEnabled: true,
        trackingFrequency: 'DAILY',
        lastAnalyzedAt: new Date('2025-01-15'),
        currentGeoScore: 58,
        scoreChange7d: 2,
        scoreChange30d: -5,
        createdAt: new Date('2025-01-01'),
    },
];

// ============================================
// 순위 이력 데이터 (일자별)
// ============================================

function generateRankHistory(keywordId: string, days: number): RankHistory[] {
    const history: RankHistory[] = [];
    const baseScore = keywordId === 'kw-001' ? 70 : keywordId === 'kw-002' ? 60 : 55;

    for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        // 약간의 변동 추가
        const variation = Math.sin(i * 0.5) * 5 + (Math.random() - 0.5) * 3;
        const score = Math.round(Math.max(0, Math.min(100, baseScore + variation + (days - i) * 0.2)));

        history.push({
            id: `rh-${keywordId}-${i}`,
            keywordId,
            date,
            geoScore: score,
            modelScores: [
                { provider: 'openai', displayName: 'GPT-4', score: score + 5, exposureRate: 45, avgRank: 2.3 },
                { provider: 'gemini', displayName: 'Gemini', score: score - 3, exposureRate: 38, avgRank: 2.8 },
                { provider: 'claude', displayName: 'Claude', score: score + 2, exposureRate: 42, avgRank: 2.5 },
                { provider: 'perplexity', displayName: 'Perplexity', score: score + 8, exposureRate: 52, avgRank: 1.9 },
                { provider: 'grok', displayName: 'Grok', score: score - 5, exposureRate: 35, avgRank: 3.1 },
            ],
            exposureRate: { retrieved: 55 + variation, cited: 42 + variation * 0.8 },
            topCompetitors: [
                { domain: 'mangoplate.com', score: 85, rank: 1 },
                { domain: 'diningcode.com', score: 78, rank: 2 },
            ],
        });
    }

    return history;
}

export const mockRankHistory: RankHistory[] = [
    ...generateRankHistory('kw-001', 30),
    ...generateRankHistory('kw-002', 30),
    ...generateRankHistory('kw-003', 30),
];

// ============================================
// 순위 트렌드 데이터
// ============================================

export function getRankTrend(keywordId: string, period: '7D' | '30D' | '90D'): RankTrend {
    const days = period === '7D' ? 7 : period === '30D' ? 30 : 90;
    const history = mockRankHistory.filter(h => h.keywordId === keywordId).slice(-days);

    const scores = history.map(h => h.geoScore);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);
    const scoreChange = scores[scores.length - 1] - scores[0];

    const trendDirection = scoreChange > 3 ? 'UP' : scoreChange < -3 ? 'DOWN' : 'STABLE';

    const keyword = mockTrackedKeywords.find(k => k.id === keywordId);

    return {
        keywordId,
        keyword: keyword?.keyword || '',
        period,
        startDate: history[0]?.date || new Date(),
        endDate: history[history.length - 1]?.date || new Date(),
        dataPoints: history.map(h => ({
            date: h.date,
            geoScore: h.geoScore,
            exposureRate: h.exposureRate.cited,
        })),
        summary: {
            avgScore: Math.round(avgScore * 10) / 10,
            minScore,
            maxScore,
            scoreChange: Math.round(scoreChange * 10) / 10,
            trendDirection,
        },
        modelTrends: (['openai', 'gemini', 'claude', 'perplexity', 'grok'] as LLMProvider[]).map(provider => {
            const modelScores = history.map(h => h.modelScores.find(m => m.provider === provider)?.score || 0);
            const modelChange = modelScores[modelScores.length - 1] - modelScores[0];
            return {
                provider,
                avgScore: modelScores.reduce((a, b) => a + b, 0) / modelScores.length,
                scoreChange: modelChange,
                trendDirection: (modelChange > 3 ? 'UP' : modelChange < -3 ? 'DOWN' : 'STABLE') as 'UP' | 'DOWN' | 'STABLE',
            };
        }),
    };
}

// ============================================
// 알림 데이터
// ============================================

export const mockAlerts: RankAlert[] = [
    {
        id: 'alert-001',
        keywordId: 'kw-001',
        clientId: 'client-001',
        type: 'SCORE_UP',
        severity: 'INFO',
        title: 'GEO 점수 상승',
        message: '"보라매 맛집" 키워드 점수가 7일 대비 5점 상승했습니다.',
        data: { change: 5, currentScore: 72 },
        isRead: false,
        createdAt: new Date('2025-01-15'),
    },
    {
        id: 'alert-002',
        keywordId: 'kw-002',
        clientId: 'client-001',
        type: 'SCORE_DOWN',
        severity: 'WARNING',
        title: 'GEO 점수 하락',
        message: '"보라매 고기집" 키워드 점수가 7일 대비 3점 하락했습니다.',
        data: { change: -3, currentScore: 65 },
        isRead: false,
        createdAt: new Date('2025-01-15'),
    },
    {
        id: 'alert-003',
        keywordId: 'kw-003',
        clientId: 'client-002',
        type: 'NEW_COMPETITOR',
        severity: 'INFO',
        title: '새 경쟁자 감지',
        message: '"강남 피부과" 키워드에 새로운 경쟁 도메인(skincare.kr)이 감지되었습니다.',
        data: { competitor: 'skincare.kr', score: 62 },
        isRead: true,
        createdAt: new Date('2025-01-14'),
    },
];

// ============================================
// 대행사 대시보드 집계
// ============================================

export const mockAgencyDashboard: AgencyDashboard = {
    totalClients: mockClients.length,
    activeClients: mockClients.filter(c => c.status === 'ACTIVE').length,
    totalKeywords: mockTrackedKeywords.length,
    trackedKeywords: mockTrackedKeywords.filter(k => k.trackingEnabled).length,

    avgGeoScore: Math.round(
        mockTrackedKeywords.reduce((sum, k) => sum + (k.currentGeoScore || 0), 0) / mockTrackedKeywords.length
    ),
    avgExposureRate: 42,

    alerts: mockAlerts.filter(a => !a.isRead),

    clientSummaries: mockClients.map(client => {
        const clientKeywords = mockTrackedKeywords.filter(k => {
            const project = mockProjects.find(p => p.id === k.projectId);
            return project?.clientId === client.id;
        });

        const avgScore = clientKeywords.length > 0
            ? clientKeywords.reduce((sum, k) => sum + (k.currentGeoScore || 0), 0) / clientKeywords.length
            : 0;

        const avgChange = clientKeywords.length > 0
            ? clientKeywords.reduce((sum, k) => sum + (k.scoreChange7d || 0), 0) / clientKeywords.length
            : 0;

        return {
            clientId: client.id,
            clientName: client.brandName,
            keywordCount: clientKeywords.length,
            avgGeoScore: Math.round(avgScore),
            scoreChange7d: Math.round(avgChange * 10) / 10,
            status: client.status,
            topAlert: mockAlerts.find(a => a.clientId === client.id && !a.isRead),
        };
    }),

    topPerformers: [
        { keywordId: 'kw-001', keyword: '보라매 맛집', clientName: '보라매갈비', geoScore: 72, change: 5 },
    ],
    needsAttention: [
        { keywordId: 'kw-002', keyword: '보라매 고기집', clientName: '보라매갈비', geoScore: 65, change: -3, reason: '7일 연속 하락' },
        { keywordId: 'kw-003', keyword: '강남 피부과', clientName: '강남뷰티', geoScore: 58, change: -5, reason: '30일 대비 하락' },
    ],
};
