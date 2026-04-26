# Claude Code Prompt — Flowerk Guided Workflow Builder

## Purpose

Redesign Flowerk's automation builder so it does not feel like n8n, Zapier, or Make.com.

The new builder should be based on a conversation-style, sentence-driven workflow concept that is dramatically easier for non-technical users to understand and use.

The goal is to make workflow creation feel like completing a clear business instruction, not building a technical node graph.

---

## Product Direction

Flowerk should help users describe what they want to happen in plain language, and the system should build the workflow structure underneath.

This builder should make a user feel like they are telling the system what to do, not programming logic.

Examples:

- When I send an invoice, notify the contact by email, Slack, Teams, or SMS when the payment is made. Add the amount paid into QuickBooks.
- Please check my emails for any client or all-client messages, prepare a draft email response, and send the draft to a staff member. If no staff member is mentioned, forward it to the supervisor or manager.
- When Workflow A has completed, run this workflow on schedule.
- When this workflow has completed successfully, then run Workflow B on schedule.

---

## Claude Code Prompt

```text
Redesign the Flowerk automation builder so it does not feel like n8n, Zapier, or Make.com.

The new builder should be based on a conversation-style, sentence-driven workflow concept that is dramatically easier for non-technical users to understand and use.

The goal is to make workflow creation feel like a structured business instruction, not a technical node graph.

Core principle:
Flowerk should help users describe what they want to happen in plain language, and the system should build the workflow structure underneath.

The builder should support workflow creation patterns like:

1. When I send an [invoice], notify [contact] by [email / Slack / Teams / SMS] when the payment is made. Add the amount paid into [QuickBooks].

2. Please check my emails for any [client or all clients] messages, prepare a [draft email] response, and send the draft to [staff member]. If no [staff member] is mentioned, forward it to [supervisor / manager].

3. When {Workflow name} has completed, run this workflow [on schedule].

4. When this workflow has completed successfully, then run {Workflow name} [on schedule].

Build a new automation builder experience with these requirements:

## 1. Builder model
- Replace the node-first experience with a sentence-based builder.
- The primary workflow authoring experience should feel like a structured business instruction.
- Use slot-based sentence blocks with editable placeholders.
- Example structure:
  - When [trigger]
  - For [scope/entity]
  - Do [action]
  - Notify [person/channel]
  - Then [next action]
  - If completed [run next workflow]
  - If failed [run fallback workflow]

## 2. User experience
- The builder must be understandable by non-technical users with little or no training.
- The interface should reduce cognitive load and remove the feeling of building a system diagram.
- The workflow should read like a sentence or a checklist of instructions.
- Use descriptive labels, not short technical terms.
- Make the experience feel guided, calm, and obvious.

## 3. Workflow chaining
- Add first-class support for workflow-to-workflow relationships.
- Users should be able to:
  - run another workflow when the current workflow completes,
  - run another workflow when the current workflow completes successfully,
  - run another workflow when the current workflow fails,
  - schedule a follow-up workflow after completion,
  - and trigger this workflow from another workflow.
- Make this readable and easy to configure from the sentence builder.

## 4. Builder architecture
- Design the UI so the sentence builder is the primary layer.
- The underlying workflow structure can still use nodes and actions internally, but users should not need to think that way first.
- Support a progressive disclosure model:
  - basic sentence mode for most users,
  - advanced logic mode for power users,
  - optional debug or graph mode for deeper inspection.

## 5. Suggested workflow block system
Create reusable structured blocks for:
- trigger
- scope
- condition
- action
- notification
- approval
- delay or schedule
- next workflow
- fallback workflow
- completion behavior

These blocks should assemble into natural language sequences.

## 6. Visual behavior
- The UI should feel more like guided workflow writing than a technical canvas.
- Avoid the visual language of generic node automation tools.
- Use clean readable rows, sentence cards, or stacked instruction blocks.
- Let users edit placeholders inline with dropdowns, selectors, chips, and slot inputs.
- Make the system show a plain-English summary of the full workflow at all times.

## 7. Learning and clarity
- Add example starter workflows written in descriptive business language.
- Help users understand what each workflow will do before they publish it.
- Show a preview such as:
  - what triggers the workflow,
  - what action happens,
  - who gets notified,
  - what system gets updated,
  - what workflow runs next,
  - and what happens on success or failure.

## 8. Publishing and confidence
- Before activating a workflow, show a review state:
  - Here's what this workflow will do
  - Here's what happens next
  - Here's who gets notified
  - Here's which system gets updated
- The builder should make users feel confident and in control.

## 9. Deliverables
Implement:
- the sentence-based builder concept
- reusable UI blocks for structured workflow sentences
- workflow chaining support
- plain-English workflow preview
- optional advanced or debug mode
- descriptive starter examples
- a cleaner UI flow that feels easier than n8n, Zapier, or Make.com

## 10. Product outcome
The final result should make Flowerk feel like the easiest workflow automation builder for non-technical users.

A user should feel:
- I can understand this immediately.
- I know what this automation will do.
- I do not need help to build this.
- This feels like telling the system what I want, not programming logic.
```

---

## Recommended Naming

Good options for the feature:

- Guided Workflow Builder
- Conversation Builder
- Instruction Builder
- Plain-English Automation Builder

Recommended primary name: **Guided Workflow Builder**

---

## Implementation Note

Keep the underlying execution engine powerful, but make the sentence builder the main authoring surface. The graph or node view can still exist as an optional advanced/debug layer for power users.
