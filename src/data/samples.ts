export interface SamplePreset {
  id: string;
  shortLabel: string;
  label: string;
  category: string;
  request: string;
  sampleReply: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'modern-website',
    shortLabel: 'Website',
    label: '1. Vague Website',
    category: 'Agency / SMB',
    request:
      'Build a modern website quickly. Should only take a minute to adjust later with reasonable revisions.',
    sampleReply:
      'We need 4 pages (Home, Services, About, Contact) with a clean minimal look and a working contact form. I will provide the text copy and logo by tomorrow. Target launch is next Friday. Done when live on our domain and mobile-friendly with 2 rounds of revisions.',
  },
  {
    id: 'cafe-landing',
    shortLabel: 'Landing Page',
    label: '2. Cafe Landing Page',
    category: 'Local Business',
    request:
      "Need a simple landing page ASAP for our cafe launch, I'll send the menu later and we're flexible on the rest.",
    sampleReply:
      'Just 1 scrolling landing page with menu section, Google Maps location, and WhatsApp order button. Can we also add an online checkout? I will provide the final menu PDF and photos this Wednesday. Need it live by Saturday morning. Done when deployed live and working on phones.',
  },
  {
    id: 'apple-portfolio',
    shortLabel: 'Portfolio',
    label: '3. Portfolio Like Apple',
    category: 'Personal Brand',
    request:
      "Make a clean, minimal portfolio site like Apple's with a contact form by next Friday.",
    sampleReply:
      'Actually make it 6 pages instead of a small site, and launch by Wednesday instead of next Friday. I will provide 6 project case studies and headshots. Done when live on Vercel and approved after 1 revision round.',
  },
  {
    id: 'candle-store',
    shortLabel: 'E-Commerce',
    label: '4. Candle E-Commerce',
    category: 'Online Store',
    request:
      'Build an affordable e-commerce store for handmade candles, responsive, scalable, and user-friendly. Figure out the rest later.',
    sampleReply:
      'Storefront with 4 pages (Home, Shop catalog, Cart, Checkout) using Razorpay payment links. I will provide product photos and descriptions. Launch target is in 2 weeks. Done when a test order completes smoothly and approved after 2 revision rounds.',
  },
];
