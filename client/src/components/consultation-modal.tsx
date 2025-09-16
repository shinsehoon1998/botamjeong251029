import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  surveyResponseId?: string;
}

export default function ConsultationModal({ isOpen, onClose, surveyResponseId }: ConsultationModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    preferredTime: '평일 오전',
    privacyConsent: false
  });
  const { toast } = useToast();

  const consultationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/consultation', {
        ...data,
        surveyResponseId
      });
      return response.json();
    },
    onSuccess: (result) => {
      if (result.success) {
        toast({
          title: "상담 신청 완료",
          description: result.message
        });
        onClose();
        setFormData({
          name: '',
          phone: '',
          preferredTime: '평일 오전',
          privacyConsent: false
        });
      } else {
        toast({
          variant: "destructive",
          title: "신청 실패",
          description: result.message
        });
      }
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "신청 실패",
        description: "상담 신청 중 오류가 발생했습니다. 다시 시도해주세요."
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone) {
      toast({
        variant: "destructive",
        title: "입력 오류",
        description: "이름과 연락처를 입력해주세요."
      });
      return;
    }

    if (!formData.privacyConsent) {
      toast({
        variant: "destructive",
        title: "동의 필요",
        description: "개인정보 처리방침에 동의해주세요."
      });
      return;
    }

    consultationMutation.mutate(formData);
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
      <div className="bg-card rounded-2xl max-w-md w-full p-8 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          data-testid="button-close-modal"
        >
          <i className="fas fa-times text-xl"></i>
        </button>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-white">
            📞
          </div>
          <h3 className="text-2xl font-bold mb-2">무료 상담 신청</h3>
          <p className="text-muted-foreground">전문가가 맞춤 보험 설계를 도와드립니다</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">이름</label>
            <input 
              type="text"
              className="w-full p-3 border border-input rounded-xl focus:ring-2 focus:ring-ring outline-none"
              placeholder="홍길동"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              data-testid="input-consultation-name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">연락처</label>
            <input 
              type="tel"
              className="w-full p-3 border border-input rounded-xl focus:ring-2 focus:ring-ring outline-none"
              placeholder="010-1234-5678"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              data-testid="input-consultation-phone"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">상담 희망 시간</label>
            <select
              className="w-full p-3 border border-input rounded-xl focus:ring-2 focus:ring-ring outline-none"
              value={formData.preferredTime}
              onChange={(e) => handleChange('preferredTime', e.target.value)}
              data-testid="select-consultation-time"
            >
              <option value="평일 오전">평일 오전</option>
              <option value="평일 오후">평일 오후</option>
              <option value="평일 저녁">평일 저녁</option>
              <option value="주말 상관없음">주말 상관없음</option>
            </select>
          </div>
          
          <div>
            <label className="flex items-center gap-2 text-sm">
              <input 
                type="checkbox"
                className="rounded border-input"
                checked={formData.privacyConsent}
                onChange={(e) => handleChange('privacyConsent', e.target.checked)}
                data-testid="checkbox-privacy-consent"
              />
              개인정보 처리방침에 동의합니다
            </label>
          </div>
          
          <button 
            type="submit"
            disabled={consultationMutation.isPending}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
            data-testid="button-submit-consultation"
          >
            {consultationMutation.isPending ? '신청 중...' : '상담 신청하기'}
          </button>
        </form>
      </div>
    </div>
  );
}
