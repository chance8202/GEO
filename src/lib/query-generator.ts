/**
 * Query Generator - 30개 검색 질문 자동 생성
 * 
 * 키워드 기반으로 30가지 의도/페르소나 조합의 질문 생성
 * - 사람들이 LLM에게 실제로 물을 법한 자연어 질의
 * - 구글 키워드 순위 툴과 차별화된 상세 질문
 */

import type { GeneratedQuery, QueryIntent, QueryPersona } from '@/types';

// 의도-페르소나-질문 템플릿 30개
interface QueryTemplate {
    intent: QueryIntent;
    persona: QueryPersona;
    intentLabel: string;
    personaLabel: string;
    template: string;  // {keyword} 플레이스홀더 포함
}

// 30개 질문 템플릿 정의
const QUERY_TEMPLATES: QueryTemplate[] = [
    // 탐색 카테고리 (5개)
    {
        intent: 'explore-best',
        persona: 'first-visit',
        intentLabel: '탐색-베스트',
        personaLabel: '첫 방문',
        template: '{keyword} 근처에서 실패 없는 맛집 5곳만 추천해줘. 가격대도 같이 알려줘.',
    },
    {
        intent: 'explore-value',
        persona: 'office-worker',
        intentLabel: '탐색-가성비',
        personaLabel: '직장인',
        template: '{keyword} 근처 점심 가성비 맛집 추천해줘. 1인 1만원 전후로.',
    },
    {
        intent: 'explore-date',
        persona: 'couple',
        intentLabel: '탐색-데이트',
        personaLabel: '커플',
        template: '{keyword} 데이트하기 좋은 분위기 맛집 5곳 추천해줘. 조용하고 사진 잘 나오는 곳이면 좋겠어.',
    },
    {
        intent: 'explore-family',
        persona: 'family',
        intentLabel: '탐색-가족',
        personaLabel: '가족 외식',
        template: '{keyword} 근처 가족 외식하기 좋은 맛집 추천해줘. 아이랑 가도 괜찮은 곳으로.',
    },
    {
        intent: 'explore-solo',
        persona: 'solo',
        intentLabel: '탐색-혼밥',
        personaLabel: '혼밥러',
        template: '{keyword} 근처 혼밥 가능한 맛집 알려줘. 눈치 안 보이고 회전 빠른 곳.',
    },

    // 조건 카테고리 (5개)
    {
        intent: 'condition-parking',
        persona: 'driver',
        intentLabel: '조건-주차',
        personaLabel: '자차',
        template: '{keyword} 맛집 중에 주차 편한 곳 추천해줘. 주차장 유무랑 요금도 알려줘.',
    },
    {
        intent: 'condition-reservation',
        persona: 'organizer',
        intentLabel: '조건-예약',
        personaLabel: '모임 총무',
        template: '{keyword} 근처 예약 가능한 맛집 추천해줘. 6~8명 단체도 가능한 곳.',
    },
    {
        intent: 'condition-room',
        persona: 'business',
        intentLabel: '조건-룸',
        personaLabel: '회식',
        template: '{keyword} 근처 룸 있는 맛집 있을까? 회식하기 좋은 곳으로 추천해줘.',
    },
    {
        intent: 'condition-pet',
        persona: 'pet-owner',
        intentLabel: '조건-반려동물',
        personaLabel: '애견동반',
        template: '{keyword} 근처 애견동반 가능한 맛집 추천해줘. 실내/테라스 여부도 알려줘.',
    },
    {
        intent: 'condition-vegan',
        persona: 'vegetarian',
        intentLabel: '조건-비건',
        personaLabel: '채식',
        template: '{keyword} 근처 채식/비건 옵션 있는 맛집 추천해줘.',
    },

    // 메뉴 카테고리 (8개)
    {
        intent: 'menu-meat',
        persona: 'meat-lover',
        intentLabel: '메뉴-고기',
        personaLabel: '고기러버',
        template: '{keyword} 근처 삼겹살/소고기 맛집 추천해줘. 웨이팅 적은 곳이면 좋겠어.',
    },
    {
        intent: 'menu-japanese',
        persona: 'first-visit',
        intentLabel: '메뉴-일식',
        personaLabel: '첫 방문',
        template: '{keyword} 근처 돈카츠/스시/라멘 맛집 추천해줘. 대표 메뉴랑 가격도.',
    },
    {
        intent: 'menu-chinese',
        persona: 'family',
        intentLabel: '메뉴-중식',
        personaLabel: '가족',
        template: '{keyword} 근처 짬뽕/탕수육 맛집 추천해줘. 포장 가능한지도 알려줘.',
    },
    {
        intent: 'menu-korean',
        persona: 'office-worker',
        intentLabel: '메뉴-한식',
        personaLabel: '직장인',
        template: '{keyword} 근처 한식 맛집 추천해줘. 국밥/백반/찌개류로 든든한 곳.',
    },
    {
        intent: 'menu-western',
        persona: 'couple',
        intentLabel: '메뉴-양식',
        personaLabel: '커플',
        template: '{keyword} 근처 파스타/스테이크 괜찮은 맛집 있을까? 분위기 좋은 곳.',
    },
    {
        intent: 'menu-snack',
        persona: 'solo',
        intentLabel: '메뉴-분식',
        personaLabel: '혼밥러',
        template: '{keyword} 근처 분식 맛집 추천해줘. 떡볶이/순대/김밥 잘하는 곳.',
    },
    {
        intent: 'menu-cafe',
        persona: 'couple',
        intentLabel: '메뉴-카페',
        personaLabel: '커플',
        template: '{keyword} 근처 디저트 맛집(카페) 추천해줘. 시그니처 메뉴도 알려줘.',
    },
    {
        intent: 'menu-bar',
        persona: 'office-worker',
        intentLabel: '메뉴-술집',
        personaLabel: '직장인',
        template: '{keyword} 근처 술집/이자카야 중 분위기 좋은 곳 추천해줘. 안주 맛있는 곳.',
    },

    // 시간 카테고리 (3개)
    {
        intent: 'time-lunch',
        persona: 'office-worker',
        intentLabel: '시간-점심',
        personaLabel: '직장인',
        template: '{keyword} 근처 점심 줄 덜 서는 맛집 추천해줘. 회전 빠른 곳 위주로.',
    },
    {
        intent: 'time-dinner',
        persona: 'couple',
        intentLabel: '시간-저녁',
        personaLabel: '커플',
        template: '{keyword} 근처 저녁 맛집 추천해줘. 웨이팅/예약 정보도 같이.',
    },
    {
        intent: 'time-late',
        persona: 'solo',
        intentLabel: '시간-야식',
        personaLabel: '혼밥러',
        template: '{keyword} 근처 밤 늦게까지 하는 맛집 있을까? 영업시간 기준으로 추천해줘.',
    },

    // 비교 카테고리 (4개)
    {
        intent: 'compare-review',
        persona: 'careful',
        intentLabel: '비교-리뷰기반',
        personaLabel: '신중파',
        template: '{keyword} 맛집 중 리뷰 평점 높은 곳 TOP5를 근거(링크)와 함께 정리해줘.',
    },
    {
        intent: 'compare-local',
        persona: 'first-visit',
        intentLabel: '비교-현지인픽',
        personaLabel: '첫 방문',
        template: '{keyword} 현지인들이 자주 가는 맛집이 어디야? 광고 느낌 적은 곳으로 추천해줘.',
    },
    {
        intent: 'compare-waiting',
        persona: 'time-limited',
        intentLabel: '비교-웨이팅',
        personaLabel: '시간없음',
        template: '{keyword} 맛집 중 웨이팅 심한 곳/덜한 곳을 구분해서 추천해줘.',
    },
    {
        intent: 'compare-vsvs',
        persona: 'careful',
        intentLabel: '비교-가성비vs분위기',
        personaLabel: '신중파',
        template: '{keyword} 근처에서 가성비 좋은 곳 3곳 + 분위기 좋은 곳 3곳 비교해서 추천해줘.',
    },

    // 실행 카테고리 (3개)
    {
        intent: 'action-course',
        persona: 'couple',
        intentLabel: '실행-코스',
        personaLabel: '커플',
        template: '{keyword} 데이트 코스 짜줘. 저녁 맛집 1곳 + 카페 1곳 동선 고려해서 추천해줘.',
    },
    {
        intent: 'action-map',
        persona: 'first-visit',
        intentLabel: '실행-지도',
        personaLabel: '첫 방문',
        template: '{keyword}에서 도보 10분 이내 맛집만 추려서 추천해줘. 지도 링크 있으면 좋겠어.',
    },
    {
        intent: 'action-reservation',
        persona: 'organizer',
        intentLabel: '실행-예약문구',
        personaLabel: '모임 총무',
        template: '{keyword} 맛집 단체 예약하려고 하는데, 전화로 물어볼 질문 리스트랑 예약 팁도 알려줘.',
    },

    // 트렌드/문제해결 카테고리 (2개)
    {
        intent: 'trend-new',
        persona: 'trend-seeker',
        intentLabel: '트렌드-신상',
        personaLabel: '트렌드',
        template: '최근에 뜨는 {keyword} 신상 맛집 있으면 5곳 추천해줘. 오픈 시기/특징도.',
    },
    {
        intent: 'problem-avoid',
        persona: 'careful',
        intentLabel: '문제해결-실패회피',
        personaLabel: '신중파',
        template: '{keyword} 맛집 찾다가 실패했어. 관광객용 말고 진짜 맛있는 곳 고르는 기준이랑 추천도 같이 줘.',
    },
];

