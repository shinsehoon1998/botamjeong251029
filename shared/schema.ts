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
  income: text("income"),
  healthStatus: text("health_status"),
  familySize: text("family_size"),
  createdAt: timestamp("created_at").default(sql`now()`),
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

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type SurveyResponse = typeof surveyResponses.$inferSelect;

export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;

export type InsertConsultationRequest = z.infer<typeof insertConsultationRequestSchema>;
export type ConsultationRequest = typeof consultationRequests.$inferSelect;
