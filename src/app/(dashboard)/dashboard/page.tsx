'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    TrendingUp,
    TrendingDown,
    Minus,
    Eye,
    Target,
    ArrowRight,
    Sparkles,
    Building2,
    Bell,
    AlertTriangle,
    CheckCircle2,
    LineChart,
    Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
} from 'recharts';
import {
    mockAgencyDashboard,
    mockClients,
    mockTrackedKeywords,
    mockAlerts,
    mockRankHistory,
} from '@/lib/data/clients';
import { mockChartData } from '@/lib/mock-data';
import type { ClientStatus } from '@/types';

const statusColors: Record<ClientStatus, string> = {
    ACTIVE: 'text-emerald-400',
    PAUSED: 'text-yellow-400',
    ARCHIVED: 'text-muted-foreground',
};

const chartColors = {
    'GPT-4': '#818cf8',
    'Gemini': '#34d399',
    'Perplexity': '#f472b6',
    'Claude': '#fbbf24',
    'Grok': '#60a5fa',
};

export default function DashboardPage() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const dashboard = mockAgencyDashboard;

    useEffect(() => {
        setMounted(true);
    }, []);

    // 최근 7일 트렌드 데이터
    const trendData = mockRankHistory
        .filter(h => h.keywordId === 'kw-001')
        .slice(-7)
        .map(h => ({
            date: h.date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
            geoScore: h.geoScore,
            exposureRate: Math.round(h.exposureRate.cited),
        }));

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
                    <p className="text-muted-foreground mt-1">
                        전체 클라이언트의 AI 검색 노출 현황을 확인하세요.
                    </p>
                </div>
                <Link href="/analysis">
                    <Button className="gradient-primary gap-2 rounded-xl">
                        <Sparkles className="h-4 w-4" />
                        새 분석 시작
                    </Button>
                </Link>
            </div>

            {/* 알림 배너 */}
            {dashboard.alerts.length > 0 && (
                <div className="flex items-center gap-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
                    <Bell className="h-5 w-5 text-yellow-400 flex-shrink-0" />
                    <div className="flex-1">
                        <p className="font-medium text-yellow-400">
                            {dashboard.alerts.length}개의 새 알림이 있습니다
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {dashboard.alerts[0]?.message}
                        </p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-xl border-yellow-500/30">
                        모두 보기
                    </Button>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                <Card
                    className="glass-card border-0 rounded-2xl overflow-hidden cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => router.push('/clients')}
                >
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">전체 클라이언트</p>
                                <p className="text-3xl font-bold mt-2 tracking-tight">{dashboard.totalClients}</p>
                                <div className="flex items-center gap-1.5 mt-2 text-sm">
                                    <span className="text-emerald-400 font-medium">{dashboard.activeClients}</span>
                                    <span className="text-muted-foreground">운영중</span>
                                </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-primary/10">
                                <Building2 className="h-5 w-5 text-primary" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">평균 GEO 점수</p>
                                <p className="text-3xl font-bold mt-2 tracking-tight">{dashboard.avgGeoScore}</p>
                                <div className="flex items-center gap-1.5 mt-2 text-sm">
                                    <div className="flex items-center gap-1 text-emerald-400">
                                        <TrendingUp className="h-3.5 w-3.5" />
                                        <span className="font-medium">+3.2</span>
                                    </div>
                                    <span className="text-muted-foreground">vs 7일전</span>
                                </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/10">
                                <Target className="h-5 w-5 text-emerald-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card
                    className="glass-card border-0 rounded-2xl overflow-hidden cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => router.push('/tracking')}
                >
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">추적 키워드</p>
                                <p className="text-3xl font-bold mt-2 tracking-tight">{dashboard.trackedKeywords}</p>
                                <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                                    <LineChart className="h-3.5 w-3.5" />
                                    <span>일별 추적 중</span>
                                </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-violet-500/10">
                                <LineChart className="h-5 w-5 text-violet-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">평균 노출률</p>
                                <p className="text-3xl font-bold mt-2 tracking-tight">{dashboard.avgExposureRate}%</p>
                                <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Cited 기준</span>
                                </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-pink-500/10">
                                <Eye className="h-5 w-5 text-pink-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid gap-5 lg:grid-cols-2">
                {/* Trend Chart */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold">전체 GEO 점수 추이</CardTitle>
                            <Badge variant="secondary" className="rounded-lg text-xs font-normal">
                                최근 7일
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        {mounted && trendData.length > 0 ? (
                            <div className="h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} />
                                        <XAxis dataKey="date" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(17, 17, 27, 0.95)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '12px',
                                            }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="geoScore"
                                            stroke="#818cf8"
                                            strokeWidth={2}
                                            fill="url(#colorScore)"
                                            name="GEO 점수"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[280px] flex items-center justify-center text-muted-foreground">
                                데이터를 불러오는 중...
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* LLM Performance Chart */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold">LLM별 평균 점수</CardTitle>
                            <Badge variant="secondary" className="rounded-lg text-xs font-normal">
                                5개 모델
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        {mounted ? (
                            <div className="h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={mockChartData} layout="vertical" barSize={24}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} horizontal={true} vertical={false} />
                                        <XAxis type="number" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                                        <YAxis
                                            type="category"
                                            dataKey="model"
                                            stroke="#6b7280"
                                            fontSize={11}
                                            width={75}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(17, 17, 27, 0.95)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '12px',
                                            }}
                                        />
                                        <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                                            {mockChartData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={chartColors[entry.model as keyof typeof chartColors]}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[280px] flex items-center justify-center text-muted-foreground">
                                데이터를 불러오는 중...
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Client Overview + Attention Items */}
            <div className="grid gap-5 lg:grid-cols-2">
                {/* Client Summary */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold">클라이언트 현황</CardTitle>
                            <Link href="/clients">
                                <Button variant="ghost" size="sm" className="gap-1.5 text-sm rounded-lg">
                                    전체 보기 <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <div className="space-y-2">
                            {dashboard.clientSummaries.slice(0, 5).map((client) => (
                                <Link
                                    key={client.clientId}
                                    href={`/clients/${client.clientId}`}
                                    className="flex items-center justify-between p-4 rounded-xl bg-muted/20 hover:bg-muted/40 transition-all duration-200 group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${client.status === 'ACTIVE' ? 'bg-emerald-400' :
                                            client.status === 'PAUSED' ? 'bg-yellow-400' : 'bg-muted-foreground'
                                            }`} />
                                        <div>
                                            <p className="font-medium group-hover:text-primary transition-colors">
                                                {client.clientName}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {client.keywordCount}개 키워드
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <span className="text-xl font-bold">{client.avgGeoScore}</span>
                                            <div className={`flex items-center justify-end gap-1 text-xs ${client.scoreChange7d > 0 ? 'text-emerald-400' :
                                                client.scoreChange7d < 0 ? 'text-red-400' : 'text-muted-foreground'
                                                }`}>
                                                {client.scoreChange7d > 0 ? <TrendingUp className="h-3 w-3" /> :
                                                    client.scoreChange7d < 0 ? <TrendingDown className="h-3 w-3" /> :
                                                        <Minus className="h-3 w-3" />}
                                                <span>{client.scoreChange7d > 0 ? '+' : ''}{client.scoreChange7d}</span>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Needs Attention */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-yellow-400" />
                                주의가 필요한 키워드
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <div className="space-y-2">
                            {dashboard.needsAttention.map((item) => (
                                <div
                                    key={item.keywordId}
                                    className="flex items-center justify-between p-4 rounded-xl bg-red-500/5 border border-red-500/10"
                                >
                                    <div>
                                        <p className="font-medium">{item.keyword}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.clientName} · {item.reason}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <span className="text-lg font-bold">{item.geoScore}</span>
                                            <div className="flex items-center justify-end gap-1 text-xs text-red-400">
                                                <TrendingDown className="h-3 w-3" />
                                                <span>{item.change}</span>
                                            </div>
                                        </div>
                                        <Button size="sm" variant="outline" className="rounded-lg text-xs">
                                            분석
                                        </Button>
                                    </div>
                                </div>
                            ))}

                            {dashboard.needsAttention.length === 0 && (
                                <div className="flex items-center justify-center py-8 text-muted-foreground">
                                    <CheckCircle2 className="h-5 w-5 mr-2 text-emerald-400" />
                                    모든 키워드가 정상 범위입니다
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Top Performers */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-emerald-400" />
                        성과 우수 키워드
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {dashboard.topPerformers.map((item, idx) => (
                            <div
                                key={item.keywordId}
                                className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-sm">
                                        {idx + 1}
                                    </div>
                                    <div>
                                        <p className="font-medium">{item.keyword}</p>
                                        <p className="text-xs text-muted-foreground">{item.clientName}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-lg font-bold text-emerald-400">{item.geoScore}</span>
                                    <div className="flex items-center justify-end gap-1 text-xs text-emerald-400">
                                        <TrendingUp className="h-3 w-3" />
                                        <span>+{item.change}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
