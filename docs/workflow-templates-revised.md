# Flowerk Workflow Templates

All 47 ready-made workflow templates available in Flowerk, organized by business sector. Each template gives users a simple starting point they can open from the **Templates** screen, adjust in the Sentence Builder, test safely, and turn on when ready. [file:1][file:2]

These templates are written for non-technical users. The language below stays close to how Flowerk works in the builder: choose what starts the workflow, gather any needed information, check a condition if needed, and decide what should happen next. [file:1][cite:3][cite:4][cite:5]

---

## Quick Reference

| # | Template | Sector | Difficulty | Setup Time | Time Saved |
|---|---|---|---|---|---|
| 1 | Invoice Approval | Finance | Beginner | ~5 min | ~1 hr/invoice |
| 2 | Expense Report Review | Finance | Beginner | ~5 min | ~1 hr/week |
| 3 | Payment Reminder Sequence | Finance | Intermediate | ~10 min | ~3 hrs/week |
| 4 | Tax Document Collection | Finance | Intermediate | ~10 min | ~4 hrs/season |
| 5 | New Client Onboarding | Operations | Beginner | ~5 min | ~2 hrs/client |
| 6 | Employee Onboarding | Operations | Intermediate | ~15 min | ~4 hrs/hire |
| 7 | Vendor Qualification | Operations | Intermediate | ~10 min | ~3 hrs/vendor |
| 8 | Weekly Status Report | Operations | Beginner | ~5 min | ~2 hrs/week |
| 9 | Document Review & Signature | Legal | Beginner | ~5 min | ~1 hr/doc |
| 10 | Contract Renewal Tracker | Legal | Intermediate | ~10 min | ~3 hrs/month |
| 11 | NDA Collection | Legal | Beginner | ~5 min | ~30 min/NDA |
| 12 | Project Kickoff | Professional Services | Beginner | ~5 min | ~1 hr/project |
| 13 | Timesheet Approval | Professional Services | Intermediate | ~8 min | ~2 hrs/week |
| 14 | Client Deliverable Handoff | Professional Services | Intermediate | ~10 min | ~1 hr/deliverable |
| 15 | Lease Renewal | Real Estate | Intermediate | ~10 min | ~3 hrs/month |
| 16 | Maintenance Request | Real Estate | Beginner | ~5 min | ~2 hrs/week |
| 17 | Tenant Move-In Checklist | Real Estate | Beginner | ~5 min | ~1 hr/move-in |
| 18 | Property Inspection Report | Real Estate | Intermediate | ~10 min | ~2 hrs/inspection |
| 19 | Permit Filing Automation | Construction | Advanced | ~15 min | ~5 hrs/week |
| 20 | Safety Compliance Checklist | Construction | Intermediate | ~10 min | ~2 hrs/week |
| 21 | Subcontractor Onboarding | Construction | Intermediate | ~10 min | ~3 hrs/sub |
| 22 | Supplier Onboarding | Retail | Intermediate | ~10 min | ~3 hrs/supplier |
| 23 | Returns Processing | Retail | Beginner | ~5 min | ~3 hrs/week |
| 24 | Policy Renewal Reminder | Insurance | Intermediate | ~10 min | ~4 hrs/month |
| 25 | Claims Intake | Insurance | Beginner | ~5 min | ~2 hrs/claim |
| 26 | Bookkeeping Sync | Finance | Intermediate | ~10 min | ~3 hrs/week |
| 27 | Payroll & Tax Reminder | Finance | Beginner | ~5 min | Avoids penalties |
| 28 | Weekly Financial Dashboard | Finance | Intermediate | ~10 min | ~1 hr/week |
| 29 | Low Cash Flow Alert | Finance | Beginner | ~5 min | Avoids overdrafts |
| 30 | Lead Capture from Form | Sales & CRM | Beginner | ~5 min | ~2 hrs/week |
| 31 | Lead Qualification & Routing | Sales & CRM | Intermediate | ~10 min | ~5 hrs/week |
| 32 | Daily Sales Pipeline Digest | Sales & CRM | Beginner | ~5 min | ~3 hrs/week |
| 33 | Quote & Proposal Generator | Sales & CRM | Intermediate | ~10 min | ~4 hrs/week |
| 34 | Post-Purchase Review Request | Sales & CRM | Beginner | ~3 min | ~1 hr/week |
| 35 | Email Nurture Sequence | Marketing | Intermediate | ~15 min | ~6 hrs/week |
| 36 | Social Media Scheduler | Marketing | Intermediate | ~10 min | ~4 hrs/week |
| 37 | Weekly Ad Campaign Report | Marketing | Intermediate | ~10 min | ~3 hrs/week |
| 38 | Lead Magnet Delivery | Marketing | Beginner | ~5 min | ~2 hrs/week |
| 39 | Customer Segmentation | Marketing | Intermediate | ~10 min | ~2 hrs/week |
| 40 | Support Ticket Triage | Customer Service | Intermediate | ~10 min | ~5 hrs/week |
| 41 | Appointment Booking & Reminders | Customer Service | Beginner | ~5 min | ~3 hrs/week |
| 42 | Order Processing | Customer Service | Intermediate | ~10 min | ~5 hrs/week |
| 43 | Refund Request Handling | Customer Service | Beginner | ~5 min | ~2 hrs/week |
| 44 | Cross-Tool Data Sync | IT & Internal | Intermediate | ~15 min | ~4 hrs/week |
| 45 | Document Access Control | IT & Internal | Beginner | ~5 min | ~1 hr/week |
| 46 | Employee Offboarding | IT & Internal | Advanced | ~15 min | ~3 hrs/departure |
| 47 | Routine Approval Workflow | IT & Internal | Intermediate | ~10 min | ~3 hrs/week |

