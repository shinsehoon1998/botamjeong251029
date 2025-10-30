interface HeroSectionProps {
  onStartSurvey: () => void;
}

export default function HeroSection({ onStartSurvey }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden" style={{
      marginTop: '80px',
      padding: '4rem 2rem',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #F0F7FF 0%, #FFFFFF 100%)'
    }}>
      {/* 1단계: 문제 인식 */}
      <div className="max-w-5xl mx-auto mb-12">
        <h2 className="text-xl md:text-2xl text-secondary font-bold mb-4" data-testid="hero-problem">
          혹시 보험료 너무 많이 내고 계신 거 아닐까요?
        </h2>
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 mb-8">
          <span className="bg-red-50 text-secondary px-4 py-2 rounded-full text-sm md:text-base font-medium border border-secondary/20">
            10년 전 보험, 지금도 적합할까요?
          </span>
          <span className="bg-red-50 text-secondary px-4 py-2 rounded-full text-sm md:text-base font-medium border border-secondary/20">
            중복 특약 때문에 손해보고 계실 수 있어요
          </span>
        </div>
      </div>

      {/* 2단계: 해결책 제시 */}
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-800 mb-6 leading-tight md:leading-tight lg:leading-tight max-w-4xl mx-auto">
        <span className="block mb-3 text-primary">보멘토가 정밀 분석해드릴게요</span>
        <span className="block text-2xl md:text-3xl lg:text-4xl font-bold text-slate-700">
          불필요한 건 덜어내고, 부족한 건 채워넣죠
        </span>
      </h1>
      
      <p className="text-lg md:text-xl text-accent font-semibold mb-10 max-w-2xl mx-auto" data-testid="hero-process">
        3단계면 최적화 완료됩니다 ✨
      </p>
      
      {/* CTA 버튼 */}
      <button 
        onClick={onStartSurvey}
        data-testid="button-start-survey"
        className="start-button bg-primary text-white px-10 py-5 md:px-14 md:py-6 text-xl md:text-2xl font-black rounded-full shadow-2xl hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 mb-12"
      >
        지금 바로 무료 분석 시작 →
      </button>
      
      {/* 3단계: 결과 증명 */}
      <div className="w-full max-w-5xl mx-auto mt-16">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-slate-200/50">
          <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8" data-testid="hero-results-title">
            이미 1,000명이 보멘토와 함께했어요
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-white rounded-2xl shadow-md border border-blue-100">
              <div className="text-4xl md:text-5xl font-black text-primary mb-3" data-testid="text-stat-savings">13만원</div>
              <div className="text-base md:text-lg text-slate-700 font-bold mb-1">평균 월 절감액</div>
              <div className="text-sm text-secondary font-medium">(연 156만원)</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-white rounded-2xl shadow-md border border-green-100">
              <div className="text-4xl md:text-5xl font-black text-accent mb-3" data-testid="text-stat-satisfaction">98%</div>
              <div className="text-base md:text-lg text-slate-700 font-bold mb-1">고객 만족도</div>
              <div className="text-sm text-slate-500">5점 만점에 4.9점</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-white rounded-2xl shadow-md border border-purple-100">
              <div className="text-4xl md:text-5xl font-black text-purple-600 mb-3" data-testid="text-stat-users">1,000+</div>
              <div className="text-base md:text-lg text-slate-700 font-bold mb-1">누적 고객</div>
              <div className="text-sm text-slate-500">매일 증가 중</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
