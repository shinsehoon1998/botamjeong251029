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
      
      {/* 원본 타이틀 */}
      <h1 style={{
        fontSize: '3rem',
        fontWeight: '800',
        color: 'var(--dark-text)',
        marginBottom: '1rem',
        lineHeight: '1.2'
      }}>
        내가 놓치고 있는 보장은 없는지<br />
        <span className="hero-highlight" style={{
          color: 'var(--primary-teal)',
          position: 'relative'
        }}>
          보탐정
        </span>이 찾아드립니다
      </h1>
      
      {/* 원본 서브타이틀 */}
      <p style={{
        fontSize: '1.25rem',
        color: 'var(--gray-medium)',
        marginBottom: '2rem'
      }}>
        AI 보험 탐정이 당신의 보험료를 분석해드려요
      </p>
      
      {/* 원본 버튼 */}
      <button 
        onClick={onStartSurvey}
        data-testid="button-start-survey"
        className="start-button relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--primary-teal) 0%, var(--light-teal) 100%)',
          color: 'white',
          border: 'none',
          padding: '1.2rem 3rem',
          fontSize: '1.2rem',
          fontWeight: '700',
          borderRadius: '50px',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(42, 127, 126, 0.3)',
          transition: 'all 0.3s ease'
        }}
      >
        무료 보험 탐정 시작하기
      </button>
      
      {/* 원본 카운터 섹션 */}
      <div className="counter-section">
        <div className="counter-grid">
          <div className="counter-item">
            <div className="counter-number" data-testid="text-stat-time">3분</div>
            <div className="counter-label">간단한 진단</div>
          </div>
          <div className="counter-item">
            <div className="counter-number" data-testid="text-stat-data">10만+</div>
            <div className="counter-label">분석 데이터</div>
          </div>
          <div className="counter-item">
            <div className="counter-number" data-testid="text-stat-satisfaction">98%</div>
            <div className="counter-label">만족도</div>
          </div>
        </div>
      </div>
    </section>
  );
}
