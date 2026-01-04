'use client';

import { useState } from 'react';
import {
    User,
    Key,
    CreditCard,
    Building,
    Globe,
    Save,
    Eye,
    EyeOff,
    Bell,
    Palette,
    Shield,
    Copy,
    Check,
    AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const LLM_PROVIDERS = [
    { key: 'openai', name: 'OpenAI (GPT-4)', placeholder: 'sk-...', color: '#10b981' },
    { key: 'google', name: 'Google (Gemini)', placeholder: 'AIza...', color: '#8b5cf6' },
    { key: 'anthropic', name: 'Anthropic (Claude)', placeholder: 'sk-ant-...', color: '#f59e0b' },
    { key: 'perplexity', name: 'Perplexity', placeholder: 'pplx-...', color: '#3b82f6' },
    { key: 'xai', name: 'xAI (Grok)', placeholder: 'xai-...', color: '#ef4444' },
];

export default function SettingsPage() {
    const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [llmApiKeys, setLlmApiKeys] = useState<Record<string, string>>({});
    const apiKey = 'geo_sk_live_xxxxxxxxxxxxxxxxxxxx';

    const toggleKeyVisibility = (key: string) => {
        setShowApiKeys(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const copyToClipboard = async (text: string, key: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const handleLlmKeyChange = (provider: string, value: string) => {
        setLlmApiKeys(prev => ({ ...prev, [provider]: value }));
    };

    const getConfiguredCount = () => {
        return Object.values(llmApiKeys).filter(v => v && v.length > 0).length;
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">설정</h1>
                <p className="text-muted-foreground">
                    계정, API 키, 요금제 등을 관리합니다.
                </p>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="bg-muted/30 p-1 rounded-xl">
                    <TabsTrigger value="profile" className="gap-2 rounded-lg">
                        <User className="h-4 w-4" />
                        프로필
                    </TabsTrigger>
                    <TabsTrigger value="api" className="gap-2 rounded-lg">
                        <Key className="h-4 w-4" />
                        API 설정
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2 rounded-lg">
                        <Bell className="h-4 w-4" />
                        알림
                    </TabsTrigger>
                    <TabsTrigger value="billing" className="gap-2 rounded-lg">
                        <CreditCard className="h-4 w-4" />
                        요금제
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-6">
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building className="h-5 w-5" />
                                회사 정보
                            </CardTitle>
                            <CardDescription>
                                대행사 정보를 수정합니다. 리포트에 표시됩니다.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">회사명</label>
                                    <Input defaultValue="Gazet Agency" className="bg-muted/50 rounded-xl" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">담당자 이메일</label>
                                    <Input
                                        type="email"
                                        defaultValue="contact@gazet.agency"
                                        className="bg-muted/50 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">전화번호</label>
                                    <Input
                                        defaultValue="02-1234-5678"
                                        className="bg-muted/50 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">웹사이트</label>
                                    <Input
                                        defaultValue="https://gazet.agency"
                                        className="bg-muted/50 rounded-xl"
                                    />
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <label className="text-sm font-medium">리포트 로고</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-xl bg-muted/50 flex items-center justify-center">
                                        <Building className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <Button variant="outline" className="rounded-xl">이미지 업로드</Button>
                                </div>
                                <p className="text-xs text-muted-foreground">PNG, JPG (최대 2MB)</p>
                            </div>

                            <Button className="gradient-primary gap-2 rounded-xl">
                                <Save className="h-4 w-4" />
                                변경사항 저장
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* API Tab */}
                <TabsContent value="api" className="space-y-6">
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <Key className="h-5 w-5" />
                                        GEO Insight API 키
                                    </CardTitle>
                                    <CardDescription>
                                        외부 시스템 연동을 위한 API 키를 관리합니다.
                                    </CardDescription>
                                </div>
                                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                                    활성화됨
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Live API Key</label>
                                <div className="flex gap-2">
                                    <div className="flex-1 relative">
                                        <Input
                                            type={showApiKeys['geo'] ? 'text' : 'password'}
                                            value={apiKey}
                                            readOnly
                                            className="bg-muted/50 font-mono rounded-xl pr-24"
                                        />
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-7 p-0"
                                                onClick={() => toggleKeyVisibility('geo')}
                                            >
                                                {showApiKeys['geo'] ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-7 p-0"
                                                onClick={() => copyToClipboard(apiKey, 'geo')}
                                            >
                                                {copiedKey === 'geo' ? (
                                                    <Check className="h-4 w-4 text-emerald-400" />
                                                ) : (
                                                    <Copy className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                    <Button variant="destructive" className="rounded-xl">재발급</Button>
                                </div>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Shield className="h-3 w-3" />
                                    이 키는 프로덕션 환경에서 사용됩니다. 절대 외부에 노출하지 마세요.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <Globe className="h-5 w-5" />
                                        LLM API 키 설정
                                    </CardTitle>
                                    <CardDescription>
                                        분석에 사용할 각 LLM의 API 키를 입력하세요.
                                    </CardDescription>
                                </div>
                                <Badge variant="outline">
                                    {getConfiguredCount()}/5 설정됨
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5" />
                                <div className="text-sm">
                                    <p className="font-medium text-yellow-400">API 키 필요</p>
                                    <p className="text-muted-foreground">실제 분석을 위해 최소 1개 이상의 LLM API 키가 필요합니다. Pro 플랜은 자체 API 키 제공됩니다.</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {LLM_PROVIDERS.map((provider) => (
                                    <div key={provider.key} className="flex items-center gap-3 p-3 rounded-xl bg-muted/20">
                                        <div
                                            className="w-3 h-3 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: provider.color }}
                                        />
                                        <label className="w-40 text-sm font-medium">{provider.name}</label>
                                        <div className="flex-1 relative">
                                            <Input
                                                type={showApiKeys[provider.key] ? 'text' : 'password'}
                                                placeholder={provider.placeholder}
                                                value={llmApiKeys[provider.key] || ''}
                                                onChange={(e) => handleLlmKeyChange(provider.key, e.target.value)}
                                                className="bg-muted/50 font-mono rounded-xl pr-10"
                                            />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                                                onClick={() => toggleKeyVisibility(provider.key)}
                                            >
                                                {showApiKeys[provider.key] ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                        {llmApiKeys[provider.key] && (
                                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                                                ✓
                                            </Badge>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <Button className="gradient-primary gap-2 rounded-xl">
                                <Save className="h-4 w-4" />
                                API 키 저장
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5" />
                                알림 설정
                            </CardTitle>
                            <CardDescription>
                                이메일 및 푸시 알림을 설정합니다.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { id: 'analysis', label: '분석 완료 알림', desc: '분석이 완료되면 이메일로 알려드립니다.' },
                                { id: 'weekly', label: '주간 리포트', desc: '매주 월요일 성과 요약을 받아보세요.' },
                                { id: 'alert', label: '순위 급변 알림', desc: 'GEO 점수가 10점 이상 변동시 알림' },
                                { id: 'competitor', label: '경쟁사 변동 알림', desc: '경쟁사 순위가 크게 변동시 알림' },
                            ].map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/20">
                                    <div>
                                        <p className="font-medium">{item.label}</p>
                                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        defaultChecked={item.id !== 'competitor'}
                                        className="h-5 w-5 rounded accent-primary"
                                    />
                                </div>
                            ))}

                            <Separator />

                            <div className="space-y-2">
                                <label className="text-sm font-medium">알림 이메일</label>
                                <Input
                                    type="email"
                                    defaultValue="contact@gazet.agency"
                                    className="bg-muted/50 rounded-xl"
                                />
                            </div>

                            <Button className="gradient-primary gap-2 rounded-xl">
                                <Save className="h-4 w-4" />
                                알림 설정 저장
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Billing Tab */}
                <TabsContent value="billing" className="space-y-6">
                    <Card className="glass-card border-0 overflow-hidden rounded-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-purple-500/10 pointer-events-none" />
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>현재 요금제</CardTitle>
                                    <CardDescription>Agency Pro 플랜 이용 중</CardDescription>
                                </div>
                                <Badge className="gradient-primary text-white border-0 text-lg px-4 py-1">
                                    PRO
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="p-4 rounded-xl bg-muted/30">
                                    <p className="text-sm text-muted-foreground">월 분석 횟수</p>
                                    <p className="text-2xl font-bold">무제한</p>
                                </div>
                                <div className="p-4 rounded-xl bg-muted/30">
                                    <p className="text-sm text-muted-foreground">이번 달 사용량</p>
                                    <p className="text-2xl font-bold">156회</p>
                                </div>
                                <div className="p-4 rounded-xl bg-muted/30">
                                    <p className="text-sm text-muted-foreground">다음 결제일</p>
                                    <p className="text-2xl font-bold">2026.02.01</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Button variant="outline" className="rounded-xl">결제 수단 변경</Button>
                                <Button variant="outline" className="rounded-xl">청구서 보기</Button>
                                <Button variant="ghost" className="text-destructive rounded-xl">
                                    구독 취소
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Plan Comparison */}
                    <div className="grid gap-4 md:grid-cols-3">
                        {[
                            {
                                name: 'Free',
                                price: '₩0',
                                features: ['월 10회 분석', '기본 리포트', '이메일 지원'],
                            },
                            {
                                name: 'Pro',
                                price: '₩99,000',
                                features: [
                                    '월 100회 분석',
                                    '고급 리포트',
                                    'PDF 내보내기',
                                    '우선 지원',
                                ],
                                current: true,
                            },
                            {
                                name: 'Agency',
                                price: '₩299,000',
                                features: [
                                    '무제한 분석',
                                    '화이트 레이블',
                                    'API 접근',
                                    '전담 매니저',
                                ],
                            },
                        ].map((plan) => (
                            <Card
                                key={plan.name}
                                className={`glass-card border-0 rounded-2xl ${plan.current ? 'ring-2 ring-primary' : ''
                                    }`}
                            >
                                <CardContent className="pt-6">
                                    <div className="text-center mb-4">
                                        <h3 className="font-semibold text-lg">{plan.name}</h3>
                                        <p className="text-3xl font-bold mt-2">{plan.price}</p>
                                        <p className="text-sm text-muted-foreground">/월</p>
                                    </div>
                                    <ul className="space-y-2">
                                        {plan.features.map((feature) => (
                                            <li
                                                key={feature}
                                                className="flex items-center gap-2 text-sm"
                                            >
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                    <Button
                                        className={`w-full mt-4 rounded-xl ${plan.current ? 'gradient-primary' : ''
                                            }`}
                                        variant={plan.current ? 'default' : 'outline'}
                                        disabled={plan.current}
                                    >
                                        {plan.current ? '현재 플랜' : '업그레이드'}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
