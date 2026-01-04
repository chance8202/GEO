/**
 * Report Generator - GEO 분석 리포트 생성
 * 
 * 분석 결과를 기반으로 마케팅/콘텐츠 전략 리포트 생성
 * - Executive Summary
 * - 모델별 노출 히트맵
 * - 경쟁 분석
 * - 액션 플랜 (난이도/영향도)
 */

import type {
    FullAnalysisResult,
    ModelPerformance,
    IntentPerformance,
    CompetitorAnalysis,
    TopDomain,
} from '@/types';

// 리포트 섹션 타입
export interface ReportSection {
    title: string;
    content: string;
    type: 'summary' | 'chart' | 'table' | 'insight' | 'action';
}

// 전체 리포트 구조
export interface GEOReport {
    title: string;
    subtitle: string;
    generatedAt: Date;
    sections: ReportSection[];
    metadata: {
        keyword: string;
        targetDomain: string;
        totalQueries: number;
        totalLLMCalls: number;
        geoScore: number;
    };
}

/**
 * Executive Summary 생성
 */
function generateExecutiveSummary(result: FullAnalysisResult): ReportSection {
    const { summary, config } = result;

    // 최고/최저 성과 모델 찾기
    const sortedModels = [...summary.modelPerformance].sort((a, b) => b.score - a.score);
    const bestModel = sortedModels[0];
    const worstModel = sortedModels[sortedModels.length - 1];

    // 가장 많이 노출되는 경쟁 도메인 Top 3
    const topCompetitors = summary.competitorAnalysis.slice(0, 3);

    // 강한/약한 의도 분류
    const strongIntents = summary.intentPerformance.filter(i => i.exposureRate >= 70);
    const weakIntents = summary.intentPerformance.filter(i => i.exposureRate < 30);

    const content = `
## 핵심 요약

**분석 키워드**: "${config.keyword}"  
**타겟 도메인**: ${config.targetDomain}  
**분석 일시**: ${result.completedAt.toLocaleDateString('ko-KR')}

### 주요 지표
| 지표 | 값 |
|------|-----|
| GEO 점수 | **${summary.geoScore}점** / 100점 |
| Retrieved 노출률 | ${summary.overallExposureRate.retrieved.toFixed(1)}% |
| Cited 노출률 | **${summary.overallExposureRate.cited.toFixed(1)}%** |
| 분석 질문 수 | ${summary.totalQueries}개 |
| LLM 호출 수 | ${summary.totalLLMCalls}회 |

### 모델별 성과
| 순위 | 모델 | 노출률 | 평균순위 | 점수 |
|------|------|--------|---------|------|
${sortedModels.map((m, i) => `| ${i + 1} | ${m.displayName} | ${m.citedExposureRate.toFixed(1)}% | ${m.avgCitedRank?.toFixed(1) || '-'} | ${m.score}점 |`).join('\n')}

### 경쟁 현황
${topCompetitors.length > 0
            ? topCompetitors.map(c => `- **${c.domain}**: 점유율 ${c.shareOfVoice.toFixed(1)}%, 평균순위 ${c.avgRank.toFixed(1)}위`).join('\n')
            : '- 주요 경쟁 도메인 데이터 없음'}

### 강점/약점 의도
- **강점**: ${strongIntents.length > 0 ? strongIntents.map(i => i.intentLabel).join(', ') : '없음'}
- **약점**: ${weakIntents.length > 0 ? weakIntents.map(i => i.intentLabel).join(', ') : '없음'}
`.trim();

    return {
        title: 'Executive Summary',
        content,
        type: 'summary',
    };
}

/**
 * 모델별 상세 분석 생성
 */
function generateModelAnalysis(result: FullAnalysisResult): ReportSection {
    const { summary } = result;

    const content = `
## LLM 모델별 상세 분석

각 AI 모델에서 우리 도메인이 어떻게 노출되는지 분석한 결과입니다.

${summary.modelPerformance.map(m => `
### ${m.displayName}

| 지표 | Retrieved | Cited |
|------|-----------|-------|
| 노출 횟수 | ${m.retrievedExposureCount}회 | ${m.citedExposureCount}회 |
| 노출률 | ${m.retrievedExposureRate.toFixed(1)}% | ${m.citedExposureRate.toFixed(1)}% |
| 평균 순위 | ${m.avgRetrievedRank?.toFixed(1) || '-'}위 | ${m.avgCitedRank?.toFixed(1) || '-'}위 |

**GEO 점수**: ${m.score}점

${m.citedExposureRate < 30
            ? `> ⚠️ ${m.displayName}에서 노출률이 낮습니다. 이 모델이 선호하는 출처 유형을 분석하고 콘텐츠 전략을 수정해야 합니다.`
            : m.citedExposureRate >= 70
                ? `> ✅ ${m.displayName}에서 좋은 성과를 보이고 있습니다.`
                : `> 📊 ${m.displayName}에서 중간 수준의 노출을 보이고 있습니다.`}
`).join('\n')}
`.trim();

    return {
        title: '모델별 상세 분석',
        content,
        type: 'chart',
    };
}

