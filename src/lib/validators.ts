import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  phone: z.string().trim().max(30).optional(),
  organizationName: z.string().trim().max(120).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(10, "Invalid verification token"),
});

export const phaseTransitionSchema = z.object({
  toPhase: z.enum([
    "PLANNING",
    "PERMITTING",
    "FOUNDATION",
    "STRUCTURAL",
    "MEP_FINISHING",
    "HANDOVER",
    "ON_HOLD",
  ]),
  notes: z.string().trim().min(3, "Transition notes are required").max(500),
});

export const createRfiSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  question: z.string().trim().min(5).max(2000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
});

export const answerRfiSchema = z.object({
  response: z.string().trim().min(3).max(2000),
  status: z.enum(["ANSWERED", "CLOSED"]).default("ANSWERED"),
});

export const createFieldLogSchema = z.object({
  weather: z.string().trim().min(2).max(80),
  crewCount: z.number().int().min(1).max(2000),
  safetyScore: z.number().int().min(0).max(100),
  incidentsCount: z.number().int().min(0).max(100).default(0),
  summary: z.string().trim().min(5).max(2000),
  hazardsNoted: z.string().trim().max(500).optional(),
});

export const quoteLineItemSchema = z.object({
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(2).max(240),
  unit: z.string().trim().min(1).max(20),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
});

export const createQuoteSchema = z.object({
  title: z.string().trim().min(3).max(160),
  type: z.enum(["INITIAL_BOQ", "CHANGE_ORDER", "MILESTONE_DRAW"]).default("CHANGE_ORDER"),
  promoCode: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(1000).optional(),
  lineItems: z.array(quoteLineItemSchema).min(1, "At least one line item is required"),
});

export const sandboxQuoteActionSchema = z.object({
  action: z.enum(["succeeded", "failed", "cancelled"]),
  promoCode: z.string().trim().max(40).optional(),
});

export const createPunchTaskSchema = z.object({
  title: z.string().trim().min(3).max(160),
  location: z.string().trim().min(2).max(120),
  trade: z.string().trim().min(2).max(80),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
});

export const updatePunchTaskSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "VERIFIED"]),
});

export const createTicketSchema = z.object({
  projectId: z.string().optional(),
  subject: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(2000),
  category: z.enum(["GENERAL", "BILLING", "CHANGE_ORDER", "SAFETY", "ACCESS"]).default("GENERAL"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
});

export const resolveTicketSchema = z.object({
  status: z.enum(["IN_PROGRESS", "RESOLVED", "CLOSED"]),
  resolutionNotes: z.string().trim().min(3).max(1000),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  title: z.string().trim().max(80).optional(),
});

export const updateConfigSchema = z.object({
  key: z.string().trim().min(2).max(80),
  value: z.string().trim().min(1).max(200),
});
