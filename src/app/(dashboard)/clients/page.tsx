'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    Plus,
    MoreHorizontal,
    TrendingUp,
    TrendingDown,
    Minus,
    Filter,
    ExternalLink,
    Building2,
    RefreshCw,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CreateClientModal } from '@/components/clients/CreateClientModal';
import {
    getClients,
    getClientStats,
    getAgencyStats,
} from '@/lib/store/client-store';
import type { Client, ClientStatus } from '@/types';

const statusColors: Record<ClientStatus, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: '운영중' },
    PAUSED: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', label: '일시중단' },
    ARCHIVED: { bg: 'bg-muted', text: 'text-muted-foreground', label: '보관됨' },
};

export default function ClientsPage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<ClientStatus | 'ALL'>('ALL');
    const [clients, setClients] = useState<Client[]>([]);
    const [refreshKey, setRefreshKey] = useState(0);

    // 데이터 로드
    useEffect(() => {
        setClients(getClients());
    }, [refreshKey]);

    const agencyStats = getAgencyStats();

    // 새로고침
    const handleRefresh = () => {
        setRefreshKey(k => k + 1);
    };

    // 클라이언트 필터링
    const filteredClients = clients.filter(client => {
        const matchesSearch =
            client.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.industry.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'ALL' || client.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">클라이언트 관리</h1>
                    <p className="text-muted-foreground mt-1">
                        광고주 및 브랜드별 GEO 분석을 관리합니다.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2" onClick={handleRefresh}>
                        <RefreshCw className="h-4 w-4" />
                        새로고침
                    </Button>
                    <CreateClientModal onSuccess={handleRefresh} />
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">전체 클라이언트</p>
                                <p className="text-2xl font-bold mt-1">{agencyStats.totalClients}</p>
                            </div>
                            <Building2 className="h-5 w-5 text-primary" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">운영중</p>
                                <p className="text-2xl font-bold mt-1 text-emerald-400">{agencyStats.activeClients}</p>
                            </div>
                            <div className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">추적 키워드</p>
                                <p className="text-2xl font-bold mt-1">{agencyStats.totalKeywords}</p>
                            </div>
                            <Search className="h-5 w-5 text-violet-400" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">평균 GEO 점수</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <p className="text-2xl font-bold">{agencyStats.avgGeoScore || '-'}</p>
                                    {agencyStats.avgGeoScore > 0 && (
                                        <span className="text-emerald-400 text-sm flex items-center gap-0.5">
                                            <TrendingUp className="h-3 w-3" />+3.2
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="클라이언트명, 브랜드, 업종 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted/40 border-transparent rounded-xl"
                    />
                </div>
                <div className="flex gap-2">
                    {(['ALL', 'ACTIVE', 'PAUSED', 'ARCHIVED'] as const).map((status) => (
                        <Button
                            key={status}
                            variant={statusFilter === status ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setStatusFilter(status)}
                            className="rounded-xl"
                        >
                            {status === 'ALL' ? '전체' : statusColors[status].label}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Client Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredClients.map((client) => {
                    const stats = getClientStats(client.id);
                    const statusStyle = statusColors[client.status];

                    return (
                        <Card
                            key={client.id}
                            className="glass-card border-0 rounded-2xl overflow-hidden cursor-pointer hover:bg-muted/30 transition-all group"
                            onClick={() => router.push(`/clients/${client.id}`)}
                        >
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                                                {client.brandName}
                                            </h3>
                                            <Badge className={`${statusStyle.bg} ${statusStyle.text} border-0 text-xs`}>
                                                {statusStyle.label}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground truncate">
                                            {client.companyName}
                                        </p>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="rounded-xl">
                                            <DropdownMenuItem onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/clients/${client.id}`);
                                            }}>
                                                상세 보기
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/analysis?client=${client.id}`);
                                            }}>
                                                새 분석
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                                리포트 생성
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={(e) => e.stopPropagation()}
                                                className="text-destructive"
                                            >
                                                보관
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                {/* Stats */}
                                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30 mb-4">
                                    <div>
                                        <p className="text-xs text-muted-foreground">평균 GEO 점수</p>
                                        <p className="text-xl font-bold">{stats.avgGeoScore || '-'}</p>
                                    </div>
                                    {stats.avgGeoScore > 0 && (
                                        <div className={`flex items-center gap-1 text-sm ${stats.scoreChange7d > 0 ? 'text-emerald-400' :
                                                stats.scoreChange7d < 0 ? 'text-red-400' : 'text-muted-foreground'
                                            }`}>
                                            {stats.scoreChange7d > 0 ? <TrendingUp className="h-4 w-4" /> :
                                                stats.scoreChange7d < 0 ? <TrendingDown className="h-4 w-4" /> :
                                                    <Minus className="h-4 w-4" />}
                                            <span>{stats.scoreChange7d > 0 ? '+' : ''}{stats.scoreChange7d}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Meta */}
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        키워드 {stats.keywordCount}개
                                    </span>
                                    <a
                                        href={`https://${client.primaryDomain}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1 text-muted-foreground hover:text-primary"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {client.primaryDomain}
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                </div>

                                {/* Tags */}
                                {client.tags.length > 0 && (
                                    <div className="flex gap-1.5 mt-3 flex-wrap">
                                        {client.tags.slice(0, 3).map((tag) => (
                                            <Badge key={tag} variant="secondary" className="text-xs rounded-lg">
                                                #{tag}
                                            </Badge>
                                        ))}
                                        {client.tags.length > 3 && (
                                            <span className="text-xs text-muted-foreground">
                                                +{client.tags.length - 3}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Empty State */}
            {filteredClients.length === 0 && (
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                            {searchQuery || statusFilter !== 'ALL'
                                ? '검색 결과가 없습니다'
                                : '첫 번째 클라이언트를 추가하세요'}
                        </h3>
                        <p className="text-muted-foreground text-center mb-4">
                            {searchQuery || statusFilter !== 'ALL'
                                ? '다른 검색어나 필터를 시도해보세요.'
                                : '광고주를 등록하고 GEO 분석을 시작하세요.'}
                        </p>
                        {!searchQuery && statusFilter === 'ALL' && (
                            <CreateClientModal
                                onSuccess={handleRefresh}
                                trigger={
                                    <Button className="gradient-primary gap-2 rounded-xl">
                                        <Plus className="h-4 w-4" />
                                        새 클라이언트 추가
                                    </Button>
                                }
                            />
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