---

## Finance

### 1. Invoice Approval
**ID:** `invoice-approval` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~1 hr/invoice

**What this does:** Sends an invoice to the right person for approval and lets finance know what to do next.

**Best for:** Businesses that need a manager to review invoices before payment.

**How it works:**
1. Starts when someone submits an invoice by hand or from a form.
2. Checks whether the invoice amount is above your approval limit.
3. If yes, sends an approval email to the right manager.
4. Lets the finance team know when the invoice is ready for the next step.

**What you may want to change:** Approval amount, approver, finance contact, email wording.

**Tags:** Recommended

---

### 2. Expense Report Review
**ID:** `expense-report-review` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~1 hr/week

**What this does:** Reviews employee expense reports, flags large totals, and sends them to a manager when needed.

**Best for:** Small businesses that collect employee expenses every week or month.

**How it works:**
1. Starts when an employee submits an expense report.
2. Sends a confirmation email so they know it was received.
3. Checks whether the total is above your company limit.
4. If yes, sends it to a manager for approval.

**What you may want to change:** Spending limit, manager, confirmation email, approval email.

**Tags:** Time Saver

---

### 3. Payment Reminder Sequence
**ID:** `payment-reminder-sequence` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/week

**What this does:** Sends payment reminders as invoices become more overdue.

**Best for:** Service businesses and freelancers with several unpaid invoices at a time.

**How it works:**
1. Runs on a daily schedule.
2. Checks whether an invoice is 7 days overdue.
3. Sends a gentle reminder when it is.
4. Checks again for 14 days overdue and sends a firmer follow-up.
5. Checks again for 30 days overdue and sends a final notice.
6. Alerts the owner or finance manager when an invoice becomes seriously late.

**What you may want to change:** Reminder timing, email tone, overdue rules, alert recipient.

**Tags:** Most Popular, Time Saver

---

### 4. Tax Document Collection
**ID:** `tax-document-collection` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~4 hrs/season

**What this does:** Requests tax forms from vendors and follows up if anything is missing.

**Best for:** Businesses that pay contractors or vendors and need documents before tax season.

**How it works:**
1. Runs on a yearly schedule.
2. Sends a document request email to each vendor.
3. Collects uploaded files such as PDFs.
4. Checks whether all required documents have been received.
5. If something is missing, sends a reminder.
6. If everything is complete, lets the team know.

**What you may want to change:** Date the workflow runs, list of documents, reminder email, team notification.

**Tags:** Compliance

---

### 26. Bookkeeping Sync
**ID:** `bookkeeping-sync` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/week · **Needs:** QuickBooks or Xero

**What this does:** Pulls daily sales and expense details from one tool and updates your bookkeeping system.

**Best for:** Owners who still move transactions into accounting software by hand.

