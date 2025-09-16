import { 
  type User, 
  type InsertUser,
  type SurveyResponse,
  type InsertSurveyResponse,
  type AnalysisResult,
  type InsertAnalysisResult,
  type ConsultationRequest,
  type InsertConsultationRequest
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Survey response methods
  createSurveyResponse(surveyResponse: InsertSurveyResponse): Promise<SurveyResponse>;
  getSurveyResponse(id: string): Promise<SurveyResponse | undefined>;
  
  // Analysis result methods
  createAnalysisResult(analysisResult: InsertAnalysisResult): Promise<AnalysisResult>;
  getAnalysisResult(surveyResponseId: string): Promise<AnalysisResult | undefined>;
  
  // Consultation request methods
  createConsultationRequest(consultationRequest: InsertConsultationRequest): Promise<ConsultationRequest>;
  getConsultationRequests(): Promise<ConsultationRequest[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private surveyResponses: Map<string, SurveyResponse>;
  private analysisResults: Map<string, AnalysisResult>;
  private consultationRequests: Map<string, ConsultationRequest>;

  constructor() {
    this.users = new Map();
    this.surveyResponses = new Map();
    this.analysisResults = new Map();
    this.consultationRequests = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createSurveyResponse(insertSurveyResponse: InsertSurveyResponse): Promise<SurveyResponse> {
    const id = randomUUID();
    const surveyResponse: SurveyResponse = { 
      ...insertSurveyResponse,
      income: insertSurveyResponse.income ?? null,
      healthStatus: insertSurveyResponse.healthStatus ?? null,
      familySize: insertSurveyResponse.familySize ?? null,
      id,
      createdAt: new Date()
    };
    this.surveyResponses.set(id, surveyResponse);
    return surveyResponse;
  }

  async getSurveyResponse(id: string): Promise<SurveyResponse | undefined> {
    return this.surveyResponses.get(id);
  }

  async createAnalysisResult(insertAnalysisResult: InsertAnalysisResult): Promise<AnalysisResult> {
    const id = randomUUID();
    const analysisResult: AnalysisResult = {
      ...insertAnalysisResult,
      surveyResponseId: insertAnalysisResult.surveyResponseId ?? null,
      id,
      createdAt: new Date()
    };
    this.analysisResults.set(id, analysisResult);
    return analysisResult;
  }

  async getAnalysisResult(surveyResponseId: string): Promise<AnalysisResult | undefined> {
    return Array.from(this.analysisResults.values()).find(
      (result) => result.surveyResponseId === surveyResponseId
    );
  }

  async createConsultationRequest(insertConsultationRequest: InsertConsultationRequest): Promise<ConsultationRequest> {
    const id = randomUUID();
    const consultationRequest: ConsultationRequest = {
      ...insertConsultationRequest,
      surveyResponseId: insertConsultationRequest.surveyResponseId ?? null,
      preferredTime: insertConsultationRequest.preferredTime ?? null,
      id,
      createdAt: new Date()
    };
    this.consultationRequests.set(id, consultationRequest);
    return consultationRequest;
  }

  async getConsultationRequests(): Promise<ConsultationRequest[]> {
    return Array.from(this.consultationRequests.values());
  }
}

export const storage = new MemStorage();
