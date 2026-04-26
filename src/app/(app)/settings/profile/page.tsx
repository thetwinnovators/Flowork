'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/lib/auth/context'
import { RiUserLine, RiCameraLine, RiSaveLine, RiDeleteBinLine } from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'
import Image from 'next/image'
import { useToast } from '@/components/ui/Toast'

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

const ROLE_LABELS: Record<string, string> = {
  owner:   'Owner',
  admin:   'Administrator',
  member:  'Team Member',
  founder: 'Founder',
}

export default function ProfilePage() {
  const { user, fullName, role, isLoading } = useAuth()
  const { toast } = useToast()

  const [firstName,  setFirstName]  = useState('')
  const [lastName,   setLastName]   = useState('')
  const [phone,      setPhone]      = useState('')
  const [jobTitle,   setJobTitle]   = useState('')
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [avatarUrl,  setAvatarUrl]  = useState<string | null>(null)
  const [uploading,  setUploading]  = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Clean up object URL when component unmounts
  useEffect(() => {
    return () => { if (avatarUrl) URL.revokeObjectURL(avatarUrl) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function triggerFilePicker() {
    fileInputRef.current?.click()
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return
    // Revoke previous object URL to avoid memory leaks
    if (avatarUrl) URL.revokeObjectURL(avatarUrl)
    const url = URL.createObjectURL(file)
    setUploading(true)
    // Simulate a brief upload
    setTimeout(() => {
      setAvatarUrl(url)
      setUploading(false)
      toast('Profile photo updated', 'success')
    }, 600)
    // Reset input so the same file can be re-selected if needed
    e.target.value = ''
  }

  function removeAvatar() {
    if (avatarUrl) { URL.revokeObjectURL(avatarUrl); setAvatarUrl(null) }
  }

  useEffect(() => {
    if (fullName) {
      const parts = fullName.split(' ')
      setFirstName(parts[0] ?? '')
      setLastName(parts.slice(1).join(' '))
    }
  }, [fullName])

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaveStatus('saving')
    setTimeout(() => {
      setSaveStatus('saved')
      toast('Profile saved', 'success')
      setTimeout(() => setSaveStatus('idle'), 2500)
    }, 400)
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-32 text-sm text-text-secondary">Loading…</div>
  }

  const initials = [firstName[0], lastName[0]].filter(Boolean).join('').toUpperCase() || 'U'

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Profile</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Your account information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">

        {/* Avatar */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Your avatar shown across the workspace and in notifications" side="right">
              <RiUserLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Profile Photo</h3>
          </div>
          <div className="px-6 py-5 flex items-center gap-5">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            <div className="relative">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt="Profile photo"
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 via-pink-500 to-blue-500 flex items-center justify-center text-white text-[20px] font-bold select-none">
                  {uploading ? (
                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    initials
                  )}
                </div>
              )}
              <button
                type="button"
                title="Change profile photo"
                onClick={triggerFilePicker}
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-accent flex items-center justify-center shadow-sm hover:bg-accent-hover transition-colors"
              >
                {uploading
                  ? <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                  : <RiCameraLine size={12} className="text-white" />
                }
              </button>
            </div>

            <div>
              <p className="text-[13px] font-medium text-text-primary">{fullName ?? 'Your Name'}</p>
              <p className="text-[11px] text-text-tertiary mt-0.5">{user?.email}</p>
              <div className="flex items-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={triggerFilePicker}
                  disabled={uploading}
                  className="text-[11px] font-medium text-accent hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading…' : 'Upload photo'}
                </button>
                {avatarUrl && !uploading && (
                  <>
                    <span className="text-border-strong text-[10px]">·</span>
                    <button
                      type="button"
                      onClick={removeAvatar}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-text-tertiary hover:text-red-500 transition-colors"
                    >
                      <RiDeleteBinLine size={11} />
                      Remove
                    </button>
                  </>
                )}
              </div>
              <p className="text-[10px] text-text-tertiary mt-1">JPG, PNG or GIF · Max 5 MB</p>
            </div>
          </div>
        </section>

        {/* Name & Contact */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Your name, phone number, job title, and workspace role" side="right">
              <RiUserLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Personal Details</h3>
          </div>
          <div className="px-6 py-5 space-y-4">
            {/* First / Last name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jane"
                  className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Smith"
                  className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                />
              </div>
            </div>

            {/* Email — read only */}
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Email Address
              </label>
              <input
                type="email"
                readOnly
                value={user?.email ?? ''}
                className="w-full rounded-lg border border-[rgba(23,127,134,0.2)] bg-[rgba(23,127,134,0.05)] px-3.5 py-2.5 text-sm text-text-primary cursor-default"
              />
              <p className="mt-1 text-[11px] text-text-tertiary">
                Email address cannot be changed here. Contact support if you need to update it.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
              <p className="mt-1 text-[11px] text-text-tertiary">
                Used for SMS alerts and two-factor authentication.
              </p>
            </div>

            {/* Job Title */}
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Operations Manager"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
            </div>

            {/* Role — read only */}
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Role
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 rounded-lg border border-[rgba(23,127,134,0.2)] bg-[rgba(23,127,134,0.05)] px-3.5 py-2.5 text-sm text-text-primary cursor-default">
                  {ROLE_LABELS[role ?? 'member'] ?? role}
                </div>
                <span className="text-[11px] text-text-tertiary">Platform role</span>
              </div>
            </div>
          </div>
        </section>

        {/* Save */}
        <div className="flex items-center justify-between gap-4">
          <div>
            {saveStatus === 'saved' && (
              <p className="text-sm font-medium text-[var(--status-success)]">Changes saved.</p>
            )}
          </div>
          <button
            type="submit"
            disabled={saveStatus === 'saving'}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <RiSaveLine size={14} />
            {saveStatus === 'saving' ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  )
}
