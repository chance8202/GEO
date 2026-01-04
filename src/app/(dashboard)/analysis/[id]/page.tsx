'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Download, Share2, RefreshCw, ArrowLeft, CheckCircle2, AlertCircle, FileText, FileSpreadsheet, Presentation, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import {
    ProgressSection,
    RankingChart,
    ResultTable,
    StrategyInsight,
    ExecutiveSummary,
    CompetitorBenchmark,
    LLMDetailAnalysis,
} from '@/components/analysis';
import {
    mockAnalysisReport,
    mockChartData,
    mockQueryResults,
    mockGEOScore,
} from '@/lib/mock-data';
import type { AnalysisStatus, LLMType, LLMProvider, LLMChartData, QueryResult, IntentType } from '@/types';

// API 응답을 LLMType으로 변환
const providerToLLMType: Record<LLMProvider, LLMType> = {
    openai: 'GPT-4',
    gemini: 'Gemini',
    claude: 'Claude',
    perplexity: 'Perplexity',
    grok: 'Grok',
};

interface AnalysisState {
    status: AnalysisStatus;
    progress: number;
    total: number;
    currentModel?: LLMType;
    currentQuery?: string;
    error?: string;
}

interface IntentScore {
    intent: IntentType | string;
    intentLabel: string;
    exposureRate: number;
}

interface FullReportData {
    // 기본 정보
    keyword: string;
    targetDomain: string;
    geoScore: number;
    exposureRate: {
        retrieved: number;
        cited: number;
    };
    bestModel: string;
    avgRank: number;
    aiInsight: string;
    createdAt: Date;

    // 차트용 데이터
    chartData: LLMChartData[];
    intentScores: IntentScore[];
    queryResults: QueryResult[];
    totalQueries: number;
}

