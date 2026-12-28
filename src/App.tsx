import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ClipboardCheck,
  FilePlus2,
  FileText,
  GitFork,
  MessageSquareReply,
} from 'lucide-react';
import { AuditPanel } from './components/AuditPanel';
import { ChangeOrderPanel } from './components/ChangeOrderPanel';
import { ClientShareView } from './components/ClientShareView';
import { ExportPanel } from './components/ExportPanel';
import { Header, type ThemeMode } from './components/Header';
import { JudgeFlowStepper, type WorkspaceTabId } from './components/JudgeFlowStepper';
import { LandingPage } from './components/LandingPage';
import { ReplyResyncPanel } from './components/ReplyResyncPanel';
import { ScopeForksPanel } from './components/ScopeForksPanel';
import { SettingsDrawer } from './components/SettingsDrawer';
import { SourcePanel } from './components/SourcePanel';
import { ToastStack, type ToastMessage } from './components/Toast';
import { VerificationDrawer } from './components/VerificationDrawer';
import { SAMPLE_PRESETS } from './data/samples';
import { analyzeRequest } from './engine/aiAdapter';
import {
  createManualChangeOrder,
  syncChangeOrderForFork,
  upsertChangeOrderForConflict,
} from './engine/changeOrder';
import { computeClarityScore } from './engine/clarityScore';
import { verifyScopeItems } from './engine/quoteVerifier';
import { generateReplyDiff } from './engine/replyDiff';
import { runLocalAnalysis } from './engine/ruleScanner';
import { decodeShareHash, hasBriefShareHash } from './engine/shareCodec';
import {
  DEFAULT_PREFERENCES,
  GEMINI_MODELS,
  PersistedDraftSchema,
  SLOT_LABELS,
  type AiProvider,
  type AnalyzerMode,
  type BriefAnalysis,
  type BriefPreferences,
  type ChangeOrder,
  type DiffProposal,
  type SharePayload,
  type SlotOwner,
} from './types/brief';

type AppView = 'landing' | 'workspace' | 'share';

interface DraftSnapshot {
  activePresetId: string;
  rawText: string;
  analysis: BriefAnalysis;
  proposals: DiffProposal[];
  changeOrders: ChangeOrder[];
  preferences: BriefPreferences;
}

