import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const surveyResponses = pgTable("survey_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  birthDate: text("birth_date").notNull(),
  gender: text("gender").notNull(),
  region: text("region").notNull(),
  premium: integer("premium").notNull(),
  insuranceTypes: jsonb("insurance_types").notNull(),
  income: text("income"), // 기존 데이터 보호용
  healthStatus: text("health_status"), // 기존 데이터 보호용
  familySize: text("family_size"), // 기존 데이터 보호용
  createdAt: timestamp("created_at").default(sql`now()`),
  hospitalVisits: text("hospital_visits").notNull().default('unknown'),
  premiumRange: text("premium_range").notNull().default('unknown'),
  name: text("name").notNull().default('unknown'),
  phone: text("phone").notNull().default('unknown'),
  consultationTime: text("consultation_time").notNull().default('unknown'),
});

export const analysisResults = pgTable("analysis_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  surveyResponseId: varchar("survey_response_id").references(() => surveyResponses.id),
  score: integer("score").notNull(),
  peerAverage: integer("peer_average").notNull(),
  peerMedian: integer("peer_median").notNull(),
  difference: integer("difference").notNull(),
  recommendations: jsonb("recommendations").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const consultationRequests = pgTable("consultation_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  preferredTime: text("preferred_time"),
  privacyConsent: boolean("privacy_consent").notNull(),
  surveyResponseId: varchar("survey_response_id").references(() => surveyResponses.id),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // API 키 이름/설명
  keyHash: text("key_hash").notNull().unique(), // 암호화된 API 키
  keyPrefix: text("key_prefix").notNull(), // 키 식별용 앞 8자리 (bt_xxxxxxxx 형태)
  isActive: boolean("is_active").notNull().default(true), // 활성화 여부
  usageCount: integer("usage_count").notNull().default(0), // 사용 횟수
  lastUsedAt: timestamp("last_used_at"), // 마지막 사용 시간
  permissions: jsonb("permissions").notNull().default('["lead_send"]'), // 권한 배열
  createdAt: timestamp("created_at").default(sql`now()`),
  expiresAt: timestamp("expires_at"), // 만료 시간 (선택적)
});

export const webhookLogs = pgTable("webhook_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiKeyId: varchar("api_key_id").references(() => apiKeys.id),
  surveyResponseId: varchar("survey_response_id").references(() => surveyResponses.id),
  webhookUrl: text("webhook_url").notNull(),
  requestPayload: jsonb("request_payload").notNull(),
  responseStatus: integer("response_status"), // HTTP 상태 코드
  responseBody: text("response_body"), // 응답 내용
  success: boolean("success").notNull(),
  errorMessage: text("error_message"), // 오류 메시지
  attemptCount: integer("attempt_count").notNull().default(1), // 재시도 횟수
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true,
  createdAt: true,
});

export const insertAnalysisResultSchema = createInsertSchema(analysisResults).omit({
  id: true,
  createdAt: true,
});

export const insertConsultationRequestSchema = createInsertSchema(consultationRequests).omit({
  id: true,
  createdAt: true,
});

export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  createdAt: true,
  usageCount: true,
  lastUsedAt: true,
});

export const insertWebhookLogSchema = createInsertSchema(webhookLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type SurveyResponse = typeof surveyResponses.$inferSelect;

export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;

export type InsertConsultationRequest = z.infer<typeof insertConsultationRequestSchema>;
export type ConsultationRequest = typeof consultationRequests.$inferSelect;

export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type ApiKey = typeof apiKeys.$inferSelect;

export type InsertWebhookLog = z.infer<typeof insertWebhookLogSchema>;
export type WebhookLog = typeof webhookLogs.$inferSelect;