**How it works:**
1. Runs every night.
2. Looks up that day's sales and expense information from your connected tool.
3. Adds or updates the matching records in QuickBooks or Xero.
4. Sends a short summary email so the owner knows it finished.

**What you may want to change:** Source app, bookkeeping app, summary email, run time.

**Tags:** Time Saver

---

### 27. Payroll & Tax Reminder
**ID:** `payroll-compliance-reminder` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** Avoids late-filing penalties

**What this does:** Sends reminders before important payroll and tax deadlines.

**Best for:** Small businesses handling their own payroll and tax tasks.

**How it works:**
1. Runs every week.
2. Checks whether a deadline is coming up soon.
3. Sends a reminder email to the owner.

**What you may want to change:** Deadline list, reminder timing, owner email.

**Tags:** Compliance

---

### 28. Weekly Financial Dashboard
**ID:** `financial-dashboard-update` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~1 hr/week · **Needs:** QuickBooks

**What this does:** Builds a simple weekly financial snapshot and emails it automatically.

**Best for:** Owners who want a quick view of revenue, expenses, and cash without opening accounting tools.

**How it works:**
1. Runs every Monday morning.
2. Pulls the latest numbers from QuickBooks.
3. Creates a one-page PDF summary.
4. Emails the report to the owner.

**What you may want to change:** Report template, numbers included, email recipient, send time.

**Tags:** Recommended

---

### 29. Low Cash Flow Alert
**ID:** `cash-flow-alert` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** Avoids overdraft fees

**What this does:** Warns you when available cash drops below a safe amount.

**Best for:** Businesses with tight margins or changing cash flow.

**How it works:**
1. Runs every morning.
2. Checks the latest balance from your connected account.
3. Compares it to the minimum amount you choose.
4. Sends an urgent alert if the balance is too low.

**What you may want to change:** Minimum balance, alert message, alert recipient, check time.

**Tags:** Recommended

---

## Operations

### 5. New Client Onboarding
**ID:** `new-client-onboarding` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/client

**What this does:** Welcomes a new client, collects their documents, and updates your records.

**Best for:** Service businesses that regularly sign new clients.

**How it works:**
1. Starts when someone on your team kicks it off.
2. Sends a welcome email to the client.
3. Sends a second email asking for the needed documents.
4. Collects uploaded files such as contracts or intake forms.
5. Updates the client's record in your connected system.
6. Notifies your internal team when onboarding is complete.

**What you may want to change:** Welcome email, document list, connected app, internal notification.

**Tags:** Recommended, Most Popular

---

### 6. Employee Onboarding
**ID:** `employee-onboarding` · **Difficulty:** Intermediate · **Setup:** ~15 min · **Saves:** ~4 hrs/hire

**What this does:** Helps HR send paperwork, collect signed forms, and let the team know a new hire is starting.

**Best for:** Businesses that hire more than a few people each year.

**How it works:**
1. Starts when HR confirms a new hire.
2. Sends an offer letter or welcome email.
3. Collects signed forms such as I-9 and W-4 documents.
4. Sends the new hire details to your internal setup system.
5. Sends a welcome email to the employee.
6. Notifies the manager or team that onboarding is in progress.

**What you may want to change:** Forms collected, internal setup app, welcome email, team notification.

**Tags:** Time Saver, Compliance

---

### 7. Vendor Qualification
**ID:** `vendor-qualification` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/vendor

**What this does:** Collects the documents you need before approving a new vendor.

**Best for:** Businesses that onboard vendors often and want a consistent process.

**How it works:**
1. Starts when someone on your team begins a vendor review.
2. Sends a document request email to the vendor.
3. Collects uploaded files such as insurance certificates and W-9s.
4. Checks whether everything required has been received.
5. If yes, lets the purchasing team know the vendor is ready.
6. If no, sends a reminder to the vendor.

**What you may want to change:** Required documents, reminder timing, purchasing contact, email wording.

**Tags:** Compliance

---

### 8. Weekly Status Report
**ID:** `weekly-status-report` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/week

**What this does:** Creates a weekly update and emails it to the people who need it.

**Best for:** Operations managers sending regular updates to leaders or clients.

**How it works:**
1. Runs every Monday morning.
2. Creates a PDF report from your chosen template.
3. Emails it to your stakeholder list.

