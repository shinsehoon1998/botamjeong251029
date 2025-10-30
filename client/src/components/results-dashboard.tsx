import { useState, useEffect } from "react";

interface ResultsDashboardProps {
  analysisResult: any;
  surveyData: any;
}

export default function ResultsDashboard({ analysisResult, surveyData }: ResultsDashboardProps) {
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
    if (score >= 90) return '완벽한 보장 구성! 보험료 절감 여지 확인 필요';
    if (score >= 70) return '양호한 구성, 일부 최적화 가능';
    if (score >= 50) return '보험료 절감과 보장 강화가 필요합니다';
    return '즉시 전문가 상담이 필요합니다';
  };

  const formatCurrency = (amount: number | undefined | null) => {
    if (amount == null || isNaN(amount)) {
      return '0원';
    }
    return amount.toLocaleString('ko-KR') + '원';
  };

  const year = parseInt(surveyData.birthDate?.substring(0, 2) || '90');
  const fullYear = year > 50 ? 1900 + year : 2000 + year;
  const age = new Date().getFullYear() - fullYear;
  
  const ageGroupLabel = age < 30 ? '20대' : age < 40 ? '30대' : age < 50 ? '40대' : age < 60 ? '50대' : '60대 이상';

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Results Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-6 py-3 rounded-full text-sm font-semibold mb-6 shadow-sm border border-emerald-200">
            <i className="fas fa-check-circle text-emerald-600"></i>
            분석 완료
          </div>
          <h2 className="text-5xl font-black mb-6 text-slate-800">💡 보멘토 보장분석 결과</h2>
          <p className="text-2xl text-slate-600 font-medium">불필요한 보험료는 줄이고, 필요한 보장은 최적화했습니다</p>
        </div>

        {/* Score Card */}
        <div className="bg-primary p-10 rounded-3xl shadow-2xl mb-10 border border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-white/10"></div>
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
          {/* Age Group Analysis */}
          <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-user text-xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">연령대별 분석</h3>
            </div>
            
            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-center mb-6">
                  <div className="text-sm text-slate-600 mb-2">고객님의 연령대</div>
                  <div className="text-4xl font-black text-primary">{ageGroupLabel}</div>
                  <div className="text-sm text-slate-500 mt-1">({age}세)</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-slate-600 mb-1">동 연령대 평균 보험료</div>
                  <div className="text-2xl font-bold text-slate-700" data-testid="text-peer-average">
                    월 {formatCurrency(analysisResult?.peerAverage)}
                  </div>
                </div>
              </div>
              
              <div className="p-6 rounded-2xl border-2 bg-blue-50 border-blue-200">
                <div className="text-center">
                  <i className="fas fa-lightbulb text-3xl mb-3 text-blue-500"></i>
                  <div className="font-bold text-lg text-slate-800">
                    {ageGroupLabel} 필수 보장
                  </div>
                  <div className="text-slate-600 mt-2 font-medium">
                    {age < 40 ? '실손보험과 암보험이 필수입니다' : '실손보험, 암보험, 종신보험 검토가 필요합니다'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Region Analysis */}
          <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-map-marker-alt text-xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">지역별 보험료 분석</h3>
            </div>
            
            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-center mb-4">
                  <div className="text-sm text-slate-600 mb-2">거주 지역</div>
                  <div className="text-3xl font-black text-primary">{surveyData?.region || '미입력'}</div>
                </div>
              </div>
              
              <div className="p-6 rounded-2xl border-2 bg-green-50 border-green-200">
                <div className="text-center">
                  <i className="fas fa-check-circle text-3xl mb-3 text-green-600"></i>
                  <div className="font-bold text-lg text-slate-800">
                    보험료 절감 가능
                  </div>
                  <div className="text-slate-600 mt-2 font-medium">
                    지역 특화 상품으로<br/>월 평균 2~5만원 절감 가능
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-200/50 mb-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
              <i className="fas fa-lightbulb text-xl text-white"></i>
            </div>
            <h3 className="text-2xl font-bold text-slate-800">보험료 절감 & 보장 최적화 제안</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {analysisResult.recommendations?.map((rec: string, index: number) => (
              <div key={index} className="border-l-4 border-primary p-6 bg-slate-50 rounded-2xl" data-testid={`recommendation-${index}`}>
                <h4 className="font-bold text-lg mb-3 text-slate-800">
                  {index === 0 && '💰'} {index === 1 && '🛡️'} {index === 2 && '📊'} {index >= 3 && '🔄'} 최적화 방안
                </h4>
                <p className="text-slate-600 font-medium leading-relaxed">{rec}</p>
              </div>
            ))}
            
            {(!analysisResult.recommendations || analysisResult.recommendations.length === 0) && (
              <>
                <div className="border-l-4 border-primary p-6 bg-slate-50 rounded-2xl">
                  <h4 className="font-bold text-lg mb-3 text-slate-800">💰 보험료 절감</h4>
                  <p className="text-slate-600 font-medium">불필요한 특약을 정리하여 월 평균 3만원 절감 가능합니다.</p>
                </div>
                <div className="border-l-4 border-accent p-6 bg-yellow-50 rounded-2xl">
                  <h4 className="font-bold text-lg mb-3 text-slate-800">🛡️ 필수 보장 강화</h4>
                  <p className="text-slate-600 font-medium">최신 트렌드에 맞춰 실손보험 3세대로 전환을 권장합니다.</p>
                </div>
              </>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
