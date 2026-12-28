import { z } from 'zod';

export const ScopeSlotKeySchema = z.enum([
  'pages',
  'features',
  'content',
  'deadline',
  'definition_of_done',
]);
export type ScopeSlotKey = z.infer<typeof ScopeSlotKeySchema>;

export const RequirementStatusSchema = z.enum(['confirmed', 'unclear', 'missing']);
export type RequirementStatus = z.infer<typeof RequirementStatusSchema>;

export const MatchTypeSchema = z.enum(['exact', 'normalized', 'fuzzy', 'rejected', 'none']);
export type MatchType = z.infer<typeof MatchTypeSchema>;

export const ScopeCreepRiskSchema = z.enum(['Low', 'Medium', 'High']);
export type ScopeCreepRisk = z.infer<typeof ScopeCreepRiskSchema>;

export const ScopeCreepFlagSchema = z.object({
  id: z.string(),
  phrase: z.string(),
  quote: z.string(),
  span: z.tuple([z.number(), z.number()]),
  severity: z.enum(['Medium', 'High']),
  warning: z.string(),
  recommendedGuard: z.string(),
});
export type ScopeCreepFlag = z.infer<typeof ScopeCreepFlagSchema>;

export const SlotOwnerSchema = z.enum(['client', 'builder', 'vendor']);
export type SlotOwner = z.infer<typeof SlotOwnerSchema>;

export const ScopeItemSchema = z.object({
  id: z.string(),
  slot: ScopeSlotKeySchema,
  title: z.string(),
  status: RequirementStatusSchema,
  sourceQuote: z.string().optional(),
  quoteOrigin: z.enum(['initial', 'reply', 'none']),
  matchType: MatchTypeSchema,
  similarity: z.number().min(0).max(1).optional(),
  span: z.tuple([z.number(), z.number()]).optional(),
  rationale: z.string(),
  userEdited: z.boolean(),
  owner: SlotOwnerSchema.optional(),
  blocksKickoff: z.boolean().optional(),
});
export type ScopeItem = z.infer<typeof ScopeItemSchema>;

export const ScopeForkOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  summary: z.string(),
  effortDelta: z.enum(['Low', 'Medium', 'High']),
  timelineNote: z.string(),
  deliverableImpact: z.array(z.string()),
});
export type ScopeForkOption = z.infer<typeof ScopeForkOptionSchema>;

export const ScopeForkSchema = z.object({
  id: z.string(),
  slot: ScopeSlotKeySchema,
  triggerTerm: z.string(),
  question: z.string(),
  priority: z.enum(['P1', 'P2', 'P3']),
  options: z.array(ScopeForkOptionSchema),
  selectedPreviewOptionId: z.string().optional(),
  customNote: z.string().optional(),
});
export type ScopeFork = z.infer<typeof ScopeForkSchema>;

export const DeliverableItemSchema = z.object({
  id: z.string(),
  slot: ScopeSlotKeySchema,
  text: z.string(),
  included: z.boolean(),
  status: RequirementStatusSchema,
  sourceForkId: z.string().optional(),
});
export type DeliverableItem = z.infer<typeof DeliverableItemSchema>;

export const VerificationLogEntrySchema = z.object({
  id: z.string(),
  itemId: z.string(),
  slot: ScopeSlotKeySchema,
  claimedQuote: z.string(),
  origin: z.enum(['initial', 'reply']),
  matchType: MatchTypeSchema,
  similarity: z.number().min(0).max(1).optional(),
  span: z.tuple([z.number(), z.number()]).optional(),
  actionTaken: z.string(),
});
export type VerificationLogEntry = z.infer<typeof VerificationLogEntrySchema>;

export const VerificationReportSchema = z.object({
  totalChecked: z.number(),
  exactCount: z.number(),
  normalizedCount: z.number(),
  fuzzyCount: z.number(),
  rejectedCount: z.number(),
  guardrailTriggered: z.boolean(),
  entries: z.array(VerificationLogEntrySchema),
});
export type VerificationReport = z.infer<typeof VerificationReportSchema>;

export const DiffProposalSchema = z.object({
  id: z.string(),
  itemId: z.string(),
  slot: ScopeSlotKeySchema,
  kind: z.enum(['new', 'conflict']),
  previousStatus: RequirementStatusSchema,
  previousTitle: z.string(),
  previousQuote: z.string().optional(),
  proposedStatus: RequirementStatusSchema,
  proposedTitle: z.string(),
  replyQuote: z.string(),
  matchType: MatchTypeSchema,
  similarity: z.number().min(0).max(1).optional(),
  conflictDetail: z.string().optional(),
  triggersChangeOrder: z.boolean(),
  approved: z.boolean().nullable(),
});
export type DiffProposal = z.infer<typeof DiffProposalSchema>;