export default function AnalysisDetailPage() {
    const params = useParams();
    const jobId = params.id as string;

    const [analysisState, setAnalysisState] = useState<AnalysisState>({
        status: 'PENDING',
        progress: 0,
        total: 150,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [reportData, setReportData] = useState<FullReportData | null>(null);
    const [useMockData, setUseMockData] = useState(false);

    // 상태 폴링
    const pollStatus = useCallback(async () => {
        try {
            const res = await fetch(`/api/analysis/${jobId}/status`);

            if (!res.ok) {
                // API 작업이 없으면 Mock 데이터 사용
                if (res.status === 404) {
                    setUseMockData(true);
                    setAnalysisState({
                        status: 'COMPLETED',
                        progress: 150,
                        total: 150,
                    });
                    setIsLoading(false);
                    return true;
                }
                throw new Error('Failed to fetch status');
            }

            const data = await res.json();

            setAnalysisState({
                status: data.status,
                progress: data.progress?.current || 0,
                total: data.progress?.total || 150,
                currentModel: data.progress?.currentProvider
                    ? providerToLLMType[data.progress.currentProvider as LLMProvider]
                    : undefined,
                currentQuery: data.progress?.currentQuery,
                error: data.error,
            });

            // 완료되면 리포트 데이터 가져오기
            if (data.status === 'COMPLETED') {
                await fetchReport();
                return true;
            }

            if (data.status === 'FAILED') {
                setIsLoading(false);
                return true;
            }

            return false;
        } catch (err) {
            console.error('Status poll error:', err);
            // 에러 발생 시 Mock 데이터 사용
            setUseMockData(true);
            setAnalysisState({
                status: 'COMPLETED',
                progress: 150,
                total: 150,
            });
            setIsLoading(false);
            return true;
        }
    }, [jobId]);

    // 리포트 데이터 가져오기 (전체 데이터)
    const fetchReport = async () => {
        try {
            const res = await fetch(`/api/analysis/${jobId}/report`);
            if (res.ok) {
                const data = await res.json();

                // 모델 성과에서 차트 데이터 생성
                const modelPerf = data.summary?.modelPerformance || [];
                const chartData: LLMChartData[] = modelPerf.map((m: any) => ({
                    model: m.displayName as LLMType,
                    mentions: m.citedExposureCount || 0,
                    avgRank: m.avgCitedRank || 0,
                    score: m.score || 0,
                }));

                // 최고 성과 모델 찾기
                const bestModel = modelPerf.length > 0
                    ? modelPerf.reduce((a: any, b: any) => a.score > b.score ? a : b)
                    : null;

                // 평균 순위 계산
                const avgRanks = modelPerf
                    .filter((m: any) => m.avgCitedRank !== null)
                    .map((m: any) => m.avgCitedRank);
                const avgRank = avgRanks.length > 0
                    ? avgRanks.reduce((a: number, b: number) => a + b, 0) / avgRanks.length
                    : 0;

                // 의도별 성과 데이터 변환
                const intentPerf = data.summary?.intentPerformance || [];
                const intentScores: IntentScore[] = intentPerf.map((i: any) => ({
                    intent: i.intent,
                    intentLabel: i.intentLabel || i.intent,
                    exposureRate: i.exposureRate || 0,
                }));

                // 질문별 결과 변환 (API 응답 형식에서 UI 형식으로)
                const queryResults: QueryResult[] = (data.queryResults || []).map((qr: any) => ({
                    query: {
                        id: qr.query?.id || '',
                        reportId: jobId,
                        queryText: qr.query?.query || '',
                        intentType: mapIntentToType(qr.query?.intent),
                    },
                    responses: [],
                    myExposure: (qr.targetDomainExposure || []).map((e: any) => ({
                        model: providerToLLMType[e.provider as LLMProvider],
                        rank: e.citedRank,
                        mentioned: e.isExposed,
                    })),
                }));

                setReportData({
                    keyword: data.config?.keyword || '',
                    targetDomain: data.config?.targetDomain || '',
                    geoScore: data.summary?.geoScore || 0,
                    exposureRate: data.summary?.overallExposureRate || { retrieved: 0, cited: 0 },
                    bestModel: bestModel?.displayName || 'Perplexity',
                    avgRank: avgRank,
                    aiInsight: data.aiInsight || '',
                    createdAt: new Date(data.createdAt),
                    chartData,
                    intentScores,
                    queryResults,
                    totalQueries: data.summary?.totalQueries || 30,
                });
            }
        } catch (err) {
            console.error('Report fetch error:', err);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        const startPolling = async () => {
            const done = await pollStatus();

            if (!done) {
                // 아직 진행 중이면 2초마다 폴링
                intervalId = setInterval(async () => {
                    const isDone = await pollStatus();
                    if (isDone && intervalId) {
                        clearInterval(intervalId);
                    }
                }, 2000);
            }

            setIsLoading(false);
        };

        startPolling();

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [jobId, pollStatus]);

    // PDF 다운로드 핸들러
    const handleExport = async () => {
        try {
            const res = await fetch(`/api/analysis/${jobId}/export?format=markdown`);
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `geo-report-${reportData?.keyword || 'analysis'}.md`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error('Export error:', err);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-4">
                    <div className="h-12 w-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                    <p className="text-muted-foreground">분석 데이터를 불러오는 중...</p>
                </div>
            </div>
        );
    }

    const isCompleted = analysisState.status === 'COMPLETED';
    const isFailed = analysisState.status === 'FAILED';

    // 데이터 선택 (API 데이터 우선, 없으면 Mock)
    const report = {
        mainKeyword: reportData?.keyword || mockAnalysisReport.mainKeyword,
        targetDomain: reportData?.targetDomain || mockAnalysisReport.targetDomain,
        geoScore: reportData?.geoScore ?? mockAnalysisReport.geoScore,
        exposureRate: reportData?.exposureRate?.cited ?? mockAnalysisReport.exposureRate,
        aiInsight: reportData?.aiInsight || mockAnalysisReport.aiInsight,
        createdAt: reportData?.createdAt || mockAnalysisReport.createdAt,
    };

    // 차트/테이블 데이터 (API 데이터 우선, 없으면 Mock)
    const chartData = (!useMockData && reportData?.chartData?.length)
        ? reportData.chartData
        : mockChartData;

    const intentScores = (!useMockData && reportData?.intentScores?.length)
        ? reportData.intentScores
        : mockGEOScore.intentScores.map(i => ({
            intent: i.intent,
            intentLabel: getIntentLabel(i.intent),
            exposureRate: i.exposureRate,
        }));

    const queryResults = (!useMockData && reportData?.queryResults?.length)
        ? reportData.queryResults
        : mockQueryResults;

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex flex-col gap-4">
                <Link
                    href="/analysis"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
                >
                    <ArrowLeft className="h-4 w-4" />
                    분석 관리로 돌아가기
                </Link>

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold tracking-tight">
                                "{report.mainKeyword}"
                            </h1>
                            {isCompleted && (
                                <Badge className="bg-emerald-500/15 text-emerald-400 border-0 gap-1">
                                    <CheckCircle2 className="h-3 w-3" />
                                    분석 완료
                                </Badge>
                            )}
                            {isFailed && (
                                <Badge className="bg-red-500/15 text-red-400 border-0 gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    분석 실패
                                </Badge>
                            )}
                        </div>
                        <p className="text-muted-foreground">
                            {report.targetDomain} · {report.createdAt.toLocaleDateString('ko-KR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                        {isFailed && analysisState.error && (
                            <p className="text-sm text-red-400 mt-2">{analysisState.error}</p>
                        )}
                    </div>
                    {isCompleted && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                                <RefreshCw className="h-4 w-4" />
                                재분석
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                                <Share2 className="h-4 w-4" />
                                공유
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button className="gradient-primary gap-2 rounded-xl">
                                        <Download className="h-4 w-4" />
                                        리포트 다운로드
                                        <ChevronDown className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                    <DropdownMenuItem onClick={handleExport} className="gap-3 cursor-pointer">
                                        <FileText className="h-4 w-4 text-blue-400" />
                                        <div>
                                            <p className="font-medium">PDF 보고서</p>
                                            <p className="text-xs text-muted-foreground">전문가용 상세 리포트</p>
                                        </div>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleExport} className="gap-3 cursor-pointer">
                                        <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                                        <div>
                                            <p className="font-medium">Excel 데이터</p>
                                            <p className="text-xs text-muted-foreground">RAW 데이터 분석용</p>
                                        </div>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleExport} className="gap-3 cursor-pointer">
                                        <Presentation className="h-4 w-4 text-orange-400" />
                                        <div>
                                            <p className="font-medium">PPT 슬라이드</p>
                                            <p className="text-xs text-muted-foreground">클라이언트 발표용</p>
                                        </div>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    )}
                </div>
            </div>

            {/* Progress Section (if processing) */}
            {!isCompleted && !isFailed && (
                <ProgressSection
                    progress={analysisState.progress}
                    total={analysisState.total}
                    currentModel={analysisState.currentModel}
                    currentQuery={analysisState.currentQuery}
                />
            )}

            {/* Completed Content */}
            {isCompleted && (
                <>
                    {/* Executive Summary */}
                    <ExecutiveSummary
                        geoScore={report.geoScore || 0}
                        exposureRate={report.exposureRate || 0}
                        bestModel={reportData?.bestModel || "Perplexity"}
                        avgRank={reportData?.avgRank || 2.3}
                        keyword={report.mainKeyword}
                        totalQueries={reportData?.totalQueries || 30}
                    />

                    {/* LLM Detail Analysis */}
                    <LLMDetailAnalysis chartData={chartData} />

                    {/* Charts Grid */}
                    <div className="grid gap-5 lg:grid-cols-2">
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base font-semibold">LLM별 노출 분석</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RankingChart data={chartData} />
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-0 rounded-2xl">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base font-semibold">검색 의도별 노출률</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-5 pt-4">
                                    {intentScores.slice(0, 8).map((intent) => (
                                        <div key={intent.intent} className="space-y-2.5">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="font-medium truncate mr-2">
                                                    {intent.intentLabel}
                                                </span>
                                                <span className="font-semibold text-primary flex-shrink-0">
                                                    {intent.exposureRate.toFixed(1)}%
                                                </span>
                                            </div>
                                            <div className="h-2.5 bg-muted/30 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full gradient-primary rounded-full transition-all duration-700"
                                                    style={{ width: `${Math.min(intent.exposureRate, 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Competitor Benchmark */}
                    <CompetitorBenchmark
                        myBrandName={report.targetDomain || '내 업체'}
                        myGeoScore={report.geoScore || 0}
                    />

                    {/* Result Table */}
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold">질문별 상세 분석 결과</CardTitle>
                                <Badge variant="secondary" className="rounded-lg text-xs font-normal">
                                    {reportData?.totalQueries || 30}개 질문 · 5개 LLM
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <ResultTable results={queryResults} />
                        </CardContent>
                    </Card>

                    {/* AI Strategy */}
                    <StrategyInsight insight={report.aiInsight || ''} />
                </>
            )}
        </div>
    );
}

// 헬퍼 함수: 의도를 IntentType으로 매핑
function mapIntentToType(intent: string): IntentType {
    const mapping: Record<string, IntentType> = {
        'explore-best': 'INFORMATION',
        'explore-value': 'COMMERCIAL',
        'explore-date': 'INFORMATION',
        'explore-family': 'LOCAL',
        'explore-solo': 'INFORMATION',
        'condition-parking': 'LOCAL',
        'condition-reservation': 'COMMERCIAL',
        'condition-room': 'COMMERCIAL',
        'condition-pet': 'LOCAL',
        'condition-vegan': 'INFORMATION',
        'menu-meat': 'INFORMATION',
        'menu-japanese': 'INFORMATION',
        'menu-chinese': 'INFORMATION',
        'menu-korean': 'INFORMATION',
        'menu-western': 'INFORMATION',
        'menu-snack': 'INFORMATION',
        'menu-cafe': 'INFORMATION',
        'menu-bar': 'COMMERCIAL',
        'time-lunch': 'LOCAL',
        'time-dinner': 'COMMERCIAL',
        'time-late': 'LOCAL',
        'compare-review': 'INFORMATION',
        'compare-local': 'LOCAL',
        'compare-waiting': 'INFORMATION',
        'compare-vsvs': 'COMMERCIAL',
        'action-course': 'NAVIGATIONAL',
        'action-map': 'NAVIGATIONAL',
        'action-reservation': 'COMMERCIAL',
        'trend-new': 'INFORMATION',
        'problem-avoid': 'INFORMATION',
    };
    return mapping[intent] || 'INFORMATION';
}

// 헬퍼 함수: IntentType을 한글 라벨로 변환
function getIntentLabel(intent: IntentType): string {
    const labels: Record<IntentType, string> = {
        'INFORMATION': '정보형 (추천/리뷰)',
        'COMMERCIAL': '상업형 (예약/가격)',
        'NAVIGATIONAL': '탐색형 (영업시간)',
        'LOCAL': '지역형 (위치/주차)',
    };
    return labels[intent] || intent;
}