/**
 * 의도별 분석 생성
 */
function generateIntentAnalysis(result: FullAnalysisResult): ReportSection {
    const { summary } = result;

    // 의도 카테고리별 그룹화
    const categoryMap: Record<string, IntentPerformance[]> = {};
    for (const intent of summary.intentPerformance) {
        const category = intent.intent.split('-')[0];
        if (!categoryMap[category]) categoryMap[category] = [];
        categoryMap[category].push(intent);
    }

    const categoryNames: Record<string, string> = {
        explore: '탐색 의도',
        condition: '조건 의도',
        menu: '메뉴 의도',
        time: '시간 의도',
        compare: '비교 의도',
        action: '실행 의도',
        trend: '트렌드 의도',
        problem: '문제해결 의도',
    };

    const content = `
## 검색 의도별 노출 분석

사용자의 검색 의도에 따라 우리 도메인이 얼마나 노출되는지 분석합니다.

${Object.entries(categoryMap).map(([category, intents]) => `
### ${categoryNames[category] || category}

| 의도 | 노출률 | 평균순위 |
|------|--------|---------|
${intents.map(i => `| ${i.intentLabel} | ${i.exposureRate.toFixed(1)}% | ${i.avgRank?.toFixed(1) || '-'}위 |`).join('\n')}
`).join('\n')}

### 의도별 노출률 순위

${[...summary.intentPerformance]
            .sort((a, b) => b.exposureRate - a.exposureRate)
            .slice(0, 5)
            .map((i, idx) => `${idx + 1}. **${i.intentLabel}**: ${i.exposureRate.toFixed(1)}%`)
            .join('\n')}
`.trim();

    return {
        title: '의도별 노출 분석',
        content,
        type: 'chart',
    };
}

/**
 * 경쟁 분석 생성
 */
function generateCompetitorAnalysis(result: FullAnalysisResult): ReportSection {
    const { summary } = result;

    const content = `
## 경쟁 도메인 분석

LLM들이 자주 인용하는 경쟁 도메인을 분석합니다.

### 점유율 Top 10

| 순위 | 도메인 | 언급 횟수 | 점유율 | 평균순위 |
|------|--------|----------|--------|---------|
${summary.competitorAnalysis.slice(0, 10).map((c, i) =>
        `| ${i + 1} | ${c.domain} | ${c.totalMentions}회 | ${c.shareOfVoice.toFixed(1)}% | ${c.avgRank.toFixed(1)}위 |`
    ).join('\n')}

### 주요 플랫폼 분석

${summary.topDomains.slice(0, 10).map(d =>
        `- **${d.domain}**: ${d.mentions}회 언급 (${d.providers.map(p => p.toUpperCase()).join(', ')})`
    ).join('\n')}

### 인사이트

${summary.competitorAnalysis.length > 0
            ? `- 가장 많이 노출되는 경쟁자 **${summary.competitorAnalysis[0].domain}**의 콘텐츠 전략을 분석해보세요.
- 평균순위가 높은 도메인이 제공하는 정보 유형(리뷰, FAQ, 구조화 데이터)을 벤치마킹하세요.`
            : '- 경쟁 도메인 데이터가 충분하지 않습니다.'}
`.trim();

    return {
        title: '경쟁 분석',
        content,
        type: 'table',
    };
}

/**
 * 액션 플랜 생성
 */
