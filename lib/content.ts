// All site copy lives here. Edit this file to update the portfolio.
// TODO: replace the placeholder links below with your real ones.

import {
  siBootstrap,
  siCss,
  siFigma,
  siFlask,
  siFlutter,
  siGithub,
  siGsap,
  siHtml5,
  siJavascript,
  siLaravel,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siSqlite,
  siTailwindcss,
  siTelegram,
  siThreedotjs,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

export const profile = {
  name: "Sao Kuntisa",
  short: "Tisa",
  role: "Full Stack Developer",
  subtitle: "Software Development Student",
  city: "Phnom Penh",
  location: "Phnom Penh, Cambodia",
  intro: "A developer who loves turning ideas into reality.",
  email: "kuntisa77@gmail.com",
  phone: "(+855) 78 640 648",
  phoneHref: "tel:+85578640648",
};

export const socials: { label: string; href: string; logo: SimpleIcon }[] = [
  { label: "Telegram", href: "https://t.me/kuntisa12", logo: siTelegram },
  { label: "GitHub", href: "https://github.com/Tisaa-no-smoke", logo: siGithub },
];

export type Accent = "yellow" | "pink" | "blue" | "mint";

// `category` drives the filter tabs; the first one is shown as the card badge.
// `shots` are screenshots in /public, shown on the card and in the case-study viewer.
export type Project = {
  title: string;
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

export const projects: Project[] = [
  {
    title: "Diabetes Expert System",
    category: ["AI", "Web"],
    accent: "blue",
    year: "2026",
    award: "1st Place · AI Expert System & Innovation 2026, Norton University",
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
    code: "https://github.com/Tisaa-no-smoke/Diabetes_Expert_system",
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
    code: "https://github.com/Tisaa-no-smoke/games-top-up-website",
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
    code: "https://github.com/Tisaa-no-smoke/Web_Assignment",
  },
  {
    title: "Driving Rule",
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
  icon: "frontend" | "frameworks" | "backend" | "data";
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
      { name: "React", logo: siReact },
      { name: "Next.js", logo: siNextdotjs },
      { name: "Laravel", logo: siLaravel },
      { name: "Flask", logo: siFlask },
      { name: "Flutter", logo: siFlutter },
    ],
  },
  {
    group: "Backend",
    km: "ផ្នែកក្រោយ",
    icon: "backend",
    color: "blue",
    items: [
      { name: "Node.js", logo: siNodedotjs },
      { name: "PHP", logo: siPhp },
      { name: "Python", logo: siPython },
      { name: "Java", logo: siOpenjdk },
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

export const learning: Skill[] = [
  { name: "Three.js", logo: siThreedotjs },
  { name: "React Three Fiber" },
  { name: "GSAP", logo: siGsap },
];

export const softSkills = [
  "Critical thinking",
  "Problem solving",
  "Teamwork",
  "Communication",
  "Adaptability",
  "Willingness to learn",
];

export const languages = ["Khmer", "English"];

export const achievements = [
  {
    title: "1st Place",
    event: "AI Expert System & Innovation 2026",
    org: "Norton University",
    detail: "Awarded for the Diabetes Expert System.",
  },
];

export const education = [
  {
    school: "Norton University",
    course: "Software Development",
    when: "Year 3 · Current",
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
export const ticker: { text: string; km?: boolean }[] = [
  { text: "Always learning" },
  { text: "Always building" },
  { text: "Always improving" },
];
