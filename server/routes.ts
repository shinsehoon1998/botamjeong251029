import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertSurveyResponseSchema, 
  insertAnalysisResultSchema, 
  insertConsultationRequestSchema 
} from "@shared/schema";
import { insuranceData, regionFactor, calculateAgeGroup, calculateInsuranceScore } from "../client/src/lib/insurance-data";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Analyze survey response
  app.post("/api/analyze", async (req, res) => {
    try {
      const validatedData = insertSurveyResponseSchema.parse(req.body);
      
      // Create survey response
      const surveyResponse = await storage.createSurveyResponse(validatedData);
      
      // Calculate analysis
      const ageGroup = calculateAgeGroup(validatedData.birthDate);
      const genderKey = validatedData.gender as 'male' | 'female';
      const peerData = insuranceData[genderKey][ageGroup as keyof typeof insuranceData.male];
      const regionAdj = regionFactor[validatedData.region as keyof typeof regionFactor] || 1.0;
      
      const adjustedAvg = Math.round(peerData.avg * regionAdj);
      const adjustedMedian = Math.round(peerData.median * regionAdj);
      const difference = validatedData.premium - adjustedAvg;
      
      const year = parseInt(validatedData.birthDate.substring(0, 2));
      const fullYear = year > 50 ? 1900 + year : 2000 + year;
      const age = new Date().getFullYear() - fullYear;
      
      const score = calculateInsuranceScore(
        validatedData.premium,
        adjustedAvg,
        validatedData.insuranceTypes as string[],
        age,
        validatedData.income || ''
      );
      
      // Generate recommendations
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
      
      // Save analysis result
      const analysisResult = await storage.createAnalysisResult({
        surveyResponseId: surveyResponse.id,
        score,
        peerAverage: adjustedAvg,
        peerMedian: adjustedMedian,
        difference,
        recommendations
      });
      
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

  const httpServer = createServer(app);
  return httpServer;
}
