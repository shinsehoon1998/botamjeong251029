interface ResultsDashboardProps {
  analysisResult: any;
  surveyData: any;
}

export default function ResultsDashboard({ analysisResult, surveyData }: ResultsDashboardProps) {
  if (!analysisResult) return null;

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
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* 완료 헤더 */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full text-sm font-bold mb-6 shadow-lg">
            ✓ 분석 완료
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-4 text-slate-800">
            분석이 완료되었습니다
          </h2>
          <p className="text-lg md:text-xl text-slate-600 font-medium">
            고객님의 또래 평균 보험료와 권장 보장을 확인하세요
          </p>
        </div>

        {/* 또래 평균 보험료 */}
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-200 mb-6">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">👥</div>
            <h3 className="text-2xl md:text-3xl font-black text-slate-800 mb-2">
              또래 평균 보험료
            </h3>
            <p className="text-slate-600 font-medium">
              {ageGroupLabel} ({age}세) 평균 보험료입니다
            </p>
          </div>
          
          <div className="bg-primary/10 p-8 rounded-2xl text-center border-2 border-primary/20">
            <div className="text-sm text-slate-600 mb-2 font-medium">월 평균</div>
            <div className="text-4xl md:text-5xl font-black text-primary mb-2" data-testid="text-peer-average">
              {formatCurrency(analysisResult?.peerAverage)}
            </div>
            <div className="text-slate-600 font-medium">
              {surveyData?.region || '전국'} 지역 기준
            </div>
          </div>
        </div>

        {/* 권장 보장 항목 */}
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-200 mb-8">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🛡️</div>
            <h3 className="text-2xl md:text-3xl font-black text-slate-800 mb-2">
              {ageGroupLabel} 권장 가입 보장
            </h3>
            <p className="text-slate-600 font-medium">
              연령대에 맞는 필수 보장 항목입니다
            </p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-5 bg-blue-50 rounded-2xl border-2 border-blue-200">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🏥</span>
              </div>
              <div className="flex-1">
                <div className="font-bold text-lg text-slate-800">실손의료보험</div>
                <div className="text-sm text-slate-600">의료비 부담 완화를 위한 필수 보장</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-5 bg-purple-50 rounded-2xl border-2 border-purple-200">
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🎗️</span>
              </div>
              <div className="flex-1">
                <div className="font-bold text-lg text-slate-800">암보험</div>
                <div className="text-sm text-slate-600">조기 진단과 치료를 위한 중요 보장</div>
              </div>
            </div>
            
            {age >= 40 && (
              <div className="flex items-center gap-4 p-5 bg-green-50 rounded-2xl border-2 border-green-200">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">💚</span>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-lg text-slate-800">종신보험</div>
                  <div className="text-sm text-slate-600">가족을 위한 든든한 보장</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 전문 컨설턴트 연락 안내 */}
        <div className="bg-gradient-to-br from-primary to-primary/80 p-8 md:p-10 rounded-3xl shadow-2xl text-white text-center">
          <div className="text-5xl mb-6">📞</div>
          <h3 className="text-2xl md:text-3xl font-black mb-4">
            전문 컨설턴트가 연락드립니다
          </h3>
          <p className="text-lg md:text-xl mb-6 text-white/90 font-medium">
            12시간 이내에 보험 전문가가<br />
            상세한 분석 결과와 맞춤 상담을 제공해드립니다
          </p>
          <div className="bg-white/20 backdrop-blur-sm px-6 py-4 rounded-2xl inline-block border border-white/30">
            <div className="text-sm font-medium mb-1">예상 연락 시간</div>
            <div className="text-2xl font-black">영업일 기준 12시간 이내</div>
          </div>
        </div>

      </div>
    </div>
  );
}
