# Flowerk Workflow Builder

## Overview

The Flowerk Workflow Builder is a simple sentence-based automation editor made for non-technical users. Instead of building with boxes, lines, or code, users build a workflow by filling in short plain-English sentences that read from top to bottom.

Each step appears as a sentence card with a coloured role label on the left, such as **WHEN**, **READ**, **IF**, **SEND**, or **NOTIFY**. The underlined parts inside the sentence are clickable, so users can choose an app, type a name, pick a time, or select what should happen next without needing automation experience.

The goal is to help someone go from "I want this to happen automatically" to a working flow without needing to understand technical automation language. That fits Flowerk's broader product direction as a more approachable alternative to traditional automation tools.

---

## Starting a Workflow

Users can start from scratch or begin with a ready-made template from the **Templates** screen. Templates give beginners a faster starting point, while the builder lets them change the wording, recipients, timing, connected apps, and conditions before turning the workflow on.

To create a workflow:
1. Open **Flows** and click **New Flow**, or open an existing workflow to edit it.
2. If starting from a template, click **Preview & customize** to open it in the builder.
3. The builder opens with the question: **"How should this start?"**
4. Choose what starts the workflow.
5. Add the next steps one by one.
6. Click **Test** to run a safe practice version.
7. Click **Save and run** when everything looks right.

---

## Empty State

When the builder is empty, users should see four large starter choices. These should feel friendly and action-based, not technical.

### Suggested trigger cards
- **When an email comes in** — use this when the workflow should start from a new email.
- **On a schedule** — use this when the workflow should run every day, every week, or every month.
- **When I start it myself** — use this when a person decides when the workflow should run.
- **When another app sends a signal** — use this when a form, website, payment tool, or other app should start the workflow.

**Helper text under the empty state:**
Choose what starts this workflow. You can change it later.

---

## Adding the next step

After the first step is added, the bottom of the workflow should show a clear add-step area with beginner-friendly wording. The current **"+ Then do this next"** pattern is strong, but the menu labels should feel more like guided choices than system categories.

### Suggested add-step button
**+ Then do this next**

### Suggested add-step menu groups

| Group | Beginner-friendly meaning | Steps |
|---|---|---|
| **How it starts** | Pick what kicks the workflow off. | Manual start, Scheduled run, Email received, Incoming request |
| **Get information** | Pull in what this workflow needs before it can continue. | Read email, Collect a file, Look up data |
| **Check something** | Ask a yes-or-no question before the next step. | Add a condition |
| **Do something** | Send, create, update, notify, post, or hand off. | Send an email, Draft an email, Send data to an app, Post to social media, Automate a website, Create a PDF, Send a notification, Create an invoice, Trigger another workflow |

**Helper text in menu:**
Pick the next thing this workflow should do.

---

## Editing a step

Every sentence has underlined parts that users can click to fill in. This keeps editing simple because people only need to focus on one missing piece at a time instead of filling out a large technical form.

When a user clicks an underlined part, a small editor opens with:
- A clear label.
- A short explanation in plain language.
- The right input style for that field, such as text, a dropdown, a time picker, or a connected app picker.

### Better plain-language field help
Instead of system-style instructions, each field should explain itself simply:
- **Choose an app** — pick where this information comes from or where it should go.
- **Choose a time** — decide when this should happen.
- **Type a name or value** — enter the word, amount, email, or label to use.
- **Pick from suggestions** — use one of the quick choices or type your own.

### Required fields
If something important is missing, show a clear warning without sounding technical.

**Suggested message:**
This step needs a little more information before it can run.

Instead of saying the step will be skipped, a softer version for beginners would be:
**Finish the required parts before you turn this workflow on.**

---

## Step types

Flowerk uses four simple step groups: **Triggers**, **Inputs**, **Rules**, and **Actions**. These should stay visible in documentation and internal logic, but in the UI they should be explained in plain language so first-time users understand them quickly.

### 1. Triggers
Triggers decide how the workflow begins. Every workflow starts with one trigger.

#### Manual start
**Sentence:** *Someone starts this by hand*

**Use when:** A person should decide when the workflow runs, such as starting a client onboarding flow or sending a one-time update.

