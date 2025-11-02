import { useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";
import HeroSection from "@/components/hero-section";
import profileImage1 from "@assets/generated_images/Korean_woman_40s_professional_a30fc4f3.png";
import profileImage2 from "@assets/generated_images/Korean_woman_30s_professional_38ccc5c6.png";
import profileImage3 from "@assets/generated_images/Korean_man_40s_professional_3cc69468.png";

export default function Home() {
  const [, navigate] = useLocation();
  const [isVisible, setIsVisible] = useState(false);
  const [countPremiumBefore, setCountPremiumBefore] = useState(0);
  const [countPremiumAfter, setCountPremiumAfter] = useState(0);
  const [countCoverageBefore, setCountCoverageBefore] = useState(0);
  const [countCoverageAfter, setCountCoverageAfter] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  const startSurvey = () => {
    navigate('/insure');
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    // 보험료 Before 카운트업
    const premiumBeforeInterval = setInterval(() => {
      setCountPremiumBefore(prev => {
        if (prev >= 34) {
          clearInterval(premiumBeforeInterval);
          return 34;
        }
        return prev + 2;
      });
    }, 30);

    // 보험료 After 카운트업
    const premiumAfterInterval = setInterval(() => {
      setCountPremiumAfter(prev => {
        if (prev >= 20) {
          clearInterval(premiumAfterInterval);
          return 20;
        }
        return prev + 1;
      });
    }, 30);

    // 보장 Before 카운트업
    const coverageBeforeInterval = setInterval(() => {
      setCountCoverageBefore(prev => {
        if (prev >= 8) {
          clearInterval(coverageBeforeInterval);
          return 8;
        }
        return prev + 1;
      });
    }, 50);

    // 보장 After 카운트업
    const coverageAfterInterval = setInterval(() => {
      setCountCoverageAfter(prev => {
        if (prev >= 16) {
          clearInterval(coverageAfterInterval);
          return 16;
        }
        return prev + 1;
      });
    }, 40);

    return () => {
      clearInterval(premiumBeforeInterval);
      clearInterval(premiumAfterInterval);
      clearInterval(coverageBeforeInterval);
      clearInterval(coverageAfterInterval);
    };
  }, [isVisible]);

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header style={{
        background: 'var(--white)',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        position: 'fixed',
        width: '100%',
        top: 0,
        zIndex: 1000
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 2rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '1.5rem',
            fontWeight: '800',
            color: 'var(--primary-blue)'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'var(--primary-blue)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              💡
            </div>
            <span>보멘토</span>
          </div>
          <nav>
            <span style={{
              color: 'var(--gray-medium)',
              fontSize: '0.9rem'
            }}>보험료 절감 & 보장 최적화</span>
          </nav>
        </div>
      </header>

      <HeroSection onStartSurvey={startSurvey} />

      {/* Before & After 비교 섹션 */}
      <section ref={sectionRef} className="py-16 px-4 bg-slate-50" data-testid="section-before-after">
        <div className="max-w-5xl mx-auto">
          {/* 타이틀 */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-6">
              보험을 다시 점검한 후<br className="md:hidden" /> 이런 변화가 있었어요!
            </h2>
            <div className={`inline-block transition-all duration-1000 ${
              isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}>
              <div className="bg-gradient-to-r from-primary via-accent to-secondary text-white px-6 md:px-10 py-5 md:py-6 rounded-2xl shadow-2xl border-4 border-white relative overflow-hidden">
                <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
                <p 
                  className="text-2xl md:text-3xl lg:text-4xl font-black relative z-10 leading-tight"
                  style={{
                    WebkitTextStroke: '5px black',
                    paintOrder: 'stroke fill'
                  }}
                >
                  보장은 늘리고,<br className="md:hidden" /> 보험료는 낮춰드렸습니다
                </p>
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-white/20 rounded-full blur-xl"></div>
                <div className="absolute -bottom-2 -left-2 w-20 h-20 bg-white/20 rounded-full blur-xl"></div>
              </div>
            </div>
          </div>

          {/* 보험료 비교 */}
          <div className={`bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 mb-8 transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 text-center">
              💰 월 보험료 변화
            </h3>
            <div className="flex items-center justify-between gap-4 md:gap-8 mb-4">
              {/* Before */}
              <div className="flex-1 text-center">
                <div className="text-sm text-slate-500 font-medium mb-2">Before</div>
                <div className="text-3xl md:text-5xl font-black text-slate-700 mb-4 transition-all duration-500">
                  {countPremiumBefore}만원
                </div>
                <div className="h-16 md:h-24 bg-slate-300 rounded-lg relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-slate-500 transition-all duration-1000 ease-out"
                    style={{ height: isVisible ? '100%' : '0%' }}
                  ></div>
                </div>
              </div>

              {/* 화살표 */}
              <div className={`flex flex-col items-center gap-2 transition-all duration-700 delay-500 ${
                isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
              }`}>
                <div className="text-4xl md:text-5xl animate-pulse">→</div>
                <div className="bg-secondary text-white px-4 py-2 rounded-full font-black text-sm md:text-base whitespace-nowrap animate-bounce">
                  -14만원
                </div>
              </div>

              {/* After */}
              <div className="flex-1 text-center">
                <div className="text-sm text-primary font-medium mb-2">After</div>
                <div className="text-3xl md:text-5xl font-black text-primary mb-4 transition-all duration-500">
                  {countPremiumAfter}만원
                </div>
                <div className="h-16 md:h-24 bg-blue-100 rounded-lg relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-primary transition-all duration-1000 ease-out delay-300"
                    style={{ height: isVisible ? '59%' : '0%' }}
                  ></div>
                </div>
              </div>
            </div>
            <div className={`text-center text-sm text-slate-500 font-medium mt-4 transition-all duration-700 delay-700 ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}>
              ↓ 약 41% 절감
            </div>
          </div>

          {/* 보장 항목 비교 */}
          <div className={`bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 mb-12 transition-all duration-1000 delay-200 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 text-center">
              🛡️ 보장 항목 변화
            </h3>
            <div className="flex items-center justify-between gap-4 md:gap-8 mb-4">
              {/* Before */}
              <div className="flex-1 text-center">
                <div className="text-sm text-slate-500 font-medium mb-2">Before</div>
                <div className="text-3xl md:text-5xl font-black text-slate-700 mb-4 transition-all duration-500">
                  {countCoverageBefore}개
                </div>
                <div className="h-16 md:h-24 bg-slate-300 rounded-lg relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-slate-500 transition-all duration-1000 ease-out delay-200"
                    style={{ height: isVisible ? '100%' : '0%' }}
                  ></div>
                </div>
              </div>

              {/* 화살표 */}
              <div className={`flex flex-col items-center gap-2 transition-all duration-700 delay-700 ${
                isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
              }`}>
                <div className="text-4xl md:text-5xl animate-pulse">→</div>
                <div className="bg-accent text-white px-4 py-2 rounded-full font-black text-sm md:text-base whitespace-nowrap animate-bounce">
                  +8개
                </div>
              </div>

              {/* After */}
              <div className="flex-1 text-center">
                <div className="text-sm text-accent font-medium mb-2">After</div>
                <div className="text-3xl md:text-5xl font-black text-accent mb-4 transition-all duration-500">
                  {countCoverageAfter}개
                </div>
                <div className="h-16 md:h-24 bg-green-100 rounded-lg relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-accent transition-all duration-1000 ease-out delay-500"
                    style={{ height: isVisible ? '100%' : '0%' }}
                  ></div>
                </div>
              </div>
            </div>
            <div className={`text-center text-sm text-slate-500 font-medium mt-4 transition-all duration-700 delay-900 ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}>
              ↑ 2배 증가
            </div>
          </div>
        </div>
      </section>

      {/* 고객 후기 섹션 */}
      <section className="py-16 px-4 bg-white" data-testid="section-reviews">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-4">
              💬 고객 후기
            </h2>
            <p className="text-lg md:text-xl text-slate-600 font-medium">
              이미 많은 분들이 보멘토와 함께 보험료를 절감했어요
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* 후기 1 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-amber-400">
                  {'★★★★★'.split('').map((star, i) => (
                    <span key={i} className="text-xl">{star}</span>
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-700">5.0</span>
              </div>
              <p className="text-slate-700 mb-4 leading-relaxed">
                "10년 넘게 가입한 보험인데 중복 특약이 이렇게 많은 줄 몰랐어요. 월 12만원이나 절감됐습니다!"
              </p>
              <div className="flex items-center gap-2">
                <img 
                  src={profileImage1} 
                  alt="김*영 님" 
                  className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                />
                <div>
                  <div className="font-bold text-slate-800">김*영 님</div>
                  <div className="text-xs text-slate-500">서울 강남구, 42세</div>
                </div>
              </div>
            </div>

            {/* 후기 2 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-amber-400">
                  {'★★★★★'.split('').map((star, i) => (
                    <span key={i} className="text-xl">{star}</span>
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-700">5.0</span>
              </div>
              <p className="text-slate-700 mb-4 leading-relaxed">
                "보장은 더 좋아지고 보험료는 줄었어요. 전문가 상담도 친절하고 정확해서 만족합니다."
              </p>
              <div className="flex items-center gap-2">
                <img 
                  src={profileImage2} 
                  alt="이*수 님" 
                  className="w-12 h-12 rounded-full object-cover border-2 border-accent/20"
                />
                <div>
                  <div className="font-bold text-slate-800">이*수 님</div>
                  <div className="text-xs text-slate-500">경기 수원시, 38세</div>
                </div>
              </div>
            </div>

            {/* 후기 3 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-amber-400">
                  {'★★★★★'.split('').map((star, i) => (
                    <span key={i} className="text-xl">{star}</span>
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-700">5.0</span>
              </div>
              <p className="text-slate-700 mb-4 leading-relaxed">
                "3분이면 끝나는 간단한 진단으로 연 180만원을 절약할 수 있었습니다. 강력 추천!"
              </p>
              <div className="flex items-center gap-2">
                <img 
                  src={profileImage3} 
                  alt="박*민 님" 
                  className="w-12 h-12 rounded-full object-cover border-2 border-secondary/20"
                />
                <div>
                  <div className="font-bold text-slate-800">박*민 님</div>
                  <div className="text-xs text-slate-500">부산 해운대구, 45세</div>
                </div>
              </div>
            </div>
          </div>

          {/* 통계 요약 */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-amber-50 px-6 py-3 rounded-full border border-amber-200">
              <span className="text-2xl">⭐</span>
              <span className="text-lg font-bold text-slate-800">평균 평점 4.9/5.0</span>
              <span className="text-slate-600">|</span>
              <span className="text-lg font-bold text-slate-800">1,000+ 만족 고객</span>
            </div>
          </div>
        </div>
      </section>

      {/* 하단 고정 CTA 버튼 */}
      <div 
        className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-2xl safe-area-inset"
        data-testid="fixed-cta-bar"
      >
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={startSurvey}
            data-testid="button-fixed-cta"
            className="w-full bg-primary text-white px-8 py-4 text-lg md:text-xl font-black rounded-full shadow-xl hover:bg-primary/90 hover:scale-[1.02] active:scale-95 transition-all duration-300"
          >
            <span className="flex items-center justify-center gap-2">
              <span>무료 보장분석 시작하기</span>
              <span className="text-2xl">→</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
