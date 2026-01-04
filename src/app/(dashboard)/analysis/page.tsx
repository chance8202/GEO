'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    Globe,
    Building,
    Sparkles,
    ArrowRight,
    Clock,
    CheckCircle,
    AlertCircle,
    MapPin,
    Users,
    RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { mockRecentReports } from '@/lib/mock-data';
import { ProgressModal } from '@/components/analysis/ProgressModal';

interface AnalysisJob {
    id: string;
    keyword: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    progress: {
        current: number;
        total: number;
    };
    createdAt: string;
}

export default function AnalysisPage() {
    const router = useRouter();
    const [keyword, setKeyword] = useState('');
    const [domain, setDomain] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [location, setLocation] = useState('Seoul, South Korea');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recentJobs, setRecentJobs] = useState<AnalysisJob[]>([]);

    // 진행 상황 모달 상태
    const [progressModalOpen, setProgressModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState<{
        id: string;
        keyword: string;
        status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    } | null>(null);

    // 최근 작업 목록 조회
    useEffect(() => {
        fetchRecentJobs();
    }, []);

    const fetchRecentJobs = async () => {
        try {
            const res = await fetch('/api/analysis/start');
            if (res.ok) {
                const data = await res.json();
                setRecentJobs(data.jobs || []);
            }
        } catch (err) {
            console.error('Failed to fetch recent jobs:', err);
        }
    };

    const handleStartAnalysis = async () => {
        if (!keyword || !businessName) return;

        setIsLoading(true);
        setError(null);

        try {
            // 1. 분석 작업 생성
            const createRes = await fetch('/api/analysis/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    keyword: keyword.trim(),
                    targetDomain: domain.trim() || `${businessName.toLowerCase().replace(/\s+/g, '-')}.com`,
                    targetName: businessName.trim(),
                    location,
                    language: 'ko',
                    queryCount: 30,
                }),
            });

            if (!createRes.ok) {
                const errData = await createRes.json();
                throw new Error(errData.error || '분석 생성 실패');
            }

            const { jobId } = await createRes.json();

            // 2. 분석 실행 트리거
            const runRes = await fetch(`/api/analysis/${jobId}/status`, {
                method: 'POST',
            });

            if (!runRes.ok) {
                const errData = await runRes.json();
                throw new Error(errData.error || '분석 시작 실패');
            }

            // 3. 분석 상세 페이지로 이동
            router.push(`/analysis/${jobId}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : '알 수 없는 오류');
            setIsLoading(false);
        }
    };

    // 키워드 클릭 핸들러
    const handleReportClick = (report: {
        id: string;
        keyword: string;
        status: 'COMPLETED' | 'PROCESSING' | 'PENDING' | 'FAILED';
    }) => {
        if (report.status === 'COMPLETED') {
            // 완료된 분석은 결과 페이지로 이동
            router.push(`/analysis/${report.id}`);
        } else {
            // 대기 중 / 진행 중은 모달로 진행 상황 표시
            setSelectedJob({
                id: report.id,
                keyword: report.keyword,
                status: report.status,
            });
            setProgressModalOpen(true);
        }
    };

    // 최근 작업 목록 (API + Mock 합침)
    const combinedReports = [
        ...recentJobs.map(job => ({
            id: job.id,
            keyword: job.keyword,
            geoScore: 0,
            status: job.status,
            createdAt: new Date(job.createdAt),
        })),
        ...mockRecentReports,
    ].slice(0, 5);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">분석 관리</h1>
                <p className="text-muted-foreground">
                    키워드를 입력하고 5대 LLM에서 브랜드 노출 현황을 분석하세요.
                </p>
            </div>

            {/* New Analysis Card */}
            <Card className="glass-card border-0 overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-purple-500/10 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        새 분석 시작하기
                    </CardTitle>
                    <CardDescription>
                        분석하고자 하는 키워드와 업체 정보를 입력해주세요.
                        AI가 30개의 검색 질문을 생성하고 5대 LLM에서 분석합니다.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Search className="h-4 w-4 text-muted-foreground" />
                                분석 키워드 *
                            </label>
                            <Input
                                placeholder="예: 보라매 맛집"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                className="bg-muted/50 rounded-xl"
                            />
                            <p className="text-xs text-muted-foreground">
                                AI 검색에서 타겟팅할 핵심 키워드
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Building className="h-4 w-4 text-muted-foreground" />
                                업체명 / 브랜드명 *
                            </label>
                            <Input
                                placeholder="예: 보라매 갈비집"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                className="bg-muted/50 rounded-xl"
                            />
                            <p className="text-xs text-muted-foreground">
                                AI 답변에서 찾을 업체 이름
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Globe className="h-4 w-4 text-muted-foreground" />
                                도메인 (선택)
                            </label>
                            <Input
                                placeholder="예: my-restaurant.com"
                                value={domain}
                                onChange={(e) => setDomain(e.target.value)}
                                className="bg-muted/50 rounded-xl"
                            />
                            <p className="text-xs text-muted-foreground">
                                URL 기반 추가 매칭
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                지역 설정
                            </label>
                            <Input
                                placeholder="예: Seoul, South Korea"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="bg-muted/50 rounded-xl"
                            />
                            <p className="text-xs text-muted-foreground">
                                LLM 지역 컨텍스트 설정
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                <span>예상 소요: 약 2분</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Users className="h-4 w-4" />
                                <span>30개 질문 × 5개 LLM</span>
                            </div>
                        </div>
                        <Button
                            onClick={handleStartAnalysis}
                            disabled={!keyword || !businessName || isLoading}
                            className="gradient-primary gap-2 rounded-xl"
                        >
                            {isLoading ? (
                                <>
                                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    분석 시작 중...
                                </>
                            ) : (
                                <>
                                    분석 시작 <ArrowRight className="h-4 w-4" />
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Analysis Guide */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-primary">
                                <span className="text-lg font-bold text-white">1</span>
                            </div>
                            <h3 className="font-semibold">의도 확장</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            30가지 검색 의도(탐색, 조건, 메뉴, 시간, 비교 등)로
                            실제 사용자 질문을 생성합니다.
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-success">
                                <span className="text-lg font-bold text-white">2</span>
                            </div>
                            <h3 className="font-semibold">멀티 LLM 스캔</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            GPT-4, Gemini, Perplexity, Claude, Grok 5개 모델에
                            웹검색 모드로 질의합니다.
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-warning">
                                <span className="text-lg font-bold text-white">3</span>
                            </div>
                            <h3 className="font-semibold">전략 리포트</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Retrieved/Cited Top5 분석, 경쟁사 비교,
                            AI 기반 마케팅 전략을 생성합니다.
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Keywords */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>최근 분석 키워드</CardTitle>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={fetchRecentJobs}
                        className="gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        새로고침
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {combinedReports.map((report) => (
                            <div
                                key={report.id}
                                className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                                onClick={() => handleReportClick(report)}
                            >
                                <div className="flex items-center gap-3">
                                    {report.status === 'COMPLETED' ? (
                                        <CheckCircle className="h-5 w-5 text-emerald-400" />
                                    ) : report.status === 'PROCESSING' ? (
                                        <div className="h-5 w-5 border-2 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin" />
                                    ) : report.status === 'FAILED' ? (
                                        <AlertCircle className="h-5 w-5 text-red-400" />
                                    ) : (
                                        <Clock className="h-5 w-5 text-muted-foreground" />
                                    )}
                                    <div>
                                        <p className="font-medium">{report.keyword}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {report.createdAt.toLocaleDateString('ko-KR')}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge
                                        variant={report.status === 'COMPLETED' ? 'default' : 'secondary'}
                                        className={
                                            report.status === 'COMPLETED'
                                                ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                                : report.status === 'FAILED'
                                                    ? 'bg-red-500/20 text-red-400'
                                                    : ''
                                        }
                                    >
                                        {report.status === 'COMPLETED'
                                            ? `${report.geoScore}점`
                                            : report.status === 'PROCESSING'
                                                ? '분석 중'
                                                : report.status === 'FAILED'
                                                    ? '실패'
                                                    : '대기 중'}
                                    </Badge>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        ))}

                        {combinedReports.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                                아직 분석 기록이 없습니다. 새 분석을 시작해보세요!
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Progress Modal */}
            {selectedJob && (
                <ProgressModal
                    isOpen={progressModalOpen}
                    onClose={() => {
                        setProgressModalOpen(false);
                        setSelectedJob(null);
                        fetchRecentJobs(); // 모달 닫을 때 목록 새로고침
                    }}
                    jobId={selectedJob.id}
                    keyword={selectedJob.keyword}
                    initialStatus={selectedJob.status}
                />
            )}
        </div>
    );
}
