import { useEffect, useState } from "react";
import { CATEGORIES, PRODUCTS, type Category } from "./projects";

type Theme = "dark" | "light";

export function App() {
  const [category, setCategory] = useState<Category>("all");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
        return;
      }
    } catch {
      // Ignore storage access errors.
    }
    if (window.matchMedia("(prefers-color-scheme: light)").matches) {
      setTheme("light");
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch {
        // Ignore storage access errors.
      }
      return next;
    });
  };

  const visibleProducts =
    category === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);

  return (
    <div className="page">
      <header className="header">
        <a className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            H
          </span>
          <span>Hoie Labs</span>
        </a>
        <nav className="nav" aria-label="Primary">
          <a href="#products">Products</a>
          <a href="#platform">Platform</a>
          <a href="#contact">Contact</a>
          <a href="https://github.com/hoiekim" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">hoie.kim · Independent Software Studio</p>
          <h1>Lightweight cloud software built to own and scale.</h1>
          <p className="lead">
            Hoie Labs builds self-hosted productivity platforms, compact Rust infrastructure, and
            on-device machine learning products — engineered for minimal cloud footprints, fast
            performance, and end-to-end reliability.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#products">
              Explore Products
            </a>
            <a
              className="button button-secondary"
              href="https://budget.hoie.kim"
              target="_blank"
              rel="noreferrer"
            >
              Try Budget Demo
            </a>
            <a className="button button-secondary" href="mailto:hello@hoie.kim">
              hello@hoie.kim
            </a>
          </div>
        </section>

        <section id="products" className="section">
          <div className="section-head">
            <h2>Products</h2>
            <div className="filters" role="tablist" aria-label="Filter products">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.id}
                  className={category === cat.id ? "filter active" : "filter"}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid">
            {visibleProducts.map((product) => (
              <article key={product.id} className="card">
                <div className="card-top">
                  <h3>{product.name}</h3>
                  <p className="tagline">{product.tagline}</p>
                </div>
                <p className="description">{product.description}</p>
                <ul className="tags" aria-label="Technologies">
                  {product.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="card-links">
                  {product.liveUrl && (
                    <a href={product.liveUrl} target="_blank" rel="noreferrer">
                      {product.liveLabel ?? "Open App"} ↗
                    </a>
                  )}
                  <a href={product.repo} target="_blank" rel="noreferrer">
                    GitHub →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="platform" className="section approach">
          <h2>Platform &amp; Engineering Standards</h2>
          <div className="pillars">
            <div className="pillar">
              <h3>Resource-efficient cloud architecture</h3>
              <p>
                Core services are written in Rust and TypeScript to idle in tens of megabytes,
                enabling high-density, low-cost cloud deployments without sacrificing throughput.
              </p>
            </div>
            <div className="pillar">
              <h3>Zero-downtime delivery</h3>
              <p>
                Every service ships as a hardened container with built-in health probes, rolling
                replacements, automated TLS renewal, and end-to-end verification.
              </p>
            </div>
            <div className="pillar">
              <h3>Open-source core</h3>
              <p>
                Products and foundational libraries are developed transparently in public
                repositories under permissive licenses for inspection and self-hosting.
              </p>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact">
          <h2>Company &amp; Contact</h2>
          <div className="contact-box">
            <p>
              Hoie Labs is an independent software company based in the San Francisco Bay Area,
              founded by Hoie Kim. For product inquiries, cloud partnerships, or security reports,
              reach out directly.
            </p>
            <div className="contact-links">
              <a href="mailto:hello@hoie.kim">hello@hoie.kim</a>
              <a href="https://github.com/hoiekim" target="_blank" rel="noreferrer">
                github.com/hoiekim
              </a>
              <a href="https://hoie.kim">https://hoie.kim</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© 2026 Hoie Labs · San Francisco Bay Area</span>
        <div className="footer-links">
          <span>No third-party trackers or ads</span>
          <a href="https://github.com/hoiekim/hoie.kim" target="_blank" rel="noreferrer">
            Source
          </a>
        </div>
      </footer>
    </div>
  );
}
