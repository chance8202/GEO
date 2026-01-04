'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    Trophy,
    TrendingUp,
    TrendingDown,
    Minus,
    Users,
    Target,
    Lightbulb,
} from 'lucide-react';

interface Competitor {
    name: string;
    geoScore: number;
    mentions: number;
    avgRank: number;
    strongModels: string[];
}

interface CompetitorBenchmarkProps {
    myBrandName: string;
    myGeoScore: number;
    competitors?: Competitor[];
}

export function CompetitorBenchmark({
    myBrandName,
    myGeoScore,
    competitors,
}: CompetitorBenchmarkProps) {
    // Mock 경쟁사 데이터 (실제로는 분석 결과에서 추출)
    const competitorData: Competitor[] = competitors || [
        {
            name: '경쟁사 A',
            geoScore: 68.5,
            mentions: 45,
            avgRank: 2.1,
            strongModels: ['GPT-4', 'Claude'],
        },
        {
            name: '경쟁사 B',
            geoScore: 52.3,
            mentions: 32,
            avgRank: 3.8,
            strongModels: ['Perplexity'],
        },
        {
            name: '경쟁사 C',
            geoScore: 45.7,
            mentions: 28,
            avgRank: 4.2,
            strongModels: ['Gemini'],
        },
    ];

    // 내 업체 포함한 전체 순위
    const allBrands = [
        { name: myBrandName, geoScore: myGeoScore, isMe: true },
        ...competitorData.map(c => ({ ...c, isMe: false })),
    ].sort((a, b) => b.geoScore - a.geoScore);

    const myRank = allBrands.findIndex(b => b.isMe) + 1;
    const avgCompetitorScore = competitorData.reduce((acc, c) => acc + c.geoScore, 0) / competitorData.length;
    const scoreDiff = myGeoScore - avgCompetitorScore;

    // 차별화 전략 제안
    const strategies = [
        {
            icon: Target,
            title: '노출 약점 LLM 공략',
            description: '경쟁사가 강하고 내가 약한 LLM을 집중 최적화',
            priority: 'HIGH',
        },
        {
            icon: TrendingUp,
            title: '순위 역전 가능 키워드',
            description: '근소한 차이로 밀리는 키워드 우선 공략',
            priority: 'HIGH',
        },
        {
            icon: Lightbulb,
            title: '미개척 의도 선점',
            description: '경쟁사 노출 없는 검색 의도 카테고리 진입',
            priority: 'MEDIUM',
        },
    ];

    return (
        <Card className="glass-card border-0 rounded-2xl">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" />
                        경쟁사 벤치마킹
                    </CardTitle>
                    <Badge variant="outline">
                        {competitorData.length}개 경쟁사 분석
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* My Position */}
                <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary">
                                <Trophy className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <p className="font-semibold">{myBrandName}</p>
                                <p className="text-xs text-muted-foreground">현재 {myRank}위</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-primary">{myGeoScore.toFixed(1)}</p>
                            <div className={`flex items-center gap-1 text-sm ${scoreDiff > 0 ? 'text-emerald-400' : scoreDiff < 0 ? 'text-red-400' : 'text-muted-foreground'
                                }`}>
                                {scoreDiff > 0 ? <TrendingUp className="h-4 w-4" /> :
                                    scoreDiff < 0 ? <TrendingDown className="h-4 w-4" /> :
                                        <Minus className="h-4 w-4" />}
                                <span>경쟁 평균 대비 {scoreDiff > 0 ? '+' : ''}{scoreDiff.toFixed(1)}</span>
                            </div>
                        </div>
                    </div>
                    <Progress value={myGeoScore} className="h-2" />
                </div>

                {/* Competitor List */}
                <div className="space-y-3">
                    {competitorData.map((comp, index) => {
                        const diff = myGeoScore - comp.geoScore;
                        const isWinning = diff > 0;

                        return (
                            <div
                                key={comp.name}
                                className="flex items-center justify-between p-3 rounded-xl bg-muted/20 hover:bg-muted/30 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted/50 text-sm font-semibold">
                                        {index + 2}
                                    </div>
                                    <div>
                                        <p className="font-medium">{comp.name}</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            {comp.strongModels.map(model => (
                                                <Badge key={model} variant="outline" className="text-[10px] px-1.5 py-0">
                                                    {model}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-24">
                                        <Progress value={comp.geoScore} className="h-1.5" />
                                    </div>
                                    <div className="text-right w-16">
                                        <p className="font-bold">{comp.geoScore.toFixed(1)}</p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={`w-20 justify-center ${isWinning
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                : 'bg-red-500/10 text-red-400 border-red-500/30'
                                            }`}
                                    >
                                        {isWinning ? '+' : ''}{diff.toFixed(1)}
                                    </Badge>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Differentiation Strategies */}
                <div className="pt-4 border-t border-border/50">
                    <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-yellow-400" />
                        차별화 전략 추천
                    </h4>
                    <div className="grid gap-3 md:grid-cols-3">
                        {strategies.map((strategy) => (
                            <div
                                key={strategy.title}
                                className="p-3 rounded-xl bg-muted/20 border border-border/50"
                            >
                                <div className="flex items-start gap-2 mb-2">
                                    <strategy.icon className="h-4 w-4 text-primary mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">{strategy.title}</p>
                                        <Badge
                                            variant="outline"
                                            className={`text-[10px] mt-1 ${strategy.priority === 'HIGH'
                                                    ? 'bg-red-500/10 text-red-400 border-red-500/30'
                                                    : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                                                }`}
                                        >
                                            {strategy.priority}
                                        </Badge>
                                    </div>
                                </div>
                                <p className="text-xs text-muted-foreground">{strategy.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
