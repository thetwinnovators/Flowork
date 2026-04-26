/**
 * Flowerk.io Seed Script
 * Creates a dev tenant with two test users (admin + staff)
 *
 * Usage: npm run seed
 * Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_KEY in .env.local
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

async function seed() {
  console.log('🌱 Seeding Flowerk.io database...\n')

  // 1. Create tenant
  const { data: tenant, error: tenantError } = await supabase
    .from('tenants')
    .insert({
      name: 'Acme Contractor',
      plan: 'pro',
      sector: 'construction',
      metadata: { minutesPerFiling: 30 },
    })
    .select()
    .single()

  if (tenantError) {
    console.error('Failed to create tenant:', tenantError)
    process.exit(1)
  }
  console.log('✓ Tenant created:', tenant.id, tenant.name)

  // 2. Create admin user
  const adminEmail = 'admin@acme-contractor.test'
  const adminPassword = 'admin123456'

  const { data: adminAuth, error: adminAuthError } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
  })

  if (adminAuthError) {
    console.error('Failed to create admin auth user:', adminAuthError)
    process.exit(1)
  }

  const { error: adminProfileError } = await supabase.from('users').insert({
    id: adminAuth.user.id,
    tenant_id: tenant.id,
    role: 'admin',
    full_name: 'Maria Garcia',
  })

  if (adminProfileError) {
    console.error('Failed to create admin profile:', adminProfileError)
    process.exit(1)
  }
  console.log('✓ Admin user created:', adminEmail)

  // 3. Create staff user
  const staffEmail = 'staff@acme-contractor.test'
  const staffPassword = 'staff123456'

  const { data: staffAuth, error: staffAuthError } = await supabase.auth.admin.createUser({
    email: staffEmail,
    password: staffPassword,
    email_confirm: true,
  })

  if (staffAuthError) {
    console.error('Failed to create staff auth user:', staffAuthError)
    process.exit(1)
  }

  const { error: staffProfileError } = await supabase.from('users').insert({
    id: staffAuth.user.id,
    tenant_id: tenant.id,
    role: 'staff',
    full_name: 'Dave Wilson',
  })

  if (staffProfileError) {
    console.error('Failed to create staff profile:', staffProfileError)
    process.exit(1)
  }
  console.log('✓ Staff user created:', staffEmail)

  // 4. Create email preferences
  await supabase.from('email_preferences').insert({
    tenant_id: tenant.id,
    daily_digest: true,
    weekly_summary: true,
    monthly_summary: true,
  })
  console.log('✓ Email preferences created')

  // 5. Seed LRC categories and tasks
  await seedLrc()

  // Summary
  console.log('\n' + '='.repeat(50))
  console.log('🎉 Seed complete!\n')
  console.log('Admin login:')
  console.log(`  Email:    ${adminEmail}`)
  console.log(`  Password: ${adminPassword}`)
  console.log('')
  console.log('Staff login:')
  console.log(`  Email:    ${staffEmail}`)
  console.log(`  Password: ${staffPassword}`)
  console.log('='.repeat(50))
}

async function seedLrc() {
  const categories = [
    { title: 'Foundation', sort_order: 1 },
    { title: 'Flow Engine & Card UI', sort_order: 2 },
    { title: 'Worker Infrastructure', sort_order: 3 },
    { title: 'Execution Logs & Audit Trail', sort_order: 4 },
    { title: 'Industry Mirrors & Onboarding', sort_order: 5 },
    { title: 'Dashboard & Reporting', sort_order: 6 },
    { title: 'Construction Compliance Module', sort_order: 7 },
    { title: 'Automation Scope', sort_order: 8 },
    { title: 'Admin & LRC', sort_order: 9 },
  ]

  const { data: cats } = await supabase
    .from('lrc_categories')
    .insert(categories)
    .select()

  if (!cats) {
    console.error('Failed to seed LRC categories')
    return
  }

  const tasks = [
    // Category 1: Foundation
    { category_id: cats[0].id, title: '1.1 Database Schema & Multi-Tenancy', sort_order: 1, status: 'IN_PROGRESS' as const },
    { category_id: cats[0].id, title: '1.2 Authentication & User Roles', sort_order: 2, status: 'IN_PROGRESS' as const },
    { category_id: cats[0].id, title: '1.3 Billing & Subscription (Stripe)', sort_order: 3, status: 'NOT_STARTED' as const },
    // Category 2: Flow Engine
    { category_id: cats[1].id, title: '2.1 Flow Data Model & Zod Schema', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[1].id, title: '2.2 Stackable Card UI', sort_order: 2, status: 'NOT_STARTED' as const },
    { category_id: cats[1].id, title: '2.3 Dry-Run / Preview Mode', sort_order: 3, status: 'NOT_STARTED' as const },
    // Category 3: Worker
    { category_id: cats[2].id, title: '3.1 BullMQ + Redis Worker Setup', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[2].id, title: '3.2 Retry Logic & Circuit Breakers', sort_order: 2, status: 'NOT_STARTED' as const },
    { category_id: cats[2].id, title: '3.3 Playwright Browser Automation', sort_order: 3, status: 'NOT_STARTED' as const },
    { category_id: cats[2].id, title: '3.4 Idempotency & Job Deduplication', sort_order: 4, status: 'NOT_STARTED' as const },
    // Category 4: Execution Logs
    { category_id: cats[3].id, title: '4.1 Execution Log UI', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[3].id, title: '4.2 Health Checks & Error Rate Alerts', sort_order: 2, status: 'NOT_STARTED' as const },
    // Category 5: Onboarding
    { category_id: cats[4].id, title: '5.1 Sector Selection & Terminology', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[4].id, title: '5.2 Template Library & Activation', sort_order: 2, status: 'NOT_STARTED' as const },
    // Category 6: Dashboard
    { category_id: cats[5].id, title: '6.1 Main Dashboard', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[5].id, title: '6.2 Monthly Summary Email', sort_order: 2, status: 'NOT_STARTED' as const },
    // Category 7: Construction
    { category_id: cats[6].id, title: '7.1 WH-347 Certified Payroll Flow', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[6].id, title: '7.2 Permit Submission Flow', sort_order: 2, status: 'NOT_STARTED' as const },
    { category_id: cats[6].id, title: '7.3 COI Collection & Reminders', sort_order: 3, status: 'NOT_STARTED' as const },
    // Category 8: Automation
    { category_id: cats[7].id, title: '8.1 Inbox Triage & Email Routing', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[7].id, title: '8.2 Document Collection & Bundling', sort_order: 2, status: 'NOT_STARTED' as const },
    { category_id: cats[7].id, title: '8.3 Invoice Generation & Reminders', sort_order: 3, status: 'NOT_STARTED' as const },
    { category_id: cats[7].id, title: '8.4 Daily & Weekly Summary Reports', sort_order: 4, status: 'NOT_STARTED' as const },
    // Category 9: Admin
    { category_id: cats[8].id, title: '9.1 LRC Page Shell & Database', sort_order: 1, status: 'NOT_STARTED' as const },
    { category_id: cats[8].id, title: '9.2 Task Status Lifecycle & Admin Review', sort_order: 2, status: 'NOT_STARTED' as const },
    { category_id: cats[8].id, title: '9.3 Scan Engine', sort_order: 3, status: 'NOT_STARTED' as const },
  ]

  await supabase.from('lrc_tasks').insert(tasks)
  console.log(`✓ LRC seeded: ${categories.length} categories, ${tasks.length} tasks`)
}

seed().catch(console.error)
