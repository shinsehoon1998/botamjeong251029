import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminDashboard() {
  const [selectedConsultation, setSelectedConsultation] = useState<any>(null);

  const { data: consultations, isLoading } = useQuery({
    queryKey: ['/api/consultation'],
    refetchInterval: 30000 // Refresh every 30 seconds
  }) as { data: { success: boolean; data: any[] } | undefined; isLoading: boolean };

  const { data: surveyResponses, isLoading: isLoadingSurveys } = useQuery({
    queryKey: ['/api/survey-responses'],
    refetchInterval: 30000 // Refresh every 30 seconds
  }) as { data: { success: boolean; data: any[] } | undefined; isLoading: boolean };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleString('ko-KR');
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('ko-KR') + '원';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">관리자 대시보드</h1>
          <div className="text-center py-12">로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">🕵️ 보탐정 관리자</h1>
            <p className="text-muted-foreground">상담 신청 및 사용자 분석 관리</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" data-testid="total-surveys">
              총 설문 응답: {surveyResponses?.data?.length || 0}건
            </Badge>
            <Badge variant="outline" data-testid="total-consultations">
              총 상담 신청: {consultations?.data?.length || 0}건
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="surveys" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="surveys">설문 응답 관리</TabsTrigger>
            <TabsTrigger value="consultations">상담 신청 관리</TabsTrigger>
            <TabsTrigger value="analytics">사용자 분석</TabsTrigger>
          </TabsList>

          <TabsContent value="surveys" className="space-y-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    📊 설문 응답 목록
                    <Badge variant="outline">{surveyResponses?.data?.length || 0}건</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {surveyResponses?.data?.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        설문 응답이 없습니다.
                      </div>
                    ) : (
                      surveyResponses?.data?.map((response: any) => (
                        <Card 
                          key={response.id} 
                          className="cursor-pointer hover:shadow-md transition-shadow"
                          data-testid={`survey-${response.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="font-semibold text-lg" data-testid="survey-name">
                                  {response.name || '익명'}
                                </div>
                                <div className="text-muted-foreground">
                                  📱 {response.phone || '미제공'}
                                </div>
                                <div className="text-sm text-muted-foreground space-y-1">
                                  <div>🏠 {response.region} · {response.gender === 'male' ? '👨 남성' : '👩 여성'}</div>
                                  <div>💰 {response.premiumRange} · {response.hospitalVisits === 'yes' ? '🏥 병원방문 있음' : '💪 건강함'}</div>
                                  <div>🛡️ {Array.isArray(response.insuranceTypes) ? response.insuranceTypes.join(', ') : response.insuranceTypes}</div>
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge variant="secondary" data-testid="survey-date">
                                  {formatDate(response.createdAt)}
                                </Badge>
                                <div className="text-sm text-muted-foreground mt-1">
                                  ID: {response.id.slice(0, 8)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="consultations" className="space-y-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    📞 상담 신청 목록
                    <Badge variant="outline">{consultations?.data?.length || 0}건</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {consultations?.data?.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        상담 신청이 없습니다.
                      </div>
                    ) : (
                      consultations?.data?.map((consultation: any) => (
                        <Card 
                          key={consultation.id} 
                          className="cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => setSelectedConsultation(consultation)}
                          data-testid={`consultation-${consultation.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="font-semibold text-lg" data-testid="consultation-name">
                                  {consultation.name}
                                </div>
                                <div className="text-muted-foreground">
                                  📱 {consultation.phone}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  상담 희망 시간: {consultation.preferredTime || '미지정'}
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge variant="secondary" data-testid="consultation-date">
                                  {formatDate(consultation.createdAt)}
                                </Badge>
                                <div className="text-sm text-muted-foreground mt-1">
                                  ID: {consultation.id.slice(0, 8)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold text-primary">
                    {consultations?.data?.length || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">총 상담 신청</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold text-accent">
                    {consultations?.data?.filter((c: any) => {
                      const today = new Date();
                      const consultationDate = new Date(c.createdAt);
                      return today.toDateString() === consultationDate.toDateString();
                    }).length || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">오늘 신청</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round((consultations?.data?.length || 0) / 7 * 10) / 10}
                  </div>
                  <p className="text-sm text-muted-foreground">일평균 신청</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-2xl font-bold text-blue-600">
                    98%
                  </div>
                  <p className="text-sm text-muted-foreground">만족도</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>상담 신청 현황</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  상세 분석 차트는 추후 구현 예정입니다.
                  <br />
                  현재 기본 통계만 제공됩니다.
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Consultation Detail Modal */}
        {selectedConsultation && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
            <Card className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>상담 신청 상세</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedConsultation(null)}
                    data-testid="close-consultation-detail"
                  >
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium">이름</label>
                    <p className="text-muted-foreground">{selectedConsultation.name}</p>
                  </div>
                  <div>
                    <label className="font-medium">연락처</label>
                    <p className="text-muted-foreground">{selectedConsultation.phone}</p>
                  </div>
                  <div>
                    <label className="font-medium">상담 희망 시간</label>
                    <p className="text-muted-foreground">{selectedConsultation.preferredTime || '미지정'}</p>
                  </div>
                  <div>
                    <label className="font-medium">신청일</label>
                    <p className="text-muted-foreground">{formatDate(selectedConsultation.createdAt)}</p>
                  </div>
                </div>
                
                <div>
                  <label className="font-medium">개인정보 동의</label>
                  <p className="text-muted-foreground">
                    {selectedConsultation.privacyConsent ? '✅ 동의함' : '❌ 동의하지 않음'}
                  </p>
                </div>

                <div>
                  <label className="font-medium">설문 응답 ID</label>
                  <p className="text-muted-foreground font-mono text-sm">
                    {selectedConsultation.surveyResponseId || '없음'}
                  </p>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    className="flex-1"
                    onClick={() => {
                      // In a real app, this would mark as contacted or update status
                      alert('상담 완료 처리 기능은 추후 구현 예정입니다.');
                    }}
                  >
                    상담 완료 처리
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedConsultation(null)}
                  >
                    닫기
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}