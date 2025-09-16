import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SurveyContainerProps {
  onComplete: (surveyData: any, analysisResult: any) => void;
}

const questions = [
  {
    id: 'birthDate',
    title: '생년월일을 알려주세요',
    subtitle: '보험 분석을 위해 필요한 정보입니다',
    type: 'date',
    placeholder: 'YYMMDD'
  },
  {
    id: 'gender',
    title: '성별을 선택해주세요',
    subtitle: '통계 분석을 위한 정보입니다',
    type: 'radio',
    options: [
      { value: 'male', label: '남성', icon: '👨' },
      { value: 'female', label: '여성', icon: '👩' }
    ]
  },
  {
    id: 'region',
    title: '거주 지역을 선택해주세요',
    subtitle: '지역별 보험료 차이를 분석합니다',
    type: 'select',
    options: [
      '서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산',
      '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
    ]
  },
  {
    id: 'premium',
    title: '월 보험료 총액이 얼마인가요?',
    subtitle: '모든 보험의 월 보험료를 합산해주세요',
    type: 'number',
    placeholder: '예: 150000',
    unit: '원'
  },
  {
    id: 'insuranceTypes',
    title: '가입한 보험 종류를 모두 선택해주세요',
    subtitle: '중복 선택 가능합니다',
    type: 'checkbox',
    options: [
      { value: 'health', label: '실손의료보험', icon: '🏥' },
      { value: 'life', label: '생명보험', icon: '🛡️' },
      { value: 'damage', label: '손해보험', icon: '🚗' },
      { value: 'third', label: '제3자배상책임', icon: '⚖️' }
    ]
  },
  {
    id: 'income',
    title: '연소득 구간을 선택해주세요',
    subtitle: '보험료 적정성 판단을 위한 정보입니다',
    type: 'radio',
    options: [
      { value: '3000', label: '3천만원 미만', icon: '💰' },
      { value: '5000', label: '3천만원~5천만원', icon: '💰💰' },
      { value: '7000', label: '5천만원~7천만원', icon: '💰💰💰' },
      { value: '10000', label: '7천만원~1억원', icon: '💰💰💰💰' },
      { value: '10000+', label: '1억원 이상', icon: '💰💰💰💰💰' }
    ]
  },
  {
    id: 'healthStatus',
    title: '건강 상태는 어떠신가요?',
    subtitle: '보험 가입 시 영향을 미치는 요소입니다',
    type: 'radio',
    options: [
      { value: 'excellent', label: '매우 건강함', icon: '💪' },
      { value: 'good', label: '건강함', icon: '😊' },
      { value: 'average', label: '보통', icon: '😐' },
      { value: 'poor', label: '건강하지 않음', icon: '😰' }
    ]
  },
  {
    id: 'familySize',
    title: '가족 구성원 수는?',
    subtitle: '가족 보험 최적화를 위한 정보입니다',
    type: 'radio',
    options: [
      { value: '1', label: '1명 (본인만)', icon: '👤' },
      { value: '2', label: '2명', icon: '👥' },
      { value: '3', label: '3명', icon: '👨‍👩‍👧' },
      { value: '4', label: '4명', icon: '👨‍👩‍👧‍👦' },
      { value: '5+', label: '5명 이상', icon: '👨‍👩‍👧‍👧‍👦' }
    ]
  }
];

