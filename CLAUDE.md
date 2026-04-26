# Flowerk.io

Automated back-office clerk for US small businesses. Deterministic automation platform using stackable card flows and headless browser portal automation.

# Simplicity Principles for Flowerk

Make Flowerk feel easier, faster, and more human than Zapier, Make, and n8n.

The product should feel like a small-business operator's assistant, not a workflow engineering tool. Every decision below should reduce hesitation, shorten time to first value, and help non-technical users get their first automation live without needing a developer.

***

## Core Product Goal

Help a non-technical small-business user successfully launch their first useful automation with confidence.

That means:
- fewer setup decisions
- more guided recommendations
- less technical language
- stronger empty states
- safer testing before publishing
- clearer next steps after every action

***

## Principle 1 — Outcome First, Builder Second

Do not start with “Create a workflow.”

Start with what the user wants to accomplish:
- Follow up with new leads
- Chase unpaid invoices
- Route intake emails
- Send appointment reminders
- Alert me when something fails
- Assign incoming requests to the right person

### Claude Code tasks
- Replace generic workflow creation with goal-based starter flows.
- Add an outcome picker before showing any builder UI.
- Preload triggers, actions, labels, and sample data based on the selected outcome.
- Show estimated setup time and expected result before the user commits.

### Success criteria
- A first-time user can begin from a business goal instead of a blank canvas.
- The first automation feels pre-assembled, not self-authored from scratch.

***

## Principle 2 — Recommended by Default

Do not make users decide things too early.

If there is a sensible default, choose it for them and explain it briefly.

### Claude Code tasks
- Add one recommended setup path for each common automation type.
- Move advanced options into collapsible “Advanced” sections.
- Preselect common retry rules, notification rules, field mappings, and naming conventions.
- Use “Recommended” badges on best-practice choices.

### Success criteria
- Most users can complete setup without editing advanced options.
- The interface shows one primary path, not multiple equally weighted decisions.

***

## Principle 3 — Use Human Language

Wrap technical concepts in plain English.

The user should understand what is happening without knowing webhook, payload, schema, or execution terminology.

### Claude Code tasks
- Rewrite workflow labels, setup forms, and helper text in user-friendly language.
- Show plain-English labels first and technical labels second only when necessary.
- Add helper examples for common business scenarios.
- Replace failure jargon with action-oriented language.

### Examples
- “When a new invoice becomes overdue” instead of “Invoice status change trigger”
- “Send this to another app” instead of “POST webhook payload”
- “Needs attention” instead of “Execution failure”
- “What happens next” instead of “Run configuration summary”

### Success criteria
- A non-technical user can understand setup copy without outside help.
- Technical vocabulary appears only in advanced or developer-facing contexts.

***

## Principle 4 — Never Show a Dead End

Every empty state should teach, reassure, and direct.

If the user has no data, no workflows, or no integrations, the UI should still feel useful.

### Claude Code tasks
- Add strong empty states to Dashboard, Workflows, Triage, Integrations, Flow Map, and Records.
- Include one primary CTA and one secondary CTA in every empty state.
- Add short supporting copy that explains what this area is for.
- Show a “Get your first automation running” panel on the dashboard for new users.

### Success criteria
- Users always see a next action.
- The product no longer relies on demo data to feel complete.

***

## Principle 5 — Make the Next Step Obvious

The app should always answer three questions:
1. What should I do now?
2. What needs attention?
3. What is already working?

### Claude Code tasks
- Add a persistent workspace setup checklist with progress.
- Show dashboard summaries for setup status, urgent issues, and automation health.
- After every key action, present a clear next step instead of just a success toast.
- Add contextual nudges like “Next: test this workflow” or “Next: connect your email inbox.”

### Success criteria
- Users do not have to guess how to continue.
- The app feels guided, not open-ended.

***

## Principle 6 — Safe Before Powerful

People are less intimidated when they know they can test, preview, and undo.

Flowstate should feel reversible and forgiving.

