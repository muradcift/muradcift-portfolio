"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type TabId = "work" | "services";
type ProjectId = "aevumguard" | "cartograph" | "automation";
type AevumViewId = "benchmark" | "home";

const EMAIL = "muradcift@gmail.com";

const AEVUM_VIEWS: Record<AevumViewId, { src: string; alt: string }> = {
  benchmark: {
    src: "/media/aevumguard-benchmark.png",
    alt: "AevumGuard 32-scenario policy benchmark showing 32 of 32 checks passed and an EIP-712 signed verification receipt",
  },
  home: {
    src: "/media/aevumguard-home.png",
    alt: "AevumGuard Control Center showing QDay Aevum Testnet vault configuration and Confirmation of Payee allowlist controls",
  },
};

const PROJECTS: ReadonlyArray<{
  id: ProjectId;
  title: string;
  noTranslate?: boolean;
  summary: string;
}> = [
  {
    id: "aevumguard",
    title: "AevumGuard",
    noTranslate: true,
    summary:
      "On-chain spending guardrails and 6-tool MCP server for autonomous AI agents.",
  },
  {
    id: "cartograph",
    title: "Cartograph",
    noTranslate: true,
    summary:
      "Live dependency graph and crossing-security atlas for Gno.land onyx-1.",
  },
  {
    id: "automation",
    title: "Python & Telegram Automation",
    summary:
      "Browser workflows, structured data scrapers, and webhook ops bots.",
  },
];

const SERVICES: ReadonlyArray<{
  title: string;
  eta: string;
  desc: string;
}> = [
  {
    title: "Python & Browser Automation",
    eta: "2–5 days",
    desc: "Playwright workflows, API/webhook sync, scheduled jobs, and clean Excel/CSV/JSON exports.",
  },
  {
    title: "Telegram & Ops Bots",
    eta: "2–4 days",
    desc: "Order intake, inline menus, SQLite/Postgres state, and real-time alert pipelines.",
  },
  {
    title: "AI-Agent Tooling, MCP & Web3",
    eta: "3–7 days",
    desc: "Non-custodial MCP servers, policy guardrails, live RPC indexers, and zero-wallet dashboards.",
  },
];

const STARTER_BRIEF = `Hi Murad — I’d like a fixed quote for a build.
Workflow: [what needs to happen end-to-end]
Inputs & outputs: [source URL or API to Excel, Telegram, or DB]
Target timing: [this week or flexible]`;

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const tmp = document.createElement("textarea");
    tmp.value = text;
    tmp.setAttribute("readonly", "");
    tmp.style.position = "fixed";
    tmp.style.left = "-9999px";
    document.body.appendChild(tmp);
    tmp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(tmp);
    return ok;
  } catch {
    return false;
  }
}

function isProjectId(value: string | null): value is ProjectId {
  return value === "aevumguard" || value === "cartograph" || value === "automation";
}

function ChevronIcon() {
  return (
    <svg
      className="project-indicator"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3.5L10.5 8L6 12.5" />
    </svg>
  );
}

function ContactStrip({
  onAnnounce,
}: {
  onAnnounce: (msg: string) => void;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(EMAIL);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    if (ok) {
      setCopyState("copied");
      onAnnounce("Email address copied to clipboard.");
    } else {
      setCopyState("failed");
      onAnnounce("Clipboard unavailable. Use the Send an email link.");
    }
    timerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      timerRef.current = null;
    }, 2000);
  };

  return (
    <div className="contact-strip">
      <button type="button" className="btn-primary" data-copy-email onClick={handleCopy}>
        {copyState === "copied" ? (
          "Email copied"
        ) : copyState === "failed" ? (
          "Copy failed — email muradcift@gmail.com"
        ) : (
          <>
            Copy <span translate="no">{EMAIL}</span>
          </>
        )}
      </button>
      <div className="contact-links">
        <a href={`mailto:${EMAIL}`} className="text-link">
          Send an email
        </a>
        <a
          href="https://github.com/muradcift"
          className="text-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      </div>
    </div>
  );
}

