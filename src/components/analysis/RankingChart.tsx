'use client';

import { useState, useEffect } from 'react';
import {
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { LLMChartData } from '@/types';

interface RankingChartProps {
    data: LLMChartData[];
}

const chartColors = {
    'GPT-4': '#818cf8',
    'Gemini': '#34d399',
    'Perplexity': '#f472b6',
    'Claude': '#fbbf24',
    'Grok': '#60a5fa',
};

export function RankingChart({ data }: RankingChartProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const radarData = data.map((item) => ({
        model: item.model,
        score: item.score,
        fullMark: 100,
    }));

    // Avoid rendering charts before mount to prevent sizing issues
    if (!mounted) {
        return (
            <div className="h-[320px] flex items-center justify-center">
                <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <Tabs defaultValue="radar" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4 rounded-xl bg-muted/30 p-1">
                <TabsTrigger value="radar" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    레이더 차트
                </TabsTrigger>
                <TabsTrigger value="bar" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    점수 비교
                </TabsTrigger>
                <TabsTrigger value="rank" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    순위 비교
                </TabsTrigger>
            </TabsList>

            <TabsContent value="radar" className="mt-0">
                <div className="h-[320px] w-full min-w-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                            <PolarGrid stroke="#374151" strokeOpacity={0.5} />
                            <PolarAngleAxis
                                dataKey="model"
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                            />
                            <PolarRadiusAxis
                                angle={30}
                                domain={[0, 100]}
                                tick={{ fill: '#6b7280', fontSize: 10 }}
                                axisLine={false}
                            />
                            <Radar
                                name="GEO 점수"
                                dataKey="score"
                                stroke="#818cf8"
                                fill="#818cf8"
                                fillOpacity={0.4}
                                strokeWidth={2}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(17, 17, 27, 0.95)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                                }}
                                formatter={(value) => [`${value}점`, 'GEO 점수']}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </TabsContent>

            <TabsContent value="bar" className="mt-0">
                <div className="h-[320px] w-full min-w-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} layout="vertical" barSize={20}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} horizontal={true} vertical={false} />
                            <XAxis
                                type="number"
                                domain={[0, 100]}
                                stroke="#6b7280"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="model"
                                stroke="#6b7280"
                                fontSize={11}
                                width={72}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(17, 17, 27, 0.95)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                                }}
                                formatter={(value) => [`${value}점`, 'GEO 점수']}
                            />
                            <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                                {data.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={chartColors[entry.model as keyof typeof chartColors]}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </TabsContent>

            <TabsContent value="rank" className="mt-0">
                <div className="h-[320px] w-full min-w-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} layout="vertical" barSize={20}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} horizontal={true} vertical={false} />
                            <XAxis
                                type="number"
                                domain={[0, 5]}
                                reversed
                                stroke="#6b7280"
                                fontSize={11}
                                ticks={[1, 2, 3, 4, 5]}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="model"
                                stroke="#6b7280"
                                fontSize={11}
                                width={72}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(17, 17, 27, 0.95)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                                }}
                                formatter={(value) => [
                                    `평균 ${Number(value).toFixed(1)}위`,
                                    '평균 순위',
                                ]}
                            />
                            <Bar dataKey="avgRank" radius={[0, 6, 6, 0]}>
                                {data.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={chartColors[entry.model as keyof typeof chartColors]}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <p className="text-xs text-muted-foreground text-center mt-3">
                    * 낮을수록 상위 노출 (1위가 가장 좋음)
                </p>
            </TabsContent>
        </Tabs>
    );
}

// GEO Score Summary Cards
interface ScoreCardsProps {
    geoScore: number;
    exposureRate: number;
    bestModel: string;
    avgRank: number;
}

export function ScoreCards({
    geoScore,
    exposureRate,
    bestModel,
    avgRank,
}: ScoreCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="glass-card border-0 rounded-2xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent pointer-events-none" />
                <CardContent className="p-5 relative">
                    <p className="text-sm font-medium text-muted-foreground">전체 GEO 점수</p>
                    <p className="text-4xl font-bold text-gradient-primary mt-2">{geoScore}</p>
                    <p className="text-sm text-muted-foreground mt-2">100점 만점</p>
                </CardContent>
            </Card>

            <Card className="glass-card border-0 rounded-2xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/15 to-transparent pointer-events-none" />
                <CardContent className="p-5 relative">
                    <p className="text-sm font-medium text-muted-foreground">노출률</p>
                    <p className="text-4xl font-bold text-emerald-400 mt-2">{exposureRate}%</p>
                    <p className="text-sm text-muted-foreground mt-2">
                        30개 질문 중 {Math.round(exposureRate * 0.3)}회 노출
                    </p>
                </CardContent>
            </Card>

            <Card className="glass-card border-0 rounded-2xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/15 to-transparent pointer-events-none" />
                <CardContent className="p-5 relative">
                    <p className="text-sm font-medium text-muted-foreground">최고 성과 모델</p>
                    <p className="text-4xl font-bold text-pink-400 mt-2">{bestModel}</p>
                    <p className="text-sm text-muted-foreground mt-2">가장 높은 노출률</p>
                </CardContent>
            </Card>

            <Card className="glass-card border-0 rounded-2xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/15 to-transparent pointer-events-none" />
                <CardContent className="p-5 relative">
                    <p className="text-sm font-medium text-muted-foreground">평균 노출 순위</p>
                    <p className="text-4xl font-bold text-amber-400 mt-2">{avgRank.toFixed(1)}위</p>
                    <p className="text-sm text-muted-foreground mt-2">전체 LLM 평균</p>
                </CardContent>
            </Card>
        </div>
    );
}
