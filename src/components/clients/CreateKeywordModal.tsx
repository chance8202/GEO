'use client';

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { createKeyword, getProjectsByClientId, getClients } from '@/lib/store/client-store';
import type { TrackedKeyword } from '@/types';

interface CreateKeywordModalProps {
    clientId?: string;
    projectId?: string;
    onSuccess?: (keyword: TrackedKeyword) => void;
    trigger?: React.ReactNode;
}

export function CreateKeywordModal({
    clientId,
    projectId: initialProjectId,
    onSuccess,
    trigger,
}: CreateKeywordModalProps) {
    const [open, setOpen] = useState(false);
    const clients = getClients();
    const [selectedClientId, setSelectedClientId] = useState(clientId || clients[0]?.id || '');
    const projects = getProjectsByClientId(selectedClientId);
    const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId || projects[0]?.id || '');

    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('Seoul, South Korea');
    const [language, setLanguage] = useState('ko');
    const [trackingFrequency, setTrackingFrequency] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('DAILY');
    const [errors, setErrors] = useState<{ keyword?: string; projectId?: string }>({});

    const handleClientChange = (newClientId: string) => {
        setSelectedClientId(newClientId);
        const newProjects = getProjectsByClientId(newClientId);
        setSelectedProjectId(newProjects[0]?.id || '');
    };

    const validate = (): boolean => {
        const newErrors: { keyword?: string; projectId?: string } = {};

        if (!keyword.trim()) {
            newErrors.keyword = '키워드를 입력하세요';
        }
        if (!selectedProjectId) {
            newErrors.projectId = '프로젝트를 선택하세요';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        const newKeyword = createKeyword({
            projectId: selectedProjectId,
            keyword: keyword.trim(),
            location,
            language,
            trackingEnabled: true,
            trackingFrequency,
        });

        // 폼 초기화
        setKeyword('');
        setLocation('Seoul, South Korea');
        setLanguage('ko');
        setTrackingFrequency('DAILY');
        setOpen(false);
        onSuccess?.(newKeyword);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                        <Plus className="h-4 w-4" />
                        키워드 추가
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>추적 키워드 등록</DialogTitle>
                    <DialogDescription>
                        GEO 순위를 추적할 키워드를 등록합니다.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* 클라이언트 선택 (clientId가 없을 때만) */}
                    {!clientId && (
                        <div className="space-y-2">
                            <Label>클라이언트</Label>
                            <Select value={selectedClientId} onValueChange={handleClientChange}>
                                <SelectTrigger>
                                    <SelectValue placeholder="클라이언트 선택" />
                                </SelectTrigger>
                                <SelectContent>
                                    {clients.map((client) => (
                                        <SelectItem key={client.id} value={client.id}>
                                            {client.brandName} ({client.companyName})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* 프로젝트 선택 */}
                    <div className="space-y-2">
                        <Label>프로젝트 *</Label>
                        <Select
                            value={selectedProjectId}
                            onValueChange={setSelectedProjectId}
                        >
                            <SelectTrigger className={errors.projectId ? 'border-red-500' : ''}>
                                <SelectValue placeholder="프로젝트 선택" />
                            </SelectTrigger>
                            <SelectContent>
                                {projects.map((project) => (
                                    <SelectItem key={project.id} value={project.id}>
                                        {project.projectName}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.projectId && (
                            <p className="text-xs text-red-500">{errors.projectId}</p>
                        )}
                    </div>

                    {/* 키워드 */}
                    <div className="space-y-2">
                        <Label htmlFor="keyword">키워드 *</Label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="keyword"
                                value={keyword}
                                onChange={(e) => {
                                    setKeyword(e.target.value);
                                    if (errors.keyword) setErrors(prev => ({ ...prev, keyword: undefined }));
                                }}
                                placeholder="예: 강남 맛집, 서울 피부과"
                                className={`pl-10 ${errors.keyword ? 'border-red-500' : ''}`}
                            />
                        </div>
                        {errors.keyword && (
                            <p className="text-xs text-red-500">{errors.keyword}</p>
                        )}
                    </div>

                    {/* 지역 및 언어 */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="location">지역</Label>
                            <Input
                                id="location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="Seoul, South Korea"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>언어</Label>
                            <Select value={language} onValueChange={setLanguage}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ko">한국어</SelectItem>
                                    <SelectItem value="en">English</SelectItem>
                                    <SelectItem value="ja">日本語</SelectItem>
                                    <SelectItem value="zh">中文</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* 추적 주기 */}
                    <div className="space-y-2">
                        <Label>추적 주기</Label>
                        <Select
                            value={trackingFrequency}
                            onValueChange={(v) => setTrackingFrequency(v as 'DAILY' | 'WEEKLY' | 'MONTHLY')}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="DAILY">일별 (매일)</SelectItem>
                                <SelectItem value="WEEKLY">주별 (매주)</SelectItem>
                                <SelectItem value="MONTHLY">월별 (매월)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        취소
                    </Button>
                    <Button onClick={handleSubmit} className="gradient-primary gap-2">
                        <Plus className="h-4 w-4" />
                        키워드 등록
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
