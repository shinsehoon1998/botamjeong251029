interface HeroSectionProps {
  onStartSurvey: () => void;
}

export default function HeroSection({ onStartSurvey }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden hero-bg" style={{
      marginTop: '80px',
      padding: '4rem 2rem',
      textAlign: 'center',
      background: 'linear-gradient(135deg, var(--beige-bg) 0%, rgba(255, 255, 255, 0.9) 100%)'
    }}>
      {/* 원본 히어로 배지 */}
      <div 
        className="bounce"
        style={{
          display: 'inline-block',
          background: 'var(--accent-yellow)',
          color: 'var(--dark-text)',
          padding: '0.5rem 1.5rem',
          borderRadius: '30px',
          fontWeight: '600',
          marginBottom: '1rem'
        }}
        data-testid="hero-badge"
      >
        🔍 숨은 보험금 찾기
      </div>
      
      {/* 개선된 타이틀 */}
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-800 mb-8 leading-tight md:leading-tight lg:leading-tight max-w-4xl mx-auto">
        <span className="block mb-2">내가 놓치고 있는</span>
        <span className="block mb-2">보장은 없는지</span>
        <span className="block">
          <span className="hero-highlight bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent font-black">
            보탐정
          </span>
          <span>이 찾아드립니다</span>
        </span>
      </h1>
      
      {/* 개선된 서브타이틀 */}
      <p className="text-lg md:text-xl lg:text-2xl text-slate-600 font-medium mb-10 max-w-2xl mx-auto leading-relaxed">
        AI 보험 탐정이 당신의 보험료를<br className="hidden sm:block" />
        정확하게 분석해드려요
      </p>
      
      {/* 개선된 버튼 */}
      <button 
        onClick={onStartSurvey}
        data-testid="button-start-survey"
        className="start-button bg-gradient-to-r from-primary to-primary/90 text-white px-8 py-4 md:px-12 md:py-5 text-lg md:text-xl font-black rounded-full shadow-2xl hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 mb-16"
      >
        무료 보험 탐정 시작하기
      </button>
      
      {/* 개선된 카운터 섹션 */}
      <div className="w-full max-w-4xl mx-auto">
        <div className="grid grid-cols-3 gap-4 md:gap-8">
          <div className="text-center p-4 md:p-6 bg-white/80 rounded-2xl shadow-lg backdrop-blur-sm border border-slate-200/50">
            <div className="text-2xl md:text-4xl font-black text-primary mb-2" data-testid="text-stat-time">3분</div>
            <div className="text-sm md:text-base text-slate-600 font-medium">간단한 진단</div>
          </div>
          <div className="text-center p-4 md:p-6 bg-white/80 rounded-2xl shadow-lg backdrop-blur-sm border border-slate-200/50">
            <div className="text-2xl md:text-4xl font-black text-primary mb-2" data-testid="text-stat-data">10만+</div>
            <div className="text-sm md:text-base text-slate-600 font-medium">분석 데이터</div>
          </div>
          <div className="text-center p-4 md:p-6 bg-white/80 rounded-2xl shadow-lg backdrop-blur-sm border border-slate-200/50">
            <div className="text-2xl md:text-4xl font-black text-primary mb-2" data-testid="text-stat-satisfaction">98%</div>
            <div className="text-sm md:text-base text-slate-600 font-medium">만족도</div>
          </div>
        </div>
      </div>
    </section>
  );
}
