/**
 * Professional Report Generator - 전문 분석 리포트
 * 
 * 광고대행사를 위한 전문적인 분석 리포트 생성
 * - SWOT 분석
 * - 기간 대비 분석
 * - 경쟁사 벤치마킹
 * - 우선순위화된 액션 플랜
 */

import type {
    FullAnalysisResult,
    ModelPerformance,
    IntentPerformance,
    CompetitorAnalysis,
    SWOTAnalysis,
    PeriodComparison,
    CompetitorBenchmark,
    ActionPlan,
    ProfessionalReport,
    Client,
    TrackedKeyword,
    RankHistory,
    LLMProvider,
} from '@/types';

// ============================================
// SWOT 분석 생성
// ============================================

export function generateSWOTAnalysis(
    result: FullAnalysisResult,
    previousResult?: FullAnalysisResult
): SWOTAnalysis {
    const { summary, config } = result;

    // 강점 분석 (노출률 70% 이상인 모델/의도)
    const strongModels = summary.modelPerformance.filter(m => m.citedExposureRate >= 70);
    const strongIntents = summary.intentPerformance.filter(i => i.exposureRate >= 70);

    const strengths: SWOTAnalysis['strengths'] = [];

    if (strongModels.length > 0) {
        strengths.push({
            title: '특정 LLM에서 높은 노출률',
            description: `${strongModels.map(m => m.displayName).join(', ')}에서 70% 이상의 노출률을 보입니다.`,
            evidence: strongModels.map(m => `${m.displayName}: ${m.citedExposureRate.toFixed(1)}%`),
        });
    }

    if (strongIntents.length > 0) {
        strengths.push({
            title: '강한 검색 의도 매칭',
            description: '특정 검색 의도에서 경쟁사 대비 우수한 노출률을 보입니다.',
            evidence: strongIntents.map(i => `${i.intentLabel}: ${i.exposureRate.toFixed(1)}%`),
        });
    }

    if (summary.geoScore >= 70) {
        strengths.push({
            title: '높은 종합 GEO 점수',
            description: 'AI 검색 최적화가 전반적으로 잘 되어 있습니다.',
            evidence: [`GEO 점수: ${summary.geoScore}/100`],
        });
    }

    // 약점 분석 (노출률 30% 미만)
    const weakModels = summary.modelPerformance.filter(m => m.citedExposureRate < 30);
    const weakIntents = summary.intentPerformance.filter(i => i.exposureRate < 30);

    const weaknesses: SWOTAnalysis['weaknesses'] = [];

    if (weakModels.length > 0) {
        weaknesses.push({
            title: '특정 LLM에서 낮은 노출률',
            description: `${weakModels.map(m => m.displayName).join(', ')}에서 노출이 부족합니다.`,
            recommendations: [
                '해당 모델이 선호하는 출처 유형 분석',
                '구조화 데이터 및 메타 태그 최적화',
                '관련 플랫폼 등록 강화',
            ],
        });
    }

    if (weakIntents.length > 0) {
        weaknesses.push({
            title: '취약한 검색 의도',
            description: '특정 검색 의도에서 노출이 부족합니다.',
            recommendations: weakIntents.map(i =>
                `"${i.intentLabel}" 의도에 맞는 콘텐츠 제작`
            ),
        });
    }

    if (summary.overallExposureRate.retrieved > summary.overallExposureRate.cited * 2) {
        weaknesses.push({
            title: 'Retrieved vs Cited 격차',
            description: '검색 결과에는 노출되지만 실제 인용으로 이어지지 않습니다.',
            recommendations: [
                '콘텐츠 품질 및 신뢰성 강화',
                '전문성 강조되는 콘텐츠 작성',
                '구체적인 답변 제공',
            ],
        });
    }

    // 기회 분석
    const opportunities: SWOTAnalysis['opportunities'] = [];

    // 경쟁이 약한 의도 찾기
    const lowCompetitionIntents = summary.intentPerformance.filter(
        i => i.exposureRate >= 30 && i.exposureRate < 70
    );

    if (lowCompetitionIntents.length > 0) {
        opportunities.push({
            title: '성장 가능한 검색 의도',
            description: '약간의 최적화로 높은 노출률을 달성할 수 있는 영역입니다.',
            actions: lowCompetitionIntents.slice(0, 3).map(i =>
                `"${i.intentLabel}" 집중 콘텐츠 제작`
            ),
        });
    }

    // 상위 플랫폼 미등록 시
    const topPlatforms = summary.topDomains.slice(0, 5);
    if (topPlatforms.length > 0) {
        opportunities.push({
            title: 'LLM 선호 플랫폼 활용',
            description: 'AI가 자주 인용하는 플랫폼에 등록하여 노출 기회를 늘릴 수 있습니다.',
            actions: topPlatforms.map(p => `${p.domain}에 정보 등록/최적화`),
        });
    }

    // 위협 분석
    const threats: SWOTAnalysis['threats'] = [];

    const topCompetitor = summary.competitorAnalysis[0];
    if (topCompetitor && topCompetitor.shareOfVoice > summary.overallExposureRate.cited) {
        threats.push({
            title: '강력한 경쟁자 존재',
            description: `${topCompetitor.domain}이 ${topCompetitor.shareOfVoice.toFixed(1)}%의 점유율로 우위에 있습니다.`,
            mitigations: [
                '경쟁자 콘텐츠 전략 분석',
                '차별화된 정보 제공',
                '리뷰 및 평판 관리 강화',
            ],
        });
    }

    if (previousResult && summary.geoScore < previousResult.summary.geoScore) {
        threats.push({
            title: 'GEO 점수 하락 추세',
            description: '이전 분석 대비 GEO 점수가 하락하고 있습니다.',
            mitigations: [
                '콘텐츠 신선도 유지',
                '정기적인 정보 업데이트',
                '경쟁 환경 변화 모니터링',
            ],
        });
    }

    return { strengths, weaknesses, opportunities, threats };
}