### Claude Code tasks
- Add test mode to all workflow creation and editing flows.
- Add preview summaries before publish.
- Show exactly what the workflow will do, who it affects, and when it runs.
- Add undo support or easy rollback for key configuration changes.
- Add visible draft vs live states.

### Success criteria
- Users can validate automations before going live.
- Fear of “breaking something” is reduced.

***

## Principle 7 — Keep the Magic, Add Utility

Live Office should stay, but it cannot be the only operational interface.

Keep it as the memorable signature feature, then pair it with a faster utility mode for daily work.

### Claude Code tasks
- Keep Live Office as a dashboard surface.
- Add a toggle for Office View and Operational View.
- Make every person in Live Office clickable and tied to an exact workflow, run, or triage item.
- Add a compact operational panel for failures, blockers, and urgent work.

### Success criteria
- Live Office remains a differentiator.
- Daily-use efficiency improves for returning users.

***

## Principle 8 — Progressive Disclosure Everywhere

Simple users should not feel the weight of expert features.

Advanced capabilities should exist, but stay hidden until needed.

### Claude Code tasks
- Collapse advanced configuration by default across workflow setup, integrations, and triggers.
- Separate beginner setup paths from expert/manual setup paths.
- Add “Why this is recommended” explanations for key defaults.
- Only reveal technical fields after the user selects Custom, Manual, or Advanced.

### Success criteria
- Beginners are not overwhelmed.
- Power users can still go deeper when needed.

***

## Principle 9 — Make Status Readable in One Glance

Users should not dig through pages to understand system health.

### Claude Code tasks
- Add a Flow Health Score or equivalent dashboard summary.
- Show connected / disconnected / needs attention badges on integrations.
- Surface failed runs, urgent triage items, and workflows needing attention near the top of the dashboard.
- Use clear visual hierarchy so the most urgent issue is unmistakable.

### Success criteria
- Users can assess system status within seconds.
- Important problems are visible without exploration.

***

## Principle 10 — Build for Operators, Not Automation Experts

The product should feel like it was designed for the owner of a plumbing company, a property manager, or a small legal office manager — not for someone who enjoys building logic trees.

### Claude Code tasks
- Remove or reduce developer-centric assumptions in setup flows.
- Rewrite webhook and trigger setup so the default path is guided, not manual.
- Add industry-specific starter flows with realistic examples.
- Prefer business outcomes and plain-language actions over low-level automation abstractions.

### Success criteria
- The app feels approachable to non-technical operators.
- Setup no longer assumes infrastructure or DevOps knowledge.

***

## Design Heuristics for Every Screen

Use these as implementation checks before shipping any surface:

- Can a first-time user understand this screen in 5 seconds?
- Is there one clear primary action?
- Are advanced options hidden until needed?
- Does the screen explain what happens next?
- If there is no data, does the page still feel useful?
- Is the language plain enough for a non-technical business user?
- Does this reduce or increase hesitation?

If a screen fails two or more of these checks, simplify it before shipping.

***

## Suggested Implementation Order

1. Empty states and onboarding checklist
2. Outcome-based workflow starter experience
3. Simpler language and helper copy across setup flows
4. Recommended defaults and progressive disclosure
5. Safe testing, preview, and draft/live state improvements
6. Live Office utility toggle and deep-linking
7. Dashboard health visibility and integration status badges
8. Guided webhook/integration setup for non-technical users

***

## Final Standard

Flowstate should feel like this:
- I know what this does.
- I know what to do next.
- I don’t feel intimidated.
- I can test safely.
- I can get value quickly.
- I don’t need to think like a developer.

If Zapier feels like wiring, Make feels like diagramming, and n8n feels like building logic systems, Flowstate should feel like assigning a reliable digital assistant.

Design a visually contextual empty state for a workflow automation app called Flowstate, made for non-technical small business users. The empty state should not feel generic, abstract, or overly technical. It should immediately help the user understand what this part of the product does, why it matters, and what they should do next.

The goal is to make automation feel approachable, useful, and human — not like a developer tool. The user should feel guided, not overwhelmed.

