export interface ExperienceEntry {
  company: string;
  role: string;
  location: string;
  dateRange: string;
  type: "work" | "education";
  active?: boolean;
  bullets?: string[]; // **text** renders bold
  detail?: string;
}

export const experiences: ExperienceEntry[] = [
  {
    company: "Meta",
    role: "software engineer",
    location: "Menlo Park, CA",
    dateRange: "jan 2026 — present",
    type: "work",
    active: true,
    bullets: [
      "Core engineer who built and shipped interactive re-engagement units across Instagram Feed, Stories, and Reels (client + server), contributing to a **measurable lift in 30-day retention**",
      "Ramped from zero iOS experience to shipping **two production iOS features**, using AI coding agents to learn a large codebase and ship sooner",
      "Built iOS platform pieces for interactive content: a **real-time transport client**, a native share sheet with reliable \"Sent\" feedback, and launch routing that opens directly into content",
      "Started and drove an iOS modernization effort: audited a large codebase, **migrated Objective-C classes to Swift** and several views to a declarative layout framework, and built a team progress dashboard",
      "Proposed and ran an A/B test of two audience-targeting models; the interest-cluster model **improved click-through rate and registration conversion**, and shipped",
      "Led an iOS + server **REST to GraphQL migration** of a messaging send path; a non-inferiority A/B test caught latency and success-rate regressions before full rollout; also addressed rate-limit errors behind a large share of the endpoint's server errors",
      "Diagnosed a session-ID mismatch across server renderers and shared components that broke promotion-to-conversion joins; **restored end-to-end funnel attribution**",
      "Built AI developer tooling: a **self-improving on-call AI agent** (21 code changes, 9 landed)",
    ],
  },
  {
    company: "Meta",
    role: "software engineer intern",
    location: "Menlo Park, CA",
    dateRange: "jun 2025 — aug 2025",
    type: "work",
    bullets: [
      "Designed cross-platform ranking & progression system for avatar achievements across Instagram, Horizon, and VR",
      "Led large-scale A/B testing across three user groups — measurable increase in DAU for static ranking variant",
      "Developed backend services in Hack for real-time quest tracking at scale",
    ],
  },
  {
    company: "Curriculum Associates",
    role: "software engineer co-op",
    location: "Boston, MA",
    dateRange: "jan 2025 — may 2025",
    type: "work",
    bullets: [
      "Built in-house metrics & analytics system empowering PMs with actionable user insights",
      "Optimized APIs for large dataset handling — 30% faster query performance via SQL tuning",
      "Led POC for AI-powered feature auto-generating lesson revision descriptions",
    ],
  },
  {
    company: "Northeastern University",
    role: "MS Computer Science",
    location: "Boston, MA",
    dateRange: "jan 2024 — dec 2025",
    type: "education",
    detail: "4.0 GPA",
  },
  {
    company: "University of Mumbai",
    role: "BTech Information Technology",
    location: "Mumbai, India",
    dateRange: "aug 2019 — may 2023",
    type: "education",
    detail: "8.74/10",
  },
];