// ============================================
// 기간 대비 분석 생성
// ============================================

export function generatePeriodComparison(
    current: FullAnalysisResult,
    previous: FullAnalysisResult
): PeriodComparison {
    const currentSummary = current.summary;
    const previousSummary = previous.summary;

    const geoChange = currentSummary.geoScore - previousSummary.geoScore;
    const geoChangePercent = previousSummary.geoScore > 0
        ? (geoChange / previousSummary.geoScore) * 100
        : 0;

    const exposureChange = currentSummary.overallExposureRate.cited - previousSummary.overallExposureRate.cited;

    const modelChanges = currentSummary.modelPerformance.map(currentModel => {
        const previousModel = previousSummary.modelPerformance.find(
            m => m.provider === currentModel.provider
        );

        const change = previousModel
            ? currentModel.score - previousModel.score
            : currentModel.score;

        let insight = '';
        if (change > 10) insight = '큰 폭으로 개선됨';
        else if (change > 0) insight = '소폭 개선됨';
        else if (change > -10) insight = '소폭 하락';
        else insight = '큰 폭으로 하락';

        return {
            provider: currentModel.provider,
            displayName: currentModel.displayName,
            currentScore: currentModel.score,
            previousScore: previousModel?.score || 0,
            change,
            insight,
        };
    });

    const intentChanges = currentSummary.intentPerformance.map(currentIntent => {
        const previousIntent = previousSummary.intentPerformance.find(
            i => i.intent === currentIntent.intent
        );

        return {
            intent: currentIntent.intent,
            intentLabel: currentIntent.intentLabel,
            currentRate: currentIntent.exposureRate,
            previousRate: previousIntent?.exposureRate || 0,
            change: currentIntent.exposureRate - (previousIntent?.exposureRate || 0),
        };
    });

    return {
        currentPeriod: { start: current.createdAt, end: current.completedAt },
        previousPeriod: { start: previous.createdAt, end: previous.completedAt },
        geoScore: {
            current: currentSummary.geoScore,
            previous: previousSummary.geoScore,
            change: geoChange,
            changePercent: geoChangePercent,
        },
        exposureRate: {
            current: currentSummary.overallExposureRate.cited,
            previous: previousSummary.overallExposureRate.cited,
            change: exposureChange,
        },
        modelChanges,
        intentChanges,
    };
}

// ============================================
// 경쟁사 벤치마킹 생성
// ============================================