Create an empty state that includes:
- a clear visual scene with contextual meaning,
- a strong headline,
- short supporting copy in plain English,
- one primary CTA,
- one secondary CTA,
- subtle visual cues showing future value.

The illustration or UI concept should show the idea of “nothing is set up yet, but here is what this area will help you do.” It should visually connect to a real small-business use case such as:
- new leads being followed up automatically,
- overdue invoices being flagged,
- incoming requests being routed,
- reminders being sent,
- urgent work being surfaced.

The empty state should feel relevant to a non-technical operator like a plumber, office manager, property manager, or small business owner. Avoid diagrams that look too technical, node graphs, code panels, webhook jargon, or engineering-style flows.

Use a friendly, polished SaaS visual style with strong contextual storytelling. Show realistic UI value, not just decorative illustration. The user should be able to infer what will happen once they set this up.

The empty state should communicate:
- what this page is for,
- what benefit the user gets,
- what action they should take first,
- that the product will do the hard work for them.

Possible visual directions:
- a calm dashboard panel with placeholder workflow cards and one highlighted suggested automation,
- a simplified office/workspace scene where nothing is active yet, but subtle ghosted states hint at future automations,
- a business operator looking at an organized task view with faded placeholders showing leads, invoices, reminders, or requests ready to be automated,
- a before-and-after style composition showing manual chaos fading into automated order.

Tone:
- simple
- helpful
- reassuring
- modern
- non-technical
- not childish
- not enterprise-heavy

Important:
- Make the empty state feel instructional without becoming a tutorial wall.
- The visual should provide context and confidence, not just decoration.
- The empty state should feel like a useful product moment, not a blank placeholder.
- Use plain-language copy and obvious next-step CTA hierarchy.

Avoid:
- developer-centric visuals,
- abstract tech graphics,
- confusing metaphors,
- crowded scenes,
- complex flowcharts,
- generic floating shapes,
- cold enterprise styling.

# Flowerk Security Checklist

## Purpose
This checklist defines the minimum security controls Flowerk should implement to protect sensitive data, integrations, workflow activity, and tenant boundaries.

Flowerk is a workflow automation product, which means it may handle:
- user identities
- authentication sessions
- API keys and OAuth tokens
- webhook secrets
- invoice and payment-related data
- workflow execution logs
- customer, client, or operational business records

Because of that, security cannot rely on one control such as rate limiting alone. It needs layered protections across identity, APIs, storage, logging, and operations.

***

## Security Goals

Flowerk security should protect:
- confidentiality of customer and business data
- integrity of workflow runs and automation logic
- availability of the application and execution engine
- separation between tenants and workspaces
- trust in audit trails, event history, and system actions

***

## Priority Levels

Use these priorities:
- **P1** = must be implemented before production launch
- **P2** = should be implemented early after launch or before handling higher-risk data
- **P3** = advanced hardening and operational maturity

***

## 1. Authentication

### P1
- [ ] Use a modern authentication provider or hardened in-house auth flow.
- [ ] Require strong password rules or passwordless auth.
- [ ] Require MFA for admins, owners, and users with access to billing, secrets, integrations, or workspace settings.
- [ ] Lock down password reset and account recovery flows.
- [ ] Add login rate limiting and brute-force protection.
- [ ] Invalidate old sessions after password reset or major account changes.

### P2
- [ ] Add step-up authentication for highly sensitive actions such as exporting data, rotating secrets, or deleting workspaces.
- [ ] Add suspicious login detection for new devices, locations, or abnormal patterns.

### P3
- [ ] Add risk-based authentication and session monitoring for unusual account behavior.

***

## 2. Authorization and Tenant Isolation

### P1
- [ ] Enforce role-based access control for all protected actions.
- [ ] Verify tenant or workspace ownership on every read and write path.
- [ ] Never rely only on hidden UI state for authorization decisions.
- [ ] Protect admin-only routes, endpoints, and actions server-side.
- [ ] Add explicit ownership checks for workflows, logs, invoices, integrations, and users.

