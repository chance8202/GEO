'use client';

import { Progress } from '@/components/ui/progress';
import { Sparkles } from 'lucide-react';
import type { LLMType } from '@/types';

interface ProgressSectionProps {
    progress: number;
    total: number;
    currentModel?: LLMType;
    currentQuery?: string;
}

const modelColors: Record<LLMType, string> = {
    'GPT-4': 'from-indigo-500 to-purple-500',
    'Gemini': 'from-green-500 to-teal-500',
    'Perplexity': 'from-pink-500 to-rose-500',
    'Claude': 'from-amber-500 to-orange-500',
    'Grok': 'from-blue-500 to-cyan-500',
};

export function ProgressSection({
    progress,
    total,
    currentModel,
    currentQuery,
}: ProgressSectionProps) {
    const percentage = Math.round((progress / total) * 100);

    return (
        <div className="glass-card rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center animate-pulse-glow">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
                    </div>
                    <div>
                        <h3 className="font-semibold">분석 진행 중...</h3>
                        <p className="text-sm text-muted-foreground">
                            {progress} / {total} 완료 ({percentage}%)
                        </p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm font-medium">예상 남은 시간</p>
                    <p className="text-xl font-bold text-primary">
                        {Math.ceil(((total - progress) / total) * 120)}초
                    </p>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
                <Progress value={percentage} className="h-3" />
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>시작</span>
                    <span className="flex items-center gap-1">
                        {currentModel && (
                            <span
                                className={`inline-block w-2 h-2 rounded-full bg-gradient-to-r ${modelColors[currentModel]
                                    }`}
                            />
                        )}
                        {currentModel || 'GPT-4'} 분석 중
                    </span>
                    <span>완료</span>
                </div>
            </div>

            {/* Current Query */}
            {currentQuery && (
                <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">현재 분석 중인 질문</p>
                    <p className="text-sm font-medium">"{currentQuery}"</p>
                </div>
            )}

            {/* Model Progress */}
            <div className="grid grid-cols-5 gap-2">
                {(['GPT-4', 'Gemini', 'Perplexity', 'Claude', 'Grok'] as LLMType[]).map(
                    (model, index) => {
                        const modelProgress = Math.min(
                            30,
                            Math.max(0, progress - index * 30)
                        );
                        const modelPercentage = Math.round((modelProgress / 30) * 100);
                        const isActive = progress >= index * 30 && progress < (index + 1) * 30;

                        return (
                            <div
                                key={model}
                                className={`text-center p-2 rounded-lg transition-all ${isActive
                                        ? 'bg-primary/20 ring-2 ring-primary/50'
                                        : modelPercentage === 100
                                            ? 'bg-green-500/20'
                                            : 'bg-muted/30'
                                    }`}
                            >
                                <p className="text-xs font-medium mb-1">{model}</p>
                                <p
                                    className={`text-lg font-bold ${modelPercentage === 100
                                            ? 'text-green-400'
                                            : isActive
                                                ? 'text-primary'
                                                : 'text-muted-foreground'
                                        }`}
                                >
                                    {modelPercentage}%
                                </p>
                            </div>
                        );
                    }
                )}
            </div>
        </div>
    );
}
