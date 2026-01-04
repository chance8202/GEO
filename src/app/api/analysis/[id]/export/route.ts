/**
 * PDF 내보내기 API
 * GET /api/analysis/[id]/export/pdf
 * 
 * 분석 결과를 PDF로 내보냅니다.
 * (현재는 마크다운으로 반환, PDF 라이브러리 추가 필요)
 */

import { NextRequest, NextResponse } from 'next/server';
import { jobs } from '../../start/route';
import { generateReport, reportToMarkdown } from '@/lib/report-generator';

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

    if (job.status !== 'COMPLETED' || !job.result) {
        return NextResponse.json(
            { error: '분석이 완료되지 않았습니다.' },
            { status: 400 }
        );
    }

    try {
        // 리포트 생성
        const report = generateReport(job.result);
        const markdown = reportToMarkdown(report);

        // URL 쿼리 파라미터로 형식 결정
        const format = request.nextUrl.searchParams.get('format') || 'markdown';

        if (format === 'json') {
            return NextResponse.json(report);
        }

        // 마크다운 다운로드
        const filename = `geo-report-${job.result.config.keyword.replace(/\s+/g, '-')}-${Date.now()}.md`;

        return new NextResponse(markdown, {
            headers: {
                'Content-Type': 'text/markdown; charset=utf-8',
                'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
            },
        });

        // TODO: PDF 생성 (puppeteer, pdfkit, react-pdf 등 라이브러리 필요)
        // PDF 생성 시에는 마크다운을 HTML로 변환 후 PDF로 렌더링

    } catch (error) {
        console.error('Report export error:', error);
        return NextResponse.json(
            { error: '리포트 생성 중 오류가 발생했습니다.' },
            { status: 500 }
        );
    }
}
