// All site copy lives here. Edit this file to update the portfolio.
// TODO: replace the placeholder links below with your real ones.

import {
  siBootstrap,
  siCss,
  siDart,
  siFigma,
  siFlask,
  siFlutter,
  siGetx,
  siGithub,
  siGithubpages,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siLaravel,
  siMaterialdesign,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siShadcnui,
  siSqlalchemy,
  siSqlite,
  siSupabase,
  siTailwindcss,
  siTelegram,
  siTypescript,
  siVercel,
  siVite,
  type SimpleIcon,
} from "simple-icons";

export const profile = {
  name: "Sao Kuntisa",
  nameKm: "សៅ គន្ធទិសា",
  short: "Tisa",
  role: "Junior Software Developer",
  subtitle: "Software Development Student",
  city: "Phnom Penh",
  location: "Phnom Penh, Cambodia",
  address: "#5, Street 17, Sangkat Chak Angre Kroam, Khan Mean Chey, Phnom Penh, Cambodia",
  intro: "A developer who loves turning ideas into reality.",
  email: "kuntisa77@gmail.com",
  phone: "(+855) 78 640 648",
  phoneHref: "tel:+85578640648",
  // the CV in /public, offered as a download
  cv: "/Sao_Kuntisa_CV.pdf",
};

export const socials: { label: string; href: string; logo: SimpleIcon }[] = [
  { label: "Telegram", href: "https://t.me/kuntisa12", logo: siTelegram },
  { label: "GitHub", href: "https://github.com/kuntisa-dev", logo: siGithub },
];

export type Accent = "yellow" | "pink" | "blue" | "mint";

// `category` drives the filter tabs; the first one is shown as the card badge.
// `shots` are screenshots in /public, shown on the card and in the case-study viewer.
export type Project = {
  title: string;
  // shown under the title in the case-study viewer
  titleKm?: string;
  category: string[];
  accent: Accent;
  year: string;
  award?: string;
  summary: string;
  problem?: string;
  solution?: string;
  points: string[];
  stack: string[];
  shots?: { src: string; caption: string }[];
  code?: string;
  live?: string;
};

// Logos for the tools in a project's `stack`, shown in the case-study viewer.
// Tools missing here (localStorage, shared_preferences) get a plain storage icon.
export const toolLogos: Record<string, SimpleIcon> = {
  React: siReact,
  Vite: siVite,
  Tailwind: siTailwindcss,
  "shadcn/ui": siShadcnui,
  Flask: siFlask,
  SQLAlchemy: siSqlalchemy,
  PostgreSQL: siPostgresql,
  Supabase: siSupabase,
  JWT: siJsonwebtokens,
  HTML: siHtml5,
  CSS: siCss,
  JavaScript: siJavascript,
  "GitHub Pages": siGithubpages,
  Bootstrap: siBootstrap,
  Vercel: siVercel,
  Flutter: siFlutter,
  Dart: siDart,
  GetX: siGetx,
  "Material 3": siMaterialdesign,
  "Next.js": siNextdotjs,
  TypeScript: siTypescript,
};

