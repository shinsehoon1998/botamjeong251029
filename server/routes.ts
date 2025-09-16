import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertSurveyResponseSchema, 
  insertAnalysisResultSchema, 
  insertConsultationRequestSchema 
} from "@shared/schema";
import { insuranceData, regionFactor, calculateAgeGroup, calculateInsuranceScore } from "../client/src/lib/insurance-data";

// 구글 앱스크립트 연동 설정
const GOOGLE_APPS_SCRIPT_URL = process.env.GOOGLE_APPS_SCRIPT_URL;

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
  
  // Check if phone number already exists
  app.post("/api/check-phone", async (req, res) => {
    try {
      const { phone } = req.body;
      
      if (!phone) {
        return res.status(400).json({ 
          success: false, 
          message: "전화번호를 입력해주세요." 
        });
      }

      // 하이픈 제거하고 숫자만 검사
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      
      // 기존 설문 응답 확인
      const existingSurvey = await storage.getSurveyResponseByPhone(phone);
      
      if (existingSurvey) {
        return res.json({
          success: false,
          isDuplicate: true,
          message: "이미 등록된 전화번호입니다. 동일한 번호로는 재신청이 불가능합니다.",
          existingData: {
            name: existingSurvey.name,
            createdAt: existingSurvey.createdAt
          }
        });
      }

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
      const genderKey = validatedData.gender as 'male' | 'female';
      const peerData = insuranceData[genderKey][ageGroup as keyof typeof insuranceData.male];
      const regionAdj = regionFactor[validatedData.region as keyof typeof regionFactor] || 1.0;
      
      const adjustedAvg = Math.round(peerData.avg * regionAdj);
      const adjustedMedian = Math.round(peerData.median * regionAdj);
      
      // Convert premium range to numeric value for calculations
      const premiumNumeric = premiumRangeToNumber(validatedData.premiumRange);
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

  const httpServer = createServer(app);
  return httpServer;
}
