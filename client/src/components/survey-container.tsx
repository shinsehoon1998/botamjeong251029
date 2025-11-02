import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface SurveyContainerProps {
  onComplete: (surveyData: any, analysisResult: any) => void;
}

const questions = [
  {
    id: 'birthDate',
    title: '생년월일을 입력해주세요',
    subtitle: '정확한 연령대별 분석을 위해 필요합니다',
    type: 'birthDate'
  },
  {
    id: 'region',
    title: '거주 지역을 선택해주세요',
    subtitle: '지역별 보험료 비교 분석을 제공합니다',
    type: 'region'
  },
  {
    id: 'contact',
    title: '연락처 정보를 입력해주세요',
    subtitle: '분석 결과를 안내드리기 위해 필요합니다',
    type: 'contact'
  }
];

export default function SurveyContainer({ onComplete }: SurveyContainerProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const { toast } = useToast();

  const checkPhoneMutation = useMutation({
    mutationFn: async (phone: string) => {
      const response = await apiRequest('POST', '/api/check-phone', { phone });
      return response.json();
    }
  });

  const analyzeMutation = useMutation({
    mutationFn: async (surveyData: any) => {
      const response = await apiRequest('POST', '/api/analyze', surveyData);
      return response.json();
    },
    onSuccess: (result) => {
      if (result.success) {
        onComplete(answers, result.analysis);
      } else {
        toast({
          variant: "destructive",
          title: "분석 실패",
          description: result.message || "분석 중 오류가 발생했습니다."
        });
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "분석 실패",
        description: "분석 중 오류가 발생했습니다. 다시 시도해주세요."
      });
    }
  });

  // 로딩 상태 관리
  const isLoading = checkPhoneMutation.isPending || analyzeMutation.isPending;

  const handleInputChange = (questionId: string, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));

    // Auto-advance for applicable question types (except last question and certain types)
    const question = questions[currentQuestion];
    const autoAdvanceTypes = ['radio', 'select', 'premium-buttons'];
    const excludeTypes = ['date', 'checkbox', 'contact']; // Explicitly exclude these types
    
    // Only auto-advance if:
    // 1. Question type supports auto-advance
    // 2. Not an excluded type
    // 3. Not the last question
    // 4. Value is properly selected (not empty)
    if (
      autoAdvanceTypes.includes(question.type) && 
      !excludeTypes.includes(question.type) &&
      currentQuestion < questions.length - 1 &&
      value && value !== ''
    ) {
      // Small delay to show selection, then advance
      setTimeout(() => {
        // Double-check we're still not on the last question
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion(prev => prev + 1);
        }
      }, 800);
    }
  };

  const validateCurrentQuestion = () => {
    const question = questions[currentQuestion];

    if (question.type === 'birthDate') {
      if (!answers.birthDate || answers.birthDate.length !== 6) {
        toast({
          variant: "destructive",
          title: "생년월일 확인",
          description: "생년월일 6자리를 입력해주세요. (예: 900101)"
        });
        return false;
      }
      return true;
    }

    if (question.type === 'region') {
      if (!answers.region) {
        toast({
          variant: "destructive",
          title: "지역 선택",
          description: "거주 지역을 선택해주세요."
        });
        return false;
      }
      return true;
    }

    if (question.type === 'contact') {
      if (!answers.name || !answers.phone) {
        toast({
          variant: "destructive",
          title: "입력 필요",
          description: "이름과 전화번호를 모두 입력해주세요."
        });
        return false;
      }
      
      // 전화번호 11자리 검증
      const phoneNumbers = answers.phone.replace(/[^0-9]/g, '');
      if (phoneNumbers.length !== 11) {
        toast({
          variant: "destructive",
          title: "전화번호 확인",
          description: "전화번호는 11자리여야 합니다. (예: 010-1234-5678)"
        });
        return false;
      }
      
      if (!privacyConsent) {
        toast({
          variant: "destructive",
          title: "개인정보 동의 필요",
          description: "개인정보 수집 및 이용에 동의해주세요."
        });
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateCurrentQuestion()) {
      return;
    }

    // If not last question, go to next
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      return;
    }

    // Last question - submit
    const surveyData = {
      name: answers.name || '',
      phone: answers.phone || '',
      birthDate: answers.birthDate || '',
      region: answers.region || '',
      hospitalVisits: 'unknown',
      gender: 'unknown',
      premiumRange: 'unknown',
      insuranceTypes: [],
      consultationTime: 'unknown'
    };

    // 전화번호 중복 확인
    checkPhoneMutation.mutate(surveyData.phone, {
      onSuccess: (phoneCheckResult) => {
        if (phoneCheckResult.isDuplicate) {
          toast({
            variant: "destructive", 
            title: "이미 등록된 전화번호입니다",
            description: "이 번호로 이미 분석을 받으셨습니다. 다른 번호를 입력하시거나 고객센터에 문의해주세요."
          });
        } else if (phoneCheckResult.success) {
          // 중복이 아니면 설문 분석 진행
          analyzeMutation.mutate(surveyData);
        } else {
          toast({
            variant: "destructive",
            title: "확인 실패",
            description: phoneCheckResult.message || "전화번호 확인 중 오류가 발생했습니다."
          });
        }
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "확인 실패",
          description: "전화번호 확인 중 오류가 발생했습니다. 다시 시도해주세요."
        });
      }
    });
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const renderQuestion = () => {
    if (question.type === 'birthDate') {
      return (
        <div className="space-y-6 text-center">
          <input
            type="text"
            placeholder="생년월일 6자리 (예: 900101)"
            maxLength={6}
            className={`w-full max-w-md mx-auto p-6 border-2 border-input rounded-xl text-xl text-center focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            value={answers.birthDate || ''}
            onChange={(e) => {
              if (isLoading) return;
              let value = e.target.value.replace(/[^0-9]/g, '');
              if (value.length > 6) value = value.slice(0, 6);
              handleInputChange('birthDate', value);
            }}
            disabled={isLoading}
            data-testid="input-birthDate"
          />
        </div>
      );
    }

    if (question.type === 'region') {
      return (
        <div className="space-y-6 text-center">
          <select
            className={`w-full max-w-md mx-auto p-6 border-2 border-input rounded-xl text-xl text-center focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            value={answers.region || ''}
            onChange={(e) => {
              if (isLoading) return;
              handleInputChange('region', e.target.value);
            }}
            disabled={isLoading}
            data-testid="select-region"
          >
            <option value="">지역을 선택하세요</option>
            {['서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산',
              '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'].map((region: string) => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
        </div>
      );
    }

    if (question.type === 'contact') {
      return (
        <div className="space-y-6 text-center">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="이름"
              className={`w-full max-w-md mx-auto p-6 border-2 border-input rounded-xl text-xl text-center focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              value={answers.name || ''}
              onChange={(e) => {
                if (isLoading) return;
                handleInputChange('name', e.target.value);
              }}
              disabled={isLoading}
              data-testid="input-name"
            />
            <input
              type="tel"
              placeholder="010-0000-0000"
              maxLength={13}
              className={`w-full max-w-md mx-auto p-6 border-2 border-input rounded-xl text-xl text-center focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              value={answers.phone || '010-'}
              onChange={(e) => {
                if (isLoading) return;
                let value = e.target.value.replace(/[^0-9]/g, '');
                
                if (!value.startsWith('010')) {
                  value = '010' + value.replace(/^010/, '');
                }
                
                if (value.length > 11) value = value.slice(0, 11);
                
                if (value.length >= 7) {
                  value = value.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
                } else if (value.length >= 3) {
                  value = value.replace(/(\d{3})(\d{0,4})/, '$1-$2');
                }
                
                handleInputChange('phone', value);
              }}
              disabled={isLoading}
              data-testid="input-phone"
            />
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-xl max-w-md mx-auto text-left">
            <input
              type="checkbox"
              id="privacy-consent"
              checked={privacyConsent}
              onChange={(e) => {
                if (isLoading) return;
                setPrivacyConsent(e.target.checked);
              }}
              disabled={isLoading}
              className="w-5 h-5 text-primary rounded mt-1"
              data-testid="checkbox-privacy-consent"
            />
            <label htmlFor="privacy-consent" className="text-sm text-muted-foreground leading-relaxed">
              🔒 개인정보는 안전하게 보호됩니다
              <br />
              <br />
              보험 전문가가 맞춤 분석 결과를 안내드립니다.
            </label>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-4 px-4 relative">
      {/* 로딩 오버레이 */}
      {analyzeMutation.isPending && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="loading-overlay">
          <div className="bg-card p-8 rounded-2xl shadow-xl max-w-md mx-4">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2">AI 분석 중...</h3>
                <p className="text-muted-foreground">보험 분석 결과를 생성하고 있습니다</p>
                <p className="text-sm text-muted-foreground mt-1">(약 3-5초)</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-2xl mx-auto">
        {/* Progress Header */}
        <div className="bg-card p-6 rounded-2xl shadow-lg mb-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-primary">{currentQuestion + 1}</span>
              </span>
              <span className="text-lg font-medium text-foreground">{question.title}</span>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {currentQuestion + 1} / {questions.length}
            </span>
          </div>
          {/* 개선된 진행률 바 */}
          <div className="relative w-full bg-muted rounded-full h-8 overflow-hidden shadow-inner">
            <div 
              className="bg-gradient-to-r from-primary to-primary/90 h-full rounded-full transition-all duration-700 ease-out flex items-center justify-center relative" 
              style={{ width: `${progress}%` }}
              data-testid="progress-bar"
            >
              {/* 진행률 바 내부 효과 */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-white/20 rounded-full"></div>
            </div>
            {/* 퍼센티지 텍스트 오버레이 */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-foreground drop-shadow-sm" data-testid="text-progress">
                {Math.round(progress)}%
              </span>
            </div>
          </div>
        </div>

        {/* Question Container */}
        <div className="bg-card p-8 rounded-2xl shadow-lg mb-6">
          <div className="mb-8 text-center">
            <h3 className="text-2xl font-bold mb-2" data-testid={`text-question-title-${question.id}`}>
              {question.title}
            </h3>
            {question.subtitle && (
              <p className="text-muted-foreground text-lg">{question.subtitle}</p>
            )}
          </div>
          <div>
            {renderQuestion()}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between gap-4">
          <button
            onClick={handlePrev}
            disabled={currentQuestion === 0 || isLoading}
            className="px-8 py-4 rounded-xl border-2 border-border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg font-medium min-h-[56px]"
            data-testid="button-prev"
          >
            이전
          </button>
          <button
            onClick={handleNext}
            disabled={isLoading}
            className="flex-1 px-8 py-4 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg font-medium min-h-[56px]"
            data-testid="button-next"
          >
{checkPhoneMutation.isPending ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                전화번호 확인 중... (약 2초)
              </div>
            ) : analyzeMutation.isPending ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                AI 분석 중... (약 3-5초)
              </div>
            ) : currentQuestion === questions.length - 1 ? (
              "결과 보기"
            ) : (
              "다음"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}