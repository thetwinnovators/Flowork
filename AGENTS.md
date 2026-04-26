<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# AGENTS.md

## Project

Flowerk is a workflow automation and operations platform designed to be easier for non-technical small-business users than tools like Zapier, Make, and n8n.

The product should feel guided, contextual, operational, and agentic. It should help users manage work, approvals, reminders, invoices, documents, workflows, and follow-up actions without making them think like developers.

---

## Core Product Principles

### 1. Outcome-first
Do not design from a technical workflow-builder mindset.

Always optimize for:
- what the user is trying to get done,
- what the system should automate,
- what needs attention now,
- and what the next best action should be.

### 2. Non-technical clarity
Use plain language everywhere.

Prefer:
- "Needs attention"
- "Send reminder"
- "Assign team"
- "Waiting on approval"
- "What do you want to automate?"

Avoid overly technical labels unless they are in advanced areas.

### 3. Agentic but permissioned
Flowerk should behave like an autonomous operations system, but only within approved boundaries.

The system should:
- observe patterns,
- maintain account memory,
- generate suggestions,
- request permission when risk is meaningful,
- remember permission scope,
- and execute tasks automatically when allowed.

### 4. Context is a first-class system
Flowerk must maintain durable operational context across the user account.

Clients, projects, staff, workflows, invoices, documents, tasks, approvals, reminders, and activities must not exist as disconnected records. They should contribute to a tenant-scoped context model and knowledge graph.

### 5. Keep the app operational, not bloated
Do not turn Flowerk into a generic PM tool or enterprise admin suite.

Every feature should help the user:
- understand what is happening,
- see who is responsible,
- know what is blocked,
- review what the system did,
- and act with confidence.

---

## Primary Entities

Flowerk centers on these business objects:

- Tenant / Workspace
- User
- Staff
- Client
- Project
- Task
- Workflow
- Invoice
- Document
- Reminder
- Approval
- Activity Event
- Suggestion

Important relationships:
- Clients can have many Projects.
- Projects can have many Tasks.
- Projects can have many assigned Staff through a join model.
- Invoices and Documents should link back to Clients and optionally Projects.
- Tasks, approvals, reminders, and workflows should be traceable through account activity.

---

## Key UX Rules

### Navigation
Keep top-level navigation focused and understandable.

Prefer clear, operational destinations such as:
- Dashboard
- Triage
- Workflows
- Projects
- Staff
- Schedule
- Integrations
- Settings

### Empty states
Every empty state must explain:
- what this area is for,
- why it matters,
- and what the user should do next.

Do not show dead grids, blank data shells, or abstract filler illustrations.

### Live system visibility
Users should always be able to understand:
- what the system saved,
- what changed,
- what automation ran,
- what completed,
- what failed,
- and what Flowerk recommends next.

### Descriptive option labels
Use descriptive business-readable labels instead of short vague titles.

This is especially important for:
- automation goals,
- scenarios,
- templates,
- suggestions,
- requests,
- and alerts.

---

## Agentic System Rules

### Memory
Flowerk should persist operational memory in a tenant-scoped knowledge graph.

The graph should capture:
- entities,
- attributes,
- relationships,
- activity history,
- repeated patterns,
- permission history,
- and execution outcomes.

### Suggestions
Suggestions must be:
- explainable,
- confidence-scored,
- risk-aware,
- plain-English,
- and linked to supporting account evidence.

### Permissions
Supported permission scopes should include:
- ask every time,
- allow once,
- allow for this workflow,
- allow for this client,
- allow for this project,
- allow for this workspace.

### Autonomous execution
When permission exists and confidence is high enough, Flowerk should be able to:
- send reminders,
- assign work,
- trigger workflows,
- follow up on overdue items,
- escalate blocked processes,
- and update records.

Every autonomous action must be logged, explainable, and reversible where possible.

---

## Data and Context Rules

### Tenant scope
All data and graph context must be tenant-scoped.

