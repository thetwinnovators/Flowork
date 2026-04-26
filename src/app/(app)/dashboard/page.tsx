import { DashboardClientShell } from '@/components/dashboard/DashboardClientShell'

interface PageProps {
  searchParams: Promise<{ demo?: string }>
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const { demo } = await searchParams
  const isDemo = demo === '1'

  return <DashboardClientShell isDemo={isDemo} />
}