**What you may want to change:** Report template, recipient list, subject line, send time.

**Tags:** Time Saver

---

## Legal

### 9. Document Review & Signature
**ID:** `document-review` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~1 hr/doc

**What this does:** Creates a document, sends it out for signature, and keeps a copy when it comes back.

**Best for:** Businesses that send contracts, forms, or agreements on a regular basis.

**How it works:**
1. Starts when someone on your team kicks it off.
2. Creates a PDF from your document template.
3. Sends an email with signing instructions or a signing link.
4. Collects the signed file when it is returned.
5. Confirms that the signed copy has been received.

**What you may want to change:** Template name, signer email, message wording, storage location.

**Tags:** Beginner Friendly

---

### 10. Contract Renewal Tracker
**ID:** `contract-renewal-tracker` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/month

**What this does:** Sends renewal reminders as a contract gets closer to its end date.

**Best for:** Businesses managing multiple contracts with fixed end dates.

**How it works:**
1. Runs on a monthly schedule.
2. Checks which contracts are 90 days from ending and sends an early reminder.
3. Checks which contracts are 60 days from ending and sends a follow-up.
4. Checks which contracts are 30 days from ending and sends an urgent reminder.

**What you may want to change:** Reminder timing, recipient list, subject lines, contract source.

**Tags:** Compliance, Time Saver

---

### 11. NDA Collection
**ID:** `nda-collection` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~30 min/NDA

**What this does:** Sends an NDA, collects the signed copy, and keeps the process organized.

**Best for:** Agencies, consultants, and firms that share sensitive information with new contacts.

**How it works:**
1. Starts when someone on your team chooses to send an NDA.
2. Creates the NDA from your template.
3. Sends the NDA email with simple signing instructions.
4. Collects the signed PDF when it comes back.

**What you may want to change:** NDA template, recipient, email wording, file type accepted.

**Tags:** Beginner Friendly

---

## Professional Services

### 12. Project Kickoff
**ID:** `project-kickoff` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~1 hr/project

**What this does:** Starts a new client project with the right welcome message, paperwork, and team notification.

**Best for:** Agencies and consultancies starting new projects every month.

**How it works:**
1. Starts when a new project is approved.
2. Sends a welcome packet email to the client.
3. Collects a signed statement of work or similar file.
4. Notifies the project team that the work is ready to begin.

**What you may want to change:** Welcome packet, signed file requested, internal notification, project owner.

**Tags:** Recommended

---

### 13. Timesheet Approval
**ID:** `timesheet-approval` · **Difficulty:** Intermediate · **Setup:** ~8 min · **Saves:** ~2 hrs/week

**What this does:** Reviews weekly hours and sends large or unusual entries to a manager.

**Best for:** Professional services teams that bill by the hour.

**How it works:**
1. Runs on a weekly schedule.
2. Checks whether logged hours are above your chosen limit.
3. If yes, sends an approval request to the manager.
4. Lets the employee know their timesheet was submitted.

**What you may want to change:** Hours limit, manager, employee email, schedule.

**Tags:** Time Saver

---

### 14. Client Deliverable Handoff
**ID:** `client-deliverable-handoff` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~1 hr/deliverable

**What this does:** Packages final work, adds a cover note, and prepares it for sending to the client.

**Best for:** Agencies and consultancies sending reports, designs, or final project files.

**How it works:**
1. Starts when the team is ready to send the final deliverable.
2. Collects the files to be sent.
3. Creates a cover letter PDF.
4. Prepares the client email or draft for review before sending.

**What you may want to change:** File types accepted, cover letter template, client email, review process.

**Tags:** New

---

## Real Estate

### 15. Lease Renewal
**ID:** `lease-renewal` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/month

**What this does:** Reminds tenants about upcoming lease renewals and collects signed renewal files.

**Best for:** Property managers with several leases coming up for renewal.

**How it works:**
1. Runs on a monthly schedule.
2. Checks which leases are close to ending.
3. Sends a renewal offer email to the tenant.
4. Collects the signed renewal when it is returned.

**What you may want to change:** Reminder timing, tenant message, file type accepted, lease source.

**Tags:** Time Saver

---

### 16. Maintenance Request
**ID:** `maintenance-request` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/week · **Needs:** Slack, email, or another alert tool