### P2
- [ ] Add finer-grained permissions for editors, operators, admins, and billing users.
- [ ] Audit all endpoints for IDOR and cross-tenant access risks.

### P3
- [ ] Add scoped service permissions for internal workers and background jobs.

***

## 3. Session Security

### P1
- [ ] Use secure session cookies with `HttpOnly`, `Secure`, and appropriate `SameSite` settings.
- [ ] Set session expiration and inactivity timeouts.
- [ ] Rotate session identifiers after login and privilege changes.
- [ ] Restore user context safely after reauthentication.

### P2
- [ ] Allow users to view and revoke active sessions.
- [ ] Track session creation, revocation, and unusual reuse patterns.

### P3
- [ ] Add continuous session monitoring for fraud or account takeover signals.

***

## 4. API Security

### P1
- [ ] Require authentication for all non-public APIs.
- [ ] Validate authorization on every endpoint.
- [ ] Validate all input shapes, enums, field lengths, and formats.
- [ ] Return only the minimum fields needed by the client.
- [ ] Apply endpoint-specific rate limits.
- [ ] Add payload size limits and request timeouts.
- [ ] Protect login, search, export, upload, and workflow execution endpoints with stricter rate limits.

### P2
- [ ] Add API schema validation and contract tests.
- [ ] Add abuse detection for repeated failures, enumeration behavior, or scraping patterns.

### P3
- [ ] Add API anomaly scoring and adaptive throttling.

***

## 5. Webhook Security

### P1
- [ ] Sign incoming webhook payloads and verify signatures.
- [ ] Store webhook secrets securely.
- [ ] Reject unsigned or invalid webhook requests.
- [ ] Add replay protection using timestamps and nonce checks where supported.
- [ ] Apply strict rate limits to webhook endpoints.
- [ ] Log webhook failures without exposing full sensitive payloads.

### P2
- [ ] Support webhook secret rotation.
- [ ] Allow per-source webhook configuration and isolation.

### P3
- [ ] Add quarantine or hold logic for suspicious webhook bursts.

***

## 6. Secrets Management

### P1
- [ ] Never hardcode secrets in source code.
- [ ] Store API keys, OAuth tokens, signing secrets, and encryption keys in a secrets manager or protected environment variables.
- [ ] Limit access to secrets to only the services that need them.
- [ ] Separate development, staging, and production secrets.
- [ ] Mask secrets in logs, error messages, and admin views.

### P2
- [ ] Rotate secrets on a defined schedule.
- [ ] Support manual revocation and replacement of compromised secrets.

### P3
- [ ] Add automated secret rotation where possible.

***

## 7. Encryption and Data Protection

### P1
- [ ] Enforce HTTPS/TLS everywhere.
- [ ] Encrypt sensitive data at rest.
- [ ] Encrypt backups that contain customer or workflow data.
- [ ] Encrypt especially sensitive fields such as tokens, credentials, and connection secrets.
- [ ] Minimize how much sensitive data is stored at all.

### P2
- [ ] Classify data by sensitivity level.
- [ ] Add field-level encryption for the most sensitive stored values.
- [ ] Define and enforce data retention periods.

### P3
- [ ] Add region-aware storage and deletion controls if compliance requirements expand.

***

## 8. Logging and Audit Trails

### P1
- [ ] Log authentication events such as login, logout, password reset, and MFA changes.
- [ ] Log permission changes, role changes, and workspace membership updates.
- [ ] Log workflow publication, pause, resume, deletion, and retry actions.
- [ ] Log integration creation, secret rotation, and webhook configuration changes.
- [ ] Build audit trails for high-risk actions.
- [ ] Never log raw passwords, session tokens, secrets, or full sensitive payloads.

### P2
- [ ] Add searchable audit history in admin tools.
- [ ] Add structured log schemas for easier analysis.
- [ ] Protect log storage from tampering.

### P3
- [ ] Add long-term immutable audit storage for regulated or enterprise use cases.

***

## 9. Monitoring and Alerting

