// Shared navigation history helpers
// NavigationTracker writes to sessionStorage; BackLink reads from it.

export const STORAGE_KEY = 'nav_prev'     // { href, label }
export const LABEL_KEY   = 'nav_page_label' // set by PageLabel, consumed by NavigationTracker

const ROUTE_LABELS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /^\/flows$/,                   label: 'Workspaces'     },
  { pattern: /^\/calendar$/,                label: 'Schedule'       },
  { pattern: /^\/dashboard$/,               label: 'Dashboard'      },
  { pattern: /^\/activity$/,                label: 'Activity'       },
  { pattern: /^\/intelligence$/,            label: 'Intelligence'   },
  { pattern: /^\/settings/,                 label: 'Settings'       },
  { pattern: /^\/templates$/,               label: 'Templates'      },
  { pattern: /^\/flows\/[^/]+\/runs$/,      label: 'Runs'           },
  { pattern: /^\/flows\/[^/]+\/edit$/,      label: 'Flow editor'    },
  { pattern: /^\/flows\/new$/,              label: 'New automation' },
]

export function deriveLabelFromPath(path: string): string {
  for (const { pattern, label } of ROUTE_LABELS) {
    if (pattern.test(path)) return label
  }
  return 'Back'
}
