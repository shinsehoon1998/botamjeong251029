import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertSurveyResponseSchema, 
  insertAnalysisResultSchema, 
  insertConsultationRequestSchema,
  insertApiKeySchema,
  insertWebhookLogSchema
} from "@shared/schema";
import { insuranceData, regionFactor, calculateAgeGroup, calculateInsuranceScore } from "../client/src/lib/insurance-data";
import { randomBytes, createHash } from "crypto";
import { SolapiMessageService } from "solapi";

// 구글 앱스크립트 연동 설정
const GOOGLE_APPS_SCRIPT_URL = process.env.GOOGLE_APPS_SCRIPT_URL;

// 솔라피 설정
const SOLAPI_API_KEY = process.env.SOLAPI_API_KEY;
const SOLAPI_API_SECRET = process.env.SOLAPI_API_SECRET;
const SOLAPI_PFID = process.env.SOLAPI_PFID;
const SOLAPI_TEMPLATE_ID = process.env.SOLAPI_TEMPLATE_ID;
const SOLAPI_SENDER_NUMBER = process.env.SOLAPI_SENDER_NUMBER;


// API 키 유틸리티 함수들
function generateApiKey(): { apiKey: string; keyHash: string; keyPrefix: string } {
  // 32바이트 랜덤 데이터 생성
  const randomData = randomBytes(32);
  const apiKey = `bt_${randomData.toString('hex')}`;
  
  // SHA-256 해싱 (보안 저장용)
  const keyHash = createHash('sha256').update(apiKey).digest('hex');
  
  // 프리픽스 (관리용, 첫 8자리)
  const keyPrefix = apiKey.substring(0, 11); // "bt_" + 8자리
  
  return { apiKey, keyHash, keyPrefix };
}

function hashApiKey(apiKey: string): string {
  return createHash('sha256').update(apiKey).digest('hex');
}

// API 키 인증 미들웨어
async function authenticateApiKey(req: any, res: any, next: any) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'API 키가 필요합니다. Authorization 헤더에 "Bearer your_api_key" 형식으로 제공해주세요.' 
      });
    }

    const apiKey = authHeader.substring(7); // "Bearer " 제거
    const keyHash = hashApiKey(apiKey);
    
    const apiKeyRecord = await storage.getApiKeyByHash(keyHash);
    if (!apiKeyRecord) {
      return res.status(401).json({ 
        success: false, 
        message: '유효하지 않은 API 키입니다.' 
      });
    }

    if (!apiKeyRecord.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: '비활성화된 API 키입니다.' 
      });
    }

    // 만료 시간 검증
    if (apiKeyRecord.expiresAt && new Date() > apiKeyRecord.expiresAt) {
      return res.status(401).json({ 
        success: false, 
        message: '만료된 API 키입니다.' 
      });
    }

    // API 키 사용량 업데이트
    await storage.updateApiKeyUsage(apiKeyRecord.id);
    
    // 요청 객체에 API 키 정보 추가
    req.apiKey = apiKeyRecord;
    next();
  } catch (error) {
    console.error('API 키 인증 오류:', error);
    return res.status(500).json({ 
      success: false, 
      message: '인증 처리 중 오류가 발생했습니다.' 
    });
  }
}

// 권한 검증 미들웨어 (특정 권한 필요)
function requirePermission(permission: string) {
  return (req: any, res: any, next: any) => {
    const apiKey = req.apiKey;
    if (!apiKey) {
      return res.status(401).json({ 
        success: false, 
        message: 'API 키 인증이 필요합니다.' 
      });
    }

    const permissions = Array.isArray(apiKey.permissions) ? apiKey.permissions : [];
    if (!permissions.includes(permission)) {
      return res.status(403).json({ 
        success: false, 
        message: `'${permission}' 권한이 필요합니다.` 
      });
    }

    next();
  };
}

// 관리자 전용 미들웨어
const requireAdmin = requirePermission('admin');