**What this does:** Receives maintenance requests, flags emergencies, routes work to the right contractor, and confirms the request was received.

**Best for:** Property managers handling maintenance issues every week.

**How it works:**
1. Starts when a tenant sends in a maintenance request.
2. Checks whether the issue is marked as an emergency.
3. If it is urgent, alerts the property manager right away.
4. Routes the request based on the type of issue.
5. Creates the work order in the contractor or vendor system.
6. If that step fails, alerts the manager so they can step in.
7. Sends a confirmation email to the tenant.

**What you may want to change:** Emergency rules, contractor routing, alert channel, tenant message.

**Tags:** Most Popular

---

### 17. Tenant Move-In Checklist
**ID:** `tenant-move-in-checklist` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~1 hr/move-in

**What this does:** Sends a move-in checklist and collects the files or photos you need from a new tenant.

**Best for:** Property managers onboarding new tenants regularly.

**How it works:**
1. Starts when a new tenant is ready to move in.
2. Sends a welcome email with the move-in checklist.
3. Collects move-in photos or other requested files.

**What you may want to change:** Welcome email, checklist items, accepted file types.

**Tags:** Beginner Friendly

---

### 18. Property Inspection Report
**ID:** `property-inspection-report` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~2 hrs/inspection

**What this does:** Collects inspection files and creates a report for the property owner.

**Best for:** Property managers doing regular inspections of rental properties.

**How it works:**
1. Runs on a repeating schedule.
2. Collects inspection photos or notes.
3. Creates a PDF inspection report.
4. Emails the report to the property owner.

**What you may want to change:** Inspection schedule, report template, owner email, file types.

**Tags:** New

---

## Construction

### 19. Permit Filing Automation
**ID:** `permit-filing-automation` · **Difficulty:** Advanced · **Setup:** ~15 min · **Saves:** ~5 hrs/week · **Needs:** Browser automation for the permit site

**What this does:** Collects permit paperwork and fills out permit websites automatically.

**Best for:** Contractors filing permits often across one or more cities or counties.

**How it works:**
1. Starts when someone on your team begins a permit filing.
2. Collects the required permit documents.
3. Uses browser automation to sign in and complete the permit website steps.
4. Sends a confirmation email to the project manager when the filing is done.

**What you may want to change:** Permit site, required files, confirmation email, project manager.

**Tags:** Time Saver, Compliance

---

### 20. Safety Compliance Checklist
**ID:** `safety-compliance-checklist` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~2 hrs/week

**What this does:** Collects safety check information and alerts the right person if something is wrong.

**Best for:** Contractors and site supervisors running regular safety checks.

**How it works:**
1. Runs on a daily or weekday schedule.
2. Collects photos or files from the inspection.
3. Checks whether any safety issue was found.
4. If yes, sends an urgent alert to the safety lead.

**What you may want to change:** Inspection schedule, issue rules, safety contact, alert message.

**Tags:** Compliance

---

### 21. Subcontractor Onboarding
**ID:** `subcontractor-onboarding` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/sub

**What this does:** Brings a new subcontractor through document collection, review, agreement signing, and activation.

**Best for:** General contractors bringing new subcontractors onto jobs throughout the year.

**How it works:**
1. Starts when a subcontractor application is submitted.
2. Sends a request for insurance, W-9, license, and safety files.
3. Collects the uploaded files and checks whether everything is complete.
4. If something is missing, sends a reminder.
5. Runs the needed review step in the outside system.
6. If the review does not pass, notifies the project manager.
7. Creates the subcontractor agreement and sends it out.
8. If the agreement is not signed, sends a reminder.
9. Creates the subcontractor record in the work system and sends the welcome message.

**What you may want to change:** Required documents, reminders, review rules, agreement template, welcome email.

**Tags:** Compliance, Most Popular

---

## Retail

### 22. Supplier Onboarding
**ID:** `supplier-onboarding` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/supplier

**What this does:** Collects the details and files you need before approving a new supplier.

**Best for:** Retail businesses adding new suppliers or seasonal product lines.

**How it works:**
1. Starts when someone on your team begins supplier setup.
2. Sends a document request email to the supplier.
3. Collects files such as catalogs, pricing sheets, and insurance documents.
4. Checks whether all required items have arrived.
5. If yes, notifies the purchasing manager.

