import { useLocation } from "wouter";
import HeroSection from "@/components/hero-section";

export default function Home() {
  const [, navigate] = useLocation();

  const startSurvey = () => {
    navigate('/insure');
  };

  return (
    <div className="min-h-screen">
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
      <section className="py-16 px-4 bg-slate-50" data-testid="section-before-after">
        <div className="max-w-5xl mx-auto">
          {/* 타이틀 */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-4">
              보험을 다시 점검한 후<br className="md:hidden" /> 이런 변화가 있었어요!
            </h2>
            <p className="text-lg md:text-xl text-slate-600 font-medium">
              보장은 늘리고, 보험료는 낮춰드렸습니다.
            </p>
          </div>

          {/* 보험료 비교 */}
          <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 mb-8">
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 text-center">
              💰 월 보험료 변화
            </h3>
            <div className="flex items-center justify-between gap-4 md:gap-8 mb-4">
              {/* Before */}
              <div className="flex-1 text-center">
                <div className="text-sm text-slate-500 font-medium mb-2">Before</div>
                <div className="text-3xl md:text-5xl font-black text-slate-700 mb-4">34만원</div>
                <div className="h-16 md:h-24 bg-slate-300 rounded-lg relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 right-0 bg-slate-500 h-full"></div>
                </div>
              </div>

              {/* 화살표 */}
              <div className="flex flex-col items-center gap-2">
                <div className="text-4xl md:text-5xl">→</div>
                <div className="bg-secondary text-white px-4 py-2 rounded-full font-black text-sm md:text-base whitespace-nowrap">
                  -14만원
                </div>
              </div>

              {/* After */}
              <div className="flex-1 text-center">
                <div className="text-sm text-primary font-medium mb-2">After</div>
                <div className="text-3xl md:text-5xl font-black text-primary mb-4">20만원</div>
                <div className="h-16 md:h-24 bg-blue-100 rounded-lg relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 right-0 bg-primary h-[59%]"></div>
                </div>
              </div>
            </div>
            <div className="text-center text-sm text-slate-500 font-medium mt-4">
              ↓ 약 41% 절감
            </div>
          </div>

          {/* 보장 항목 비교 */}
          <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 mb-12">
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 text-center">
              🛡️ 보장 항목 변화
            </h3>
            <div className="flex items-center justify-between gap-4 md:gap-8 mb-4">
              {/* Before */}
              <div className="flex-1 text-center">
                <div className="text-sm text-slate-500 font-medium mb-2">Before</div>
                <div className="text-3xl md:text-5xl font-black text-slate-700 mb-4">8개</div>
                <div className="h-16 md:h-24 bg-slate-300 rounded-lg relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 right-0 bg-slate-500 h-full"></div>
                </div>
              </div>

              {/* 화살표 */}
              <div className="flex flex-col items-center gap-2">
                <div className="text-4xl md:text-5xl">→</div>
                <div className="bg-accent text-white px-4 py-2 rounded-full font-black text-sm md:text-base whitespace-nowrap">
                  +8개
                </div>
              </div>

              {/* After */}
              <div className="flex-1 text-center">
                <div className="text-sm text-accent font-medium mb-2">After</div>
                <div className="text-3xl md:text-5xl font-black text-accent mb-4">16개</div>
                <div className="h-16 md:h-24 bg-green-100 rounded-lg relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 right-0 bg-accent h-full"></div>
                </div>
              </div>
            </div>
            <div className="text-center text-sm text-slate-500 font-medium mt-4">
              ↑ 2배 증가
            </div>
          </div>

          {/* 핵심 메시지 */}
          <div className="text-center">
            <div className="inline-flex flex-col md:flex-row items-center gap-4 bg-gradient-to-r from-primary/10 to-accent/10 px-8 py-6 rounded-2xl shadow-lg border-2 border-primary/20">
              <div className="flex items-center gap-2">
                <span className="text-3xl md:text-4xl font-black text-secondary">월 14만원</span>
                <span className="text-lg text-slate-700 font-bold">절감</span>
              </div>
              <div className="hidden md:block w-px h-12 bg-slate-300"></div>
              <div className="flex items-center gap-2">
                <span className="text-3xl md:text-4xl font-black text-accent">보장 2배</span>
                <span className="text-lg text-slate-700 font-bold">확대</span>
              </div>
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