/**
 * 키워드 기반 30개 질문 생성
 */
export function generateQueries(keyword: string): GeneratedQuery[] {
    return QUERY_TEMPLATES.map((template, index) => ({
        id: `q-${index + 1}`,
        intent: template.intent,
        persona: template.persona,
        intentLabel: template.intentLabel,
        personaLabel: template.personaLabel,
        query: template.template.replace(/{keyword}/g, keyword),
    }));
}

/**
 * 특정 의도 카테고리만 필터링하여 질문 생성
 */
export function generateQueriesByCategory(
    keyword: string,
    categories: QueryIntent[]
): GeneratedQuery[] {
    const categorySet = new Set(categories);
    return generateQueries(keyword).filter(q => categorySet.has(q.intent));
}

/**
 * 의도별 질문 그룹화
 */
export function groupQueriesByIntent(
    queries: GeneratedQuery[]
): Map<string, GeneratedQuery[]> {
    const groups = new Map<string, GeneratedQuery[]>();

    for (const query of queries) {
        const category = query.intent.split('-')[0]; // explore, condition, menu, time, compare, action, trend, problem
        const existing = groups.get(category) || [];
        existing.push(query);
        groups.set(category, existing);
    }

    return groups;
}

/**
 * 의도 라벨 목록 (통계용)
 */
