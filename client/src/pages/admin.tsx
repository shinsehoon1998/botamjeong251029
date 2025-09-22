import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AlertCircle, Key, Copy, Trash2, RefreshCw, Send, Eye } from "lucide-react";

export default function AdminDashboard() {
  const [selectedConsultation, setSelectedConsultation] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminApiKey, setAdminApiKey] = useState("");
  const [tempApiKey, setTempApiKey] = useState("");
  const [showApiKeyForm, setShowApiKeyForm] = useState(false);
  const [selectedLogs, setSelectedLogs] = useState<any[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("");
  const { toast } = useToast();

  // API 키 관리 상태
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>([]);
  const [newKeyExpiry, setNewKeyExpiry] = useState("");
  const [generatedKey, setGeneratedKey] = useState("");

  const { data: consultations, isLoading } = useQuery({
    queryKey: ['/api/consultation'],
    refetchInterval: 30000 // Refresh every 30 seconds
  }) as { data: { success: boolean; data: any[] } | undefined; isLoading: boolean };

  const { data: surveyResponses, isLoading: isLoadingSurveys } = useQuery({
    queryKey: ['/api/survey-responses'],
    refetchInterval: 30000 // Refresh every 30 seconds
  }) as { data: { success: boolean; data: any[] } | undefined; isLoading: boolean };

  // API 키 목록 조회 (인증된 경우만)
  const { data: apiKeys, isLoading: isLoadingKeys, refetch: refetchKeys } = useQuery({
    queryKey: ['/api/keys'],
    enabled: isAuthenticated && !!adminApiKey,
    queryFn: async () => {
      const response = await fetch('/api/keys', {
        headers: {
          'Authorization': `Bearer ${adminApiKey}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('API 키 목록을 가져올 수 없습니다.');
      }
      return response.json();
    }
  });

  // 웹훅 로그 조회 (인증된 경우만)
  const { data: webhookLogs, isLoading: isLoadingLogs, refetch: refetchLogs } = useQuery({
    queryKey: ['/api/webhook/logs'],
    enabled: isAuthenticated && !!adminApiKey,
    queryFn: async () => {
      const response = await fetch('/api/webhook/logs', {
        headers: {
          'Authorization': `Bearer ${adminApiKey}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('웹훅 로그를 가져올 수 없습니다.');
      }
      return response.json();
    }
  });

  // API 키 생성 뮤테이션
  const createApiKeyMutation = useMutation({
    mutationFn: async (data: { name: string; permissions: string[]; expiresAt?: string }) => {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API 키 생성에 실패했습니다.');
      }
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedKey(data.apiKey);
      setNewKeyName("");
      setNewKeyPermissions([]);
      setNewKeyExpiry("");
      refetchKeys();
      toast({
        title: "API 키 생성 성공",
        description: "새로운 API 키가 생성되었습니다. 키를 복사해서 안전하게 보관하세요."
      });
    },
    onError: (error: Error) => {
      console.error('API 키 생성 오류:', error);
      toast({
        title: "API 키 생성 실패",
        description: error.message || "알 수 없는 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  });

  // API 키 삭제 뮤테이션
  const deleteApiKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      const response = await fetch(`/api/keys/${keyId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminApiKey}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API 키 삭제에 실패했습니다.');
      }
      return response.json();
    },
    onSuccess: () => {
      refetchKeys();
      toast({
        title: "API 키 삭제 성공",
        description: "API 키가 비활성화되었습니다."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "API 키 삭제 실패",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // 일괄 재전송 뮤테이션
  const resendAllMutation = useMutation({
    mutationFn: async (webhookUrl: string) => {
      const response = await fetch('/api/webhook/resend-all', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ webhookUrl })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '일괄 재전송에 실패했습니다.');
      }
      return response.json();
    },
    onSuccess: (data) => {
      refetchLogs();
      toast({
        title: "일괄 재전송 완료",
        description: `${data.total}개 중 ${data.successful}개가 성공적으로 전송되었습니다.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "일괄 재전송 실패",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleString('ko-KR');
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('ko-KR') + '원';
  };

  // 관리자 인증 처리
  const handleAdminAuth = async () => {
    if (!tempApiKey.trim()) {
      toast({
        title: "API 키 입력 필요",
        description: "관리자 API 키를 입력해주세요.",
        variant: "destructive"
      });
      return;
    }

    try {
      // 서버에서 API 키 검증
      const response = await fetch('/api/keys/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey: tempApiKey })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'API 키 검증에 실패했습니다.');
      }

      if (!result.hasAdminPermission) {
        throw new Error('admin 권한이 필요합니다.');
      }

      // 검증 성공
      setAdminApiKey(tempApiKey);
      setIsAuthenticated(true);
      setShowApiKeyForm(false);
      setTempApiKey("");
      
      toast({
        title: "인증 성공",
        description: `관리자 권한으로 로그인되었습니다. (${result.keyInfo.name})`
      });
    } catch (error: any) {
      console.error('관리자 인증 오류:', error);
      toast({
        title: "인증 실패",
        description: error.message || "API 키 검증 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  };

  // 로그아웃 처리
  const handleLogout = () => {
    setIsAuthenticated(false);
    setAdminApiKey("");
    setTempApiKey("");
    setGeneratedKey("");
    toast({
      title: "로그아웃",
      description: "관리자 세션이 종료되었습니다."
    });
  };

  // API 키 생성 처리
  const handleCreateApiKey = () => {
    if (!newKeyName.trim()) {
      toast({
        title: "이름 입력 필요",
        description: "API 키 이름을 입력해주세요.",
        variant: "destructive"
      });
      return;
    }

    if (newKeyPermissions.length === 0) {
      toast({
        title: "권한 선택 필요",
        description: "최소 하나의 권한을 선택해주세요.",
        variant: "destructive"
      });
      return;
    }

    const data: any = {
      name: newKeyName,
      permissions: newKeyPermissions
    };

    if (newKeyExpiry) {
      data.expiresAt = new Date(newKeyExpiry).toISOString();
    }

    createApiKeyMutation.mutate(data);
  };

  // 권한 토글 처리
  const togglePermission = (permission: string) => {
    setNewKeyPermissions(prev => 
      prev.includes(permission) 
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    );
  };

  // 클립보드 복사
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "복사 완료",
        description: "클립보드에 복사되었습니다."
      });
    }).catch(() => {
      toast({
        title: "복사 실패",
        description: "클립보드 복사에 실패했습니다.",
        variant: "destructive"
      });
    });
  };

  // 일괄 재전송 처리
  const handleResendAll = () => {
    if (!webhookUrl.trim()) {
      toast({
        title: "URL 입력 필요",
        description: "웹훅 URL을 입력해주세요.",
        variant: "destructive"
      });
      return;
    }

    resendAllMutation.mutate(webhookUrl);
  };

  // 관리자 인증이 안된 경우 로그인 폼 표시
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Key className="h-6 w-6" />
              관리자 인증
            </CardTitle>
            <p className="text-muted-foreground">
              API 키를 입력하여 관리자 권한으로 로그인하세요
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-api-key">관리자 API 키</Label>
              <Input
                id="admin-api-key"
                type="password"
                placeholder="bt_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdminAuth()}
                data-testid="input-admin-api-key"
              />
            </div>
            <Button 
              onClick={handleAdminAuth} 
              className="w-full"
              data-testid="button-admin-login"
            >
              로그인
            </Button>
            <div className="text-xs text-muted-foreground text-center">
              ⚠️ admin 권한이 있는 API 키만 사용 가능합니다
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
            <p className="text-muted-foreground">상담 신청 및 API 키 관리</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" data-testid="total-surveys">
              총 설문 응답: {surveyResponses?.data?.length || 0}건
            </Badge>
            <Badge variant="outline" data-testid="total-consultations">
              총 상담 신청: {consultations?.data?.length || 0}건
            </Badge>
            <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
              로그아웃
            </Button>
          </div>
        </div>

        <Tabs defaultValue="surveys" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="surveys">설문 응답 관리</TabsTrigger>
            <TabsTrigger value="consultations">상담 신청 관리</TabsTrigger>
            <TabsTrigger value="apikeys">API 키 관리</TabsTrigger>
            <TabsTrigger value="webhooks">웹훅 관리</TabsTrigger>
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

          <TabsContent value="apikeys" className="space-y-6">
            <div className="grid gap-6">
              {/* API 키 생성 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    새 API 키 생성
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="key-name">키 이름</Label>
                      <Input
                        id="key-name"
                        placeholder="예: CRM 연동용 키"
                        value={newKeyName}
                        onChange={(e) => setNewKeyName(e.target.value)}
                        data-testid="input-key-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="key-expiry">만료일 (선택사항)</Label>
                      <Input
                        id="key-expiry"
                        type="datetime-local"
                        value={newKeyExpiry}
                        onChange={(e) => setNewKeyExpiry(e.target.value)}
                        data-testid="input-key-expiry"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>권한 선택</Label>
                    <div className="flex flex-wrap gap-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={newKeyPermissions.includes('admin')}
                          onCheckedChange={() => togglePermission('admin')}
                          data-testid="switch-admin-permission"
                        />
                        <Label>admin (관리자 권한)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={newKeyPermissions.includes('lead_send')}
                          onCheckedChange={() => togglePermission('lead_send')}
                          data-testid="switch-lead-send-permission"
                        />
                        <Label>lead_send (리드 전송)</Label>
                      </div>
                    </div>
                  </div>
                  
                  <Button
                    onClick={handleCreateApiKey}
                    disabled={createApiKeyMutation.isPending}
                    data-testid="button-create-api-key"
                  >
                    {createApiKeyMutation.isPending ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Key className="h-4 w-4 mr-2" />
                    )}
                    API 키 생성
                  </Button>
                </CardContent>
              </Card>

              {/* 생성된 API 키 표시 */}
              {generatedKey && (
                <Card className="border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-green-800">✅ API 키 생성 완료</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>생성된 API 키</Label>
                      <div className="flex gap-2">
                        <Input
                          value={generatedKey}
                          readOnly
                          className="font-mono text-sm"
                          data-testid="generated-api-key"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(generatedKey)}
                          data-testid="button-copy-key"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-sm text-orange-600 bg-orange-50 p-3 rounded">
                      ⚠️ 이 키는 한 번만 표시됩니다. 안전한 곳에 복사해서 보관하세요.
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setGeneratedKey("")}
                      data-testid="button-close-generated-key"
                    >
                      닫기
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* 기존 API 키 목록 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    🗂️ API 키 목록
                    <Badge variant="outline">{apiKeys?.data?.length || 0}개</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => refetchKeys()}
                      disabled={isLoadingKeys}
                      data-testid="button-refresh-keys"
                    >
                      <RefreshCw className={`h-4 w-4 ${isLoadingKeys ? 'animate-spin' : ''}`} />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {isLoadingKeys ? (
                      <div className="text-center py-8 text-muted-foreground">
                        로딩 중...
                      </div>
                    ) : apiKeys?.data?.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        생성된 API 키가 없습니다.
                      </div>
                    ) : (
                      apiKeys?.data?.map((key: any) => (
                        <Card key={key.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="font-semibold">{key.name}</div>
                                <div className="text-sm text-muted-foreground font-mono">
                                  {key.prefix}••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••
                                </div>
                                <div className="flex gap-2">
                                  {key.permissions.map((permission: string) => (
                                    <Badge key={permission} variant="secondary" className="text-xs">
                                      {permission}
                                    </Badge>
                                  ))}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  사용량: {key.usageCount}회 | 
                                  {key.expiresAt 
                                    ? `만료: ${formatDate(key.expiresAt)}`
                                    : '무제한'
                                  }
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={key.isActive ? "default" : "destructive"}
                                  data-testid={`status-${key.id}`}
                                >
                                  {key.isActive ? '활성' : '비활성'}
                                </Badge>
                                {key.isActive && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => deleteApiKeyMutation.mutate(key.id)}
                                    disabled={deleteApiKeyMutation.isPending}
                                    data-testid={`button-delete-${key.id}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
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

          <TabsContent value="webhooks" className="space-y-6">
            <div className="grid gap-6">
              {/* 일괄 재전송 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    기존 데이터 일괄 재전송
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="webhook-url">웹훅 URL</Label>
                    <Input
                      id="webhook-url"
                      placeholder="https://your-crm.mycafe24.com/webhook"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      data-testid="input-webhook-url"
                    />
                  </div>
                  <Button
                    onClick={handleResendAll}
                    disabled={resendAllMutation.isPending}
                    data-testid="button-resend-all"
                  >
                    {resendAllMutation.isPending ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    전체 데이터 재전송
                  </Button>
                  <div className="text-sm text-muted-foreground">
                    💡 저장된 모든 설문 응답 데이터를 지정된 웹훅 URL로 재전송합니다.
                  </div>
                </CardContent>
              </Card>

              {/* 웹훅 로그 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    📋 웹훅 전송 로그
                    <Badge variant="outline">{webhookLogs?.data?.length || 0}건</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => refetchLogs()}
                      disabled={isLoadingLogs}
                      data-testid="button-refresh-logs"
                    >
                      <RefreshCw className={`h-4 w-4 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {isLoadingLogs ? (
                      <div className="text-center py-8 text-muted-foreground">
                        로딩 중...
                      </div>
                    ) : webhookLogs?.data?.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        웹훅 전송 로그가 없습니다.
                      </div>
                    ) : (
                      webhookLogs?.data?.slice(0, 20).map((log: any) => (
                        <Card key={log.id} className={`border ${
                          log.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                        }`}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Badge variant={log.success ? "default" : "destructive"}>
                                    {log.success ? '✅ 성공' : '❌ 실패'}
                                  </Badge>
                                  {log.responseStatus && (
                                    <Badge variant="outline">
                                      HTTP {log.responseStatus}
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {log.webhookUrl}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  설문 ID: {log.surveyResponseId?.slice(0, 8)}••• | 
                                  시도: {log.attemptCount}회
                                </div>
                                {log.errorMessage && (
                                  <div className="text-sm text-red-600">
                                    오류: {log.errorMessage}
                                  </div>
                                )}
                              </div>
                              <div className="text-right text-sm text-muted-foreground">
                                {formatDate(log.createdAt)}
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