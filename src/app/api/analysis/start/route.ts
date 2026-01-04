/**
 * 분석 시작 API
 * POST /api/analysis/start
 * 
 * 새 GEO 분석 작업을 시작합니다.
 */

import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import type { AnalysisConfig, AnalysisJob, LLMProvider } from '@/types';

// 메모리 기반 작업 저장소 (프로덕션에서는 Redis/DB 사용)
const jobs = new Map<string, AnalysisJob>();

// 작업 저장소 export (다른 API에서 접근용)
export { jobs };

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // 입력 검증
        const { keyword, targetDomain, targetName, location, language, competitorDomains, queryCount } = body;

        if (!keyword || !targetDomain) {
            return NextResponse.json(
                { error: '키워드와 타겟 도메인은 필수입니다.' },
                { status: 400 }
            );
        }

        // 분석 설정 생성
        const config: AnalysisConfig = {
            keyword: keyword.trim(),
            targetDomain: targetDomain.trim(),
            targetName: targetName?.trim() || targetDomain,
            location: location || 'Seoul, South Korea',
            language: language || 'ko',
            competitorDomains: competitorDomains || [],
            queryCount: Math.min(queryCount || 30, 30), // 최대 30개
            llmProviders: ['openai', 'gemini', 'claude', 'perplexity', 'grok'] as LLMProvider[],
        };

        // 작업 생성
        const jobId = uuidv4();
        const job: AnalysisJob = {
            id: jobId,
            config,
            status: 'PENDING',
            progress: {
                current: 0,
                total: config.queryCount * config.llmProviders.length,
            },
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        jobs.set(jobId, job);

        // 백그라운드에서 분석 시작 (실제로는 큐/워커 사용)
        // 여기서는 바로 시작하지 않고 상태만 반환
        // 실제 분석은 /api/analysis/[id]/run에서 트리거

        return NextResponse.json({
            jobId,
            status: 'accepted',
            message: '분석 작업이 생성되었습니다.',
            config: {
                keyword: config.keyword,
                targetDomain: config.targetDomain,
                queryCount: config.queryCount,
                llmProviders: config.llmProviders,
            },
        });
    } catch (error) {
        console.error('Analysis start error:', error);
        return NextResponse.json(
            { error: '분석 시작 중 오류가 발생했습니다.' },
            { status: 500 }
        );
    }
}

export async function GET() {
    // 모든 작업 목록 반환 (최근 10개)
    const allJobs = Array.from(jobs.values())
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 10)
        .map(job => ({
            id: job.id,
            keyword: job.config.keyword,
            status: job.status,
            progress: job.progress,
            createdAt: job.createdAt,
        }));

    return NextResponse.json({ jobs: allJobs });
}