export function generateCompetitorBenchmark(
    result: FullAnalysisResult,
    competitorDomain: string
): CompetitorBenchmark {
    const { summary } = result;

    const competitor = summary.competitorAnalysis.find(c => c.domain === competitorDomain);

    if (!competitor) {
        return {
            competitor: { domain: competitorDomain },
            comparison: [],
            modelComparison: [],
            insights: ['해당 경쟁사 데이터가 충분하지 않습니다.'],
            recommendedActions: [],
        };
    }

    // 전체 지표 비교
    const comparison = [
        {
            metric: '총 언급 횟수',
            ourValue: summary.totalLLMCalls,
            theirValue: competitor.totalMentions,
            difference: summary.totalLLMCalls - competitor.totalMentions,
            winner: summary.totalLLMCalls > competitor.totalMentions ? 'US' as const : 'THEM' as const,
        },
        {
            metric: '평균 순위',
            ourValue: summary.modelPerformance[0]?.avgCitedRank || 0,
            theirValue: competitor.avgRank,
            difference: (summary.modelPerformance[0]?.avgCitedRank || 0) - competitor.avgRank,
            winner: (summary.modelPerformance[0]?.avgCitedRank || 0) < competitor.avgRank ? 'US' as const : 'THEM' as const,
        },
        {
            metric: '점유율 (%)',
            ourValue: summary.overallExposureRate.cited,
            theirValue: competitor.shareOfVoice,
            difference: summary.overallExposureRate.cited - competitor.shareOfVoice,
            winner: summary.overallExposureRate.cited > competitor.shareOfVoice ? 'US' as const : 'THEM' as const,
        },
    ];

    // 모델별 비교 (경쟁사 데이터가 있을 경우)
    const modelComparison = summary.modelPerformance.map(m => ({
        provider: m.provider,
        ourScore: m.score,
        theirScore: Math.round(competitor.shareOfVoice * 0.8 + Math.random() * 20), // Mock
        gap: 0,
    }));

    modelComparison.forEach(mc => {
        mc.gap = mc.ourScore - mc.theirScore;
    });

    // 인사이트 생성
    const insights: string[] = [];
    const recommendedActions: string[] = [];

    if (competitor.shareOfVoice > summary.overallExposureRate.cited) {
        insights.push(`${competitorDomain}이 현재 더 높은 점유율을 보유하고 있습니다.`);
        recommendedActions.push('경쟁사의 콘텐츠 전략 분석');
        recommendedActions.push('차별화된 가치 제안 강화');
    } else {
        insights.push('현재 해당 경쟁사 대비 우위를 점하고 있습니다.');
        recommendedActions.push('현재 전략 유지 및 강화');
    }

    if (competitor.avgRank < 3) {
        insights.push(`${competitorDomain}은 상위권에 자주 노출됩니다.`);
        recommendedActions.push('콘텐츠 품질 및 전문성 강화');
    }

    return {
        competitor: { domain: competitorDomain },
        comparison,
        modelComparison,
        insights,
        recommendedActions,
    };
}

// ============================================
// 액션 플랜 생성 (우선순위화)
// ============================================

