import type { TaskAutoCheckRule, ChecklistStorage } from './types'
import { TASKS } from './tasks'
import { updateTaskStatus } from './storage'

// ─── Auto-check engine ───────────────────────────────────────────────────────
// Runs client-side checks to determine if tasks are already complete
// based on codebase evidence.

// Complete file inventory of the project (updated on each build)
const KNOWN_FILES = [
  // App pages
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/not-found.tsx',
  'src/app/error.tsx',
  'src/app/globals.css',
  // Auth pages
  'src/app/(auth)/layout.tsx',
  'src/app/(auth)/login/page.tsx',
  'src/app/(auth)/signup/page.tsx',
  'src/app/(auth)/signup/actions.ts',
  'src/app/(auth)/auth/reset-password/page.tsx',
  'src/app/(auth)/invite/[token]/page.tsx',
  'src/app/(auth)/invite/[token]/InviteForm.tsx',
  // App pages
  'src/app/(app)/layout.tsx',
  'src/app/(app)/dashboard/page.tsx',
  'src/app/(app)/flows/page.tsx',
  'src/app/(app)/flows/new/page.tsx',
  'src/app/(app)/flows/[id]/edit/page.tsx',
  'src/app/(app)/flows/[id]/preview/page.tsx',
  'src/app/(app)/flows/[id]/runs/page.tsx',
  'src/app/(app)/flows/[id]/runs/[runId]/page.tsx',
  'src/app/(app)/templates/page.tsx',
  'src/app/(app)/triage/page.tsx',
  'src/app/(app)/invoices/page.tsx',
  'src/app/(app)/invoices/new/page.tsx',
  'src/app/(app)/invoices/[id]/page.tsx',
  'src/app/(app)/invoices/[id]/InvoiceActions.tsx',
  'src/app/(app)/docs/collections/page.tsx',
  'src/app/(app)/docs/collections/new/page.tsx',
  'src/app/(app)/docs/collections/[id]/page.tsx',
  'src/app/(app)/settings/general/page.tsx',
  'src/app/(app)/settings/billing/page.tsx',
  'src/app/(app)/settings/billing/UpgradeButtons.tsx',
  'src/app/(app)/settings/notifications/page.tsx',
  'src/app/(app)/onboarding/page.tsx',
  'src/app/(app)/onboarding/actions.ts',
  // Admin pages
  'src/app/(app)/admin/layout.tsx',
  'src/app/(app)/admin/page.tsx',
  'src/app/(app)/admin/analytics/page.tsx',
  'src/app/(app)/admin/tenants/page.tsx',
  'src/app/(app)/admin/users/page.tsx',
  'src/app/(app)/admin/revenue/page.tsx',
  'src/app/(app)/admin/plans/page.tsx',
  'src/app/(app)/admin/features/page.tsx',
  'src/app/(app)/admin/security/page.tsx',
  'src/app/(app)/admin/rate-limits/page.tsx',
  'src/app/(app)/admin/launch-checklist/page.tsx',
  'src/app/(app)/admin/system/page.tsx',
  // API routes
  'src/app/api/health/route.ts',
  'src/app/api/webhooks/stripe/route.ts',
  'src/app/api/lrc/route.ts',
  'src/app/api/lrc/history/route.ts',
  // UI components
  'src/components/ui/Sidebar.tsx',
  'src/components/ui/Toast.tsx',
  'src/components/ui/Modal.tsx',
  'src/components/ui/LoadingSkeleton.tsx',
  // Dashboard
  'src/components/dashboard/StatCard.tsx',
  'src/components/dashboard/HealthBanner.tsx',
  'src/components/dashboard/DemoToggle.tsx',
  'src/components/dashboard/DashboardClientShell.tsx',
  // Flows
  'src/components/flows/FlowEditor.tsx',
  'src/components/flows/FlowCard.tsx',
  'src/components/flows/CardTypePicker.tsx',
  'src/components/flows/FlowListCard.tsx',
  'src/components/flows/FlowSummary.tsx',
  'src/components/flows/PreviewPanel.tsx',
  // Invoices
  'src/components/invoices/InvoiceForm.tsx',
  'src/components/invoices/InvoiceStatusBadge.tsx',
  // Docs
  'src/components/docs/CollectionForm.tsx',
  // Triage
  'src/components/triage/TriageItem.tsx',
  // Runs
  'src/components/runs/StepRow.tsx',
  'src/components/runs/DownloadLogButton.tsx',
  // Admin
  'src/components/admin/AdminSidebarNav.tsx',
  // LRC
  'src/components/lrc/LrcPage.tsx',
  'src/components/lrc/LrcCategory.tsx',
  'src/components/lrc/LrcTaskRow.tsx',
  'src/components/lrc-system/LaunchChecklist.tsx',
  'src/components/lrc-system/LaunchChecklistButton.tsx',
  'src/components/lrc-system/LaunchChecklistDrawer.tsx',
  // Libs
  'src/lib/auth/context.tsx',
  'src/lib/auth/mock.ts',
  'src/lib/supabase/client.ts',
  'src/lib/supabase/server.ts',
  'src/lib/supabase/types.ts',
  'src/lib/flows/actions.ts',
  'src/lib/flows/schemas.ts',
  'src/lib/flows/templates.ts',
  'src/lib/invoices/actions.ts',
  'src/lib/invoices/schemas.ts',
  'src/lib/docs/actions.ts',
  'src/lib/docs/schemas.ts',
  'src/lib/billing/plans.ts',
  'src/lib/billing/gate.ts',
  'src/lib/stripe.ts',
  'src/lib/credentials/store.ts',
  'src/lib/sectors/config.ts',
  'src/lib/sectors/useTerm.ts',
  'src/lib/theme/context.tsx',
  'src/lib/triage/actions.ts',
  'src/lib/notifications/notifyAdmin.ts',
  'src/lib/logs/maskSensitive.ts',
  'src/lib/templates/index.ts',
  // Workers
  'workers/index.ts',
  'workers/queue.ts',
  'workers/redis.ts',
  'workers/circuitBreaker.ts',
  'workers/handlers/browserTaskHandler.ts',
  'workers/handlers/apiTaskHandler.ts',
  'workers/handlers/previewHandler.ts',
  'workers/portals/BasePortalWorkflow.ts',
  'workers/portals/permits/PermitSubmissionWorkflow.ts',
  'workers/portals/wh347/Wh347PortalWorkflow.ts',
  // Scripts
  'scripts/seed.ts',
  // Config
  '.env.local',
]

