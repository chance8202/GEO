/**
 * 클라이언트 데이터 저장소 (인메모리)
 * 
 * 실제 프로덕션에서는 데이터베이스로 대체
 */

import type { Client, ClientProject, TrackedKeyword } from '@/types';

// 초기 데이터
const initialClients: Client[] = [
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
];

const initialProjects: ClientProject[] = [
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

const initialKeywords: TrackedKeyword[] = [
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

// 저장소 상태
let clients: Client[] = [...initialClients];
let projects: ClientProject[] = [...initialProjects];
let keywords: TrackedKeyword[] = [...initialKeywords];

// ID 생성
function generateId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================
// 클라이언트 CRUD
// ============================================

export function getClients(): Client[] {
    return [...clients];
}

export function getClientById(id: string): Client | undefined {
    return clients.find(c => c.id === id);
}

export function createClient(data: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Client {
    const newClient: Client = {
        ...data,
        id: generateId('client'),
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    clients = [...clients, newClient];

    // 기본 프로젝트 생성
    createProject({
        clientId: newClient.id,
        projectName: `${newClient.brandName} 기본 프로젝트`,
        targetDomain: newClient.primaryDomain,
        targetName: newClient.brandName,
        keywords: [],
        status: 'ACTIVE',
        startDate: new Date(),
    });

    return newClient;
}

export function updateClient(id: string, data: Partial<Client>): Client | undefined {
    const index = clients.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    clients[index] = {
        ...clients[index],
        ...data,
        updatedAt: new Date(),
    };
    clients = [...clients];
    return clients[index];
}

export function deleteClient(id: string): boolean {
    const initialLength = clients.length;
    clients = clients.filter(c => c.id !== id);
    // 관련 프로젝트 및 키워드도 삭제
    const projectIds = projects.filter(p => p.clientId === id).map(p => p.id);
    projects = projects.filter(p => p.clientId !== id);
    keywords = keywords.filter(k => !projectIds.includes(k.projectId));
    return clients.length < initialLength;
}

// ============================================
// 프로젝트 CRUD
// ============================================

export function getProjects(): ClientProject[] {
    return [...projects];
}

export function getProjectsByClientId(clientId: string): ClientProject[] {
    return projects.filter(p => p.clientId === clientId);
}

export function getProjectById(id: string): ClientProject | undefined {
    return projects.find(p => p.id === id);
}

export function createProject(data: Omit<ClientProject, 'id' | 'createdAt' | 'updatedAt'>): ClientProject {
    const newProject: ClientProject = {
        ...data,
        id: generateId('proj'),
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    projects = [...projects, newProject];
    return newProject;
}

// ============================================
// 키워드 CRUD
// ============================================

export function getKeywords(): TrackedKeyword[] {
    return [...keywords];
}

export function getKeywordsByProjectId(projectId: string): TrackedKeyword[] {
    return keywords.filter(k => k.projectId === projectId);
}

export function getKeywordsByClientId(clientId: string): TrackedKeyword[] {
    const clientProjectIds = projects.filter(p => p.clientId === clientId).map(p => p.id);
    return keywords.filter(k => clientProjectIds.includes(k.projectId));
}

export function getKeywordById(id: string): TrackedKeyword | undefined {
    return keywords.find(k => k.id === id);
}

export function createKeyword(data: Omit<TrackedKeyword, 'id' | 'createdAt'>): TrackedKeyword {
    const newKeyword: TrackedKeyword = {
        ...data,
        id: generateId('kw'),
        createdAt: new Date(),
    };
    keywords = [...keywords, newKeyword];
    return newKeyword;
}

export function updateKeyword(id: string, data: Partial<TrackedKeyword>): TrackedKeyword | undefined {
    const index = keywords.findIndex(k => k.id === id);
    if (index === -1) return undefined;

    keywords[index] = {
        ...keywords[index],
        ...data,
    };
    keywords = [...keywords];
    return keywords[index];
}

export function deleteKeyword(id: string): boolean {
    const initialLength = keywords.length;
    keywords = keywords.filter(k => k.id !== id);
    return keywords.length < initialLength;
}

// ============================================
// 통계 함수
// ============================================

export function getClientStats(clientId: string) {
    const clientKeywords = getKeywordsByClientId(clientId);
    const avgScore = clientKeywords.length > 0
        ? clientKeywords.reduce((sum, k) => sum + (k.currentGeoScore || 0), 0) / clientKeywords.length
        : 0;
    const avgChange = clientKeywords.length > 0
        ? clientKeywords.reduce((sum, k) => sum + (k.scoreChange7d || 0), 0) / clientKeywords.length
        : 0;

    return {
        keywordCount: clientKeywords.length,
        avgGeoScore: Math.round(avgScore),
        scoreChange7d: Math.round(avgChange * 10) / 10,
    };
}

export function getAgencyStats() {
    const activeClients = clients.filter(c => c.status === 'ACTIVE').length;
    const totalKeywords = keywords.filter(k => k.trackingEnabled).length;
    const avgScore = keywords.length > 0
        ? keywords.reduce((sum, k) => sum + (k.currentGeoScore || 0), 0) / keywords.length
        : 0;

    return {
        totalClients: clients.length,
        activeClients,
        totalKeywords,
        avgGeoScore: Math.round(avgScore),
    };
}
