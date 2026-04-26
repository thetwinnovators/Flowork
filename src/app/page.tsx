import Link from "next/link";
import Image from "next/image";
import {
  RiArrowRightLine,
  RiCheckLine,
  RiFlashlightLine,
  RiShieldCheckLine,
  RiTimeLine,
  RiLayoutGridLine,
  RiReceiptLine,
  RiFileList3Line,
  RiCalendarLine,
} from "@remixicon/react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">

      {/* ── Navigation ───────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 bg-[color:var(--surface-overlay)] backdrop-blur border-b border-border-subtle">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
              <RiFlashlightLine size={16} />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-text-primary">
              Flowerk<span className="text-[var(--accent)]">.io</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-[13px] text-text-secondary">
            <a href="#features" className="hover:text-text-primary transition">Features</a>
            <a href="#how" className="hover:text-text-primary transition">How it works</a>
            <a href="#integrations" className="hover:text-text-primary transition">Integrations</a>
            <a href="#pricing" className="hover:text-text-primary transition">Pricing</a>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-3 py-1.5 text-[13px] font-medium text-text-secondary hover:text-text-primary transition"
            >
              Sign in
            </Link>
            <Link href="/signup" className="btn-primary">
              Get started
              <RiArrowRightLine size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section
        className="pt-40 pb-24 px-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #E6F7F7 0%, #FFFFFF 50%, #FFF4ED 100%)' }}
      >
        <div className="max-w-5xl mx-auto text-center relative z-10 fw-stagger-children">
          <div className="mb-8 inline-flex items-center gap-3 px-5 py-2.5 bg-white/70 text-[13px] font-bold uppercase tracking-[0.15em] text-text-primary rounded-full backdrop-blur-xl border border-white shadow-[0_8px_16px_rgba(0,0,0,0.06)]">
            <RiTimeLine size={18} className="text-[var(--accent)]" />
            For US small businesses
          </div>
          <h1 className="text-[56px] md:text-[96px] font-black tracking-[-0.04em] leading-[1.0] mb-8 text-text-primary">
            Automate your{" "}
            <span className="relative inline-block">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[var(--accent)] via-teal-400 to-indigo-500">
                back-office
              </span>
            </span>
          </h1>
          <p className="text-[20px] md:text-[24px] text-text-secondary max-w-3xl mx-auto leading-relaxed mb-12 font-medium">
            Stop doing manual chores. Flowerk.io processes documents, handles portal submissions, and manages compliance—on autopilot.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/signup" className="btn-primary" style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "10px" }}>
              Start building for free
              <RiArrowRightLine size={16} />
            </Link>
            <Link href="/login" className="btn-secondary" style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "10px" }}>
              Book a demo
            </Link>
          </div>
        </div>
      </section>

      {/* ── Hero visual ──────────────────────────────────────────────────────── */}
      <section className="pb-40 px-6 relative z-10">
        <div className="max-w-6xl mx-auto fw-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="relative rounded-xl border border-white/60 bg-white/40 backdrop-blur-2xl shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] p-4 sm:p-6 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--accent)]/10 via-transparent to-pink-500/10 pointer-events-none" />
            {/* Top bar */}
            <div className="flex items-center justify-between mb-6 px-4 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-[#FF5F56] border border-[#E0443E]" />
                <div className="w-3.5 h-3.5 rounded-full bg-[#FFBD2E] border border-[#DEA123]" />
                <div className="w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-[#1AAB29]" />
              </div>
              <div className="h-8 w-64 bg-white/50 backdrop-blur-md rounded-full border border-white/40" />
            </div>
            {/* Mockup content */}
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] shadow-inner p-8 min-h-[440px] flex gap-8 overflow-hidden relative">
              {/* Sidebar */}
              <div className="w-56 hidden md:flex flex-col gap-5 border-r border-[var(--border-subtle)] pr-6">
                <div className="h-10 w-32 bg-gradient-to-r from-[var(--accent)] to-teal-400 rounded-xl mb-6 opacity-80" />
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`h-10 rounded-xl w-full ${i === 1 ? 'bg-[var(--accent-light)] border border-[var(--accent)]/20' : 'bg-[var(--surface-sunken)] hover:bg-[var(--border-subtle)] transition-colors'}`} />
                ))}
              </div>
              {/* Main content */}
              <div className="flex-1 flex flex-col gap-10">
                <div className="flex justify-between items-center mb-2">
                  <div className="space-y-3">
                    <div className="h-10 w-64 bg-[var(--surface-sunken)] rounded-xl" />
                    <div className="h-5 w-40 bg-[var(--border-subtle)] rounded-md" />
                  </div>
                  <div className="h-12 px-6 bg-[var(--accent)] text-white rounded-xl flex items-center justify-center text-[15px] font-bold shadow-lg shadow-[var(--accent)]/30 hover:scale-105 transition-transform cursor-pointer">Run workflow</div>
                </div>
                {/* Workflow blocks */}
                <div className="flex items-center gap-6 relative mt-6">
                  <div className="absolute top-1/2 left-0 w-full h-[3px] bg-gradient-to-r from-[var(--border-subtle)] via-[var(--accent)] to-[var(--border-subtle)] -z-10" />
                  {/* Step 1 */}
                  <div className="flex-1 bg-white border border-[var(--border)] shadow-md rounded-xl p-6 transform transition-all duration-300 group-hover:-translate-y-2 hover:shadow-xl">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-[var(--accent-light)] flex items-center justify-center text-[var(--accent)]"><RiFileList3Line size={24} /></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)] animate-pulse" />
                    </div>
                    <div className="h-5 w-2/3 bg-[var(--surface-sunken)] rounded-md mb-3" />
                    <div className="h-4 w-1/2 bg-[var(--border-subtle)] rounded-md" />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white border-2 border-[var(--border-subtle)] shadow-sm flex items-center justify-center text-[var(--text-tertiary)] z-10"><RiArrowRightLine size={20} /></div>
                  {/* Step 2 (Active) */}
                  <div className="flex-1 bg-gradient-to-br from-[var(--accent)] to-teal-500 text-white shadow-[0_20px_40px_rgba(23,127,134,0.4)] rounded-xl p-6 transform transition-all duration-300 scale-110 group-hover:-translate-y-4">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30"><RiShieldCheckLine size={24} /></div>
                      <div className="flex gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                    <div className="h-5 w-2/3 bg-white/30 rounded-md mb-3" />
                    <div className="h-4 w-1/2 bg-white/20 rounded-md" />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white border-2 border-[var(--accent)] shadow-md flex items-center justify-center text-[var(--accent)] z-10"><RiArrowRightLine size={20} /></div>
                  {/* Step 3 */}
                  <div className="flex-1 bg-white border border-[var(--border)] shadow-md rounded-xl p-6 transform transition-all duration-300 group-hover:-translate-y-2 opacity-80 hover:opacity-100 hover:shadow-xl">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-[var(--surface-sunken)] flex items-center justify-center text-[var(--text-tertiary)]"><RiCheckLine size={24} /></div>
                    </div>
                    <div className="h-5 w-2/3 bg-[var(--surface-sunken)] rounded-md mb-3" />
                    <div className="h-4 w-1/2 bg-[var(--border-subtle)] rounded-md" />
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[var(--surface)] to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Bento Grid ───────────────────────────────────────────────── */}
      <section id="features" className="py-32 px-6 bg-[#F8F7F5] relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-full h-96 bg-gradient-to-t from-white to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="mb-16">
            <h2 className="text-[48px] md:text-[64px] font-black tracking-[-0.03em] leading-tight text-text-primary mb-6 max-w-3xl">
              Everything you need. <br /><span className="text-text-tertiary">Nothing you don&apos;t.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Large Card */}
            <div className="md:col-span-2 group relative overflow-hidden rounded-xl bg-white p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-2">
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[var(--accent)]/10 via-teal-100/50 to-transparent rounded-bl-full pointer-events-none" />
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent)] to-teal-400 text-white mb-8 shadow-xl shadow-teal-500/20 transform transition-transform group-hover:scale-110 group-hover:rotate-3">
                <RiFlashlightLine size={40} />
              </div>
              <h3 className="text-[32px] font-bold tracking-[-0.02em] text-text-primary mb-4 relative z-10">
                Zero-code workflows
              </h3>
              <p className="text-[18px] text-text-secondary leading-relaxed max-w-lg relative z-10 font-medium">
                Build complex automations with stackable card flows. Version and publish snapshots without touching code.
              </p>
            </div>
            {/* Tall Card */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0d6b71] to-[#177F86] text-white p-12 shadow-[0_20px_40px_rgba(23,127,134,0.3)] transition-all duration-500 hover:-translate-y-2">
              <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-gradient-to-tl from-teal-300/30 to-[var(--accent)]/10 blur-[80px] pointer-events-none" />
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white mb-8 transform transition-transform group-hover:scale-110 group-hover:-rotate-3">
                <RiTimeLine size={40} />
              </div>
              <h3 className="text-[28px] font-bold tracking-[-0.02em] mb-4 relative z-10">
                Reclaim your week
              </h3>
              <p className="text-[17px] text-white/75 leading-relaxed relative z-10 font-medium">
                Automate 20+ hours of recurring back-office work — filings, invoicing, reconciliation, scheduling.
              </p>
            </div>
            {/* Wide Card */}
            <div className="md:col-span-3 group relative overflow-hidden rounded-xl bg-white p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#E8E3DC] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-2 flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-[var(--accent)]/8 via-teal-50/50 to-transparent rounded-br-full pointer-events-none" />
              <div className="flex-1 relative z-10">
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent)] to-teal-400 text-white mb-8 shadow-xl shadow-teal-500/20 transform transition-transform group-hover:scale-110 group-hover:rotate-3">
                  <RiShieldCheckLine size={40} />
                </div>
                <h3 className="text-[32px] font-bold tracking-[-0.02em] text-text-primary mb-4">
                  Deterministic by design
                </h3>
                <p className="text-[18px] text-text-secondary leading-relaxed max-w-lg font-medium">
                  AES-256-GCM credentials, isolated browser contexts per job. AI advises, but you always stay in full control.
                </p>
              </div>
              <div className="flex-1 w-full flex justify-end relative z-10">
                <div className="w-full max-w-md bg-white/70 backdrop-blur-xl border border-white rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.05)] p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-green-400 border-4 border-white shadow-sm flex items-center justify-center text-white"><RiCheckLine size={20} /></div>
                    <div>
                      <div className="h-5 w-32 bg-gray-200 rounded-md mb-2" />
                      <div className="h-4 w-20 bg-gray-100 rounded-md" />
                    </div>
                  </div>
                  <div className="h-4 w-full bg-gray-100 rounded-md mb-3" />
                  <div className="h-4 w-5/6 bg-gray-100 rounded-md mb-3" />
                  <div className="h-4 w-4/6 bg-gray-100 rounded-md" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────────── */}
      <section
        id="how"
        className="pt-24 pb-0 px-6 border-b border-[#E5E7EB]"
        style={{ background: 'linear-gradient(135deg, #EDF7F7 0%, #FAF7F2 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-stretch">

            {/* Left column — copy + GIF */}
            <div className="flex flex-col">
              <p className="text-[12px] font-semibold text-[#177F86] uppercase tracking-widest mb-3">
                How it works
              </p>
              <h2 className="text-[36px] font-bold tracking-[-0.025em] leading-tight text-[#0D1112] mb-4">
                From manual process to automated flow in minutes.
              </h2>
              <p className="text-[15px] text-[#6B7280] leading-relaxed mb-8">
                Flowerk.io is designed so that a non-technical operator can build and launch their first automation without a developer.
              </p>
              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#177F86] hover:gap-2.5 transition-all"
              >
                Browse automation templates
                <RiArrowRightLine size={16} />
              </Link>
              {/* GIF — bottom-pinned, cropped to align with right column */}
              <div
                className="flex-1 min-h-0 overflow-hidden flex items-end"
                style={{ transform: 'translateY(-48px)' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/h1.gif.gif"
                  alt=""
                  aria-hidden="true"
                  className="w-full block pointer-events-none select-none"
                  style={{ mixBlendMode: 'darken' }}
                />
              </div>
            </div>

            {/* Right column — timeline steps */}
            <div className="relative">
              <div className="absolute left-[19px] top-5 bottom-5 w-px bg-[#E5E7EB]" />
              <div className="space-y-0">
                {[
                  {
                    num: "01",
                    title: "Choose a template or start from scratch",
                    desc: "Pick from 47 industry-specific templates, or compose your own workflow using the sentence builder. No blank canvas — every template arrives pre-wired with your connected apps.",
                  },
                  {
                    num: "02",
                    title: "Connect your tools once",
                    desc: "Securely store credentials for QuickBooks, Google Workspace, Stripe, and 40+ other platforms. Credentials are AES-256-GCM encrypted at rest and never logged.",
                  },
                  {
                    num: "03",
                    title: "Test, review, and publish",
                    desc: "Run a test before going live. Review exactly what will happen, who it affects, and when it runs. Publish with one click — or save a draft for later.",
                  },
                  {
                    num: "04",
                    title: "Monitor and triage from one place",
                    desc: "Every run is logged. Exceptions surface in your triage inbox. Approve, retry, or escalate without ever leaving the dashboard.",
                  },
                ].map((step) => (
                  <div key={step.num} className="flex gap-6 pb-10">
                    <div className="flex-shrink-0 relative z-10">
                      <div className="w-10 h-10 rounded-full bg-white border-2 border-[#177F86] flex items-center justify-center shadow-sm">
                        <span className="text-[11px] font-bold text-[#177F86] tracking-wide">{step.num}</span>
                      </div>
                    </div>
                    <div className="pt-2 pb-2">
                      <h3 className="text-[15px] font-semibold text-[#0D1112] mb-2 leading-snug">{step.title}</h3>
                      <p className="text-[13px] text-[#6B7280] leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Use cases ────────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 border-t border-border-subtle bg-[var(--panel-soft)]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="kicker mb-4 text-[var(--accent)] font-semibold">Built for your sector</div>
            <h2 className="text-[36px] md:text-[44px] font-bold tracking-[-0.03em] leading-tight text-text-primary">
              Templates for the work you already do.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: <RiReceiptLine size={20} />,
                title: "Accounting & invoicing",
                desc: "Reconcile, send, and chase — synced with QuickBooks and Stripe.",
              },
              {
                icon: <RiFileList3Line size={20} />,
                title: "License & permit filings",
                desc: "Track renewals, file on partner portals, capture proofs.",
              },
              {
                icon: <RiLayoutGridLine size={20} />,
                title: "Document processing",
                desc: "Classify, extract, and route incoming documents to the right flow.",
              },
              {
                icon: <RiCalendarLine size={20} />,
                title: "Scheduling & reminders",
                desc: "Deterministic calendars, client reminders, and approval SLAs.",
              },
            ].map((useCase, i) => (
              <div key={i} className="group card p-7 flex items-start gap-5 transition-all duration-300 hover:shadow-md hover:border-[var(--accent)]/30 cursor-pointer">
                <div className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[var(--surface-sunken)] text-[var(--text-secondary)] transition-colors duration-300 group-hover:bg-[var(--accent-light)] group-hover:text-[var(--accent)]">
                  {useCase.icon}
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-text-primary mb-2 transition-colors duration-300 group-hover:text-[var(--accent)]">
                    {useCase.title}
                  </h3>
                  <p className="text-[14px] text-text-secondary leading-relaxed">
                    {useCase.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Integrations ─────────────────────────────────────────────────────── */}
      <section id="integrations" className="py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="kicker mb-3">Integrations</div>
          <h2 className="text-[32px] md:text-[36px] font-semibold tracking-[-0.03em] leading-tight text-text-primary mb-3">
            Works with tools you already use.
          </h2>
          <p className="text-[15px] text-text-secondary max-w-xl mx-auto mb-12">
            Connect once, automate everywhere. Plus Playwright-based portal automation for systems without an API.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[
              { name: "QuickBooks",       logo: "/logos/quickbooks.svg" },
              { name: "Google Workspace", logo: "/logos/gmail.svg" },
              { name: "Stripe",           logo: "/logos/stripe.svg" },
              { name: "Slack",            logo: "/logos/slack.png" },
              { name: "Twilio",           logo: "/logos/twilio.svg" },
              { name: "HubSpot",          logo: "/logos/hubspot.svg" },
              { name: "DocuSign",         logo: "/logos/docusign.png" },
              { name: "Google Drive",     logo: "/logos/google-drive.svg" },
            ].map((integration) => (
              <div key={integration.name} className="card p-5 flex items-center gap-3">
                <div className="relative w-8 h-8 flex-shrink-0">
                  <Image src={integration.logo} alt={integration.name} fill className="object-contain" />
                </div>
                <p className="text-[13px] font-medium text-text-primary text-left">{integration.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-6 border-t border-border-subtle bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[var(--accent)]/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="kicker mb-4 text-[var(--accent)] font-semibold">Pricing</div>
            <h2 className="text-[36px] md:text-[44px] font-bold tracking-[-0.03em] leading-tight text-text-primary mb-4">
              Simple. Transparent. Pay for what you run.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-center">
            {[
              {
                name: "Free Flo",
                price: "$0",
                period: "/month",
                features: [
                  "Up to 2 workflows",
                  "Manual runs only",
                  "Community support",
                ],
              },
              {
                name: "Starter Flo",
                price: "$149",
                period: "/month",
                features: [
                  "Up to 6 workflows",
                  "Browser portal automation",
                  "All integrations",
                  "Email support",
                ],
                highlighted: true,
              },
              {
                name: "Pro Flo",
                price: "$299",
                period: "/month",
                features: [
                  "Up to 20 workflows",
                  "Browser portal automation",
                  "Priority support",
                  "Audit logs",
                ],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`card p-8 flex flex-col relative transition-transform duration-300 hover:-translate-y-2 ${plan.highlighted ? 'md:scale-105 shadow-2xl border-[var(--accent)] bg-white z-10' : 'shadow-md border-border-subtle bg-[var(--panel-soft)]'}`}
              >
                {plan.highlighted && (
                  <span
                    className="badge absolute -top-3 left-1/2 -translate-x-1/2 rounded-full shadow-sm"
                    style={{ background: "var(--accent)", color: "white", padding: "6px 14px", fontSize: "12px", letterSpacing: "0.05em" }}
                  >
                    Most popular
                  </span>
                )}
                <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-text-primary mb-4">
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-[44px] font-bold tracking-[-0.04em] text-text-primary">{plan.price}</span>
                  <span className="text-[14px] text-text-tertiary">{plan.period}</span>
                </div>
                <div className="h-px bg-border-subtle my-6" />
                <ul className="space-y-4 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-[14.5px] text-text-secondary font-medium">
                      <div className={`p-1 rounded-full ${plan.highlighted ? 'bg-[var(--accent-light)] text-[var(--accent)]' : 'bg-[var(--surface-sunken)] text-[var(--text-tertiary)]'}`}>
                        <RiCheckLine size={14} />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={plan.highlighted ? "btn-primary shadow-lg shadow-[var(--accent)]/20" : "btn-secondary"}
                  style={{ width: "100%", justifyContent: "center", padding: "12px 20px", fontSize: "15px", borderRadius: "10px" }}
                >
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div
            className="relative rounded-xl overflow-hidden text-white p-12 md:p-20 text-center shadow-[0_40px_80px_-20px_rgba(23,127,134,0.45)]"
            style={{
              backgroundImage: "url('/wallpaper.png')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black/55" />
            <div className="relative z-10">
              <h2 className="text-[40px] md:text-[64px] font-black tracking-[-0.03em] leading-tight mb-6">
                Ready to automate your <br />back office?
              </h2>
              <p className="text-[18px] md:text-[20px] text-white/80 mb-10 max-w-2xl mx-auto font-medium">
                Join thousands of businesses reclaiming their time. Start your free trial today. No credit card required.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 bg-white text-[#177F86] font-bold rounded-[10px] transition-all hover:scale-105 shadow-xl hover:shadow-2xl"
                  style={{ padding: "14px 32px", fontSize: "16px" }}
                >
                  Start building for free
                  <RiArrowRightLine size={16} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 text-white font-semibold rounded-[10px] border border-white/30 transition-all hover:bg-white/10"
                  style={{ padding: "14px 32px", fontSize: "16px", background: 'linear-gradient(135deg, #3B82F6 0%, #177F86 100%)' }}
                >
                  Contact sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border-subtle bg-[var(--panel-soft)] py-14 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-5 gap-8 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
                  <RiFlashlightLine size={16} />
                </span>
                <span className="text-[15px] font-semibold tracking-[-0.02em] text-text-primary">
                  Flowerk<span className="text-[var(--accent)]">.io</span>
                </span>
              </div>
              <p className="text-[13px] text-text-secondary leading-relaxed max-w-xs">
                The deterministic automation platform for US small businesses.
              </p>
            </div>
            <div>
              <div className="kicker mb-4">Product</div>
              <ul className="space-y-2.5 text-[13px] text-text-secondary">
                <li><a href="#features" className="hover:text-text-primary transition">Features</a></li>
                <li><a href="#pricing" className="hover:text-text-primary transition">Pricing</a></li>
                <li><a href="#integrations" className="hover:text-text-primary transition">Integrations</a></li>
              </ul>
            </div>
            <div>
              <div className="kicker mb-4">Company</div>
              <ul className="space-y-2.5 text-[13px] text-text-secondary">
                <li><Link href="/" className="hover:text-text-primary transition">About</Link></li>
                <li><Link href="/" className="hover:text-text-primary transition">Blog</Link></li>
                <li><Link href="/" className="hover:text-text-primary transition">Contact</Link></li>
              </ul>
            </div>
            <div>
              <div className="kicker mb-4">Legal</div>
              <ul className="space-y-2.5 text-[13px] text-text-secondary">
                <li><Link href="/" className="hover:text-text-primary transition">Privacy</Link></li>
                <li><Link href="/" className="hover:text-text-primary transition">Terms</Link></li>
                <li><Link href="/" className="hover:text-text-primary transition">Security</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border-subtle pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-text-tertiary">
            <p>&copy; 2026 Flowerk.io · All rights reserved.</p>
            <div className="flex gap-5">
              <Link href="/" className="hover:text-text-primary transition">Twitter</Link>
              <Link href="/" className="hover:text-text-primary transition">LinkedIn</Link>
              <Link href="/" className="hover:text-text-primary transition">GitHub</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