export const ChangeOrderSchema = z.object({
  id: z.string(),
  date: z.string(),
  title: z.string(),
  description: z.string(),
  reason: z.string(),
  sourceType: z.enum(['fork', 'reply_conflict', 'manual']),
  sourceId: z.string().optional(),
  effortShift: z.enum(['Low', 'Medium', 'High']),
  timelineShift: z.string(),
  notIncluded: z.array(z.string()),
  approvalNotice: z.string(),
  status: z.enum(['draft', 'sent', 'approved']),
});
export type ChangeOrder = z.infer<typeof ChangeOrderSchema>;

export const ClarityScoreSchema = z.object({
  total: z.number().min(0).max(100),
  band: z.enum(['Blocked (High Risk)', 'Needs Clarification', 'Ready to Quote']),
  breakdown: z.array(
    z.object({
      slot: ScopeSlotKeySchema,
      label: z.string(),
      status: RequirementStatusSchema,
      points: z.number(),
    })
  ),
});
export type ClarityScore = z.infer<typeof ClarityScoreSchema>;

export const AnalyzerModeSchema = z.enum(['local', 'proxy', 'byok']);
export type AnalyzerMode = z.infer<typeof AnalyzerModeSchema>;

export const AiProviderSchema = z.enum(['gemini', 'groq']);
export type AiProvider = z.infer<typeof AiProviderSchema>;

export const BriefPreferencesSchema = z.object({
  outOfScopeIds: z.array(z.string()),
  revisionCap: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  revisionsUsed: z.number().int().min(0).optional(),
  includeAdvanceIpClause: z.boolean(),
  confirmedOnlyMode: z.boolean(),
  customBriefOverride: z.string().optional(),
  customQuestionsOverride: z.string().optional(),
});
export type BriefPreferences = z.infer<typeof BriefPreferencesSchema>;

export const BriefAnalysisSchema = z.object({
  id: z.string(),
  originalText: z.string(),
  replyText: z.string(),
  items: z.array(ScopeItemSchema),
  scopeForks: z.array(ScopeForkSchema),
  deliverables: z.array(DeliverableItemSchema),
  redFlags: z.array(ScopeCreepFlagSchema),
  scopeCreepRisk: ScopeCreepRiskSchema,
  verificationLog: z.array(VerificationLogEntrySchema),
  verificationReport: VerificationReportSchema,
  clarityScore: ClarityScoreSchema,
  createdAt: z.string(),
  modeUsed: AnalyzerModeSchema,
});
export type BriefAnalysis = z.infer<typeof BriefAnalysisSchema>;

export const PersistedDraftSchema = z.object({
  version: z.literal(2),
  activePresetId: z.string(),
  rawText: z.string(),
  analysis: BriefAnalysisSchema,
  proposals: z.array(DiffProposalSchema),
  changeOrders: z.array(ChangeOrderSchema),
  preferences: BriefPreferencesSchema,
});
export type PersistedDraft = z.infer<typeof PersistedDraftSchema>;

export const SharePayloadSchema = z.object({
  v: z.literal(2),
  title: z.string(),
  originalText: z.string(),
  score: z.number().min(0).max(100),
  band: z.enum(['Blocked (High Risk)', 'Needs Clarification', 'Ready to Quote']),
  confirmed: z.array(
    z.object({
      slot: ScopeSlotKeySchema,
      label: z.string(),
      summary: z.string(),
    })
  ),
  forks: z.array(
    z.object({
      id: z.string(),
      slot: ScopeSlotKeySchema,
      priority: z.enum(['P1', 'P2', 'P3']),
      question: z.string(),
      options: z.array(
        z.object({
          id: z.string(),
          label: z.string(),
          summary: z.string(),
          effort: z.enum(['Low', 'Medium', 'High']),
          timeline: z.string(),
        })
      ),
    })
  ),
  outOfScope: z.array(z.string()),
  revisionCap: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});
export type SharePayload = z.infer<typeof SharePayloadSchema>;

export const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'] as const;
export const GROQ_MODELS = ['openai/gpt-oss-20b', 'qwen/qwen3.8-27b'] as const;

export const SLOT_LABELS: Record<ScopeSlotKey, string> = {
  pages: 'Pages / Screens',
  features: 'Features & Functionality',
  content: 'Content Ownership',
  deadline: 'Deadline & Timeline',
  definition_of_done: 'Definition of Done',
};

export const SLOT_SHORT_LABELS: Record<ScopeSlotKey, string> = {
  pages: 'Pages',
  features: 'Features',
  content: 'Content',
  deadline: 'Deadline',
  definition_of_done: 'Done Criteria',
};

export const SLOT_ORDER: ScopeSlotKey[] = [
  'pages',
  'features',
  'content',
  'deadline',
  'definition_of_done',
];

export const DEFAULT_PREFERENCES: BriefPreferences = {
  outOfScopeIds: ['domain_hosting', 'copywriting', 'logo_branding', 'seo', 'post_launch_support'],
  revisionCap: 2,
  revisionsUsed: 0,
  includeAdvanceIpClause: true,
  confirmedOnlyMode: true,
};
