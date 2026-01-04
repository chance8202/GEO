'use client';

import { useState, useMemo } from 'react';
import {
    TrendingUp,
    TrendingDown,
    Medal,
    ChevronRight,
    Building2,
    Search,
    ArrowUpDown,
    Eye,
    Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    Legend,
} from 'recharts';
import { mockCompetitors, mockChartData } from '@/lib/mock-data';
import { mockClients, mockTrackedKeywords, mockProjects } from '@/lib/data/clients';

const chartColors = ['#818cf8', '#f472b6', '#fbbf24', '#34d399', '#60a5fa'];
const modelColors = {
    'GPT-4': '#10b981',
    'Gemini': '#8b5cf6',
    'Claude': '#f59e0b',
    'Perplexity': '#3b82f6',
    'Grok': '#ef4444',
};

export default function CompetitorsPage() {
    const [selectedClient, setSelectedClient] = useState<string>('all');
    const [selectedKeyword, setSelectedKeyword] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'score' | 'mentions' | 'rank'>('score');
    const [mounted, setMounted] = useState(true);

    // 클라이언트별 키워드 필터링
    const filteredKeywords = useMemo(() => {
        if (selectedClient === 'all') return mockTrackedKeywords;
        const clientProjects = mockProjects.filter(p => p.clientId === selectedClient);
        return mockTrackedKeywords.filter(kw =>
            clientProjects.some(p => p.id === kw.projectId)
        );
    }, [selectedClient]);

    const myBusiness = {
        name: '보라매 갈비집',
        totalMentions: 111,
        avgRank: 2.3,
        geoScore: 72.5,
    };

    const allBusinesses = useMemo(() => {
        let businesses = [myBusiness, ...mockCompetitors];

        // 검색 필터
        if (searchQuery) {
            businesses = businesses.filter(b =>
                b.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // 정렬
        return businesses.sort((a, b) => {
            if (sortBy === 'score') return b.geoScore - a.geoScore;
            if (sortBy === 'mentions') return b.totalMentions - a.totalMentions;
            return a.avgRank - b.avgRank;
        });
    }, [searchQuery, sortBy]);

    const comparisonData = allBusinesses.map((b) => ({
        name: b.name.length > 8 ? b.name.slice(0, 8) + '...' : b.name,
        score: b.geoScore,
        mentions: b.totalMentions,
        fullName: b.name,
    }));

    // 레이더 차트 데이터 (모델별 비교)
    const radarData = [
        { model: 'GPT-4', 내업체: 75, 경쟁1: 68, 경쟁2: 82 },
        { model: 'Gemini', 내업체: 80, 경쟁1: 72, 경쟁2: 65 },
        { model: 'Claude', 내업체: 68, 경쟁1: 85, 경쟁2: 70 },
        { model: 'Perplexity', 내업체: 72, 경쟁1: 60, 경쟁2: 78 },
        { model: 'Grok', 내업체: 65, 경쟁1: 70, 경쟁2: 62 },
    ];

    // 경쟁사 대비 내 업체 분석
    const myRank = allBusinesses.findIndex(b => b.name === myBusiness.name) + 1;
    const avgCompetitorScore = mockCompetitors.reduce((acc, c) => acc + c.geoScore, 0) / mockCompetitors.length;
    const scoreDiff = myBusiness.geoScore - avgCompetitorScore;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">경쟁사 분석</h1>
                    <p className="text-muted-foreground">
                        동일 키워드에서 경쟁 업체들의 AI 검색 노출 현황을 비교합니다.
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="경쟁사 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted/50 rounded-xl"
                    />
                </div>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                    <SelectTrigger className="w-[180px] bg-muted/50 rounded-xl">
                        <Building2 className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="클라이언트" />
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
                <Select value={selectedKeyword} onValueChange={setSelectedKeyword}>
                    <SelectTrigger className="w-[200px] bg-muted/50 rounded-xl">
                        <SelectValue placeholder="키워드 선택" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">전체 키워드</SelectItem>
                        {filteredKeywords.map((kw) => (
                            <SelectItem key={kw.id} value={kw.id}>
                                {kw.keyword}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <div className="flex gap-2">
                    <Button
                        variant={sortBy === 'score' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSortBy('score')}
                        className="rounded-xl"
                    >
                        점수순
                    </Button>
                    <Button
                        variant={sortBy === 'mentions' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSortBy('mentions')}
                        className="rounded-xl"
                    >
                        언급순
                    </Button>
                    <Button
                        variant={sortBy === 'rank' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSortBy('rank')}
                        className="rounded-xl"
                    >
                        순위순
                    </Button>
                </div>
            </div>

            {/* My Position Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="glass-card border-0 rounded-2xl ring-2 ring-primary">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Medal className="h-5 w-5 text-amber-400" />
                            <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                                {myRank}위
                            </Badge>
                            <Badge className="bg-emerald-500/20 text-emerald-400 border-0">내 업체</Badge>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">{myBusiness.name}</h3>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">GEO 점수</span>
                                <span className="font-bold text-primary">{myBusiness.geoScore}점</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">총 언급</span>
                                <span className="font-medium">{myBusiness.totalMentions}회</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">평균 순위</span>
                                <span className="font-medium">{myBusiness.avgRank}위</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-xl bg-primary/10">
                                <Target className="h-5 w-5 text-primary" />
                            </div>
                            <p className="text-sm text-muted-foreground">경쟁 업체 수</p>
                        </div>
                        <p className="text-3xl font-bold">{mockCompetitors.length}</p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-xl bg-emerald-500/10">
                                <TrendingUp className="h-5 w-5 text-emerald-400" />
                            </div>
                            <p className="text-sm text-muted-foreground">경쟁사 평균 대비</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <p className={`text-3xl font-bold ${scoreDiff >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {scoreDiff >= 0 ? '+' : ''}{scoreDiff.toFixed(1)}
                            </p>
                            {scoreDiff >= 0 ? (
                                <TrendingUp className="h-6 w-6 text-emerald-400" />
                            ) : (
                                <TrendingDown className="h-6 w-6 text-red-400" />
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-xl bg-yellow-500/10">
                                <Eye className="h-5 w-5 text-yellow-400" />
                            </div>
                            <p className="text-sm text-muted-foreground">경쟁사 평균 점수</p>
                        </div>
                        <p className="text-3xl font-bold">{avgCompetitorScore.toFixed(1)}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-5 lg:grid-cols-2">
                {/* Comparison Chart */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <CardTitle>GEO 점수 비교</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {mounted ? (
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={comparisonData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                                        <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(17, 17, 27, 0.95)',
                                                border: '1px solid #374151',
                                                borderRadius: '12px',
                                            }}
                                        />
                                        <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                                            {comparisonData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={
                                                        entry.fullName === myBusiness.name
                                                            ? '#818cf8'
                                                            : chartColors[(index + 1) % chartColors.length]
                                                    }
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                데이터 로딩 중...
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Radar Chart */}
                <Card className="glass-card border-0 rounded-2xl">
                    <CardHeader>
                        <CardTitle>LLM별 경쟁력 비교</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {mounted ? (
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart data={radarData}>
                                        <PolarGrid stroke="#374151" />
                                        <PolarAngleAxis dataKey="model" stroke="#9ca3af" fontSize={12} />
                                        <PolarRadiusAxis domain={[0, 100]} stroke="#9ca3af" fontSize={10} />
                                        <Radar
                                            name="내 업체"
                                            dataKey="내업체"
                                            stroke="#818cf8"
                                            fill="#818cf8"
                                            fillOpacity={0.3}
                                        />
                                        <Radar
                                            name="경쟁사 1"
                                            dataKey="경쟁1"
                                            stroke="#f472b6"
                                            fill="#f472b6"
                                            fillOpacity={0.2}
                                        />
                                        <Radar
                                            name="경쟁사 2"
                                            dataKey="경쟁2"
                                            stroke="#fbbf24"
                                            fill="#fbbf24"
                                            fillOpacity={0.2}
                                        />
                                        <Legend />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                데이터 로딩 중...
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Detailed Comparison */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>상세 경쟁 분석</CardTitle>
                        <Badge variant="outline">{allBusinesses.length - 1}개 경쟁사</Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {mockCompetitors.map((competitor, index) => (
                            <div
                                key={competitor.name}
                                className="p-4 rounded-xl bg-muted/20 hover:bg-muted/30 transition-colors"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <Badge variant="secondary" className="text-sm">
                                            {index + 2}위
                                        </Badge>
                                        <div>
                                            <h3 className="font-semibold">{competitor.name}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {competitor.domain}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${competitor.geoScore >= myBusiness.geoScore
                                                        ? 'bg-red-400'
                                                        : 'bg-emerald-400'
                                                        }`}
                                                    style={{ width: `${competitor.geoScore}%` }}
                                                />
                                            </div>
                                            <p className="text-2xl font-bold">{competitor.geoScore}점</p>
                                        </div>
                                        <div className="flex items-center gap-1 text-sm justify-end">
                                            {competitor.geoScore < myBusiness.geoScore ? (
                                                <>
                                                    <TrendingDown className="h-4 w-4 text-green-400" />
                                                    <span className="text-green-400">
                                                        내 업체보다 {(myBusiness.geoScore - competitor.geoScore).toFixed(1)}점 낮음
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <TrendingUp className="h-4 w-4 text-red-400" />
                                                    <span className="text-red-400">
                                                        내 업체보다 {(competitor.geoScore - myBusiness.geoScore).toFixed(1)}점 높음
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-5 gap-2">
                                    {competitor.modelBreakdown.map((breakdown) => (
                                        <div
                                            key={breakdown.model}
                                            className="text-center p-2 rounded-lg bg-muted/30"
                                        >
                                            <p className="text-xs text-muted-foreground mb-1">
                                                {breakdown.model}
                                            </p>
                                            <p className="font-medium">{breakdown.mentions}회</p>
                                            <p className="text-xs text-muted-foreground">
                                                평균 {breakdown.avgRank}위
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
