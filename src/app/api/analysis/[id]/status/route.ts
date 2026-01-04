/**
 * 분석 상태 조회 API
 * GET /api/analysis/[id]/status
 * 
 * 분석 작업의 진행 상태를 조회합니다.
 * SSE(Server-Sent Events)를 통한 실시간 업데이트도 지원합니다.
 */

import { NextRequest, NextResponse } from 'next/server';
import { jobs } from '../../start/route';
import { runAnalysis } from '@/lib/analysis-engine';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    const job = jobs.get(id);

    if (!job) {
        return NextResponse.json(
            { error: '분석 작업을 찾을 수 없습니다.' },
            { status: 404 }
        );
    }

    return NextResponse.json({
        id: job.id,
        status: job.status,
        progress: job.progress,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        ...(job.error && { error: job.error }),
        ...(job.status === 'COMPLETED' && job.result && {
            summary: {
                geoScore: job.result.summary.geoScore,
                overallExposureRate: job.result.summary.overallExposureRate,
                totalQueries: job.result.summary.totalQueries,
            },
        }),
    });
}

/**
 * 분석 실행 트리거
 * POST /api/analysis/[id]/status
 * 
 * PENDING 상태의 작업을 실제로 실행합니다.
 */
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    const job = jobs.get(id);

    if (!job) {
        return NextResponse.json(
            { error: '분석 작업을 찾을 수 없습니다.' },
            { status: 404 }
        );
    }

    if (job.status !== 'PENDING') {
        return NextResponse.json(
            { error: '이미 실행 중이거나 완료된 작업입니다.' },
            { status: 400 }
        );
    }

    // 작업 상태 업데이트
    job.status = 'PROCESSING';
    job.updatedAt = new Date();
    jobs.set(id, job);

    // 백그라운드에서 분석 실행 (비동기)
    runAnalysisInBackground(id);

    return NextResponse.json({
        id: job.id,
        status: job.status,
        message: '분석이 시작되었습니다.',
    });
}

/**
 * 백그라운드 분석 실행
 */
async function runAnalysisInBackground(jobId: string) {
    const job = jobs.get(jobId);
    if (!job) return;

    try {
        const result = await runAnalysis(job.config, (progress) => {
            // 진행 상태 업데이트
            job.progress = progress;
            job.updatedAt = new Date();
            jobs.set(jobId, job);
        });

        // 완료
        job.status = 'COMPLETED';
        job.result = result;
        job.updatedAt = new Date();
        jobs.set(jobId, job);
    } catch (error) {
        // 실패
        job.status = 'FAILED';
        job.error = error instanceof Error ? error.message : 'Unknown error';
        job.updatedAt = new Date();
        jobs.set(jobId, job);
    }
}
