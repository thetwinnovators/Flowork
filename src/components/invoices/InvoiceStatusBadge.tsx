const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  draft:   { bg: 'var(--status-neutral-bg)', color: 'var(--status-neutral)',  label: 'Draft'   },
  sent:    { bg: 'var(--accent-light)',       color: 'var(--accent)',          label: 'Sent'    },
  viewed:  { bg: 'var(--status-info-bg)',     color: 'var(--status-info)',     label: 'Viewed'  },
  paid:    { bg: 'var(--status-success-bg)',  color: 'var(--status-success)',  label: 'Paid'    },
  overdue: { bg: 'var(--status-error-bg)',    color: 'var(--status-error)',    label: 'Overdue' },
}

export function InvoiceStatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.draft
  return (
    <span
      className="inline-flex text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ background: style.bg, color: style.color }}
    >
      {style.label}
    </span>
  )
}