const DRAFT_STORAGE_KEY = 'briefready_v2_draft';
const THEME_STORAGE_KEY = 'briefready_theme';
const BYOK_STORAGE_KEY = 'briefready_byok';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function loadSavedDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = PersistedDraftSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export default function App() {
  const initialSaved = loadSavedDraft();

  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [view, setView] = useState<AppView>(() => (hasBriefShareHash() ? 'share' : 'landing'));
  const [sharedPayload, setSharedPayload] = useState<SharePayload | null>(null);
  const [activePresetId, setActivePresetId] = useState(
    initialSaved?.activePresetId ?? SAMPLE_PRESETS[0].id
  );
  const [rawText, setRawText] = useState(
    initialSaved?.rawText ?? SAMPLE_PRESETS[0].request
  );
  const [analysis, setAnalysis] = useState<BriefAnalysis>(
    () => initialSaved?.analysis ?? runLocalAnalysis(SAMPLE_PRESETS[0].request)
  );
  const [proposals, setProposals] = useState<DiffProposal[]>(initialSaved?.proposals ?? []);
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>(
    initialSaved?.changeOrders ?? []
  );
  const [preferences, setPreferences] = useState<BriefPreferences>(
    initialSaved?.preferences ?? DEFAULT_PREFERENCES
  );
  const [undoSnapshot, setUndoSnapshot] = useState<DraftSnapshot | null>(null);

  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('audit');
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);
  const [mode, setMode] = useState<AnalyzerMode>('local');
  const [provider, setProvider] = useState<AiProvider>('gemini');
  const [model, setModel] = useState<string>(GEMINI_MODELS[0]);
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem(BYOK_STORAGE_KEY) ?? '');
  const [analyzing, setAnalyzing] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [guardrailPulseId, setGuardrailPulseId] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (
      text: string,
      tone: ToastMessage['tone'] = 'info',
      action?: { label: string; onAction: () => void }
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, text, tone, actionLabel: action?.label, onAction: action?.onAction },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5200);
    },
    []
  );

  // Sync theme class + dataset + localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Follow system prefers-color-scheme only when user hasn't manually overridden yet
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem(THEME_STORAGE_KEY)) {
          setTheme(e.matches ? 'dark' : 'light');
        }
      } catch {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  // Decode #brief=... hash on mount or hashchange
  useEffect(() => {
    const checkHash = async () => {
      if (!hasBriefShareHash()) return;
      const result = await decodeShareHash(window.location.hash);
      if (result.ok) {
        setSharedPayload(result.payload);
        setView('share');
      } else {
        pushToast(`Could not open share link: ${result.error}`, 'warning');
        setView('landing');
      }
    };
    void checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [pushToast]);

  // Persist draft to localStorage
  useEffect(() => {
    try {
      const draft = {
        version: 2 as const,
        activePresetId,
        rawText,
        analysis,
        proposals,
        changeOrders,
        preferences,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [activePresetId, rawText, analysis, proposals, changeOrders, preferences]);

  // Persist BYOK key ONLY in sessionStorage
  useEffect(() => {
    if (apiKey) sessionStorage.setItem(BYOK_STORAGE_KEY, apiKey);
    else sessionStorage.removeItem(BYOK_STORAGE_KEY);
  }, [apiKey]);

  const captureSnapshot = useCallback((): DraftSnapshot => ({
    activePresetId,
    rawText,
    analysis,
    proposals,
    changeOrders,
    preferences,
  }), [activePresetId, rawText, analysis, proposals, changeOrders, preferences]);

  const handleUndo = useCallback(() => {
    setUndoSnapshot((snap) => {
      if (!snap) return null;
      setActivePresetId(snap.activePresetId);
      setRawText(snap.rawText);
      setAnalysis(snap.analysis);
      setProposals(snap.proposals);
      setChangeOrders(snap.changeOrders);
      setPreferences(snap.preferences);
      pushToast('Restored previous draft state.', 'success');
      return null;
    });
  }, [pushToast]);

  const runAnalysis = async (text = rawText, targetMode = mode) => {
    setAnalyzing(true);
    try {
      const res = await analyzeRequest(text, { mode: targetMode, provider, model, apiKey });
      setUndoSnapshot(captureSnapshot());
      setAnalysis(res.analysis);
      setProposals([]);
      if (res.fallbackNotice) {
        pushToast(res.fallbackNotice, 'warning');
      } else if (targetMode === 'local') {
        pushToast('Analyzed locally — zero network calls.', 'success');
      } else {
        pushToast(`Analyzed with ${targetMode.toUpperCase()} + 3-tier quote guardrail.`, 'success');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadPreset = (presetId: string, jumpToWorkspace = false) => {
    const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setUndoSnapshot(captureSnapshot());
    setActivePresetId(preset.id);
    setRawText(preset.request);
    setAnalysis(runLocalAnalysis(preset.request));
    setProposals([]);
    setChangeOrders([]);
    setPreferences((prev) => ({
      ...prev,
      customBriefOverride: undefined,
      customQuestionsOverride: undefined,
    }));
    setActiveTab('audit');
    if (jumpToWorkspace) {
      setView('workspace');
    } else {
      pushToast(`Loaded "${preset.shortLabel}" preset.`, 'info', {
        label: 'Undo',
        onAction: handleUndo,
      });
    }
  };

  const handleResetDraft = () => {
    const prevSnap = captureSnapshot();
    setUndoSnapshot(prevSnap);
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    const preset = SAMPLE_PRESETS[0];
    setActivePresetId(preset.id);
    setRawText(preset.request);
    setAnalysis(runLocalAnalysis(preset.request));
    setProposals([]);
    setChangeOrders([]);
    setPreferences(DEFAULT_PREFERENCES);
    setActiveTab('audit');
    pushToast('Draft reset to Preset 1.', 'info', {
      label: 'Undo',
      onAction: () => {
        setActivePresetId(prevSnap.activePresetId);
        setRawText(prevSnap.rawText);
        setAnalysis(prevSnap.analysis);
        setProposals(prevSnap.proposals);
        setChangeOrders(prevSnap.changeOrders);
        setPreferences(prevSnap.preferences);
        setUndoSnapshot(null);
        pushToast('Reset undone — draft restored.', 'success');
      },
    });
  };

  const handleUpdateItemTitle = (id: string, title: string) => {
    setAnalysis((prev) => {
      const nextItems = prev.items.map((i) =>
        i.id === id ? { ...i, title, userEdited: true } : i
      );
      return {
        ...prev,
        items: nextItems,
        clarityScore: computeClarityScore(nextItems),
      };
    });
  };

  const handleUpdateItemOwner = (id: string, owner?: SlotOwner) => {
    setAnalysis((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, owner } : i)),
    }));
  };

  const handleToggleBlocksKickoff = (id: string) => {
    setAnalysis((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === id ? { ...i, blocksKickoff: !i.blocksKickoff } : i
      ),
    }));
  };

  const handleTestGuardrail = () => {
    setUndoSnapshot(captureSnapshot());
    setAnalysis((prev) => {
      const injectedItems = prev.items.map((item) =>
        item.slot === 'deadline'
          ? {
              ...item,
              status: 'confirmed' as const,
              title: 'Deliver by next month with 10 free revisions',
              sourceQuote: 'deliver by next month with 10 free revisions',
              quoteOrigin: 'initial' as const,
              userEdited: false,
            }
          : item
      );
      const { verifiedItems, log, report } = verifyScopeItems(
        injectedItems,
        prev.originalText,
        prev.replyText
      );
      return {
        ...prev,
        items: verifiedItems,
        verificationLog: log,
        verificationReport: report,
        clarityScore: computeClarityScore(verifiedItems),
      };
    });
    setGuardrailPulseId((n) => n + 1);
    setVerifyOpen(true);
    pushToast(
      'Guardrail caught synthetic fake quote and downgraded Deadline to To be confirmed!',
      'warning'
    );
  };

  const handleLoadFullDemo = () => {
    setUndoSnapshot(captureSnapshot());
    const preset = SAMPLE_PRESETS[1];
    const base = runLocalAnalysis(preset.request, preset.sampleReply);
    const diff = generateReplyDiff(base.items, preset.sampleReply);

    setActivePresetId(preset.id);
    setRawText(preset.request);
    setAnalysis(base);
    setProposals(diff);
    setChangeOrders([]);
    setActiveTab('resync');
    pushToast(
      `Loaded "${preset.shortLabel}" demo with sample client reply & ${diff.length} diff proposals ready!`,
      'success'
    );
  };

  const handleSelectPreviewOption = (forkId: string, optionId: string) => {
    const targetFork = analysis.scopeForks.find((f) => f.id === forkId);
    // Invariant: preview selection NEVER changes ScopeItem.status to 'confirmed'
    setAnalysis((prev) => ({
      ...prev,
      scopeForks: prev.scopeForks.map((f) =>
        f.id === forkId ? { ...f, selectedPreviewOptionId: optionId } : f
      ),
    }));

    if (targetFork) {
      const updatedCos = syncChangeOrderForFork(changeOrders, targetFork, optionId);
      if (updatedCos.length > changeOrders.length) {
        pushToast('High-Effort option drafted a sequential Change Order (CO).', 'warning');
      }
      setChangeOrders(updatedCos);
    }
  };

  const handleUpdateCustomNote = (forkId: string, note: string) => {
    setAnalysis((prev) => ({
      ...prev,
      scopeForks: prev.scopeForks.map((f) => (f.id === forkId ? { ...f, customNote: note } : f)),
    }));
  };

  const handleGenerateDiff = () => {
    const diff = generateReplyDiff(analysis.items, analysis.replyText);
    setProposals(diff);
    if (diff.length === 0) {
      pushToast('No new verified updates or conflicts found in the reply.', 'info');
    } else {
      const conflicts = diff.filter((d) => d.kind === 'conflict').length;
      pushToast(
        `Generated ${diff.length} verified proposal${diff.length === 1 ? '' : 's'}${
          conflicts > 0 ? ` (${conflicts} conflict flagged)` : ''
        }.`,
        conflicts > 0 ? 'warning' : 'success'
      );
    }
  };

  const applyApproval = (proposalId: string, approve: boolean) => {
    const target = proposals.find((p) => p.id === proposalId);
    if (!target) return;

    setUndoSnapshot(captureSnapshot());
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, approved: approve } : p))
    );
    if (!approve) return;

    setAnalysis((prev) => {
      const nextItems = prev.items.map((item) =>
        item.id === target.itemId
          ? {
              ...item,
              status: target.proposedStatus,
              title: target.proposedTitle,
              sourceQuote: target.replyQuote,
              quoteOrigin: 'reply' as const,
              matchType: target.matchType,
              similarity: target.similarity,
              rationale:
                target.kind === 'conflict'
                  ? 'Approved conflict update from verified client reply.'
                  : 'Approved from verified client reply.',
              userEdited: false,
            }
          : item
      );
      const nextDeliverables = nextItems.map((i) => ({
        id: `del-${i.slot}`,
        slot: i.slot,
        text:
          i.status === 'confirmed'
            ? `${SLOT_LABELS[i.slot]}: ${i.title}`
            : `${SLOT_LABELS[i.slot]}: To be confirmed with client`,
        included: true,
        status: i.status,
      }));
      return {
        ...prev,
        items: nextItems,
        deliverables: nextDeliverables,
        clarityScore: computeClarityScore(nextItems),
      };
    });

    if (target.triggersChangeOrder) {
      setChangeOrders((prev) => upsertChangeOrderForConflict(prev, target));
      pushToast('Approved scope expansion — sequential Change Order drafted.', 'warning');
    }
  };

  const handleDraftChangeOrderFromProposal = (proposal: DiffProposal) => {
    setUndoSnapshot(captureSnapshot());
    setChangeOrders((prev) => {
      const next = upsertChangeOrderForConflict(prev, proposal);
      const created = next[next.length - 1];
      if (next.length > prev.length && created) {
        pushToast(`Drafted ${created.id} from conflict — review & copy before starting work.`, 'warning');
      }
      return next;
    });
    setActiveTab('co');
  };

  const handleApproveAll = () => {
    const pending = proposals.filter((p) => p.approved === null);
    if (pending.length === 0) return;
    setUndoSnapshot(captureSnapshot());
    pending.forEach((p) => applyApproval(p.id, true));
    pushToast(`Approved ${pending.length} verified reply updates.`, 'success');
  };

  const handleExitShareView = () => {
    if (window.location.hash.startsWith('#brief=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setSharedPayload(null);
    setView('workspace');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const verifiedCount =
    analysis.verificationReport.exactCount +
    analysis.verificationReport.normalizedCount +
    analysis.verificationReport.fuzzyCount;
  const rejectedCount = analysis.verificationReport.rejectedCount;
  const pendingConflicts = proposals.filter((p) => p.kind === 'conflict' && p.approved === null).length;

  const auditDone = analysis.originalText.trim().length > 0;
  const forksDone =
    analysis.scopeForks.length === 0 ||
    analysis.scopeForks.some((f) => Boolean(f.selectedPreviewOptionId));
  const resyncDone = proposals.some((p) => p.approved === true);

  const tabs: Array<{
    id: WorkspaceTabId;
    label: string;
    shortLabel: string;
    icon: typeof ClipboardCheck;
    badge?: number;
  }> = [
    { id: 'audit', label: 'Audit', shortLabel: 'Audit', icon: ClipboardCheck },
    {
      id: 'forks',
      label: `Scope Forks (${analysis.scopeForks.length})`,
      shortLabel: 'Forks',
      icon: GitFork,
    },
    {
      id: 'resync',
      label: 'Reply Re-Sync',
      shortLabel: 'Re-Sync',
      icon: MessageSquareReply,
      badge: proposals.filter((p) => p.approved === null).length || undefined,
    },
    {
      id: 'co',
      label: `Change Order (${changeOrders.length})`,
      shortLabel: 'CO-01',
      icon: FilePlus2,
    },
    { id: 'export', label: 'Export & Share', shortLabel: 'Export', icon: FileText },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="desk-canvas min-h-screen w-full max-w-[100vw] overflow-x-clip text-slate-900">
        <AnimatePresence mode="wait">
          {view === 'share' && sharedPayload ? (
            <ClientShareView
              key="share-view"
              payload={sharedPayload}
              onExitToApp={handleExitShareView}
              onNotify={pushToast}
            />
          ) : view === 'landing' ? (
            <LandingPage
              key="landing-view"
              theme={theme}
              onToggleTheme={toggleTheme}
              onStartWorkspace={(presetId) => {
                if (presetId) {
                  handleLoadPreset(presetId, true);
                } else {
                  setView('workspace');
                }
              }}
            />
          ) : (
            <motion.div
              key="workspace-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full min-w-0"
            >
              <Header
                clarityScore={analysis.clarityScore}
                mode={mode}
                onModeChange={(nextMode) => {
                  setMode(nextMode);
                  if (nextMode !== 'local') {
                    pushToast(
                      nextMode === 'byok'
                        ? 'BYOK selected — add your key in Settings (sessionStorage only). Falls back to Local Mode on errors.'
                        : 'Proxy mode selected — calls /api/analyze with graceful fallback to Local Mode.',
                      'info'
                    );
                  }
                }}
                activePresetId={activePresetId}
                onLoadPreset={(id) => handleLoadPreset(id)}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenVerification={() => setVerifyOpen(true)}
                onBackToLanding={() => setView('landing')}
                theme={theme}
                onToggleTheme={toggleTheme}
                onSetTheme={setTheme}
                canUndo={Boolean(undoSnapshot)}
                onUndo={handleUndo}
                onResetDraft={handleResetDraft}
                rejectedCount={rejectedCount}
                verifiedCount={verifiedCount}
              />

              {/* Split-Pane Sticky Workspace: 40% Source / 60% Tabbed Panels */}
              <main className="mx-auto grid w-full max-w-[1440px] min-w-0 gap-4 px-3 py-4 sm:gap-5 sm:px-4 sm:py-5 lg:grid-cols-12">
                <div className="no-print min-w-0 lg:col-span-5">
                  <SourcePanel
                    text={rawText}
                    analyzedText={analysis.originalText}
                    onChange={setRawText}
                    onAnalyze={() => void runAnalysis(rawText, mode)}
                    onClear={() => {
                      setUndoSnapshot(captureSnapshot());
                      setRawText('');
                      setAnalysis(runLocalAnalysis(''));
                      setProposals([]);
                      setChangeOrders([]);
                      pushToast('Cleared draft.', 'info', {
                        label: 'Undo',
                        onAction: handleUndo,
                      });
                    }}
                    onLoadPreset={(id) => handleLoadPreset(id)}
                    items={analysis.items}
                    redFlags={analysis.redFlags}
                    highlightedItemId={highlightedItemId}
                    analyzing={analyzing}
                  />
                </div>

                <div className="min-w-0 lg:col-span-7">
                  {/* Compact Judge Flow Stepper + 1-Click Undo / Reset */}
                  <JudgeFlowStepper
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                    auditDone={auditDone}
                    forksDone={forksDone}
                    resyncDone={resyncDone}
                    pendingConflicts={pendingConflicts}
                    changeOrderCount={changeOrders.length}
                    canUndo={Boolean(undoSnapshot)}
                    onUndo={handleUndo}
                    onResetDraft={handleResetDraft}
                  />

                  {/* Tactile Segmented Workspace Navigation — strictly single-line scrollable on mobile */}
                  <nav
                    aria-label="Workspace sections"
                    className="no-print skeuo-well no-scrollbar mb-4 flex w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl p-1.5 whitespace-nowrap"
                  >
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative inline-flex shrink-0 flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition-colors sm:flex-1 sm:px-2.5 ${
                            active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="workspace-tab-slider"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                              className="skeuo-pill-active absolute inset-0 rounded-xl"
                            />
                          )}
                          <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                          <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                          <span className="relative z-10 sm:hidden">{tab.shortLabel}</span>
                          {tab.badge && (
                            <span className="relative z-10 rounded-full bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>

                  {/* Panel Content Swaps */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="min-w-0"
                    >
                      {activeTab === 'audit' && (
                        <AuditPanel
                          items={analysis.items}
                          clarityScore={analysis.clarityScore}
                          redFlags={analysis.redFlags}
                          scopeCreepRisk={analysis.scopeCreepRisk}
                          verificationReport={analysis.verificationReport}
                          guardrailPulseId={guardrailPulseId}
                          onHighlightItem={setHighlightedItemId}
                          onUpdateItemTitle={handleUpdateItemTitle}
                          onUpdateItemOwner={handleUpdateItemOwner}
                          onToggleBlocksKickoff={handleToggleBlocksKickoff}
                          onTestGuardrail={handleTestGuardrail}
                          onLoadFullDemo={handleLoadFullDemo}
                          onOpenVerification={() => setVerifyOpen(true)}
                        />
                      )}

                      {activeTab === 'forks' && (
                        <ScopeForksPanel
                          forks={analysis.scopeForks}
                          onSelectPreviewOption={handleSelectPreviewOption}
                          onUpdateCustomNote={handleUpdateCustomNote}
                          onGoToChangeOrders={() => setActiveTab('co')}
                        />
                      )}

                      {activeTab === 'resync' && (
                        <ReplyResyncPanel
                          replyText={analysis.replyText}
                          onReplyChange={(replyText) =>
                            setAnalysis((prev) => ({ ...prev, replyText }))
                          }
                          onLoadSampleReply={() => {
                            const preset =
                              SAMPLE_PRESETS.find((p) => p.id === activePresetId) ??
                              SAMPLE_PRESETS[0];
                            setAnalysis((prev) => ({ ...prev, replyText: preset.sampleReply }));
                          }}
                          onGenerateDiff={handleGenerateDiff}
                          proposals={proposals}
                          changeOrders={changeOrders}
                          onApprove={(id) => applyApproval(id, true)}
                          onReject={(id) => applyApproval(id, false)}
                          onApproveAll={handleApproveAll}
                          onDraftChangeOrderFromProposal={handleDraftChangeOrderFromProposal}
                          onJumpToChangeOrders={() => setActiveTab('co')}
                        />
                      )}

                      {activeTab === 'co' && (
                        <ChangeOrderPanel
                          changeOrders={changeOrders}
                          revisionsUsed={preferences.revisionsUsed ?? 0}
                          revisionCap={preferences.revisionCap}
                          onChangeRevisionsUsed={(revisionsUsed) =>
                            setPreferences((prev) => ({ ...prev, revisionsUsed }))
                          }
                          onAddManual={() => {
                            setUndoSnapshot(captureSnapshot());
                            const next = createManualChangeOrder(changeOrders);
                            setChangeOrders((prev) => [...prev, next]);
                            pushToast(`Created ${next.id}.`, 'success');
                          }}
                          onUpdate={(id, patch) =>
                            setChangeOrders((prev) =>
                              prev.map((co) => (co.id === id ? { ...co, ...patch } : co))
                            )
                          }
                          onDelete={(id) => {
                            setUndoSnapshot(captureSnapshot());
                            setChangeOrders((prev) => prev.filter((co) => co.id !== id));
                            pushToast(`Deleted ${id}.`, 'info', {
                              label: 'Undo',
                              onAction: handleUndo,
                            });
                          }}
                          onNotify={pushToast}
                        />
                      )}

                      {activeTab === 'export' && (
                        <ExportPanel
                          analysis={analysis}
                          preferences={preferences}
                          changeOrders={changeOrders}
                          onUpdatePreferences={(patch) =>
                            setPreferences((prev) => ({ ...prev, ...patch }))
                          }
                          onToggleDeliverable={(id) =>
                            setAnalysis((prev) => ({
                              ...prev,
                              deliverables: prev.deliverables.map((d) =>
                                d.id === id ? { ...d, included: !d.included } : d
                              ),
                            }))
                          }
                          onEditDeliverableText={(id, text) =>
                            setAnalysis((prev) => ({
                              ...prev,
                              deliverables: prev.deliverables.map((d) =>
                                d.id === id ? { ...d, text } : d
                              ),
                            }))
                          }
                          onAddDeliverable={(text) =>
                            setAnalysis((prev) => ({
                              ...prev,
                              deliverables: [
                                ...prev.deliverables,
                                {
                                  id: `del-custom-${Date.now()}`,
                                  slot: 'features',
                                  text,
                                  included: true,
                                  status: 'confirmed',
                                },
                              ],
                            }))
                          }
                          onDeleteDeliverable={(id) =>
                            setAnalysis((prev) => ({
                              ...prev,
                              deliverables: prev.deliverables.filter((d) => d.id !== id),
                            }))
                          }
                          onNotify={pushToast}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </main>

              <SettingsDrawer
                open={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                provider={provider}
                onProviderChange={setProvider}
                model={model}
                onModelChange={setModel}
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
                onResetDraft={handleResetDraft}
              />

              <VerificationDrawer
                open={verifyOpen}
                onClose={() => setVerifyOpen(false)}
                report={analysis.verificationReport}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <ToastStack
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </div>
    </MotionConfig>
  );
}
