import type { ScopeForkOption, ScopeSlotKey } from '../types/brief';

export interface VagueTermRule {
  term: string;
  slot: ScopeSlotKey;
  priority: 'P1' | 'P2' | 'P3';
  question: string;
  options: ScopeForkOption[];
}

export interface RedFlagRule {
  phrase: string;
  severity: 'Medium' | 'High';
  warning: string;
  recommendedGuard: string;
}

export interface OutOfScopeItem {
  id: string;
  label: string;
  description: string;
}

export const OUT_OF_SCOPE_OPTIONS: OutOfScopeItem[] = [
  {
    id: 'domain_hosting',
    label: 'Domain / Hosting',
    description: 'Domain registration fees, paid hosting tiers, and DNS billing.',
  },
  {
    id: 'copywriting',
    label: 'Copywriting',
    description: 'Writing brand messaging, product descriptions, or legal pages from scratch.',
  },
  {
    id: 'logo_branding',
    label: 'Logo / Branding',
    description: 'Logo creation, brand guidelines, illustration packs, or custom typography licenses.',
  },
  {
    id: 'seo',
    label: 'SEO',
    description: 'Ongoing keyword strategy, backlinks, analytics funnels, and search ranking guarantees.',
  },
  {
    id: 'post_launch_support',
    label: 'Post-launch support',
    description: 'Ongoing maintenance, content edits, or feature requests after handover sign-off.',
  },
];

export const RED_FLAG_RULES: RedFlagRule[] = [
  {
    phrase: 'should only take a minute',
    severity: 'High',
    warning: 'Underestimates design, implementation, and QA time; hides unbudgeted effort.',
    recommendedGuard: 'Quote exact hours or defer to a signed Change Order (CO-01).',
  },
  {
    phrase: 'quick tweak',
    severity: 'Medium',
    warning: 'Informal label often used for unbounded edits outside revision rounds.',
    recommendedGuard: 'Tie tweaks strictly to the Hard Revision Cap (1 / 2 / 3 rounds).',
  },
  {
    phrase: 'just a small change',
    severity: 'Medium',
    warning: 'Small visual changes can trigger cascading layout, mobile, or backend rework.',
    recommendedGuard: 'Log separately once initial scope is locked.',
  },
  {
    phrase: 'reasonable revisions',
    severity: 'High',
    warning: 'Subjective phrase that frequently expands into unlimited unpaid redesign loops.',
    recommendedGuard: 'Replace with a fixed numeric cap (1, 2, or 3 revision rounds).',
  },
  {
    phrase: 'figure out the rest later',
    severity: 'High',
    warning: 'Leaves core scope undefined at kickoff, guaranteeing late-stage disagreement.',
    recommendedGuard: 'Mark unresolved sections "To be confirmed" and stop work before guessing.',
  },
  {
    phrase: 'can we also add',
    severity: 'High',
    warning: 'Signals live scope expansion beyond the original agreed deliverable list.',
    recommendedGuard: 'Issue a sequential Change Order before starting the added task.',
  },
  {
    phrase: 'flexible',
    severity: 'Medium',
    warning: 'Ambiguous deadline or budget flexibility can delay feedback or shift targets.',
    recommendedGuard: 'Pin a target review date and feedback window in writing.',
  },
];

