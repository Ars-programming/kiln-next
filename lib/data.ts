export const SITE = {
  name: "KILN",
  email: "hello@kiln.studio", // placeholder address: replace with your own
  year: 2026,
} as const;

export const NAV_LINKS = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#process", label: "Process" },
] as const;

export const TICKER_ITEMS = [
  "Brand strategy",
  "Visual identity",
  "Web design",
  "Development",
  "Product design",
  "Prototyping",
  "Design systems",
  "Motion",
] as const;

export type Project = {
  id: string;
  mark: string;
  title: string;
  category: string;
  summary: string;
  explores: string[];
  background: string;
  ink: string;
};

export const PROJECTS: Project[] = [
  {
    id: "aurelle",
    mark: "Aurelle",
    title: "Aurelle Skincare",
    category: "Brand identity",
    summary: "A quiet, tactile identity and storefront for an imagined skincare label.",
    explores: ["Naming", "Logo system", "Packaging direction", "E-commerce website"],
    background: "radial-gradient(circle at 72% 28%, #f4ffc2 0%, #c6ff00 42%, #5f7d0a 100%)",
    ink: "#080808",
  },
  {
    id: "northbound",
    mark: "Northbound",
    title: "Northbound Travel",
    category: "Web platform",
    summary: "An editorial booking experience led by bold imagery and fast search.",
    explores: ["UX structure", "Design system", "Responsive web build"],
    background:
      "repeating-linear-gradient(90deg, transparent 0 46px, rgba(198,255,0,0.16) 46px 47px), linear-gradient(135deg, #1d2d26 0%, #0b1210 70%)",
    ink: "#F5F5F0",
  },
  {
    id: "pulse",
    mark: "Pulse/OS",
    title: "Pulse Dashboard",
    category: "Product design",
    summary: "A data-dense analytics product that stays clear under pressure.",
    explores: ["Product strategy", "Interface design", "Interactive prototype"],
    background: "conic-gradient(from 200deg at 78% 22%, #0d100b, #2b3d08, #0d100b 58%, #c6ff00 100%)",
    ink: "#C6FF00",
  },
];

export type Service = { n: string; title: string; desc: string; deliverables: readonly string[] };

export const SERVICES: readonly Service[] = [
  {
    n: "01",
    title: "Brand strategy",
    desc: "Positioning, voice and a clear story to build everything else on.",
    deliverables: ["Positioning", "Messaging", "Naming"],
  },
  {
    n: "02",
    title: "Visual identity",
    desc: "Logos, typography and systems designed to scale with you.",
    deliverables: ["Logo systems", "Typography", "Brand guidelines"],
  },
  {
    n: "03",
    title: "Web design",
    desc: "Editorial interfaces designed for clarity and conversion.",
    deliverables: ["UX structure", "Interface design", "Prototypes"],
  },
  {
    n: "04",
    title: "Development",
    desc: "Fast, accessible websites built on modern frameworks.",
    deliverables: ["Next.js & React", "APIs & integrations", "Performance"],
  },
  {
    n: "05",
    title: "Product design",
    desc: "Research-informed flows, prototypes and interface systems.",
    deliverables: ["User flows", "Design systems", "Usability testing"],
  },
  {
    n: "06",
    title: "Motion & content",
    desc: "Motion and launch assets that carry the brand further.",
    deliverables: ["Motion guidelines", "Launch assets", "Social templates"],
  },
];

export const PRINCIPLES = [
  { title: "Craft", desc: "Every detail is considered." },
  { title: "Directness", desc: "Work shaped in open conversation with you." },
  { title: "Clarity", desc: "Plain scope, timelines and expectations." },
  { title: "Longevity", desc: "Systems you can grow into and own." },
] as const;

export const STEPS = [
  { n: "01", title: "Discover", desc: "Goals, audience and constraints, clearly understood." },
  { n: "02", title: "Define", desc: "Strategy, scope and a focused creative direction." },
  { n: "03", title: "Design & build", desc: "Iterative design and development, with regular check-ins." },
  { n: "04", title: "Launch & refine", desc: "Release, measure and improve over time." },
] as const;

export const PROJECT_TYPES = ["Brand identity", "Website", "Product design", "Something else"] as const;
