/**
 * 분석 리포트 조회 API
 * GET /api/analysis/[id]/report
 * 
 * 완료된 분석의 전체 리포트를 조회합니다.
 */

import { NextRequest, NextResponse } from 'next/server';
import { jobs } from '../../start/route';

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

    if (job.status !== 'COMPLETED') {
        return NextResponse.json(
            {
                error: '분석이 아직 완료되지 않았습니다.',
                status: job.status,
                progress: job.progress,
            },
            { status: 400 }
        );
    }

    if (!job.result) {
        return NextResponse.json(
            { error: '분석 결과가 없습니다.' },
            { status: 500 }
        );
    }

    // 전체 리포트 반환
    return NextResponse.json({
        id: job.id,
        config: job.result.config,
        summary: job.result.summary,
        aiInsight: job.result.aiInsight,
        queries: job.result.queries,
        // 상세 결과는 별도 API로 분리할 수 있음
        queryResults: job.result.queryResults.map(qr => ({
            query: qr.query,
            targetDomainExposure: qr.targetDomainExposure,
            // llmResults는 너무 크므로 요약만 반환
            llmResultsSummary: qr.llmResults.map(lr => ({
                provider: lr.provider,
                citedCount: lr.citedResults.length,
                retrievedCount: lr.retrievedResults.length,
                responseTimeMs: lr.responseTimeMs,
                hasError: !!lr.error,
            })),
        })),
        createdAt: job.result.createdAt,
        completedAt: job.result.completedAt,
    });
}

/**
 * 상세 질문 결과 조회
 * GET /api/analysis/[id]/report?query=q-1
 */
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const body = await request.json();
    const { queryId } = body;

    const job = jobs.get(id);

    if (!job || !job.result) {
        return NextResponse.json(
            { error: '분석 결과를 찾을 수 없습니다.' },
            { status: 404 }
        );
    }

    if (queryId) {
        // 특정 질문의 상세 결과
        const queryResult = job.result.queryResults.find(
            qr => qr.query.id === queryId
        );

        if (!queryResult) {
            return NextResponse.json(
                { error: '해당 질문 결과를 찾을 수 없습니다.' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            query: queryResult.query,
            llmResults: queryResult.llmResults,
            targetDomainExposure: queryResult.targetDomainExposure,
        });
    }

    // queryId가 없으면 모든 질문 목록만 반환
    return NextResponse.json({
        queries: job.result.queries,
    });
}
