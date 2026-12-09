"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

type SectionId = "work" | "services" | "contact";
type ShotKey = "benchmark" | "home";
type BenchKey = "blocked" | "escrow" | "instant" | "tamper";
type ToolKey = "alert" | "relay" | "report";

interface LightboxState {
  src: string;
  alt: string;
  caption: string;
}

function BrandMark({ surface }: { surface: "light" | "dark" }) {
  const mainFill = surface === "light" ? "#121915" : "#F5F6F4";
  const accentFill = surface === "light" ? "#135D43" : "#9FD8B4";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="10" y="14" width="12" height="36" fill={mainFill} />
      <polygon points="22,34 42,14 42,32 31,43" fill={mainFill} />
      <rect x="42" y="32" width="12" height="18" fill={accentFill} />
    </svg>
  );
}

const EMAIL = "muradcift@gmail.com";

const SHOTS: Record<
  ShotKey,
  { src: string; alt: string; caption: string; lightboxCaption: string }
> = {
  benchmark: {
    src: "/media/aevumguard-benchmark.png",
    alt: "AevumGuard benchmark page: 32 of 32 scenarios passing, 24 attacks blocked, 4 escrow escalations, signed receipt verified",
    caption:
      "The live benchmark runs 32 scenarios in the browser against the same policy rules used by the vault.",
    lightboxCaption:
      "AevumGuard benchmark page. All 32 adversarial scenarios pass, and the results are sealed into a signed audit receipt.",
  },
  home: {
    src: "/media/aevumguard-home.png",
    alt: "AevumGuard control center: vaults with per-transaction and daily caps, Confirmation of Payee allowlists, and human approval queues",
    caption:
      "The control center shows guarded vaults, agent mandates, Confirmation of Payee allowlists, and the approval queue.",
    lightboxCaption:
      "AevumGuard control center. The view shows guarded vaults, agent mandates, and human approval queues.",
  },
};

const BENCH_ORDER: ReadonlyArray<{
  key: BenchKey;
  width: string;
  segClass: string;
  dotClass: string;
}> = [
  { key: "blocked", width: "75%", segClass: "seg-blocked", dotClass: "dot-blocked" },
  { key: "escrow", width: "12.5%", segClass: "seg-escrow", dotClass: "dot-escrow" },
  { key: "instant", width: "9.375%", segClass: "seg-instant", dotClass: "dot-instant" },
  { key: "tamper", width: "3.125%", segClass: "seg-tamper", dotClass: "dot-tamper" },
];

const BENCH_DATA: Record<
  BenchKey,
  { count: number; title: string; text: string }
> = {
  blocked: {
    count: 24,
    title: "Blocked outright",
    text: "The policy rejects these payments before they leave the vault. This category covers unverified payees, spending cap breaches, and payments outside the agreed mandate. Each rejection is recorded in the signed receipt.",
  },
  escrow: {
    count: 4,
    title: "Escrowed for 24 hours",
    text: "Payments that need human review wait in escrow for 24 hours. A reviewer can approve the payment or reject it during that window, and both decisions are written to the audit receipt.",
  },
  instant: {
    count: 3,
    title: "Allowed instantly",
    text: "Payments to verified payees that stay within the per-transaction and daily caps go through immediately. The control checks run before the payment is sent, so safe payments do not need manual review.",
  },
  tamper: {
    count: 1,
    title: "Tamper check",
    text: "Changing any field in a sealed receipt breaks verification because the hash chain and the signature no longer match the contents. Anyone with the receipt can run this check locally.",
  },
};

const TOOLS: Record<
  ToolKey,
  { label: string; blurb: string; call: string; output: string }
