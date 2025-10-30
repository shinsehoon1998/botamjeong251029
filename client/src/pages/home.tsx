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