### P1
- [ ] Monitor authentication failures and brute-force spikes.
- [ ] Monitor API abuse and rate-limit events.
- [ ] Monitor webhook failure rates and suspicious bursts.
- [ ] Monitor job execution failures and unusual retry behavior.
- [ ] Alert on repeated permission-denied events that may indicate probing.

### P2
- [ ] Add alert routing for operational and security incidents.
- [ ] Add dashboards for auth, webhook, workflow, and API anomalies.

### P3
- [ ] Add anomaly detection across tenants, sessions, and automation behavior.

***

## 10. File Upload and Attachment Security

### P1
- [ ] Restrict allowed file types.
- [ ] Validate file content, not just extension.
- [ ] Enforce upload size limits.
- [ ] Scan uploads for malware where feasible.
- [ ] Store uploads outside the public app root.
- [ ] Serve files through controlled access rules.

### P2
- [ ] Add signed URLs or expiring access for sensitive files.
- [ ] Strip or rewrite dangerous metadata when appropriate.

### P3
- [ ] Add DLP-style checks for high-risk uploads.

***

## 11. Frontend Security

### P1
- [ ] Escape or sanitize untrusted content before rendering.
- [ ] Protect against XSS in user-generated fields, logs, notes, and integrations.
- [ ] Use CSRF protection for cookie-based authenticated actions.
- [ ] Avoid exposing secrets in client-side code.
- [ ] Restrict what configuration and environment data reaches the browser.

### P2
- [ ] Add a strict Content Security Policy.
- [ ] Add trusted types or other browser hardening if the stack supports them.

### P3
- [ ] Add security headers review as part of deployment QA.

***

## 12. Infrastructure and Deployment

### P1
- [ ] Separate environments for development, staging, and production.
- [ ] Restrict production access to authorized team members only.
- [ ] Use least-privilege IAM roles and service accounts.
- [ ] Keep dependencies and runtimes patched.
- [ ] Back up critical data and test restore procedures.

### P2
- [ ] Add infrastructure drift monitoring.
- [ ] Add deployment approvals for production changes.

### P3
- [ ] Add hardened network boundaries and private service-to-service communication where possible.

***

## 13. Secure Development Lifecycle

### P1
- [ ] Add dependency vulnerability scanning in CI.
- [ ] Add secret scanning in CI and pre-commit checks.
- [ ] Add linting and type checks to prevent unsafe patterns.
- [ ] Review high-risk changes before merge.

### P2
- [ ] Add SAST and basic DAST in the pipeline.
- [ ] Add security review checkpoints for auth, API, payments, uploads, and integrations.

### P3
- [ ] Add recurring penetration testing or external security review.

***

## 14. Privacy and Data Governance

### P1
- [ ] Collect only the data needed for the product to work.
- [ ] Define what data is customer content vs system metadata.
- [ ] Provide clear deletion behavior for workspaces and users.

### P2
- [ ] Add export and deletion workflows for customer-requested data handling.
- [ ] Add retention rules for logs, workflow history, and attachments.

### P3
- [ ] Expand governance controls if Flowerk moves into regulated industries.

***

## 15. Incident Response Readiness

### P1
- [ ] Define what counts as a security incident.
- [ ] Create an incident response checklist.
- [ ] Assign owners for triage, containment, remediation, and communication.
- [ ] Practice backup restore and credential rotation.

### P2
- [ ] Add runbooks for auth compromise, secret leakage, webhook abuse, and cross-tenant access bugs.

### P3
- [ ] Add tabletop exercises and post-incident review templates.

***

## Flowerk-Specific High-Risk Areas

These should receive extra attention early:
- integration credentials and OAuth tokens
- inbound webhooks
- cross-tenant access checks
- workflow execution permissions
- exported reports and logs
- invoice and payment-related automation data
- admin actions that can modify automation behavior across a workspace

***

## Recommended Launch Baseline

