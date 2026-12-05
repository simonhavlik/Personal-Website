export interface DesktopDoc {
  id: number;
  title: string;
  subtitle: string;
  date: string;
  pages: number;
  kind: 'analysis' | 'presentation' | 'cv';
  pdfUrl: string;
  featured?: boolean;
  iie?: boolean;
}

export const docs: DesktopDoc[] = [
  {
    id: 11,
    title: 'CATL Equity Research',
    subtitle: 'Global Battery & Energy Storage Leader',
    date: 'Nov 2026',
    pages: 13,
    kind: 'analysis',
    pdfUrl: '/analyses/CATL_Havlik.pdf',
  },
  {
    id: 1,
    title: 'Bilibili Equity Analysis',
    subtitle: 'EM Technology & Entertainment',
    date: 'Oct 2026',
    pages: 28,
    kind: 'analysis',
    pdfUrl: '/analyses/EM_BILI_Havlik.docx.pdf',
    featured: true,
  },
  {
    id: 2,
    title: 'Tuya Inc. Analysis',
    subtitle: 'IoT & Smart Home Technology',
    date: 'Dec 2024',
    pages: 22,
    kind: 'analysis',
    pdfUrl: '/analyses/EM_TUYA_Havlik.pdf',
  },
  {
    id: 3,
    title: 'Alphabet (Google) Analysis',
    subtitle: 'Large Cap Technology',
    date: 'Jul 2025',
    pages: 18,
    kind: 'analysis',
    pdfUrl: '/analyses/GOOGL_Havlik.pdf',
  },
  {
    id: 7,
    title: 'Bilibili Investment Case (IIE)',
    subtitle: 'Chinese Long-Form Video · 371M MAU',
    date: 'Oct 2026',
    pages: 16,
    kind: 'presentation',
    pdfUrl: '/presentations/presentation_BILI.pdf',
    featured: true,
    iie: true,
  },
  {
    id: 12,
    title: 'CATL Investment Case',
    subtitle: 'Battery Technology & Energy Storage',
    date: 'Nov 2026',
    pages: 23,
    kind: 'presentation',
    pdfUrl: '/presentations/presentation_CATL.pdf',
  },
  {
    id: 4,
    title: 'Chagee Investment Case (IIE)',
    subtitle: 'High Risk, High Reward Opportunity',
    date: 'Nov 2024',
    pages: 20,
    kind: 'presentation',
    pdfUrl: '/presentations/presentation_Chagee.pdf',
    featured: true,
    iie: true,
  },
  {
    id: 5,
    title: 'Tencent Investment Case',
    subtitle: 'Chinese Tech Conglomerate',
    date: 'Oct 2024',
    pages: 24,
    kind: 'presentation',
    pdfUrl: '/presentations/presentation_Tencent.pdf',
  },
  {
    id: 6,
    title: 'Geely Automobile Analysis',
    subtitle: 'Chinese Auto & NEV Conglomerate',
    date: 'Feb 2026',
    pages: 21,
    kind: 'analysis',
    pdfUrl: '/analyses/EM_GELYF_Havlik.pdf',
  },
  {
    id: 8,
    title: 'Chagee Equity Analysis',
    subtitle: 'Chinese Premium Tea Chain',
    date: 'Sep 2025',
    pages: 20,
    kind: 'analysis',
    pdfUrl: '/analyses/EM_CHA_Havlik.pdf',
  },
  {
    id: 9,
    title: 'Lyft Equity Analysis',
    subtitle: 'North American Rideshare',
    date: 'Mar 2026',
    pages: 27,
    kind: 'analysis',
    pdfUrl: '/analyses/LYFT_Havlik.pdf',
  },
  {
    id: 10,
    title: 'CV — Simon Havlík',
    subtitle: 'Curriculum Vitae',
    date: '2026',
    pages: 1,
    kind: 'cv',
    pdfUrl: '/CV_Simon_Havlik.pdf',
  },
];

export const CV_DOC_ID = 10;

export interface DesktopProject {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  tags: string[];
  previewUrl: string;
  liveUrl: string;
  github: string;
}

export const projects: DesktopProject[] = [
  {
    id: 1,
    title: 'KI AM Portfolio Tracking Platform',
    shortTitle: 'KI AM Platform',
    description: 'Production-grade analyst performance tracking for investment clubs.',
    tags: ['Python', 'Flask', 'SQLAlchemy', 'Bootstrap'],
    previewUrl: 'https://ki.havliksimon.eu/',
    liveUrl: 'https://ki.havliksimon.eu/',
    github: 'https://github.com/simonhavlik/ki-asset-management',
  },
  {
    id: 2,
    title: 'Portfolio Optimizer',
    shortTitle: 'Optimizer',
    description: 'Quantitative portfolio optimization (MPT, Risk Parity, Black-Litterman, EVT, Monte Carlo).',
    tags: ['Python', 'Flask', 'CVXPY', 'Plotly'],
    previewUrl: 'https://optimizer.havliksimon.eu/',
    liveUrl: 'https://optimizer.havliksimon.eu/',
    github: 'https://github.com/simonhavlik/Portfolio-Optimization-Model',
  },
  {
    id: 3,
    title: 'Verxl Protocol',
    shortTitle: 'Verxl',
    description: 'Clearing layer for AI inference: one OpenAI-compatible endpoint, encrypted chat, USDC settlement at 50 bps.',
    tags: ['Solidity', 'Aragon OSx', 'OpenAI API', 'USDC'],
    previewUrl: 'https://verxl.com/',
    liveUrl: 'https://verxl.com/',
    github: 'https://github.com/simonhavlik/verxl-protocol',
  },
];

export const CONTACT_EMAIL = 'me@simonhavlik.com';
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xreaqlgy';

export interface Wallpaper {
  name: string;
  css: string;
  dark: boolean;
}

export const WALLPAPERS: Wallpaper[] = [
  { name: 'Orbit', css: 'radial-gradient(circle at 32% 18%, #131c33 0%, #070b15 52%, #03040a 100%)', dark: true },
  { name: 'Sonoma', css: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 34%, #9d174d 68%, #ea580c 100%)', dark: true },
  { name: 'Monterey', css: 'linear-gradient(135deg, #0f172a 0%, #4338ca 48%, #db2777 100%)', dark: true },
  { name: 'Big Sur', css: 'linear-gradient(160deg, #0f172a 0%, #0e7490 48%, #22d3ee 100%)', dark: true },
  { name: 'Ventura', css: 'linear-gradient(140deg, #f59e0b 0%, #ef4444 45%, #7c3aed 100%)', dark: true },
  { name: 'Graphite', css: 'linear-gradient(150deg, #0b1220 0%, #1f2937 55%, #4b5563 100%)', dark: true },
  { name: 'Daylight', css: 'linear-gradient(150deg, #bae6fd 0%, #fae8ff 50%, #fff7ed 100%)', dark: false },
];