**What you may want to change:** Required files, purchasing contact, reminder message, approval rule.

**Tags:** Compliance

---

### 23. Returns Processing
**ID:** `returns-processing` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~3 hrs/week · **Needs:** Stripe

**What this does:** Handles return requests, sends return instructions, and processes the refund once the item comes back.

**Best for:** Stores that receive returns regularly.

**How it works:**
1. Starts when a customer sends a return request.
2. Sends return instructions and a shipping label.
3. Checks whether the returned item has been received.
4. If yes, issues the refund through Stripe.

**What you may want to change:** Return email, refund rule, customer message, Stripe account.

**Tags:** Time Saver

---

## Insurance

### 24. Policy Renewal Reminder
**ID:** `policy-renewal-reminder` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~4 hrs/month

**What this does:** Reminds policyholders and agents when a renewal date is getting close.

**Best for:** Insurance teams managing many active policies.

**How it works:**
1. Runs every week.
2. Checks which policies are nearing renewal.
3. Sends a reminder to the policyholder.
4. Sends an alert to the assigned agent.

**What you may want to change:** Reminder timing, agent message, policyholder email, renewal window.

**Tags:** Compliance, Time Saver

---

### 25. Claims Intake
**ID:** `claims-intake` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/claim

**What this does:** Collects claim files, alerts the adjuster, and confirms the claim was received.

**Best for:** Insurance agencies that want a cleaner first step for new claims.

**How it works:**
1. Starts when a new claim is opened.
2. Collects supporting files such as PDFs or photos.
3. Sends the adjuster a new claim notification.
4. Sends a confirmation email to the policyholder.

**What you may want to change:** File types accepted, adjuster email, confirmation message.

**Tags:** Beginner Friendly

---

## Sales & CRM

### 30. Lead Capture from Form
**ID:** `lead-capture-form` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/week · **Needs:** CRM

**What this does:** Adds a new lead from your website form to your CRM and sends a welcome email.

**Best for:** Businesses still copying new form leads into their CRM by hand.

**How it works:**
1. Starts when someone fills out your form.
2. Adds the new person to your CRM.
3. Sends a welcome email to the new lead.

**What you may want to change:** CRM app, welcome email, lead owner, form source name.

**Tags:** Most Popular, Beginner Friendly

---

### 31. Lead Qualification & Routing
**ID:** `lead-qualification-score` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~5 hrs/week · **Needs:** CRM

**What this does:** Checks how strong a lead is, sends hot leads to sales, and routes the rest into follow-up.

**Best for:** Teams getting more leads than they can personally sort every day.

**How it works:**
1. Starts when a new lead enters your system.
2. Checks whether the lead score is above your chosen number.
3. If yes, assigns the lead to a sales rep.
4. Sends a hot lead alert with the key details.
5. If not, sends the lead into a follow-up workflow.

**What you may want to change:** Score threshold, sales rep, alert email, follow-up workflow.

**Tags:** Recommended

---

### 32. Daily Sales Pipeline Digest
**ID:** `sales-pipeline-digest` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~3 hrs/week · **Needs:** CRM

**What this does:** Sends the sales team a quick daily update on what changed in the pipeline.

**Best for:** Teams that want a simple daily sales summary before meetings.

**How it works:**
1. Runs every weekday.
2. Pulls the latest deal changes from your CRM.
3. Emails a pipeline digest to the sales team.

**What you may want to change:** Team recipients, deal filters, digest format, send time.

**Tags:** Time Saver

---

### 33. Quote & Proposal Generator
**ID:** `quote-generation` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~4 hrs/week · **Needs:** CRM

**What this does:** Turns deal details into a ready-to-send quote or proposal.

**Best for:** Service businesses that create custom quotes often.

**How it works:**
1. Starts when someone on your team chooses a deal.
2. Pulls the deal details from your CRM.
3. Creates a branded PDF quote or proposal.
4. Saves a draft email so someone can review it before sending.

**What you may want to change:** Quote template, CRM source, draft email, review owner.

**Tags:** Most Popular

---

### 34. Post-Purchase Review Request
**ID:** `post-purchase-review` · **Difficulty:** Beginner · **Setup:** ~3 min · **Saves:** ~1 hr/week

