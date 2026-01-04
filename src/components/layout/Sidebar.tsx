'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Search,
    FileBarChart,
    Users,
    Settings,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    HelpCircle,
    Building2,
    TrendingUp,
    LineChart,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

// 광고대행사용 메뉴 구조
const navigationGroups = [
    {
        label: '개요',
        items: [
            { name: '대시보드', href: '/dashboard', icon: LayoutDashboard, description: '전체 현황 요약' },
        ],
    },
    {
        label: '클라이언트',
        items: [
            { name: '클라이언트 관리', href: '/clients', icon: Building2, description: '광고주 목록 관리' },
        ],
    },
    {
        label: '분석',
        items: [
            { name: '키워드 분석', href: '/analysis', icon: Search, description: '새 분석 시작' },
            { name: '순위 추적', href: '/tracking', icon: LineChart, description: '일자별 추이' },
            { name: '경쟁사 분석', href: '/competitors', icon: Users, description: '점유율 비교' },
        ],
    },
    {
        label: '리포트',
        items: [
            { name: '분석 결과', href: '/reports', icon: FileBarChart, description: '리포트 아카이브' },
        ],
    },
    {
        label: '설정',
        items: [
            { name: '환경 설정', href: '/settings', icon: Settings, description: '계정 및 API 관리' },
        ],
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            className={cn(
                'fixed left-0 top-0 z-40 h-screen',
                'flex flex-col bg-sidebar border-r border-sidebar-border',
                'transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                collapsed ? 'w-[72px]' : 'w-72'
            )}
        >
            {/* Logo */}
            <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border/50">
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-soft">
                        <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <div className={cn(
                        'flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                        collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
                    )}>
                        <span className="text-lg font-semibold text-foreground whitespace-nowrap">
                            GEO Insight
                        </span>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">Agency Edition</span>
                    </div>
                </Link>
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="flex items-center justify-center h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors"
                >
                    {collapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
                {navigationGroups.map((group) => (
                    <div key={group.label}>
                        <div className={cn(
                            'px-3 mb-2 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                            collapsed ? 'h-0 opacity-0' : 'h-auto opacity-100'
                        )}>
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                                {group.label}
                            </span>
                        </div>

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={cn(
                                            'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                                            isActive
                                                ? 'bg-primary/15 text-primary border border-primary/20'
                                                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground border border-transparent'
                                        )}
                                    >
                                        <item.icon className={cn(
                                            'h-5 w-5 flex-shrink-0 transition-colors',
                                            isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                                        )} />
                                        <div className={cn(
                                            'flex flex-col flex-1 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                                            collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
                                        )}>
                                            <span className="whitespace-nowrap">{item.name}</span>
                                            {!isActive && (
                                                <span className="text-xs text-muted-foreground font-normal whitespace-nowrap">
                                                    {item.description}
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="border-t border-sidebar-border/50 p-3 space-y-2">
                <div className={cn(
                    'overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                    collapsed ? 'max-h-0 opacity-0 mb-0' : 'max-h-40 opacity-100 mb-3'
                )}>
                    <div className="glass-card rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">현재 플랜</span>
                            <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                                AGENCY
                            </span>
                        </div>
                        <p className="text-sm font-semibold text-foreground whitespace-nowrap">Agency Pro</p>
                        <div className="mt-2 flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className="h-full w-3/4 gradient-primary rounded-full" />
                            </div>
                            <span className="text-xs text-muted-foreground">75%</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 whitespace-nowrap">
                            이번 달 150 / 200회 사용
                        </p>
                    </div>
                </div>

                <Link href="#" className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors",
                    collapsed && "justify-center"
                )}>
                    <HelpCircle className="h-4 w-4 flex-shrink-0" />
                    <span className={cn(
                        'overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] whitespace-nowrap',
                        collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
                    )}>도움말</span>
                </Link>
            </div>
        </aside>
    );
}
