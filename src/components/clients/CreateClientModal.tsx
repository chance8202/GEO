'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/store/client-store';
import type { ClientStatus, ContractType } from '@/types';

interface ClientFormData {
    companyName: string;
    brandName: string;
    industry: string;
    primaryDomain: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    status: ClientStatus;
    contractType: ContractType;
    monthlyBudget: string;
    tags: string[];
}

interface CreateClientModalProps {
    onSuccess?: () => void;
    trigger?: React.ReactNode;
}

export function CreateClientModal({ onSuccess, trigger }: CreateClientModalProps) {
    const [open, setOpen] = useState(false);
    const [tagInput, setTagInput] = useState('');
    const [formData, setFormData] = useState<ClientFormData>({
        companyName: '',
        brandName: '',
        industry: '',
        primaryDomain: '',
        contactName: '',
        contactEmail: '',
        contactPhone: '',
        status: 'ACTIVE',
        contractType: 'MONTHLY',
        monthlyBudget: '',
        tags: [],
    });
    const [errors, setErrors] = useState<Partial<Record<keyof ClientFormData, string>>>({});

    const handleChange = (field: keyof ClientFormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && !formData.tags.includes(tag)) {
            setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
            setTagInput('');
        }
    };

    const removeTag = (tag: string) => {
        setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
    };

    const validate = (): boolean => {
        const newErrors: Partial<Record<keyof ClientFormData, string>> = {};

        if (!formData.companyName.trim()) {
            newErrors.companyName = '회사명을 입력하세요';
        }
        if (!formData.brandName.trim()) {
            newErrors.brandName = '브랜드명을 입력하세요';
        }
        if (!formData.industry.trim()) {
            newErrors.industry = '업종을 입력하세요';
        }
        if (!formData.primaryDomain.trim()) {
            newErrors.primaryDomain = '도메인을 입력하세요';
        }
        if (!formData.contactName.trim()) {
            newErrors.contactName = '담당자명을 입력하세요';
        }
        if (!formData.contactEmail.trim()) {
            newErrors.contactEmail = '이메일을 입력하세요';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
            newErrors.contactEmail = '유효한 이메일을 입력하세요';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        createClient({
            companyName: formData.companyName,
            brandName: formData.brandName,
            industry: formData.industry,
            primaryDomain: formData.primaryDomain.replace(/^https?:\/\//, ''),
            additionalDomains: [],
            contactName: formData.contactName,
            contactEmail: formData.contactEmail,
            contactPhone: formData.contactPhone || undefined,
            status: formData.status,
            contractType: formData.contractType,
            contractStartDate: new Date(),
            monthlyBudget: formData.monthlyBudget ? parseInt(formData.monthlyBudget) : undefined,
            tags: formData.tags,
        });

        // 폼 초기화
        setFormData({
            companyName: '',
            brandName: '',
            industry: '',
            primaryDomain: '',
            contactName: '',
            contactEmail: '',
            contactPhone: '',
            status: 'ACTIVE',
            contractType: 'MONTHLY',
            monthlyBudget: '',
            tags: [],
        });
        setOpen(false);
        onSuccess?.();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button className="gradient-primary gap-2 rounded-xl">
                        <Plus className="h-4 w-4" />
                        새 클라이언트
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>새 클라이언트 등록</DialogTitle>
                    <DialogDescription>
                        광고주 정보를 입력하세요. 등록 후 키워드를 추가할 수 있습니다.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* 회사/브랜드 정보 */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="companyName">회사명 *</Label>
                            <Input
                                id="companyName"
                                value={formData.companyName}
                                onChange={(e) => handleChange('companyName', e.target.value)}
                                placeholder="예: (주)맛나식품"
                                className={errors.companyName ? 'border-red-500' : ''}
                            />
                            {errors.companyName && (
                                <p className="text-xs text-red-500">{errors.companyName}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="brandName">브랜드명 *</Label>
                            <Input
                                id="brandName"
                                value={formData.brandName}
                                onChange={(e) => handleChange('brandName', e.target.value)}
                                placeholder="예: 보라매갈비"
                                className={errors.brandName ? 'border-red-500' : ''}
                            />
                            {errors.brandName && (
                                <p className="text-xs text-red-500">{errors.brandName}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="industry">업종 *</Label>
                            <Input
                                id="industry"
                                value={formData.industry}
                                onChange={(e) => handleChange('industry', e.target.value)}
                                placeholder="예: 외식업"
                                className={errors.industry ? 'border-red-500' : ''}
                            />
                            {errors.industry && (
                                <p className="text-xs text-red-500">{errors.industry}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="primaryDomain">주요 도메인 *</Label>
                            <Input
                                id="primaryDomain"
                                value={formData.primaryDomain}
                                onChange={(e) => handleChange('primaryDomain', e.target.value)}
                                placeholder="예: borame-galbi.com"
                                className={errors.primaryDomain ? 'border-red-500' : ''}
                            />
                            {errors.primaryDomain && (
                                <p className="text-xs text-red-500">{errors.primaryDomain}</p>
                            )}
                        </div>
                    </div>

                    {/* 담당자 정보 */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="contactName">담당자명 *</Label>
                            <Input
                                id="contactName"
                                value={formData.contactName}
                                onChange={(e) => handleChange('contactName', e.target.value)}
                                placeholder="홍길동"
                                className={errors.contactName ? 'border-red-500' : ''}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contactEmail">이메일 *</Label>
                            <Input
                                id="contactEmail"
                                type="email"
                                value={formData.contactEmail}
                                onChange={(e) => handleChange('contactEmail', e.target.value)}
                                placeholder="email@example.com"
                                className={errors.contactEmail ? 'border-red-500' : ''}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contactPhone">전화번호</Label>
                            <Input
                                id="contactPhone"
                                value={formData.contactPhone}
                                onChange={(e) => handleChange('contactPhone', e.target.value)}
                                placeholder="010-0000-0000"
                            />
                        </div>
                    </div>

                    {/* 계약 정보 */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label>상태</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(v) => handleChange('status', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ACTIVE">운영중</SelectItem>
                                    <SelectItem value="PAUSED">일시중단</SelectItem>
                                    <SelectItem value="ARCHIVED">보관됨</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>계약 유형</Label>
                            <Select
                                value={formData.contractType}
                                onValueChange={(v) => handleChange('contractType', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="MONTHLY">월간</SelectItem>
                                    <SelectItem value="QUARTERLY">분기</SelectItem>
                                    <SelectItem value="YEARLY">연간</SelectItem>
                                    <SelectItem value="PROJECT">프로젝트</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="monthlyBudget">월 예산 (원)</Label>
                            <Input
                                id="monthlyBudget"
                                type="number"
                                value={formData.monthlyBudget}
                                onChange={(e) => handleChange('monthlyBudget', e.target.value)}
                                placeholder="3000000"
                            />
                        </div>
                    </div>

                    {/* 태그 */}
                    <div className="space-y-2">
                        <Label>태그</Label>
                        <div className="flex gap-2">
                            <Input
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                placeholder="태그 입력 후 Enter"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addTag();
                                    }
                                }}
                            />
                            <Button type="button" variant="outline" onClick={addTag}>
                                추가
                            </Button>
                        </div>
                        {formData.tags.length > 0 && (
                            <div className="flex gap-2 flex-wrap mt-2">
                                {formData.tags.map((tag) => (
                                    <Badge key={tag} variant="secondary" className="gap-1">
                                        #{tag}
                                        <button
                                            type="button"
                                            onClick={() => removeTag(tag)}
                                            className="ml-1 hover:text-red-400"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        취소
                    </Button>
                    <Button onClick={handleSubmit} className="gradient-primary">
                        등록하기
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