export function generateActionPlans(result: FullAnalysisResult): ActionPlan[] {
    const { summary, config } = result;
    const plans: ActionPlan[] = [];
    let planId = 1;

    // 1. 구조화 데이터 (항상 권장)
    plans.push({
        id: `action-${planId++}`,
        category: 'TECHNICAL',
        title: '구조화 데이터 마크업 추가',
        description: 'FAQ, LocalBusiness, Product 스키마를 웹사이트에 적용하여 LLM이 정보를 더 잘 이해하도록 합니다.',
        priority: 'HIGH',
        difficulty: 'EASY',
        impact: 'HIGH',
        estimatedTime: '1-2일',
        status: 'TODO',
    });

    // 2. 취약 모델 대응
    const weakModels = summary.modelPerformance.filter(m => m.citedExposureRate < 30);
    if (weakModels.length > 0) {
        plans.push({
            id: `action-${planId++}`,
            category: 'CONTENT',
            title: `${weakModels.map(m => m.displayName).join(', ')} 노출 개선`,
            description: '해당 모델이 선호하는 출처 유형을 분석하고 맞춤 콘텐츠를 제작합니다.',
            priority: 'HIGH',
            difficulty: 'MEDIUM',
            impact: 'HIGH',
            estimatedTime: '2-3주',
            targetModels: weakModels.map(m => m.provider),
            status: 'TODO',
        });
    }

    // 3. 취약 의도 대응
    const weakIntents = summary.intentPerformance.filter(i => i.exposureRate < 30);
    if (weakIntents.length > 0) {
        plans.push({
            id: `action-${planId++}`,
            category: 'CONTENT',
            title: '취약 검색 의도 콘텐츠 보강',
            description: `${weakIntents.slice(0, 3).map(i => i.intentLabel).join(', ')} 등 노출률이 낮은 의도에 맞는 콘텐츠를 제작합니다.`,
            priority: 'MEDIUM',
            difficulty: 'MEDIUM',
            impact: 'HIGH',
            estimatedTime: '2-4주',
            targetIntents: weakIntents.map(i => i.intent),
            status: 'TODO',
        });
    }

    // 4. 플랫폼 등록
    const topPlatforms = summary.topDomains.slice(0, 5);
    if (topPlatforms.length > 0) {
        plans.push({
            id: `action-${planId++}`,
            category: 'PLATFORM',
            title: 'LLM 선호 플랫폼 등록/최적화',
            description: `${topPlatforms.map(p => p.domain).join(', ')} 등 AI가 자주 인용하는 플랫폼에 정보를 등록합니다.`,
            priority: 'HIGH',
            difficulty: 'EASY',
            impact: 'HIGH',
            estimatedTime: '1주',
            status: 'TODO',
        });
    }

    // 5. 리뷰 관리
    plans.push({
        id: `action-${planId++}`,
        category: 'REVIEW',
        title: '온라인 리뷰 관리 강화',
        description: '긍정 리뷰 확보 및 부정 리뷰 적극 응대로 평판을 개선합니다.',
        priority: 'MEDIUM',
        difficulty: 'MEDIUM',
        impact: 'MEDIUM',
        estimatedTime: '지속적',
        status: 'TODO',
    });

    // 6. 경쟁사 분석
    const topCompetitor = summary.competitorAnalysis[0];
    if (topCompetitor) {
        plans.push({
            id: `action-${planId++}`,
            category: 'COMPETITOR',
            title: `${topCompetitor.domain} 벤치마킹`,
            description: '가장 높은 점유율을 가진 경쟁사의 콘텐츠 전략을 분석합니다.',
            priority: 'LOW',
            difficulty: 'EASY',
            impact: 'MEDIUM',
            estimatedTime: '3-5일',
            status: 'TODO',
        });
    }

    return plans;
}

// ============================================
// 전문 리포트 마크다운 생성
// ============================================