Before Flowerk handles live customer data in production, the minimum baseline should include:
- MFA for privileged users
- RBAC and tenant isolation checks
- secure sessions and HTTPS
- rate limiting on sensitive endpoints
- webhook verification
- encrypted secrets and sensitive stored values
- audit logging for high-risk actions
- vulnerability and secret scanning in CI
- backups and tested restore procedures
- incident response basics

***

## Final Standard

Flowerk should not depend on one control such as rate limiting to protect sensitive data.

It should use layered defenses so that if one control fails, another still reduces risk. The security model should protect users, protect tenant boundaries, and keep trust high in every workflow, integration, and operational event.



The final result should feel like Flowstate is saying:
“You have not set this up yet, but once you do, this area will quietly handle work for you.”
## Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS v4
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime, RLS)
- **Job Queue**: BullMQ + Redis
- **Browser Automation**: Playwright (headless Chromium)
- **Email**: Resend + React Email
- **Payments**: Stripe
- **AI**: Anthropic Claude API (classification only, never for submissions)

## Project Structure
- `src/app/(auth)/` — Login, signup, invite pages
- `src/app/(app)/` — Authenticated app routes (dashboard, flows, settings, admin)
- `src/app/api/` — API routes (webhooks, health, LRC webhook)
- `src/lib/` — Shared logic (auth, billing, flows, credentials, sectors, templates)
- `src/components/` — Reusable UI components
- `workers/` — BullMQ worker process (separate from Next.js)
- `workers/portals/` — Playwright portal workflow classes
- `supabase/migrations/` — SQL migration files
- `scripts/` — Seed script, utilities
- `emails/` — React Email templates

## Dev Commands
- `npm run dev` — Next.js dev server (port 3000)
- `npm run worker` — BullMQ worker process (port 3001 health check)
- `npm run seed` — Seed database with test data
- `npm run build` — Production build
- `npm run lint` — ESLint

## Key Conventions
- All database tables use tenant_id with RLS policies
- Credentials are AES-256-GCM encrypted at rest
- Sensitive data is masked in logs using lib/logs/maskSensitive.ts
- AI is advisory only — never decides what to submit to portals
- Browser contexts are isolated per job (no shared state)
- Flows are versioned — publishing creates immutable snapshots



# Flowerk FlowMap Knowledge Graph Architecture

## Purpose
Flowerk should store behavioral patterns, workflow relationships, permissions, and recurring operational context inside the FlowMap knowledge graph.

This gives Flowerk a single intelligence layer for:
- memory
- pattern recognition
- proactive recommendations
- permission-aware action
- explainable workflow decisions
- MCP-connected task execution

The knowledge graph should not be treated as a simple event log. It should be the system of context that helps Flowerk understand how people, workflows, tools, and business processes relate to one another over time.

***

## Product Principle

Flowerk should act like an agentic workflow assistant that:
- observes how a team works
- remembers repeated behaviors
- detects recurring patterns
- recommends next actions
- requests permission before acting when needed
- acts through workflows or MCP-connected tools when approved
- explains why it made a recommendation or took an action

All learned patterns should be stored in the FlowMap knowledge graph.

Only confidence-qualified and permissioned patterns should be eligible for proactive action.

***

## Why the Knowledge Graph Matters

Traditional memory systems are too flat for Flowerk.

Flowerk does not just need to remember isolated facts. It needs to understand relationships such as:
- which user approved which task
- which workflow usually follows another workflow
- which team handles which type of request
- which tool is trusted for which action
- which exceptions repeat in a given workspace
- which timing patterns lead to successful outcomes

A knowledge graph is the right model because Flowerk is already centered around a FlowMap. The graph should become the underlying intelligence model behind that FlowMap.

***

## Core Graph Layers

### 1. Entity Layer
Stores the primary nodes in the system.

Examples:
- user
- workspace
- team
- department
- industry
- workflow
- workflow step
- task
- reminder
- invoice
- document
- contact
- event
- approval
- integration
- tool
- MCP server
- permission scope
- pattern

### 2. Relationship Layer
Stores how entities are connected.