export const VAGUE_TERMS: VagueTermRule[] = [
  {
    term: 'modern',
    slot: 'features',
    priority: 'P1',
    question: 'What visual and interaction style should "modern" mean for this build?',
    options: [
      {
        id: 'modern-a',
        label: 'A. Clean & minimal',
        summary: 'Fast typography-led layout with standard sections and no heavy animations.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Responsive minimalist layout', 'Standard hover transitions'],
      },
      {
        id: 'modern-b',
        label: 'B. Editorial with subtle motion',
        summary: 'Bespoke section rhythm, scroll reveals, and refined micro-interactions.',
        effortDelta: 'Medium',
        timelineNote: '+3–5 days',
        deliverableImpact: ['Custom motion choreography', 'Design token system'],
      },
      {
        id: 'modern-c',
        label: 'C. Bold animated / interactive',
        summary: 'High-impact hero transitions, interactive showcases, or 3D/canvas effects.',
        effortDelta: 'High',
        timelineNote: '+7+ days',
        deliverableImpact: ['Custom animation engine', 'Performance optimization pass'],
      },
    ],
  },
  {
    term: 'simple',
    slot: 'pages',
    priority: 'P1',
    question: 'How many pages or sections should "simple" include?',
    options: [
      {
        id: 'simple-a',
        label: 'A. Single scrolling page',
        summary: 'One landing page with Hero, About, Services/Menu, and Contact.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['1 single-page layout (4–5 sections)'],
      },
      {
        id: 'simple-b',
        label: 'B. 3–5 standard pages',
        summary: 'Home, About, Services/Catalog, Contact, and FAQ/Policy.',
        effortDelta: 'Medium',
        timelineNote: '+2–4 days',
        deliverableImpact: ['Navigation router', '3–5 responsive page templates'],
      },
      {
        id: 'simple-c',
        label: 'C. Full multi-page site with CMS',
        summary: 'Editable pages, blog/updates, or dynamic collections.',
        effortDelta: 'High',
        timelineNote: '+6+ days',
        deliverableImpact: ['CMS schema & admin setup', 'Dynamic page templates'],
      },
    ],
  },
  {
    term: 'clean',
    slot: 'features',
    priority: 'P2',
    question: 'Does "clean" mean visual spacing only, or strict accessibility and performance benchmarks?',
    options: [
      {
        id: 'clean-a',
        label: 'A. Clean visual spacing only',
        summary: 'Balanced whitespace, readable fonts, uncluttered navigation.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Clean UI layout polish'],
      },
      {
        id: 'clean-b',
        label: 'B. Clean UI + WCAG AA & Lighthouse 90+',
        summary: 'Verified contrast, keyboard navigation, and image optimization.',
        effortDelta: 'Medium',
        timelineNote: '+2 days',
        deliverableImpact: ['Accessibility audit report', 'Performance optimization'],
      },
    ],
  },
  {
    term: 'professional',
    slot: 'features',
    priority: 'P2',
    question: 'What concrete standard makes this feel "professional" to your audience?',
    options: [
      {
        id: 'prof-a',
        label: 'A. Curated template polish',
        summary: 'Structured grid, cohesive fonts, and mobile-first styling.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Branded template polish'],
      },
      {
        id: 'prof-b',
        label: 'B. Custom design system & trust assets',
        summary: 'Custom component styling, testimonial blocks, and case-study cards.',
        effortDelta: 'Medium',
        timelineNote: '+2–3 days',
        deliverableImpact: ['Custom component kit', 'Social-proof sections'],
      },
      {
        id: 'prof-c',
        label: 'C. Full brand overhaul + bespoke visuals',
        summary: 'Brand direction, custom illustrations, and art-directed imagery.',
        effortDelta: 'High',
        timelineNote: '+6+ days',
        deliverableImpact: ['Bespoke brand direction & visuals'],
      },
    ],
  },
  {
    term: 'minimal',
    slot: 'pages',
    priority: 'P2',
    question: 'For "minimal", how sparse should the page count and content density be?',
    options: [
      {
        id: 'min-a',
        label: 'A. 1 ultra-focused page',
        summary: 'Tight hero, concise value proposition, and a single primary CTA.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Single focused minimal page'],
      },
      {
        id: 'min-b',
        label: 'B. 3 uncluttered pages',
        summary: 'Home, Work/About, and Contact with generous whitespace.',
        effortDelta: 'Medium',
        timelineNote: '+2 days',
        deliverableImpact: ['3 minimal templates'],
      },
    ],
  },
  {
    term: 'fast',
    slot: 'deadline',
    priority: 'P1',
    question: 'Does "fast" mean quick delivery date, fast page load speed, or both?',
    options: [
      {
        id: 'fast-a',
        label: 'A. Standard 2-week build + optimized assets',
        summary: 'Compressed images and clean static bundle without rush fees.',
        effortDelta: 'Low',
        timelineNote: '10–14 days',
        deliverableImpact: ['Static optimized production build'],
      },
      {
        id: 'fast-b',
        label: 'B. 5–7 day sprint + Core Web Vitals tuning',
        summary: 'Accelerated delivery with explicit speed audit.',
        effortDelta: 'Medium',
        timelineNote: '5–7 days',
        deliverableImpact: ['Speed audit + accelerated launch'],
      },
      {
        id: 'fast-c',
        label: 'C. Rush 48–72 hour launch',
        summary: 'Express MVP scope only; requires final copy upfront.',
        effortDelta: 'High',
        timelineNote: '2–3 days',
        deliverableImpact: ['Express rush launch MVP'],
      },
    ],
  },
  {
    term: 'quickly',
    slot: 'deadline',
    priority: 'P1',
    question: 'What exact calendar date defines "quickly"?',
    options: [
      {
        id: 'quick-a',
        label: 'A. Standard sprint (2 weeks)',
        summary: 'Allows proper design review, mobile QA, and revision round.',
        effortDelta: 'Low',
        timelineNote: '10–14 days',
        deliverableImpact: ['Design preview + full QA cycle'],
      },
      {
        id: 'quick-b',
        label: 'B. Accelerated (5–7 days)',
        summary: 'Narrow scope using pre-approved templates and fast feedback.',
        effortDelta: 'Medium',
        timelineNote: '5–7 days',
        deliverableImpact: ['Template-accelerated build'],
      },
      {
        id: 'quick-c',
        label: 'C. Urgent rush (48–72 hours)',
        summary: 'Launch-ready core page only; rush fee typically applies.',
        effortDelta: 'High',
        timelineNote: '2–3 days',
        deliverableImpact: ['Express single-page MVP only'],
      },
    ],
  },
  {
    term: 'asap',
    slot: 'deadline',
    priority: 'P1',
    question: 'When is your hard launch date for "ASAP"?',
    options: [
      {
        id: 'asap-a',
        label: 'A. Flexible within 2–3 weeks',
        summary: 'Standard kickoff once content and scope are approved.',
        effortDelta: 'Low',
        timelineNote: '14–21 days',
        deliverableImpact: ['Standard milestone schedule'],
      },
      {
        id: 'asap-b',
        label: 'B. Within 1 week',
        summary: 'Single landing page with one focused revision cycle.',
        effortDelta: 'Medium',
        timelineNote: '5–7 days',
        deliverableImpact: ['1 revision cycle included'],
      },
      {
        id: 'asap-c',
        label: 'C. Within 48–72 hours',
        summary: 'Strict MVP launch; requires final copy & logo immediately.',
        effortDelta: 'High',
        timelineNote: '2–3 days',
        deliverableImpact: ['Express launch deployment'],
      },
    ],
  },
  {
    term: 'urgent',
    slot: 'deadline',
    priority: 'P1',
    question: 'What is the hard deadline driving this "urgent" request?',
    options: [
      {
        id: 'urgent-a',
        label: 'A. 5–7 days',
        summary: 'Focused core launch with daily async feedback.',
        effortDelta: 'Medium',
        timelineNote: '5–7 days',
        deliverableImpact: ['Focused launch milestone'],
      },
      {
        id: 'urgent-b',
        label: 'B. 24–72 hours (rush)',
        summary: 'Immediate priority slot; secondary pages pushed to Phase 2.',
        effortDelta: 'High',
        timelineNote: '1–3 days',
        deliverableImpact: ['Rush slot MVP launch'],
      },
    ],
  },
  {
    term: 'soon',
    slot: 'deadline',
    priority: 'P2',
    question: 'Which specific week or date should we anchor to "soon"?',
    options: [
      {
        id: 'soon-a',
        label: 'A. Next 2–3 weeks',
        summary: 'Comfortable pacing with full mobile QA.',
        effortDelta: 'Low',
        timelineNote: '14–21 days',
        deliverableImpact: ['Standard delivery plan'],
      },
      {
        id: 'soon-b',
        label: 'B. End of next week',
        summary: 'Requires locked copy and fast client review.',
        effortDelta: 'Medium',
        timelineNote: '7–10 days',
        deliverableImpact: ['Locked feedback checkpoints'],
      },
    ],
  },
  {
    term: 'affordable',
    slot: 'definition_of_done',
    priority: 'P1',
    question: 'To keep the build "affordable", which trade-off fits best?',
    options: [
      {
        id: 'afford-a',
        label: 'A. Hosted starter template (e.g., Shopify / Carrd)',
        summary: 'Lowest upfront cost; minor brand customization.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Configured third-party store theme'],
      },
      {
        id: 'afford-b',
        label: 'B. Custom frontend + payment links',
        summary: 'Higher design polish using free-tier hosting and hosted checkout.',
        effortDelta: 'Medium',
        timelineNote: '+4–6 days',
        deliverableImpact: ['Custom storefront UI + payment links'],
      },
      {
        id: 'afford-c',
        label: 'C. Custom storefront + full cart & admin',
        summary: 'Higher build effort with order tracking and CMS controls.',
        effortDelta: 'High',
        timelineNote: '+8+ days',
        deliverableImpact: ['Custom cart, auth & order dashboard'],
      },
    ],
  },
  {
    term: 'cheap',
    slot: 'definition_of_done',
    priority: 'P1',
    question: 'What scope trade-off keeps this project within a tight budget?',
    options: [
      {
        id: 'cheap-a',
        label: 'A. Pre-built single-page starter',
        summary: 'No custom backend, fixed layout sections, 1 revision.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Single-page starter launch'],
      },
      {
        id: 'cheap-b',
        label: 'B. Phased v1 + v2 roadmap',
        summary: 'Ship core MVP now; schedule extra features for Phase 2.',
        effortDelta: 'Medium',
        timelineNote: '+2–4 days',
        deliverableImpact: ['MVP launch + Phase 2 backlog'],
      },
    ],
  },
  {
    term: 'best',
    slot: 'definition_of_done',
    priority: 'P3',
    question: 'Which measurable outcome defines "best" for final sign-off?',
    options: [
      {
        id: 'best-a',
        label: 'A. Visually approved + mobile ready',
        summary: 'Zero broken links or layout shifts on phone and desktop.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Visual QA checklist'],
      },
      {
        id: 'best-b',
        label: 'B. Conversion-tuned with analytics & A/B copy slots',
        summary: 'Includes event tracking and CTA optimization review.',
        effortDelta: 'Medium',
        timelineNote: '+2–3 days',
        deliverableImpact: ['Analytics event setup'],
      },
    ],
  },
  {
    term: 'nice',
    slot: 'features',
    priority: 'P3',
    question: 'What visual references or finish level capture "nice"?',
    options: [
      {
        id: 'nice-a',
        label: 'A. Clean standard styling',
        summary: 'Crisp typography, spacing, and balanced neutral palette.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Polished standard styling'],
      },
      {
        id: 'nice-b',
        label: 'B. Elevated tactile polish with micro-transitions',
        summary: 'Bespoke shadows, icons, and hover/press states.',
        effortDelta: 'Medium',
        timelineNote: '+2 days',
        deliverableImpact: ['Bespoke UI polish pass'],
      },
    ],
  },
  {
    term: 'awesome',
    slot: 'features',
    priority: 'P2',
    question: 'What specific experience would make the result feel "awesome" on launch day?',
    options: [
      {
        id: 'awesome-a',
        label: 'A. Crisp layout + fast mobile speed',
        summary: 'Clean modern aesthetic that loads instantaneously.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Fast responsive experience'],
      },
      {
        id: 'awesome-b',
        label: 'B. Signature interactive hero & animations',
        summary: 'Memorable first impression tailored to the brand.',
        effortDelta: 'High',
        timelineNote: '+5+ days',
        deliverableImpact: ['Custom animated hero module'],
      },
    ],
  },
  {
    term: 'scalable',
    slot: 'features',
    priority: 'P2',
    question: 'What level of growth should "scalable" support on day one?',
    options: [
      {
        id: 'scale-a',
        label: 'A. Static site / serverless hosting (up to 100k visits)',
        summary: 'Zero-ops CDN deployment with modular components.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Modular CDN-ready architecture'],
      },
      {
        id: 'scale-b',
        label: 'B. CMS + reusable component library',
        summary: 'Non-technical team can add pages and content easily.',
        effortDelta: 'Medium',
        timelineNote: '+3–5 days',
        deliverableImpact: ['Headless CMS integration'],
      },
      {
        id: 'scale-c',
        label: 'C. Database, API & multi-user auth',
        summary: 'Full application backend with role permissions and billing.',
        effortDelta: 'High',
        timelineNote: '+10+ days',
        deliverableImpact: ['Scalable backend architecture'],
      },
    ],
  },
  {
    term: 'user-friendly',
    slot: 'definition_of_done',
    priority: 'P2',
    question: 'How will we measure and sign off on "user-friendly"?',
    options: [
      {
        id: 'ux-a',
        label: 'A. Mobile-responsive & smooth key flows',
        summary: 'Tested on desktop and phone with zero broken flows.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Mobile + desktop QA checklist'],
      },
      {
        id: 'ux-b',
        label: 'B. Usability test with 3–5 real users',
        summary: 'Validate key tasks before final sign-off and handover.',
        effortDelta: 'Medium',
        timelineNote: '+2–3 days',
        deliverableImpact: ['User test findings & polish pass'],
      },
    ],
  },
  {
    term: 'dynamic',
    slot: 'features',
    priority: 'P1',
    question: 'Should "dynamic" mean animated visuals or live database-driven content?',
    options: [
      {
        id: 'dyn-a',
        label: 'A. Static data with smooth UI filters',
        summary: 'Client-side filtering/tabs without backend admin cost.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Interactive client-side views'],
      },
      {
        id: 'dyn-b',
        label: 'B. CMS-editable dynamic sections',
        summary: 'Update listings, text, or images without code edits.',
        effortDelta: 'Medium',
        timelineNote: '+3–4 days',
        deliverableImpact: ['CMS-powered content collections'],
      },
      {
        id: 'dyn-c',
        label: 'C. Real-time API / user dashboards',
        summary: 'Live state sync, authentication, and custom queries.',
        effortDelta: 'High',
        timelineNote: '+7+ days',
        deliverableImpact: ['Live API & data persistence'],
      },
    ],
  },
  {
    term: 'responsive',
    slot: 'features',
    priority: 'P3',
    question: 'Which device breakpoints must be verified before handover?',
    options: [
      {
        id: 'resp-a',
        label: 'A. Phone & Desktop',
        summary: 'Standard 390px mobile and 1440px desktop verification.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Mobile & desktop QA'],
      },
      {
        id: 'resp-b',
        label: 'B. Phone, Tablet & Wide Desktop',
        summary: 'Full breakpoint testing across 4+ viewports.',
        effortDelta: 'Medium',
        timelineNote: '+1 day',
        deliverableImpact: ['Cross-device layout matrix'],
      },
    ],
  },
  {
    term: 'interactive',
    slot: 'features',
    priority: 'P2',
    question: 'Which interactive elements are actually required for launch?',
    options: [
      {
        id: 'int-a',
        label: 'A. Hover states, accordions & tabs',
        summary: 'Crisp standard UI interactions with minimal risk.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Standard UI controls'],
      },
      {
        id: 'int-b',
        label: 'B. Calculators, quizzes, or custom filters',
        summary: 'Bespoke stateful widgets tied to business logic.',
        effortDelta: 'Medium',
        timelineNote: '+3–4 days',
        deliverableImpact: ['Custom interactive widget'],
      },
      {
        id: 'int-c',
        label: 'C. Scroll-linked storytelling / 3D scenes',
        summary: 'High-complexity motion requiring dedicated QA.',
        effortDelta: 'High',
        timelineNote: '+7+ days',
        deliverableImpact: ['Rich animation / 3D module'],
      },
    ],
  },
  {
    term: 'like ',
    slot: 'features',
    priority: 'P1',
    question: 'When referencing another brand ("like ..."), what specifically should we borrow?',
    options: [
      {
        id: 'like-a',
        label: 'A. Visual mood & whitespace only',
        summary: 'Similar calm layout hierarchy using your own brand assets.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Inspired layout rhythm only'],
      },
      {
        id: 'like-b',
        label: 'B. Layout rhythm + subtle scroll transitions',
        summary: 'Editorial storytelling pace and crisp product framing.',
        effortDelta: 'Medium',
        timelineNote: '+3–5 days',
        deliverableImpact: ['Scroll transition choreography'],
      },
      {
        id: 'like-c',
        label: 'C. Full bespoke flagship experience',
        summary: 'Custom video/canvas product tours and interactive storytelling.',
        effortDelta: 'High',
        timelineNote: '+10+ days',
        deliverableImpact: ['Flagship interactive showcase'],
      },
    ],
  },
  {
    term: 'similar to',
    slot: 'features',
    priority: 'P1',
    question: 'Which exact parts of the reference ("similar to ...") are in scope for v1?',
    options: [
      {
        id: 'sim-a',
        label: 'A. Color tone & section order only',
        summary: 'Lightweight homage without replicating custom features.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Inspired section structure'],
      },
      {
        id: 'sim-b',
        label: 'B. Specific UI flows (name 1–2 flows)',
        summary: 'Replicate key UX flows adapted to your brand.',
        effortDelta: 'Medium',
        timelineNote: '+3–5 days',
        deliverableImpact: ['Adapted reference UX flows'],
      },
      {
        id: 'sim-c',
        label: 'C. Feature-for-feature parity',
        summary: 'High-effort build requiring separate technical discovery.',
        effortDelta: 'High',
        timelineNote: '+10+ days',
        deliverableImpact: ['Full custom feature parity'],
      },
    ],
  },
];