export function PortfolioApp() {
  const [activeTab, setActiveTab] = useState<TabId>("work");
  const [activeProject, setActiveProject] = useState<ProjectId>("aevumguard");
  const [aevumView, setAevumView] = useState<AevumViewId>("benchmark");
  const [briefText, setBriefText] = useState<string>(STARTER_BRIEF);
  const [briefState, setBriefState] = useState<"idle" | "copied" | "failed">("idle");
  const [liveMessage, setLiveMessage] = useState<string>("");
  const [animKey, setAnimKey] = useState<number>(0);

  const tabWorkRef = useRef<HTMLButtonElement | null>(null);
  const tabServicesRef = useRef<HTMLButtonElement | null>(null);
  const projectRefs = useRef<Record<ProjectId, HTMLButtonElement | null>>({
    aevumguard: null,
    cartograph: null,
    automation: null,
  });
  const liveTimerRef = useRef<number | null>(null);
  const briefTimerRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);

  const announce = useCallback((msg: string) => {
    setLiveMessage("");
    if (liveTimerRef.current !== null) {
      window.clearTimeout(liveTimerRef.current);
    }
    liveTimerRef.current = window.setTimeout(() => {
      setLiveMessage(msg);
      liveTimerRef.current = null;
    }, 20);
  }, []);

  const syncUrl = useCallback((tab: TabId, project: ProjectId) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      if (tab === "work") {
        url.searchParams.set("project", project);
      } else {
        url.searchParams.delete("project");
      }
      window.history.replaceState(null, "", url.toString());
    } catch {
      // Ignore if running in restricted context
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const initialProject = params.get("project");
      const initialTab = params.get("tab");
      if (isProjectId(initialProject)) {
        setActiveProject(initialProject);
      }
      if (initialTab === "services") {
        setActiveTab("services");
      }
    } catch {
      // Ignore invalid URL
    }
    hasMountedRef.current = true;

    return () => {
      if (liveTimerRef.current !== null) {
        window.clearTimeout(liveTimerRef.current);
      }
      if (briefTimerRef.current !== null) {
        window.clearTimeout(briefTimerRef.current);
      }
    };
  }, []);

  const selectTab = (nextTab: TabId, focusTab = false) => {
    setActiveTab(nextTab);
    if (hasMountedRef.current) {
      setAnimKey((k) => k + 1);
    }
    syncUrl(nextTab, activeProject);
    if (focusTab) {
      (nextTab === "work" ? tabWorkRef.current : tabServicesRef.current)?.focus();
    }
  };

  const selectProject = (nextProj: ProjectId, focusTab = false) => {
    setActiveProject(nextProj);
    if (hasMountedRef.current) {
      setAnimKey((k) => k + 1);
    }
    syncUrl(activeTab, nextProj);
    if (focusTab) {
      projectRefs.current[nextProj]?.focus();
    }
  };

  const handleTopTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectTab(activeTab === "work" ? "services" : "work", true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectTab("work", true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectTab("services", true);
    }
  };

  const handleProjectKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = PROJECTS[(idx + 1) % PROJECTS.length];
      if (next) selectProject(next.id, true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
      if (prev) selectProject(prev.id, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = PROJECTS[0];
      if (first) selectProject(first.id, true);
    } else if (e.key === "End") {
      e.preventDefault();
      const last = PROJECTS[PROJECTS.length - 1];
      if (last) selectProject(last.id, true);
    }
  };

  const handleCopyBrief = async () => {
    const ok = await copyText(briefText);
    if (briefTimerRef.current !== null) {
      window.clearTimeout(briefTimerRef.current);
    }
    if (ok) {
      setBriefState("copied");
      announce("Starter brief copied to clipboard.");
    } else {
      setBriefState("failed");
      announce("Clipboard unavailable. Select the starter brief text directly.");
    }
    briefTimerRef.current = window.setTimeout(() => {
      setBriefState("idle");
      briefTimerRef.current = null;
    }, 2000);
  };

  const isWork = activeTab === "work";
  const currentAevum = AEVUM_VIEWS[aevumView];
  const enterClass = animKey > 0 ? "is-entering" : "";

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div className="site-shell">
        <header className="topbar">
          <a
            href="?tab=work"
            className="brand"
            translate="no"
            onClick={(e) => {
              e.preventDefault();
              selectTab("work");
            }}
          >
            Murad
          </a>
          <nav className="nav-right" aria-label="Primary">
            <div className="nav-tabs" role="tablist" aria-label="Portfolio view">
              <button
                ref={tabWorkRef}
                type="button"
                className="nav-tab"
                role="tab"
                id="tab-work"
                aria-selected={isWork}
                aria-controls="panel-work"
                onClick={() => selectTab("work")}
                onKeyDown={handleTopTabKeyDown}
              >
                Work
              </button>
              <button
                ref={tabServicesRef}
                type="button"
                className="nav-tab"
                role="tab"
                id="tab-services"
                aria-selected={!isWork}
                aria-controls="panel-services"
                onClick={() => selectTab("services")}
                onKeyDown={handleTopTabKeyDown}
              >
                Services
              </button>
            </div>
            <a
              href="https://github.com/muradcift"
              className="nav-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </nav>
        </header>

        <main id="main-content" className="main-stage">
          {/* WORK PANEL */}
          <section
            id="panel-work"
            className="stage-grid"
            role="tabpanel"
            aria-labelledby="tab-work"
            hidden={!isWork}
          >
            <div className="left-col">
              <h1>Automation, bots, and agent tools built to ship.</h1>
              <p className="intro">
                I’m Murad, an independent developer building Python pipelines, Telegram bots, and
                Web3/MCP tools. Every build is delivered as clean source code you own.
              </p>

              <div
                className="project-list"
                role="tablist"
                aria-label="Selected projects"
                aria-orientation="vertical"
              >
                {PROJECTS.map((project, idx) => {
                  const selected = activeProject === project.id;
                  return (
                    <button
                      key={project.id}
                      ref={(el) => {
                        projectRefs.current[project.id] = el;
                      }}
                      type="button"
                      className="project-row"
                      role="tab"
                      id={`proj-tab-${project.id}`}
                      aria-selected={selected}
                      aria-controls={`stage-${project.id}`}
                      data-project={project.id}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => selectProject(project.id)}
                      onKeyDown={(e) => handleProjectKeyDown(idx, e)}
                    >
                      <div className="project-row-head">
                        <span
                          className="project-title"
                          translate={project.noTranslate ? "no" : undefined}
                        >
                          {project.title}
                        </span>
                        <ChevronIcon />
                      </div>
                      <p className="project-summary">{project.summary}</p>
                    </button>
                  );
                })}
              </div>

              <ContactStrip onAnnounce={announce} />
            </div>

            <div className="right-col">
              {/* Stage 1: AevumGuard */}
              <div
                key={activeProject === "aevumguard" && isWork ? `aevum-${animKey}` : "aevum-idle"}
                id="stage-aevumguard"
                className={`stage-anim ${activeProject === "aevumguard" && isWork ? enterClass : ""}`}
                role="tabpanel"
                aria-labelledby="proj-tab-aevumguard"
                hidden={activeProject !== "aevumguard"}
              >
                <div className="visual-frame">
                  <img
                    id="aevum-preview-img"
                    src={currentAevum.src}
                    width={1280}
                    height={800}
                    fetchPriority="high"
                    alt={currentAevum.alt}
                  />
                </div>
                <div className="stage-meta">
                  <div className="stage-meta-top">
                    <div
                      className="subview-switch"
                      role="group"
                      aria-label="AevumGuard screen view"
                    >
                      <button
                        type="button"
                        className="subview-btn"
                        data-aevum-view="benchmark"
                        aria-pressed={aevumView === "benchmark"}
                        onClick={() => setAevumView("benchmark")}
                      >
                        Benchmark
                      </button>
                      <button
                        type="button"
                        className="subview-btn"
                        data-aevum-view="home"
                        aria-pressed={aevumView === "home"}
                        onClick={() => setAevumView("home")}
                      >
                        Control Center
                      </button>
                    </div>
                    <div className="stage-links">
                      <a
                        href="https://aevum-guard.vercel.app/"
                        className="stage-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live app
                      </a>
                      <a
                        href="https://aevum-guard.vercel.app/benchmark"
                        className="stage-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Benchmark
                      </a>
                      <a
                        href="https://github.com/muradcift/aevum-guard"
                        className="stage-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Source
                      </a>
                    </div>
                  </div>
                  <p className="stage-caption">
                    32/32 adversarial checks passed, EIP-712 signed audit receipts, 10 live QDay
                    testnet transactions.
                  </p>
                </div>
              </div>

              {/* Stage 2: Cartograph */}
              <div
                key={activeProject === "cartograph" && isWork ? `carto-${animKey}` : "carto-idle"}
                id="stage-cartograph"
                className={`stage-anim ${activeProject === "cartograph" && isWork ? enterClass : ""}`}
                role="tabpanel"
                aria-labelledby="proj-tab-cartograph"
                hidden={activeProject !== "cartograph"}
              >
                <div className="visual-frame">
                  <img
                    src="/media/cartograph-explorer.png"
                    width={1280}
                    height={800}
                    alt="Cartograph live dependency graph explorer for Gno.land onyx-1 showing realm crossing surface and ABI functions"
                  />
                </div>
                <div className="stage-meta">
                  <div className="stage-meta-top">
                    <div className="stage-links">
                      <a
                        href="https://cartograph-gno.vercel.app/"
                        className="stage-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live explorer
                      </a>
                      <a
                        href="https://github.com/muradcift/cartograph-gno"
                        className="stage-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Source
                      </a>
                    </div>
                  </div>
                  <p className="stage-caption">
                    Pure Gno package &amp; stateful <span translate="no">onyx-1</span> realm (22
                    live nodes, 89 edges, 11/11 tests) with 6-tool RPC MCP server.
                  </p>
                </div>
              </div>

              {/* Stage 3: Python & Telegram Automation */}
              <div
                key={activeProject === "automation" && isWork ? `auto-${animKey}` : "auto-idle"}
                id="stage-automation"
                className={`stage-anim ${activeProject === "automation" && isWork ? enterClass : ""}`}
                role="tabpanel"
                aria-labelledby="proj-tab-automation"
                hidden={activeProject !== "automation"}
              >
                <div className="visual-frame visual-frame--cli">
                  <div className="cli-stage">
                    <div className="cli-header">
                      <span className="cli-file" translate="no">
                        sync_catalog.py
                      </span>
                      <span className="cli-runtime">Playwright + Telegram Bot</span>
                    </div>

                    <ul className="cli-log" aria-label="Sample pipeline execution output">
                      <li className="cli-cmd" translate="no">
                        $ python sync_catalog.py --source supplier-portal --notify telegram
                      </li>
                      <li className="cli-line">
                        <span className="cli-time">[09:14:02]</span> Restored authenticated session
                        in headless Chromium
                      </li>
                      <li className="cli-line">
                        <span className="cli-time">[09:14:09]</span> Scraped 42 catalog pages,
                        normalized 2,480 SKUs
                      </li>
                      <li className="cli-line">
                        <span className="cli-time">[09:14:11]</span> Deduplication pass complete:
                        0 duplicates, 3 stock alerts
                      </li>
                      <li className="cli-ok">
                        <span className="cli-time">[09:14:12]</span> 2,480 rows exported to
                        catalog.xlsx (typed columns)
                      </li>
                      <li className="cli-ok">
                        <span className="cli-time">[09:14:13]</span> Telegram summary sent to ops
                        channel (message #4182)
                      </li>
                    </ul>

                    <div className="cli-artifact">
                      <div>
                        <span className="cli-artifact-label">Output file</span>
                        <span className="cli-artifact-val" translate="no">
                          catalog.xlsx
                        </span>
                      </div>
                      <div>
                        <span className="cli-artifact-label">Records verified</span>
                        <span className="cli-artifact-val">2,480 rows</span>
                      </div>
                      <div>
                        <span className="cli-artifact-label">Integrity check</span>
                        <span className="cli-artifact-val">0 duplicates</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="stage-meta">
                  <div className="stage-meta-top">
                    <div className="stage-links">
                      <a
                        href="https://github.com/muradcift"
                        className="stage-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        GitHub
                      </a>
                    </div>
                  </div>
                  <p className="stage-caption">
                    Full source repository, <span translate="no">.env</span> template, retry logs,
                    and one-command setup <span translate="no">README</span>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SERVICES PANEL */}
          <section
            id="panel-services"
            className="stage-grid"
            role="tabpanel"
            aria-labelledby="tab-services"
            hidden={isWork}
          >
            <div className="left-col">
              <h1>Fixed-scope builds with clear turnaround.</h1>
              <p className="intro">
                I take on small, well-defined engineering builds for founders and teams — no
                open-ended retainers required.
              </p>

              <div className="services-list">
                {SERVICES.map((service) => (
                  <div key={service.title} className="service-row">
                    <div className="service-head">
                      <h2 className="service-title">{service.title}</h2>
                      <span className="service-eta">{service.eta}</span>
                    </div>
                    <p className="service-desc">{service.desc}</p>
                  </div>
                ))}
              </div>

              <p className="process-note">
                Send a short email with your workflow, inputs, and target output. I reply with a
                fixed quote and delivery date, then hand over the full repository and setup guide.
              </p>

              <ContactStrip onAnnounce={announce} />
            </div>

            <div
              key={!isWork ? `services-${animKey}` : "services-idle"}
              className={`right-col stage-anim ${!isWork ? enterClass : ""}`}
              id="stage-services"
            >
              <div className="handoff-frame">
                <h2 className="handoff-heading">What every handoff includes</h2>
                <pre className="repo-tree" translate="no">
                  {"delivery-repo/\n"}
                  {"├── README.md          "}
                  <span className="repo-comment"># setup, env vars, and runbook</span>
                  {"\n├── .env.example       "}
                  <span className="repo-comment"># API keys and target endpoints</span>
                  {"\n├── src/               "}
                  <span className="repo-comment"># modular source code you own</span>
                  {"\n├── tests/             "}
                  <span className="repo-comment"># smoke and regression checks</span>
                  {"\n└── run.bat / run.sh   "}
                  <span className="repo-comment"># one-command local launcher</span>
                </pre>

                <div className="handoff-divider" aria-hidden="true" />

                <div className="brief-header">
                  <label htmlFor="starter-brief" className="brief-label">
                    Starter brief
                  </label>
                  <button
                    type="button"
                    className="btn-quiet"
                    id="copy-brief-btn"
                    onClick={handleCopyBrief}
                  >
                    {briefState === "copied"
                      ? "Brief copied"
                      : briefState === "failed"
                        ? "Select text to copy"
                        : "Copy starter brief"}
                  </button>
                </div>
                <textarea
                  id="starter-brief"
                  name="starterBrief"
                  className="brief-textarea"
                  rows={4}
                  autoComplete="off"
                  spellCheck={false}
                  value={briefText}
                  onChange={(e) => setBriefText(e.target.value)}
                />
              </div>
            </div>
          </section>
        </main>
      </div>

      <div id="live-status" className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    </>
  );
}
