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

          {/* Before & After 비교 카드 */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Before */}
            <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-slate-200 relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-slate-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                Before
              </div>
              <div className="mt-8">
                <div className="mb-8">
                  <div className="text-slate-500 text-sm font-medium mb-2">월 보험료</div>
                  <div className="text-4xl md:text-5xl font-black text-slate-700">34만원</div>
                </div>
                <div>
                  <div className="text-slate-500 text-sm font-medium mb-2">보장 항목</div>
                  <div className="text-4xl md:text-5xl font-black text-slate-700">8개</div>
                </div>
              </div>
            </div>

            {/* After */}
            <div className="bg-gradient-to-br from-primary to-primary/80 p-8 rounded-3xl shadow-2xl border-2 border-primary relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-accent text-white px-4 py-1 rounded-full text-sm font-bold">
                After
              </div>
              <div className="mt-8">
                <div className="mb-8">
                  <div className="text-white/80 text-sm font-medium mb-2">월 보험료</div>
                  <div className="text-4xl md:text-5xl font-black text-white flex items-center gap-3">
                    20만원
                    <span className="text-xl bg-secondary text-white px-3 py-1 rounded-full">-14만원</span>
                  </div>
                </div>
                <div>
                  <div className="text-white/80 text-sm font-medium mb-2">보장 항목</div>
                  <div className="text-4xl md:text-5xl font-black text-white flex items-center gap-3">
                    16개
                    <span className="text-xl bg-accent text-white px-3 py-1 rounded-full">2배 ↑</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 핵심 메시지 */}
          <div className="text-center">
            <div className="inline-flex items-center gap-4 bg-white px-8 py-6 rounded-2xl shadow-lg border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-secondary">월 14만원</span>
                <span className="text-lg text-slate-600 font-medium">절감</span>
              </div>
              <div className="w-px h-12 bg-slate-300"></div>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-accent">보장 항목</span>
                <span className="text-lg text-slate-600 font-medium">2배 확대</span>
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