export const DEFAULT_SLOT_FORKS: Record<ScopeSlotKey, { question: string; options: ScopeForkOption[] }> = {
  pages: {
    question: 'Which exact pages or screens are in scope for v1?',
    options: [
      {
        id: 'pages-a',
        label: 'A. 1 single scrolling page',
        summary: 'All core sections on a single page.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['1 single-page layout'],
      },
      {
        id: 'pages-b',
        label: 'B. 3–5 core pages',
        summary: 'Home, About, Work/Products, Contact, and one extra page.',
        effortDelta: 'Medium',
        timelineNote: '+2–4 days',
        deliverableImpact: ['Multi-page routing & layout'],
      },
      {
        id: 'pages-c',
        label: 'C. Custom sitemap (6+ pages)',
        summary: 'Provide a page list before final quoting.',
        effortDelta: 'High',
        timelineNote: '+5+ days',
        deliverableImpact: ['Custom sitemap architecture'],
      },
    ],
  },
  features: {
    question: 'Which core interactive features must work at launch?',
    options: [
      {
        id: 'feat-a',
        label: 'A. Informational only + Contact link',
        summary: 'Static content with email/WhatsApp CTA.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Static responsive site'],
      },
      {
        id: 'feat-b',
        label: 'B. Contact form / booking embed',
        summary: 'Lead capture with email notification.',
        effortDelta: 'Medium',
        timelineNote: '+1–2 days',
        deliverableImpact: ['Validated form integration'],
      },
      {
        id: 'feat-c',
        label: 'C. Cart, payments, or login',
        summary: 'Full transactional workflow requiring backend setup.',
        effortDelta: 'High',
        timelineNote: '+5+ days',
        deliverableImpact: ['Checkout / auth flow & testing'],
      },
    ],
  },
  content: {
    question: 'Who is providing the text copy, logo, and photos?',
    options: [
      {
        id: 'cont-a',
        label: 'A. Client provides final copy & images',
        summary: 'Builder plugs in approved assets before launch.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Asset integration only'],
      },
      {
        id: 'cont-b',
        label: 'B. Builder writes draft copy & sources stock photos',
        summary: 'Adds copywriting and media licensing/sourcing effort.',
        effortDelta: 'Medium',
        timelineNote: '+2–3 days',
        deliverableImpact: ['Draft copywriting + stock assets'],
      },
    ],
  },
  deadline: {
    question: 'What is the target launch date and feedback turnaround?',
    options: [
      {
        id: 'dead-a',
        label: 'A. Flexible (2–3 weeks)',
        summary: 'Standard milestone pace with 24–48h review windows.',
        effortDelta: 'Low',
        timelineNote: '14–21 days',
        deliverableImpact: ['Standard delivery schedule'],
      },
      {
        id: 'dead-b',
        label: 'B. Fixed date (1 week or less)',
        summary: 'Requires prompt feedback and locked scope.',
        effortDelta: 'High',
        timelineNote: '3–7 days',
        deliverableImpact: ['Accelerated milestone schedule'],
      },
    ],
  },
  definition_of_done: {
    question: 'What constitutes final approval and project handover?',
    options: [
      {
        id: 'dod-a',
        label: 'A. Live URL + hard cap of 2 revisions',
        summary: 'Deployed to Vercel/custom domain with code handover.',
        effortDelta: 'Low',
        timelineNote: '+0 days',
        deliverableImpact: ['Live deployment + revision cap'],
      },
      {
        id: 'dod-b',
        label: 'B. Live URL + handover video & QA checklist',
        summary: 'Includes walkthrough guide for editing content later.',
        effortDelta: 'Medium',
        timelineNote: '+1–2 days',
        deliverableImpact: ['Handover Loom/video + QA sheet'],
      },
    ],
  },
};

