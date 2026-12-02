// Projects shown on the unlisted /dashboard page.
// Stats for each are fetched from its GitHub Projects board by
// scripts/fetch-dashboard.mjs and saved to dashboard-stats.json.
//
// ownerType is "user" or "org"; number is the board's project number.

export const dashboardProjects = [
  {
    id: 'tradingbot',
    title: 'Tradingbot',
    description:
      'A Lumibot-based algorithmic trading stack that backtests strategies and runs them against Alpaca and Interactive Brokers. The goal is real strategies trading real money, promoted strictly from backtest to paper to live behind hard risk gates.',
    owner: 'Taggs',
    ownerType: 'user',
    number: 7,
  },
  {
    id: 'skyhunter',
    title: 'SkyHunter',
    description:
      'A first-person survival game in Unity where you play as real-world birds, with realistic flight physics and predator AI. It is in Early Access development, scoped to three species and two biomes.',
    owner: 'Taggs',
    ownerType: 'user',
    number: 6,
  },
  {
    id: 'earth-ss2',
    title: 'Earth-SS2',
    description:
      'A 3D spinning-globe screensaver that flies to a different country every few seconds. Each stop shows a card with the flag, key statistics and the latest local headlines.',
    owner: 'Taggs',
    ownerType: 'user',
    number: 10,
    links: [{ label: 'Releases', href: 'https://github.com/Taggs/earth-ss2/releases' }],
  },
  {
    id: 'truthscore',
    title: 'TruthScore',
    description:
      "A browser extension and mobile app that rates the journalistic quality of news articles. Verity, TruthScore's own fine-tuned journalist AI, scores each article, with a council of five frontier LLMs as an independent check.",
    owner: 'TruthScore',
    ownerType: 'org',
    number: 1,
    brand: {
      site: 'https://truthscore.ai',
      icon: '/icons/truthscore.svg',
      eyebrow: 'The nutrition label for news',
      // Space Grotesk / JetBrains Mono are already loaded site-wide.
      vars: {
        '--t-chrome': '#EEEFF2',
        '--t-bg': '#FBFAF9',
        '--t-text': '#16181D',
        '--t-muted': '#6A7181',
        '--t-faint': '#6A7181',
        '--t-accent': '#E05D06',
        '--t-border': '#DCDFE4',
        '--t-chip': '#EEEFF2',
        '--t-chip-border': 'transparent',
        '--t-track': '#EEEFF2',
        '--t-bar': '#E05D06',
        '--t-font': "'Space Grotesk', system-ui, sans-serif",
        '--t-radius': '0.75rem',
        '--t-shadow': 'none',
      },
    },
  },
  {
    id: 'verihome',
    title: 'VeriHome',
    description:
      'A property intelligence platform built around a scan-and-score mobile app for homes. It is backed by the VeriScore evidential-readiness engine.',
    owner: 'VeriHome',
    ownerType: 'org',
    number: 2,
    // Renders the tile as a "window" onto the product site, in its own styling.
    brand: {
      site: 'https://verihome.co.uk',
      icon: '/icons/verihome.svg',
      eyebrow: 'The property record layer',
      fonts:
        'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;800&display=swap',
      vars: {
        '--t-chrome': '#FFFFFF',
        '--t-bg': '#F6F8FB',
        '--t-text': '#041635',
        '--t-muted': '#5A6B7E',
        '--t-faint': '#5A6B7E',
        '--t-accent': '#2787E6',
        '--t-border': '#E4E9F0',
        '--t-chip': '#FFFFFF',
        '--t-chip-border': '#E4E9F0',
        '--t-track': '#E4E9F0',
        '--t-bar': 'linear-gradient(135deg, #47ABFF, #2787E6)',
        '--t-font': "'Hanken Grotesk', system-ui, sans-serif",
        '--t-radius': '18px',
        '--t-shadow': '0 24px 60px -28px #0f1b2d66',
      },
    },
  },
];

// Substack: published article count comes from the publication archive;
// Notes are counted across each listed profile (public Notes only).
export const substack = {
  title: 'Heuristix',
  url: 'https://heuristix.substack.com',
  noteProfiles: [
    { id: 119906254, handle: 'neiltaggart' },
    { id: 74583872, handle: 'heuristix1' },
  ],
};

export function boardUrl(p) {
  return `https://github.com/${p.ownerType === 'org' ? 'orgs' : 'users'}/${p.owner}/projects/${p.number}`;
}