#### Scheduled run
**Sentence:** *This runs [frequency] at [time] ([timezone])*

**Use when:** The workflow should happen on a schedule, such as every weekday, every Monday, or the first day of each month.

**Friendlier field labels:**
- **How often should this run?**
- **What time should it run?**
- **Which timezone should it follow?**

#### Email received
**Sentence:** *A new email arrives via [account] in the [inbox] inbox with [filter] in the subject*

**Use when:** A new email should start the workflow, such as a support message, invoice email, or intake request.

**Friendlier field labels:**
- **Which email account should Flowerk watch?**
- **Which inbox should it check?**
- **Should the subject contain a word or phrase?**

#### Incoming request
**Sentence:** *A request arrives from [source] to kick this off*

**Use when:** Another app, form, website, or payment tool should start the workflow.

**Friendlier field label:**
- **Where should this request come from?**

**Helper text:**
This is just a label to help you remember what is starting the workflow.

---

### 2. Inputs
Input steps gather information the workflow needs before it can continue.

#### Read email
**Sentence:** *Read the email via [account] and pull out [fields] — save it as [outputKey]*

**Use when:** The email contains details you want to use later, such as a sender name, invoice amount, or due date.

**Friendlier field labels:**
- **Which email account should be read?**
- **What details should Flowerk pull out?**
- **What should this saved information be called?**

#### Collect a file
**Sentence:** *Ask for a file upload — accepted formats: [fileTypes]*

**Use when:** Someone needs to upload a document, image, signed form, or other file before the workflow moves on.

**Friendlier field label:**
- **What kind of files should be allowed?**

#### Look up data
**Sentence:** *Look up [what to look up] from [app]*

**Use when:** Flowerk needs to find something in another app before it can keep going, such as a contact, invoice, order, or spreadsheet row.

**Friendlier field labels:**
- **What should Flowerk look for?**
- **Which app should it look in?**

---

### 3. Rules
Rules help Flowerk decide whether to continue, stop, alert someone, or take a different path.

#### Condition
**Sentence:** *Only continue if [field] is [condition] [value]*

**Use when:** The next step should only happen if something is true, such as a large amount, a missing document, or a certain status.

**Friendlier field labels:**
- **What should Flowerk check?**
- **How should it compare it?**
- **What should it compare it to?**

### YES path
When the answer is yes, the user can add one or more follow-up actions.

**Suggested section label:**
**If yes, do this next**

### NO path
When the answer is no, the user picks one simple outcome.

**Suggested section label:**
**If not, do this instead**

### Suggested no-path options in plain language
| Option | Plain-language meaning |
|---|---|
| **Stop here** | End the workflow quietly. |
| **Notify me** | Send a message to the workspace owner. |
| **Notify my team** | Send a message to the team. |
| **Start another workflow** | Hand this off to a different workflow. |
| **Save a follow-up draft** | Create an email draft for someone to review. |

---

### 4. Actions
Actions are the steps that do something. They send, create, update, post, notify, or hand work off.

#### Send an email
**Sentence:** *Send an email via [account] to [recipient] — subject: [subject]*

**Use when:** Flowerk should send a message automatically, such as a welcome note, reminder, approval request, or update.

#### Save a draft email
**Sentence:** *Save a draft email via [account] to [recipient] — subject: [subject]*

**Use when:** Someone should review the message before it is sent.

#### Send data to an app
**Sentence:** *[action] a [record type] in [app]*

**Use when:** Flowerk should add, update, or remove something in another app.

**Friendlier UI label:**
**Update another app**

#### Create a PDF
**Sentence:** *Generate a PDF using the [template] template, saved to [storage] as [filename]*

**Use when:** The workflow should create a finished document such as an invoice, report, quote, or agreement.

#### Send a notification
**Sentence:** *Send a notification via [app] to [channel]*

**Use when:** The workflow should alert a person or team right away.

#### Create an invoice
**Sentence:** *Create and send an invoice to [client email] for [description]*

**Use when:** Flowerk should create a bill and send it to a client.

#### Post to social media
**Sentence:** *Post [content] to [platform]*

**Use when:** The workflow should publish a social post on schedule or after another step.