**What this does:** Asks a customer for a review after their purchase.

**Best for:** Businesses that rely on customer reviews and referrals.

**How it works:**
1. Starts when an order is completed.
2. Waits until your chosen number of days has passed.
3. Sends a review request email to the customer.

**What you may want to change:** Wait time, review email, review link, customer segment.

**Tags:** Beginner Friendly

---

## Marketing

### 35. Email Nurture Sequence
**ID:** `email-drip-campaign` · **Difficulty:** Intermediate · **Setup:** ~15 min · **Saves:** ~6 hrs/week

**What this does:** Sends a planned series of follow-up emails to new subscribers.

**Best for:** Businesses growing an email list and wanting regular follow-up without manual work.

**How it works:**
1. Starts when a new subscriber is added.
2. Sends a welcome email first.
3. Sends follow-up emails over time with education, proof, and an offer.
4. Keeps the sequence moving based on the timing you set.

**What you may want to change:** Email sequence, timing between emails, audience, offer.

**Tags:** Most Popular

---

### 36. Social Media Scheduler
**ID:** `social-media-schedule` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~4 hrs/week

**What this does:** Pulls scheduled content from your calendar and posts it to your social channels.

**Best for:** Small teams that want to publish social posts more consistently.

**How it works:**
1. Runs on a daily schedule.
2. Looks up today's planned content from your content calendar.
3. Publishes the post to the chosen social platform.
4. Repeats the process for each connected channel you choose.

**What you may want to change:** Content source, platforms, posting schedule, post wording.

**Tags:** Time Saver

---

### 37. Weekly Ad Campaign Report
**ID:** `ad-campaign-report` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/week

**What this does:** Pulls ad results into a simple report and emails it to the marketing team.

**Best for:** Businesses spending on Google, Meta, or LinkedIn ads and checking results each week.

**How it works:**
1. Runs every Friday.
2. Pulls the latest ad results from your connected platform.
3. Creates a one-page PDF report.
4. Emails the report to the marketing team.

**What you may want to change:** Ad platform, report template, recipients, send time.

**Tags:** Recommended

---

### 38. Lead Magnet Delivery
**ID:** `lead-magnet-delivery` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/week

**What this does:** Sends a download right away when someone fills out your form and marks them as a warm lead.

**Best for:** Marketers using guides, ebooks, checklists, or downloads to collect leads.

**How it works:**
1. Starts when someone submits the download form.
2. Sends the promised file by email.
3. Updates the person's record in your CRM with the right label.

**What you may want to change:** Download file, email text, CRM label, sender email.

**Tags:** Beginner Friendly

---

### 39. Customer Segmentation
**ID:** `customer-segmentation` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~2 hrs/week · **Needs:** CRM

**What this does:** Sorts customers into useful groups so your marketing is more targeted.

**Best for:** Businesses with a larger customer list that want smarter campaigns.

**How it works:**
1. Runs on a weekly schedule.
2. Pulls your customer list from the CRM.
3. Checks each customer against a rule, such as recent purchase activity.
4. Adds or updates the right label in the CRM.

**What you may want to change:** Segment rules, labels, schedule, CRM source.

**Tags:** Time Saver

---

## Customer Service

### 40. Support Ticket Triage
**ID:** `support-ticket-triage` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~5 hrs/week

**What this does:** Reads incoming support messages, sorts them, and sends them to the right person.

**Best for:** Teams sharing one inbox across support, billing, and sales.

**How it works:**
1. Starts when a new email arrives in the support inbox.
2. Reads the message and checks what kind of issue it is.
3. Sends the message to the right team or owner.
4. Sends a confirmation email back to the customer.

**What you may want to change:** Inbox watched, routing rules, team recipients, confirmation email.

**Tags:** Most Popular, Time Saver

---

### 41. Appointment Booking & Reminders
**ID:** `appointment-booking` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~3 hrs/week · **Needs:** Calendar connection

**What this does:** Confirms a booking, adds it to your calendar, and reminds the client before the appointment.

**Best for:** Salons, clinics, consultants, contractors, and other appointment-based businesses.

**How it works:**
1. Starts when a booking is made.
2. Adds the appointment to your calendar.
3. Sends a booking confirmation email.
4. Sends a reminder before the appointment.

