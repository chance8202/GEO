'use client';

import { useState, useEffect } from 'react';
import {
    LineChart,
    TrendingUp,
    TrendingDown,
    Minus,
    Calendar,
    Filter,
    RefreshCw,
    Building2,
    Download,
    Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    Line,
    ComposedChart,
} from 'recharts';
import {
    mockClients,
    mockProjects,
    mockTrackedKeywords,
    getRankTrend,
    mockRankHistory,
} from '@/lib/data/clients';
import type { LLMProvider } from '@/types';

// LLM 색상
const modelColors: Record<LLMProvider, string> = {
    openai: '#10b981',
    gemini: '#8b5cf6',
    claude: '#f59e0b',
    perplexity: '#3b82f6',
    grok: '#ef4444',
};

const modelNames: Record<LLMProvider, string> = {
    openai: 'GPT-4',
    gemini: 'Gemini',
    claude: 'Claude',
    perplexity: 'Perplexity',
    grok: 'Grok',
};

type Period = '7D' | '30D' | '90D';

export default function TrackingPage() {
    const [selectedPeriod, setSelectedPeriod] = useState<Period>('30D');
    const [selectedClient, setSelectedClient] = useState<string>('all');
    const [selectedKeyword, setSelectedKeyword] = useState<string>(mockTrackedKeywords[0]?.id || '');
    const [searchQuery, setSearchQuery] = useState('');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // 클라이언트별 키워드 필터링
    const filteredKeywords = mockTrackedKeywords.filter(kw => {
        const project = mockProjects.find(p => p.id === kw.projectId);
        const client = project ? mockClients.find(c => c.id === project.clientId) : null;

        if (selectedClient !== 'all' && client?.id !== selectedClient) return false;
        if (searchQuery && !kw.keyword.toLowerCase().includes(searchQuery.toLowerCase())) return false;

        return true;
    });

    const keyword = mockTrackedKeywords.find(k => k.id === selectedKeyword);
    const trend = keyword ? getRankTrend(selectedKeyword, selectedPeriod) : null;

    // 차트 데이터 변환
    const chartData = trend?.dataPoints.map((dp, idx) => ({
        date: dp.date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
        geoScore: Math.round(dp.geoScore),
        exposureRate: Math.round(dp.exposureRate),
    })) || [];

    // 모델별 트렌드 데이터
    const modelTrendData = trend?.modelTrends.map(mt => ({
        model: modelNames[mt.provider],
        avgScore: Math.round(mt.avgScore),
        change: mt.scoreChange,
        direction: mt.trendDirection,
        color: modelColors[mt.provider],
    })) || [];

    // 전체 통계 계산
    const allKeywordsStats = {
        total: filteredKeywords.length,
        improving: filteredKeywords.filter(k => (k.scoreChange7d || 0) > 0).length,
        declining: filteredKeywords.filter(k => (k.scoreChange7d || 0) < 0).length,
        avgScore: Math.round(filteredKeywords.reduce((acc, k) => acc + (k.currentGeoScore || 0), 0) / filteredKeywords.length) || 0,
    };

    return (
        <div className="space-y-6">
            {/* 페이지 헤더 */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">순위 추적</h1>
                    <p className="text-muted-foreground">
                        키워드별 GEO 점수 추이를 일자별로 확인합니다.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2 rounded-xl">
                        <Download className="h-4 w-4" />
                        리포트 다운로드
                    </Button>
                    <Button variant="outline" className="gap-2 rounded-xl">
                        <RefreshCw className="h-4 w-4" />
                        새로고침
                    </Button>
                </div>
            </div>

            {/* 필터 영역 */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="키워드 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted/50 rounded-xl"
                    />
                </div>
                <div className="flex-1">
                    <Select value={selectedClient} onValueChange={setSelectedClient}>
                        <SelectTrigger className="bg-muted/50 rounded-xl">
                            <Building2 className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="전체 클라이언트" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">전체 클라이언트</SelectItem>
                            {mockClients.map((client) => (
                                <SelectItem key={client.id} value={client.id}>
                                    {client.brandName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex-1">
                    <Select value={selectedKeyword} onValueChange={setSelectedKeyword}>
                        <SelectTrigger className="bg-muted/50 rounded-xl">
                            <SelectValue placeholder="키워드 선택" />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredKeywords.map((kw) => {
                                const project = mockProjects.find(p => p.id === kw.projectId);
                                const client = project ? mockClients.find(c => c.id === project.clientId) : null;
                                return (
                                    <SelectItem key={kw.id} value={kw.id}>
                                        <div className="flex items-center gap-2">
                                            <span>{kw.keyword}</span>
                                            {client && (
                                                <span className="text-xs text-muted-foreground">
                                                    ({client.brandName})
                                                </span>
                                            )}
                                        </div>
                                    </SelectItem>
                                );
                            })}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex gap-2">
                    {(['7D', '30D', '90D'] as Period[]).map((period) => (
                        <Button
                            key={period}
                            variant={selectedPeriod === period ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedPeriod(period)}
                            className="rounded-xl"
                        >
                            {period === '7D' ? '7일' : period === '30D' ? '30일' : '90일'}
                        </Button>
                    ))}
                </div>
            </div>

            {/* 요약 카드 */}
            <div className="grid gap-4 md:grid-cols-5">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground">추적 키워드</p>
                        <p className="text-3xl font-bold">{allKeywordsStats.total}</p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground">평균 GEO 점수</p>
                        <p className="text-3xl font-bold">{allKeywordsStats.avgScore}</p>
                    </CardContent>
                </Card>

                {trend && (
                    <>
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="pt-6">
                                <p className="text-sm text-muted-foreground">현재 점수</p>
                                <div className="flex items-center justify-between">
                                    <p className="text-3xl font-bold">{keyword?.currentGeoScore || 0}</p>
                                    <div className={`flex items-center gap-1 ${trend.summary.scoreChange > 0 ? 'text-emerald-400' :
                                        trend.summary.scoreChange < 0 ? 'text-red-400' : 'text-muted-foreground'
                                        }`}>
                                        {trend.summary.scoreChange > 0 ? <TrendingUp className="h-5 w-5" /> :
                                            trend.summary.scoreChange < 0 ? <TrendingDown className="h-5 w-5" /> :
                                                <Minus className="h-5 w-5" />}
                                        <span className="font-medium">
                                            {trend.summary.scoreChange > 0 ? '+' : ''}{trend.summary.scoreChange}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="pt-6">
                                <p className="text-sm text-muted-foreground">최고 점수</p>
                                <p className="text-3xl font-bold text-emerald-400">{trend.summary.maxScore}</p>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="pt-6">
                                <p className="text-sm text-muted-foreground">최저 점수</p>
                                <p className="text-3xl font-bold text-orange-400">{trend.summary.minScore}</p>
                            </CardContent>
                        </Card>
                    </>
                )}

                {!trend && (
                    <>
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="pt-6">
                                <p className="text-sm text-muted-foreground">상승 중</p>
                                <p className="text-3xl font-bold text-emerald-400">{allKeywordsStats.improving}</p>
                            </CardContent>
                        </Card>
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="pt-6">
                                <p className="text-sm text-muted-foreground">하락 중</p>
                                <p className="text-3xl font-bold text-red-400">{allKeywordsStats.declining}</p>
                            </CardContent>
                        </Card>
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="pt-6">
                                <p className="text-sm text-muted-foreground">유지 중</p>
                                <p className="text-3xl font-bold text-muted-foreground">
                                    {allKeywordsStats.total - allKeywordsStats.improving - allKeywordsStats.declining}
                                </p>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>

            {/* 차트 */}
            <div className="grid gap-5 lg:grid-cols-2">
                {/* GEO 점수 추이 */}
                <Card className="glass-card border-0 rounded-2xl lg:col-span-2">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold">GEO 점수 추이</CardTitle>
                            {keyword && (
                                <Badge variant="secondary" className="rounded-lg">
                                    {keyword.keyword}
                                </Badge>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {mounted && chartData.length > 0 ? (
                            <div style={{ width: '100%', height: 320, minWidth: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                        <XAxis
                                            dataKey="date"
                                            stroke="#666"
                                            fontSize={12}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            yAxisId="left"
                                            stroke="#666"
                                            fontSize={12}
                                            domain={[0, 100]}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            yAxisId="right"
                                            orientation="right"
                                            stroke="#666"
                                            fontSize={12}
                                            domain={[0, 100]}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                border: '1px solid #333',
                                                borderRadius: '8px',
                                            }}
                                        />
                                        <Legend />
                                        <Area
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="geoScore"
                                            stroke="#8b5cf6"
                                            strokeWidth={2}
                                            fillOpacity={1}
                                            fill="url(#colorScore)"
                                            name="GEO 점수"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="exposureRate"
                                            stroke="#10b981"
                                            strokeWidth={2}
                                            dot={false}
                                            name="노출률 (%)"
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[320px] flex items-center justify-center text-muted-foreground">
                                데이터를 불러오는 중...
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 모델별 성과 */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">모델별 평균 점수</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {mounted && modelTrendData.length > 0 ? (
                            <div style={{ width: '100%', height: 250, minWidth: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={modelTrendData} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                        <XAxis type="number" domain={[0, 100]} stroke="#666" fontSize={12} />
                                        <YAxis dataKey="model" type="category" stroke="#666" fontSize={12} width={80} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                border: '1px solid #333',
                                                borderRadius: '8px',
                                            }}
                                        />
                                        <Bar dataKey="avgScore" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="점수" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                                데이터를 불러오는 중...
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 모델별 변화 */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">모델별 변화 추이</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {modelTrendData.map((model) => (
                                <div key={model.model} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: model.color }}
                                        />
                                        <span className="font-medium">{model.model}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${model.avgScore}%`,
                                                    backgroundColor: model.color,
                                                }}
                                            />
                                        </div>
                                        <span className="text-lg font-bold w-10 text-right">{model.avgScore}</span>
                                        <div className={`flex items-center gap-1 w-16 ${model.change > 0 ? 'text-emerald-400' :
                                            model.change < 0 ? 'text-red-400' : 'text-muted-foreground'
                                            }`}>
                                            {model.direction === 'UP' ? <TrendingUp className="h-4 w-4" /> :
                                                model.direction === 'DOWN' ? <TrendingDown className="h-4 w-4" /> :
                                                    <Minus className="h-4 w-4" />}
                                            <span className="text-sm">
                                                {model.change > 0 ? '+' : ''}{Math.round(model.change)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* 전체 키워드 현황 */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold">전체 추적 키워드 현황</CardTitle>
                        <Badge variant="outline">{filteredKeywords.length}개</Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {filteredKeywords.map((kw) => {
                            const project = mockProjects.find(p => p.id === kw.projectId);
                            const client = project ? mockClients.find(c => c.id === project.clientId) : null;
                            const change = kw.scoreChange7d || 0;

                            return (
                                <div
                                    key={kw.id}
                                    className={`flex items-center justify-between p-4 rounded-xl transition-colors cursor-pointer ${kw.id === selectedKeyword ? 'bg-primary/10 border border-primary/30' : 'bg-muted/30 hover:bg-muted/50'
                                        }`}
                                    onClick={() => setSelectedKeyword(kw.id)}
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium">{kw.keyword}</p>
                                            {client && (
                                                <Badge variant="outline" className="text-xs">
                                                    {client.brandName}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            마지막 분석: {kw.lastAnalyzedAt?.toLocaleDateString('ko-KR') || '-'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary rounded-full"
                                                style={{ width: `${kw.currentGeoScore || 0}%` }}
                                            />
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold">{kw.currentGeoScore || '-'}</p>
                                            <div className={`flex items-center justify-end gap-1 text-xs ${change > 0 ? 'text-emerald-400' :
                                                change < 0 ? 'text-red-400' : 'text-muted-foreground'
                                                }`}>
                                                {change > 0 ? <TrendingUp className="h-3 w-3" /> :
                                                    change < 0 ? <TrendingDown className="h-3 w-3" /> :
                                                        <Minus className="h-3 w-3" />}
                                                <span>7일: {change > 0 ? '+' : ''}{change}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredKeywords.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                                조건에 맞는 키워드가 없습니다.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
