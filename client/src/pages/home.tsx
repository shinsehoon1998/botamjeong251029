import { useLocation } from "wouter";
import HeroSection from "@/components/hero-section";
import beforeAfterImage from "@assets/image_1761831405451.png";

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
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-4">
              보험점검 <span className="text-primary">Before & After</span>
            </h2>
            <p className="text-lg md:text-xl text-slate-600 font-medium">
              불필요한 특약은 줄이고<br className="md:hidden" /> 꼭 필요한 보장은 강화했어요
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
            <img 
              src={beforeAfterImage} 
              alt="보험점검 Before & After 비교"
              className="w-full h-auto"
              data-testid="img-before-after"
            />
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-8">
            <div className="bg-red-50 p-8 rounded-2xl border-2 border-red-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-2xl">❌</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Before</h3>
              </div>
              <ul className="space-y-3 text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span className="font-medium">중복된 특약으로 보험료만 과다 지출</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span className="font-medium">10년 전 가입한 구형 보장 내용</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span className="font-medium">실제로 필요한 보장은 부족</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-50 p-8 rounded-2xl border-2 border-green-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                  <span className="text-2xl">✅</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800">After</h3>
              </div>
              <ul className="space-y-3 text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-accent mt-1">•</span>
                  <span className="font-medium">불필요한 특약 정리로 <span className="text-accent font-bold">월 13만원 절감</span></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent mt-1">•</span>
                  <span className="font-medium">최신 트렌드에 맞는 보장 내용으로 업그레이드</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent mt-1">•</span>
                  <span className="font-medium">꼭 필요한 보장만 남겨 효율적으로 관리</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-center mt-12">
            <button 
              onClick={startSurvey}
              data-testid="button-cta-before-after"
              className="bg-secondary text-white px-12 py-5 text-xl font-black rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
            >
              나도 보험료 절감하기 →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