**What you may want to change:** Calendar connection, reminder timing, confirmation email, appointment type.

**Tags:** Most Popular, Beginner Friendly

---

### 42. Order Processing
**ID:** `order-processing` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~5 hrs/week

**What this does:** Confirms new orders, alerts fulfillment, and keeps records up to date.

**Best for:** Online stores handling orders every day.

**How it works:**
1. Starts when a new order is placed.
2. Sends an order confirmation email to the customer.
3. Alerts the fulfillment team.
4. Updates the matching order or inventory record in your connected system.

**What you may want to change:** Customer email, fulfillment alert, connected app, order rules.

**Tags:** Recommended

---

### 43. Refund Request Handling
**ID:** `refund-request` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~2 hrs/week

**What this does:** Reviews refund requests, sends larger ones for approval, and keeps the customer updated.

**Best for:** Businesses dealing with regular refund or return requests.

**How it works:**
1. Starts when a customer sends a refund request.
2. Checks whether the amount is above your approval limit.
3. If yes, sends an approval email to the manager.
4. Sends a status update email to the customer.

**What you may want to change:** Approval amount, manager, customer email, refund reason rules.

**Tags:** Beginner Friendly

---

## IT & Internal

### 44. Cross-Tool Data Sync
**ID:** `data-sync` · **Difficulty:** Intermediate · **Setup:** ~15 min · **Saves:** ~4 hrs/week · **Needs:** Two connected tools

**What this does:** Keeps information matching across two systems.

**Best for:** Teams using more than one tool for customer or project records.

**How it works:**
1. Runs every hour.
2. Pulls the latest changed records from one tool.
3. Creates or updates the matching record in the second tool.

**What you may want to change:** Source tool, destination tool, sync rules, schedule.

**Tags:** Time Saver

---

### 45. Document Access Control
**ID:** `document-access-control` · **Difficulty:** Beginner · **Setup:** ~5 min · **Saves:** ~1 hr/week

**What this does:** Shares new files with the right team based on a simple rule.

**Best for:** Teams managing shared folders for clients, departments, or projects.

**How it works:**
1. Starts when a new file is added to a shared folder.
2. Checks the file name or folder name for the rule you set.
3. Gives access to the matching team.
4. Sends a notification that the file has been shared.

**What you may want to change:** File rule, destination group, notification email, folder watched.

**Tags:** Beginner Friendly

---

### 46. Employee Offboarding
**ID:** `employee-offboarding` · **Difficulty:** Advanced · **Setup:** ~15 min · **Saves:** ~3 hrs/departure

**What this does:** Helps your team remove access, save files, and notify the right people when someone leaves.

**Best for:** Companies with formal HR and IT handoff steps.

**How it works:**
1. Starts when HR confirms that someone is leaving.
2. Turns off access in your connected account system.
3. Archives the employee's files.
4. Sends a completion notice to the manager or internal team.

**What you may want to change:** Connected systems, archive location, manager notification, checklist order.

**Tags:** Compliance

---

### 47. Routine Approval Workflow
**ID:** `routine-approval` · **Difficulty:** Intermediate · **Setup:** ~10 min · **Saves:** ~3 hrs/week

**What this does:** Sends common requests to the right approver and keeps the requester updated.

**Best for:** Teams approving PTO, expenses, purchases, and similar requests.

**How it works:**
1. Starts when a request is submitted.
2. Checks the request type or amount.
3. Sends the request to the right approver.
4. Sends a status update to the requester.

**What you may want to change:** Request types, approval rules, approvers, requester email.

**Tags:** Recommended

---

## Template Badges

| Badge | Meaning |
|---|---|
| **Most Popular** | Frequently chosen by Flowerk users across different industries. |
| **Recommended** | A strong starting point for a common business need. |
| **Beginner Friendly** | Simple to set up and easy for first-time users to understand. |
| **Time Saver** | Helps reduce repeated manual work. |
| **Compliance** | Helps keep records, approvals, or required documents organized. |
| **New** | Recently added to the template library. |

---

## Difficulty Levels

| Level | Description |
|---|---|
| **Beginner** | Simple to set up, with a clear starting point and only a few steps. |
| **Intermediate** | Includes extra rules, reminders, or connected tools. |
| **Advanced** | Includes more setup, outside systems, or multi-step review flows. |
