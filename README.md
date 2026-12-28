# BriefReady v2

**Find the disagreement before you build it.**

Turn a vague freelance client request (*"Build a modern website quickly."*) into an evidence-backed project brief, interactive Scope Forks, conflict-checked Reply Re-Sync diffs, sequential Change Orders (`CO-01`), and a WhatsApp-safe or vector A4 PDF handover — with **zero login, zero database, and offline Local Mode by default**.

- **Live Demo URL:** `https://<your-vercel-app>.vercel.app` *(replace after deploying static build to Vercel Hobby)*
- **Hackathon:** CodeOfDuty Hackathon — **Team CodeOps** (SRM Madurai College of Engineering and Technology)

---

## 1. Quick Run Guide (≤ 3 lines)

```bash
npm install
npm run dev
npm test && npm run build
```

## 2. Screenshot Guide for Judges & Demo Reel
1. **Landing Page — Split-Mind Visualizer:** Toggle `Without BriefReady` ↔ `With BriefReady` above the drifting *Builder Pictured* vs *Client Pictured* cards.
2. **Audit Panel + Guardrail Catch:** Click **Start Scoping**, then **Test Guardrail** to watch a synthetic fabricated quote shake, stamp red, downgrade to `To be confirmed`, and log in `VerificationDrawer`.
3. **Scope Forks → CO-01:** Select any **High Effort** option and watch `CO-01` auto-draft with explicit *Not Included* protections (preview selection never silently confirms a slot).
4. **Reply Re-Sync Conflict Detection:** Click **Load Full Demo** to load the Cafe preset + reply showing new confirmations and a conflicting `"Can we also add an online checkout?"` expansion.
5. **Editable Export & Share Link:** Edit the final brief or deliverables inline, toggle Out-of-Scope chips & Revision Cap (`1/2/3`), click **Share Client Link** (`#brief=...` compressed via native `CompressionStream`), or click **Print / Save PDF** for the selectable-text A4 sign-off sheet.

## 3. Tech Stack & Architecture
- **Frontend:** React 19 + Vite 6 + TypeScript (`strict`) + Tailwind CSS v4 (`@tailwindcss/vite`, `@theme`, `@media print`)
- **Animation:** `motion` (imported strictly from `motion/react`, `<MotionConfig reducedMotion="user">`)
- **Validation:** `zod` v4 (`safeParse` for AI JSON, `localStorage` drafts, and `#brief=` share payloads)
- **Icons & Fonts:** `lucide-react`, `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`
- **Testing:** Vitest + React Testing Library + `jsdom`
- **Deployment:** Static-first for Vercel Hobby + optional `api/analyze.ts` serverless proxy

```text
Raw Client Message
   ├── Layer 1: ruleScanner.ts (22 vague terms, Scope-Creep Red Flags, 5 mandatory slots)
   ├── Layer 2: aiAdapter.ts   (optional Proxy / BYOK Gemini & Groq w/ 12s timeout + fallback)
   └── Layer 3: quoteVerifier.ts (Tier 1 exact → Tier 2 normalized → Tier 3 fuzzy >= 0.85)
          ├── clarityScore.ts  (5 × 20 pts → Blocked / Needs Clarification / Ready to Quote)
          ├── replyDiff.ts     (new answers + conflict/contradiction detection)
          ├── changeOrder.ts   (CO-01 / CO-02 sequential generator)
          ├── shareCodec.ts    (deflate-raw CompressionStream + base64url #brief=)
          └── exporter.ts      (Confirmed-Only Brief, WhatsApp-safe copy, .md/.json, A4 PDF)
```

## 4. Team Contribution Split — Team CodeOps
SRM Madurai College of Engineering and Technology

- **Rishikesh S.:** Hybrid 3-layer engine (`ruleScanner`, `quoteVerifier` 3-tier span matcher, `clarityScore`, `replyDiff` conflict engine, `changeOrder`, `shareCodec`), Zod v4 schemas, optional `api/analyze.ts` proxy, and Vitest test suites.
- **Dharshan V.:** Smooth Soft Skeuomorphic design system (`index.css`, Tailwind v4 `@theme` & `@media print` A4 PDF sheet), Motion choreography (`LandingPage` Split-Mind Visualizer, `ClarityGauge`, spring drawers/tabs, Guardrail Catch animation), `ClientShareView`, editable `ExportPanel`, and README/demo polish.

## 5. AI & Library Disclosures
- **Default Runtime:** Zero AI calls required. Instant Local Mode is 100% deterministic TypeScript.
- **Optional AI Modes:** `proxy` (`POST /api/analyze` reading server env vars `GROQ_API_KEY` / `GEMINI_API_KEY`) and `byok` (user key stored strictly in `sessionStorage`, Gemini `gemini-3.5-flash-lite` / `gemini-3.1-flash-lite` or Groq `openai/gpt-oss-20b` / `qwen/qwen3.8-27b`). All responses pass Zod v4 validation + 3-tier verbatim quote verification, falling back cleanly to Local Mode on HTTP 429 or errors.
- **Open-Source Packages:** `react`, `react-dom`, `motion`, `zod`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `vite`, `typescript`, `vitest`.

## 6. Known Limitations & Roadmap
- **Heuristic local parser:** Complex multi-paragraph or non-English client chats benefit from optional AI mode (`proxy` or `byok`).
- **Share link length:** URLs exceeding 2,000 characters trigger a warning and fall back to a copyable WhatsApp-safe summary.
- **No cloud sync:** All drafts reside in browser `localStorage` (by design for zero-backend privacy).
- **Roadmap:** Multi-language vague-term dictionaries, PDF drag-and-drop ingestion, e-signature timestamp receipts, and reusable agency Scope Fork templates.

## 7. Security & Privacy
- Zero login, zero database, zero client-side bundled API keys.
- BYOK keys stay exclusively in `sessionStorage` and are never written to `localStorage` or exported files.
