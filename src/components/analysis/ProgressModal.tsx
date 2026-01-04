'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    X,
    Clock,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    Loader2,
    Sparkles,
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { LLMType, LLMProvider } from '@/types';

interface ProgressModalProps {
    isOpen: boolean;
    onClose: () => void;
    jobId: string;
    keyword: string;
    initialStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

const providerToLLMType: Record<LLMProvider, LLMType> = {
    openai: 'GPT-4',
    gemini: 'Gemini',
    claude: 'Claude',
    perplexity: 'Perplexity',
    grok: 'Grok',
};

const modelColors: Record<LLMType, string> = {
    'GPT-4': '#10b981',
    'Gemini': '#8b5cf6',
    'Claude': '#f59e0b',
    'Perplexity': '#3b82f6',
    'Grok': '#ef4444',
};

const modelOrder: LLMType[] = ['GPT-4', 'Gemini', 'Claude', 'Perplexity', 'Grok'];

export function ProgressModal({
    isOpen,
    onClose,
    jobId,
    keyword,
    initialStatus,
}: ProgressModalProps) {
    const router = useRouter();
    const [status, setStatus] = useState(initialStatus);
    const [progress, setProgress] = useState(0);
    const [total, setTotal] = useState(150);
    const [currentModel, setCurrentModel] = useState<LLMType | undefined>();
    const [currentQuery, setCurrentQuery] = useState<string | undefined>();
    const [error, setError] = useState<string | undefined>();
    const [completedModels, setCompletedModels] = useState<LLMType[]>([]);

    const pollStatus = useCallback(async () => {
        if (!isOpen) return true;

        try {
            const res = await fetch(`/api/analysis/${jobId}/status`);

            if (!res.ok) {
                if (res.status === 404) {
                    // Mock 데이터 시뮬레이션
                    setStatus('COMPLETED');
                    setProgress(150);
                    return true;
                }
                throw new Error('Failed to fetch status');
            }

            const data = await res.json();

            setStatus(data.status);
            setProgress(data.progress?.current || 0);
            setTotal(data.progress?.total || 150);
            setError(data.error);

            if (data.progress?.currentProvider) {
                const model = providerToLLMType[data.progress.currentProvider as LLMProvider];
                setCurrentModel(model);

                // 완료된 모델 계산 (각 모델당 30개 쿼리)
                const current = data.progress.current || 0;
                const completed: LLMType[] = [];
                if (current >= 30) completed.push('GPT-4');
                if (current >= 60) completed.push('Gemini');
                if (current >= 90) completed.push('Claude');
                if (current >= 120) completed.push('Perplexity');
                if (current >= 150) completed.push('Grok');
                setCompletedModels(completed);
            }

            if (data.progress?.currentQuery) {
                setCurrentQuery(data.progress.currentQuery);
            }

            return data.status === 'COMPLETED' || data.status === 'FAILED';
        } catch (err) {
            console.error('Status poll error:', err);
            return false;
        }
    }, [isOpen, jobId]);

    useEffect(() => {
        if (!isOpen) return;

        let intervalId: NodeJS.Timeout;

        const startPolling = async () => {
            const done = await pollStatus();
            if (!done) {
                intervalId = setInterval(async () => {
                    const isDone = await pollStatus();
                    if (isDone && intervalId) {
                        clearInterval(intervalId);
                    }
                }, 2000);
            }
        };

        startPolling();

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [isOpen, pollStatus]);

    const handleViewResult = () => {
        router.push(`/analysis/${jobId}`);
        onClose();
    };

    const progressPercent = total > 0 ? (progress / total) * 100 : 0;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-lg bg-background/95 backdrop-blur-xl border-border/50">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-3">
                        {status === 'COMPLETED' ? (
                            <div className="p-2 rounded-xl bg-emerald-500/20">
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            </div>
                        ) : status === 'FAILED' ? (
                            <div className="p-2 rounded-xl bg-red-500/20">
                                <AlertCircle className="h-5 w-5 text-red-400" />
                            </div>
                        ) : (
                            <div className="p-2 rounded-xl bg-primary/20">
                                <Loader2 className="h-5 w-5 text-primary animate-spin" />
                            </div>
                        )}
                        <div>
                            <p className="font-semibold">"{keyword}"</p>
                            <p className="text-sm font-normal text-muted-foreground">
                                {status === 'PENDING' && '분석 대기 중...'}
                                {status === 'PROCESSING' && '분석 진행 중...'}
                                {status === 'COMPLETED' && '분석 완료!'}
                                {status === 'FAILED' && '분석 실패'}
                            </p>
                        </div>
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Progress Bar */}
                    {(status === 'PENDING' || status === 'PROCESSING') && (
                        <>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">진행률</span>
                                    <span className="font-medium">
                                        {progress} / {total} 쿼리
                                    </span>
                                </div>
                                <Progress value={progressPercent} className="h-3" />
                                <p className="text-xs text-muted-foreground text-center">
                                    예상 완료 시간: 약 {Math.max(1, Math.ceil((total - progress) / 30))}분
                                </p>
                            </div>

                            {/* LLM Models Status */}
                            <div className="space-y-3">
                                <p className="text-sm font-medium">LLM 모델별 진행 상황</p>
                                <div className="grid grid-cols-5 gap-2">
                                    {modelOrder.map((model) => {
                                        const isCompleted = completedModels.includes(model);
                                        const isActive = currentModel === model && !isCompleted;
                                        return (
                                            <div
                                                key={model}
                                                className={`p-2 rounded-xl text-center transition-all ${isCompleted
                                                        ? 'bg-emerald-500/20 border border-emerald-500/30'
                                                        : isActive
                                                            ? 'bg-primary/20 border border-primary/30 animate-pulse'
                                                            : 'bg-muted/30 border border-border/50'
                                                    }`}
                                            >
                                                <div
                                                    className="w-3 h-3 rounded-full mx-auto mb-1"
                                                    style={{
                                                        backgroundColor: isCompleted || isActive
                                                            ? modelColors[model]
                                                            : '#555',
                                                    }}
                                                />
                                                <p className={`text-xs ${isCompleted || isActive ? 'font-medium' : 'text-muted-foreground'}`}>
                                                    {model}
                                                </p>
                                                {isCompleted && (
                                                    <CheckCircle2 className="h-3 w-3 text-emerald-400 mx-auto mt-1" />
                                                )}
                                                {isActive && (
                                                    <Loader2 className="h-3 w-3 text-primary mx-auto mt-1 animate-spin" />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Current Query */}
                            {currentQuery && (
                                <div className="p-3 rounded-xl bg-muted/30 border border-border/50">
                                    <p className="text-xs text-muted-foreground mb-1">현재 분석 중인 질문:</p>
                                    <p className="text-sm font-medium truncate">"{currentQuery}"</p>
                                </div>
                            )}
                        </>
                    )}

                    {/* Completed State */}
                    {status === 'COMPLETED' && (
                        <div className="text-center space-y-4">
                            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-primary/20 border border-emerald-500/20">
                                <Sparkles className="h-12 w-12 text-emerald-400 mx-auto mb-3" />
                                <p className="text-lg font-semibold mb-2">분석이 완료되었습니다!</p>
                                <p className="text-sm text-muted-foreground">
                                    5개 LLM에서 30개 질문에 대한 분석 결과를 확인하세요.
                                </p>
                            </div>
                            <Button
                                onClick={handleViewResult}
                                className="w-full gradient-primary gap-2 rounded-xl"
                            >
                                분석 결과 보기 <ArrowRight className="h-4 w-4" />
                            </Button>
                        </div>
                    )}

                    {/* Failed State */}
                    {status === 'FAILED' && (
                        <div className="text-center space-y-4">
                            <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20">
                                <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-3" />
                                <p className="text-lg font-semibold mb-2">분석 중 오류가 발생했습니다</p>
                                {error && (
                                    <p className="text-sm text-red-400">{error}</p>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl">
                                    닫기
                                </Button>
                                <Button
                                    onClick={() => router.push(`/analysis/${jobId}`)}
                                    className="flex-1 rounded-xl"
                                >
                                    상세 보기
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