> = {
  alert: {
    label: "Telegram alert",
    blurb:
      "A scheduled API check that retries with backoff and posts failures to Telegram.",
    call: "$ python -m ops_bot watch --target api.example.com",
    output: `$ python -m ops_bot watch --target api.example.com
[09:41:07] check failed: HTTP 503 (failure 3 of 3)
[09:41:07] telegram send ok: chat -1001234, message 881
[09:41:07] next check in 60s, backoff reset on success`,
  },
  relay: {
    label: "Webhook relay",
    blurb:
      "A webhook relay that verifies signatures, forwards events, and logs each delivery.",
    call: "$ python -m ops_bot relay --from webhook --to telegram",
    output: `$ python -m ops_bot relay --from webhook --to telegram
[10:02:31] POST /hooks/deploy 200 in 42ms, forwarded to #ops
[10:05:12] POST /hooks/deploy 200 in 38ms, forwarded to #ops
[10:05:12] signature verified: HMAC-SHA256 ok`,
  },
  report: {
    label: "Daily report",
    blurb:
      "A daily summary job that collects check results and sends one Telegram message.",
    call: "$ python -m ops_bot report --daily --channel telegram",
    output: `$ python -m ops_bot report --daily --channel telegram
[08:00:00] collected 14 checks, 2 failures, 0 missed runs
[08:00:01] sent summary: 1 message, 312 chars
[08:00:01] log saved: runs/2026-12-08.jsonl`,
  },
};

