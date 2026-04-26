// ─── Launch Readiness Checklist — Task Definitions ────────────────────────────
// 120+ tasks across 14 categories for the Flowerk.io automation platform.

import type { TaskDefinition } from './types'

export const TASKS: TaskDefinition[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. PRODUCT FOUNDATION
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pf-app-identity',
    title: 'Define app identity (name, logo, tagline, favicon)',
    categoryId: 'product-foundation',
    executionType: 'manual',
    priority: 'critical',
    tags: ['branding', 'identity', 'design'],
    aiPrompt: {
      context: 'Flowerk.io needs a cohesive brand identity including name confirmation, logo variants, tagline, and favicon for the SaaS automation platform targeting US small businesses.',
      acceptanceCriteria: [
        'Logo SVG exists in public/logo.svg',
        'Favicon set configured in app/layout.tsx metadata',
        'App name and tagline defined in a shared constants file',
      ],
    },
    autoCheckRules: [
      { taskId: 'pf-app-identity', type: 'file_exists', target: 'public/logo.svg' },
    ],
  },
  {
    id: 'pf-app-routes',
    title: 'Map out all application routes and page structure',
    categoryId: 'product-foundation',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['routing', 'architecture', 'next.js'],
    aiPrompt: {
      context: 'Define the complete Next.js App Router route map for Flowerk.io, including auth routes, app routes, API routes, and marketing pages.',
      acceptanceCriteria: [
        'Dashboard page exists at src/app/(app)/dashboard/page.tsx',
        'Auth routes exist under src/app/(auth)/',
        'API routes defined under src/app/api/',
        'All route groups use proper layout nesting',
      ],
    },
    autoCheckRules: [
      { taskId: 'pf-app-routes', type: 'file_exists', target: 'src/app/(app)/dashboard/page.tsx' },
      { taskId: 'pf-app-routes', type: 'file_exists', target: 'src/app/(auth)/login/page.tsx' },
    ],
  },
  {
    id: 'pf-feature-scope',
    title: 'Document MVP feature scope and boundaries',
    categoryId: 'product-foundation',
    executionType: 'manual',
    priority: 'high',
    tags: ['planning', 'scope', 'mvp'],
    aiPrompt: {
      context: 'Define the MVP feature set for Flowerk.io: which portal automations, card types, and integrations are in scope for launch vs. post-launch.',
      acceptanceCriteria: [
        'Feature scope document lists all MVP features',
        'Clear in-scope vs out-of-scope boundaries defined',
        'Each feature has a priority label (P0/P1/P2)',
      ],
    },
  },
  {
    id: 'pf-user-personas',
    title: 'Define target user personas and use cases',
    categoryId: 'product-foundation',
    executionType: 'manual',
    priority: 'high',
    tags: ['personas', 'ux', 'research'],
    aiPrompt: {
      context: 'Flowerk.io targets US small business owners who need to automate back-office tasks like license renewals, permit applications, and compliance filings.',
      acceptanceCriteria: [
        'At least 3 user personas documented with goals and pain points',
        'Primary use cases mapped to persona needs',
      ],
    },
  },
  {
    id: 'pf-information-architecture',
    title: 'Design information architecture and navigation hierarchy',
    categoryId: 'product-foundation',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['ia', 'navigation', 'ux'],
    aiPrompt: {
      context: 'Organize the Flowerk.io app navigation: dashboard overview, flow builder, execution history, credentials vault, settings, and admin panel.',
      acceptanceCriteria: [
        'Navigation hierarchy documented with max 2 levels of nesting',
        'Sidebar navigation items defined',
        'Breadcrumb paths mapped for all routes',
      ],
    },
  },
  {
    id: 'pf-tech-stack-config',
    title: 'Verify and configure tech stack dependencies',
    categoryId: 'product-foundation',
    executionType: 'hybrid',
    priority: 'critical',
    tags: ['config', 'dependencies', 'setup'],
    aiPrompt: {
      context: 'Ensure all Flowerk.io dependencies are installed and configured: Next.js 15, TypeScript, Tailwind CSS v4, Supabase client, BullMQ, Playwright, Resend, Stripe SDK.',
      acceptanceCriteria: [
        'package.json contains all required dependencies',
        'tsconfig.json configured with strict mode and path aliases',
        'Tailwind CSS v4 configured with custom theme',
      ],
    },
    autoCheckRules: [
      { taskId: 'pf-tech-stack-config', type: 'file_exists', target: 'tsconfig.json' },
      { taskId: 'pf-tech-stack-config', type: 'file_exists', target: 'package.json' },
    ],
  },
  {
    id: 'pf-env-variables',
    title: 'Define all required environment variables',
    categoryId: 'product-foundation',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['env', 'config', 'secrets'],
    aiPrompt: {
      context: 'Create .env.example listing every environment variable Flowerk.io needs: Supabase keys, Redis URL, Stripe keys, Resend API key, Anthropic API key, encryption keys, and app URLs.',
      acceptanceCriteria: [
        '.env.example file exists with all variables documented',
        'Each variable has a descriptive comment',
        'No actual secrets committed to the repository',
      ],
    },
    autoCheckRules: [
      { taskId: 'pf-env-variables', type: 'file_exists', target: '.env.example' },
    ],
  },
  {
    id: 'pf-folder-structure',
    title: 'Establish project folder structure conventions',
    categoryId: 'product-foundation',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['architecture', 'conventions', 'organization'],
    aiPrompt: {
      context: 'Standardize the Flowerk.io folder structure: src/app for routes, src/lib for shared logic, src/components for UI, workers/ for BullMQ, supabase/ for migrations.',
      acceptanceCriteria: [
        'All top-level directories exist per the project structure spec',
        'Barrel exports (index.ts) in key library directories',
        'Consistent naming convention documented',
      ],
    },
    autoCheckRules: [
      { taskId: 'pf-folder-structure', type: 'file_exists', target: 'src/lib' },
      { taskId: 'pf-folder-structure', type: 'file_exists', target: 'src/components' },
      { taskId: 'pf-folder-structure', type: 'file_exists', target: 'workers' },
    ],
  },
  {
    id: 'pf-sector-definitions',
    title: 'Define supported business sectors and portal mappings',
    categoryId: 'product-foundation',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['sectors', 'portals', 'domain'],
    aiPrompt: {
      context: 'Flowerk.io supports multiple US business sectors (restaurants, contractors, retail, etc.). Each sector maps to specific government portals and required automations.',
      acceptanceCriteria: [
        'Sector definitions exist in src/lib/sectors/',
        'Each sector has portal mappings and required document types',
        'Sector selection available during onboarding',
      ],
    },
    autoCheckRules: [
      { taskId: 'pf-sector-definitions', type: 'file_exists', target: 'src/lib/sectors' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. FRONTEND CORE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fc-design-system',
    title: 'Build design system with color palette, typography, and spacing',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['design-system', 'tailwind', 'theme'],
    aiPrompt: {
      context: 'Create a cohesive Tailwind CSS v4 design system for Flowerk.io with brand colors, typography scale, spacing tokens, and border radius conventions.',
      acceptanceCriteria: [
        'Tailwind config extended with custom colors, fonts, and spacing',
        'Global CSS defines CSS custom properties for theming',
        'Design tokens documented in a style guide component',
      ],
    },
    autoCheckRules: [
      { taskId: 'fc-design-system', type: 'file_exists', target: 'src/app/globals.css' },
    ],
  },
  {
    id: 'fc-layout-shell',
    title: 'Implement app layout shell with header, sidebar, and content area',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['layout', 'shell', 'navigation'],
    aiPrompt: {
      context: 'Build the main authenticated layout shell for Flowerk.io with a collapsible sidebar, top header bar with user menu, and scrollable content area.',
      acceptanceCriteria: [
        'Layout component renders sidebar + header + main content',
        'Sidebar collapses on mobile and can be toggled on desktop',
        'Active route highlighted in sidebar navigation',
      ],
    },
    autoCheckRules: [
      { taskId: 'fc-layout-shell', type: 'file_exists', target: 'src/app/(app)/layout.tsx' },
    ],
  },
  {
    id: 'fc-sidebar',
    title: 'Build sidebar navigation component',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['sidebar', 'navigation', 'component'],
    aiPrompt: {
      context: 'Create a sidebar navigation component for Flowerk.io with icons, labels, active state indicators, collapsible sections, and a user profile area at the bottom.',
      acceptanceCriteria: [
        'Sidebar component exists with all navigation items',
        'Active route visually highlighted',
        'Collapsible on mobile with overlay backdrop',
        'User avatar and name shown at bottom',
      ],
    },
    autoCheckRules: [
      { taskId: 'fc-sidebar', type: 'file_exists', target: 'src/components/ui/Sidebar.tsx' },
    ],
  },
  {
    id: 'fc-responsive-breakpoints',
    title: 'Implement responsive breakpoints and mobile adaptation',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['responsive', 'mobile', 'breakpoints'],
    aiPrompt: {
      context: 'Ensure all Flowerk.io pages adapt cleanly to mobile (375px), tablet (768px), and desktop (1280px+) viewports using Tailwind responsive utilities.',
      acceptanceCriteria: [
        'All pages tested at mobile, tablet, and desktop breakpoints',
        'No horizontal scroll on any viewport size',
        'Touch-friendly tap targets on mobile (min 44px)',
      ],
    },
  },
  {
    id: 'fc-loading-states',
    title: 'Implement loading skeletons and spinner components',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['loading', 'skeleton', 'ux'],
    aiPrompt: {
      context: 'Create reusable loading skeleton components and a spinner for Flowerk.io to show during data fetching and page transitions.',
      acceptanceCriteria: [
        'Skeleton component exists with variants for text, card, and table',
        'Spinner component with configurable size and color',
        'Next.js loading.tsx files in key route groups',
      ],
    },
    autoCheckRules: [
      { taskId: 'fc-loading-states', type: 'file_exists', target: 'src/components/ui/Skeleton.tsx' },
    ],
  },
  {
    id: 'fc-empty-states',
    title: 'Design empty state illustrations and messaging',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['empty-state', 'ux', 'illustration'],
    aiPrompt: {
      context: 'Create empty state components for Flowerk.io showing helpful messaging when lists are empty: no flows yet, no execution history, no credentials stored.',
      acceptanceCriteria: [
        'EmptyState component with icon, title, description, and CTA button',
        'Used on dashboard, flows list, and execution history pages',
      ],
    },
  },
  {
    id: 'fc-error-pages',
    title: 'Create custom 404, 500, and error boundary pages',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['error', '404', '500', 'error-boundary'],
    aiPrompt: {
      context: 'Build custom error pages for Flowerk.io: 404 not found, 500 server error, and a React error boundary with retry button.',
      acceptanceCriteria: [
        'not-found.tsx exists in app root',
        'error.tsx exists in app root with retry functionality',
        'Global error boundary wraps the application',
      ],
    },
    autoCheckRules: [
      { taskId: 'fc-error-pages', type: 'file_exists', target: 'src/app/not-found.tsx' },
      { taskId: 'fc-error-pages', type: 'file_exists', target: 'src/app/error.tsx' },
    ],
  },
  {
    id: 'fc-toast-notifications',
    title: 'Implement toast notification system',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['toast', 'notifications', 'feedback'],
    aiPrompt: {
      context: 'Add a toast notification system for Flowerk.io to surface success, error, warning, and info messages with auto-dismiss and manual close.',
      acceptanceCriteria: [
        'Toast provider wraps the application',
        'useToast hook available for triggering toasts',
        'Supports success, error, warning, and info variants',
        'Auto-dismisses after configurable duration',
      ],
    },
  },
  {
    id: 'fc-modal-system',
    title: 'Build reusable modal and dialog components',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['modal', 'dialog', 'component'],
    aiPrompt: {
      context: 'Create accessible modal and confirmation dialog components for Flowerk.io with backdrop, focus trap, and keyboard navigation (Escape to close).',
      acceptanceCriteria: [
        'Modal component with overlay, close button, and focus trap',
        'ConfirmDialog for destructive actions with cancel/confirm buttons',
        'Accessible with ARIA attributes and keyboard navigation',
      ],
    },
  },
  {
    id: 'fc-form-components',
    title: 'Build form input components (text, select, checkbox, toggle)',
    categoryId: 'frontend-core',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['forms', 'inputs', 'components'],
    aiPrompt: {
      context: 'Create a set of reusable form input components for Flowerk.io: text input, textarea, select, checkbox, toggle switch, radio group, and file upload.',
      acceptanceCriteria: [
        'All input components support label, error message, and disabled state',
        'Consistent styling with the design system',
        'Accessible with proper label associations',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. AUTH & ACCESS
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'aa-login-page',
    title: 'Build login page with email/password authentication',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['auth', 'login', 'supabase'],
    aiPrompt: {
      context: 'Create the Flowerk.io login page using Supabase Auth with email/password sign-in, error handling, and redirect to dashboard on success.',
      acceptanceCriteria: [
        'Login page renders at /login',
        'Form validates email format and password length',
        'Displays error messages from Supabase Auth',
        'Redirects to /dashboard on successful login',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-login-page', type: 'file_exists', target: 'src/app/(auth)/login/page.tsx' },
      { taskId: 'aa-login-page', type: 'route_exists', target: '/login' },
    ],
  },
  {
    id: 'aa-signup-page',
    title: 'Build signup page with tenant provisioning',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['auth', 'signup', 'tenant'],
    aiPrompt: {
      context: 'Create the Flowerk.io signup page that creates a Supabase user and provisions a new tenant record. Collect business name, email, and password.',
      acceptanceCriteria: [
        'Signup page renders at /signup',
        'Creates user in Supabase Auth and tenant row in tenants table',
        'Validates all required fields',
        'Sends email verification after signup',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-signup-page', type: 'file_exists', target: 'src/app/(auth)/signup/page.tsx' },
    ],
  },
  {
    id: 'aa-email-verification',
    title: 'Implement email verification flow',
    categoryId: 'auth-access',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['auth', 'email', 'verification'],
    aiPrompt: {
      context: 'Configure Supabase email verification for Flowerk.io with a custom confirmation page and resend verification email option.',
      acceptanceCriteria: [
        'Supabase configured to require email verification',
        'Verify-email page shows status and resend option',
        'Unverified users cannot access the app',
      ],
    },
  },
  {
    id: 'aa-password-reset',
    title: 'Build forgot password and reset password flow',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['auth', 'password', 'reset'],
    aiPrompt: {
      context: 'Create forgot-password and reset-password pages for Flowerk.io using Supabase Auth password recovery.',
      acceptanceCriteria: [
        'Forgot password page at /forgot-password sends reset email',
        'Reset password page validates and updates password',
        'Success message displayed after password change',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-password-reset', type: 'file_exists', target: 'src/app/(auth)/forgot-password/page.tsx' },
    ],
  },
  {
    id: 'aa-session-management',
    title: 'Implement session management and token refresh',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['auth', 'session', 'tokens'],
    aiPrompt: {
      context: 'Set up Supabase session management for Flowerk.io with automatic token refresh, session persistence, and proper logout that clears all state.',
      acceptanceCriteria: [
        'Supabase client configured with auto-refresh',
        'Middleware checks session validity on protected routes',
        'Logout clears session and redirects to login',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-session-management', type: 'file_exists', target: 'src/lib/supabase/middleware.ts' },
    ],
  },
  {
    id: 'aa-role-based-access',
    title: 'Implement role-based access control (owner, admin, member)',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['auth', 'rbac', 'roles', 'permissions'],
    aiPrompt: {
      context: 'Create RBAC for Flowerk.io with three roles: owner (full access), admin (manage team and flows), member (run flows only). Enforce at API and UI level.',
      acceptanceCriteria: [
        'Role definitions stored in database with user-role mapping',
        'Middleware or server-side checks enforce role permissions',
        'UI conditionally renders based on user role',
      ],
    },
  },
  {
    id: 'aa-invite-flow',
    title: 'Build team member invitation flow',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['auth', 'invite', 'team'],
    aiPrompt: {
      context: 'Create an invitation flow for Flowerk.io where owners/admins can invite team members via email with a specific role. Invitees receive a signup link.',
      acceptanceCriteria: [
        'Invite page accepts email and role selection',
        'Invitation email sent via Resend with signup link',
        'Invite page at /invite/[token] handles acceptance',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-invite-flow', type: 'file_exists', target: 'src/app/(auth)/invite/[token]/page.tsx' },
    ],
  },
  {
    id: 'aa-onboarding-wizard',
    title: 'Build post-signup onboarding wizard',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['onboarding', 'wizard', 'setup'],
    aiPrompt: {
      context: 'Create a multi-step onboarding wizard for new Flowerk.io users: select business sector, enter business details, connect first portal credentials, and create first flow.',
      acceptanceCriteria: [
        'Onboarding page at /onboarding with step indicators',
        'At least 4 steps: sector, business info, credentials, first flow',
        'Progress persisted so users can resume',
        'Skip option available for optional steps',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-onboarding-wizard', type: 'file_exists', target: 'src/app/(app)/onboarding/page.tsx' },
    ],
  },
  {
    id: 'aa-protected-routes',
    title: 'Configure Next.js middleware for route protection',
    categoryId: 'auth-access',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['auth', 'middleware', 'routes', 'protection'],
    aiPrompt: {
      context: 'Set up Next.js middleware to protect all /app routes, redirect unauthenticated users to /login, and redirect authenticated users away from auth pages.',
      acceptanceCriteria: [
        'middleware.ts configured with route matchers',
        'Unauthenticated users redirected to /login',
        'Authenticated users redirected from /login to /dashboard',
      ],
    },
    autoCheckRules: [
      { taskId: 'aa-protected-routes', type: 'file_exists', target: 'src/middleware.ts' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. WORKFLOW BUILDER
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'wb-flow-editor',
    title: 'Build visual flow editor with drag-and-drop card interface',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['flow', 'editor', 'drag-drop', 'cards'],
    aiPrompt: {
      context: 'Create the Flowerk.io visual flow editor where users stack automation cards in sequence. Each card represents a step (navigate, fill form, click, screenshot, etc.).',
      acceptanceCriteria: [
        'Flow editor page renders at /flows/[id]/edit',
        'Cards can be added, removed, and reordered via drag-and-drop',
        'Card palette shows available card types',
        'Changes are auto-saved or explicitly saved',
      ],
    },
    autoCheckRules: [
      { taskId: 'wb-flow-editor', type: 'file_exists', target: 'src/app/(app)/flows/[id]/edit/page.tsx' },
    ],
  },
  {
    id: 'wb-card-types',
    title: 'Define and implement all automation card types',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['cards', 'automation', 'types'],
    aiPrompt: {
      context: 'Implement the card type system for Flowerk.io: navigate, fill-input, click-element, select-option, upload-file, screenshot, wait, conditional, loop, and data-extract cards.',
      acceptanceCriteria: [
        'Card type definitions in src/lib/flows/cardTypes.ts',
        'Each card type has a schema, icon, and config form',
        'Cards render correctly in the flow editor',
      ],
    },
    autoCheckRules: [
      { taskId: 'wb-card-types', type: 'file_exists', target: 'src/lib/flows/cardTypes.ts' },
    ],
  },
  {
    id: 'wb-card-config-forms',
    title: 'Build configuration forms for each card type',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['cards', 'forms', 'config'],
    aiPrompt: {
      context: 'Create the configuration panel that appears when a user clicks on a card in the flow editor. Each card type has different fields to configure.',
      acceptanceCriteria: [
        'Clicking a card opens a side panel with its configuration form',
        'Form fields match the card type schema',
        'Validation prevents saving invalid configurations',
      ],
    },
  },
  {
    id: 'wb-flow-templates',
    title: 'Create pre-built flow templates for common automations',
    categoryId: 'workflow-builder',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['templates', 'flows', 'prebuilt'],
    aiPrompt: {
      context: 'Build a template library for Flowerk.io with pre-configured flows for common tasks: business license renewal, sales tax filing, permit application, compliance check.',
      acceptanceCriteria: [
        'Template definitions in src/lib/templates/',
        'Templates can be browsed and previewed',
        'One-click to create a new flow from a template',
        'At least 5 templates for different sectors',
      ],
    },
    autoCheckRules: [
      { taskId: 'wb-flow-templates', type: 'file_exists', target: 'src/lib/templates' },
    ],
  },
  {
    id: 'wb-flow-validation',
    title: 'Implement flow validation before publishing',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['validation', 'flows', 'publishing'],
    aiPrompt: {
      context: 'Create a flow validator that checks for errors before a flow can be published: missing card configs, invalid selectors, unreachable steps, circular dependencies.',
      acceptanceCriteria: [
        'Validation runs before publish and on-demand',
        'Errors displayed inline on offending cards',
        'Summary of all validation errors shown',
        'Flow cannot be published with validation errors',
      ],
    },
  },
  {
    id: 'wb-flow-versioning',
    title: 'Implement flow versioning and immutable snapshots',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['versioning', 'snapshots', 'immutable'],
    aiPrompt: {
      context: 'Publishing a flow in Flowerk.io creates an immutable version snapshot. The draft can continue to be edited. Executions always run against a published version.',
      acceptanceCriteria: [
        'Publishing creates a versioned snapshot in the database',
        'Version history visible on the flow detail page',
        'Executions reference a specific version ID',
        'Rollback to a previous version is possible',
      ],
    },
  },
  {
    id: 'wb-flow-list',
    title: 'Build flows list page with search, filter, and status',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['flows', 'list', 'search', 'filter'],
    aiPrompt: {
      context: 'Create the flows list page showing all flows for the tenant with search, status filter (draft/published/archived), and quick actions (edit, run, delete).',
      acceptanceCriteria: [
        'Flows list page at /flows',
        'Search by flow name',
        'Filter by status (draft, published, archived)',
        'Quick action buttons for each flow',
      ],
    },
    autoCheckRules: [
      { taskId: 'wb-flow-list', type: 'file_exists', target: 'src/app/(app)/flows/page.tsx' },
    ],
  },
  {
    id: 'wb-flow-testing',
    title: 'Build flow test runner with step-by-step preview',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['testing', 'preview', 'runner'],
    aiPrompt: {
      context: 'Create a test mode for flows where users can run a flow step-by-step, see browser screenshots at each step, and verify the automation works before publishing.',
      acceptanceCriteria: [
        'Test mode button on the flow editor',
        'Step-by-step execution with pause between steps',
        'Screenshot preview shown after each step',
        'Ability to abort test run at any point',
      ],
    },
  },
  {
    id: 'wb-variable-system',
    title: 'Implement flow variable system for dynamic data',
    categoryId: 'workflow-builder',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['variables', 'dynamic', 'data'],
    aiPrompt: {
      context: 'Create a variable system for Flowerk.io flows where users can define input variables, reference them in card configurations with {{variable}} syntax, and pass data between steps.',
      acceptanceCriteria: [
        'Variable definitions panel in flow editor',
        'Template syntax {{varName}} supported in card configs',
        'Variables resolved at execution time',
        'Step outputs can be captured as variables',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. AUTOMATION ENGINE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'ae-trigger-system',
    title: 'Implement flow trigger system (manual, scheduled, webhook)',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['triggers', 'scheduling', 'webhooks'],
    aiPrompt: {
      context: 'Build the trigger system for Flowerk.io flows: manual trigger (user clicks Run), scheduled trigger (cron-based), and webhook trigger (external HTTP call).',
      acceptanceCriteria: [
        'Manual trigger queues a job immediately',
        'Scheduled trigger uses cron expressions via BullMQ repeatable jobs',
        'Webhook trigger exposes a unique URL per flow',
        'Trigger configuration UI in flow settings',
      ],
    },
  },
  {
    id: 'ae-job-queue',
    title: 'Set up BullMQ job queue with Redis connection',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['bullmq', 'redis', 'queue', 'jobs'],
    aiPrompt: {
      context: 'Configure BullMQ with Redis for the Flowerk.io job queue. Jobs represent flow executions. Set up connection pooling, queue naming, and health checks.',
      acceptanceCriteria: [
        'BullMQ queue configured in src/lib/queue/',
        'Redis connection with retry logic',
        'Queue health check endpoint at /api/health',
        'Job data includes flow version ID, tenant ID, and trigger metadata',
      ],
    },
    autoCheckRules: [
      { taskId: 'ae-job-queue', type: 'file_exists', target: 'src/lib/queue' },
    ],
  },
  {
    id: 'ae-execution-engine',
    title: 'Build flow execution engine that processes card steps',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['execution', 'engine', 'steps'],
    aiPrompt: {
      context: 'Create the execution engine that takes a published flow version and executes each card step in sequence using Playwright. Log each step result and handle errors.',
      acceptanceCriteria: [
        'Engine iterates through flow cards in order',
        'Each card type has a corresponding executor function',
        'Step results logged with timestamps and screenshots',
        'Execution status tracked (running, completed, failed)',
      ],
    },
  },
  {
    id: 'ae-retry-strategy',
    title: 'Implement retry strategy with exponential backoff',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['retry', 'backoff', 'resilience'],
    aiPrompt: {
      context: 'Configure retry logic for Flowerk.io job executions: exponential backoff, max retry count, and specific error types that should or should not trigger retries.',
      acceptanceCriteria: [
        'BullMQ job options include retry configuration',
        'Exponential backoff with configurable base delay',
        'Max 3 retries by default, configurable per flow',
        'Transient errors (network, timeout) trigger retries; validation errors do not',
      ],
    },
  },
  {
    id: 'ae-execution-logs',
    title: 'Build execution log viewer with step-by-step details',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['logs', 'execution', 'viewer'],
    aiPrompt: {
      context: 'Create an execution log viewer page for Flowerk.io showing each step of a flow execution with status, duration, screenshots, and error details.',
      acceptanceCriteria: [
        'Execution detail page at /executions/[id]',
        'Step-by-step timeline showing status and duration',
        'Screenshots viewable for each step',
        'Error messages and stack traces shown for failed steps',
      ],
    },
    autoCheckRules: [
      { taskId: 'ae-execution-logs', type: 'file_exists', target: 'src/app/(app)/executions/[id]/page.tsx' },
    ],
  },
  {
    id: 'ae-execution-history',
    title: 'Build execution history list page',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['history', 'executions', 'list'],
    aiPrompt: {
      context: 'Create an execution history page listing all flow executions for the tenant with status, flow name, trigger type, duration, and timestamp.',
      acceptanceCriteria: [
        'Execution history page at /executions',
        'Filterable by status, flow, and date range',
        'Sortable by date, duration, and status',
        'Pagination for large histories',
      ],
    },
    autoCheckRules: [
      { taskId: 'ae-execution-history', type: 'file_exists', target: 'src/app/(app)/executions/page.tsx' },
    ],
  },
  {
    id: 'ae-concurrency-control',
    title: 'Implement concurrency limits and job prioritization',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['concurrency', 'limits', 'priority'],
    aiPrompt: {
      context: 'Configure concurrency limits for Flowerk.io: max concurrent executions per tenant (based on plan), global worker concurrency, and job prioritization.',
      acceptanceCriteria: [
        'Per-tenant concurrency limit enforced by BullMQ',
        'Workers process jobs with configurable concurrency',
        'Priority queue for paid plans',
      ],
    },
  },
  {
    id: 'ae-dead-letter-queue',
    title: 'Set up dead-letter queue for permanently failed jobs',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['dlq', 'dead-letter', 'failed-jobs'],
    aiPrompt: {
      context: 'Configure a dead-letter queue in BullMQ for Flowerk.io jobs that have exhausted all retries. Provide admin visibility into permanently failed jobs.',
      acceptanceCriteria: [
        'Failed jobs moved to DLQ after max retries',
        'DLQ viewer accessible in admin panel',
        'Manual retry option from DLQ',
        'Alerting on DLQ threshold',
      ],
    },
  },
  {
    id: 'ae-worker-health',
    title: 'Build worker health check and monitoring endpoint',
    categoryId: 'automation-engine',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['health', 'monitoring', 'worker'],
    aiPrompt: {
      context: 'Create a health check endpoint for the Flowerk.io BullMQ worker process that reports queue depth, active jobs, worker status, and Redis connectivity.',
      acceptanceCriteria: [
        'Health endpoint at worker port 3001/health',
        'Reports queue depth, active count, and Redis status',
        'Returns 503 when unhealthy',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. BROWSER AUTOMATION
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'ba-playwright-setup',
    title: 'Configure Playwright with headless Chromium for worker',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['playwright', 'chromium', 'headless', 'setup'],
    aiPrompt: {
      context: 'Set up Playwright in the Flowerk.io worker with headless Chromium, configurable viewport, user-agent rotation, and proper resource cleanup.',
      acceptanceCriteria: [
        'Playwright installed and configured in workers/',
        'Browser launched in headless mode with sandbox disabled for containers',
        'Configurable viewport size and user-agent',
        'Browser and context properly closed after each job',
      ],
    },
    autoCheckRules: [
      { taskId: 'ba-playwright-setup', type: 'file_exists', target: 'workers/browser.ts' },
    ],
  },
  {
    id: 'ba-context-isolation',
    title: 'Implement browser context isolation per job execution',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['isolation', 'context', 'security'],
    aiPrompt: {
      context: 'Each Flowerk.io job execution must use an isolated browser context so that cookies, storage, and state never leak between tenants or executions.',
      acceptanceCriteria: [
        'New BrowserContext created for each job',
        'No shared cookies or localStorage between contexts',
        'Context disposed after job completes or fails',
        'Tenant credentials injected only into the correct context',
      ],
    },
  },
  {
    id: 'ba-portal-workflows',
    title: 'Build portal workflow base class for government sites',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['portal', 'workflow', 'base-class'],
    aiPrompt: {
      context: 'Create a base PortalWorkflow class in Flowerk.io that all portal-specific workflows extend. Handles login, navigation, form filling, screenshot capture, and error recovery.',
      acceptanceCriteria: [
        'Base class in workers/portals/BasePortalWorkflow.ts',
        'Methods for login, navigate, fillForm, clickElement, screenshot',
        'Built-in timeout handling and retry per step',
        'Screenshot captured on error for debugging',
      ],
    },
    autoCheckRules: [
      { taskId: 'ba-portal-workflows', type: 'file_exists', target: 'workers/portals/BasePortalWorkflow.ts' },
    ],
  },
  {
    id: 'ba-screenshot-capture',
    title: 'Implement screenshot capture and storage for each step',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['screenshots', 'storage', 'debugging'],
    aiPrompt: {
      context: 'Capture a screenshot at each step of a Flowerk.io flow execution and store it in Supabase Storage. Screenshots are used for execution logs and debugging.',
      acceptanceCriteria: [
        'Screenshot taken after each card step execution',
        'Images uploaded to Supabase Storage with structured paths',
        'Signed URLs generated for viewing in the execution log',
        'Screenshot on error includes highlighted failure area if possible',
      ],
    },
  },
  {
    id: 'ba-anti-detection',
    title: 'Implement anti-bot-detection measures for portal access',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['anti-detection', 'stealth', 'bot'],
    aiPrompt: {
      context: 'Configure Playwright in Flowerk.io to minimize bot detection by government portals: realistic timing, user-agent strings, viewport sizes, and WebDriver flag masking.',
      acceptanceCriteria: [
        'WebDriver navigator flag masked',
        'Realistic mouse movements and typing delays',
        'Randomized viewport and user-agent per execution',
        'Cookie handling mimics real browser behavior',
      ],
    },
  },
  {
    id: 'ba-timeout-handling',
    title: 'Implement timeout and navigation error handling',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['timeout', 'errors', 'navigation'],
    aiPrompt: {
      context: 'Handle timeouts and navigation errors gracefully in Flowerk.io browser automation: page load timeouts, element not found, navigation failures, and SSL errors.',
      acceptanceCriteria: [
        'Configurable timeout per step (default 30s)',
        'Graceful handling of element-not-found with screenshot',
        'Navigation retry on transient network errors',
        'Clear error messages indicating the failure type and step',
      ],
    },
  },
  {
    id: 'ba-file-upload-download',
    title: 'Handle file uploads and downloads in portal workflows',
    categoryId: 'browser-automation',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['file-upload', 'file-download', 'portal'],
    aiPrompt: {
      context: 'Implement file upload and download handling for Flowerk.io portal automations. Documents may need to be uploaded to portals or downloaded as confirmations.',
      acceptanceCriteria: [
        'File upload card type works with Playwright file chooser',
        'Downloaded files saved to Supabase Storage',
        'File type and size validation before upload',
        'Download confirmation captured in execution log',
      ],
    },
  },
  {
    id: 'ba-captcha-handling',
    title: 'Implement CAPTCHA detection and human-handoff flow',
    categoryId: 'browser-automation',
    executionType: 'hybrid',
    priority: 'medium',
    tags: ['captcha', 'human-handoff', 'portal'],
    aiPrompt: {
      context: 'When a Flowerk.io automation encounters a CAPTCHA, pause the execution and notify the user for manual intervention rather than attempting to solve it automatically.',
      acceptanceCriteria: [
        'CAPTCHA elements detected by common selectors',
        'Execution paused with screenshot of CAPTCHA',
        'User notified via email and in-app notification',
        'Execution can be resumed after manual CAPTCHA solve',
      ],
    },
  },
  {
    id: 'ba-proxy-rotation',
    title: 'Configure proxy rotation for portal access',
    categoryId: 'browser-automation',
    executionType: 'manual',
    priority: 'low',
    tags: ['proxy', 'rotation', 'ip'],
    aiPrompt: {
      context: 'Set up optional proxy rotation for Flowerk.io browser automation to distribute requests across different IP addresses when accessing government portals.',
      acceptanceCriteria: [
        'Proxy configuration in environment variables',
        'Proxy rotation logic in browser context setup',
        'Fallback to direct connection if proxy fails',
        'Proxy usage logged for debugging',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. CLAUDE MCP
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'cm-classification-api',
    title: 'Integrate Claude API for document classification',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['claude', 'classification', 'api', 'ai'],
    aiPrompt: {
      context: 'Integrate the Anthropic Claude API for classifying documents and form fields in Flowerk.io. AI is advisory only and never directly submits to portals.',
      acceptanceCriteria: [
        'Claude API client configured in src/lib/ai/',
        'Classification function accepts document text and returns category',
        'API key stored in environment variable',
        'Rate limiting and error handling implemented',
      ],
    },
    autoCheckRules: [
      { taskId: 'cm-classification-api', type: 'file_exists', target: 'src/lib/ai' },
    ],
  },
  {
    id: 'cm-form-field-mapping',
    title: 'Use Claude for intelligent form field mapping suggestions',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['claude', 'form-mapping', 'suggestions'],
    aiPrompt: {
      context: 'Use Claude to suggest how stored business data maps to portal form fields. Suggestions are shown to the user for confirmation before being applied.',
      acceptanceCriteria: [
        'Claude analyzes form field labels and suggests data mappings',
        'Suggestions displayed in the flow editor for user confirmation',
        'User can accept, modify, or reject each suggestion',
        'AI never auto-fills without user approval',
      ],
    },
  },
  {
    id: 'cm-error-analysis',
    title: 'Use Claude for execution error analysis and recommendations',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['claude', 'error-analysis', 'diagnostics'],
    aiPrompt: {
      context: 'When a Flowerk.io execution fails, use Claude to analyze the error screenshot and logs to suggest what went wrong and how to fix the flow.',
      acceptanceCriteria: [
        'Error analysis triggered on execution failure',
        'Claude receives screenshot and error context',
        'Recommendations displayed on execution detail page',
        'Recommendations are advisory and never auto-applied',
      ],
    },
  },
  {
    id: 'cm-prompt-templates',
    title: 'Create structured prompt templates for all AI interactions',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['prompts', 'templates', 'structured'],
    aiPrompt: {
      context: 'Create a library of structured prompt templates for all Claude API interactions in Flowerk.io: classification, field mapping, error analysis, and document parsing.',
      acceptanceCriteria: [
        'Prompt templates stored in src/lib/ai/prompts/',
        'Each template uses consistent formatting with system/user messages',
        'Templates parameterized for dynamic context injection',
        'Token usage estimated per template',
      ],
    },
    autoCheckRules: [
      { taskId: 'cm-prompt-templates', type: 'file_exists', target: 'src/lib/ai/prompts' },
    ],
  },
  {
    id: 'cm-usage-tracking',
    title: 'Track Claude API token usage and costs per tenant',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['usage', 'tokens', 'billing', 'tracking'],
    aiPrompt: {
      context: 'Track Claude API token consumption per tenant for cost allocation and billing. Store input/output token counts and model used for each API call.',
      acceptanceCriteria: [
        'Token usage logged per API call with tenant ID',
        'Usage summary viewable in admin panel',
        'Monthly usage limits configurable per plan',
        'Alert when tenant approaches usage limit',
      ],
    },
  },
  {
    id: 'cm-ai-guardrails',
    title: 'Implement AI guardrails to prevent unintended submissions',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['guardrails', 'safety', 'ai', 'submissions'],
    aiPrompt: {
      context: 'Flowerk.io must enforce strict guardrails: AI can classify, suggest, and draft but NEVER directly submit data to government portals. All submissions require explicit user approval.',
      acceptanceCriteria: [
        'AI output functions return suggestions, not actions',
        'Submission functions require a separate user-confirmed trigger',
        'Audit log records AI suggestions vs. user actions',
        'No code path allows AI to trigger portal form submission',
      ],
    },
  },
  {
    id: 'cm-document-parsing',
    title: 'Use Claude for document parsing and data extraction',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['parsing', 'extraction', 'documents'],
    aiPrompt: {
      context: 'Use Claude to parse uploaded business documents (licenses, permits, tax forms) and extract structured data that can be used to pre-fill flow variables.',
      acceptanceCriteria: [
        'Document upload triggers Claude parsing',
        'Extracted data presented to user for verification',
        'Verified data stored as flow variables',
        'Supported formats: PDF, images of documents',
      ],
    },
  },
  {
    id: 'cm-response-caching',
    title: 'Implement caching for repetitive Claude API calls',
    categoryId: 'claude-mcp',
    executionType: 'ai_assistant',
    priority: 'low',
    tags: ['caching', 'performance', 'cost'],
    aiPrompt: {
      context: 'Cache Claude API responses for identical inputs to reduce API costs and latency. Cache invalidation based on TTL and content changes.',
      acceptanceCriteria: [
        'Cache key generated from input hash',
        'Cached responses stored in Redis with TTL',
        'Cache hit rate tracked and reported',
        'Cache bypassed when fresh analysis is needed',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. DATA PERSISTENCE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'dp-supabase-schema',
    title: 'Design and create core database schema',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['database', 'schema', 'supabase', 'tables'],
    aiPrompt: {
      context: 'Design the Flowerk.io PostgreSQL schema with tables for tenants, users, flows, flow_versions, executions, execution_steps, credentials, and subscriptions.',
      acceptanceCriteria: [
        'All core tables created via Supabase migrations',
        'Proper foreign key relationships defined',
        'Indexes on frequently queried columns',
        'tenant_id column on all tenant-scoped tables',
      ],
    },
    autoCheckRules: [
      { taskId: 'dp-supabase-schema', type: 'file_exists', target: 'supabase/migrations' },
    ],
  },
  {
    id: 'dp-rls-policies',
    title: 'Implement Row Level Security policies for all tables',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['rls', 'security', 'policies', 'supabase'],
    aiPrompt: {
      context: 'Create RLS policies for every tenant-scoped table in Flowerk.io ensuring users can only access data belonging to their tenant.',
      acceptanceCriteria: [
        'RLS enabled on all tenant-scoped tables',
        'SELECT, INSERT, UPDATE, DELETE policies defined per table',
        'Policies reference auth.uid() and tenant membership',
        'Service role bypasses RLS for worker operations',
      ],
    },
  },
  {
    id: 'dp-supabase-types',
    title: 'Generate and maintain TypeScript types from database schema',
    categoryId: 'data-persistence',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['types', 'typescript', 'supabase', 'codegen'],
    aiPrompt: {
      context: 'Generate TypeScript types from the Supabase schema and keep them in sync. Types used throughout the Flowerk.io application for type-safe database queries.',
      acceptanceCriteria: [
        'Generated types file at src/lib/supabase/types.ts',
        'Types regenerated on schema changes',
        'All database queries use generated types',
      ],
    },
    autoCheckRules: [
      { taskId: 'dp-supabase-types', type: 'file_exists', target: 'src/lib/supabase/types.ts' },
    ],
  },
  {
    id: 'dp-migration-workflow',
    title: 'Establish migration workflow and naming conventions',
    categoryId: 'data-persistence',
    executionType: 'manual',
    priority: 'high',
    tags: ['migrations', 'workflow', 'conventions'],
    aiPrompt: {
      context: 'Establish a consistent migration workflow for Flowerk.io: naming conventions (timestamp_description), review process, and rollback procedures.',
      acceptanceCriteria: [
        'Migration naming convention documented and followed',
        'At least one migration file exists in supabase/migrations/',
        'Rollback strategy documented for each migration',
      ],
    },
  },
  {
    id: 'dp-storage-buckets',
    title: 'Configure Supabase Storage buckets for files and screenshots',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['storage', 'buckets', 'files', 'supabase'],
    aiPrompt: {
      context: 'Set up Supabase Storage buckets for Flowerk.io: screenshots (execution step images), documents (uploaded business docs), and exports (generated reports).',
      acceptanceCriteria: [
        'Storage buckets created for screenshots, documents, and exports',
        'RLS policies on storage buckets scoped to tenant',
        'File size limits configured per bucket',
        'Signed URL generation for secure access',
      ],
    },
  },
  {
    id: 'dp-realtime-subscriptions',
    title: 'Implement Supabase Realtime for live execution updates',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['realtime', 'websocket', 'live-updates'],
    aiPrompt: {
      context: 'Use Supabase Realtime to push live execution status updates to the Flowerk.io frontend so users see step progress without polling.',
      acceptanceCriteria: [
        'Realtime subscription on execution_steps table',
        'Frontend updates execution log in real-time',
        'Subscription scoped to current tenant via RLS',
        'Graceful reconnection on connection loss',
      ],
    },
  },
  {
    id: 'dp-credential-storage',
    title: 'Implement encrypted credential storage',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['credentials', 'encryption', 'storage', 'security'],
    aiPrompt: {
      context: 'Store portal login credentials for Flowerk.io using AES-256-GCM encryption at rest. Credentials are decrypted only at execution time in the worker.',
      acceptanceCriteria: [
        'Credential encryption/decryption utilities in src/lib/credentials/',
        'Encryption key stored in environment variable, never in code',
        'Credentials table stores ciphertext, IV, and auth tag',
        'Decryption only happens in the worker process',
      ],
    },
    autoCheckRules: [
      { taskId: 'dp-credential-storage', type: 'file_exists', target: 'src/lib/credentials' },
    ],
  },
  {
    id: 'dp-seed-script',
    title: 'Create database seed script with test data',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['seed', 'test-data', 'development'],
    aiPrompt: {
      context: 'Create a seed script that populates Flowerk.io with test data: demo tenant, sample users, example flows, mock execution history, and test credentials.',
      acceptanceCriteria: [
        'Seed script at scripts/seed.ts',
        'Creates demo tenant with 2-3 users',
        'Includes sample flows with published versions',
        'Mock execution history with varied statuses',
      ],
    },
    autoCheckRules: [
      { taskId: 'dp-seed-script', type: 'file_exists', target: 'scripts/seed.ts' },
    ],
  },
  {
    id: 'dp-data-retention',
    title: 'Implement data retention policies for execution logs',
    categoryId: 'data-persistence',
    executionType: 'ai_assistant',
    priority: 'low',
    tags: ['retention', 'cleanup', 'archival'],
    aiPrompt: {
      context: 'Define data retention policies for Flowerk.io execution logs and screenshots. Older data should be archived or purged based on the tenant plan.',
      acceptanceCriteria: [
        'Retention policy defined (e.g., 90 days for free, 1 year for paid)',
        'Scheduled job to archive or delete old execution data',
        'Screenshots cleaned up when execution logs are purged',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'nt-email-provider',
    title: 'Configure Resend email provider',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['email', 'resend', 'provider'],
    aiPrompt: {
      context: 'Set up Resend as the email provider for Flowerk.io transactional emails. Configure API key, from address, and domain verification.',
      acceptanceCriteria: [
        'Resend client configured in src/lib/email/',
        'API key stored in environment variable',
        'Default from address configured',
        'Domain verified in Resend dashboard',
      ],
    },
    autoCheckRules: [
      { taskId: 'nt-email-provider', type: 'file_exists', target: 'src/lib/email' },
    ],
  },
  {
    id: 'nt-email-templates',
    title: 'Build React Email templates for transactional emails',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['email', 'templates', 'react-email'],
    aiPrompt: {
      context: 'Create React Email templates for Flowerk.io: welcome, email verification, password reset, invitation, execution success, execution failure, and billing receipts.',
      acceptanceCriteria: [
        'Email templates in emails/ directory using React Email',
        'Templates include Flowerk.io branding and responsive layout',
        'At least 7 email templates for core flows',
        'Preview available via React Email dev server',
      ],
    },
    autoCheckRules: [
      { taskId: 'nt-email-templates', type: 'file_exists', target: 'emails' },
    ],
  },
  {
    id: 'nt-execution-alerts',
    title: 'Send email alerts on execution success and failure',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['alerts', 'execution', 'email'],
    aiPrompt: {
      context: 'Send email notifications to Flowerk.io users when flow executions complete or fail. Include execution summary, duration, and link to view details.',
      acceptanceCriteria: [
        'Success email sent with execution summary',
        'Failure email sent with error details and screenshot',
        'Email notification preferences configurable per user',
        'Link to execution detail page included',
      ],
    },
  },
  {
    id: 'nt-in-app-notifications',
    title: 'Build in-app notification system with bell icon',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['notifications', 'in-app', 'bell'],
    aiPrompt: {
      context: 'Create an in-app notification system for Flowerk.io with a bell icon in the header, notification dropdown, read/unread states, and notification preferences.',
      acceptanceCriteria: [
        'Bell icon in header with unread count badge',
        'Dropdown shows recent notifications',
        'Notifications marked as read on click',
        'Notification types: execution, team, system',
      ],
    },
  },
  {
    id: 'nt-reminder-emails',
    title: 'Implement scheduled reminder emails for upcoming renewals',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['reminders', 'renewals', 'scheduled'],
    aiPrompt: {
      context: 'Send reminder emails to Flowerk.io users when business licenses, permits, or registrations are approaching their renewal dates.',
      acceptanceCriteria: [
        'Reminder sent at configurable intervals (30, 14, 7 days before)',
        'Email includes renewal details and a link to run the renewal flow',
        'Reminder schedule persisted in database',
        'Users can snooze or dismiss reminders',
      ],
    },
  },
  {
    id: 'nt-webhook-notifications',
    title: 'Support webhook notifications for external integrations',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'low',
    tags: ['webhooks', 'integrations', 'notifications'],
    aiPrompt: {
      context: 'Allow Flowerk.io users to configure webhook URLs to receive notifications about execution events for integration with Slack, Zapier, or custom systems.',
      acceptanceCriteria: [
        'Webhook URL configuration in settings',
        'POST request sent to webhook on execution events',
        'Webhook payload includes event type, execution ID, and status',
        'Retry failed webhook deliveries up to 3 times',
      ],
    },
  },
  {
    id: 'nt-notification-preferences',
    title: 'Build notification preferences settings page',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['preferences', 'settings', 'notifications'],
    aiPrompt: {
      context: 'Create a notification preferences page where Flowerk.io users can control which notifications they receive via email and in-app.',
      acceptanceCriteria: [
        'Preferences page at /settings/notifications',
        'Toggle for each notification type and channel',
        'Preferences saved per user in database',
        'Default preferences set for new users',
      ],
    },
    autoCheckRules: [
      { taskId: 'nt-notification-preferences', type: 'file_exists', target: 'src/app/(app)/settings/notifications/page.tsx' },
    ],
  },
  {
    id: 'nt-digest-emails',
    title: 'Implement daily/weekly execution digest emails',
    categoryId: 'notifications',
    executionType: 'ai_assistant',
    priority: 'low',
    tags: ['digest', 'summary', 'scheduled'],
    aiPrompt: {
      context: 'Send periodic digest emails summarizing Flowerk.io execution activity: total runs, success rate, failures requiring attention, and upcoming scheduled runs.',
      acceptanceCriteria: [
        'Digest email template with execution summary statistics',
        'Configurable frequency: daily or weekly',
        'Only sent if there is activity to report',
        'Unsubscribe link included',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. ADMIN & REPORTING
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'ar-admin-dashboard',
    title: 'Build admin dashboard with platform-wide metrics',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['admin', 'dashboard', 'metrics'],
    aiPrompt: {
      context: 'Create an admin dashboard for Flowerk.io platform operators showing total tenants, active users, execution counts, error rates, and system health.',
      acceptanceCriteria: [
        'Admin dashboard at /admin',
        'Metric cards showing key platform statistics',
        'Only accessible to platform admin role',
        'Real-time or near-real-time data',
      ],
    },
    autoCheckRules: [
      { taskId: 'ar-admin-dashboard', type: 'file_exists', target: 'src/app/(app)/admin/page.tsx' },
    ],
  },
  {
    id: 'ar-tenant-management',
    title: 'Build tenant management page for admins',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['admin', 'tenants', 'management'],
    aiPrompt: {
      context: 'Create a tenant management page for Flowerk.io admins to view, search, and manage tenant accounts: view details, suspend, adjust plan limits.',
      acceptanceCriteria: [
        'Tenant list page at /admin/tenants',
        'Search and filter tenants by name, plan, status',
        'View tenant details including users, flows, and executions',
        'Actions: suspend, reactivate, adjust limits',
      ],
    },
    autoCheckRules: [
      { taskId: 'ar-tenant-management', type: 'file_exists', target: 'src/app/(app)/admin/tenants/page.tsx' },
    ],
  },
  {
    id: 'ar-execution-analytics',
    title: 'Build execution analytics with charts and trends',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['analytics', 'charts', 'trends'],
    aiPrompt: {
      context: 'Create analytics dashboards showing execution trends for Flowerk.io: success rate over time, execution duration trends, most-run flows, and failure hotspots.',
      acceptanceCriteria: [
        'Analytics page with time-series charts',
        'Filterable by tenant, flow, and date range',
        'Key metrics: success rate, avg duration, failure rate',
        'Charts use a lightweight charting library',
      ],
    },
  },
  {
    id: 'ar-billing-overview',
    title: 'Build billing and subscription management for Stripe',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['billing', 'stripe', 'subscriptions'],
    aiPrompt: {
      context: 'Integrate Stripe for Flowerk.io billing: subscription plans, payment method management, invoice history, and plan upgrade/downgrade flows.',
      acceptanceCriteria: [
        'Billing page at /settings/billing',
        'Current plan and usage shown',
        'Stripe Checkout for plan upgrades',
        'Invoice history with download links',
      ],
    },
    autoCheckRules: [
      { taskId: 'ar-billing-overview', type: 'file_exists', target: 'src/app/(app)/settings/billing/page.tsx' },
    ],
  },
  {
    id: 'ar-stripe-webhooks',
    title: 'Implement Stripe webhook handling for subscription events',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['stripe', 'webhooks', 'billing'],
    aiPrompt: {
      context: 'Handle Stripe webhook events in Flowerk.io: subscription created, updated, canceled, payment succeeded, payment failed. Update tenant plan status accordingly.',
      acceptanceCriteria: [
        'Webhook endpoint at /api/webhooks/stripe',
        'Signature verification for webhook security',
        'Handles subscription lifecycle events',
        'Updates tenant plan status in database',
      ],
    },
    autoCheckRules: [
      { taskId: 'ar-stripe-webhooks', type: 'file_exists', target: 'src/app/api/webhooks/stripe/route.ts' },
    ],
  },
  {
    id: 'ar-user-activity-log',
    title: 'Build user activity audit log',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['audit', 'activity', 'log'],
    aiPrompt: {
      context: 'Create an activity log for Flowerk.io tracking user actions: flow created, flow published, execution started, credentials updated, settings changed.',
      acceptanceCriteria: [
        'Activity events stored in audit_logs table',
        'Activity log viewable in settings',
        'Includes actor, action, resource, and timestamp',
        'Filterable by action type and date range',
      ],
    },
  },
  {
    id: 'ar-usage-limits',
    title: 'Implement plan-based usage limits and enforcement',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['limits', 'plans', 'enforcement'],
    aiPrompt: {
      context: 'Enforce plan-based limits in Flowerk.io: max flows, max executions per month, max team members, max credential stores. Show usage meters in the UI.',
      acceptanceCriteria: [
        'Plan limits defined in src/lib/billing/plans.ts',
        'Usage checks before creating flows, starting executions, inviting members',
        'Usage meters displayed on dashboard and settings',
        'Upgrade prompt shown when limit reached',
      ],
    },
    autoCheckRules: [
      { taskId: 'ar-usage-limits', type: 'file_exists', target: 'src/lib/billing/plans.ts' },
    ],
  },
  {
    id: 'ar-system-health',
    title: 'Build system health monitoring page for admins',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['health', 'monitoring', 'system'],
    aiPrompt: {
      context: 'Create a system health page for Flowerk.io admins showing: API response times, worker queue depth, Redis connectivity, Supabase status, and error rates.',
      acceptanceCriteria: [
        'Health page at /admin/health',
        'Indicators for API, worker, Redis, and Supabase',
        'Color-coded status (green/yellow/red)',
        'Auto-refresh every 30 seconds',
      ],
    },
  },
  {
    id: 'ar-export-reports',
    title: 'Build export functionality for reports and execution data',
    categoryId: 'admin-reporting',
    executionType: 'ai_assistant',
    priority: 'low',
    tags: ['export', 'csv', 'reports'],
    aiPrompt: {
      context: 'Allow Flowerk.io users and admins to export execution data and analytics as CSV or PDF for offline analysis and compliance records.',
      acceptanceCriteria: [
        'Export button on execution history and analytics pages',
        'CSV export with configurable date range and filters',
        'Export includes all relevant columns',
        'Large exports handled asynchronously with download link',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 11. QA & RELIABILITY
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'qa-unit-tests',
    title: 'Set up unit testing framework and write core tests',
    categoryId: 'qa-reliability',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['testing', 'unit-tests', 'jest', 'vitest'],
    aiPrompt: {
      context: 'Set up Vitest for Flowerk.io unit testing and write tests for core business logic: credential encryption, flow validation, card type schemas, and plan limit checks.',
      acceptanceCriteria: [
        'Vitest configured in the project',
        'Test files follow *.test.ts naming convention',
        'At least 10 unit tests for core logic',
        'Tests pass in CI pipeline',
      ],
    },
  },
  {
    id: 'qa-integration-tests',
    title: 'Write integration tests for API routes',
    categoryId: 'qa-reliability',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['testing', 'integration', 'api'],
    aiPrompt: {
      context: 'Write integration tests for Flowerk.io API routes that test the full request/response cycle with mock Supabase and Redis connections.',
      acceptanceCriteria: [
        'Integration tests for auth, flows, executions, and webhook API routes',
        'Mock Supabase client for database operations',
        'Tests verify status codes, response bodies, and side effects',
        'At least 15 integration tests',
      ],
    },
  },
  {
    id: 'qa-e2e-tests',
    title: 'Write end-to-end tests for critical user flows',
    categoryId: 'qa-reliability',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['testing', 'e2e', 'playwright'],
    aiPrompt: {
      context: 'Write Playwright E2E tests for Flowerk.io critical user flows: signup, create flow, add cards, publish, trigger execution, and view results.',
      acceptanceCriteria: [
        'E2E test suite covering signup-to-execution journey',
        'Tests run against a local development environment',
        'At least 5 E2E test scenarios',
        'Screenshot on failure for debugging',
      ],
    },
  },
  {
    id: 'qa-error-boundaries',
    title: 'Implement error boundaries for all major page sections',
    categoryId: 'qa-reliability',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['error-boundary', 'react', 'resilience'],
    aiPrompt: {
      context: 'Add React error boundaries to Flowerk.io page sections so that a crash in one section does not take down the entire page. Show a friendly error message with retry.',
      acceptanceCriteria: [
        'Error boundary wrapper component exists',
        'Applied to flow editor, execution viewer, and dashboard sections',
        'Shows fallback UI with error message and retry button',
        'Error reported to logging service',
      ],
    },
  },
  {
    id: 'qa-edge-case-handling',
    title: 'Handle edge cases: empty data, long text, special characters',
    categoryId: 'qa-reliability',
    executionType: 'ai_assistant',
    priority: 'medium',
    tags: ['edge-cases', 'validation', 'robustness'],
    aiPrompt: {
      context: 'Ensure Flowerk.io handles edge cases gracefully: empty lists, very long flow names, special characters in business names, null database values, and concurrent operations.',
      acceptanceCriteria: [
        'Input validation prevents excessively long strings',
        'Special characters properly escaped in all contexts',
        'Null/undefined values handled without crashes',
        'Concurrent operations handled with optimistic locking or conflict resolution',
      ],
    },
  },
  {
    id: 'qa-accessibility',
    title: 'Audit and fix accessibility issues (WCAG 2.1 AA)',
    categoryId: 'qa-reliability',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['accessibility', 'a11y', 'wcag'],
    aiPrompt: {
      context: 'Audit Flowerk.io for WCAG 2.1 AA compliance: keyboard navigation, screen reader support, color contrast, focus indicators, and ARIA labels.',
      acceptanceCriteria: [
        'All interactive elements keyboard-accessible',
        'Color contrast meets 4.5:1 ratio for text',
        'ARIA labels on all icon-only buttons',
        'Focus indicators visible on all focusable elements',
        'Skip navigation link for keyboard users',
      ],
    },
  },
  {
    id: 'qa-performance-audit',
    title: 'Run performance audit and optimize Core Web Vitals',
    categoryId: 'qa-reliability',
    executionType: 'hybrid',
    priority: 'medium',
    tags: ['performance', 'web-vitals', 'optimization'],
    aiPrompt: {
      context: 'Audit Flowerk.io pages for Core Web Vitals (LCP, CLS, INP) and optimize: code splitting, image optimization, font loading, and bundle size reduction.',
      acceptanceCriteria: [
        'LCP under 2.5 seconds on dashboard page',
        'CLS under 0.1 on all pages',
        'Bundle size analyzed and unnecessary dependencies removed',
        'Images optimized with next/image',
      ],
    },
  },
  {
    id: 'qa-cross-browser',
    title: 'Test and fix cross-browser compatibility',
    categoryId: 'qa-reliability',
    executionType: 'manual',
    priority: 'medium',
    tags: ['cross-browser', 'compatibility', 'testing'],
    aiPrompt: {
      context: 'Test Flowerk.io in Chrome, Firefox, Safari, and Edge. Fix any rendering or functionality issues specific to certain browsers.',
      acceptanceCriteria: [
        'All pages render correctly in Chrome, Firefox, Safari, Edge',
        'No browser-specific CSS issues',
        'JavaScript features use proper polyfills if needed',
        'Form validation works across all browsers',
      ],
    },
  },
  {
    id: 'qa-rate-limiting',
    title: 'Implement API rate limiting to prevent abuse',
    categoryId: 'qa-reliability',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['rate-limiting', 'api', 'security'],
    aiPrompt: {
      context: 'Add rate limiting to Flowerk.io API routes to prevent abuse: per-tenant limits for execution triggers, auth attempts, and API calls.',
      acceptanceCriteria: [
        'Rate limiting middleware applied to API routes',
        'Different limits for auth endpoints vs. general API',
        'Rate limit headers included in responses',
        '429 Too Many Requests returned when limit exceeded',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 12. SECURITY & COMPLIANCE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'sc-encryption-at-rest',
    title: 'Verify AES-256-GCM encryption for all stored credentials',
    categoryId: 'security-compliance',
    executionType: 'hybrid',
    priority: 'critical',
    tags: ['encryption', 'aes', 'credentials', 'security'],
    aiPrompt: {
      context: 'Verify that all portal credentials stored in Flowerk.io use AES-256-GCM encryption with unique IVs, and that the encryption key is securely managed.',
      acceptanceCriteria: [
        'Encryption utility uses AES-256-GCM with random IVs',
        'Encryption key loaded from environment variable only',
        'No plaintext credentials stored anywhere in the database',
        'Key rotation mechanism documented',
      ],
    },
  },
  {
    id: 'sc-secret-management',
    title: 'Implement secure secret management for all API keys',
    categoryId: 'security-compliance',
    executionType: 'manual',
    priority: 'critical',
    tags: ['secrets', 'api-keys', 'management'],
    aiPrompt: {
      context: 'Ensure all Flowerk.io secrets (API keys, encryption keys, database URLs) are stored securely in environment variables and never committed to the repository.',
      acceptanceCriteria: [
        '.gitignore excludes .env files',
        'No hardcoded secrets in source code',
        'Production secrets managed via deployment platform',
        '.env.example documents required variables without values',
      ],
    },
    autoCheckRules: [
      { taskId: 'sc-secret-management', type: 'file_exists', target: '.gitignore' },
    ],
  },
  {
    id: 'sc-safe-logging',
    title: 'Implement sensitive data masking in all log output',
    categoryId: 'security-compliance',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['logging', 'masking', 'sensitive-data'],
    aiPrompt: {
      context: 'All Flowerk.io logs must mask sensitive data: credentials, API keys, personal information, and financial data using lib/logs/maskSensitive.ts.',
      acceptanceCriteria: [
        'maskSensitive utility exists and is used across the codebase',
        'Credentials are masked as ******* in logs',
        'API keys, tokens, and passwords never appear in plaintext logs',
        'Log output reviewed for accidental sensitive data exposure',
      ],
    },
    autoCheckRules: [
      { taskId: 'sc-safe-logging', type: 'file_exists', target: 'src/lib/logs/maskSensitive.ts' },
    ],
  },
  {
    id: 'sc-audit-trail',
    title: 'Implement comprehensive audit trail for all state changes',
    categoryId: 'security-compliance',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['audit', 'trail', 'compliance'],
    aiPrompt: {
      context: 'Record an audit trail for all significant actions in Flowerk.io: user logins, flow changes, credential access, execution triggers, and settings modifications.',
      acceptanceCriteria: [
        'Audit log table captures actor, action, resource, timestamp, and IP',
        'All state-changing API routes create audit entries',
        'Audit logs are immutable (append-only)',
        'Audit log viewable by tenant admins',
      ],
    },
  },
  {
    id: 'sc-input-sanitization',
    title: 'Implement input sanitization and XSS prevention',
    categoryId: 'security-compliance',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['sanitization', 'xss', 'security'],
    aiPrompt: {
      context: 'Sanitize all user inputs in Flowerk.io to prevent XSS, SQL injection, and other injection attacks. Use parameterized queries and output encoding.',
      acceptanceCriteria: [
        'All database queries use parameterized queries (Supabase client)',
        'User-generated content escaped before rendering',
        'No raw HTML injection from user input allowed',
        'CSP headers configured in Next.js',
      ],
    },
  },
  {
    id: 'sc-cors-configuration',
    title: 'Configure CORS and security headers',
    categoryId: 'security-compliance',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['cors', 'headers', 'security'],
    aiPrompt: {
      context: 'Configure security headers for Flowerk.io: CORS, CSP, HSTS, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy.',
      acceptanceCriteria: [
        'CORS configured to allow only Flowerk.io domains',
        'CSP header blocks inline scripts and external resources',
        'HSTS enabled with proper max-age',
        'Security headers configured in next.config.ts',
      ],
    },
  },
  {
    id: 'sc-dependency-scanning',
    title: 'Set up dependency vulnerability scanning',
    categoryId: 'security-compliance',
    executionType: 'manual',
    priority: 'medium',
    tags: ['dependencies', 'vulnerabilities', 'scanning'],
    aiPrompt: {
      context: 'Configure automated dependency vulnerability scanning for Flowerk.io using npm audit or a dedicated tool like Snyk.',
      acceptanceCriteria: [
        'npm audit run in CI pipeline',
        'No critical or high vulnerabilities in dependencies',
        'Automated PR alerts for new vulnerabilities',
        'Dependency update policy documented',
      ],
    },
  },
  {
    id: 'sc-data-privacy',
    title: 'Implement data privacy controls and tenant data isolation',
    categoryId: 'security-compliance',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['privacy', 'data-isolation', 'tenant'],
    aiPrompt: {
      context: 'Ensure complete data isolation between Flowerk.io tenants: RLS enforcement, API scoping, storage bucket separation, and no cross-tenant data leaks.',
      acceptanceCriteria: [
        'All API endpoints scoped to authenticated tenant',
        'RLS policies verified with test queries across tenants',
        'Storage objects scoped to tenant prefixes',
        'No API endpoint returns data from other tenants',
      ],
    },
  },
  {
    id: 'sc-session-security',
    title: 'Harden session security and token handling',
    categoryId: 'security-compliance',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['session', 'tokens', 'security'],
    aiPrompt: {
      context: 'Harden Flowerk.io session handling: secure cookie flags, token expiration, refresh token rotation, and session invalidation on password change.',
      acceptanceCriteria: [
        'Cookies set with Secure, HttpOnly, and SameSite flags',
        'Access tokens expire in 1 hour',
        'Refresh token rotation on each use',
        'All sessions invalidated on password change',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 13. DEPLOYMENT & INFRASTRUCTURE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'di-env-config',
    title: 'Configure environment-specific settings (dev, staging, prod)',
    categoryId: 'deployment-infra',
    executionType: 'manual',
    priority: 'critical',
    tags: ['environment', 'config', 'staging', 'production'],
    aiPrompt: {
      context: 'Set up environment-specific configurations for Flowerk.io: different Supabase projects, Redis instances, API keys, and feature flags for dev, staging, and production.',
      acceptanceCriteria: [
        'Environment variables documented for each environment',
        'Different Supabase projects for dev and production',
        'Staging environment mirrors production configuration',
        'Feature flags for gradual rollout',
      ],
    },
  },
  {
    id: 'di-ci-cd-pipeline',
    title: 'Set up CI/CD pipeline with build, test, and deploy stages',
    categoryId: 'deployment-infra',
    executionType: 'hybrid',
    priority: 'critical',
    tags: ['ci-cd', 'pipeline', 'deployment'],
    aiPrompt: {
      context: 'Create a CI/CD pipeline for Flowerk.io with: lint, type check, unit tests, build, and deployment stages. Use GitHub Actions or equivalent.',
      acceptanceCriteria: [
        'CI pipeline runs on every PR',
        'Pipeline stages: lint, typecheck, test, build',
        'Deploy to staging on merge to main',
        'Deploy to production on release tag',
      ],
    },
  },
  {
    id: 'di-docker-config',
    title: 'Create Docker configuration for worker process',
    categoryId: 'deployment-infra',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['docker', 'containerization', 'worker'],
    aiPrompt: {
      context: 'Create a Dockerfile for the Flowerk.io worker process that includes Node.js, Playwright with Chromium, and BullMQ. Optimize for small image size.',
      acceptanceCriteria: [
        'Dockerfile for worker with multi-stage build',
        'Playwright Chromium installed in the image',
        'docker-compose.yml for local development with Redis',
        'Image size under 1GB',
      ],
    },
    autoCheckRules: [
      { taskId: 'di-docker-config', type: 'file_exists', target: 'Dockerfile' },
    ],
  },
  {
    id: 'di-monitoring-setup',
    title: 'Set up application monitoring and error tracking',
    categoryId: 'deployment-infra',
    executionType: 'hybrid',
    priority: 'high',
    tags: ['monitoring', 'error-tracking', 'observability'],
    aiPrompt: {
      context: 'Set up monitoring for Flowerk.io: error tracking (Sentry or similar), uptime monitoring, and performance monitoring for both the Next.js app and the worker.',
      acceptanceCriteria: [
        'Error tracking service integrated (Sentry or equivalent)',
        'Errors captured with context (user, tenant, route)',
        'Uptime monitoring for API and worker health endpoints',
        'Alert channels configured (email, Slack)',
      ],
    },
  },
  {
    id: 'di-production-checklist',
    title: 'Complete pre-production deployment checklist',
    categoryId: 'deployment-infra',
    executionType: 'manual',
    priority: 'critical',
    tags: ['production', 'checklist', 'launch'],
    aiPrompt: {
      context: 'Complete the Flowerk.io pre-production checklist: environment variables set, database migrations run, RLS verified, SSL configured, DNS set up, and monitoring active.',
      acceptanceCriteria: [
        'All production environment variables configured',
        'Database migrations applied to production',
        'SSL/TLS configured for all endpoints',
        'DNS records pointing to production infrastructure',
        'Monitoring and alerting active',
      ],
    },
  },
  {
    id: 'di-backup-strategy',
    title: 'Configure database backup and disaster recovery',
    categoryId: 'deployment-infra',
    executionType: 'manual',
    priority: 'high',
    tags: ['backup', 'disaster-recovery', 'database'],
    aiPrompt: {
      context: 'Configure automated database backups for Flowerk.io Supabase project and document the disaster recovery procedure.',
      acceptanceCriteria: [
        'Supabase automated backups enabled',
        'Point-in-time recovery configured',
        'Backup restoration procedure documented and tested',
        'Recovery time objective (RTO) and recovery point objective (RPO) defined',
      ],
    },
  },
  {
    id: 'di-scaling-strategy',
    title: 'Document scaling strategy for workers and database',
    categoryId: 'deployment-infra',
    executionType: 'manual',
    priority: 'medium',
    tags: ['scaling', 'performance', 'architecture'],
    aiPrompt: {
      context: 'Document the scaling strategy for Flowerk.io: horizontal scaling of worker processes, database connection pooling, Redis cluster configuration, and CDN setup.',
      acceptanceCriteria: [
        'Worker horizontal scaling approach documented',
        'Database connection pooling configured (PgBouncer)',
        'Redis sentinel or cluster for HA documented',
        'CDN configured for static assets',
      ],
    },
  },
  {
    id: 'di-logging-infrastructure',
    title: 'Set up structured logging with log aggregation',
    categoryId: 'deployment-infra',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['logging', 'structured', 'aggregation'],
    aiPrompt: {
      context: 'Implement structured JSON logging for Flowerk.io with consistent fields (timestamp, level, tenantId, requestId) and configure log aggregation for search and analysis.',
      acceptanceCriteria: [
        'Logger utility produces structured JSON output',
        'Consistent log fields across API and worker',
        'Request ID tracing across service boundaries',
        'Log levels properly used (debug, info, warn, error)',
      ],
    },
  },
  {
    id: 'di-domain-ssl',
    title: 'Configure custom domain and SSL certificates',
    categoryId: 'deployment-infra',
    executionType: 'manual',
    priority: 'high',
    tags: ['domain', 'ssl', 'dns'],
    aiPrompt: {
      context: 'Set up the custom domain for Flowerk.io with SSL/TLS certificates and configure DNS records.',
      acceptanceCriteria: [
        'Custom domain configured and resolving',
        'SSL certificate provisioned and auto-renewing',
        'HTTP to HTTPS redirect configured',
        'www to non-www (or vice versa) redirect configured',
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 14. MARKETING & LAUNCH
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'ml-landing-page',
    title: 'Build marketing landing page with hero, features, and CTA',
    categoryId: 'marketing-launch',
    executionType: 'ai_assistant',
    priority: 'critical',
    tags: ['landing-page', 'marketing', 'hero'],
    aiPrompt: {
      context: 'Create a marketing landing page for Flowerk.io with hero section, feature highlights, pricing table, testimonials placeholder, and call-to-action for signup.',
      acceptanceCriteria: [
        'Landing page at root / route',
        'Hero section with headline, subheadline, and CTA button',
        'Feature section with at least 4 feature cards',
        'Pricing section with plan comparison',
        'Footer with links and legal',
      ],
    },
  },
  {
    id: 'ml-pricing-page',
    title: 'Build pricing page with plan comparison',
    categoryId: 'marketing-launch',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['pricing', 'plans', 'marketing'],
    aiPrompt: {
      context: 'Create a pricing page for Flowerk.io showing plan tiers (Free, Pro, Enterprise) with feature comparison table and CTA buttons linking to signup.',
      acceptanceCriteria: [
        'Pricing page with at least 3 plan tiers',
        'Feature comparison table',
        'Monthly/annual toggle for pricing',
        'CTA buttons for each plan',
      ],
    },
  },
  {
    id: 'ml-seo-setup',
    title: 'Configure SEO metadata, Open Graph, and sitemap',
    categoryId: 'marketing-launch',
    executionType: 'ai_assistant',
    priority: 'high',
    tags: ['seo', 'metadata', 'opengraph', 'sitemap'],
    aiPrompt: {
      context: 'Configure SEO for Flowerk.io: page titles, meta descriptions, Open Graph tags for social sharing, structured data, and XML sitemap.',
      acceptanceCriteria: [
        'Metadata configured in layout.tsx and page-level metadata',
        'Open Graph images generated for social sharing',
        'XML sitemap at /sitemap.xml',
        'robots.txt configured',
      ],
    },
    autoCheckRules: [
      { taskId: 'ml-seo-setup', type: 'file_exists', target: 'src/app/sitemap.ts' },
    ],
  },
  {
    id: 'ml-analytics-integration',
    title: 'Integrate web analytics (Google Analytics or Plausible)',
    categoryId: 'marketing-launch',
    executionType: 'hybrid',
    priority: 'medium',
    tags: ['analytics', 'tracking', 'google-analytics'],
    aiPrompt: {
      context: 'Integrate a privacy-friendly analytics solution for Flowerk.io to track page views, signup conversions, and feature usage.',
      acceptanceCriteria: [
        'Analytics script loaded on all marketing pages',
        'Conversion tracking on signup completion',
        'No tracking on authenticated app pages without consent',
        'Analytics dashboard accessible to the team',
      ],
    },
  },
  {
    id: 'ml-documentation',
    title: 'Write user-facing documentation and help center',
    categoryId: 'marketing-launch',
    executionType: 'manual',
    priority: 'high',
    tags: ['docs', 'help', 'documentation'],
    aiPrompt: {
      context: 'Create user-facing documentation for Flowerk.io covering: getting started guide, flow builder tutorial, credential setup, and FAQ.',
      acceptanceCriteria: [
        'Getting started guide with screenshots',
        'Flow builder tutorial with step-by-step instructions',
        'Credential setup guide for each supported portal',
        'FAQ page with at least 10 common questions',
      ],
    },
  },
  {
    id: 'ml-changelog',
    title: 'Set up public changelog for feature updates',
    categoryId: 'marketing-launch',
    executionType: 'manual',
    priority: 'low',
    tags: ['changelog', 'updates', 'communication'],
    aiPrompt: {
      context: 'Create a public changelog page for Flowerk.io to communicate feature updates, improvements, and bug fixes to users.',
      acceptanceCriteria: [
        'Changelog page accessible from the app and marketing site',
        'Entries include date, title, and description',
        'Categorized as feature, improvement, or fix',
        'RSS feed available for changelog updates',
      ],
    },
  },
  {
    id: 'ml-launch-plan',
    title: 'Create launch plan with timeline and milestones',
    categoryId: 'marketing-launch',
    executionType: 'manual',
    priority: 'high',
    tags: ['launch', 'plan', 'timeline'],
    aiPrompt: {
      context: 'Create a launch plan for Flowerk.io with milestones: beta launch date, feature freeze, security audit, staging testing, production deployment, and public announcement.',
      acceptanceCriteria: [
        'Timeline with specific milestone dates',
        'Feature freeze date established',
        'Beta tester recruitment plan',
        'Public announcement channels identified',
      ],
    },
  },
  {
    id: 'ml-legal-pages',
    title: 'Create terms of service and privacy policy pages',
    categoryId: 'marketing-launch',
    executionType: 'manual',
    priority: 'critical',
    tags: ['legal', 'tos', 'privacy-policy'],
    aiPrompt: {
      context: 'Create Terms of Service and Privacy Policy pages for Flowerk.io. These must cover data handling, credential storage, government portal automation, and user responsibilities.',
      acceptanceCriteria: [
        'Terms of Service page accessible from footer',
        'Privacy Policy page accessible from footer',
        'Both pages cover data handling and credential storage',
        'Cookie consent banner if using analytics cookies',
      ],
    },
  },
  {
    id: 'ml-social-media-presence',
    title: 'Set up social media profiles and share assets',
    categoryId: 'marketing-launch',
    executionType: 'manual',
    priority: 'low',
    tags: ['social-media', 'branding', 'marketing'],
    aiPrompt: {
      context: 'Create social media profiles for Flowerk.io on relevant platforms and prepare share-ready assets (Open Graph images, banner images, profile photos).',
      acceptanceCriteria: [
        'Social media profiles created on at least 2 platforms',
        'Consistent branding across profiles',
        'Share assets sized for each platform',
        'Social links added to the website footer',
      ],
    },
  },
  {
    id: 'ml-beta-feedback',
    title: 'Set up beta feedback collection mechanism',
    categoryId: 'marketing-launch',
    executionType: 'hybrid',
    priority: 'medium',
    tags: ['beta', 'feedback', 'users'],
    aiPrompt: {
      context: 'Create a feedback collection mechanism for Flowerk.io beta users: in-app feedback button, feedback form, and a way to prioritize feature requests.',
      acceptanceCriteria: [
        'Feedback button accessible from all app pages',
        'Feedback form captures category, description, and screenshot',
        'Submissions stored in database or external tool',
        'Feedback review process defined',
      ],
    },
  },
]

// ─── Lookup map for O(1) access by task ID ──────────────────────────────────
export const TASK_MAP = Object.fromEntries(TASKS.map(t => [t.id, t]))
