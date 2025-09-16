import { useState, useEffect } from "react";
import ConsultationModal from "./consultation-modal";

interface ResultsDashboardProps {
  analysisResult: any;
  surveyData: any;
}

export default function ResultsDashboard({ analysisResult, surveyData }: ResultsDashboardProps) {
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (analysisResult?.score) {
      const targetScore = analysisResult.score;
      const duration = 2000;
      const stepTime = duration / targetScore;
      
      let currentScore = 0;
      const timer = setInterval(() => {
        currentScore++;
        setAnimatedScore(currentScore);
        
        if (currentScore >= targetScore) {
          clearInterval(timer);
        }
      }, stepTime);

      return () => clearInterval(timer);
    }
  }, [analysisResult]);

  if (!analysisResult) return null;

  const getScoreLabel = (score: number) => {
    if (score >= 90) return '매우 우수한 보험 구성입니다!';
    if (score >= 70) return '양호한 보험 구성입니다';
    if (score >= 50) return '개선이 필요한 부분이 있습니다';
    return '전문가 상담이 시급합니다';
  };

  const formatCurrency = (amount: number | undefined | null) => {
    if (amount == null || isNaN(amount)) {
      return '0원';
    }
    return amount.toLocaleString('ko-KR') + '원';
  };

  const premiumRangeToNumber = (premiumRange: string): number => {
    switch (premiumRange) {
      case 'under-50k': return 35000;
      case '50k-100k': return 75000;
      case '100k-150k': return 125000;
      case '150k-200k': return 175000;
      case '200k-300k': return 250000;
      case 'over-300k': return 350000;
      default: return 0;
    }
  };

  const insuranceTypeLabels: Record<string, string> = {
    health: '실손의료보험',
    life: '생명보험',
    damage: '손해보험',
    third: '제3자배상책임'
  };

  return (
    <div className="min-h-screen bg-background py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Results Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-accent/20 text-accent-foreground px-4 py-2 rounded-full text-sm font-medium mb-6">
            <i className="fas fa-check-circle"></i>
            분석 완료
          </div>
          <h2 className="text-4xl font-black mb-4">🕵️ 보험 탐정 결과</h2>
          <p className="text-xl text-muted-foreground">당신의 보험 현황을 분석했습니다</p>
        </div>

        {/* Score Card */}
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-8 rounded-3xl shadow-xl mb-8">
          <div className="text-center">
            <div className="text-6xl font-black text-primary mb-4" data-testid="text-score-display">
              {animatedScore}
            </div>
            <div className="text-2xl font-bold mb-2">보험 최적화 점수</div>
            <div className="text-muted-foreground mb-6" data-testid="text-score-label">
              {getScoreLabel(analysisResult?.score || 0)}
            </div>
            <div className="flex justify-center gap-2">
              {[1,2,3,4,5].map(i => (
                <div 
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i <= Math.ceil((analysisResult?.score || 0) / 20) ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Premium Comparison */}
          <div className="bg-card p-8 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <i className="fas fa-chart-line text-2xl text-primary"></i>
              <h3 className="text-2xl font-bold">보험료 비교 분석</h3>
            </div>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-xl">
                <div>
                  <div className="font-medium">내 보험료</div>
                  <div className="text-2xl font-bold text-primary" data-testid="text-my-premium">
                    월 {formatCurrency(premiumRangeToNumber(surveyData?.premiumRange || ''))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">동연령 평균</div>
                  <div className="text-lg font-semibold" data-testid="text-peer-average">
                    월 {formatCurrency(analysisResult?.peerAverage)}
                  </div>
                </div>
              </div>
              
              <div className={`p-4 rounded-xl ${(analysisResult?.difference || 0) > 0 ? 'bg-accent/10' : 'bg-green-50'}`}>
                <div className="text-center">
                  <i className={`text-2xl mb-2 ${(analysisResult?.difference || 0) > 0 ? 'fas fa-exclamation-triangle text-accent' : 'fas fa-check-circle text-green-500'}`}></i>
                  <div className="font-medium" data-testid="text-premium-difference">
                    평균보다 {Math.abs(analysisResult?.difference || 0).toLocaleString('ko-KR')}원 {(analysisResult?.difference || 0) > 0 ? '높음' : '낮음'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {(analysisResult?.difference || 0) > 0 ? '하지만 보장 범위가 더 넓어요!' : '경제적인 보험료네요!'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coverage Analysis */}
          <div className="bg-card p-8 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <i className="fas fa-shield-alt text-2xl text-primary"></i>
              <h3 className="text-2xl font-bold">보장 분석</h3>
            </div>
            
            <div className="space-y-4">
              {Object.entries(insuranceTypeLabels).map(([key, label]) => {
                const isSubscribed = surveyData?.insuranceTypes?.includes(key) || false;
                return (
                  <div key={key} className={`flex items-center justify-between p-3 rounded-xl ${
                    isSubscribed ? 'bg-green-50' : key === 'health' ? 'bg-red-50' : 'bg-yellow-50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <i className={`${
                        isSubscribed 
                          ? 'fas fa-check-circle text-green-500' 
                          : key === 'health' 
                            ? 'fas fa-times-circle text-red-500' 
                            : 'fas fa-exclamation-circle text-yellow-500'
                      }`}></i>
                      <span>{label}</span>
                    </div>
                    <span className={`font-medium ${
                      isSubscribed 
                        ? 'text-green-600' 
                        : key === 'health' 
                          ? 'text-red-600' 
                          : 'text-yellow-600'
                    }`} data-testid={`status-${key}`}>
                      {isSubscribed ? '가입' : key === 'health' ? '미가입' : '검토필요'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-card p-8 rounded-2xl shadow-lg mb-8">
          <div className="flex items-center gap-3 mb-6">
            <i className="fas fa-lightbulb text-2xl text-accent"></i>
            <h3 className="text-2xl font-bold">맞춤 개선 제안</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {analysisResult.recommendations?.map((rec: string, index: number) => (
              <div key={index} className="border-l-4 border-primary pl-6" data-testid={`recommendation-${index}`}>
                <h4 className="font-bold text-lg mb-2">
                  {index === 0 && '💡'} {index === 1 && '🛡️'} {index === 2 && '📊'} {index >= 3 && '🔄'} 추천 사항
                </h4>
                <p className="text-muted-foreground">{rec}</p>
              </div>
            ))}
            
            {(!analysisResult.recommendations || analysisResult.recommendations.length === 0) && (
              <>
                <div className="border-l-4 border-primary pl-6">
                  <h4 className="font-bold text-lg mb-2">💡 보험료 최적화</h4>
                  <p className="text-muted-foreground">현재 보장이 잘 구성되어 있습니다.</p>
                </div>
                <div className="border-l-4 border-accent pl-6">
                  <h4 className="font-bold text-lg mb-2">🛡️ 보장 유지</h4>
                  <p className="text-muted-foreground">현재 보장을 유지하시는 것을 권장합니다.</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Consultation CTA */}
        <div className="bg-gradient-to-r from-primary to-accent p-8 rounded-3xl text-center text-white">
          <h3 className="text-3xl font-bold mb-4">🎯 무료 전문 상담 받기</h3>
          <p className="text-lg mb-8 opacity-90">보험 전문가가 개인 맞춤 최적화 방안을 제시해드립니다</p>
          
          <button 
            onClick={() => setShowConsultationModal(true)}
            className="bg-white text-primary px-8 py-4 rounded-full font-bold text-lg hover:bg-opacity-90 transition-all shadow-lg"
            data-testid="button-consultation"
          >
            <i className="fas fa-phone mr-2"></i>
            무료 상담 신청하기
          </button>
          
          <div className="flex justify-center gap-8 mt-8 text-sm opacity-80">
            <div><i className="fas fa-check mr-2"></i>100% 무료</div>
            <div><i className="fas fa-check mr-2"></i>전문 설계사</div>
            <div><i className="fas fa-check mr-2"></i>맞춤 설계</div>
          </div>
        </div>
      </div>

      <ConsultationModal 
        isOpen={showConsultationModal}
        onClose={() => setShowConsultationModal(false)}
        surveyResponseId={analysisResult?.surveyResponseId}
      />
    </div>
  );
}