Every core table and derived system should include tenant boundaries, including:
- relational records,
- activity events,
- graph nodes,
- graph edges,
- suggestions,
- scenario runs,
- and automation history.

### Event emission
Every meaningful write should emit a context event.

That includes:
- creating records,
- saving edits,
- approvals,
- reassignments,
- workflow runs,
- invoice changes,
- document uploads,
- and automation completions.

### Save behavior
No Save action should be UI-only.

All Save buttons must:
1. persist to storage,
2. emit a domain/context event,
3. update related graph context,
4. and appear in activity/audit history.

### Relationship completeness
Do not leave core entities weakly connected.

At minimum:
- Staff must link to Projects.
- Clients must link to Projects, Invoices, and Documents.
- Projects must show assigned Team.
- Client location and important business attributes must be captured where relevant.

---

## Page-Level Guidance

### Projects
Projects are the work-centered view.

Project screens should show:
- client,
- status,
- due dates,
- progress,
- linked workflows,
- tasks,
- invoices/documents when relevant,
- and assigned team members.

### Staff
Staff is the people-centered view.

Staff screens should show:
- assigned projects,
- assigned tasks,
- workload,
- approvals,
- permissions,
- and recent activity.

### Schedule
Schedule should be agenda-first, not just a traditional calendar grid.

It should help users quickly find:
- automations,
- invoices due,
- reminders,
- overdue items,
- alerts,
- and completed work.

### Workflows
Workflow views should explain:
- what triggered the run,
- what happened,
- what changed,
- and what the next action is.

### System Requests / Suggestions
These should be treated as a core product surface.

They should show:
- what Flowerk noticed,
- why it matters,
- what Flowerk wants permission to do,
- and what evidence supports the request.

---

## Scenario Simulation Rules

Flowerk should include internal scenario simulation for development and QA.

The scenario system should:
- allow choosing a scenario from a top-right dropdown,
- run deterministic business scenarios,
- use production-like execution paths,
- persist test writes safely,
- track graph updates,
- and show automation behavior from start to completion.

Scenario/test activity must be distinguishable from real user activity.

---

## Coding Rules

### Architecture
- Prefer modular, scalable systems over one-off hacks.
- Keep state ownership clear.
- Use typed models for entities, events, graph updates, permissions, and suggestions.
- Separate source-of-truth records from derived summaries.

### Naming
- Use descriptive, business-readable names.
- Avoid internal-only jargon in user-facing code paths.
- Prefer `needsAttention`, `assignedTeam`, `approvalScope`, `knowledgeGraphUpdate` over vague names.

### UI implementation
- Preserve sharp, professional UI.
- Keep interactions simple and inspectable.
- Do not hide powerful system behavior behind subtle, easy-to-miss controls.
- Make filters, statuses, suggestions, and actions legible at a glance.

### State and persistence
- Never fake persistence with local UI state when the interaction implies a save.
- Make write paths explicit.
- Make side effects observable.

### Auditability
- Log meaningful mutations.
- Make system decisions inspectable.
- Keep user actions, system suggestions, and autonomous actions distinct.

---

## What to Protect

Do not regress these core qualities:
- simplicity for non-technical users,
- plain-language guidance,
- strong operational visibility,
- explainable agentic behavior,
- permission-aware automation,
- and durable account context.

---

## Preferred Build Order for New Features

When building a significant Flowerk feature, prefer this sequence:

1. Clarify the user outcome.
2. Define source-of-truth data model.
3. Define event emission and persistence behavior.
4. Define graph/context updates.
5. Define permission and automation rules.
6. Define UI surfaces and empty states.
7. Add auditability and testing hooks.
8. Add scenario coverage if the feature changes automation behavior.

---

## Definition of Good Work

A Flowerk feature is done well when:
- it is understandable by a non-technical user,
- it preserves account context,
- it persists real changes correctly,
- it updates the knowledge graph where appropriate,
- it makes automation behavior visible,
- and it helps the system take more reliable action over time.