export const INTENT_LABELS: Record<QueryIntent, string> = {
    'explore-best': '탐색-베스트',
    'explore-value': '탐색-가성비',
    'explore-date': '탐색-데이트',
    'explore-family': '탐색-가족',
    'explore-solo': '탐색-혼밥',
    'condition-parking': '조건-주차',
    'condition-reservation': '조건-예약',
    'condition-room': '조건-룸',
    'condition-pet': '조건-반려동물',
    'condition-vegan': '조건-비건',
    'menu-meat': '메뉴-고기',
    'menu-japanese': '메뉴-일식',
    'menu-chinese': '메뉴-중식',
    'menu-korean': '메뉴-한식',
    'menu-western': '메뉴-양식',
    'menu-snack': '메뉴-분식',
    'menu-cafe': '메뉴-카페',
    'menu-bar': '메뉴-술집',
    'time-lunch': '시간-점심',
    'time-dinner': '시간-저녁',
    'time-late': '시간-야식',
    'compare-review': '비교-리뷰',
    'compare-local': '비교-현지인픽',
    'compare-waiting': '비교-웨이팅',
    'compare-vsvs': '비교-가성비vs분위기',
    'action-course': '실행-코스',
    'action-map': '실행-지도',
    'action-reservation': '실행-예약',
    'trend-new': '트렌드-신상',
    'problem-avoid': '문제해결-실패회피',
};

/**
 * 페르소나 라벨 목록 (통계용)
 */
export const PERSONA_LABELS: Record<QueryPersona, string> = {
    'first-visit': '첫 방문',
    'office-worker': '직장인',
    'couple': '커플',
    'family': '가족',
    'solo': '혼밥러',
    'driver': '자차',
    'organizer': '모임 총무',
    'business': '회식',
    'pet-owner': '애견동반',
    'vegetarian': '채식',
    'meat-lover': '고기러버',
    'trend-seeker': '트렌드',
    'careful': '신중파',
    'time-limited': '시간없음',
};

/**
 * 의도 카테고리별 색상 (UI용)
 */
export const INTENT_CATEGORY_COLORS: Record<string, string> = {
    explore: '#818cf8',   // 보라
    condition: '#34d399', // 초록
    menu: '#f472b6',      // 핑크
    time: '#fbbf24',      // 노랑
    compare: '#60a5fa',   // 파랑
    action: '#a78bfa',    // 연보라
    trend: '#f87171',     // 빨강
    problem: '#fb923c',   // 주황
};
