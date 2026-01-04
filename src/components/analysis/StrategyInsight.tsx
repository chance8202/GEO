'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, FileText, Globe } from 'lucide-react';

interface StrategyInsightProps {
    insight: string;
}

export function StrategyInsight({ insight }: StrategyInsightProps) {
    // Simple markdown-like rendering
    const renderMarkdown = (text: string) => {
        const lines = text.split('\n');
        const elements: React.ReactNode[] = [];

        lines.forEach((line, index) => {
            if (line.startsWith('## ')) {
                elements.push(
                    <h2
                        key={index}
                        className="text-xl font-bold mt-6 mb-3 text-gradient-primary"
                    >
                        {line.slice(3)}
                    </h2>
                );
            } else if (line.startsWith('### ')) {
                elements.push(
                    <h3 key={index} className="text-lg font-semibold mt-4 mb-2">
                        {line.slice(4)}
                    </h3>
                );
            } else if (line.startsWith('- **')) {
                const match = line.match(/- \*\*(.+?)\*\*:?\s*(.*)/);
                if (match) {
                    elements.push(
                        <div key={index} className="flex items-start gap-2 my-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                            <p>
                                <strong className="text-foreground">{match[1]}</strong>
                                {match[2] && `: ${match[2]}`}
                            </p>
                        </div>
                    );
                }
            } else if (line.startsWith('- ')) {
                elements.push(
                    <div key={index} className="flex items-start gap-2 my-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">{line.slice(2)}</p>
                    </div>
                );
            } else if (line.match(/^\d+\./)) {
                const match = line.match(/^(\d+)\.\s+\*\*(.+?)\*\*:?\s*(.*)/);
                if (match) {
                    elements.push(
                        <div key={index} className="flex items-start gap-3 my-3 p-3 bg-muted/20 rounded-lg">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full gradient-primary text-xs font-bold text-white flex-shrink-0">
                                {match[1]}
                            </div>
                            <div>
                                <p className="font-semibold">{match[2]}</p>
                                {match[3] && (
                                    <p className="text-sm text-muted-foreground mt-1">{match[3]}</p>
                                )}
                            </div>
                        </div>
                    );
                }
            } else if (line.trim()) {
                elements.push(
                    <p key={index} className="my-2 text-muted-foreground leading-relaxed">
                        {line}
                    </p>
                );
            }
        });

        return elements;
    };

    return (
        <Card className="glass-card border-0 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-purple-500/5 pointer-events-none" />
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-warning">
                        <Lightbulb className="h-4 w-4 text-white" />
                    </div>
                    AI 전략 제언
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <FileText className="h-5 w-5 text-blue-400" />
                        <div>
                            <p className="text-sm font-medium">콘텐츠 전략</p>
                            <p className="text-xs text-muted-foreground">블로그/SNS 최적화</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                        <TrendingUp className="h-5 w-5 text-green-400" />
                        <div>
                            <p className="text-sm font-medium">리뷰 관리</p>
                            <p className="text-xs text-muted-foreground">평판 점수 개선</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <Globe className="h-5 w-5 text-purple-400" />
                        <div>
                            <p className="text-sm font-medium">기술 최적화</p>
                            <p className="text-xs text-muted-foreground">웹사이트/지도 정보</p>
                        </div>
                    </div>
                </div>

                {/* Insight Content */}
                <div className="prose prose-invert max-w-none">
                    {renderMarkdown(insight)}
                </div>

                {/* Expected Impact */}
                <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-purple-500/10 border border-primary/20">
                    <p className="text-sm font-medium text-primary mb-2">📈 예상 효과</p>
                    <p className="text-sm text-muted-foreground">
                        위 전략을 실행하면 4주 내 GEO 점수 <strong className="text-green-400">+15~20점</strong> 상승 및
                        노출률 <strong className="text-green-400">+10~15%</strong> 개선을 기대할 수 있습니다.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