export default function SurveyContainer({ onComplete }: SurveyContainerProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const { toast } = useToast();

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

  const handleInputChange = (questionId: string, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    const question = questions[currentQuestion];
    const answer = answers[question.id];

    // Validation
    if (!answer || (Array.isArray(answer) && answer.length === 0)) {
      toast({
        variant: "destructive",
        title: "입력 필요",
        description: "답변을 선택해주세요."
      });
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      // Submit survey
      const surveyData = {
        birthDate: answers.birthDate,
        gender: answers.gender,
        region: answers.region,
        premium: parseInt(answers.premium),
        insuranceTypes: Array.isArray(answers.insuranceTypes) ? answers.insuranceTypes : [answers.insuranceTypes],
        income: answers.income,
        healthStatus: answers.healthStatus,
        familySize: answers.familySize
      };
      
      analyzeMutation.mutate(surveyData);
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
          <input
            type="text"
            maxLength={6}
            className="w-full p-4 border-2 border-input rounded-xl text-lg focus:ring-2 focus:ring-ring outline-none text-center font-mono"
            placeholder={question.placeholder}
            value={answers[question.id] || ''}
            onChange={(e) => {
              let value = e.target.value.replace(/[^0-9]/g, '');
              if (value.length > 6) value = value.slice(0, 6);
              handleInputChange(question.id, value);
            }}
            data-testid={`input-${question.id}`}
          />
        );

      case 'number':
        return (
          <div className="relative">
            <input
              type="number"
              className="w-full p-4 border-2 border-input rounded-xl text-lg focus:ring-2 focus:ring-ring outline-none text-center"
              placeholder={question.placeholder}
              value={answers[question.id] || ''}
              onChange={(e) => handleInputChange(question.id, e.target.value)}
              data-testid={`input-${question.id}`}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">{question.unit}</span>
          </div>
        );

      case 'select':
        return (
          <select
            className="w-full p-4 border-2 border-input rounded-xl text-lg focus:ring-2 focus:ring-ring outline-none"
            value={answers[question.id] || ''}
            onChange={(e) => handleInputChange(question.id, e.target.value)}
            data-testid={`select-${question.id}`}
          >
            <option value="">선택해주세요</option>
            {(question.options as string[])?.map((option: string) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'radio':
        return (
          <div className="grid gap-3">
            {question.options?.map((option: any) => (
              <label key={option.value} className="flex items-center gap-4 p-4 border-2 border-input rounded-xl cursor-pointer hover:bg-muted/50 transition-colors">
                <input
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={answers[question.id] === option.value}
                  onChange={(e) => handleInputChange(question.id, e.target.value)}
                  className="w-5 h-5 text-primary"
                  data-testid={`radio-${question.id}-${option.value}`}
                />
                <span className="text-2xl">{option.icon}</span>
                <span className="text-lg font-medium">{option.label}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="grid gap-3">
            {question.options?.map((option: any) => (
              <label key={option.value} className="flex items-center gap-4 p-4 border-2 border-input rounded-xl cursor-pointer hover:bg-muted/50 transition-colors">
                <input
                  type="checkbox"
                  value={option.value}
                  checked={Array.isArray(answers[question.id]) && answers[question.id].includes(option.value)}
                  onChange={(e) => {
                    const currentValues = Array.isArray(answers[question.id]) ? answers[question.id] : [];
                    if (e.target.checked) {
                      handleInputChange(question.id, [...currentValues, option.value]);
                    } else {
                      handleInputChange(question.id, currentValues.filter((v: string) => v !== option.value));
                    }
                  }}
                  className="w-5 h-5 text-primary rounded"
                  data-testid={`checkbox-${question.id}-${option.value}`}
                />
                <span className="text-2xl">{option.icon}</span>
                <span className="text-lg font-medium">{option.label}</span>
              </label>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="bg-card p-6 rounded-2xl shadow-lg mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium text-muted-foreground">진행 상황</span>
            <span className="text-sm font-medium text-primary" data-testid="text-progress">
              {currentQuestion + 1} / {questions.length}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-primary to-accent h-3 rounded-full progress-bar-fill" 
              style={{ width: `${progress}%` }}
              data-testid="progress-bar"
            />
          </div>
        </div>

        {/* Question Container */}
        <div className="relative min-h-[400px]">
          <div className="survey-card active bg-card p-8 rounded-2xl shadow-lg fade-in">
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2" data-testid={`text-question-title-${question.id}`}>
                {question.title}
              </h3>
              <p className="text-muted-foreground">{question.subtitle}</p>
            </div>
            <div className="space-y-4">
              {renderQuestion()}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handlePrev}
            disabled={currentQuestion === 0}
            className="px-6 py-3 rounded-xl border-2 border-border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-prev"
          >
            <i className="fas fa-arrow-left mr-2"></i>이전
          </button>
          <button
            onClick={handleNext}
            disabled={analyzeMutation.isPending}
            className="px-8 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-next"
          >
            {analyzeMutation.isPending ? (
              <>로딩 중...</>
            ) : currentQuestion === questions.length - 1 ? (
              <><i className="fas fa-chart-line mr-2"></i>결과 보기</>
            ) : (
              <>다음<i className="fas fa-arrow-right ml-2"></i></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
