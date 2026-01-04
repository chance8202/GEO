'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Zap, Search, FileText, CheckCircle } from 'lucide-react';

const features = [
    {
        id: 'llm',
        icon: Zap,
        title: '5대 LLM 동시 진단',
        shortTitle: 'LLM 진단',
        image: '/images/feature_llm.png',
        imageAlt: '5대 LLM 동시 진단 대시보드',
        color: 'from-blue-500 to-indigo-500',
        borderColor: 'border-blue-500',
        bgColor: 'bg-blue-500/10',
        textColor: 'text-blue-400',
        description: 'GPT-4, Gemini, Perplexity, Claude, Grok을 단 한 번의 클릭으로 전수 조사합니다. 각 AI가 당신의 브랜드를 어떻게 인식하고 추천하는지 한눈에 파악하세요.',
        highlights: ['실시간 노출 순위 추적', '모델별 성과 비교 분석', '개선 포인트 자동 도출'],
        badges: ['GPT-4', 'Gemini', 'Claude', 'Perplexity', 'Grok'],
    },
    {
        id: 'intent',
        icon: Search,
        title: '30가지 검색 의도 확장',
        shortTitle: '의도 확장',
        image: '/images/feature_search.png',
        imageAlt: '30가지 검색 의도 확장 시각화',
        color: 'from-green-500 to-teal-500',
        borderColor: 'border-green-500',
        bgColor: 'bg-green-500/10',
        textColor: 'text-green-400',
        description: '사용자가 실제로 물어볼 법한 30개의 질문을 AI가 자동 생성하여 분석합니다. 단순 키워드가 아닌 진짜 검색 의도를 파악하세요.',
        highlights: ['탐색/비교/조건별 질문 자동 생성', '의도 카테고리별 노출률 분석', '미노출 의도 공략 제안'],
        stat: { number: '30', label: '가지 검색 의도 자동 분석' },
    },
    {
        id: 'report',
        icon: FileText,
        title: '화이트레이블 리포트',
        shortTitle: '리포트',
        image: '/images/feature_report.png',
        imageAlt: '화이트레이블 PDF 리포트',
        color: 'from-purple-500 to-pink-500',
        borderColor: 'border-purple-500',
        bgColor: 'bg-purple-500/10',
        textColor: 'text-purple-400',
        description: '대행사의 로고를 넣은 고품격 PDF 리포트를 즉시 생성합니다. 클라이언트에게 전문성을 어필하세요.',
        highlights: ['대행사 브랜딩 커스터마이징', 'PDF, Excel, PPT 다양한 형식', '클라이언트 발표용 템플릿'],
        formats: ['PDF', 'Excel', 'PPT'],
    },
];

export function FeaturesTabs() {
    const [activeTab, setActiveTab] = useState(0);
    const activeFeature = features[activeTab];

    return (
        <div className="space-y-6">
            {/* Horizontal Tab List (Top) */}
            <div className="flex flex-wrap justify-center gap-3">
                {features.map((feature, index) => {
                    const Icon = feature.icon;
                    const isActive = index === activeTab;
                    return (
                        <button
                            key={feature.id}
                            onClick={() => setActiveTab(index)}
                            className={`group relative flex items-center gap-3 px-6 py-3 rounded-full transition-all ${isActive
                                ? `bg-gradient-to-r ${feature.color} text-white shadow-lg`
                                : 'glass-card hover:bg-muted/70'
                                }`}
                        >
                            <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-muted-foreground group-hover:text-foreground'}`} />
                            <span className={`font-medium ${isActive ? 'text-white' : 'text-muted-foreground group-hover:text-foreground'}`}>
                                {feature.shortTitle}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Content Area (Below) */}
            <div className="glass-card rounded-3xl overflow-hidden">
                <div className="grid md:grid-cols-2">
                    {/* Image Side */}
                    <div className="relative h-64 md:h-[400px] overflow-hidden">
                        <Image
                            src={activeFeature.image}
                            alt={activeFeature.imageAlt}
                            fill
                            className="object-cover transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-background/80" />

                        {/* Image Overlays */}
                        <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-6">
                            {activeFeature.badges && (
                                <div className="flex flex-wrap gap-2">
                                    {activeFeature.badges.map((badge) => (
                                        <span
                                            key={badge}
                                            className="px-3 py-1.5 text-xs font-medium bg-white/10 backdrop-blur rounded-full border border-white/20"
                                        >
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                            )}
                            {activeFeature.stat && (
                                <div className="flex items-center gap-3">
                                    <span className="text-5xl font-bold text-gradient-primary">{activeFeature.stat.number}</span>
                                    <span className="text-sm text-muted-foreground">{activeFeature.stat.label}</span>
                                </div>
                            )}
                            {activeFeature.formats && (
                                <div className="flex gap-3">
                                    {activeFeature.formats.map((format) => (
                                        <div
                                            key={format}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur rounded-lg border border-white/20"
                                        >
                                            {format === 'PDF' && <FileText className="h-4 w-4" />}
                                            <span className="text-sm font-medium">{format}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content Side */}
                    <div className="p-6 md:p-8 space-y-5">
                        <div
                            className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${activeFeature.color}`}
                        >
                            <activeFeature.icon className="h-6 w-6 text-white" />
                        </div>

                        <h3 className="text-2xl font-bold">{activeFeature.title}</h3>

                        <p className="text-muted-foreground leading-relaxed">
                            {activeFeature.description}
                        </p>

                        <ul className="space-y-2.5">
                            {activeFeature.highlights.map((item) => (
                                <li key={item} className="flex items-center gap-3 text-muted-foreground text-sm">
                                    <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
