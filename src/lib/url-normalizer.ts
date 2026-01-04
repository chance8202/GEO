/**
 * URL Normalizer - URL 정규화 및 도메인 추출
 * 
 * LLM 검색 결과의 URL을 정규화하고 도메인 매칭을 위한 유틸리티
 * - UTM/트래킹 파라미터 제거
 * - 모바일 서브도메인 정규화
 * - eTLD+1 도메인 추출
 */

// 일반적인 eTLD (확장 최상위 도메인) 목록
const ETLD_LIST = [
    'co.kr', 'or.kr', 'ne.kr', 'go.kr', 'ac.kr', 're.kr', 'pe.kr',
    'com.au', 'co.uk', 'co.jp', 'co.nz',
    'com', 'net', 'org', 'io', 'ai', 'kr', 'jp', 'cn', 'uk', 'de', 'fr',
];

/**
 * URL에서 트래킹 파라미터 제거
 */
export function removeTrackingParams(url: string): string {
    try {
        const parsed = new URL(url);

        // 제거할 파라미터 목록
        const trackingParams = [
            // UTM 파라미터
            'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
            // 광고 트래킹
            'fbclid', 'gclid', 'msclkid', 'dclid', 'twclid', 'li_fat_id',
            // 기타 트래킹
            'ref', '_ga', '_gl', 'mc_cid', 'mc_eid', 'zanpid', 'irclickid',
            // 소셜 트래킹
            'igshid', 'share_app_id', 's', 'vvsrc',
        ];

        trackingParams.forEach(param => {
            parsed.searchParams.delete(param);
        });

        // hash fragment 제거 (트래킹용인 경우가 많음)
        if (parsed.hash && parsed.hash.includes('=')) {
            parsed.hash = '';
        }

        return parsed.toString().replace(/\/$/, ''); // 끝의 슬래시 제거
    } catch {
        return url;
    }
}

/**
 * URL 정규화 (전체 과정)
 */
export function normalizeUrl(url: string): string {
    if (!url) return '';

    try {
        // 프로토콜 추가
        let normalizedUrl = url;
        if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
            normalizedUrl = `https://${normalizedUrl}`;
        }

        const parsed = new URL(normalizedUrl);

        // 소문자로 변환
        parsed.hostname = parsed.hostname.toLowerCase();

        // 트래킹 파라미터 제거
        const cleanUrl = removeTrackingParams(parsed.toString());

        return cleanUrl;
    } catch {
        return url;
    }
}

/**
 * 도메인 추출 (eTLD+1)
 */
export function extractDomain(url: string): string {
    if (!url) return '';

    try {
        let urlToParse = url;
        if (!urlToParse.startsWith('http://') && !urlToParse.startsWith('https://')) {
            urlToParse = `https://${urlToParse}`;
        }

        const parsed = new URL(urlToParse);
        let hostname = parsed.hostname.toLowerCase();

        // www. 제거
        if (hostname.startsWith('www.')) {
            hostname = hostname.slice(4);
        }

        // m. 모바일 서브도메인 제거
        if (hostname.startsWith('m.')) {
            hostname = hostname.slice(2);
        }

        // mobile. 서브도메인 제거
        if (hostname.startsWith('mobile.')) {
            hostname = hostname.slice(7);
        }

        return hostname;
    } catch {
        return url;
    }
}

/**
 * eTLD+1 추출 (Public Suffix를 고려한 도메인)
 */
export function extractETLDPlusOne(url: string): string {
    const domain = extractDomain(url);
    if (!domain) return '';

    const parts = domain.split('.');
    if (parts.length <= 2) return domain;

    // eTLD 확인
    for (const etld of ETLD_LIST) {
        const etldParts = etld.split('.');
        if (domain.endsWith(`.${etld}`) || domain === etld) {
            // eTLD+1 반환
            const domainParts = domain.split('.');
            const etldLength = etldParts.length;
            if (domainParts.length > etldLength) {
                return domainParts.slice(-(etldLength + 1)).join('.');
            }
            return domain;
        }
    }

    // 기본적으로 마지막 2개 파트 반환
    return parts.slice(-2).join('.');
}