Examples:
- belongs_to
- assigned_to
- triggered_by
- depends_on
- approved_by
- routed_to
- connected_to
- uses_tool
- escalated_to
- follows
- related_to
- generated_from
- scheduled_for
- resolved_by
- repeated_in

### 3. Pattern Layer
Stores learned behavioral and operational patterns.

Examples:
- frequently_approved_by
- usually_runs_before
- often_escalates_to
- commonly_assigned_to
- tends_to_retry_after
- usually_sent_on
- most_successful_when
- likely_next_step
- commonly_used_tool

### 4. Governance Layer
Stores confidence, permissions, risk level, and policy constraints.

Examples:
- confidence score
- permission mode
- approval requirement
- risk level
- tenant scope
- expiry window
- source history
- last validated date

***

## Node Types

### Human and Organization Nodes
- User
- Team
- Department
- Workspace
- Organization
- Role
- Industry

### Workflow and Process Nodes
- Workflow
- Workflow Template
- Workflow Run
- Workflow Step
- Task
- Review Item
- Reminder
- Alert
- Follow-up

### Business Object Nodes
- Invoice
- Collection Request
- Document
- Form Submission
- Contact
- Client
- Request
- Approval Record

### Tooling Nodes
- Integration
- Tool
- MCP Server
- API Endpoint
- Webhook Source

### Intelligence Nodes
- Pattern
- Recommendation
- Memory Item
- Permission Scope
- Risk Policy
- Explanation

***

## Edge Types

### Structural Edges
- `member_of`
- `belongs_to_workspace`
- `part_of_department`
- `uses_template`
- `connected_to_tool`

### Process Edges
- `triggered`
- `generated`
- `scheduled`
- `executed`
- `failed`
- `retried`
- `completed`
- `escalated`
- `approved`

### Behavioral Edges
- `frequently_approves`
- `commonly_uses`
- `typically_routes_to`
- `often_follows`
- `repeatedly_defers`
- `usually_runs_at`
- `tends_to_ignore`

### Permission Edges
- `allowed_for_workflow`
- `allowed_for_tool`
- `requires_confirmation`
- `restricted_by_policy`
- `revoked_by`

### Explanation Edges
- `inferred_from`
- `supported_by_events`
- `validated_by_user`
- `invalidated_by_user`

***

## Pattern Object Model

A learned pattern should not be just a tag on a node. It should be a first-class graph object.

Example structure:

```ts
interface FlowPattern {
  id: string
  workspaceId: string
  type: string
  title: string
  description: string
  confidence: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  permissionMode: 'ask_every_time' | 'allow_for_workflow' | 'allow_for_tool' | 'auto_if_trusted'
  status: 'observed' | 'inferred' | 'validated' | 'trusted' | 'revoked' | 'expired'
  sourceEventIds: string[]
  relatedNodeIds: string[]
  lastObservedAt: string
  lastValidatedAt?: string
  expiresAt?: string
}
```

***

## Pattern Lifecycle

Every learned pattern should move through clear stages.

### 1. Observed
A raw behavior has happened one or more times.

Example:
The user manually approves the same invoice reminder flow three times.

### 2. Inferred
Flowerk detects that the repeated behavior may represent a pattern.

Example:
Flowerk infers that this user usually approves this flow for this workspace under similar conditions.

### 3. Validated
The user confirms the pattern is meaningful.

Example:
“Yes, this is something I usually want handled this way.”

### 4. Trusted
The system is allowed to recommend or act within a defined permission scope.

Example:
“Allow this workflow to do this automatically in this workspace.”

### 5. Revoked or Expired
The pattern is no longer trusted or relevant.

Example:
The user changes policy, revokes consent, or the pattern is no longer observed.

***

## Permission Model

The graph must store permission context with patterns.

Recommended permission modes:
- `ask_every_time`
- `allow_for_this_workflow`
- `allow_for_this_tool_in_this_workspace`
- `allow_when_conditions_match`
- `never_auto_execute_high_risk`

Permissions should always be scoped by:
- workspace
- user or team role
- workflow
- tool or MCP server
- action type
- risk level

***

## Confidence Model