// 화이트리스트 도메인 검증
function isAllowedWebhookDomain(url: string): boolean {
  try {
    const parsedUrl = new URL(url);
    
    // 허용된 도메인 목록 (환경변수 또는 설정에서 관리)
    const allowedDomains = (process.env.ALLOWED_WEBHOOK_DOMAINS || 'mycafe24.com,example.com').split(',');
    
    // 로컬호스트는 개발 환경에서만 허용
    const isDevelopment = process.env.NODE_ENV === 'development';
    if (isDevelopment && (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1')) {
      return true;
    }
    
    // HTTPS만 허용 (프로덕션)
    if (!isDevelopment && parsedUrl.protocol !== 'https:') {
      return false;
    }
    
    // 허용된 도메인 확인
    return allowedDomains.some(domain => 
      parsedUrl.hostname.endsWith(domain.trim())
    );
  } catch (error) {
    return false; // 잘못된 URL 형식
  }
}

// PII 마스킹 함수
function maskPII(data: any) {
  if (!data) return data;
  
  const masked = { ...data };
  
  // 전화번호 마스킹 (끝 4자리 제외)
  if (masked.phone) {
    masked.phone = masked.phone.replace(/(\d{3})-?(\d{4})-?(\d{4})/, '$1-****-$3');
  }
  
  // 이름 마스킹 (첫 글자 제외)
  if (masked.name && masked.name.length > 1) {
    masked.name = masked.name[0] + '*'.repeat(masked.name.length - 1);
  }
  
  // personalInfo 객체 내부도 마스킹
  if (masked.personalInfo) {
    masked.personalInfo = maskPII(masked.personalInfo);
  }
  
  return masked;
}

// Webhook 기반 CRM 전송 함수
async function sendToWebhookCRM(webhookUrl: string, leadData: any, apiKeyId: string, surveyResponseId: string) {
  console.log(`🔗 웹훅 CRM 전송 시작 - URL: ${webhookUrl}`);
  
  // 도메인 검증 (SSRF 방지)
  if (!isAllowedWebhookDomain(webhookUrl)) {
    const error = `허용되지 않은 도메인입니다: ${new URL(webhookUrl).hostname}`;
    console.error(`❌ 웹훅 도메인 검증 실패: ${error}`);
    
    // 실패 로그 저장
    await storage.createWebhookLog({
      apiKeyId,
      surveyResponseId,
      webhookUrl,
      requestPayload: { error: 'Domain validation failed' },
      responseStatus: undefined,
      responseBody: undefined,
      success: false,
      errorMessage: error,
      attemptCount: 1
    });
    
    return { success: false, error };
  }
  
  // 로그용 마스킹된 데이터 (개인정보 보호)
  const maskedData = maskPII(leadData);
  console.log('📝 전송할 리드 데이터 (마스킹됨):', JSON.stringify(maskedData, null, 2));
  
  const webhookPayload = {
    source: "보탐정",
    timestamp: new Date().toISOString(),
    data: leadData
  };

  let webhookLog;
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Botamjeong-CRM-Webhook/1.0'
      },
      body: JSON.stringify(webhookPayload),
      signal: AbortSignal.timeout(10000) // 10초 타임아웃
    });

    const responseText = await response.text();
    console.log(`📥 웹훅 응답 상태: ${response.status} (${response.statusText})`);
    console.log('🔍 웹훅 응답 내용:', responseText.substring(0, 200) + '...');

    // 웹훅 로그 저장 (PII 마스킹 적용)
    webhookLog = await storage.createWebhookLog({
      apiKeyId,
      surveyResponseId,
      webhookUrl,
      requestPayload: { source: "보탐정", timestamp: webhookPayload.timestamp, data: maskedData }, // 마스킹된 데이터 저장
      responseStatus: response.status,
      responseBody: responseText.substring(0, 500), // 응답 내용 500자 제한 (축소)
      success: response.ok,
      errorMessage: response.ok ? undefined : `HTTP ${response.status}: ${response.statusText}`,
      attemptCount: 1
    });

    if (response.ok) {
      console.log(`✅ 웹훅 CRM 전송 성공`);
      return { success: true, status: response.status };
    } else {
      console.error(`❌ 웹훅 CRM 전송 실패: HTTP ${response.status}`);
      return { success: false, status: response.status, error: `HTTP ${response.status}: ${response.statusText}` };
    }

  } catch (error) {
    console.error(`❌ 웹훅 CRM 전송 오류:`, error);
    
    // 오류 로그 저장 (PII 마스킹 적용)
    webhookLog = await storage.createWebhookLog({
      apiKeyId,
      surveyResponseId,
      webhookUrl,
      requestPayload: { source: "보탐정", timestamp: new Date().toISOString(), data: maskedData },
      responseStatus: undefined,
      responseBody: undefined,
      success: false,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
      attemptCount: 1
    });

    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// 구글 스프레드시트로 데이터 전송하는 함수
async function sendToGoogleSheets(action: string, payload: any) {
  console.log(`🚀 구글 시트 전송 시작 - Action: ${action}`);
  console.log('📝 전송할 데이터:', JSON.stringify(payload, null, 2));
  
  if (!GOOGLE_APPS_SCRIPT_URL) {
    console.warn('⚠️ GOOGLE_APPS_SCRIPT_URL이 설정되지 않았습니다. 구글 시트 연동을 건너뜁니다.');
    return { success: false, message: 'Google Apps Script URL not configured' };
  }

  console.log(`🔗 구글 앱스 스크립트 URL: ${GOOGLE_APPS_SCRIPT_URL}`);

  try {
    const requestData = {
      action,
      payload
    };

    console.log('📤 전송 요청 데이터:', JSON.stringify(requestData, null, 2));

    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    console.log(`📥 응답 상태: ${response.status} (${response.statusText})`);

    const responseText = await response.text();
    console.log('🔍 전체 응답 내용:', responseText);

    if (!response.ok) {
      console.error('❌ 응답 내용 (오류):', responseText);
      throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
    }

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      const error = parseError as Error;
      console.error('❌ JSON 파싱 실패. 원본 응답:', responseText);
      throw new Error(`JSON parse error: ${error.message}. Response: ${responseText.substring(0, 500)}...`);
    }
    console.log(`✅ 구글 시트 전송 성공 (${action}):`, result);
    return result;

  } catch (error) {
    console.error(`❌ 구글 시트 전송 실패 (${action}):`, error);
    console.error('❌ 오류 스택:', error instanceof Error ? error.stack : 'No stack available');
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// 알림톡 발송 함수
async function sendAlimtalk(phone: string, name: string, templateVariables: Record<string, string> = {}) {
  // 전화번호 마스킹 (로그용)
  const maskedPhone = phone.length >= 7 ? phone.substring(0, 3) + '****' + phone.substring(phone.length - 4) : phone;
  console.log(`📱 알림톡 발송 시작 - 수신자: ${name} (${maskedPhone})`);
  
  if (!SOLAPI_API_KEY || !SOLAPI_API_SECRET || !SOLAPI_PFID || !SOLAPI_TEMPLATE_ID || !SOLAPI_SENDER_NUMBER) {
    const missingVars = [];
    if (!SOLAPI_API_KEY) missingVars.push('SOLAPI_API_KEY');
    if (!SOLAPI_API_SECRET) missingVars.push('SOLAPI_API_SECRET');
    if (!SOLAPI_PFID) missingVars.push('SOLAPI_PFID');
    if (!SOLAPI_TEMPLATE_ID) missingVars.push('SOLAPI_TEMPLATE_ID');
    if (!SOLAPI_SENDER_NUMBER) missingVars.push('SOLAPI_SENDER_NUMBER');
    
    console.error(`❌ 솔라피 설정 누락: ${missingVars.join(', ')}`);
    return { 
      success: false, 
      message: `Solapi configuration incomplete: ${missingVars.join(', ')}` 
    };
  }

  try {
    const messageService = new SolapiMessageService(SOLAPI_API_KEY, SOLAPI_API_SECRET);
    
    // 전화번호 포맷 정리 (하이픈 제거)
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const cleanSender = SOLAPI_SENDER_NUMBER.replace(/[^0-9]/g, '');
    
    const messageData = {
      to: cleanPhone,
      from: cleanSender, // 솔라피에 등록된 발신번호 사용
      kakaoOptions: {
        pfId: SOLAPI_PFID,
        templateId: SOLAPI_TEMPLATE_ID,
        variables: templateVariables
      }
    };

    // 로그에는 마스킹된 정보만 출력
    console.log('📤 알림톡 발송 요청:', {
      to: maskedPhone,
      from: cleanSender.substring(0, 3) + '****' + cleanSender.substring(cleanSender.length - 4),
      templateId: SOLAPI_TEMPLATE_ID,
      variables: templateVariables
    });
    
    const result = await messageService.send(messageData);
    console.log('✅ 알림톡 발송 성공:', result);
    
    return { success: true, result };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ 알림톡 발송 실패:', {
      error: errorMessage,
      recipient: maskedPhone
    });
    
    return { 
      success: false, 
      error: errorMessage
    };
  }
}

