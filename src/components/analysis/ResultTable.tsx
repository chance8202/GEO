'use client';

import React, { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Check, X, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import type { QueryResult, LLMType, LLMResponse } from '@/types';

interface ResultTableProps {
    results: QueryResult[];
}

const modelColors: Record<LLMType, string> = {
    'GPT-4': 'bg-indigo-500/20 text-indigo-400',
    'Gemini': 'bg-green-500/20 text-green-400',
    'Perplexity': 'bg-pink-500/20 text-pink-400',
    'Claude': 'bg-amber-500/20 text-amber-400',
    'Grok': 'bg-blue-500/20 text-blue-400',
};

export function ResultTable({ results }: ResultTableProps) {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [selectedResponse, setSelectedResponse] = useState<LLMResponse | null>(
        null
    );

    const models: LLMType[] = ['GPT-4', 'Gemini', 'Perplexity', 'Claude', 'Grok'];

    return (
        <>
            <div className="glass-card rounded-xl overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent border-border/50">
                            <TableHead className="w-12">#</TableHead>
                            <TableHead className="min-w-[300px]">질문</TableHead>
                            <TableHead className="text-center">의도</TableHead>
                            {models.map((model) => (
                                <TableHead key={model} className="text-center w-20">
                                    {model}
                                </TableHead>
                            ))}
                            <TableHead className="w-12" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {results.map((result, index) => {
                            const isExpanded = expandedRow === result.query.id;
                            const hasExposure = result.myExposure.some((e) => e.mentioned);

                            return (
                                <React.Fragment key={result.query.id}>
                                    <TableRow
                                        className={`cursor-pointer transition-colors ${hasExposure
                                            ? 'bg-green-500/5 hover:bg-green-500/10'
                                            : 'hover:bg-muted/30'
                                            }`}
                                        onClick={() =>
                                            setExpandedRow(isExpanded ? null : result.query.id)
                                        }
                                    >
                                        <TableCell className="font-medium">{index + 1}</TableCell>
                                        <TableCell>
                                            <p className="font-medium">{result.query.queryText}</p>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="secondary" className="text-xs">
                                                {result.query.intentType === 'INFORMATION'
                                                    ? '정보형'
                                                    : result.query.intentType === 'COMMERCIAL'
                                                        ? '상업형'
                                                        : result.query.intentType === 'LOCAL'
                                                            ? '지역형'
                                                            : '탐색형'}
                                            </Badge>
                                        </TableCell>
                                        {models.map((model) => {
                                            const exposure = result.myExposure.find(
                                                (e) => e.model === model
                                            );
                                            return (
                                                <TableCell key={model} className="text-center">
                                                    {exposure?.mentioned ? (
                                                        <Badge
                                                            className={`${modelColors[model]} border-0`}
                                                        >
                                                            {exposure.rank}위
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                            );
                                        })}
                                        <TableCell>
                                            {isExpanded ? (
                                                <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </TableCell>
                                    </TableRow>

                                    {/* Expanded Row */}
                                    {isExpanded && (
                                        <TableRow className="bg-muted/10 hover:bg-muted/10">
                                            <TableCell colSpan={8} className="p-0">
                                                <div className="p-4 space-y-3">
                                                    <p className="text-sm font-medium text-muted-foreground">
                                                        LLM별 답변 상세
                                                    </p>
                                                    <div className="grid grid-cols-5 gap-3">
                                                        {result.responses.map((response) => (
                                                            <div
                                                                key={response.id}
                                                                className="glass-card rounded-lg p-3 space-y-2"
                                                            >
                                                                <div className="flex items-center justify-between">
                                                                    <Badge
                                                                        className={`${modelColors[response.llmModel]
                                                                            } border-0`}
                                                                    >
                                                                        {response.llmModel}
                                                                    </Badge>
                                                                    {response.myRank ? (
                                                                        <Check className="h-4 w-4 text-green-400" />
                                                                    ) : (
                                                                        <X className="h-4 w-4 text-muted-foreground" />
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                                    {response.rawAnswer.slice(0, 80)}...
                                                                </p>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    className="w-full text-xs"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setSelectedResponse(response);
                                                                    }}
                                                                >
                                                                    <Eye className="h-3 w-3 mr-1" />
                                                                    전체 보기
                                                                </Button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            {/* Response Detail Modal */}
            <Dialog
                open={!!selectedResponse}
                onOpenChange={() => setSelectedResponse(null)}
            >
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Badge
                                className={`${selectedResponse &&
                                    modelColors[selectedResponse.llmModel]
                                    } border-0`}
                            >
                                {selectedResponse?.llmModel}
                            </Badge>
                            답변 원문
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="bg-muted/30 rounded-lg p-4">
                            <p className="text-sm whitespace-pre-wrap">
                                {selectedResponse?.rawAnswer}
                            </p>
                        </div>

                        {selectedResponse?.parsedRankings &&
                            selectedResponse.parsedRankings.length > 0 && (
                                <div>
                                    <p className="text-sm font-medium mb-2">추출된 순위</p>
                                    <div className="space-y-2">
                                        {selectedResponse.parsedRankings.map((ranking) => (
                                            <div
                                                key={ranking.rank}
                                                className="flex items-center gap-3 p-2 bg-muted/20 rounded-lg"
                                            >
                                                <Badge variant="outline">{ranking.rank}위</Badge>
                                                <span className="font-medium">{ranking.name}</span>
                                                {ranking.mentions && (
                                                    <span className="text-sm text-muted-foreground">
                                                        - {ranking.mentions}
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>응답 시간: {selectedResponse?.responseTimeMs}ms</span>
                            {selectedResponse?.myRank && (
                                <Badge className="bg-green-500/20 text-green-400 border-0">
                                    내 업체 {selectedResponse.myRank}위 노출
                                </Badge>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
