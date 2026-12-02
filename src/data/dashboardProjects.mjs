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
  },
  {
    id: 'truthscore',
    title: 'TruthScore',
    description:
      'A browser extension and mobile app that rates the journalistic quality of news articles. A council of LLMs scores each article, and the TruthScore server pulls the results together.',
    owner: 'TruthScore',
    ownerType: 'org',
    number: 1,
  },
  {
    id: 'verihome',
    title: 'VeriHome',
    description:
      'A property intelligence platform built around a scan-and-score mobile app for homes. It is backed by the VeriScore evidential-readiness engine.',
    owner: 'VeriHome',
    ownerType: 'org',
    number: 2,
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