/**
 * 두 도메인이 같은지 비교 (서브도메인 무시)
 */
export function isSameDomain(domain1: string, domain2: string): boolean {
    const d1 = extractETLDPlusOne(domain1);
    const d2 = extractETLDPlusOne(domain2);

    if (!d1 || !d2) return false;

    return d1 === d2 || d1.endsWith(`.${d2}`) || d2.endsWith(`.${d1}`);
}

/**
 * URL에서 플랫폼 타입 추출
 */
export type PlatformType =
    | 'naver'        // 네이버 (블로그, 지도, 플레이스)
    | 'kakao'        // 카카오 (지도, T맵)
    | 'google'       // 구글 (지도, 검색)
    | 'youtube'      // 유튜브
    | 'instagram'    // 인스타그램
    | 'diningcode'   // 다이닝코드
    | 'mangoplate'   // 망고플레이트
    | 'siksinhot'    // 식신
    | 'catchtable'   // 캐치테이블
    | 'tableing'     // 테이블링
    | 'tripadviser'  // 트립어드바이저
    | 'yelp'         // 옐프
    | 'official'     // 공식 웹사이트
    | 'other';       // 기타

const PLATFORM_DOMAINS: Record<string, PlatformType> = {
    'blog.naver.com': 'naver',
    'naver.com': 'naver',
    'map.naver.com': 'naver',
    'm.place.naver.com': 'naver',
    'place.naver.com': 'naver',
    'map.kakao.com': 'kakao',
    'place.map.kakao.com': 'kakao',
    'google.com': 'google',
    'maps.google.com': 'google',
    'youtube.com': 'youtube',
    'youtu.be': 'youtube',
    'instagram.com': 'instagram',
    'diningcode.com': 'diningcode',
    'mangoplate.com': 'mangoplate',
    'siksinhot.com': 'siksinhot',
    'catchtable.co.kr': 'catchtable',
    'tabling.co.kr': 'tableing',
    'tripadvisor.co.kr': 'tripadviser',
    'tripadvisor.com': 'tripadviser',
    'yelp.com': 'yelp',
};

export function detectPlatform(url: string): PlatformType {
    const domain = extractDomain(url);

    for (const [platformDomain, platformType] of Object.entries(PLATFORM_DOMAINS)) {
        if (domain === platformDomain || domain.endsWith(`.${platformDomain}`)) {
            return platformType;
        }
    }

    return 'other';
}

/**
 * URL 유효성 검사
 */
export function isValidUrl(url: string): boolean {
    try {
        new URL(url.startsWith('http') ? url : `https://${url}`);
        return true;
    } catch {
        return false;
    }
}

/**
 * 도메인 통계 집계
 */
export interface DomainStats {
    domain: string;
    count: number;
    ranks: number[];
    avgRank: number;
    platforms: PlatformType[];
}

export function aggregateDomainStats(
    results: { url: string; rank: number }[]
): DomainStats[] {
    const domainMap = new Map<string, { count: number; ranks: number[]; platforms: Set<PlatformType> }>();

    for (const result of results) {
        const domain = extractETLDPlusOne(result.url);
        if (!domain) continue;

        const existing = domainMap.get(domain) || {
            count: 0,
            ranks: [],
            platforms: new Set<PlatformType>(),
        };

        existing.count++;
        existing.ranks.push(result.rank);
        existing.platforms.add(detectPlatform(result.url));

        domainMap.set(domain, existing);
    }

    return Array.from(domainMap.entries())
        .map(([domain, stats]) => ({
            domain,
            count: stats.count,
            ranks: stats.ranks,
            avgRank: stats.ranks.reduce((a, b) => a + b, 0) / stats.ranks.length,
            platforms: Array.from(stats.platforms),
        }))
        .sort((a, b) => b.count - a.count || a.avgRank - b.avgRank);
}
