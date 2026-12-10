export type Category = "all" | "productivity" | "infrastructure" | "mobile";

export interface Product {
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
  { id: "all", label: "All Products" },
  { id: "productivity", label: "Productivity Apps" },
  { id: "infrastructure", label: "Infrastructure & Rust" },
  { id: "mobile", label: "Mobile & ML" },
];

export const PRODUCTS: Product[] = [
  {
    id: "doc",
    name: "Doc",
    category: "productivity",
    tagline: "Real-time collaborative wiki & knowledge base",
    description:
      "Multi-user collaborative workspace with live cursors, nested spaces, inline comments, structured tables, and public web publishing. Engineered as a single Rust server idling under 128 MB of memory.",
    stack: ["Rust", "TypeScript", "React", "WebSockets"],
    repo: "https://github.com/hoiekim/doc",
    liveUrl: "https://doc.hoie.kim",
    liveLabel: "doc.hoie.kim",
  },
  {
    id: "mail",
    name: "Mail",
    category: "productivity",
    tagline: "Multi-domain email platform with wildcard aliases",
    description:
      "Full-stack email server and web client with custom DNS domain verification, unlimited per-service aliases (*@user.domain), SMTP/IMAP support, and read-only domain sharing.",
    stack: ["Rust", "TypeScript", "React", "SMTP / IMAP"],
    repo: "https://github.com/hoiekim/mail",
    liveUrl: "https://mail.hoie.kim",
    liveLabel: "mail.hoie.kim",
  },
  {
    id: "budget",
    name: "Budget",
    category: "productivity",
    tagline: "Personal finance & cash-flow analytics",
    description:
      "Financial account aggregation, transaction categorization, portfolio tracking, and Sankey cash-flow visualization powered by Plaid and SimpleFin integrations. Public live demo available (demo / budget).",
    stack: ["TypeScript", "React", "PostgreSQL"],
    repo: "https://github.com/hoiekim/budget",
    liveUrl: "https://budget.hoie.kim",
    liveLabel: "Live Demo",
  },
  {
    id: "turnip",
    name: "Turnip",
    category: "mobile",
    tagline: "On-device Core ML video auto-editor for athletes",
    description:
      "Automatically trims setup time from raw practice sessions, splits multi-trick recordings into individual clips, and auto-crops to the athlete using on-device Vision pose keypoints and Core ML — paired with a Rust dataset backend and Python training pipeline.",
    stack: ["Swift", "SwiftUI", "Core ML", "Rust", "Python"],
    repo: "https://github.com/hoiekim/turnip-ios",
  },
  {
    id: "database",
    name: "Database",
    category: "infrastructure",
    tagline: "Compact Rust storage engine & database server",
    description:
      "Purpose-built Rust database for services that don't need full Postgres overhead. Typed clients query explicit indexes directly with zero SQL parser or query-planner bloat, running either embedded in-process or over TCP.",
    stack: ["Rust", "Storage Engine", "Typed Client"],
    repo: "https://github.com/hoiekim/database",
  },
  {
    id: "auth",
    name: "Auth",
    category: "infrastructure",
    tagline: "OAuth2 / OIDC & Passkey identity service",
    description:
      "Lightweight identity provider supporting WebAuthn passkeys, scoped per-service access tokens, and centralized session revocation across web and native clients.",
    stack: ["TypeScript", "OIDC", "WebAuthn"],
    repo: "https://github.com/hoiekim/auth",
  },
  {
    id: "acme",
    name: "Acme",
    category: "infrastructure",
    tagline: "Static Rust TLS certificate automation",
    description:
      "Drop-in replacement for certbot renewal containers packaged in a minimal scratch image using instant-acme, rustls, and rcgen at a fraction of Python's memory footprint.",
    stack: ["Rust", "TLS", "ACME"],
    repo: "https://github.com/hoiekim/acme",
  },
];
