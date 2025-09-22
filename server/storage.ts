import { 
  type User, 
  type InsertUser,
  type SurveyResponse,
  type InsertSurveyResponse,
  type AnalysisResult,
  type InsertAnalysisResult,
  type ConsultationRequest,
  type InsertConsultationRequest,
  type ApiKey,
  type InsertApiKey,
  type WebhookLog,
  type InsertWebhookLog,
  users,
  surveyResponses,
  analysisResults,
  consultationRequests,
  apiKeys,
  webhookLogs
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Survey response methods
  createSurveyResponse(surveyResponse: InsertSurveyResponse): Promise<SurveyResponse>;
  getSurveyResponse(id: string): Promise<SurveyResponse | undefined>;
  getAllSurveyResponses(): Promise<SurveyResponse[]>;
  getSurveyResponseByPhone(phone: string): Promise<SurveyResponse | undefined>;
  
  // Analysis result methods
  createAnalysisResult(analysisResult: InsertAnalysisResult): Promise<AnalysisResult>;
  getAnalysisResult(surveyResponseId: string): Promise<AnalysisResult | undefined>;
  
  // Consultation request methods
  createConsultationRequest(consultationRequest: InsertConsultationRequest): Promise<ConsultationRequest>;
  getConsultationRequests(): Promise<ConsultationRequest[]>;
  
  // API Key methods
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined>;
  getApiKeyByPrefix(keyPrefix: string): Promise<ApiKey | undefined>;
  updateApiKeyUsage(id: string): Promise<void>;
  listApiKeys(): Promise<ApiKey[]>;
  deactivateApiKey(id: string): Promise<void>;
  
  // Webhook Log methods
  createWebhookLog(webhookLog: InsertWebhookLog): Promise<WebhookLog>;
  getWebhookLogs(surveyResponseId?: string): Promise<WebhookLog[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createSurveyResponse(insertSurveyResponse: InsertSurveyResponse): Promise<SurveyResponse> {
    const [surveyResponse] = await db
      .insert(surveyResponses)
      .values(insertSurveyResponse)
      .returning();
    return surveyResponse;
  }

  async getSurveyResponse(id: string): Promise<SurveyResponse | undefined> {
    const [surveyResponse] = await db.select().from(surveyResponses).where(eq(surveyResponses.id, id));
    return surveyResponse || undefined;
  }

  async getAllSurveyResponses(): Promise<SurveyResponse[]> {
    return await db.select().from(surveyResponses).orderBy(desc(surveyResponses.createdAt));
  }

  async getSurveyResponseByPhone(phone: string): Promise<SurveyResponse | undefined> {
    const [surveyResponse] = await db.select().from(surveyResponses).where(eq(surveyResponses.phone, phone));
    return surveyResponse || undefined;
  }

  async createAnalysisResult(insertAnalysisResult: InsertAnalysisResult): Promise<AnalysisResult> {
    const [analysisResult] = await db
      .insert(analysisResults)
      .values(insertAnalysisResult)
      .returning();
    return analysisResult;
  }

  async getAnalysisResult(surveyResponseId: string): Promise<AnalysisResult | undefined> {
    const [analysisResult] = await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.surveyResponseId, surveyResponseId));
    return analysisResult || undefined;
  }

  async createConsultationRequest(insertConsultationRequest: InsertConsultationRequest): Promise<ConsultationRequest> {
    const [consultationRequest] = await db
      .insert(consultationRequests)
      .values(insertConsultationRequest)
      .returning();
    return consultationRequest;
  }

  async getConsultationRequests(): Promise<ConsultationRequest[]> {
    return await db.select().from(consultationRequests);
  }

  // API Key methods
  async createApiKey(insertApiKey: InsertApiKey): Promise<ApiKey> {
    const [apiKey] = await db
      .insert(apiKeys)
      .values(insertApiKey)
      .returning();
    return apiKey;
  }

  async getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined> {
    const [apiKey] = await db
      .select()
      .from(apiKeys)
      .where(and(eq(apiKeys.keyHash, keyHash), eq(apiKeys.isActive, true)));
    return apiKey || undefined;
  }

  async getApiKeyByPrefix(keyPrefix: string): Promise<ApiKey | undefined> {
    const [apiKey] = await db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.keyPrefix, keyPrefix));
    return apiKey || undefined;
  }

  async updateApiKeyUsage(id: string): Promise<void> {
    await db
      .update(apiKeys)
      .set({
        usageCount: sql`${apiKeys.usageCount} + 1`,
        lastUsedAt: new Date()
      })
      .where(eq(apiKeys.id, id));
  }

  async listApiKeys(): Promise<ApiKey[]> {
    return await db.select().from(apiKeys).orderBy(desc(apiKeys.createdAt));
  }

  async deactivateApiKey(id: string): Promise<void> {
    await db
      .update(apiKeys)
      .set({ isActive: false })
      .where(eq(apiKeys.id, id));
  }

  // Webhook Log methods
  async createWebhookLog(insertWebhookLog: InsertWebhookLog): Promise<WebhookLog> {
    const [webhookLog] = await db
      .insert(webhookLogs)
      .values(insertWebhookLog)
      .returning();
    return webhookLog;
  }

  async getWebhookLogs(surveyResponseId?: string): Promise<WebhookLog[]> {
    if (surveyResponseId) {
      return await db
        .select()
        .from(webhookLogs)
        .where(eq(webhookLogs.surveyResponseId, surveyResponseId))
        .orderBy(desc(webhookLogs.createdAt));
    }
    return await db
      .select()
      .from(webhookLogs)
      .orderBy(desc(webhookLogs.createdAt));
  }
}

export const storage = new DatabaseStorage();