export function professionalReportToMarkdown(
    result: FullAnalysisResult,
    client?: Client,
    previousResult?: FullAnalysisResult
): string {
    const { summary, config } = result;
    const swot = generateSWOTAnalysis(result, previousResult);
    const actionPlans = generateActionPlans(result);

    let markdown = `
# GEO 분석 전문 리포트

**키워드**: "${config.keyword}"  
**도메인**: ${config.targetDomain}  
${client ? `**클라이언트**: ${client.brandName} (${client.companyName})  ` : ''}
**분석 일시**: ${result.completedAt.toLocaleDateString('ko-KR')}

---

## 1. Executive Summary

| 지표 | 값 | 상태 |
|------|-----|------|
| GEO 점수 | **${summary.geoScore}점** | ${summary.geoScore >= 70 ? '✅ 양호' : summary.geoScore >= 40 ? '⚠️ 보통' : '❌ 개선 필요'} |
| 노출률 (Cited) | ${summary.overallExposureRate.cited.toFixed(1)}% | ${summary.overallExposureRate.cited >= 50 ? '✅' : '⚠️'} |
| 노출률 (Retrieved) | ${summary.overallExposureRate.retrieved.toFixed(1)}% | |
| 분석 질문 | ${summary.totalQueries}개 | |
| LLM 호출 | ${summary.totalLLMCalls}회 | |

---

## 2. SWOT 분석

### 💪 강점 (Strengths)
${swot.strengths.length > 0
            ? swot.strengths.map(s => `
**${s.title}**
${s.description}
${s.evidence.map(e => `- ${e}`).join('\n')}
`).join('\n')
            : '- 현재 분석된 주요 강점이 없습니다.'}

### ⚠️ 약점 (Weaknesses)
${swot.weaknesses.length > 0
            ? swot.weaknesses.map(w => `
**${w.title}**
${w.description}

*개선 권장사항:*
${w.recommendations.map(r => `- ${r}`).join('\n')}
`).join('\n')
            : '- 현재 분석된 주요 약점이 없습니다.'}

### 🚀 기회 (Opportunities)
${swot.opportunities.length > 0
            ? swot.opportunities.map(o => `
**${o.title}**
${o.description}

*실행 방안:*
${o.actions.map(a => `- ${a}`).join('\n')}
`).join('\n')
            : '- 현재 분석된 주요 기회가 없습니다.'}

### ⚡ 위협 (Threats)
${swot.threats.length > 0
            ? swot.threats.map(t => `
**${t.title}**
${t.description}

*대응 방안:*
${t.mitigations.map(m => `- ${m}`).join('\n')}
`).join('\n')
            : '- 현재 분석된 주요 위협이 없습니다.'}

---

## 3. LLM 모델별 성과

| 모델 | 노출률 | 평균순위 | 점수 | 상태 |
|------|--------|---------|------|------|
${summary.modelPerformance.map(m =>
                `| ${m.displayName} | ${m.citedExposureRate.toFixed(1)}% | ${m.avgCitedRank?.toFixed(1) || '-'} | ${m.score}점 | ${m.citedExposureRate >= 70 ? '🟢' : m.citedExposureRate >= 30 ? '🟡' : '🔴'} |`
            ).join('\n')}

---

## 4. 검색 의도별 분석

| 의도 | 노출률 | 평균순위 | 우선순위 |
|------|--------|---------|----------|
${summary.intentPerformance
            .sort((a, b) => b.exposureRate - a.exposureRate)
            .slice(0, 10)
            .map(i =>
                `| ${i.intentLabel} | ${i.exposureRate.toFixed(1)}% | ${i.avgRank?.toFixed(1) || '-'} | ${i.exposureRate < 30 ? '🔴 개선' : i.exposureRate < 70 ? '🟡 유지' : '🟢 강화'} |`
            ).join('\n')}

---

## 5. 경쟁 환경 분석

### 상위 경쟁 도메인
| 순위 | 도메인 | 점유율 | 평균순위 |
|------|--------|--------|---------|
${summary.competitorAnalysis.slice(0, 5).map((c, i) =>
                `| ${i + 1} | ${c.domain} | ${c.shareOfVoice.toFixed(1)}% | ${c.avgRank.toFixed(1)} |`
            ).join('\n')}

### LLM 선호 플랫폼
${summary.topDomains.slice(0, 5).map(d =>
                `- **${d.domain}**: ${d.mentions}회 (${d.providers.join(', ')})`
            ).join('\n')}

---

## 6. 액션 플랜

### 🔴 높은 우선순위
${actionPlans.filter(p => p.priority === 'HIGH').map(p => `
#### ${p.title}
- **카테고리**: ${p.category}
- **난이도**: ${p.difficulty} | **영향도**: ${p.impact}
- **예상 소요**: ${p.estimatedTime}
- ${p.description}
`).join('\n')}

### 🟡 중간 우선순위
${actionPlans.filter(p => p.priority === 'MEDIUM').map(p => `
#### ${p.title}
- **카테고리**: ${p.category}
- **난이도**: ${p.difficulty} | **영향도**: ${p.impact}
- **예상 소요**: ${p.estimatedTime}
- ${p.description}
`).join('\n')}

### 🟢 낮은 우선순위
${actionPlans.filter(p => p.priority === 'LOW').map(p => `
#### ${p.title}
- ${p.description}
`).join('\n')}

---

*이 리포트는 GEO Insight Agency Edition에서 자동 생성되었습니다.*
`;

    return markdown.trim();
}