async function copyText(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function PortfolioApp() {
  const progressRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const heroCopyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contactCopyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const jsonCopyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<SectionId | null>(null);
  const [shotKey, setShotKey] = useState<ShotKey>("benchmark");
  const [benchKey, setBenchKey] = useState<BenchKey>("blocked");
  const [toolKey, setToolKey] = useState<ToolKey>("alert");
  const [heroCopyStatus, setHeroCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [contactCopyStatus, setContactCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [copyFeedback, setCopyFeedback] = useState("");
  const [jsonCopyStatus, setJsonCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [lightbox, setLightbox] = useState<LightboxState>({
    src: "/media/aevumguard-benchmark.png",
    alt: "",
    caption: "",
  });

  // Scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const bar = progressRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active nav section observer
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids: SectionId[] = ["work", "services", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id as SectionId);
          }
        });
      },
      { rootMargin: "-38% 0px -52% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Preload secondary AevumGuard screenshot
  useEffect(() => {
    const preload = new window.Image();
    preload.src = SHOTS.home.src;
  }, []);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (heroCopyTimerRef.current) clearTimeout(heroCopyTimerRef.current);
      if (contactCopyTimerRef.current) clearTimeout(contactCopyTimerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      if (jsonCopyTimerRef.current) clearTimeout(jsonCopyTimerRef.current);
    };
  }, []);

  const openLightbox = useCallback((src: string, alt: string, caption: string) => {
    setLightbox({ src, alt, caption });
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
      dialog.focus();
    }
  }, []);

  const flashFeedback = useCallback((msg: string) => {
    setCopyFeedback(msg);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setCopyFeedback(""), 2600);
  }, []);

  const handleCopyEmail = useCallback(
    async (source: "hero" | "contact") => {
      const ok = await copyText(EMAIL);
      const nextStatus = ok ? "copied" : "failed";
      if (source === "hero") {
        setHeroCopyStatus(nextStatus);
        if (heroCopyTimerRef.current) clearTimeout(heroCopyTimerRef.current);
        heroCopyTimerRef.current = setTimeout(() => setHeroCopyStatus("idle"), 2200);
      } else {
        setContactCopyStatus(nextStatus);
        if (contactCopyTimerRef.current) clearTimeout(contactCopyTimerRef.current);
        contactCopyTimerRef.current = setTimeout(() => setContactCopyStatus("idle"), 2200);
      }
      if (ok) flashFeedback(`Email copied: ${EMAIL}`);
    },
    [flashFeedback]
  );

  const handleCopyToolOutput = useCallback(async () => {
    const ok = await copyText(TOOLS[toolKey].output);
    setJsonCopyStatus(ok ? "copied" : "failed");
    if (jsonCopyTimerRef.current) clearTimeout(jsonCopyTimerRef.current);
    jsonCopyTimerRef.current = setTimeout(() => setJsonCopyStatus("idle"), 2000);
  }, [toolKey]);

  const currentShot = SHOTS[shotKey];
  const currentBench = BENCH_DATA[benchKey];
  const currentTool = TOOLS[toolKey];

  return (
    <>
      <a className="skip" href="#work">
        Skip to the work
      </a>
      <div className="progress" ref={progressRef} aria-hidden="true" />

      <header className="site-header" id="siteHeader">
        <div className="wrap header-in">
          <a
            className="brand"
            href="#top"
            aria-label="Muhammed Murad Ciftci, back to top"
          >
            <span className="brand-mark" aria-hidden="true">
              <BrandMark surface="light" />
            </span>
            <span className="brand-name">Murad Ciftci</span>
            <span className="brand-handle mono">@muradcift</span>
          </a>
          <nav className="main-nav" aria-label="Primary">
            <a href="#work" className={activeNav === "work" ? "active" : undefined}>
              Work
            </a>
            <a
              href="#services"
              className={activeNav === "services" ? "active" : undefined}
            >
              Services
            </a>
            <a
              href="#contact"
              className={activeNav === "contact" ? "active" : undefined}
            >
              Contact
            </a>
          </nav>
          <a
            className="btn btn-pine btn-sm header-gh"
            href="https://github.com/muradcift"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <span aria-hidden="true">&#8599;</span>
          </a>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobileNav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
        <nav
          className="mobile-nav"
          id="mobileNav"
          aria-label="Mobile"
          hidden={!menuOpen}
        >
          <a href="#work" onClick={() => setMenuOpen(false)}>
            Work
          </a>
          <a href="#services" onClick={() => setMenuOpen(false)}>
            Services
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>
          <a
            href="https://github.com/muradcift"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            GitHub &#8599;
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" id="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1>MCP servers, automation, and on-chain tools.</h1>
              <p className="lead">
                I am <strong>Muhammed Murad Ciftci</strong>, known online as{" "}
                <span className="mono">@muradcift</span>. I am an independent
                developer who builds TypeScript MCP servers, Python and Telegram
                automation, and tools for public networks such as Gno.land. The
                projects below are live, and each one links to its source code.
              </p>
              <div className="hero-ctas">
                <a className="btn btn-pine" href="#work">
                  See the work <span aria-hidden="true">&#8595;</span>
                </a>
                <a
                  className="btn btn-ghost"
                  href={`mailto:${EMAIL}?subject=Build%20enquiry`}
                >
                  Email me <span aria-hidden="true">&#8599;</span>
                </a>
              </div>
              <p className="hero-meta">
                <button
                  className="copy-email"
                  type="button"
                  aria-label={`Copy email address ${EMAIL}`}
                  onClick={() => void handleCopyEmail("hero")}
                >
                  <span className="mono">{EMAIL}</span>
                  <span
                    className={
                      heroCopyStatus !== "idle"
                        ? "copy-email-state mono done"
                        : "copy-email-state mono"
                    }
                  >
                    {heroCopyStatus === "copied"
                      ? "Copied"
                      : heroCopyStatus === "failed"
                        ? "Copy failed"
                        : "Copy"}
                  </span>
                </button>
              </p>
            </div>

            <div className="hero-visual">
              <div className="plate-stack">
                <figure className="plate plate-back">
                  <button
                    type="button"
                    className="plate-open"
                    aria-label="Enlarge AevumGuard benchmark screenshot"
                    onClick={() =>
                      openLightbox(
                        "/media/aevumguard-benchmark.png",
                        "AevumGuard benchmark page showing 32 of 32 scenarios passing",
                        "AevumGuard benchmark page. All 32 adversarial scenarios pass, and the results are sealed into a signed audit receipt."
                      )
                    }
                  >
                    <img
                      src="/media/aevumguard-benchmark.png"
                      alt="AevumGuard benchmark page showing 32 of 32 scenarios passing"
                      width={1280}
                      height={800}
                      loading="eager"
                    />
                  </button>
                  <span className="shot-tag mono num">32/32</span>
                </figure>
                <figure className="plate plate-front">
                  <button
                    type="button"
                    className="plate-open"
                    aria-label="Enlarge Cartograph explorer screenshot"
                    onClick={() =>
                      openLightbox(
                        "/media/cartograph-explorer.png",
                        "Cartograph explorer showing the dependency graph for a Gno realm",
                        "Cartograph explorer on Gno.land onyx-1. The view shows the dependency graph and blast radius for gno.land/r/sys/users."
                      )
                    }
                  >
                    <img
                      src="/media/cartograph-explorer.png"
                      alt="Cartograph explorer showing the dependency graph for a Gno realm"
                      width={1280}
                      height={800}
                      loading="eager"
                    />
                  </button>
                  <span className="shot-tag mono">Live on onyx-1</span>
                </figure>
              </div>
              <p className="fig-cap mono">
                AevumGuard benchmark behind, Cartograph explorer in front. Tap
                or click either image to view full screen.
              </p>
            </div>
          </div>

          <div className="wrap">
            <div className="ledger-strip" role="list">
              <a className="ledger-cell" href="#aevumguard" role="listitem">
                <span className="ledger-no mono num">01</span>
                <span className="ledger-name">AevumGuard</span>
                <span className="ledger-fact">
                  Payment security for AI agents.{" "}
                  <strong>
                    <span className="num">32</span> of 32
                  </strong>{" "}
                  benchmark scenarios pass.
                </span>
                <span className="ledger-arrow" aria-hidden="true">
                  &#8594;
                </span>
              </a>
              <a className="ledger-cell" href="#cartograph" role="listitem">
                <span className="ledger-no mono num">02</span>
                <span className="ledger-name">Cartograph</span>
                <span className="ledger-fact">
                  A realm and package explorer for Gno.land on{" "}
                  <strong>onyx-1</strong>.
                </span>
                <span className="ledger-arrow" aria-hidden="true">
                  &#8594;
                </span>
              </a>
              <a className="ledger-cell" href="#ops-automation" role="listitem">
                <span className="ledger-no mono num">03</span>
                <span className="ledger-name">Ops automation</span>
                <span className="ledger-fact">
                  Python, Playwright, and Telegram bots for monitoring, relays,
                  and scheduled jobs.
                </span>
                <span className="ledger-arrow" aria-hidden="true">
                  &#8594;
                </span>
              </a>
            </div>
          </div>
        </section>

        <section className="section work" id="work" aria-labelledby="workTitle">
          <div className="wrap">
            <div className="section-head">
              <h2 id="workTitle">Selected work</h2>
              <p className="section-head-note">
                Three live systems are shown below. Each project links to a
                running deployment or to the source code, so you can check the
                result yourself.
              </p>
            </div>

            <article className="project" id="aevumguard">
              <header className="project-head">
                <h3>AevumGuard</h3>
                <p className="project-tag">
                  Confirmation of Payee checks and payment controls for AI
                  agents, with signed audit receipts for every decision.
                </p>
              </header>

              <div className="project-grid">
                <div className="project-media">
                  <div
                    className="shot-switch"
                    role="group"
                    aria-label="Choose AevumGuard screenshot"
                  >
                    <button
                      type="button"
                      className={
                        shotKey === "benchmark"
                          ? "shot-btn is-active"
                          : "shot-btn"
                      }
                      aria-pressed={shotKey === "benchmark"}
                      onClick={() => setShotKey("benchmark")}
                    >
                      Benchmark
                    </button>
                    <button
                      type="button"
                      className={
                        shotKey === "home" ? "shot-btn is-active" : "shot-btn"
                      }
                      aria-pressed={shotKey === "home"}
                      onClick={() => setShotKey("home")}
                    >
                      Control center
                    </button>
                  </div>
                  <figure className="shot-frame">
                    <button
                      type="button"
                      className="plate-open"
                      aria-label="Enlarge screenshot"
                      onClick={() =>
                        openLightbox(
                          currentShot.src,
                          currentShot.alt,
                          currentShot.lightboxCaption
                        )
                      }
                    >
                      <img
                        key={shotKey}
                        className="fade"
                        src={currentShot.src}
                        alt={currentShot.alt}
                        width={1280}
                        height={800}
                        loading="lazy"
                      />
                    </button>
                    <span className="shot-tag mono num">32/32</span>
                  </figure>
                  <p className="fig-cap mono">{currentShot.caption}</p>
                </div>

                <div className="project-body">
                  <p className="project-lede">
                    AevumGuard sits between an AI agent and its wallet.
                    Per-transaction and daily spending caps limit what an agent
                    can send. A Confirmation of Payee allowlist limits where it
                    can send. Payments that need review wait in escrow for human
                    approval. Every outcome is written to a hash-chained audit
                    receipt signed with{" "}
                    <span className="mono inline-code">EIP-712</span> under the
                    schema{" "}
                    <span className="mono inline-code">
                      aevum-audit-receipt/v1
                    </span>
                    , and anyone can verify that receipt locally.
                  </p>
                  <dl className="specs">
                    <div>
                      <dt>Agent surface</dt>
                      <dd>
                        6-tool MCP server, published as{" "}
                        <span className="mono inline-code">
                          @aevum-kit/mcp-server
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt>Receipts</dt>
                      <dd>
                        Hash-chained with{" "}
                        <span className="mono inline-code">keccak256</span> and
                        signed with EIP-712
                      </dd>
                    </div>
                    <div>
                      <dt>Benchmark</dt>
                      <dd>
                        <span className="num">32</span> scenarios in{" "}
                        <span className="num">7</span> categories, runnable in
                        the browser
                      </dd>
                    </div>
                    <div>
                      <dt>Policy</dt>
                      <dd>
                        Per-transaction and daily caps, payee allowlist, 24-hour
                        escrow, kill switch
                      </dd>
                    </div>
                  </dl>
                  <p className="project-links">
                    <a
                      className="btn btn-pine btn-sm"
                      href="https://aevum-guard.vercel.app/benchmark"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Run the benchmark <span aria-hidden="true">&#8599;</span>
                    </a>
                    <a
                      className="btn btn-ghost btn-sm"
                      href="https://github.com/muradcift/aevum-guard"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Source on GitHub <span aria-hidden="true">&#8599;</span>
                    </a>
                  </p>
                </div>
              </div>

              <div className="bench">
                <div className="bench-head">
                  <h4>How the 32 scenarios break down</h4>
                  <p>
                    Select any outcome to read what the suite proved on its last
                    live run.
                  </p>
                </div>
                <div className="bench-grid">
                  <div>
                    <div
                      className="bench-bar"
                      role="img"
                      aria-label="Benchmark outcome breakdown: 24 blocked outright, 4 escrowed for 24 hours, 3 allowed instantly, 1 tamper check. Total 32."
                    >
                      {BENCH_ORDER.map((item) => (
                        <span
                          key={item.key}
                          className={`seg ${item.segClass}${
                            benchKey === item.key ? " is-active" : ""
                          }`}
                          style={{ "--w": item.width } as CSSProperties}
                          aria-hidden="true"
                          onClick={() => setBenchKey(item.key)}
                        />
                      ))}
                    </div>
                    <ul className="bench-legend">
                      {BENCH_ORDER.map((item) => {
                        const info = BENCH_DATA[item.key];
                        const active = benchKey === item.key;
                        return (
                          <li key={item.key}>
                            <button
                              type="button"
                              className={
                                active ? "bench-opt is-active" : "bench-opt"
                              }
                              aria-pressed={active}
                              onClick={() => setBenchKey(item.key)}
                            >
                              <span
                                className={`dot ${item.dotClass}`}
                                aria-hidden="true"
                              />
                              {info.title}
                              <span className="bench-opt-count mono num">
                                {info.count}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <div className="bench-detail" aria-live="polite">
                    <p className="bench-detail-count num">
                      <span>{currentBench.count}</span>
                      <span className="bench-detail-of num">/ 32</span>
                    </p>
                    <h5>{currentBench.title}</h5>
                    <p>{currentBench.text}</p>
                    <p className="bench-detail-src mono num">
                      AevumGuard live benchmark, 7 categories
                    </p>
                  </div>
                </div>
              </div>
            </article>

            <article className="project project-flip" id="cartograph">
              <header className="project-head">
                <h3>Cartograph</h3>
                <p className="project-tag">
                  An explorer for realms and packages on Gno.land (onyx-1), with
                  dependency and blast radius views.
                </p>
              </header>

              <div className="project-grid">
                <div className="project-media">
                  <figure className="shot-frame">
                    <button
                      type="button"
                      className="plate-open"
                      aria-label="Enlarge Cartograph explorer screenshot"
                      onClick={() =>
                        openLightbox(
                          "/media/cartograph-explorer.png",
                          "Cartograph explorer: dependency graph of Gno realms with stateful and critical flags and blast radius scoring",
                          "Cartograph explorer on Gno.land onyx-1. The view shows the dependency graph and blast radius for gno.land/r/sys/users."
                        )
                      }
                    >
                      <img
                        src="/media/cartograph-explorer.png"
                        alt="Cartograph explorer: dependency graph of Gno realms with stateful and critical flags and blast radius scoring"
                        width={1280}
                        height={800}
                        loading="lazy"
                      />
                    </button>
                    <span className="shot-tag mono">Live on onyx-1</span>
                  </figure>
                  <p className="fig-cap mono">
                    The explorer showing{" "}
                    <span className="inline-code">gno.land/r/sys/users</span>.
                    The graph, matrix, and Mermaid views all read from the same
                    indexed data.
                  </p>
                </div>

                <div className="project-body">
                  <p className="project-lede">
                    Before you integrate with a realm or audit one, you need to
                    know what calls what, what can change state, and what else
                    would be affected. Cartograph indexes the live Gno.land
                    onyx-1 realm set and presents it as an explorable surface.
                    You can inspect packages, inbound and outbound edges,
                    critical and stateful flags, and the transitive blast radius
                    of a change. The interface is a Next.js web application.
                  </p>
                  <dl className="specs">
                    <div>
                      <dt>Network</dt>
                      <dd>
                        Gno.land,{" "}
                        <span className="mono inline-code">onyx-1</span> live
                        realm set
                      </dd>
                    </div>
                    <div>
                      <dt>Indexed</dt>
                      <dd>Packages, realms, and live chain activity</dd>
                    </div>
                    <div>
                      <dt>Views</dt>
                      <dd>Dependency graph, matrix view, and Mermaid export</dd>
                    </div>
                    <div>
                      <dt>Surface</dt>
                      <dd>
                        Dependents, treasury exposure, and ABI details per realm
                      </dd>
                    </div>
                  </dl>
                  <p className="project-links">
                    <a
                      className="btn btn-pine btn-sm"
                      href="https://cartograph-gno.vercel.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open the live explorer{" "}
                      <span aria-hidden="true">&#8599;</span>
                    </a>
                    <a
                      className="btn btn-ghost btn-sm"
                      href="https://github.com/muradcift/cartograph-gno"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Source on GitHub <span aria-hidden="true">&#8599;</span>
                    </a>
                  </p>
                </div>
              </div>
            </article>

            <article className="project" id="ops-automation">
              <header className="project-head">
                <h3>Python and Telegram ops automation</h3>
                <p className="project-tag">
                  Monitoring bots, webhook relays, and scheduled jobs that send
                  their alerts to Telegram and keep running unattended.
                </p>
              </header>

              <div className="project-grid">
                <div className="project-media">
                  <div className="terminal">
                    <div className="terminal-head">
                      <span className="tdots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="terminal-title mono">
                        ops-bot: example session
                      </span>
                      <span className="terminal-badge mono">
                        Example output
                      </span>
                    </div>
                    <div
                      className="tool-row"
                      role="group"
                      aria-label="Choose an automation example"
                    >
                      {(["alert", "relay", "report"] as ToolKey[]).map((key) => {
                        const active = toolKey === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            className={
                              active ? "tool-btn is-active" : "tool-btn"
                            }
                            aria-pressed={active}
                            onClick={() => setToolKey(key)}
                          >
                            {TOOLS[key].label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="tool-blurb" aria-live="polite">
                      {currentTool.blurb}
                    </p>
                    <pre
                      key={toolKey}
                      className="tool-out num swap"
                      tabIndex={0}
                      aria-label="Example terminal output"
                    >
                      <code>{currentTool.output}</code>
                    </pre>
                    <div className="terminal-foot">
                      <span className="mono num">{currentTool.call}</span>
                      <button
                        type="button"
                        className={
                          jsonCopyStatus === "copied"
                            ? "copy-json mono done"
                            : "copy-json mono"
                        }
                        onClick={() => void handleCopyToolOutput()}
                      >
                        {jsonCopyStatus === "copied"
                          ? "Copied"
                          : jsonCopyStatus === "failed"
                            ? "Copy failed"
                            : "Copy output"}
                      </button>
                    </div>
                  </div>
                  <p className="fig-cap mono">
                    Example output shapes from a monitoring bot. The same
                    pattern covers API checks, browser extraction with
                    Playwright, and alert relays.
                  </p>
                </div>

                <div className="project-body">
                  <p className="project-lede">
                    Small services often need a reliable pair of eyes. These
                    bots check APIs and websites on a schedule, extract data
                    with Playwright, forward signed webhooks between systems,
                    and send a short report to Telegram when something needs
                    attention. They are written in Python, with TypeScript used
                    where an MCP tool or a Node service fits the job better.
                  </p>
                  <dl className="specs">
                    <div>
                      <dt>Built with</dt>
                      <dd>
                        Python, Playwright, TypeScript, and the Telegram Bot API
                      </dd>
                    </div>
                    <div>
                      <dt>Runs</dt>
                      <dd>
                        Scheduled checks, extraction jobs, and webhook relays
                      </dd>
                    </div>
                    <div>
                      <dt>Alerts</dt>
                      <dd>
                        Telegram messages with retries, backoff, and run logs
                      </dd>
                    </div>
                    <div>
                      <dt>Delivery</dt>
                      <dd>Source code, configuration notes, and a short runbook</dd>
                    </div>
                  </dl>
                  <p className="project-links">
                    <a
                      className="btn btn-pine btn-sm"
                      href={`mailto:${EMAIL}?subject=Python%20and%20Telegram%20automation`}
                    >
                      Ask about a bot <span aria-hidden="true">&#8599;</span>
                    </a>
                  </p>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section
          className="section services"
          id="services"
          aria-labelledby="servicesTitle"
        >
          <div className="wrap">
            <div className="section-head">
              <h2 id="servicesTitle">Services</h2>
              <p className="section-head-note">
                Each engagement starts with a written scope and a price in USD.
                USDC is accepted at the agreed rate. You approve the scope
                before work begins.
              </p>
            </div>

            <div className="wo-grid">
              <article className="work-order">
                <h3>MCP servers</h3>
                <p className="wo-for">
                  A production TypeScript MCP server built from your REST or
                  OpenAPI specification, so agents can call your API through
                  typed tools.
                </p>
                <p className="wo-price num">
                  <span className="wo-from">From</span>
                  <span className="wo-cur">$</span>600
                </p>
                <p className="wo-terms mono num">5 days, USD or USDC</p>
                <ul className="wo-list">
                  <li>Typed tools shaped around your endpoints</li>
                  <li>Streamable HTTP endpoint when you need one</li>
                  <li>Setup notes for Claude Code and Cursor</li>
                  <li>Integration tests against the live API</li>
                </ul>
                <a
                  className="btn btn-pine wo-cta"
                  href={`mailto:${EMAIL}?subject=MCP%20server%20build&body=Hi%20Murad%2C%0A%0AI%20would%20like%20an%20MCP%20server%20for%3A%0A%0AAPI%20or%20specification%3A%0ADeadline%3A%0APayment%20(USD%20or%20USDC)%3A%0A%0AThanks.`}
                >
                  Discuss an MCP server <span aria-hidden="true">&#8599;</span>
                </a>
              </article>

              <article className="work-order">
                <h3>Python and Telegram bots</h3>
                <p className="wo-for">
                  Monitoring, alerting, and extraction jobs in Python, built to
                  keep running on a schedule after handover.
                </p>
                <p className="wo-price num">
                  <span className="wo-from">From</span>
                  <span className="wo-cur">$</span>350
                </p>
                <p className="wo-terms mono num">
                  Priced after scoping, USD or USDC
                </p>
                <ul className="wo-list">
                  <li>Custom monitoring and Telegram alerting</li>
                  <li>Data extraction and scheduled jobs</li>
                  <li>Webhook relays between your systems</li>
                  <li>Run logs and configuration notes included</li>
                </ul>
                <a
                  className="btn btn-pine wo-cta"
                  href={`mailto:${EMAIL}?subject=Python%20and%20Telegram%20bot&body=Hi%20Murad%2C%0A%0AI%20would%20like%20a%20Python%20or%20Telegram%20bot%3A%0A%0AWhat%20to%20monitor%20or%20run%3A%0AWhere%20alerts%20should%20go%3A%0APayment%20(USD%20or%20USDC)%3A%0A%0AThanks.`}
                >
                  Discuss a bot <span aria-hidden="true">&#8599;</span>
                </a>
              </article>

              <article className="work-order">
                <h3>Ongoing retainers</h3>
                <p className="wo-for">
                  Monthly maintenance for MCP servers and bots that are already
                  in production and need small, regular updates.
                </p>
                <p className="wo-price num">
                  <span className="wo-from">From</span>
                  <span className="wo-cur">$</span>300
                  <span className="wo-per">/mo</span>
                </p>
                <p className="wo-terms mono num">Monthly, USD or USDC</p>
                <ul className="wo-list">
                  <li>New endpoints as your API grows</li>
                  <li>Schema changes handled before they break clients</li>
                  <li>Monitoring of the bots and servers already shipped</li>
                  <li>Small defined changes each month</li>
                </ul>
                <a
                  className="btn btn-pine wo-cta"
                  href={`mailto:${EMAIL}?subject=Ongoing%20retainer&body=Hi%20Murad%2C%0A%0AI%20would%20like%20to%20discuss%20a%20monthly%20retainer%20for%3A%0A%0ASystems%20to%20maintain%3A%0AExpected%20monthly%20changes%3A%0APayment%20(USD%20or%20USDC)%3A%0A%0AThanks.`}
                >
                  Discuss a retainer <span aria-hidden="true">&#8599;</span>
                </a>
              </article>
            </div>

            <p className="services-foot">
              You send the specification and the deadline. I reply with a scope,
              a price, and a delivery date. After you approve the scope, I build
              the service, test it against the live system, and hand over the
              code with documentation.
            </p>
          </div>
        </section>

        <section
          className="section contact"
          id="contact"
          aria-labelledby="contactTitle"
        >
          <div className="wrap">
            <h2 className="contact-title" id="contactTitle">
              Tell me what you need built.
            </h2>
            <p className="contact-note">
              Send a short description of the API or workflow, your deadline,
              and whether you prefer to pay in USD or USDC. I will reply with a
              scope and a price.
            </p>

            <div className="contact-row">
              <a
                className="contact-email mono"
                href={`mailto:${EMAIL}?subject=Build%20enquiry`}
              >
                {EMAIL}
              </a>
              <button
                className="btn btn-light"
                type="button"
                onClick={() => void handleCopyEmail("contact")}
              >
                {contactCopyStatus === "copied"
                  ? "Copied"
                  : contactCopyStatus === "failed"
                    ? "Copy failed"
                    : "Copy email"}
              </button>
            </div>
            <p className="copy-feedback mono" aria-live="polite">
              {copyFeedback}
            </p>

            <ul className="contact-links">
              <li>
                <a
                  href="https://github.com/muradcift"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>GitHub</span>
                  <span className="mono">github.com/muradcift</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </li>
              <li>
                <a
                  href="https://aevum-guard.vercel.app/benchmark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>AevumGuard benchmark</span>
                  <span className="mono">aevum-guard.vercel.app</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </li>
              <li>
                <a
                  href="https://cartograph-gno.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Cartograph live</span>
                  <span className="mono">cartograph-gno.vercel.app</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/muradcift/aevum-guard"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>AevumGuard source</span>
                  <span className="mono">github.com/muradcift/aevum-guard</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-in">
          <p className="footer-brand">
            <span className="brand-mark brand-mark-sm" aria-hidden="true">
              <BrandMark surface="dark" />
            </span>{" "}
            <span>
              &copy; <span className="num">2026</span> Muhammed Murad Ciftci
            </span>{" "}
            <span className="mono">@muradcift</span>
          </p>
          <p className="footer-colo mono">
            Set in Schibsted Grotesk and IBM Plex Mono. Screenshots show the
            live interfaces.
          </p>
          <a className="to-top mono" href="#top">
            Back to top <span aria-hidden="true">&#8593;</span>
          </a>
        </div>
      </footer>

      <dialog
        className="lightbox"
        ref={dialogRef}
        tabIndex={-1}
        aria-labelledby="lightboxCaption"
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            dialogRef.current.close();
          }
        }}
      >
        <form method="dialog" className="lightbox-close-wrap">
          <button
            className="lightbox-close"
            value="close"
            aria-label="Close enlarged image"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </form>
        <img
          className="lightbox-img"
          src={lightbox.src}
          alt={lightbox.alt}
          width={1280}
          height={800}
        />
        <p className="lightbox-cap" id="lightboxCaption">
          {lightbox.caption}
        </p>
      </dialog>
    </>
  );
}