export const SLOT_PATTERNS: Record<ScopeSlotKey, RegExp[]> = {
  pages: [
    /\b(\d+\s*(?:-|\s)?pages?|single\s+(?:scrolling\s+)?page|landing page|home\s*page|about\s*page|contact\s*page|portfolio\s*site|e-?commerce\s*store|website|storefront|store|site)\b/i,
  ],
  features: [
    /\b(contact form|whatsapp order button|google maps|booking|checkout|razorpay|stripe|cart|payment(?:\s+links?)?|login|auth|search|filter|animations?|3d|cms|blog|menu section|menu|responsive|interactive)\b/i,
  ],
  content: [
    /\b(i'?ll send|i will provide|we(?:'ll| will) provide|we have|our logo|menu later|product photos|copy|photos|images|headshots|case studies|assets|you write|descriptions?|content)\b/i,
  ],
  deadline: [
    /\b(by next \w+|by \w+day(?:\s+morning)?|by \d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|in \d+\s*(?:days?|weeks?)|asap|quickly|urgent|soon|tomorrow|friday|monday|saturday|end of (?:the )?(?:week|month))\b/i,
  ],
  definition_of_done: [
    /\b(approved|sign-?off|deployed live|deployed|live on (?:our domain|vercel)|handover|\d+\s*round[s]?\s+of\s+revisions?|reasonable revisions?|done when|test order completes|user-friendly|ready to launch|mobile-friendly)\b/i,
  ],
};