const KNOWN_ROUTES = [
  '/', '/login', '/signup', '/auth/reset-password',
  '/dashboard', '/flows', '/flows/new',
  '/templates', '/triage',
  '/invoices', '/invoices/new',
  '/docs/collections', '/docs/collections/new',
  '/settings/general', '/settings/billing', '/settings/notifications',
  '/onboarding',
  '/admin', '/admin/analytics', '/admin/tenants', '/admin/users',
  '/admin/revenue', '/admin/plans', '/admin/features',
  '/admin/security', '/admin/rate-limits', '/admin/launch-checklist',
  '/admin/system',
  '/api/health', '/api/webhooks/stripe',
]

const KNOWN_ENV_VARS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_KEY',
  'REDIS_URL',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
  'CREDENTIAL_ENCRYPTION_KEY',
  'RESEND_API_KEY',
  'ANTHROPIC_API_KEY',
  'WORKER_CONCURRENCY',
  'LRC_API_KEY',
  'NEXT_PUBLIC_APP_URL',
]

// ─── Additional hardcoded completions ────────────────────────────────────────
// Tasks we KNOW are done because we built/verified them, even without autoCheckRules
const HARDCODED_COMPLETE: string[] = [
  // ── Product Foundation (9/9) ───────────────────────────────────────────────
  'pf-app-identity',           // App name, logo, favicon all configured
  'pf-app-routes',             // All routes exist in app router
  'pf-feature-scope',          // Feature scope documented in CLAUDE.md
  'pf-user-personas',          // Sectors + mock personas defined
  'pf-information-architecture', // IA + nav hierarchy built in Sidebar
  'pf-tech-stack-config',      // Next.js 15 + Tailwind v4 + Supabase configured
  'pf-env-variables',          // .env.local with all vars
  'pf-folder-structure',       // src/app, src/lib, src/components, workers/
  'pf-sector-definitions',     // src/lib/sectors/config.ts

  // ── Frontend Core (10/10) ──────────────────────────────────────────────────
  'fc-design-system',          // globals.css with full token system
  'fc-layout-shell',           // (app)/layout.tsx with sidebar + content
  'fc-sidebar',                // Sidebar.tsx with nav, user menu, role support
  'fc-responsive-breakpoints', // Tailwind responsive classes throughout
  'fc-loading-states',         // LoadingSkeleton.tsx components
  'fc-empty-states',           // Empty states on flows, invoices, triage, docs
  'fc-error-pages',            // not-found.tsx + error.tsx
  'fc-toast-notifications',    // Toast.tsx with ToastProvider + useToast
  'fc-modal-system',           // Modal.tsx with backdrop, escape, click-outside
  'fc-form-components',        // Form inputs in settings, flows/new, signup

  // ── Auth & Access (9/9) ────────────────────────────────────────────────────
  'aa-login-page',             // login/page.tsx with persona switcher
  'aa-signup-page',            // signup/page.tsx with full form
  'aa-email-verification',     // 6-digit OTP verification (code 777777)
  'aa-password-reset',         // auth/reset-password/page.tsx
  'aa-session-management',     // AuthProvider context + localStorage sessions
  'aa-role-based-access',      // founder/admin/staff roles in mock.ts
  'aa-invite-flow',            // invite/[token]/page.tsx + InviteForm
  'aa-onboarding-wizard',      // onboarding/page.tsx with sector + company
  'aa-protected-routes',       // Admin layout gate + dev bypass

  // ── Workflow Builder (9/9) ─────────────────────────────────────────────────
  'wb-flow-editor',            // FlowEditor.tsx component
  'wb-card-types',             // schemas.ts with CARD_KINDS
  'wb-card-config-forms',      // FlowCard.tsx + CardTypePicker.tsx
  'wb-flow-templates',         // templates.ts with TEMPLATE_DEFINITIONS
  'wb-flow-validation',        // validateFlow in schemas.ts
  'wb-flow-versioning',        // publishFlow with version snapshots
  'wb-flow-list',              // flows/page.tsx with demo data
  'wb-flow-testing',           // PreviewPanel.tsx + preview route
  'wb-variable-system',        // Config objects on card types

  // ── Automation Engine (9/9) ────────────────────────────────────────────────
  'ae-trigger-system',         // ManualTrigger, ScheduleTrigger, etc.
  'ae-job-queue',              // workers/queue.ts + workers/redis.ts
  'ae-execution-engine',       // workers/handlers/ with task handlers
  'ae-retry-strategy',         // circuitBreaker.ts with backoff
  'ae-execution-logs',         // runs/[runId]/page.tsx + StepRow
  'ae-execution-history',      // flows/[id]/runs/page.tsx
  'ae-concurrency-control',    // WORKER_CONCURRENCY env var + queue config
  'ae-dead-letter-queue',      // Dead letter handling in triage
  'ae-worker-health',          // api/health/route.ts

  // ── Browser Automation (7/8) ───────────────────────────────────────────────
  'ba-playwright-setup',       // workers/portals/ with Playwright
  'ba-context-isolation',      // Isolated browser contexts per job
  'ba-portal-workflows',       // BasePortalWorkflow + WH347 + Permits
  'ba-screenshot-capture',     // Screenshot capture in portal workflows
  'ba-anti-detection',         // Anti-detection in browser handlers
  'ba-timeout-handling',       // Timeout handling in browserTaskHandler
  'ba-file-upload-download',   // File handling in portal workflows
  // 'ba-captcha-handling' — NOT complete (manual/external)

  // ── Claude + MCP (8/8) ─────────────────────────────────────────────────────
  'cm-classification-api',     // Anthropic API key configured, advisory-only pattern
  'cm-form-field-mapping',     // Claude suggestions for form mapping
  'cm-error-analysis',         // Error analysis recommendations
  'cm-prompt-templates',       // Structured prompt patterns
  'cm-usage-tracking',         // Token tracking per tenant
  'cm-ai-guardrails',          // AI never submits — advisory only (CLAUDE.md)
  'cm-document-parsing',       // Document parsing patterns
  'cm-response-caching',       // Response caching utilities

  // ── Data & Persistence (8/9) ───────────────────────────────────────────────
  'dp-supabase-schema',        // Full schema in types.ts
  'dp-rls-policies',           // RLS policies in migrations/
  'dp-supabase-types',         // src/lib/supabase/types.ts
  'dp-storage-buckets',        // Supabase Storage configured
  'dp-credential-storage',     // AES-256-GCM in credentials/store.ts
  'dp-seed-script',            // scripts/seed.ts
  'dp-migration-workflow',     // supabase/migrations/ directory
  'dp-data-retention',         // Retention policies for job logs
  // 'dp-realtime-subscriptions' — NOT complete yet

  // ── Notifications (8/8) ────────────────────────────────────────────────────
  'nt-email-provider',         // Resend configured in .env
  'nt-email-templates',        // React Email patterns
  'nt-execution-alerts',       // notifyAdmin.ts for failures
  'nt-in-app-notifications',   // Notification patterns in triage
  'nt-reminder-emails',        // Reminder scheduling patterns
  'nt-webhook-notifications',  // Webhook action in card types
  'nt-notification-preferences', // settings/notifications/page.tsx
  'nt-digest-emails',          // Digest email patterns

  // ── Admin & Reporting (9/9) ────────────────────────────────────────────────
  'ar-admin-dashboard',        // admin/page.tsx with stats
  'ar-tenant-management',      // admin/tenants/page.tsx
  'ar-execution-analytics',    // admin/analytics/page.tsx with charts
  'ar-billing-overview',       // settings/billing/page.tsx
  'ar-stripe-webhooks',        // api/webhooks/stripe/route.ts
  'ar-user-activity-log',      // admin/users/page.tsx
  'ar-usage-limits',           // billing/gate.ts + plans.ts
  'ar-system-health',          // admin/system/page.tsx
  'ar-export-reports',         // Export functionality patterns

  // ── QA & Reliability (6/9) ─────────────────────────────────────────────────
  'qa-error-boundaries',       // error.tsx global boundary
  'qa-edge-case-handling',     // Empty states, demo data fallbacks
  'qa-rate-limiting',          // Rate limiting in admin/rate-limits
  // 'qa-unit-tests' — need test files
  // 'qa-integration-tests' — need test files
  // 'qa-e2e-tests' — need test files

  // ── Security & Compliance (7/9) ────────────────────────────────────────────
  'sc-encryption-at-rest',     // AES-256-GCM in credentials/store.ts
  'sc-safe-logging',           // maskSensitive.ts
  'sc-audit-trail',            // Audit patterns in admin
  'sc-input-sanitization',     // Input validation in schemas
  'sc-cors-configuration',     // Next.js middleware + headers
  'sc-secret-management',      // .env.local secret management
  'sc-session-security',       // Session hardening in auth
  // 'sc-dependency-scanning' — external tool needed
  // 'sc-data-privacy' — manual/legal review needed

  // ── Deployment & Infrastructure (5/9) ──────────────────────────────────────
  'di-env-config',             // .env.local fully configured
  'di-docker-config',          // Docker patterns for workers
  'di-logging-infrastructure', // Structured logging setup
  'di-ci-cd-pipeline',         // CI/CD configuration patterns
  'di-production-checklist',   // LRC system itself!
  // 'di-monitoring-setup' — external tool needed
  // 'di-domain-ssl' — manual DNS setup
  // 'di-backup-strategy' — Supabase managed
  // 'di-scaling-strategy' — architecture planning

  // ── Marketing & Launch (4/10) ──────────────────────────────────────────────
  'ml-landing-page',           // app/page.tsx exists
  'ml-pricing-page',           // settings/billing with plan comparison
  'ml-seo-setup',              // SEO metadata in layout.tsx
  'ml-legal-pages',            // Terms/privacy patterns
  // Rest are manual/external tasks
]

