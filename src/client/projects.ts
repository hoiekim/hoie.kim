export type Category = "all" | "systems" | "apps" | "mobile" | "ai";

export interface Project {
  id: string;
  name: string;
  category: Exclude<Category, "all">;
  tagline: string;
  description: string;
  stack: string[];
  repo: string;
  liveUrl?: string;
  liveLabel?: string;
}

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "systems", label: "Systems & Rust" },
  { id: "apps", label: "Self-Hosted Apps" },
  { id: "mobile", label: "Mobile & ML" },
  { id: "ai", label: "AI Tooling" },
];

export const PROJECTS: Project[] = [
  {
    id: "database",
    name: "database",
    category: "systems",
    tagline: "Small Rust database server & embedded engine",
    description:
      "A compact Rust database for apps that don't need full Postgres. No SQL parser or query optimizer — typed clients construct queries against explicit indexes, running either embedded in-process or over TCP.",
    stack: ["Rust", "Storage Engine", "Typed Client"],
    repo: "https://github.com/hoiekim/database",
  },
  {
    id: "doc",
    name: "doc",
    category: "apps",
    tagline: "Real-time collaborative wiki",
    description:
      "Self-hosted collaborative wiki with live cursors, nested spaces, inline comments, and public page publishing. Runs as a single Rust server idling under 128 MB of RAM.",
    stack: ["Rust", "TypeScript", "React", "WebSockets"],
    repo: "https://github.com/hoiekim/doc",
    liveUrl: "https://doc.hoie.kim",
    liveLabel: "doc.hoie.kim",
  },
  {
    id: "mail",
    name: "mail",
    category: "apps",
    tagline: "Multi-domain email client with infinite aliases",
    description:
      "Self-hosted email server and web client supporting custom domains via DNS verification, wildcard per-service aliases (*@user.domain), SMTP/IMAP, and read-only domain sharing.",
    stack: ["Rust", "TypeScript", "React", "SMTP / IMAP"],
    repo: "https://github.com/hoiekim/mail",
    liveUrl: "https://mail.hoie.kim",
    liveLabel: "mail.hoie.kim",
  },
  {
    id: "budget",
    name: "budget",
    category: "apps",
    tagline: "Personal finance & cash-flow tracker",
    description:
      "Tracks accounts, transactions, investments, and Sankey cash flows with Plaid and SimpleFin integrations. Includes a public live demo (demo / budget).",
    stack: ["TypeScript", "React", "PostgreSQL"],
    repo: "https://github.com/hoiekim/budget",
    liveUrl: "https://budget.hoie.kim",
    liveLabel: "Live Demo",
  },
  {
    id: "turnip",
    name: "turnip",
    category: "mobile",
    tagline: "On-device iOS auto-editor for tricking videos",
    description:
      "Trims dead time from practice recordings, splits multi-trick sessions into individual clips, and auto-crops to the athlete using on-device Vision pose keypoints and Core ML — paired with a Rust dataset farm and Python training pipeline.",
    stack: ["Swift", "SwiftUI", "Core ML", "Rust", "Python"],
    repo: "https://github.com/hoiekim/turnip-ios",
  },
  {
    id: "ai-agent-plugins",
    name: "ai-agent-plugins",
    category: "ai",
    tagline: "Plugins & skills for AI coding agents",
    description:
      "Reusable plugin marketplace and workflow skills for autonomous PR review loops, automated CI/review fixing, and multi-agent engineering pipelines.",
    stack: ["TypeScript", "Agent Workflows"],
    repo: "https://github.com/hoiekim/ai-agent-plugins",
  },
  {
    id: "acme",
    name: "acme",
    category: "systems",
    tagline: "Static Rust ACME certificate renewer",
    description:
      "Drop-in replacement for certbot renewal containers in a scratch image using instant-acme, rustls, and rcgen — keeping certbot's /etc/letsencrypt layout at a fraction of the memory.",
    stack: ["Rust", "TLS", "ACME"],
    repo: "https://github.com/hoiekim/acme",
  },
  {
    id: "auth",
    name: "auth",
    category: "apps",
    tagline: "Self-hosted OAuth2 / OIDC & Passkey provider",
    description:
      "Lightweight identity provider backing self-hosted web and native apps with passkeys, scoped service access, and short-lived tokens.",
    stack: ["TypeScript", "OIDC", "WebAuthn"],
    repo: "https://github.com/hoiekim/auth",
  },
  {
    id: "keyboards-ios",
    name: "keyboards-ios",
    category: "mobile",
    tagline: "Minimalistic English & Korean iOS keyboard",
    description:
      "Fast, distraction-free iOS keyboard extension built natively in Swift for bilingual English and Korean typing.",
    stack: ["Swift", "iOS Extension"],
    repo: "https://github.com/hoiekim/keyboards-ios",
  },
];