Patterns should include a confidence score based on repeated evidence, recency, consistency, and outcome quality.

Suggested inputs:
- frequency of repeated action
- recency of behavior
- consistency across similar conditions
- success rate of the outcome
- whether the user explicitly validated the pattern
- whether the pattern has been contradicted recently

Suggested confidence buckets:
- `0.00–0.39` = weak signal
- `0.40–0.69` = useful suggestion only
- `0.70–0.84` = recommend with confidence
- `0.85–1.00` = eligible for trusted automation if permission exists

***

## Proactive Action Rules

Flowerk should not act just because a pattern exists.

A proactive action should only be allowed if:
1. the pattern is stored in the FlowMap knowledge graph
2. the confidence score is above the required threshold
3. the permission scope allows the action
4. the action is within the allowed risk level
5. the action can be explained in plain language
6. the action can be logged and reversed where appropriate

***

## Explainability Requirement

Every recommendation or action should be traceable back to the graph.

Flowerk should be able to say:
- what pattern it recognized
- which past events support the pattern
- why it believes the action is appropriate now
- what permission scope allows the action
- how the user can change that behavior in the future

Example explanation:
“Flowerk suggested routing this request to Operations because similar requests in this workspace were assigned there 12 times in the last 30 days, and that routing pattern was previously approved for this workflow.”

***

## MCP Integration Model

The graph should not only store workflows. It should also store tool capability context for MCP-connected systems.

Examples:
- which MCP server can perform which action
- which user approved that tool for which workflow
- which tasks are safe to prepare vs safe to execute
- which tools require explicit confirmation before external changes
- which tools are currently healthy or unavailable

Recommended graph relationship examples:
- `workflow -> uses_mcp_server -> MCP Server`
- `user -> approved_tool_scope -> MCP Server`
- `pattern -> recommends_action_via -> Tool`
- `permission_scope -> allows_action_on -> Tool`

***

## Flowerk UX Implications

Because the graph stores the memory and pattern layer, the UX should expose this intelligence in understandable ways.

Recommended surfaces:
- proactive suggestions in the dashboard
- workflow setup recommendations
- permission request prompts
- why-this-was-suggested explanations
- memory and pattern settings
- activity timeline entries for agent actions
- pattern confidence indicators for admins

The graph should support UX, not hide behind it.

***

## Security and Governance Requirements

Because the graph stores learned behavior and permission context, it must be treated as sensitive infrastructure.

Requirements:
- tenant isolation for all graph queries
- encryption for sensitive graph-linked values
- access control for memory, permission, and action nodes
- audit logging for pattern creation, validation, revocation, and execution
- ability to delete or invalidate patterns
- protections against graph poisoning from malicious or noisy events

***

## Data Separation Rule

Do not mix these concepts into one undifferentiated event store.

Keep separate but linked:
- raw events
- normalized entities
- inferred patterns
- user-validated patterns
- permission scopes
- executed actions
- explanation records

This separation makes the system safer, more explainable, and easier to govern.

***

## Suggested Query Patterns

Examples of graph-driven queries Flowerk should support:
- What workflow action does this user most commonly approve for this request type?
- Which team usually receives this category of intake item?
- Which tool is trusted for this action in this workspace?
- What action sequence most often leads to successful invoice collection?
- Which patterns are strong enough to recommend but not execute?
- Which trusted patterns were recently contradicted and should be downgraded?

***

## Implementation Principle

The FlowMap knowledge graph should be the source of truth for:
- learned behavior
- pattern inference
- proactive recommendations
- permission-aware action routing
- explainable agentic decisions

It should not be treated as a visualization feature only. It should be part of Flowerk’s core operating architecture.

***

## Final Standard

Flowerk should store behavioral patterns, workflow relationships, permissions, and recurring operational context inside the FlowMap knowledge graph so the system can make explainable, permission-aware recommendations and take proactive action through workflows or MCP-connected tools.

That means Flowerk is not just showing flows. It is learning from them, reasoning across them, and acting through them in a controlled and trustworthy way.