// Helper function to convert premium range to numeric value for calculations
function premiumRangeToNumber(premiumRange: string): number {
  switch (premiumRange) {
    case 'under-50k': return 35000; // 5만원 이하 평균값
    case '50k-100k': return 75000;  // 5~10만원 평균값
    case '100k-150k': return 125000; // 10~15만원 평균값
    case '150k-200k': return 175000; // 15~20만원 평균값
    case '200k-300k': return 250000; // 20~30만원 평균값
    case 'over-300k': return 350000; // 30만원 이상 평균값
    default: return 150000; // 기본값
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Check if phone number already exists (중복 허용)
  app.post("/api/check-phone", async (req, res) => {
    try {
      const { phone } = req.body;
      
      if (!phone) {
        return res.status(400).json({ 
          success: false, 
          message: "전화번호를 입력해주세요." 
        });
      }

      // 중복 번호 허용 - 항상 성공 응답
      return res.json({
        success: true,
        isDuplicate: false,
        message: "사용 가능한 전화번호입니다."
      });

    } catch (error) {
      console.error("Phone check error:", error);
      return res.status(500).json({ 
        success: false, 
        message: "전화번호 확인 중 오류가 발생했습니다." 
      });
    }
  });

  // Analyze survey response
  app.post("/api/analyze", async (req, res) => {
    try {
      // Convert premiumRange to premium BEFORE validation
      const requestData = req.body;
      const premium = premiumRangeToNumber(requestData.premiumRange);
      
      const validatedData = insertSurveyResponseSchema.parse({
        ...requestData,
        premium
      });
      
      // Create survey response
      const surveyResponse = await storage.createSurveyResponse(validatedData);
      
      // Calculate analysis
      const ageGroup = calculateAgeGroup(validatedData.birthDate);
      // gender가 'male' 또는 'female'이 아니면 기본값 'male' 사용
      const genderKey = (validatedData.gender === 'male' || validatedData.gender === 'female') 
        ? validatedData.gender 
        : 'male';
      
      // 안전하게 peerData 가져오기
      const peerData = insuranceData[genderKey]?.[ageGroup as keyof typeof insuranceData.male];
      
      if (!peerData) {
        console.error(`No peer data found for gender: ${genderKey}, age group: ${ageGroup}`);
        throw new Error(`연령대 정보를 찾을 수 없습니다. (연령대: ${ageGroup})`);
      }
      
      const regionAdj = regionFactor[validatedData.region as keyof typeof regionFactor] || 1.0;
      
      const adjustedAvg = Math.round(peerData.avg * regionAdj);
      const adjustedMedian = Math.round(peerData.median * regionAdj);
      
      // Convert premium range to numeric value for calculations
      const premiumNumeric = premiumRangeToNumber(validatedData.premiumRange as string);
      const difference = premiumNumeric - adjustedAvg;
      
      const year = parseInt(validatedData.birthDate.substring(0, 2));
      const fullYear = year > 50 ? 1900 + year : 2000 + year;
      const age = new Date().getFullYear() - fullYear;
      
      const score = calculateInsuranceScore(
        premiumNumeric,
        adjustedAvg,
        validatedData.insuranceTypes as string[],
        age,
        '' // income is no longer collected
      );
      
      // Generate recommendations based on new fields
      const recommendations = [];
      if (difference > 20000) {
        recommendations.push("보험료가 평균보다 높습니다. 중복 보장을 확인해보세요.");
      }
      if (!(validatedData.insuranceTypes as string[]).includes('health')) {
        recommendations.push("실손의료보험 가입을 고려해보세요.");
      }
      if (age > 40 && !(validatedData.insuranceTypes as string[]).includes('life')) {
        recommendations.push("생명보험 추가를 검토해보세요.");
      }
      if (validatedData.hospitalVisits === 'yes') {
        recommendations.push("최근 병원 방문 이력이 있으시니 건강보험 보장을 더 강화하는 것을 고려해보세요.");
      }
      
      // Save analysis result
      const analysisResult = await storage.createAnalysisResult({
        surveyResponseId: surveyResponse.id,
        score,
        peerAverage: adjustedAvg,
        peerMedian: adjustedMedian,
        difference,
        recommendations
      });

      // 🔗 구글 스프레드시트로 데이터 전송
      const googleSheetsPayload = {
        surveyId: surveyResponse.id,
        hospitalVisits: validatedData.hospitalVisits,
        gender: validatedData.gender,
        region: validatedData.region,
        premiumRange: validatedData.premiumRange,
        birthDate: validatedData.birthDate,
        insuranceTypes: validatedData.insuranceTypes,
        name: validatedData.name,
        phone: validatedData.phone,
        consultationTime: validatedData.consultationTime,
        analysis: {
          score,
          peerAverage: adjustedAvg,
          peerMedian: adjustedMedian,
          difference,
          age,
          ageGroup,
          recommendations
        }
      };

      // 즉시 전송 (디버깅용)
      try {
        const googleResult = await sendToGoogleSheets('survey_complete', googleSheetsPayload);
        console.log('🎯 구글 시트 연동 결과:', googleResult);
      } catch (error) {
        console.error('🚨 구글 시트 연동 오류:', error);
      }

      // 📱 알림톡 발송 (설문 완료 확인 메시지)
      try {
        const customerName = validatedData.name || "고객님";
        const alimtalkVariables = {
          "#{고객명}": customerName,
          "#{점수}": score.toString()
        };
        
        const alimtalkResult = await sendAlimtalk(
          validatedData.phone || "", 
          customerName,
          alimtalkVariables
        );
        
        if (!alimtalkResult.success) {
          console.error('📱 알림톡 발송 실패:', alimtalkResult.error || alimtalkResult.message);
        }
      } catch (error) {
        console.error('📱 알림톡 발송 예외:', error instanceof Error ? error.message : error);
      }
      
      res.json({
        success: true,
        surveyResponseId: surveyResponse.id,
        analysis: {
          score,
          peerAverage: adjustedAvg,
          peerMedian: adjustedMedian,
          difference,
          recommendations,
          ageGroup,
          age
        }
      });
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : '분석 중 오류가 발생했습니다.' 
      });
    }
  });
  
  // Submit consultation request
  app.post("/api/consultation", async (req, res) => {
    try {
      const validatedData = insertConsultationRequestSchema.parse(req.body);
      
      const consultationRequest = await storage.createConsultationRequest(validatedData);
      
      console.log('New consultation request:', consultationRequest);

      // 🔗 구글 스프레드시트로 상담 신청 데이터 전송
      const consultationPayload = {
        requestId: consultationRequest.id,
        name: consultationRequest.name,
        phone: consultationRequest.phone,
        preferredTime: consultationRequest.preferredTime,
        privacyConsent: consultationRequest.privacyConsent,
        surveyResponseId: consultationRequest.surveyResponseId,
        createdAt: consultationRequest.createdAt
      };

      // 즉시 전송
      try {
        const googleResult = await sendToGoogleSheets('consultation_request', consultationPayload);
        console.log('📞 상담 신청 구글 시트 연동 결과:', googleResult);
      } catch (error) {
        console.error('📞 상담 신청 구글 시트 연동 오류:', error);
      }
      
      res.json({
        success: true,
        message: '상담 신청이 완료되었습니다. 곧 연락드리겠습니다!',
        requestId: consultationRequest.id
      });
    } catch (error) {
      console.error('Consultation request error:', error);
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : '상담 신청 중 오류가 발생했습니다.' 
      });
    }
  });
  
  // Get consultation requests (for admin)
  app.get("/api/consultation", async (req, res) => {
    try {
      const consultationRequests = await storage.getConsultationRequests();
      res.json({ success: true, data: consultationRequests });
    } catch (error) {
      console.error('Get consultation requests error:', error);
      res.status(500).json({ 
        success: false, 
        message: '상담 신청 목록을 불러오는 중 오류가 발생했습니다.' 
      });
    }
  });

  // Get survey responses (for admin)
  app.get("/api/survey-responses", async (req, res) => {
    try {
      const surveyResponses = await storage.getAllSurveyResponses();
      res.json({ success: true, data: surveyResponses });
    } catch (error) {
      console.error('Get survey responses error:', error);
      res.status(500).json({ 
        success: false, 
        message: '설문 응답 목록을 불러오는 중 오류가 발생했습니다.' 
      });
    }
  });

  // 전화 버튼 클릭 로그 API
  app.post("/api/phone-log", async (req, res) => {
    try {
      const { surveyId, name, phone } = req.body;

      // 🔗 구글 스프레드시트로 전화 클릭 로그 전송
      const phoneLogPayload = {
        surveyId: surveyId || 'unknown',
        name: name || '미제공',
        phone: phone || '1660-2426',
        method: 'button_click',
        ip: req.ip || req.connection.remoteAddress,
        page: '/results'
      };

      // 즉시 전송 (디버깅용)
      try {
        const phoneResult = await sendToGoogleSheets('phone_inquiry', phoneLogPayload);
        console.log('📞 전화 로그 연동 결과:', phoneResult);
      } catch (error) {
        console.error('📞 전화 로그 연동 오류:', error);
      }

      res.json({
        success: true,
        message: '전화 버튼 클릭이 기록되었습니다.'
      });

    } catch (error) {
      console.error('Phone log error:', error);
      res.status(400).json({ 
        success: false, 
        message: '전화 버튼 클릭 로그 기록 중 오류가 발생했습니다.' 
      });
    }
  });

  // =============================================
  // API 키 관리 엔드포인트
  // =============================================

  // 첫 번째 관리자 키 생성 (API 키가 하나도 없을 때만 가능)
  app.post("/api/keys/bootstrap", async (req, res) => {
    try {
      // 기존 API 키가 있는지 확인
      const existingKeys = await storage.listApiKeys();
      if (existingKeys.length > 0) {
        return res.status(403).json({
          success: false,
          message: "이미 API 키가 존재합니다. Bootstrap은 첫 번째 키 생성 시에만 사용 가능합니다."
        });
      }

      // 첫 번째 관리자 키 생성
      const apiKeyResult = generateApiKey();

      const apiKeyData = {
        name: "첫 번째 관리자 키",
        keyHash: apiKeyResult.keyHash,
        keyPrefix: apiKeyResult.keyPrefix,
        permissions: ["admin", "lead_send"],
        isActive: true,
        expiresAt: null, // 무제한
      };

      const newApiKey = await storage.createApiKey(apiKeyData);

      console.log(`🔑 첫 번째 관리자 API 키가 생성되었습니다:`);
      console.log(`   키: ${apiKeyResult.apiKey}`);
      console.log(`   ID: ${newApiKey.id}`);
      console.log(`   ⚠️  이 키를 안전하게 보관하세요!`);

      res.json({
        success: true,
        message: "첫 번째 관리자 키가 생성되었습니다.",
        apiKey: apiKeyResult.apiKey,
        keyInfo: {
          id: newApiKey.id,
          name: newApiKey.name,
          prefix: newApiKey.keyPrefix,
          permissions: newApiKey.permissions,
          createdAt: newApiKey.createdAt
        }
      });
    } catch (error) {
      console.error('Bootstrap API 키 생성 오류:', error);
      res.status(500).json({
        success: false,
        message: '첫 번째 관리자 키 생성 중 오류가 발생했습니다.'
      });
    }
  });

  // API 키 검증 엔드포인트 (로그인 시 사용)
  app.post("/api/keys/verify", async (req, res) => {
    try {
      const { apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({
          success: false,
          message: "API 키가 필요합니다."
        });
      }

      const keyHash = hashApiKey(apiKey);
      const apiKeyRecord = await storage.getApiKeyByHash(keyHash);
      
      if (!apiKeyRecord) {
        return res.status(401).json({
          success: false,
          message: "유효하지 않은 API 키입니다."
        });
      }

      if (!apiKeyRecord.isActive) {
        return res.status(401).json({
          success: false,
          message: "비활성화된 API 키입니다."
        });
      }

      if (apiKeyRecord.expiresAt && new Date() > apiKeyRecord.expiresAt) {
        return res.status(401).json({
          success: false,
          message: "만료된 API 키입니다."
        });
      }

      const permissions = Array.isArray(apiKeyRecord.permissions) ? apiKeyRecord.permissions : [];
      const hasAdminPermission = permissions.includes('admin');

      res.json({
        success: true,
        isValid: true,
        hasAdminPermission,
        keyInfo: {
          id: apiKeyRecord.id,
          name: apiKeyRecord.name,
          prefix: apiKeyRecord.keyPrefix,
          permissions: apiKeyRecord.permissions,
          usageCount: apiKeyRecord.usageCount
        }
      });
    } catch (error) {
      console.error('API 키 검증 오류:', error);
      res.status(500).json({
        success: false,
        message: 'API 키 검증 중 오류가 발생했습니다.'
      });
    }
  });
  
  // API 키 생성 (관리자 권한 필요)
  app.post("/api/keys", authenticateApiKey, requireAdmin, async (req, res) => {
    try {
      const { name, permissions, expiresAt } = req.body;
      
      if (!name || typeof name !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'API 키 이름이 필요합니다.'
        });
      }

      const { apiKey, keyHash, keyPrefix } = generateApiKey();
      
      const validatedData = insertApiKeySchema.parse({
        name,
        keyHash,
        keyPrefix,
        permissions: permissions || ["lead_send"],
        expiresAt: expiresAt ? new Date(expiresAt) : undefined
      });

      const createdApiKey = await storage.createApiKey(validatedData);
      
      console.log(`🔑 새 API 키 생성: ${name} (${keyPrefix})`);

      // 실제 API 키는 한 번만 반환 (보안상 다시 조회 불가)
      res.json({
        success: true,
        apiKey: apiKey, // 실제 키 (한 번만)
        keyInfo: {
          id: createdApiKey.id,
          name: createdApiKey.name,
          keyPrefix: createdApiKey.keyPrefix,
          permissions: createdApiKey.permissions,
          isActive: createdApiKey.isActive,
          createdAt: createdApiKey.createdAt,
          expiresAt: createdApiKey.expiresAt
        },
        message: '⚠️ 이 API 키를 안전한 곳에 저장하세요. 다시 확인할 수 없습니다.'
      });
    } catch (error) {
      console.error('API 키 생성 오류:', error);
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'API 키 생성 중 오류가 발생했습니다.'
      });
    }
  });

  // API 키 목록 조회 (관리자 권한 필요)
  app.get("/api/keys", authenticateApiKey, requireAdmin, async (req, res) => {
    try {
      const apiKeys = await storage.listApiKeys();
      
      // 보안상 해시값은 제외하고 반환
      const sanitizedKeys = apiKeys.map(key => ({
        id: key.id,
        name: key.name,
        keyPrefix: key.keyPrefix,
        isActive: key.isActive,
        usageCount: key.usageCount,
        lastUsedAt: key.lastUsedAt,
        permissions: key.permissions,
        createdAt: key.createdAt,
        expiresAt: key.expiresAt
      }));

      res.json({
        success: true,
        apiKeys: sanitizedKeys
      });
    } catch (error) {
      console.error('API 키 목록 조회 오류:', error);
      res.status(500).json({
        success: false,
        message: 'API 키 목록 조회 중 오류가 발생했습니다.'
      });
    }
  });

  // API 키 비활성화 (관리자 권한 필요)
  app.delete("/api/keys/:id", authenticateApiKey, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      const apiKey = await storage.getApiKeyByPrefix(id); // ID 또는 prefix로 조회
      if (!apiKey) {
        return res.status(404).json({
          success: false,
          message: '해당 API 키를 찾을 수 없습니다.'
        });
      }

      await storage.deactivateApiKey(apiKey.id);
      
      console.log(`🔒 API 키 비활성화: ${apiKey.name} (${apiKey.keyPrefix})`);

      res.json({
        success: true,
        message: 'API 키가 비활성화되었습니다.'
      });
    } catch (error) {
      console.error('API 키 비활성화 오류:', error);
      res.status(500).json({
        success: false,
        message: 'API 키 비활성화 중 오류가 발생했습니다.'
      });
    }
  });

  // =============================================
  // Webhook CRM 전송 엔드포인트
  // =============================================
  
  // 웹훅으로 리드 데이터 전송 (lead_send 권한 필요)
  app.post("/api/webhook/send", authenticateApiKey, requirePermission('lead_send'), async (req, res) => {
    try {
      const { webhookUrl, surveyResponseId } = req.body;
      
      if (!webhookUrl || !surveyResponseId) {
        return res.status(400).json({
          success: false,
          message: 'webhookUrl과 surveyResponseId가 필요합니다.'
        });
      }

      // 설문 응답 데이터 조회
      const surveyResponse = await storage.getSurveyResponse(surveyResponseId);
      if (!surveyResponse) {
        return res.status(404).json({
          success: false,
          message: '해당 설문 응답을 찾을 수 없습니다.'
        });
      }

      // 분석 결과 조회
      const analysisResult = await storage.getAnalysisResult(surveyResponseId);
      
      // 웹훅 전송할 리드 데이터 구성
      const leadData = {
        leadId: surveyResponse.id,
        personalInfo: {
          name: surveyResponse.name,
          phone: surveyResponse.phone,
          birthDate: surveyResponse.birthDate,
          gender: surveyResponse.gender,
          region: surveyResponse.region
        },
        insuranceInfo: {
          currentPremium: surveyResponse.premium,
          premiumRange: surveyResponse.premiumRange,
          insuranceTypes: surveyResponse.insuranceTypes,
          hospitalVisits: surveyResponse.hospitalVisits,
          consultationTime: surveyResponse.consultationTime
        },
        analysis: analysisResult ? {
          score: analysisResult.score,
          peerAverage: analysisResult.peerAverage,
          peerMedian: analysisResult.peerMedian,
          difference: analysisResult.difference,
          recommendations: analysisResult.recommendations
        } : null,
        submittedAt: surveyResponse.createdAt
      };

      // 웹훅 전송
      const result = await sendToWebhookCRM(
        webhookUrl, 
        leadData, 
        (req as any).apiKey.id, 
        surveyResponseId
      );

      if (result.success) {
        res.json({
          success: true,
          message: '리드 데이터가 성공적으로 전송되었습니다.',
          status: result.status
        });
      } else {
        res.status(500).json({
          success: false,
          message: '웹훅 전송 실패',
          error: result.error
        });
      }

    } catch (error) {
      console.error('웹훅 전송 API 오류:', error);
      res.status(500).json({
        success: false,
        message: '웹훅 전송 중 오류가 발생했습니다.'
      });
    }
  });

  // 기존 데이터 재전송 (관리자 권한 필요)
  app.post("/api/webhook/resend-all", authenticateApiKey, requireAdmin, async (req, res) => {
    try {
      const { webhookUrl } = req.body;
      
      if (!webhookUrl) {
        return res.status(400).json({
          success: false,
          message: 'webhookUrl이 필요합니다.'
        });
      }

      // 모든 설문 응답 조회
      const allSurveyResponses = await storage.getAllSurveyResponses();
      
      let successCount = 0;
      let failureCount = 0;
      const results = [];

      for (const surveyResponse of allSurveyResponses) {
        try {
          // 분석 결과 조회
          const analysisResult = await storage.getAnalysisResult(surveyResponse.id);
          
          // 리드 데이터 구성
          const leadData = {
            leadId: surveyResponse.id,
            personalInfo: {
              name: surveyResponse.name,
              phone: surveyResponse.phone,
              birthDate: surveyResponse.birthDate,
              gender: surveyResponse.gender,
              region: surveyResponse.region
            },
            insuranceInfo: {
              currentPremium: surveyResponse.premium,
              premiumRange: surveyResponse.premiumRange,
              insuranceTypes: surveyResponse.insuranceTypes,
              hospitalVisits: surveyResponse.hospitalVisits,
              consultationTime: surveyResponse.consultationTime
            },
            analysis: analysisResult ? {
              score: analysisResult.score,
              peerAverage: analysisResult.peerAverage,
              peerMedian: analysisResult.peerMedian,
              difference: analysisResult.difference,
              recommendations: analysisResult.recommendations
            } : null,
            submittedAt: surveyResponse.createdAt
          };

          // 웹훅 전송
          const result = await sendToWebhookCRM(
            webhookUrl,
            leadData,
            (req as any).apiKey.id,
            surveyResponse.id
          );

          if (result.success) {
            successCount++;
          } else {
            failureCount++;
          }

          results.push({
            leadId: surveyResponse.id,
            name: surveyResponse.name,
            success: result.success,
            error: result.error
          });

          // 요청 간격 조절 (서버 부하 방지)
          await new Promise(resolve => setTimeout(resolve, 100));

        } catch (error) {
          failureCount++;
          results.push({
            leadId: surveyResponse.id,
            name: surveyResponse.name,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      console.log(`📊 재전송 완료: 성공 ${successCount}건, 실패 ${failureCount}건`);

      res.json({
        success: true,
        message: `재전송 완료: 성공 ${successCount}건, 실패 ${failureCount}건`,
        summary: {
          total: allSurveyResponses.length,
          success: successCount,
          failure: failureCount
        },
        details: results
      });

    } catch (error) {
      console.error('일괄 재전송 오류:', error);
      res.status(500).json({
        success: false,
        message: '일괄 재전송 중 오류가 발생했습니다.'
      });
    }
  });

  // 웹훅 로그 조회 (관리자 권한 필요)
  app.get("/api/webhook/logs", authenticateApiKey, requireAdmin, async (req, res) => {
    try {
      const { surveyResponseId } = req.query;
      
      const logs = await storage.getWebhookLogs(surveyResponseId as string);
      
      res.json({
        success: true,
        logs: logs
      });
    } catch (error) {
      console.error('웹훅 로그 조회 오류:', error);
      res.status(500).json({
        success: false,
        message: '웹훅 로그 조회 중 오류가 발생했습니다.'
      });
    }
  });

  // 모든 설문 응답을 구글시트로 재전송 (관리자 권한 필요)
  app.post("/api/resend-to-google-sheets", authenticateApiKey, requireAdmin, async (req, res) => {
    try {
      console.log('📤 구글시트 일괄 재전송 시작');
      
      // 모든 설문 응답 조회
      const allSurveyResponses = await storage.getAllSurveyResponses();
      console.log(`📊 총 ${allSurveyResponses.length}건의 설문 응답 발견`);
      
      let successCount = 0;
      let failureCount = 0;
      const results = [];

      for (const surveyResponse of allSurveyResponses) {
        try {
          // 분석 결과 조회
          const analysisResult = await storage.getAnalysisResult(surveyResponse.id);
          
          // Google Apps Script로 전송할 데이터 구성
          const googleSheetsPayload = {
            surveyId: surveyResponse.id,
            hospitalVisits: surveyResponse.hospitalVisits,
            gender: surveyResponse.gender,
            region: surveyResponse.region,
            premiumRange: surveyResponse.premiumRange,
            birthDate: surveyResponse.birthDate,
            insuranceTypes: surveyResponse.insuranceTypes,
            name: surveyResponse.name,
            phone: surveyResponse.phone,
            consultationTime: surveyResponse.consultationTime,
            analysis: analysisResult ? {
              score: analysisResult.score,
              peerAverage: analysisResult.peerAverage,
              peerMedian: analysisResult.peerMedian,
              difference: analysisResult.difference,
              recommendations: analysisResult.recommendations
            } : null
          };

          // 구글시트로 전송
          const result = await sendToGoogleSheets('survey_complete', googleSheetsPayload);

          if (result.success) {
            successCount++;
            console.log(`✅ 전송 성공: ID ${surveyResponse.id}`);
          } else {
            failureCount++;
            console.error(`❌ 전송 실패: ID ${surveyResponse.id}`, result);
          }

          results.push({
            surveyId: surveyResponse.id,
            name: surveyResponse.name,
            success: result.success,
            message: result.message || result.error
          });

          // 요청 간격 조절 (서버 부하 방지)
          await new Promise(resolve => setTimeout(resolve, 500));

        } catch (error) {
          failureCount++;
          console.error(`❌ 전송 오류: ID ${surveyResponse.id}`, error);
          results.push({
            surveyId: surveyResponse.id,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      console.log(`📊 재전송 완료: 성공 ${successCount}건, 실패 ${failureCount}건`);

      res.json({
        success: true,
        message: `구글시트 재전송 완료: 성공 ${successCount}건, 실패 ${failureCount}건`,
        summary: {
          total: allSurveyResponses.length,
          success: successCount,
          failure: failureCount
        },
        details: results
      });

    } catch (error) {
      console.error('구글시트 일괄 재전송 오류:', error);
      res.status(500).json({
        success: false,
        message: '구글시트 일괄 재전송 중 오류가 발생했습니다.',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
