'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
    ChevronDown,
    ChevronUp,
    Sparkles,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    CheckCircle2,
    Lightbulb,
    Cpu,
} from 'lucide-react';
import type { LLMType, LLMChartData } from '@/types';

interface LLMDetailAnalysisProps {
    chartData: LLMChartData[];
}

const modelIcons: Record<LLMType, { color: string; bgColor: string }> = {
    'GPT-4': { color: '#10b981', bgColor: 'bg-emerald-500/20' },
    'Gemini': { color: '#8b5cf6', bgColor: 'bg-violet-500/20' },
    'Claude': { color: '#f59e0b', bgColor: 'bg-amber-500/20' },
    'Perplexity': { color: '#3b82f6', bgColor: 'bg-blue-500/20' },
    'Grok': { color: '#ef4444', bgColor: 'bg-red-500/20' },
};

const modelOptimizationTips: Record<LLMType, string[]> = {
    'GPT-4': [
        '구조화된 정보 (FAQ, 리스트) 콘텐츠 강화',
        '네이버 플레이스 정보 최신화',
        '블로그 포스팅으로 브랜드 스토리 강화',
    ],
    'Gemini': [
        'Google 마이비즈니스 프로필 완성도 100%',
        '구조화 데이터 (Schema.org) 마크업',
        '리뷰 응답률 향상으로 신뢰도 상승',
    ],
    'Claude': [
        '상세하고 정확한 메뉴/서비스 설명',
        '투명한 가격 정보 공개',
        '차별화된 고유 가치 제안 (USP) 강조',
    ],
    'Perplexity': [
        '권위 있는 외부 사이트 링크 확보',
        '리뷰 사이트 (망고플레이트, 다이닝코드 등) 등록',
        '언론 보도 및 미디어 노출 확대',
    ],
    'Grok': [
        'X (트위터) 프로필 활성화',
        '실시간 트렌드 연계 콘텐츠',
        '소셜 미디어 바이럴 캠페인',
    ],
};

export function LLMDetailAnalysis({ chartData }: LLMDetailAnalysisProps) {
    const [expandedModel, setExpandedModel] = useState<LLMType | null>(null);

    // 점수 기준 정렬
    const sortedData = [...chartData].sort((a, b) => b.score - a.score);
    const bestModel = sortedData[0];
    const worstModel = sortedData[sortedData.length - 1];

    const toggleExpand = (model: LLMType) => {
        setExpandedModel(expandedModel === model ? null : model);
    };

    const getPerformanceLabel = (score: number, avgScore: number) => {
        const diff = score - avgScore;
        if (diff > 10) return { label: '우수', color: 'text-emerald-400', icon: TrendingUp };
        if (diff > 0) return { label: '양호', color: 'text-blue-400', icon: TrendingUp };
        if (diff > -10) return { label: '평균', color: 'text-muted-foreground', icon: null };
        return { label: '개선 필요', color: 'text-orange-400', icon: TrendingDown };
    };

    const avgScore = chartData.reduce((acc, c) => acc + c.score, 0) / chartData.length;

    return (
        <Card className="glass-card border-0 rounded-2xl">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Cpu className="h-5 w-5 text-primary" />
                        LLM별 상세 성과 분석
                    </CardTitle>
                    <div className="flex gap-2">
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                            강점: {bestModel?.model}
                        </Badge>
                        <Badge variant="outline" className="bg-orange-500/10 text-orange-400 border-orange-500/30">
                            약점: {worstModel?.model}
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {sortedData.map((data, index) => {
                    const isExpanded = expandedModel === data.model;
                    const perf = getPerformanceLabel(data.score, avgScore);
                    const tips = modelOptimizationTips[data.model] || [];
                    const isBest = index === 0;
                    const isWorst = index === sortedData.length - 1;

                    return (
                        <div
                            key={data.model}
                            className={`rounded-xl border transition-all ${isBest ? 'border-emerald-500/30 bg-emerald-500/5' :
                                    isWorst ? 'border-orange-500/30 bg-orange-500/5' :
                                        'border-border/50 bg-muted/10'
                                }`}
                        >
                            {/* Header */}
                            <div
                                className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/10 transition-colors rounded-t-xl"
                                onClick={() => toggleExpand(data.model)}
                            >
                                <div className="flex items-center gap-4">
                                    <div
                                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${modelIcons[data.model].bgColor}`}
                                        style={{ borderColor: modelIcons[data.model].color }}
                                    >
                                        <div
                                            className="w-4 h-4 rounded-full"
                                            style={{ backgroundColor: modelIcons[data.model].color }}
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-semibold">{data.model}</h4>
                                            {isBest && (
                                                <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-xs gap-1">
                                                    <Sparkles className="h-3 w-3" />
                                                    최고 성과
                                                </Badge>
                                            )}
                                            {isWorst && (
                                                <Badge className="bg-orange-500/20 text-orange-400 border-0 text-xs gap-1">
                                                    <AlertTriangle className="h-3 w-3" />
                                                    개선 필요
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                                            <span>노출 {data.mentions}회</span>
                                            <span>평균 {data.avgRank > 0 ? `${data.avgRank.toFixed(1)}위` : '-'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm ${perf.color}`}>{perf.label}</span>
                                            {perf.icon && <perf.icon className={`h-4 w-4 ${perf.color}`} />}
                                        </div>
                                        <p className="text-2xl font-bold">{data.score.toFixed(1)}</p>
                                    </div>
                                    <Button variant="ghost" size="sm" className="p-1">
                                        {isExpanded ? (
                                            <ChevronUp className="h-5 w-5" />
                                        ) : (
                                            <ChevronDown className="h-5 w-5" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {/* Expanded Content */}
                            {isExpanded && (
                                <div className="px-4 pb-4 pt-2 border-t border-border/50 space-y-4">
                                    {/* Progress Bars */}
                                    <div className="grid gap-3 md:grid-cols-3">
                                        <div className="space-y-1">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-muted-foreground">점수</span>
                                                <span>{data.score.toFixed(1)}/100</span>
                                            </div>
                                            <Progress value={data.score} className="h-2" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-muted-foreground">노출 횟수</span>
                                                <span>{data.mentions}회</span>
                                            </div>
                                            <Progress value={Math.min(data.mentions * 3, 100)} className="h-2" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-muted-foreground">순위 점수</span>
                                                <span>{data.avgRank > 0 ? `${data.avgRank.toFixed(1)}위` : '-'}</span>
                                            </div>
                                            <Progress value={data.avgRank > 0 ? Math.max(0, 100 - data.avgRank * 20) : 0} className="h-2" />
                                        </div>
                                    </div>

                                    {/* Optimization Tips */}
                                    <div className="p-3 rounded-lg bg-muted/20">
                                        <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                            <Lightbulb className="h-4 w-4 text-yellow-400" />
                                            {data.model} 최적화 전략
                                        </p>
                                        <ul className="space-y-1">
                                            {tips.map((tip, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                                                    {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}
