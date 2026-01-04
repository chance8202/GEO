'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Trophy,
    TrendingUp,
    TrendingDown,
    Target,
    Award,
    Zap,
    ArrowRight,
    Calendar,
    CheckCircle2,
} from 'lucide-react';

interface ExecutiveSummaryProps {
    geoScore: number;
    exposureRate: number;
    bestModel: string;
    avgRank: number;
    keyword: string;
    totalQueries: number;
}

type GradeInfo = {
    grade: string;
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    description: string;
};

function getGradeInfo(score: number): GradeInfo {
    if (score >= 90) {
        return {
            grade: 'S',
            label: 'EXCELLENT',
            color: 'text-amber-300',
            bgColor: 'bg-gradient-to-br from-amber-500/30 to-yellow-500/20',
            borderColor: 'border-amber-500/50',
            description: 'AI 검색 최적화가 완벽한 상태입니다. 현재 전략을 유지하세요.',
        };
    }
    if (score >= 75) {
        return {
            grade: 'A',
            label: 'GREAT',
            color: 'text-emerald-400',
            bgColor: 'bg-gradient-to-br from-emerald-500/30 to-green-500/20',
            borderColor: 'border-emerald-500/50',
            description: '우수한 AI 노출 성과입니다. 세부 최적화로 S등급 달성 가능.',
        };
    }
    if (score >= 60) {
        return {
            grade: 'B',
            label: 'GOOD',
            color: 'text-blue-400',
            bgColor: 'bg-gradient-to-br from-blue-500/30 to-cyan-500/20',
            borderColor: 'border-blue-500/50',
            description: '양호한 수준이나 개선 여지가 있습니다. 전략 리포트를 확인하세요.',
        };
    }
    if (score >= 40) {
        return {
            grade: 'C',
            label: 'FAIR',
            color: 'text-orange-400',
            bgColor: 'bg-gradient-to-br from-orange-500/30 to-yellow-500/20',
            borderColor: 'border-orange-500/50',
            description: 'AI 검색 노출이 부족합니다. 콘텐츠 전략 재정비가 필요합니다.',
        };
    }
    return {
        grade: 'D',
        label: 'NEEDS WORK',
        color: 'text-red-400',
        bgColor: 'bg-gradient-to-br from-red-500/30 to-rose-500/20',
        borderColor: 'border-red-500/50',
        description: '긴급 개선이 필요합니다. 전략 컨설팅을 추천드립니다.',
    };
}

export function ExecutiveSummary({
    geoScore,
    exposureRate,
    bestModel,
    avgRank,
    keyword,
    totalQueries,
}: ExecutiveSummaryProps) {
    const gradeInfo = getGradeInfo(geoScore);

    const roadmapSteps = [
        { week: '1주차', title: '콘텐츠 진단', tasks: ['현황 분석 리뷰', '경쟁사 벤치마킹', '우선순위 도출'] },
        { week: '2주차', title: '기초 최적화', tasks: ['메타 정보 보강', '구조화 데이터', '리뷰 확보 전략'] },
        { week: '3주차', title: '콘텐츠 강화', tasks: ['블로그 포스팅', 'FAQ 페이지', '소셜 미디어'] },
        { week: '4주차', title: '성과 검증', tasks: ['재분석 실시', 'KPI 비교', '차기 전략 수립'] },
    ];

    return (
        <div className="space-y-6">
            {/* Hero Section with Grade */}
            <Card className={`glass-card border-0 overflow-hidden rounded-2xl ${gradeInfo.bgColor}`}>
                <CardContent className="p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                        {/* Grade Display */}
                        <div className="flex items-center gap-6">
                            <div className={`relative p-1 rounded-2xl ${gradeInfo.borderColor} border-2`}>
                                <div className={`flex h-28 w-28 items-center justify-center rounded-xl ${gradeInfo.bgColor}`}>
                                    <div className="text-center">
                                        <p className={`text-5xl font-black ${gradeInfo.color}`}>{gradeInfo.grade}</p>
                                        <p className={`text-xs font-semibold tracking-wider ${gradeInfo.color} opacity-80`}>
                                            {gradeInfo.label}
                                        </p>
                                    </div>
                                </div>
                                <div className="absolute -top-2 -right-2">
                                    <Trophy className={`h-6 w-6 ${gradeInfo.color}`} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs">GEO 종합 점수</Badge>
                                </div>
                                <p className="text-4xl font-bold">{geoScore.toFixed(1)}<span className="text-lg text-muted-foreground">/100</span></p>
                                <p className="text-sm text-muted-foreground max-w-sm">{gradeInfo.description}</p>
                            </div>
                        </div>

                        {/* Key Metrics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="p-4 rounded-xl bg-background/50 backdrop-blur-sm text-center">
                                <Target className="h-5 w-5 mx-auto mb-2 text-primary" />
                                <p className="text-2xl font-bold">{exposureRate.toFixed(1)}%</p>
                                <p className="text-xs text-muted-foreground">AI 노출률</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/50 backdrop-blur-sm text-center">
                                <Award className="h-5 w-5 mx-auto mb-2 text-emerald-400" />
                                <p className="text-2xl font-bold">{bestModel}</p>
                                <p className="text-xs text-muted-foreground">최고 성과 LLM</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/50 backdrop-blur-sm text-center">
                                <TrendingUp className="h-5 w-5 mx-auto mb-2 text-blue-400" />
                                <p className="text-2xl font-bold">{avgRank > 0 ? avgRank.toFixed(1) : '-'}위</p>
                                <p className="text-xs text-muted-foreground">평균 순위</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/50 backdrop-blur-sm text-center">
                                <Zap className="h-5 w-5 mx-auto mb-2 text-yellow-400" />
                                <p className="text-2xl font-bold">{totalQueries * 5}</p>
                                <p className="text-xs text-muted-foreground">총 분석 수</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* 30-Day Roadmap */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-xl bg-primary/20">
                            <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold">30일 전략 실행 로드맵</h3>
                            <p className="text-sm text-muted-foreground">GEO 점수 +15점 달성을 위한 단계별 플랜</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {roadmapSteps.map((step, index) => (
                            <div
                                key={step.week}
                                className="relative p-4 rounded-xl bg-muted/20 border border-border/50"
                            >
                                {index < 3 && (
                                    <ArrowRight className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
                                )}
                                <Badge variant="outline" className="mb-3 text-xs">
                                    {step.week}
                                </Badge>
                                <h4 className="font-semibold mb-2">{step.title}</h4>
                                <ul className="space-y-1">
                                    {step.tasks.map((task) => (
                                        <li key={task} className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <CheckCircle2 className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                                            {task}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