// Anchor id for a project's card, so other sections can link to it.
export const projectId = (title: string) => `project-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export const projects: Project[] = [
  {
    title: "Diabetes Expert System",
    category: ["AI", "Web"],
    accent: "blue",
    year: "2026",
    award: "1st Place · AI Expert System & Innovation 2026, Norton University, as a team of four",
    summary:
      "A bilingual diabetes decision-support system. It analyzes symptoms and lab results, then gives explainable assessments and personalized care guidance.",
    problem:
      "Most online diabetes checkers give an answer without showing how they got there, so patients can't trust the result and doctors can't check it.",
    solution:
      "A Flask rule engine runs forward chaining over symptoms, lab results and risk factors, then weighs the evidence with certainty factors. Every diagnosis comes with its full reasoning trace, and doctors review and annotate results in a React workspace.",
    points: [
      "Forward-chaining rule engine with certainty-factor confidence scores",
      "Explainable results: every diagnosis shows the rules that fired and why",
      "Doctor, patient and admin portals with JWT auth and role-based access",
      "Rule editor for the knowledge base, with versioning and audit logs",
    ],
    stack: ["React", "Vite", "Tailwind", "shadcn/ui", "Flask", "SQLAlchemy", "PostgreSQL", "Supabase", "JWT"],
    shots: [
      { src: "/projects/diabetes/cover.jpg", caption: "Desktop, tablet and mobile" },
      { src: "/projects/diabetes/doctor-dashboard.jpg", caption: "Doctor dashboard" },
      { src: "/projects/diabetes/diagnosis-assessment.jpg", caption: "Assessment workspace" },
      { src: "/projects/diabetes/diagnosis-result.jpg", caption: "Explainable result" },
      { src: "/projects/diabetes/patient-dashboard.jpg", caption: "Patient portal" },
      { src: "/projects/diabetes/care-plan.jpg", caption: "Personal care plan" },
      { src: "/projects/diabetes/rules-knowledge-base.jpg", caption: "Knowledge base rules" },
    ],
    live: "https://diabetes-expert-system-v3.vercel.app/",
    code: "https://github.com/kuntisa-dev/Diabetes_Expert_system",
  },
  {
    title: "Game Top Up",
    category: ["Web"],
    accent: "pink",
    year: "2026",
    summary:
      "Tisa TopUp, a game credits store for MLBB, PUBG, Free Fire, Genshin and more, with KHQR payment and Khmer + English throughout. Built with plain HTML, CSS and JavaScript.",
    solution:
      "A single-page app with no framework and no build step: a hash router, a small publish/subscribe store saved to localStorage, and a buy flow of about four clicks from Player ID to a paid order. Payments run through a simulated KHQR gateway.",
    points: [
      "One-page buy flow: enter Player ID, pick a package, scan KHQR, done",
      "Simulated KHQR checkout with QR code, USD/KHR amount, expiry timer and phone simulator",
      "Per-game Player ID validation and an automatic nickname lookup (demo)",
      "Order history, dark and light themes, and a mobile-first layout with a bottom tab bar",
    ],
    stack: ["HTML", "CSS", "JavaScript", "localStorage", "GitHub Pages"],
    shots: [
      { src: "/projects/topup/cover.jpg", caption: "Tablet and mobile" },
      { src: "/projects/topup/desktop-home.jpg", caption: "Home page" },
      { src: "/projects/topup/desktop-game.jpg", caption: "Game page" },
      { src: "/projects/topup/mobile-game.jpg", caption: "Game page on mobile" },
      { src: "/projects/topup/mobile-pay.jpg", caption: "KHQR payment" },
      { src: "/projects/topup/mobile-receipt.jpg", caption: "Receipt" },
    ],
    live: "https://tisaa-no-smoke.github.io/games-top-up-website/#/",
    code: "https://github.com/kuntisa-dev/games-top-up-website",
  },
  {
    title: "Kingdom Homecraft",
    category: ["Web"],
    accent: "yellow",
    year: "2026",
    summary:
      "An online store for Cambodian handmade furniture and home decor, with prices in USD and riel. Built with HTML, CSS, Bootstrap and plain JavaScript.",
    solution:
      "A multi-page store with no backend. The 30 products are written in HTML, and JavaScript adds filtering, search, sorting and a product detail popup. The cart and past receipts are saved in localStorage, so an order goes from cart to delivery form to a saved receipt without a server.",
    points: [
      "Category filters, live search and sorting by price or name across 30 products",
      "Product detail popup with material, origin, size and care info",
      "Checkout with a searchable list of all 25 provinces, delivery date, and cash or QR payment",
      "Every price in USD and Khmer riel, with free delivery over $200",
      "Receipt history saved in the browser, and a Khmer-inspired theme",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Bootstrap", "localStorage", "Vercel"],
    shots: [
      { src: "/projects/homecraft/mockup.jpg", caption: "Desktop and tablet" },
      { src: "/projects/homecraft/desktop-home.jpg", caption: "Home page" },
      { src: "/projects/homecraft/desktop-products.jpg", caption: "Product catalog" },
      { src: "/projects/homecraft/desktop-detail.jpg", caption: "Product details" },
      { src: "/projects/homecraft/mobile-confirm.jpg", caption: "Order confirmed" },
      { src: "/projects/homecraft/mobile-receipts.jpg", caption: "Receipt history" },
    ],
    live: "https://webdevassaignment.vercel.app",
    code: "https://github.com/kuntisa-dev/Web_Assignment",
  },
  {
    title: "Driving Rule",
    titleKm: "ច្បាប់ចរាចរណ៍ · កម្មវិធីរៀនប្រឡងបើកបរ",
    category: ["Mobile"],
    accent: "mint",
    year: "2026",
    summary:
      "An offline study app for the Cambodian driving theory exam. Students learn 249 Khmer questions by category, then take a timed mock exam that follows the official rules.",
    problem:
      "The real exam has 45 questions in a fixed order, a 45-minute limit, and an automatic fail for any wrong Priority answer. Reading through a question list doesn't prepare you for that.",
    solution:
      "A Flutter app with every question, answer and sign image bundled, so it works with no internet. An exam builder samples questions in the official section order, a GetX controller runs the timer and scoring, and results are saved on the device to track progress.",
    points: [
      "5 study modules with live search across 249 Khmer questions and 131 sign images",
      "Mock exam: 45 random questions in the official order, a 45-minute timer, pass at 38",
      "Automatic fail on any wrong Priority answer, just like the real exam",
      "Results review with a score for each category and every answer marked",
      "Progress saved on the device: attempts, passes and best score",
      "Works fully offline on Android, iOS, macOS and web, with bundled Khmer fonts",
    ],
    stack: ["Flutter", "Dart", "GetX", "Material 3", "shared_preferences"],
    shots: [
      { src: "/projects/driving/cover.jpg", caption: "Study, home and mock exam" },
      { src: "/projects/driving/mobile-home.jpg", caption: "Home with saved progress" },
      { src: "/projects/driving/mobile-study-list.jpg", caption: "Sign study module with search" },
      { src: "/projects/driving/mobile-study-detail.jpg", caption: "Study mode with the answer highlighted" },
      { src: "/projects/driving/mobile-exam-intro.jpg", caption: "Mock exam rules" },
      { src: "/projects/driving/mobile-exam.jpg", caption: "Timed Priority question" },
      { src: "/projects/driving/mobile-result.jpg", caption: "Result and score by category" },
    ],
  },
  {
    title: "Tisa POS Commerce",
    category: ["Web"],
    accent: "yellow",
    year: "2026",
    summary:
      "A coffee shop POS and online store that share one database: cashiers ring up sales, customers order online, admins see it all.",
    points: [
      "Fast POS register with product search and checkout",
      "Storefront with cart and online orders",
      "Inventory, suppliers and sales reports for admins",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind"],
    // TODO: add shots, code and live links
  },
];

// Skills render as toy bricks. `logo` is a Simple Icons slug-object; skills without one get a line icon.
export type Skill = { name: string; logo?: SimpleIcon };
export type SkillGroup = {
  group: string;
  km: string;
  icon: "frontend" | "frameworks" | "languages" | "data";
  color: Accent | "surface";
  items: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    group: "Frontend",
    km: "ផ្នែកមុខ",
    icon: "frontend",
    color: "yellow",
    items: [
      { name: "HTML", logo: siHtml5 },
      { name: "CSS", logo: siCss },
      { name: "JavaScript", logo: siJavascript },
      { name: "TypeScript", logo: siTypescript },
      { name: "React", logo: siReact },
      { name: "Tailwind CSS", logo: siTailwindcss },
      { name: "Bootstrap", logo: siBootstrap },
    ],
  },
  {
    group: "Frameworks",
    km: "ក្របខ័ណ្ឌ",
    icon: "frameworks",
    color: "pink",
    items: [
      { name: "Next.js", logo: siNextdotjs },
      { name: "Laravel", logo: siLaravel },
      { name: "Flask", logo: siFlask },
      { name: "Flutter", logo: siFlutter },
    ],
  },
  {
    group: "Programming languages",
    km: "ភាសាសរសេរកម្មវិធី",
    icon: "languages",
    color: "blue",
    items: [
      { name: "PHP", logo: siPhp },
      { name: "Python", logo: siPython },
      { name: "Java", logo: siOpenjdk },
      { name: "Dart", logo: siDart },
    ],
  },
  {
    group: "Data & tools",
    km: "ទិន្នន័យ និងឧបករណ៍",
    icon: "data",
    color: "surface",
    items: [
      { name: "MySQL", logo: siMysql },
      { name: "PostgreSQL", logo: siPostgresql },
      { name: "SQLite", logo: siSqlite },
      { name: "pgAdmin" },
      { name: "Figma", logo: siFigma },
      { name: "GitHub", logo: siGithub },
    ],
  },
];

// Power BI has no mark in simple-icons; the stamp draws its bars instead (components/skills.tsx).
export const learning: Skill[] = [
  { name: "Node.js", logo: siNodedotjs },
  { name: "Power BI" },
];

export const softSkills = [
  { en: "Critical thinking", km: "ការគិតបែបត្រិះរិះ" },
  { en: "Problem solving", km: "ការដោះស្រាយបញ្ហា" },
  { en: "Teamwork", km: "ការងារជាក្រុម" },
  { en: "Communication", km: "ការប្រាស្រ័យទាក់ទង" },
  { en: "Adaptability", km: "ការសម្របខ្លួន" },
  { en: "Willingness to learn", km: "ឆន្ទៈក្នុងការរៀនសូត្រ" },
  { en: "Discipline", km: "ការមានវិន័យ" },
];

export const languages = [
  { en: "Khmer", km: "ខ្មែរ" },
  { en: "English", km: "អង់គ្លេស" },
];

// `photos` are in /public/awards; `press` is outside coverage of the event.
export type Achievement = {
  title: string;
  event: string;
  project: string;
  org: string;
  date: string;
  detail: string;
  team: string[];
  advisor: string;
  photos: { src: string; width: number; height: number; caption: string; alt: string }[];
  press: { label: string; href: string };
};

export const achievements: Achievement[] = [
  {
    title: "1st Place",
    event: "AI Expert System & Innovation 2026",
    project: "Diabetes Expert System",
    org: "Norton University · Department of Computer Studies",
    date: "September 26, 2026",
    detail:
      "Our team of four won first place with the Diabetes Expert System, a bilingual decision-support system that explains every diagnosis it gives. Ten student teams presented AI projects, and five made it to the final round.",
    team: ["Sao Kuntisa", "Sary Danish", "Chan Chungchhay", "Chheng Vichea"],
    advisor: "Prof. Sek Socheat",
    photos: [
      { src: "/awards/ai-expert-2026-award.jpg", width: 1600, height: 1067, caption: "Receiving the award", alt: "The team receiving the first-place plaque and certificate from Norton University faculty on stage" },
      { src: "/awards/ai-expert-2026-pitch.jpg", width: 1600, height: 1066, caption: "Presenting to the judges", alt: "The team presenting the Diabetes Expert System to the judges and audience, with the app on screen" },
      { src: "/awards/ai-expert-2026-certificate-scan.jpg", width: 1087, height: 1600, caption: "Certificate of Achievement", alt: "Certificate of Achievement for first place, awarded to Sao Kuntisa, Sary Danish, Chan Chungchhay and Chheng Vichea" },
    ],
    press: { label: "Read on BTV News", href: "https://www.btv.com.kh/article/116019" },
  },
];

export const education = [
  {
    school: "Norton University",
    course: "Bachelor's Degree in Software Development",
    when: "Year 4 · Current",
    accent: "blue" as Accent,
    logo: { src: "/logos/norton-university.png" },
  },
  {
    school: "Australian Centre for Education (ACE)",
    course: "General English Program, GEP 12",
    when: "2023",
    accent: "pink" as Accent,
    logo: { src: "/logos/ace.png" },
  },
];

// Scrolling strip under the hero. `km: true` renders the item in the Khmer font.
// The newspaper clipping round the hero photo. The date in the blue bar is filled in with today's date.
export const clipping = {
  mastheadKm: "អាយធីដៃថ្មី",
  masthead: "The Tisa Post",
  edition: "Portfolio edition · Nº 001",
  headline: "Junior dev makes the web move",
  caption: "Junior Software Developer, in Phnom Penh. Hover for the Khmer dress.",
  columns: [
    "Sao Kuntisa is in the fourth year of a Bachelor's Degree in Software Development at Norton University, building frontend-first web apps in React, Next.js and GSAP for Khmer and English readers.",
    "This year Kuntisa's team of four won 1st place at the AI Expert System & Innovation 2026 competition with a diabetes decision-support system that explains every assessment it gives.",
    "Other work includes Tisa TopUp, a game credits store with KHQR payment; Kingdom Homecraft, priced in USD and riel; and Driving Rule, which teaches all 249 Khmer theory questions offline.",
  ],
};

export const ticker: { text: string; km?: boolean }[] = [
  { text: "Always learning" },
  { text: "Always building" },
  { text: "Always improving" },
];
