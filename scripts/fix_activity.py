import sys

filepath = r'C:\Users\JenoU\Desktop\AutoFlow\src\app\(app)\activity\page.tsx'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

original_len = len(content)
changes = []

# 1. Remove useEffect from import
old = "import { useState, useMemo, useEffect } from 'react'"
new = "import { useState, useMemo } from 'react'"
if old in content:
    content = content.replace(old, new, 1)
    changes.append('OK 1. Removed useEffect import')
else:
    changes.append('SKIP 1. useEffect import')

# 2. Remove auto-seen timer block
old = (
    "  // Mark all currently-visible items as seen after a short delay\n"
    "  useEffect(() => {\n"
    "    const timer = setTimeout(() => {\n"
    "      setSeenIds((prev) => {\n"
    "        const next = new Set(prev)\n"
    "        DEMO_ACTIVITIES.slice(0, PAGE_SIZE).forEach((a) => next.add(a.id))\n"
    "        return next\n"
    "      })\n"
    "    }, 4000)\n"
    "    return () => clearTimeout(timer)\n"
    "  }, [])\n\n"
    "  const filtered = useMemo("
)
new = "  const filtered = useMemo("
if old in content:
    content = content.replace(old, new, 1)
    changes.append('OK 2. Removed auto-seen useEffect')
else:
    changes.append('SKIP 2. auto-seen useEffect not found')

# 3. Card restructure
old_card = (
    "                    {/* RIGHT: content card */}\n"
    "                    <div className=\"flex-1 pl-4 pb-6 min-w-0\">\n"
    "                      <div className={`rounded-xl border border-border-default bg-surface shadow-sm px-4 py-3 transition-all group-hover:border-border-strong group-hover:shadow-md ${activity.href ? 'cursor-pointer' : ''}`}>\n"
    "                        <div className=\"flex items-start gap-2 justify-between\">\n"
    "                          <div className=\"flex-1 min-w-0\">\n"
    "                            {/* Category pill + status + New badge */}\n"
    "                            <div className=\"flex items-center gap-2 mb-1 flex-wrap\">\n"
    "                              <span\n"
    "                                className=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider\"\n"
    "                                style={{ background: cfg.dotBg + '20', color: cfg.dotBg }}\n"
    "                              >\n"
    "                                {cfg.icon}\n"
    "                                {cfg.label}\n"
    "                              </span>\n"
    "                              {activity.status !== 'neutral' && (\n"
    "                                <span\n"
    "                                  className=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider\"\n"
    "                                  style={{ background: stCfg.bg, color: stCfg.color }}\n"
    "                                >\n"
    "                                  {activity.status === 'success' && <RiCheckLine size={10} />}\n"
    "                                  {activity.status === 'error'   && <RiCloseLine size={10} />}\n"
    "                                  {activity.status === 'warning' && <RiAlertLine size={10} />}\n"
    "                                  {stCfg.label}\n"
    "                                </span>\n"
    "                              )}\n"
    "                              {isNew && (\n"
    "                                <span className=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white animate-in fade-in\" style={{ background: 'var(--accent)' }}>\n"
    "                                  <span className=\"w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse\" />\n"
    "                                  New\n"
    "                                </span>\n"
    "                              )}\n"
    "                            </div>\n"
    "\n"
    "                            <p className=\"text-[13px] font-semibold text-text-primary leading-snug\">{activity.title}</p>\n"
    "                            <p className=\"text-[12px] text-text-secondary mt-1 leading-relaxed\">{activity.description}</p>\n"
    "                          </div>\n"
    "\n"
    "                          {/* Link arrow */}\n"
    "                          {activity.href && (\n"
    "                            <Link\n"
    "                              href={activity.href}\n"
    "                              className=\"flex-shrink-0 opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-surface-sunken text-text-tertiary hover:text-accent transition-all mt-0.5\"\n"
    "                            >\n"
    "                              <RiArrowRightSLine size={14} />\n"
    "                            </Link>\n"
    "                          )}\n"
    "                        </div>\n"
    "                      </div>\n"
    "                    </div>"
)

