'use client';

import { useState, useMemo } from 'react';
import {
    FileBarChart,
    ArrowRight,
    CheckCircle,
    Clock,
    Search,
    Filter,
    Download,
    ArrowUpDown,
    TrendingUp,
    TrendingDown,
    Calendar,
    Building2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import { mockRecentReports } from '@/lib/mock-data';
import { mockClients } from '@/lib/data/clients';

interface ReportData {
    id: string;
    keyword: string;
    geoScore: number | null;
    status: 'COMPLETED' | 'PROCESSING' | 'PENDING';
    createdAt: Date;
    clientId?: string;
}

// Extended mock data for reports page
const allReportsData: ReportData[] = [
    ...mockRecentReports.map(r => ({ ...r, clientId: 'client-001' })),
    { id: 'report-005', keyword: '강남 브런치', geoScore: 81.3, status: 'COMPLETED', createdAt: new Date('2025-12-28'), clientId: 'client-001' },
    { id: 'report-006', keyword: '이태원 바', geoScore: 45.2, status: 'COMPLETED', createdAt: new Date('2025-12-25'), clientId: 'client-002' },
    { id: 'report-007', keyword: '성수 카페', geoScore: 78.9, status: 'COMPLETED', createdAt: new Date('2025-12-22'), clientId: 'client-001' },
    { id: 'report-008', keyword: '여의도 맛집', geoScore: 62.5, status: 'COMPLETED', createdAt: new Date('2025-12-20'), clientId: 'client-002' },
    { id: 'report-009', keyword: '판교 점심', geoScore: 88.2, status: 'COMPLETED', createdAt: new Date('2025-12-18'), clientId: 'client-001' },
    { id: 'report-010', keyword: '홍대 디저트', geoScore: 55.7, status: 'COMPLETED', createdAt: new Date('2025-12-15'), clientId: 'client-003' },
];

type SortField = 'date' | 'score' | 'keyword';
type SortOrder = 'asc' | 'desc';
type StatusFilter = 'all' | 'COMPLETED' | 'PROCESSING' | 'PENDING';

export default function ReportsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [clientFilter, setClientFilter] = useState<string>('all');
    const [sortField, setSortField] = useState<SortField>('date');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

    // 필터링 및 정렬
    const filteredReports = useMemo(() => {
        let reports = [...allReportsData];

        // 검색 필터
        if (searchQuery) {
            reports = reports.filter(r =>
                r.keyword.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // 상태 필터
        if (statusFilter !== 'all') {
            reports = reports.filter(r => r.status === statusFilter);
        }

        // 클라이언트 필터
        if (clientFilter !== 'all') {
            reports = reports.filter(r => (r as typeof allReportsData[0]).clientId === clientFilter);
        }

        // 정렬
        reports.sort((a, b) => {
            let result = 0;
            if (sortField === 'date') {
                result = a.createdAt.getTime() - b.createdAt.getTime();
            } else if (sortField === 'score') {
                result = (a.geoScore || 0) - (b.geoScore || 0);
            } else if (sortField === 'keyword') {
                result = a.keyword.localeCompare(b.keyword);
            }
            return sortOrder === 'desc' ? -result : result;
        });

        return reports;
    }, [searchQuery, statusFilter, clientFilter, sortField, sortOrder]);

    const completedReports = allReportsData.filter(r => r.status === 'COMPLETED');
    const avgScore = completedReports.reduce((acc, r) => acc + (r.geoScore || 0), 0) / completedReports.length;
    const highScoreCount = completedReports.filter(r => (r.geoScore || 0) >= 70).length;
    const lowScoreCount = completedReports.filter(r => (r.geoScore || 0) < 50).length;

    const toggleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 70) return 'text-emerald-400';
        if (score >= 50) return 'text-yellow-400';
        return 'text-red-400';
    };

    const getScoreBadgeClass = (score: number) => {
        if (score >= 70) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
        if (score >= 50) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
        return 'bg-red-500/20 text-red-400 border-red-500/30';
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">분석 결과</h1>
                    <p className="text-muted-foreground">
                        생성된 모든 분석 리포트를 확인하고 관리합니다.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2 rounded-xl">
                        <Download className="h-4 w-4" />
                        전체 다운로드
                    </Button>
                    <Link href="/analysis">
                        <Button className="gradient-primary gap-2 rounded-xl">
                            새 분석 시작 <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-5">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
                                <FileBarChart className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{allReportsData.length}</p>
                                <p className="text-sm text-muted-foreground">총 리포트</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20">
                                <CheckCircle className="h-6 w-6 text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{completedReports.length}</p>
                                <p className="text-sm text-muted-foreground">완료된 분석</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20">
                                <TrendingUp className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{avgScore.toFixed(1)}</p>
                                <p className="text-sm text-muted-foreground">평균 GEO 점수</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20">
                                <TrendingUp className="h-6 w-6 text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-emerald-400">{highScoreCount}</p>
                                <p className="text-sm text-muted-foreground">우수 (70+)</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/20">
                                <TrendingDown className="h-6 w-6 text-red-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-red-400">{lowScoreCount}</p>
                                <p className="text-sm text-muted-foreground">개선 필요 (50-)</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="키워드 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted/50 rounded-xl"
                    />
                </div>

                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                    <SelectTrigger className="w-[160px] bg-muted/50 rounded-xl">
                        <SelectValue placeholder="상태" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">전체 상태</SelectItem>
                        <SelectItem value="COMPLETED">완료</SelectItem>
                        <SelectItem value="PROCESSING">진행 중</SelectItem>
                        <SelectItem value="PENDING">대기 중</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={clientFilter} onValueChange={setClientFilter}>
                    <SelectTrigger className="w-[180px] bg-muted/50 rounded-xl">
                        <Building2 className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="클라이언트" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">전체 클라이언트</SelectItem>
                        {mockClients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                                {client.brandName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <div className="flex gap-2">
                    <Button
                        variant={sortField === 'date' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleSort('date')}
                        className="gap-2 rounded-xl"
                    >
                        <Calendar className="h-4 w-4" />
                        날짜
                        {sortField === 'date' && (
                            <ArrowUpDown className="h-3 w-3" />
                        )}
                    </Button>
                    <Button
                        variant={sortField === 'score' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleSort('score')}
                        className="gap-2 rounded-xl"
                    >
                        점수
                        {sortField === 'score' && (
                            <ArrowUpDown className="h-3 w-3" />
                        )}
                    </Button>
                    <Button
                        variant={sortField === 'keyword' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleSort('keyword')}
                        className="gap-2 rounded-xl"
                    >
                        키워드
                        {sortField === 'keyword' && (
                            <ArrowUpDown className="h-3 w-3" />
                        )}
                    </Button>
                </div>
            </div>

            {/* Reports List */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>리포트 목록</CardTitle>
                    <Badge variant="outline">{filteredReports.length}개</Badge>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-3">
                        {filteredReports.map((report) => {
                            const client = mockClients.find(c => c.id === (report as typeof allReportsData[0]).clientId);

                            return (
                                <Link
                                    key={report.id}
                                    href={`/analysis/${report.id}`}
                                    className="flex items-center justify-between p-4 rounded-xl bg-muted/20 hover:bg-muted/40 transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`w-3 h-3 rounded-full ${report.status === 'COMPLETED'
                                                ? 'bg-green-400'
                                                : 'bg-yellow-400 animate-pulse'
                                                }`}
                                        />
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-medium group-hover:text-primary transition-colors">
                                                    "{report.keyword}"
                                                </p>
                                                {client && (
                                                    <Badge variant="outline" className="text-xs">
                                                        {client.brandName}
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {report.createdAt.toLocaleDateString('ko-KR', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {report.status === 'COMPLETED' ? (
                                            <div className="text-right">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${(report.geoScore || 0) >= 70 ? 'bg-emerald-400' :
                                                                (report.geoScore || 0) >= 50 ? 'bg-yellow-400' : 'bg-red-400'
                                                                }`}
                                                            style={{ width: `${report.geoScore || 0}%` }}
                                                        />
                                                    </div>
                                                    <p className={`text-2xl font-bold ${getScoreColor(report.geoScore || 0)}`}>
                                                        {report.geoScore}
                                                    </p>
                                                </div>
                                                <p className="text-xs text-muted-foreground text-right">GEO 점수</p>
                                            </div>
                                        ) : (
                                            <Badge variant="secondary" className="animate-pulse">
                                                분석 중...
                                            </Badge>
                                        )}
                                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                </Link>
                            );
                        })}

                        {filteredReports.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                <FileBarChart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium mb-2">검색 결과가 없습니다</p>
                                <p className="text-sm">다른 검색어나 필터를 시도해보세요.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
