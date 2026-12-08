import { useEffect, useState } from "react";
import { CATEGORIES, PROJECTS, type Category } from "./projects";

type Theme = "dark" | "light";

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage access errors.
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function App() {
  const [category, setCategory] = useState<Category>("all");
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage access errors.
    }
  }, [theme]);

  const visibleProjects =
    category === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === category);

  return (
    <div className="page">
      <header className="header">
        <a className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            h
          </span>
          <span>hoie.kim</span>
        </a>
        <nav className="nav" aria-label="Primary">
          <a href="#projects">Projects</a>
          <a href="#approach">Approach</a>
          <a href="https://github.com/hoiekim" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">Bay Area · Systems &amp; Full-Stack Engineer</p>
          <h1>Hoie Kim</h1>
          <p className="lead">
            Building lightweight self-hosted software in Rust, TypeScript, and Swift — from a
            custom storage engine and real-time wiki to on-device iOS ML tools and autonomous coding
            agent workflows.
          </p>
          <div className="hero-actions">
            <a
              className="button button-primary"
              href="https://github.com/hoiekim"
              target="_blank"
              rel="noreferrer"
            >
              github.com/hoiekim
            </a>
            <a
              className="button button-secondary"
              href="https://budget.hoie.kim"
              target="_blank"
              rel="noreferrer"
            >
              Try Budget Demo
            </a>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="section-head">
            <h2>Projects</h2>
            <div className="filters" role="tablist" aria-label="Filter projects">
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
            {visibleProjects.map((project) => (
              <article key={project.id} className="card">
                <div className="card-top">
                  <h3>{project.name}</h3>
                  <p className="tagline">{project.tagline}</p>
                </div>
                <p className="description">{project.description}</p>
                <ul className="tags" aria-label="Technologies">
                  {project.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="card-links">
                  <a href={project.repo} target="_blank" rel="noreferrer">
                    Source →
                  </a>
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer">
                      {project.liveLabel ?? "Live"} ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="approach" className="section approach">
          <h2>Engineering Approach</h2>
          <div className="pillars">
            <div className="pillar">
              <h3>Small footprints</h3>
              <p>
                Services are written to idle in tens of megabytes so an entire personal suite runs
                comfortably on a single modest machine.
              </p>
            </div>
            <div className="pillar">
              <h3>End-to-end ownership</h3>
              <p>
                From custom Rust storage and TLS renewal binaries to React UIs, SwiftUI apps, and
                rolling zero-downtime deploys.
              </p>
            </div>
            <div className="pillar">
              <h3>Agent-native workflows</h3>
              <p>
                Continuous automated review, end-to-end browser verification, and plugin tooling
                built for high-throughput solo engineering.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Hoie Kim</span>
        <a href="https://github.com/hoiekim/hoie.kim" target="_blank" rel="noreferrer">
          Source for this site
        </a>
      </footer>
    </div>
  );
}