function generateActionPlan(result: FullAnalysisResult): ReportSection {
    const { summary, config } = result;

    // 약점 의도 파악
    const weakIntents = summary.intentPerformance
        .filter(i => i.exposureRate < 30)
        .map(i => i.intentLabel);

    // 노출 낮은 모델 파악
    const weakModels = summary.modelPerformance
        .filter(m => m.citedExposureRate < 30)
        .map(m => m.displayName);

    // 자주 등장하는 플랫폼 파악
    const topPlatforms = summary.topDomains
        .slice(0, 5)
        .map(d => d.domain);

    const content = `
## 액션 플랜

분석 결과를 바탕으로 AI 검색 노출을 개선하기 위한 전략입니다.

### 즉시 실행 (난이도: 낮음 / 영향도: 높음)

1. **구조화 데이터 추가**
   - FAQ 스키마 마크업 적용
   - Restaurant/LocalBusiness 스키마 추가
   - 메뉴, 영업시간, 주차 정보 구조화

2. **기존 콘텐츠 최적화**
   - 메타 태그에 핵심 키워드 추가
   - 페이지 제목에 "${config.keyword}" 관련 문구 포함
   - 이미지 alt 태그 최적화

${topPlatforms.length > 0 ? `
### 중기 전략 (난이도: 중간 / 영향도: 높음)

3. **주요 플랫폼 등록/관리**
   - LLM이 자주 인용하는 플랫폼: ${topPlatforms.join(', ')}
   - 각 플랫폼에 정확한 정보 등록
   - 리뷰 관리 및 응대

${weakIntents.length > 0 ? `
4. **취약 의도 콘텐츠 보강**
   - 노출률이 낮은 의도: ${weakIntents.join(', ')}
   - 해당 검색 의도에 맞는 블로그/FAQ 콘텐츠 발행
   - 사용자 관점의 질문-답변 구조 활용
` : ''}
` : ''}

### 장기 전략 (난이도: 높음 / 영향도: 중간)

5. **멀티채널 콘텐츠 전략**
   - 네이버 블로그/포스트 정기 발행
   - 구글 비즈니스 프로필 최적화
   - 유튜브/인스타그램 연동

6. **리뷰 및 평판 관리**
   - 긍정 리뷰 20건 이상 확보
   - 부정 리뷰 적극 응대
   - SNS 해시태그 노출 강화

${weakModels.length > 0 ? `
### 모델별 맞춤 전략

${weakModels.map(m => `- **${m}**: 이 모델이 선호하는 출처 유형 분석 필요`).join('\n')}
` : ''}
`.trim();

    return {
        title: '액션 플랜',
        content,
        type: 'action',
    };
}

/**
 * 전체 리포트 생성
 */
export function generateReport(result: FullAnalysisResult): GEOReport {
    return {
        title: `"${result.config.keyword}" GEO 분석 리포트`,
        subtitle: `${result.config.targetDomain} | ${result.completedAt.toLocaleDateString('ko-KR')}`,
        generatedAt: new Date(),
        sections: [
            generateExecutiveSummary(result),
            generateModelAnalysis(result),
            generateIntentAnalysis(result),
            generateCompetitorAnalysis(result),
            generateActionPlan(result),
        ],
        metadata: {
            keyword: result.config.keyword,
            targetDomain: result.config.targetDomain,
            totalQueries: result.summary.totalQueries,
            totalLLMCalls: result.summary.totalLLMCalls,
            geoScore: result.summary.geoScore,
        },
    };
}

/**
 * 리포트를 마크다운으로 변환
 */
export function reportToMarkdown(report: GEOReport): string {
    const header = `
# ${report.title}

**${report.subtitle}**  
생성 일시: ${report.generatedAt.toLocaleString('ko-KR')}

---
`.trim();

    const sections = report.sections
        .map(section => section.content)
        .join('\n\n---\n\n');

    const footer = `
---

*이 리포트는 GEO Insight에서 자동 생성되었습니다.*  
*분석 기준: ${report.metadata.totalQueries}개 질문 × ${report.metadata.totalLLMCalls / report.metadata.totalQueries}개 LLM*
`.trim();

    return `${header}\n\n${sections}\n\n${footer}`;
}

/**
 * AI 인사이트 생성 (LLM 호출용 프롬프트)
 */
export function generateInsightPrompt(result: FullAnalysisResult): string {
    const { summary, config } = result;

    return `
당신은 AI 검색 최적화(GEO) 전문 마케팅 컨설턴트입니다.
아래 분석 결과를 바탕으로 실행 가능한 마케팅 전략을 제안해주세요.

## 분석 대상
- 키워드: "${config.keyword}"
- 타겟 업체: ${config.targetName} (${config.targetDomain})

## 분석 결과 요약
- GEO 점수: ${summary.geoScore}/100
- 전체 노출률: ${summary.overallExposureRate.cited.toFixed(1)}%

## 모델별 성과
${summary.modelPerformance.map(m =>
        `- ${m.displayName}: 노출률 ${m.citedExposureRate.toFixed(1)}%, 평균순위 ${m.avgCitedRank?.toFixed(1) || '-'}위`
    ).join('\n')}

## 경쟁 도메인 상위 5개
${summary.competitorAnalysis.slice(0, 5).map(c =>
        `- ${c.domain}: 점유율 ${c.shareOfVoice.toFixed(1)}%`
    ).join('\n')}

위 데이터를 분석하여:
1. 핵심 문제점 3가지
2. 즉시 실행 가능한 개선 방안 3가지
3. 중장기 콘텐츠 전략

을 마크다운 형식으로 작성해주세요.
`.trim();
}