new_card = (
    "                    {/* RIGHT: content card */}\n"
    "                    <div className=\"flex-1 pl-4 pb-6 min-w-0\">\n"
    "                      {/* Gradient border for New; plain border otherwise */}\n"
    "                      <div\n"
    "                        className=\"rounded-xl transition-all\"\n"
    "                        style={isNew ? { padding: '1px', background: 'linear-gradient(45deg, #F97316, #0D9488, #EC4899)' } : undefined}\n"
    "                        onClick={() => isNew && setSeenIds(prev => { const next = new Set(prev); next.add(activity.id); return next })}\n"
    "                      >\n"
    "                        <div className={`${isNew ? 'rounded-[10px]' : 'rounded-xl border border-border-subtle'} bg-surface px-4 py-3 transition-all ${activity.href ? 'cursor-pointer' : ''}`}>\n"
    "                          <div className=\"flex items-start gap-2 justify-between\">\n"
    "                            <div className=\"flex-1 min-w-0\">\n"
    "                              {/* Category pill + New badge */}\n"
    "                              <div className=\"flex items-center gap-2 mb-1 flex-wrap\">\n"
    "                                <span\n"
    "                                  className=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider\"\n"
    "                                  style={{ background: cfg.dotBg + '20', color: cfg.dotBg }}\n"
    "                                >\n"
    "                                  {cfg.icon}\n"
    "                                  {cfg.label}\n"
    "                                </span>\n"
    "                                {isNew && (\n"
    "                                  <span className=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white\" style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }}>\n"
    "                                    <span className=\"w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse\" />\n"
    "                                    New\n"
    "                                  </span>\n"
    "                                )}\n"
    "                              </div>\n"
    "\n"
    "                              <p className=\"text-[13px] font-semibold text-text-primary leading-snug\">{activity.title}</p>\n"
    "                              <p className=\"text-[12px] text-text-secondary mt-1 leading-relaxed\">{activity.description}</p>\n"
    "                            </div>\n"
    "\n"
    "                            {/* Top-right: status badge + link arrow */}\n"
    "                            <div className=\"flex items-center gap-1.5 flex-shrink-0 ml-2 mt-0.5\">\n"
    "                              {activity.status !== 'neutral' && (\n"
    "                                <span\n"
    "                                  className=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider\"\n"
    "                                  style={{ background: stCfg.bg, color: stCfg.color }}\n"
    "                                >\n"
    "                                  {activity.status === 'success' && <RiCheckLine size={10} />}\n"
    "                                  {activity.status === 'error'   && <RiCloseLine size={10} />}\n"
    "                                  {activity.status === 'warning' && <RiAlertLine size={10} />}\n"
    "                                  {stCfg.label}\n"
    "                                </span>\n"
    "                              )}\n"
    "                              {activity.href && (\n"
    "                                <Link\n"
    "                                  href={activity.href}\n"
    "                                  className=\"opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-surface-sunken text-text-tertiary hover:text-accent transition-all\"\n"
    "                                >\n"
    "                                  <RiArrowRightSLine size={14} />\n"
    "                                </Link>\n"
    "                              )}\n"
    "                            </div>\n"
    "                          </div>\n"
    "                        </div>\n"
    "                      </div>\n"
    "                    </div>"
)

if old_card in content:
    content = content.replace(old_card, new_card, 1)
    changes.append('OK 3. Card restructured (gradient border, status top-right, click-dismiss)')
else:
    changes.append('FAIL 3. Card section not found - dumping context:')
    idx = content.find('RIGHT: content card')
    if idx >= 0:
        changes.append(repr(content[idx:idx+300]))

# 4. Load more button
old_btn = (
    "                    className=\"inline-flex items-center gap-2 text-[12px] font-medium "
    "text-text-secondary hover:text-accent border border-border-default hover:border-accent/40 "
    "bg-surface hover:bg-surface-sunken px-4 py-2 rounded-xl transition-colors shadow-sm\""
)
new_btn = (
    "                    className=\"inline-flex items-center gap-2 h-12 text-[12px] font-medium "
    "text-text-secondary hover:text-text-primary border border-border-subtle px-5 rounded-xl transition-all\"\n"
    "                    style={{ background: 'linear-gradient(45deg, rgba(249,115,22,0.08), rgba(13,148,136,0.08), rgba(236,72,153,0.08))' }}"
)
if old_btn in content:
    content = content.replace(old_btn, new_btn, 1)
    changes.append('OK 4. Load more button: 48px + gradient')
else:
    changes.append('FAIL 4. Load more button not found')

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

for c in changes:
    print(c)
print(f'\nChars: {original_len} -> {len(content)}')
