'use client'

import { useState } from 'react'
import {
  RiGroupLine,
  RiUserAddLine,
  RiCloseLine,
  RiMailSendLine,
  RiShieldLine,
  RiUserLine,
  RiCheckLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'

type Role = 'admin' | 'member'

interface Member {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'invited'
  initials: string
}

const MOCK_MEMBERS: Member[] = [
  { id: '1', name: 'Jane Smith',    email: 'jane@acme.com',    role: 'admin',  status: 'active',  initials: 'JS' },
  { id: '2', name: 'Carlos Rivera', email: 'carlos@acme.com',  role: 'member', status: 'active',  initials: 'CR' },
  { id: '3', name: 'Pending Invite',email: 'new@acme.com',     role: 'member', status: 'invited', initials: '??' },
]

const ROLE_CONFIG: Record<Role, { label: string; icon: React.ReactNode; bg: string; color: string }> = {
  admin:  { label: 'Admin',       icon: <RiShieldLine size={11} />, bg: 'bg-amber-50',   color: 'text-amber-700' },
  member: { label: 'Team Member', icon: <RiUserLine   size={11} />, bg: 'bg-surface-sunken', color: 'text-text-secondary' },
}

export default function TeamPage() {
  const [members,     setMembers]     = useState<Member[]>(MOCK_MEMBERS)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole,  setInviteRole]  = useState<Role>('member')
  const [inviteSent,  setInviteSent]  = useState(false)

  function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    setMembers((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: 'Pending Invite',
        email: inviteEmail.trim(),
        role: inviteRole,
        status: 'invited',
        initials: '??',
      },
    ])
    setInviteEmail('')
    setInviteSent(true)
    setTimeout(() => setInviteSent(false), 3000)
  }

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Team Members</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Manage who has access to your workspace and their roles.
        </p>
      </div>

      {/* Invite form */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Send an email invitation to a new workspace member" side="right">
            <RiUserAddLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Invite a Team Member</h3>
        </div>
        <form onSubmit={handleInvite} className="px-6 py-5">
          <div className="flex gap-3">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@yourcompany.com"
              className="flex-1 rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as Role)}
              className="rounded-lg border border-border-default bg-surface px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            >
              <option value="member">Team Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
            >
              <RiMailSendLine size={14} />
              Send Invite
            </button>
          </div>
          {inviteSent && (
            <p className="mt-2 text-[12px] text-[var(--status-success)] flex items-center gap-1.5">
              <RiCheckLine size={12} /> Invitation sent.
            </p>
          )}
          <p className="mt-2 text-[11px] text-text-tertiary">
            They&apos;ll receive an email with a link to join your workspace.
          </p>
        </form>
      </section>

      {/* Members list */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tooltip content="All active members and pending invitations in this workspace" side="right">
              <RiGroupLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Members</h3>
          </div>
          <span className="text-[11px] text-text-tertiary">
            {members.filter((m) => m.status === 'active').length} active · {members.filter((m) => m.status === 'invited').length} pending
          </span>
        </div>
        <div className="divide-y divide-border-subtle">
          {members.map((member) => {
            const roleConf = ROLE_CONFIG[member.role]
            return (
              <div key={member.id} className="flex items-center gap-4 px-6 py-4">
                {/* Avatar */}
                <div className={[
                  'w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0',
                  member.status === 'invited'
                    ? 'bg-surface-sunken text-text-tertiary border border-dashed border-border-default'
                    : 'bg-gradient-to-br from-orange-400 to-pink-500 text-white',
                ].join(' ')}>
                  {member.initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-medium text-text-primary truncate">
                      {member.status === 'invited' ? member.email : member.name}
                    </p>
                    {member.status === 'invited' && (
                      <span className="text-[10px] font-medium bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-full flex-shrink-0">
                        Invited
                      </span>
                    )}
                  </div>
                  {member.status === 'active' && (
                    <p className="text-[11px] text-text-tertiary truncate">{member.email}</p>
                  )}
                </div>

                {/* Role badge */}
                <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${roleConf.bg} ${roleConf.color}`}>
                  {roleConf.icon}
                  {roleConf.label}
                </span>

                {/* Remove button */}
                <Tooltip content="Remove from workspace" side="left">
                  <button
                    type="button"
                    onClick={() => removeMember(member.id)}
                    className="w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center text-text-tertiary hover:text-[var(--status-error)] transition-colors flex-shrink-0"
                  >
                    <RiCloseLine size={14} />
                  </button>
                </Tooltip>
              </div>
            )
          })}
        </div>
      </section>

      {/* Role legend */}
      <section className="bg-surface-sunken rounded-xl border border-border-subtle p-5">
        <h4 className="text-[12px] font-semibold text-text-secondary mb-3">Role Permissions</h4>
        <div className="space-y-2.5 text-[12px] text-text-secondary">
          <div className="flex items-start gap-2">
            <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-0.5 ${ROLE_CONFIG.admin.bg} ${ROLE_CONFIG.admin.color}`}>
              <RiShieldLine size={10} /> Admin
            </span>
            <span>Full access — can create/edit/delete flows, manage integrations, invite members, and change billing.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-0.5 ${ROLE_CONFIG.member.bg} ${ROLE_CONFIG.member.color}`}>
              <RiUserLine size={10} /> Member
            </span>
            <span>Can view and run flows, view run history. Cannot change settings or billing.</span>
          </div>
        </div>
      </section>
    </div>
  )
}
