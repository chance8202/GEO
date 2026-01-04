import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  Search,
  BarChart3,
  FileText,
  Users,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Zap,
  Shield,
  Globe,
  Play,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeaturesTabs } from '@/components/landing/FeaturesTabs';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient-primary">
              GEO Insight
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              기능
            </Link>
            <Link href="#benefits" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              대행사 혜택
            </Link>
            <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              요금제
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost">로그인</Button>
            </Link>
            <Link href="/dashboard">
              <Button className="gradient-primary">무료 체험</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-6 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">국내 최초 GEO 분석 플랫폼</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              <span className="text-gradient-primary">"대표님, 왜 챗GPT는</span>
              <br />
              <span className="text-foreground">우리 가게를 추천 안 해주죠?"</span>
            </h1>

            {/* Subheadline */}
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              광고주의 이 질문에, 아직도 'SEO'라고만 답하십니까?
              <br />
              검색의 시대가 가고 <strong className="text-foreground">'답변의 시대'</strong>가 왔습니다.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/dashboard">
                <Button size="lg" className="gradient-primary gap-2 text-lg h-14 px-8 glow-primary">
                  첫 분석 리포트 무료로 만들기
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline" className="gap-2 text-lg h-14 px-8">
                  기능 살펴보기
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center justify-center gap-8 pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>카드 등록 불필요</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>5분 만에 첫 리포트</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>100+ 대행사 이용 중</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold">
              기존 SEO의 한계, <span className="text-primary">새로운 시장의 기회</span>
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: TrendingUp,
                  title: 'AI 검색 급증',
                  desc: '사람들은 이제 검색창 대신 챗GPT, 퍼플렉시티에게 물어봅니다.',
                },
                {
                  icon: Search,
                  title: '깜깜이 마케팅',
                  desc: '우리 브랜드가 AI 답변에서 몇 번 언급되는지 알 길이 없었습니다.',
                },
                {
                  icon: FileText,
                  title: '리포트의 부재',
                  desc: '광고주에게 보여줄 데이터가 없으니 신규 계약도 어려워집니다.',
                },
              ].map((item, i) => (
                <div key={i} className="glass-card p-6 rounded-xl text-left">
                  <item.icon className="h-8 w-8 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">핵심 기능</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              "대행사를 위한 GEO 분석 <span className="text-gradient-primary">올인원 툴</span>"
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              복잡한 기술 대신 대행사가 얻을 '무기'를 제공합니다.
            </p>
          </div>

          {/* Tabbed Features */}
          <FeaturesTabs />
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-24 bg-gradient-to-b from-muted/30 via-muted/50 to-muted/30 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-0 w-[800px] h-[800px] bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute top-1/2 right-0 w-[800px] h-[800px] bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2" />
        </div>

        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 mb-6">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-medium text-amber-400">수익 창출</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              대행사를 위한 <span className="text-gradient-primary">수익 모델</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              이 툴을 쓰면 어떻게 돈을 벌 수 있는지 구체적으로 알려드립니다.
            </p>
          </div>

          {/* Benefit Cards with Images */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Benefit 1 - Proposal Success */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
              <div className="relative glass-card rounded-3xl overflow-hidden h-full">
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src="/images/benefit_proposal.png"
                    alt="신규 제안 프레젠테이션"
                    width={800}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/90 text-white rounded-full text-sm font-medium">
                      <TrendingUp className="h-4 w-4" />
                      성공률 UP
                    </div>
                  </div>
                </div>
                <div className="p-8 space-y-4">
                  <h3 className="text-2xl font-bold">신규 제안 성공률 UP</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    "경쟁사는 AI 노출 점수가 <strong className="text-foreground">80점</strong>인데, 사장님은 <strong className="text-red-400">20점</strong>입니다."
                  </p>
                  <p className="text-muted-foreground">
                    압도적 데이터로 계약을 따내세요. 감이 아닌 숫자로 설득하는 영업.
                  </p>
                  <div className="flex items-center gap-4 pt-4">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                      <span>경쟁사 비교 리포트</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                      <span>즉시 제안서 변환</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefit 2 - Pricing Power */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
              <div className="relative glass-card rounded-3xl overflow-hidden h-full">
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src="/images/benefit_pricing.png"
                    alt="수익 상승 그래프"
                    width={800}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/90 text-white rounded-full text-sm font-medium">
                      <BarChart3 className="h-4 w-4" />
                      단가 상승
                    </div>
                  </div>
                </div>
                <div className="p-8 space-y-4">
                  <h3 className="text-2xl font-bold">관리 단가 상승</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    일반 SEO 대행비에 <strong className="text-foreground">'GEO 최적화 관리비'</strong>를 추가하여 객단가를 높이세요.
                  </p>
                  <p className="text-muted-foreground">
                    AI 시대의 새로운 마케팅 서비스로 포지셔닝하세요.
                  </p>
                  <div className="flex items-center gap-4 pt-4">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                      <span>+30~50만원 추가 과금</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                      <span>차별화된 서비스</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Benefit - Report Automation */}
          <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-primary/10 pointer-events-none" />
            <div className="relative flex flex-col lg:flex-row items-center gap-8">
              <div className="flex-1 space-y-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-3xl font-bold">리포트 자동화</h3>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  매달 수기로 작성하던 보고서, 이제 <strong className="text-foreground">AI가 1분 만에</strong> 완성합니다.
                  인건비를 절감하고, 더 많은 클라이언트를 관리하세요.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-xl text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    <span>월간 리포트 자동 생성</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-xl text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    <span>이메일 자동 발송</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-xl text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    <span>90% 시간 절약</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center lg:w-1/3">
                <div className="text-center">
                  <div className="text-7xl font-black text-gradient-primary">90%</div>
                  <p className="text-lg text-muted-foreground mt-2">리포트 작성 시간 절감</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              심플한 요금제
            </h2>
            <p className="text-muted-foreground">
              필요에 맞게 선택하세요. 언제든 업그레이드 가능합니다.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Free',
                price: '₩0',
                desc: '시작하기 좋은 무료 플랜',
                features: ['월 10회 분석', '기본 리포트', '이메일 지원'],
              },
              {
                name: 'Pro',
                price: '₩99,000',
                desc: '성장하는 대행사를 위한',
                features: [
                  '월 100회 분석',
                  '고급 리포트',
                  'PDF 내보내기',
                  '우선 지원',
                ],
                popular: true,
              },
              {
                name: 'Agency',
                price: '₩299,000',
                desc: '대규모 대행사를 위한',
                features: [
                  '무제한 분석',
                  '화이트 레이블',
                  'API 접근',
                  '전담 매니저',
                ],
              },
            ].map((plan, i) => (
              <div
                key={i}
                className={`glass-card p-8 rounded-2xl relative ${plan.popular ? 'ring-2 ring-primary' : ''
                  }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="gradient-primary text-white text-sm font-medium px-4 py-1 rounded-full">
                      가장 인기
                    </span>
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                  <p className="text-4xl font-bold">{plan.price}</p>
                  <p className="text-sm text-muted-foreground">/월</p>
                  <p className="text-sm text-muted-foreground mt-2">{plan.desc}</p>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard" className="block">
                  <Button
                    className={`w-full ${plan.popular ? 'gradient-primary' : ''}`}
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    시작하기
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="glass-card rounded-3xl p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-500/20 pointer-events-none" />
            <div className="relative space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                SEO 전문가가 될 것인가,
                <br />
                <span className="text-gradient-primary">AI 마케팅 선구자가 될 것인가?</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                남들이 네이버 블로그 순위에 매달릴 때, 당신은 AI 검색 점유율을 관리하십시오.
                <br />
                GEO Insight는 대행사의 성장을 위한 가장 강력한 파트너가 될 것입니다.
              </p>
              <Link href="/dashboard">
                <Button size="lg" className="gradient-primary gap-2 text-lg h-14 px-8 glow-primary">
                  무료 체험 시작하기
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-bold">GEO Insight</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="#" className="hover:text-foreground transition-colors">
                이용약관
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                개인정보처리방침
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                문의하기
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 GEO Insight. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
