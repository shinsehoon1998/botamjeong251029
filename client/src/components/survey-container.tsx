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
    id: 'hospitalVisits',
    title: '3년 이내에 병원이나 약국에 간 적이 있나요?',
    subtitle: '',
    type: 'radio',
    options: [
      { value: 'yes', label: '네, 있어요', icon: '🏥', description: '정기 검진, 감기 등 포함' },
      { value: 'no', label: '아니요, 없어요', icon: '💪', description: '아주 건강합니다' }
    ]
  },
  {
    id: 'gender',
    title: '성별을 선택해주세요',
    subtitle: '',
    type: 'radio',
    options: [
      { value: 'male', label: '남성', icon: '👨' },
      { value: 'female', label: '여성', icon: '👩' }
    ]
  },
  {
    id: 'region',
    title: '거주 중인 지역을 선택해주세요',
    subtitle: '',
    type: 'select',
    options: [
      '서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산',
      '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
    ]
  },
  {
    id: 'premiumRange',
    title: '매달 납부 중인 전체 보험료는?',
    subtitle: '',
    type: 'premium-buttons',
    options: [
      { value: 'under-50k', label: '5만원 이하', icon: '💵' },
      { value: '50k-100k', label: '5~10만원', icon: '💴' },
      { value: '100k-150k', label: '10~15만원', icon: '💶' },
      { value: '150k-200k', label: '15~20만원', icon: '💷' },
      { value: '200k-300k', label: '20~30만원', icon: '💰' },
      { value: 'over-300k', label: '30만원 이상', icon: '💎' }
    ]
  },
  {
    id: 'birthDate',
    title: '생년월일을 입력해주세요',
    subtitle: '생년월일 6자리를 입력해주세요 (예: 1990년 1월 1일 → 900101)',
    type: 'date',
    placeholder: '예: 900101'
  },
  {
    id: 'insuranceTypes',
    title: '가입한 보험을 모두 선택해주세요',
    subtitle: '',
    type: 'checkbox',
    options: [
      { value: 'health', label: '실손보험', icon: '🏥', description: '병원비, 약제비 보장' },
      { value: 'life', label: '생명보험', icon: '💎', description: '사망, 질병 보장' },
      { value: 'damage', label: '손해보험', icon: '🛡️', description: '재산, 상해 보장' },
      { value: 'third', label: '제3자보험', icon: '⚖️', description: '배상책임 보장' },
      { value: 'none', label: '보험 없음', icon: '❌', description: '현재 미가입' }
    ]
  },
  {
    id: 'contact',
    title: '쉬운 보험금 찾기 결과 받기',
    subtitle: '',
    type: 'contact',
    fields: ['name', 'phone']
  },
  {
    id: 'consultationTime',
    title: '무료 상담 희망 시간대',
    subtitle: '',
    type: 'radio',
    options: [
      { value: 'morning', label: '오전', icon: '🌅', description: '9시-12시' },
      { value: 'afternoon', label: '오후', icon: '☀️', description: '12시-18시' },
      { value: 'evening', label: '저녁', icon: '🌙', description: '18시-21시' }
    ]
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
    const answer = answers[question.id];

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

    if (!answer || (Array.isArray(answer) && answer.length === 0) || answer === '') {
      toast({
        variant: "destructive",
        title: "입력 필요",
        description: "답변을 선택해주세요."
      });
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateCurrentQuestion()) {
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      // Submit survey
      const surveyData = {
        hospitalVisits: answers.hospitalVisits || '',
        gender: answers.gender || '',
        region: answers.region || '',
        premiumRange: answers.premiumRange || '',
        birthDate: answers.birthDate || '',
        insuranceTypes: Array.isArray(answers.insuranceTypes) ? answers.insuranceTypes : (answers.insuranceTypes ? [answers.insuranceTypes] : []),
        name: answers.name || '',
        phone: answers.phone || '',
        consultationTime: answers.consultationTime || ''
      };
      
      // 필수 필드 검증
      const fieldNames = {
        hospitalVisits: '병원 방문 여부',
        gender: '성별',
        region: '거주 지역',
        premiumRange: '보험료 구간',
        birthDate: '생년월일',
        name: '이름',
        phone: '전화번호',
        consultationTime: '상담 희망 시간'
      };
      
      const requiredFields = ['hospitalVisits', 'gender', 'region', 'premiumRange', 'birthDate', 'name', 'phone', 'consultationTime'] as const;
      const missingFields = requiredFields.filter(field => {
        const value = surveyData[field as keyof typeof surveyData];
        return !value || value === '' || (Array.isArray(value) && value.length === 0);
      });
      
      if (missingFields.length > 0) {
        const missingFieldNames = missingFields.map(field => fieldNames[field]).join(', ');
        toast({
          variant: "destructive",
          title: "입력 필요한 항목이 있습니다",
          description: `다음 항목을 확인해주세요: ${missingFieldNames}`
        });
        return;
      }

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
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const renderQuestion = () => {
    switch (question.type) {
      case 'date':
        return (
          <div className="space-y-4">
            <input
              type="text"
              maxLength={6}
              className={`w-full p-6 border-2 border-input rounded-xl text-xl focus:ring-2 focus:ring-ring outline-none text-center font-mono bg-background transition-opacity ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              placeholder={question.placeholder}
              value={answers[question.id] || ''}
              onChange={(e) => {
                if (isLoading) return;
                let value = e.target.value.replace(/[^0-9]/g, '');
                if (value.length > 6) value = value.slice(0, 6);
                handleInputChange(question.id, value);
              }}
              disabled={isLoading}
              data-testid={`input-${question.id}`}
            />
          </div>
        );

      case 'select':
        return (
          <div className="space-y-4">
            <select
              className={`w-full p-6 border-2 border-input rounded-xl text-xl focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              value={answers[question.id] || ''}
              onChange={(e) => {
                if (isLoading) return;
                handleInputChange(question.id, e.target.value);
              }}
              disabled={isLoading}
              data-testid={`select-${question.id}`}
            >
              <option value="">지역을 선택하세요</option>
              {(question.options as string[])?.map((option: string) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        );

      case 'premium-buttons':
        return (
          <div className="grid grid-cols-2 gap-4">
            {question.options?.map((option: any) => (
              <button
                key={option.value}
                onClick={() => {
                  if (isLoading) return;
                  handleInputChange(question.id, option.value);
                }}
                disabled={isLoading}
                className={`flex flex-col items-center gap-2 p-6 border-2 rounded-xl transition-all min-h-[120px] ${
                  answers[question.id] === option.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-input hover:bg-muted/50'
                } ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                data-testid={`button-${question.id}-${option.value}`}
              >
                <span className="text-3xl">{option.icon}</span>
                <span className="text-lg font-medium text-center">{option.label}</span>
              </button>
            ))}
          </div>
        );

      case 'radio':
        return (
          <div className="space-y-4">
            {question.options?.map((option: any) => (
              <label 
                key={option.value} 
                className={`flex items-center gap-4 p-6 border-2 rounded-xl transition-all min-h-[80px] ${
                  answers[question.id] === option.value
                    ? 'border-primary bg-primary/10'
                    : 'border-input hover:bg-muted/50'
                } ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={answers[question.id] === option.value}
                  onChange={(e) => {
                    if (isLoading) return;
                    handleInputChange(question.id, e.target.value);
                  }}
                  disabled={isLoading}
                  className="w-5 h-5 text-primary"
                  data-testid={`radio-${question.id}-${option.value}`}
                />
                <span className="text-3xl">{option.icon}</span>
                <div className="flex-1">
                  <span className="text-xl font-medium block">{option.label}</span>
                  {option.description && (
                    <span className="text-sm text-muted-foreground">{option.description}</span>
                  )}
                </div>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-4">
            {question.options?.map((option: any) => (
              <label 
                key={option.value} 
                className={`flex items-center gap-4 p-6 border-2 rounded-xl transition-all min-h-[80px] ${
                  Array.isArray(answers[question.id]) && answers[question.id].includes(option.value)
                    ? 'border-primary bg-primary/10'
                    : 'border-input hover:bg-muted/50'
                } ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <input
                  type="checkbox"
                  value={option.value}
                  checked={Array.isArray(answers[question.id]) && answers[question.id].includes(option.value)}
                  onChange={(e) => {
                    if (isLoading) return;
                    const currentValues = Array.isArray(answers[question.id]) ? answers[question.id] : [];
                    if (e.target.checked) {
                      // Handle "none" option exclusively
                      if (option.value === 'none') {
                        handleInputChange(question.id, ['none']);
                      } else {
                        // Remove "none" if selecting other options
                        const newValues = currentValues.filter((v: string) => v !== 'none');
                        handleInputChange(question.id, [...newValues, option.value]);
                      }
                    } else {
                      handleInputChange(question.id, currentValues.filter((v: string) => v !== option.value));
                    }
                  }}
                  disabled={isLoading}
                  className="w-5 h-5 text-primary rounded"
                  data-testid={`checkbox-${question.id}-${option.value}`}
                />
                <span className="text-3xl">{option.icon}</span>
                <div className="flex-1">
                  <span className="text-xl font-medium block">{option.label}</span>
                  <span className="text-sm text-muted-foreground">{option.description}</span>
                </div>
              </label>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <input
                type="text"
                placeholder="이름"
                className={`w-full p-6 border-2 border-input rounded-xl text-xl focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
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
                className={`w-full p-6 border-2 border-input rounded-xl text-xl focus:ring-2 focus:ring-ring outline-none bg-background transition-opacity ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                value={answers.phone || '010-'}
                onChange={(e) => {
                  if (isLoading) return;
                  let value = e.target.value.replace(/[^0-9]/g, '');
                  
                  // 010으로 시작하지 않으면 010 강제 설정
                  if (!value.startsWith('010')) {
                    value = '010' + value.replace(/^010/, '');
                  }
                  
                  if (value.length > 11) value = value.slice(0, 11);
                  
                  // 자동 하이픈 처리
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
            
            <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-xl">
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
                전문가가 업체와 견적 결과를 안내드릴 예정입니다.
              </label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-4 px-4 relative">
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
          <div className="mb-8">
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