#### Automate a website
**Sentence:** *Automatically complete the [task] task*

**Use when:** Flowerk needs to complete a task on a website that does not have a normal direct connection.

**Helper text:**
Flowerk can open the website, sign in, and complete the saved task for you.

#### Start another workflow
**Sentence:** *When done, start the [workflow name] workflow and pass along [data]*

**Use when:** One workflow should hand work over to another so each flow stays focused and easy to manage.

---

## Template-to-builder experience

To match the updated template library, the builder should make templates feel like editable starting points instead of separate technical documents. The handoff from template to builder should be obvious and reassuring for beginners.

### Suggested template entry flow
1. User opens **Templates**.
2. User clicks **Preview & customize**.
3. A preview panel shows:
   - What this workflow does.
   - Who it is for.
   - How it works.
   - What the user will likely want to change.
4. The user clicks **Use this template**.
5. The builder opens with the starter steps already filled in.

### Suggested helper text in builder after template load
- **This template is ready to customize.**
- **Change the names, messages, timing, or apps to fit your business.**
- **Test it before turning it on.**

---

## Summary panel

The right-hand panel should stay simple and confidence-building. It already shows the workflow name, status, step summary, trigger type, time saved, and save button. The wording should make it feel like a checklist the user can trust, not a technical log.

### Suggested labels
- **Workflow name**
- **Status** — Draft or Live
- **What this workflow will do**
- **How it starts**
- **Estimated time saved**

---

## Test experience

Testing is one of the most important confidence moments for a first-time user. The current test run concept is strong because it shows each step running in order and confirms that nothing is actually sent during a test.

### Suggested test copy
- **Run a safe test** instead of just **Test** for first-time users.
- **This test will not send real emails or make real changes.**
- **Here is what happened in your test run.**
- **You can run the test again after making changes.**

If required details are missing, use:
**A few steps still need information before this workflow is ready.**

---

## Publish flow

The publish screen should reassure users before they turn a workflow on. The current checklist is useful and should stay, but the language can be simplified further.

### Suggested publish sections
1. **What will happen**
2. **Who this will affect**
3. **When it will run**
4. **Before you turn it on**
   - I tested this.
   - The recipients are correct.
   - I am ready to turn it on.

**Suggested primary button label:**
- **Turn on workflow** for a first publish.
- **Update workflow** for later edits.

---

## Variables

Text fields can use saved values from earlier steps, such as a client email, invoice number, or current date. The builder already supports variables such as `{{client_email}}`, `{{invoice_number}}`, and `{{date}}`, and it also creates custom saved values when users name the result of a read or lookup step.

For beginners, avoid leading with the word "variable" in the UI. A friendlier label would be:
**Use saved details from an earlier step**

### Suggested helper text
Add details from earlier in the workflow, like a name, email, amount, or date.

---

## Step labels reference

| Role label | Better user-facing name | Purpose |
|---|---|---|
| WHEN | Start | What begins the workflow. |
| READ | Read | Pull details from an email. |
| COLLECT | Collect | Ask someone to upload a file. |
| FETCH | Look up | Find details in another app. |
| IF | Check | Decide what happens next. |
| SEND | Send | Send an email. |
| DRAFT | Draft | Save an email for review. |
| PUSH | Update | Add or change something in another app. |
| CREATE | Create | Make a PDF or other output. |
| NOTIFY | Notify | Alert a person or team. |
| INVOICE | Invoice | Create and send an invoice. |
| PUBLISH | Publish | Post to social media. |
| AUTOMATE | Automate | Complete a saved website task. |
| CHAIN | Hand off | Start another workflow. |

---

## Recommended product copy updates

To match the updated templates and support non-technical users, these are the highest-value copy changes inside the builder.

- Change **Webhook Trigger** in user-facing copy to **Incoming request** or **Another app sends a signal**.
- Change **Fetch Data** in user-facing copy to **Look up data**.
- Change **Send Data to an App** in user-facing copy to **Update another app**.
- Change **Test** to **Run a safe test** in onboarding states.
- Change system-style warnings into softer guidance for first-time users.
- Add template handoff guidance so users understand they are customizing a starter workflow, not building from nothing.
