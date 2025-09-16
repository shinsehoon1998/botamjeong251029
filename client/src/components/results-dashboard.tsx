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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Results Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-emerald-100 text-emerald-700 px-6 py-3 rounded-full text-sm font-semibold mb-6 shadow-sm border border-emerald-200">
            <i className="fas fa-check-circle text-emerald-600"></i>
            분석 완료
          </div>
          <h2 className="text-5xl font-black mb-6 bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">🕵️ 보험 탐정 결과</h2>
          <p className="text-2xl text-slate-600 font-medium">당신의 보험 현황을 분석했습니다</p>
        </div>

        {/* Score Card */}
        <div className="bg-gradient-to-br from-primary via-primary to-primary/80 p-10 rounded-3xl shadow-2xl mb-10 border border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent"></div>
          <div className="text-center relative z-10">
            <div className="text-7xl font-black text-white mb-6 drop-shadow-lg" data-testid="text-score-display">
              {animatedScore}
            </div>
            <div className="text-3xl font-bold mb-4 text-white">보험 최적화 점수</div>
            <div className="text-white/90 mb-8 text-xl font-medium" data-testid="text-score-label">
              {getScoreLabel(analysisResult?.score || 0)}
            </div>
            <div className="flex justify-center gap-3">
              {[1,2,3,4,5].map(i => (
                <div 
                  key={i}
                  className={`w-4 h-4 rounded-full transition-all duration-500 ${
                    i <= Math.ceil((analysisResult?.score || 0) / 20) ? 'bg-accent shadow-lg' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-10">
          {/* Premium Comparison */}
          <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-chart-line text-xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">보험료 비교 분석</h3>
            </div>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200">
                <div>
                  <div className="font-semibold text-slate-600 mb-1">내 보험료</div>
                  <div className="text-3xl font-black text-primary" data-testid="text-my-premium">
                    월 {formatCurrency(premiumRangeToNumber(surveyData?.premiumRange || ''))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-500 font-medium">동연령 평균</div>
                  <div className="text-xl font-bold text-slate-700" data-testid="text-peer-average">
                    월 {formatCurrency(analysisResult?.peerAverage)}
                  </div>
                </div>
              </div>
              
              <div className={`p-6 rounded-2xl border-2 ${
                (analysisResult?.difference || 0) > 0 
                  ? 'bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200' 
                  : 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200'
              }`}>
                <div className="text-center">
                  <i className={`text-3xl mb-3 ${
                    (analysisResult?.difference || 0) > 0 
                      ? 'fas fa-exclamation-triangle text-orange-500' 
                      : 'fas fa-check-circle text-green-600'
                  }`}></i>
                  <div className="font-bold text-lg text-slate-800" data-testid="text-premium-difference">
                    평균보다 {Math.abs(analysisResult?.difference || 0).toLocaleString('ko-KR')}원 {(analysisResult?.difference || 0) > 0 ? '높음' : '낮음'}
                  </div>
                  <div className="text-slate-600 mt-2 font-medium">
                    {(analysisResult?.difference || 0) > 0 ? '하지만 보장 범위가 더 넓어요!' : '경제적인 보험료네요!'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coverage Analysis */}
          <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-shield-alt text-xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">보장 분석</h3>
            </div>
            
            <div className="space-y-4">
              {Object.entries(insuranceTypeLabels).map(([key, label]) => {
                const isSubscribed = surveyData?.insuranceTypes?.includes(key) || false;
                return (
                  <div key={key} className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                    isSubscribed 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
                      : key === 'health' 
                        ? 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200' 
                        : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200'
                  }`}>
                    <div className="flex items-center gap-4">
                      <i className={`text-xl ${
                        isSubscribed 
                          ? 'fas fa-check-circle text-green-600' 
                          : key === 'health' 
                            ? 'fas fa-times-circle text-red-500' 
                            : 'fas fa-exclamation-circle text-yellow-600'
                      }`}></i>
                      <span className="font-medium text-slate-800">{label}</span>
                    </div>
                    <span className={`font-bold px-3 py-1 rounded-full text-sm ${
                      isSubscribed 
                        ? 'text-green-700 bg-green-100' 
                        : key === 'health' 
                          ? 'text-red-700 bg-red-100' 
                          : 'text-yellow-700 bg-yellow-100'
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
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-200/50 mb-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <i className="fas fa-lightbulb text-xl text-white"></i>
            </div>
            <h3 className="text-2xl font-bold text-slate-800">맞춤 개선 제안</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {analysisResult.recommendations?.map((rec: string, index: number) => (
              <div key={index} className="border-l-4 border-primary p-6 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl" data-testid={`recommendation-${index}`}>
                <h4 className="font-bold text-lg mb-3 text-slate-800">
                  {index === 0 && '💡'} {index === 1 && '🛡️'} {index === 2 && '📊'} {index >= 3 && '🔄'} 추천 사항
                </h4>
                <p className="text-slate-600 font-medium leading-relaxed">{rec}</p>
              </div>
            ))}
            
            {(!analysisResult.recommendations || analysisResult.recommendations.length === 0) && (
              <>
                <div className="border-l-4 border-primary p-6 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl">
                  <h4 className="font-bold text-lg mb-3 text-slate-800">💡 보험료 최적화</h4>
                  <p className="text-slate-600 font-medium">현재 보장이 잘 구성되어 있습니다.</p>
                </div>
                <div className="border-l-4 border-accent p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl">
                  <h4 className="font-bold text-lg mb-3 text-slate-800">🛡️ 보장 유지</h4>
                  <p className="text-slate-600 font-medium">현재 보장을 유지하시는 것을 권장합니다.</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Consultation CTA */}
        <div className="bg-gradient-to-br from-primary via-primary to-primary/90 p-10 rounded-3xl text-center text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent"></div>
          <div className="relative z-10">
            <h3 className="text-4xl font-black mb-6 drop-shadow-lg">🎯 무료 전문 상담 받기</h3>
            <p className="text-xl mb-10 text-white/95 font-medium max-w-2xl mx-auto">보험 전문가가 개인 맞춤 최적화 방안을 제시해드립니다</p>
            
            <button 
              onClick={() => setShowConsultationModal(true)}
              className="bg-white text-primary px-10 py-5 rounded-full font-black text-xl hover:bg-opacity-95 transition-all shadow-2xl hover:scale-105 active:scale-95"
              data-testid="button-consultation"
            >
              <i className="fas fa-phone mr-3"></i>
              무료 상담 신청하기
            </button>
            
            <div className="flex justify-center gap-12 mt-10 text-white/90">
              <div className="flex items-center gap-2">
                <i className="fas fa-check text-accent"></i>
                <span className="font-semibold">100% 무료</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="fas fa-check text-accent"></i>
                <span className="font-semibold">전문 설계사</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="fas fa-check text-accent"></i>
                <span className="font-semibold">맞춤 설계</span>
              </div>
            </div>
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