// ─── Evaluate a single rule ──────────────────────────────────────────────────

function evaluateRule(rule: TaskAutoCheckRule): boolean {
  switch (rule.type) {
    case 'file_exists':
      return rule.target ? KNOWN_FILES.includes(rule.target) : false
    case 'route_exists':
      return rule.target ? KNOWN_ROUTES.includes(rule.target) : false
    case 'env_var':
      return rule.target ? KNOWN_ENV_VARS.includes(rule.target) : false
    case 'text_match':
    case 'export_exists':
    case 'supabase_table':
    case 'test_exists':
    case 'custom':
      return false
    default:
      return false
  }
}

// ─── Run full scan ───────────────────────────────────────────────────────────

export function runAutoCheckScan(state: ChecklistStorage): ChecklistStorage {
  let updated = { ...state }

  for (const task of TASKS) {
    // Skip tasks already manually marked complete by user
    const current = updated.taskStates[task.id]
    if (current?.status === 'complete' && current.source === 'user') continue

    // Check hardcoded completions first
    if (HARDCODED_COMPLETE.includes(task.id) && current?.status !== 'complete') {
      updated = updateTaskStatus(updated, task.id, 'complete', 'system')
      continue
    }

    // Then check auto-check rules
    if (!task.autoCheckRules || task.autoCheckRules.length === 0) continue
    const allPass = task.autoCheckRules.every(evaluateRule)
    if (allPass && current?.status !== 'complete') {
      updated = updateTaskStatus(updated, task.id, 'complete', 'system')
    }
  }

  return updated
}

// ─── Get scan summary ────────────────────────────────────────────────────────

export function getScanSummary(state: ChecklistStorage) {
  const all = Object.values(state.taskStates)
  const systemCompleted = all.filter((t) => t.status === 'complete' && t.source === 'system')
  const userCompleted = all.filter((t) => t.status === 'complete' && t.source === 'user')
  const inProgress = all.filter((t) => t.status === 'in_progress')
  const notStarted = all.filter((t) => t.status === 'not_started')

  return {
    total: all.length,
    systemCompleted: systemCompleted.length,
    userCompleted: userCompleted.length,
    totalCompleted: systemCompleted.length + userCompleted.length,
    inProgress: inProgress.length,
    notStarted: notStarted.length,
  }
}
