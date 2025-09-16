interface HeroSectionProps {
  onStartSurvey: () => void;
}

export default function HeroSection({ onStartSurvey }: HeroSectionProps) {
  return (
    <section className="pt-24 pb-16 px-6 relative overflow-hidden hero-bg">
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 bg-accent/20 text-accent-foreground px-4 py-2 rounded-full text-sm font-medium bounce mb-8">
          <i className="fas fa-search"></i>
          숨은 보험금 찾기
        </div>
        
        <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
          내가 놓치고 있는 보장은 없는지<br />
          <span className="text-primary relative">
            보탐정
            <div className="absolute -bottom-2 left-0 right-0 h-4 bg-accent/30 -z-10"></div>
          </span>이 찾아드립니다
        </h2>
        
        <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
          AI 보험 탐정이 당신의 보험료를 분석하고 숨겨진 혜택을 찾아드려요
        </p>
        
        <button 
          onClick={onStartSurvey}
          data-testid="button-start-survey"
          className="group relative bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground px-12 py-6 rounded-full text-xl font-bold shadow-2xl shadow-primary/30 transition-all duration-300 hover:scale-105 hover:shadow-3xl"
        >
          <i className="fas fa-search mr-3"></i>
          무료 보험 탐정 시작하기
          <div className="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </button>
        
        {/* Stats Section */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-card/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg">
            <div className="text-3xl font-black text-primary mb-2" data-testid="text-stat-time">3분</div>
            <div className="text-muted-foreground">간단한 진단</div>
          </div>
          <div className="bg-card/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg">
            <div className="text-3xl font-black text-primary mb-2" data-testid="text-stat-data">10만+</div>
            <div className="text-muted-foreground">분석 데이터</div>
          </div>
          <div className="bg-card/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg">
            <div className="text-3xl font-black text-primary mb-2" data-testid="text-stat-satisfaction">98%</div>
            <div className="text-muted-foreground">만족도</div>
          </div>
        </div>
      </div>
    </section>
  );
}
