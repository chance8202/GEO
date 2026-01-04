'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft,
    Globe,
    Calendar,
    TrendingUp,
    TrendingDown,
    Minus,
    Plus,
    Play,
    MoreHorizontal,
    FileText,
    RefreshCw,
    Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CreateKeywordModal } from '@/components/clients/CreateKeywordModal';
import {
    getClientById,
    getProjectsByClientId,
    getKeywordsByClientId,
    getClientStats,
    deleteKeyword,
} from '@/lib/store/client-store';
import type { ClientStatus, Client, ClientProject, TrackedKeyword } from '@/types';

const statusColors: Record<ClientStatus, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: '운영중' },
    PAUSED: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', label: '일시중단' },
    ARCHIVED: { bg: 'bg-muted', text: 'text-muted-foreground', label: '보관됨' },
};

export default function ClientDetailPage() {
    const params = useParams();
    const router = useRouter();
    const clientId = params.id as string;

    const [client, setClient] = useState<Client | undefined>();
    const [projects, setProjects] = useState<ClientProject[]>([]);
    const [keywords, setKeywords] = useState<TrackedKeyword[]>([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [analyzing, setAnalyzing] = useState<string | null>(null);

    // 데이터 로드
    useEffect(() => {
        const loadedClient = getClientById(clientId);
        setClient(loadedClient);
        if (loadedClient) {
            setProjects(getProjectsByClientId(clientId));
            setKeywords(getKeywordsByClientId(clientId));
        }
    }, [clientId, refreshKey]);

    const handleRefresh = () => {
        setRefreshKey(k => k + 1);
    };

    // 분석 시작
    const handleAnalyze = async (keyword: TrackedKeyword) => {
        setAnalyzing(keyword.id);

        try {
            const response = await fetch('/api/analysis/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    keyword: keyword.keyword,
                    targetDomain: client?.primaryDomain || '',
                    targetName: client?.brandName || '',
                    location: keyword.location,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                router.push(`/analysis/${data.jobId}`);
            }
        } catch (error) {
            console.error('Analysis error:', error);
        } finally {
            setAnalyzing(null);
        }
    };

    // 리포트 생성
    const handleGenerateReport = () => {
        // TODO: 리포트 생성 로직
        alert('리포트 생성 기능은 분석 완료 후 사용 가능합니다.');
    };

    // 키워드 삭제
    const handleDeleteKeyword = (keywordId: string) => {
        if (confirm('이 키워드를 삭제하시겠습니까?')) {
            deleteKeyword(keywordId);
            handleRefresh();
        }
    };

    if (!client) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <p className="text-muted-foreground">클라이언트를 찾을 수 없습니다.</p>
            </div>
        );
    }

    const statusStyle = statusColors[client.status];
    const stats = getClientStats(clientId);

    return (
        <div className="space-y-6">
            {/* Back Button */}
            <Link
                href="/clients"
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
                <ArrowLeft className="h-4 w-4" />
                클라이언트 목록
            </Link>

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold tracking-tight">{client.brandName}</h1>
                        <Badge className={`${statusStyle.bg} ${statusStyle.text} border-0`}>
                            {statusStyle.label}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground">{client.companyName}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <a
                            href={`https://${client.primaryDomain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:text-primary"
                        >
                            <Globe className="h-4 w-4" />
                            {client.primaryDomain}
                        </a>
                        <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {client.contractStartDate.toLocaleDateString('ko-KR')} ~
                        </span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2" onClick={handleRefresh}>
                        <RefreshCw className="h-4 w-4" />
                        새로고침
                    </Button>
                    <Button variant="outline" className="gap-2" onClick={handleGenerateReport}>
                        <FileText className="h-4 w-4" />
                        리포트 생성
                    </Button>
                    <CreateKeywordModal
                        clientId={clientId}
                        projectId={projects[0]?.id}
                        onSuccess={handleRefresh}
                        trigger={
                            <Button className="gradient-primary gap-2 rounded-xl">
                                <Plus className="h-4 w-4" />
                                키워드 추가
                            </Button>
                        }
                    />
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <p className="text-sm text-muted-foreground">평균 GEO 점수</p>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="text-2xl font-bold">{stats.avgGeoScore || '-'}</p>
                            {stats.avgGeoScore > 0 && (
                                <span className={`text-sm flex items-center gap-0.5 ${stats.scoreChange7d > 0 ? 'text-emerald-400' :
                                        stats.scoreChange7d < 0 ? 'text-red-400' : 'text-muted-foreground'
                                    }`}>
                                    {stats.scoreChange7d > 0 ? <TrendingUp className="h-3 w-3" /> :
                                        stats.scoreChange7d < 0 ? <TrendingDown className="h-3 w-3" /> :
                                            <Minus className="h-3 w-3" />}
                                    {stats.scoreChange7d > 0 ? '+' : ''}{stats.scoreChange7d}
                                </span>
                            )}
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <p className="text-sm text-muted-foreground">추적 키워드</p>
                        <p className="text-2xl font-bold mt-1">{stats.keywordCount}</p>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <p className="text-sm text-muted-foreground">프로젝트</p>
                        <p className="text-2xl font-bold mt-1">{projects.length}</p>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <p className="text-sm text-muted-foreground">업종</p>
                        <p className="text-2xl font-bold mt-1">{client.industry}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="keywords" className="space-y-4">
                <TabsList className="bg-muted/30 rounded-xl p-1">
                    <TabsTrigger value="keywords" className="rounded-lg">
                        추적 키워드
                    </TabsTrigger>
                    <TabsTrigger value="projects" className="rounded-lg">
                        프로젝트
                    </TabsTrigger>
                    <TabsTrigger value="info" className="rounded-lg">
                        클라이언트 정보
                    </TabsTrigger>
                </TabsList>

                {/* Keywords Tab */}
                <TabsContent value="keywords" className="space-y-4">
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">추적 키워드</CardTitle>
                            <CreateKeywordModal
                                clientId={clientId}
                                projectId={projects[0]?.id}
                                onSuccess={handleRefresh}
                            />
                        </CardHeader>
                        <CardContent>
                            {keywords.length > 0 ? (
                                <div className="space-y-2">
                                    {keywords.map((keyword) => (
                                        <div
                                            key={keyword.id}
                                            className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group"
                                        >
                                            <div className="flex-1">
                                                <p className="font-medium">{keyword.keyword}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {keyword.location} ·{' '}
                                                    {keyword.trackingFrequency === 'DAILY' ? '일별' :
                                                        keyword.trackingFrequency === 'WEEKLY' ? '주별' : '월별'} 추적
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <p className="text-xl font-bold">
                                                        {keyword.currentGeoScore || '-'}
                                                    </p>
                                                    {keyword.currentGeoScore && (
                                                        <span className={`text-xs flex items-center justify-end gap-0.5 ${(keyword.scoreChange7d || 0) > 0 ? 'text-emerald-400' :
                                                                (keyword.scoreChange7d || 0) < 0 ? 'text-red-400' : 'text-muted-foreground'
                                                            }`}>
                                                            {(keyword.scoreChange7d || 0) > 0 ? <TrendingUp className="h-3 w-3" /> :
                                                                (keyword.scoreChange7d || 0) < 0 ? <TrendingDown className="h-3 w-3" /> :
                                                                    <Minus className="h-3 w-3" />}
                                                            {(keyword.scoreChange7d || 0) > 0 ? '+' : ''}{keyword.scoreChange7d || 0}
                                                        </span>
                                                    )}
                                                </div>
                                                <Button
                                                    size="sm"
                                                    className="gap-1.5 rounded-xl"
                                                    onClick={() => handleAnalyze(keyword)}
                                                    disabled={analyzing === keyword.id}
                                                >
                                                    {analyzing === keyword.id ? (
                                                        <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    ) : (
                                                        <Play className="h-3.5 w-3.5" />
                                                    )}
                                                    분석
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 opacity-0 group-hover:opacity-100"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="rounded-xl">
                                                        <DropdownMenuItem>
                                                            히스토리 보기
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
                                                            설정 수정
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-destructive"
                                                            onClick={() => handleDeleteKeyword(keyword.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            삭제
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <p>추적 중인 키워드가 없습니다.</p>
                                    <CreateKeywordModal
                                        clientId={clientId}
                                        projectId={projects[0]?.id}
                                        onSuccess={handleRefresh}
                                        trigger={
                                            <Button className="mt-4 gap-2" variant="outline">
                                                <Plus className="h-4 w-4" />
                                                첫 키워드 추가
                                            </Button>
                                        }
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Projects Tab */}
                <TabsContent value="projects" className="space-y-4">
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">프로젝트</CardTitle>
                            <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                                <Plus className="h-4 w-4" />
                                새 프로젝트
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {projects.length > 0 ? (
                                <div className="space-y-2">
                                    {projects.map((project) => {
                                        const projectKeywords = keywords.filter(k => k.projectId === project.id);
                                        return (
                                            <div
                                                key={project.id}
                                                className="flex items-center justify-between p-4 rounded-xl bg-muted/30"
                                            >
                                                <div>
                                                    <p className="font-medium">{project.projectName}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {project.description}
                                                    </p>
                                                </div>
                                                <Badge variant="secondary">
                                                    {projectKeywords.length} 키워드
                                                </Badge>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    프로젝트가 없습니다.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Info Tab */}
                <TabsContent value="info" className="space-y-4">
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="text-base">클라이언트 정보</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">회사명</p>
                                    <p className="font-medium">{client.companyName}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">브랜드명</p>
                                    <p className="font-medium">{client.brandName}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">담당자</p>
                                    <p className="font-medium">{client.contactName}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">이메일</p>
                                    <p className="font-medium">{client.contactEmail}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">전화</p>
                                    <p className="font-medium">{client.contactPhone || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">계약 형태</p>
                                    <p className="font-medium">
                                        {client.contractType === 'MONTHLY' ? '월간' :
                                            client.contractType === 'QUARTERLY' ? '분기' :
                                                client.contractType === 'YEARLY' ? '연간' : '프로젝트'}
                                    </p>
                                </div>
                            </div>
                            {client.monthlyBudget && (
                                <div>
                                    <p className="text-sm text-muted-foreground">월 예산</p>
                                    <p className="font-medium">{client.monthlyBudget.toLocaleString()}원</p>
                                </div>
                            )}
                            {client.tags.length > 0 && (
                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">태그</p>
                                    <div className="flex gap-2 flex-wrap">
                                        {client.tags.map((tag) => (
                                            <Badge key={tag} variant="secondary">
                                                #{tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
