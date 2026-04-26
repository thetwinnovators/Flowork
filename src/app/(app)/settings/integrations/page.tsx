'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/context'
import {
  RiPlugLine,
  RiCheckLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiShieldCheckLine,
  RiRefreshLine,
  RiKey2Line,
  RiArrowRightSLine,
  RiMailLine,
  RiTimeLine,
  RiAlarmWarningLine,
  RiSearchLine,
  RiAddCircleLine,
} from '@remixicon/react'

// ─── Brand logo helpers ──────────────────────────────────────────────────────

function BrandIcon({ children, bg = 'transparent' }: { children: React.ReactNode; bg?: string }) {
  return (
    <svg width="32" height="32" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      {bg !== 'transparent' && <rect width="32" height="32" rx="4" fill={bg} />}
      {children}
    </svg>
  )
}

// Individual brand SVGs
// eslint-disable-next-line @next/next/no-img-element
const ResendLogo = () => <img src="/logos/resend.svg" alt="Resend" width={32} height={32} style={{ objectFit: 'contain' }} />
// eslint-disable-next-line @next/next/no-img-element
const GmailLogo = () => <img src="/logos/gmail.svg" alt="Gmail" width={32} height={32} style={{ objectFit: 'contain' }} />
// eslint-disable-next-line @next/next/no-img-element
const SendGridLogo = () => <img src="/logos/sendgrid.png" alt="SendGrid" width={32} height={32} style={{ objectFit: 'contain' }} />
const GoogleCalendarLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#4285F4" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.316 5.684H24v12.632h-5.684V5.684zM5.684 24h12.632v-5.684H5.684V24zM18.316 5.684V0H1.895A1.894 1.894 0 0 0 0 1.895v16.421h5.684V5.684h12.632zm-7.207 6.25v-.065c.272-.144.5-.349.687-.617s.279-.595.279-.982c0-.379-.099-.72-.3-1.025a2.05 2.05 0 0 0-.832-.714 2.703 2.703 0 0 0-1.197-.257c-.6 0-1.094.156-1.481.467-.386.311-.65.671-.793 1.078l1.085.452c.086-.249.224-.461.413-.633.189-.172.445-.257.767-.257.33 0 .602.088.816.264a.86.86 0 0 1 .322.703c0 .33-.12.589-.36.778-.24.19-.535.284-.886.284h-.567v1.085h.633c.407 0 .748.109 1.02.327.272.218.407.499.407.843 0 .336-.129.614-.387.832s-.565.327-.924.327c-.351 0-.651-.103-.897-.311-.248-.208-.422-.502-.521-.881l-1.096.452c.178.616.505 1.082.977 1.401.472.319.984.478 1.538.477a2.84 2.84 0 0 0 1.293-.291c.382-.193.684-.458.902-.794.218-.336.327-.72.327-1.149 0-.429-.115-.797-.344-1.105a2.067 2.067 0 0 0-.881-.689zm2.093-1.931l.602.913L15 10.045v5.744h1.187V8.446h-.827l-2.158 1.557zM22.105 0h-3.289v5.184H24V1.895A1.894 1.894 0 0 0 22.105 0zm-3.289 23.5l4.684-4.684h-4.684V23.5zM0 22.105C0 23.152.848 24 1.895 24h3.289v-5.184H0v3.289z"/>
  </svg>
)
// eslint-disable-next-line @next/next/no-img-element
const OutlookLogo = () => <img src="/logos/Microsoft_Outlook.svg" alt="Outlook" width={32} height={32} style={{ objectFit: 'contain' }} />
const HubSpotLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#FF7A59" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z"/>
  </svg>
)
const SalesforceLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <path d="M8.3 5.2a3 3 0 0 1 5.2 1c.3-.1.6-.2 1-.2a2.5 2.5 0 0 1 2.3 3.4A2 2 0 0 1 15 13H5.5a2.5 2.5 0 0 1-.5-5 3 3 0 0 1 3.3-2.8z" fill="#00A1E0"/>
  </svg>
)
const MondayLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <rect width="32" height="32" rx="4" fill="#1F1F1F"/>
    <circle cx="5.5" cy="10" r="2.5" fill="#FF3D57"/>
    <circle cx="10" cy="10" r="2.5" fill="#FFCB00"/>
    <circle cx="14.5" cy="10" r="2.5" fill="#00CA72"/>
  </svg>
)
const QuickBooksLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#2CA01C" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm.642 4.1335c.9554 0 1.7296.776 1.7296 1.7332v9.0667h1.6c1.614 0 2.9275-1.3156 2.9275-2.933 0-1.6173-1.3136-2.9333-2.9276-2.9333h-.6654V7.3334h.6654c2.5722 0 4.6577 2.0897 4.6577 4.667 0 2.5774-2.0855 4.6666-4.6577 4.6666H12.642zM7.9837 7.333h3.3291v12.533c-.9555 0-1.73-.7759-1.73-1.7332V9.0662H7.9837c-1.6146 0-2.9277 1.316-2.9277 2.9334 0 1.6175 1.3131 2.9333 2.9277 2.9333h.6654v1.7332h-.6654c-2.5725 0-4.6577-2.0892-4.6577-4.6665 0-2.5771 2.0852-4.6666 4.6577-4.6666Z"/>
  </svg>
)
const XeroLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <rect width="32" height="32" rx="10" fill="#1AB4D7"/>
    <path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)
const SlackLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <path d="M7.5 2.5A1.5 1.5 0 0 0 6 4v3h3V4a1.5 1.5 0 0 0-1.5-1.5z" fill="#E01E5A"/>
    <path d="M6 9.5H2.5A1.5 1.5 0 0 0 1 11a1.5 1.5 0 0 0 1.5 1.5H6V9.5z" fill="#E01E5A"/>
    <path d="M12.5 2.5A1.5 1.5 0 0 1 14 4v3h-3V4a1.5 1.5 0 0 1 1.5-1.5z" fill="#2EB67D"/>
    <path d="M14 9.5h3.5A1.5 1.5 0 0 1 19 11a1.5 1.5 0 0 1-1.5 1.5H14V9.5z" fill="#2EB67D"/>
    <path d="M17.5 7.5A1.5 1.5 0 0 0 16 6h-3v3h3a1.5 1.5 0 0 0 1.5-1.5z" fill="#ECB22E"/>
    <path d="M10.5 14h-3v3A1.5 1.5 0 0 0 9 18.5a1.5 1.5 0 0 0 1.5-1.5V14z" fill="#ECB22E"/>
    <path d="M2.5 12.5A1.5 1.5 0 0 0 4 14h3v-3H4a1.5 1.5 0 0 0-1.5 1.5z" fill="#36C5F0"/>
    <path d="M9.5 6H6.5v3h3V6z" fill="#E01E5A"/>
    <path d="M13.5 6h-3v3h3V6z" fill="#ECB22E" opacity="0"/>
    <path d="M10.5 6v3h-3v3h3v3h3v-3h-3V9h3V6h-3z" fill="none"/>
    <path d="M9.5 10H6.5v3h3v-3z" fill="#36C5F0"/>
    <path d="M13.5 10h-3v3h3v-3z" fill="#2EB67D"/>
    <path d="M9.5 14h-3v-1.5A1.5 1.5 0 0 1 8 11h1.5v3z" fill="#ECB22E"/>
  </svg>
)
const TeamsLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <rect width="32" height="32" rx="4" fill="#5059C9"/>
    <path d="M13 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm2 1h-3a3 3 0 0 1 3 3v3h3v-3a3 3 0 0 0-3-3z" fill="white" opacity="0.8"/>
    <circle cx="8" cy="6" r="2.5" fill="white"/>
    <rect x="3" y="9.5" width="10" height="8" rx="2" fill="white"/>
    <path d="M6 13.5h4M8 11.5v4" stroke="#5059C9" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
)
const TwilioLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <rect width="32" height="32" rx="10" fill="#F22F46"/>
    <circle cx="7.5" cy="7.5" r="1.5" fill="white"/>
    <circle cx="12.5" cy="7.5" r="1.5" fill="white"/>
    <circle cx="7.5" cy="12.5" r="1.5" fill="white"/>
    <circle cx="12.5" cy="12.5" r="1.5" fill="white"/>
  </svg>
)
// eslint-disable-next-line @next/next/no-img-element
const DocuSignLogo = () => <img src="/logos/docusign.png" alt="DocuSign" width={32} height={32} style={{ objectFit: 'contain' }} />
// eslint-disable-next-line @next/next/no-img-element
const GoogleDriveLogo = () => <img src="/logos/google-drive.svg" alt="Google Drive" width={32} height={32} />
const OneDriveLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <path d="M12.3 8.2a4 4 0 0 0-7.5 1.3A3 3 0 0 0 4 15h5L12.3 8.2z" fill="#0364B8"/>
    <path d="M12.3 8.2A3.5 3.5 0 0 1 19 11a3 3 0 0 1-.5 5.5H9L12.3 8.2z" fill="#0078D4"/>
    <path d="M4 15h15a0 0 0 0 0 0 0H4a0 0 0 0 0 0 0z" fill="#50D9FF" opacity="0.5"/>
  </svg>
)
const SupabaseLogo = () => (
  <svg width="32" height="32" viewBox="0 0 20 20" fill="none">
    <path d="M10 2L3 11.5h7V18l7-9.5h-7V2z" fill="#3ECF8E"/>
  </svg>
)
const LinkedInLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#0A66C2" xmlns="http://www.w3.org/2000/svg">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)
const FacebookLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
)
const InstagramLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FED373"/>
        <stop offset="25%" stopColor="#F15245"/>
        <stop offset="50%" stopColor="#D92E7F"/>
        <stop offset="75%" stopColor="#9B36B7"/>
        <stop offset="100%" stopColor="#515ECF"/>
      </linearGradient>
    </defs>
    <path fill="url(#ig-grad)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
  </svg>
)
const TikTokLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#000000" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/>
  </svg>
)
const RedditLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#FF4500" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
  </svg>
)

// ── Small-biz / solo-entrepreneur logos ────────────────────────────────────────
const GoogleSheetsLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0H4a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6L14 0z" fill="#23A566"/>
    <path d="M14 0v6h6L14 0z" fill="#1C8C57"/>
    <rect x="6" y="10" width="12" height="1.5" rx=".5" fill="white" opacity=".9"/>
    <rect x="6" y="13" width="12" height="1.5" rx=".5" fill="white" opacity=".9"/>
    <rect x="6" y="16" width="8" height="1.5" rx=".5" fill="white" opacity=".9"/>
    <line x1="11" y1="10" x2="11" y2="18" stroke="white" strokeWidth=".8" opacity=".6"/>
  </svg>
)
const NotionLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#fff" stroke="#E5E5E5"/>
    <path d="M6 5.5h8.5l3 3.5V19H6V5.5z" fill="#fff" stroke="#1a1a1a" strokeWidth="1.2"/>
    <path d="M14.5 5.5v3.5H18" stroke="#1a1a1a" strokeWidth="1.2" fill="none"/>
    <rect x="8" y="10" width="7" height="1" rx=".5" fill="#1a1a1a"/>
    <rect x="8" y="12.5" width="5" height="1" rx=".5" fill="#1a1a1a"/>
    <rect x="8" y="15" width="6" height="1" rx=".5" fill="#1a1a1a"/>
  </svg>
)
const AirtableLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="8" height="8" rx="2" fill="#FCB400"/>
    <rect x="13" y="3" width="8" height="8" rx="2" fill="#18BFFF"/>
    <rect x="3" y="13" width="8" height="8" rx="2" fill="#F82B60"/>
    <rect x="13" y="13" width="8" height="8" rx="2" fill="#20C933"/>
  </svg>
)
const DropboxLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#0061FF" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3L1 6.5l5 3.5 5-3.5L6 3zm12 0l-5 3.5 5 3.5 5-3.5L18 3zM1 13.5L6 17l5-3.5-5-3.5-5 3.5zm17-3.5l-5 3.5L18 17l5-3.5-5-3.5zM6 18l5 3.5L16 18l-5-3.5L6 18z"/>
  </svg>
)
const ShopifyLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#95BF47" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.337 3.418s-.146-.012-.38-.012c-.2 0-.46.055-.75.16-.448-1.29-1.24-2.478-2.63-2.478h-.12C11.09.43 10.583 0 9.997 0c-3.23 0-4.78 4.03-5.268 6.08l-2.27.704c-.703.22-.724.242-.815.906L.138 21.44l12.47 2.334L20 22.1 15.337 3.418zM12.18 3.96c-.577.18-1.218.377-1.86.576.178-.68.52-1.36.978-1.81.162-.154.39-.327.65-.433.256.62.268 1.47.232 1.667zm-2.168-2.777c.21 0 .39.045.547.13-.24.126-.48.317-.7.554-.572.614-.994 1.567-1.168 2.486-.534.165-1.065.33-1.57.487.44-1.506 1.49-3.657 2.89-3.657zm2.664 13.634s-.74-.4-1.65-.4c-1.337 0-1.4.84-1.4 1.053 0 1.156 3.01 1.598 3.01 4.303 0 2.13-1.35 3.5-3.17 3.5-2.187 0-3.3-1.363-3.3-1.363l.585-1.93s1.147.984 2.116.984c.633 0 .888-.498.888-.86 0-1.5-2.47-1.568-2.47-4.046 0-2.08 1.494-4.097 4.506-4.097 1.163 0 1.74.333 1.74.333l-.855 2.523z"/>
  </svg>
)
const SquareLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#000"/>
    <rect x="6" y="6" width="12" height="12" rx="2" fill="white"/>
  </svg>
)
const EtsyLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#F56400" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.8 1C5.5 1 2 5.2 2 10.3v3.4C2 18.8 5.5 23 9.8 23h4.4c4.3 0 7.8-4.2 7.8-9.3v-3.4C22 5.2 18.5 1 14.2 1H9.8zm1.45 5.2l.1 2.8H9.3v2h1.9l.1 1.8H9.3v2.2h2.2l-.1 2.8H7v-11.6h4.25z"/>
  </svg>
)
const WooCommerceLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#7F54B3"/>
    <path d="M2 7h20v10H2z" fill="#7F54B3"/>
    <path d="M3 8.5h18v7H3z" fill="white" opacity=".15"/>
    <circle cx="8" cy="12" r="1.8" fill="white"/>
    <path d="M8 10.2l1.5 3.6L10.8 10l1.3 3.8 1.5-3.8 1.5 3.8 1.3-3.6" stroke="white" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
  </svg>
)
const MailchimpLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#FFE01B"/>
    <ellipse cx="12" cy="10" rx="5" ry="4" fill="#241C15"/>
    <ellipse cx="12" cy="10" rx="3.5" ry="2.8" fill="#FFE01B"/>
    <circle cx="10.2" cy="9.5" r=".7" fill="#241C15"/>
    <circle cx="13.8" cy="9.5" r=".7" fill="#241C15"/>
    <path d="M10.5 11c.4.6 1 1 1.5 1s1.1-.4 1.5-1" stroke="#241C15" strokeWidth=".8" strokeLinecap="round" fill="none"/>
    <path d="M12 14v3M9 17h6" stroke="#241C15" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
)
const ConstantContactLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#1B75BB"/>
    <path d="M12 5C8.13 5 5 8.13 5 12s3.13 7 7 7 7-3.13 7-7-3.13-7-7-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="white"/>
    <path d="M14.5 10.5a2.5 2.5 0 0 0-5 0v3a2.5 2.5 0 0 0 5 0" stroke="white" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
  </svg>
)
const TypeformLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#262627"/>
    <rect x="5" y="7" width="14" height="2" rx="1" fill="#0AECBF"/>
    <rect x="5" y="11" width="10" height="2" rx="1" fill="white" opacity=".7"/>
    <rect x="5" y="15" width="7" height="2" rx="1" fill="white" opacity=".4"/>
  </svg>
)
const JotFormLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#FF6100"/>
    <rect x="5" y="7" width="14" height="2.5" rx="1.2" fill="white"/>
    <rect x="5" y="11.5" width="9" height="2.5" rx="1.2" fill="white" opacity=".7"/>
    <rect x="5" y="16" width="11" height="2.5" rx="1.2" fill="white" opacity=".5"/>
  </svg>
)
const WaveLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#0FA3B1"/>
    <path d="M3 14c1-2 2-4 3-3s1.5 3 2.5 3 2-3 3-4 2 2 3 2 1.5-1 2.5-1l2 2" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
    <path d="M3 10h18" stroke="white" strokeWidth=".8" opacity=".4"/>
  </svg>
)
const FreshBooksLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#1FA847"/>
    <path d="M7 18V9a4 4 0 0 1 4-4h2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    <path d="M6 13h7" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)
const GustoLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="12" fill="#F45D48"/>
    <path d="M12 7a5 5 0 0 1 5 5h-2.5A2.5 2.5 0 0 0 12 9.5V7z" fill="white"/>
    <path d="M7 12a5 5 0 0 0 10 0h-2.5a2.5 2.5 0 0 1-5 0H7z" fill="white"/>
    <circle cx="12" cy="12" r="1.5" fill="white"/>
  </svg>
)
const WhatsAppLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="#25D366" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
  </svg>
)
const CalendlyLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#006BFF"/>
    <rect x="5" y="8" width="14" height="11" rx="2" fill="none" stroke="white" strokeWidth="1.5"/>
    <path d="M5 11h14" stroke="white" strokeWidth="1.2"/>
    <rect x="8" y="5" width="2" height="4" rx="1" fill="white"/>
    <rect x="14" y="5" width="2" height="4" rx="1" fill="white"/>
    <rect x="8" y="13" width="3" height="3" rx=".8" fill="white"/>
  </svg>
)

const AppleMailLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="5" fill="#1C8BF5"/>
    <rect x="4" y="7" width="16" height="11" rx="2" fill="white" opacity=".95"/>
    <path d="M4 9l8 5.5L20 9" stroke="#1C8BF5" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
  </svg>
)
// eslint-disable-next-line @next/next/no-img-element
const YahooMailLogo = () => <img src="/logos/yahoo-mail.png" alt="Yahoo Mail" width={32} height={32} style={{ objectFit: 'contain' }} />

// ─── Letter icon (placeholder for catalog apps without logos) ─────────────────

const LETTER_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-teal-100 text-teal-700',
  'bg-rose-100 text-rose-700',
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-orange-100 text-orange-700',
]
function LetterIcon({ name, size = 32 }: { name: string; size?: number }) {
  const idx = name.charCodeAt(0) % LETTER_COLORS.length
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg font-bold flex-shrink-0 ${LETTER_COLORS[idx]}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.44) }}
    >
      {name[0].toUpperCase()}
    </span>
  )
}

// ─── Integration definitions ─────────────────────────────────────────────────

type IntegrationCategory = 'email' | 'calendar' | 'crm' | 'accounting' | 'mcp' | 'communication' | 'storage' | 'payment' | 'social' | 'productivity' | 'ecommerce' | 'marketing' | 'forms' | 'payroll'
type Difficulty = 'quick' | 'moderate' | 'advanced'

interface Integration {
  id: string
  name: string
  description: string
  category: IntegrationCategory
  icon: React.ReactNode
  status: 'connected' | 'not_connected' | 'error'
  difficulty: Difficulty
  fields: { key: string; label: string; type: 'text' | 'password' | 'select'; placeholder: string; options?: string[]; helpText?: string; credUrl?: string; credUrlLabel?: string }[]
  docsUrl?: string
  /** Days until key rotation is due. Negative = overdue. Only set on connected integrations. */
  rotationDueDays?: number
}

const INTEGRATIONS: Integration[] = [
  {
    id: 'resend',
    name: 'Resend',
    description: 'Transactional email provider for sending invoices, notifications, and reminders. This is the default email provider for Flowerk.io.',
    category: 'email',
    icon: <ResendLogo />,
    status: 'connected',
    difficulty: 'quick',
    rotationDueDays: -4,
    fields: [
      { key: 'api_key', label: 'API Key', type: 'password', placeholder: 're_xxxxxxxxxxxx', helpText: 'Find this in your Resend dashboard under API Keys.' },
      { key: 'from_domain', label: 'Sending Domain', type: 'text', placeholder: 'flowstate.io', helpText: 'The verified domain emails will be sent from.' },
      { key: 'from_name', label: 'Default Sender Name', type: 'text', placeholder: 'Flowerk.io' },
    ],
    docsUrl: 'https://resend.com/docs',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Send emails directly from your Google Workspace or personal Gmail account. Ideal for teams already using Google.',
    category: 'email',
    icon: <GmailLogo />,
    status: 'connected',
    difficulty: 'quick',
    rotationDueDays: 60,
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID',  type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',    type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
    docsUrl: 'https://developers.google.com/gmail/api',
  },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    description: 'Alternative email provider by Twilio. Use this if your organization already has a SendGrid account.',
    category: 'email',
    icon: <SendGridLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'api_key', label: 'API Key', type: 'password', placeholder: 'SG.xxxxxxxxxxxx' },
      { key: 'from_email', label: 'Verified Sender Email', type: 'text', placeholder: 'billing@yourcompany.com' },
    ],
    docsUrl: 'https://docs.sendgrid.com',
  },
  {
    id: 'smtp',
    name: 'Custom SMTP',
    description: 'Connect any email provider using standard SMTP credentials. Works with Gmail, Outlook, Yahoo, and custom mail servers.',
    category: 'email',
    icon: <RiMailLine size={20} className="text-text-secondary" />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'host', label: 'SMTP Host', type: 'text', placeholder: 'smtp.gmail.com' },
      { key: 'port', label: 'Port', type: 'text', placeholder: '587' },
      { key: 'username', label: 'Username', type: 'text', placeholder: 'your@gmail.com' },
      { key: 'password', label: 'Password', type: 'password', placeholder: 'App password or SMTP password' },
      { key: 'encryption', label: 'Encryption', type: 'select', placeholder: 'TLS', options: ['TLS (recommended)', 'SSL', 'None'] },
    ],
  },
  {
    id: 'outlook',
    name: 'Outlook / Microsoft 365',
    description: 'Send and receive emails through your Outlook or Microsoft 365 account. Ideal for businesses running on the Microsoft ecosystem.',
    category: 'email',
    icon: <OutlookLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'tenant_id',     label: 'Azure Tenant ID',          type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', helpText: 'Find this in the Azure Active Directory overview page.', credUrl: 'https://portal.azure.com', credUrlLabel: 'Azure Portal' },
      { key: 'client_id',     label: 'Application (Client) ID',  type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { key: 'client_secret', label: 'Client Secret',            type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Create a new client secret under App Registrations → Certificates & Secrets.' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview',
  },
  {
    id: 'apple_mail',
    name: 'Apple Mail (iCloud)',
    description: 'Send emails through your iCloud account. Works best for personal or small business users on Apple devices.',
    category: 'email',
    icon: <AppleMailLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'apple_id',      label: 'Apple ID (email)',      type: 'text',     placeholder: 'you@icloud.com' },
      { key: 'app_password',  label: 'App-Specific Password', type: 'password', placeholder: 'xxxx-xxxx-xxxx-xxxx', helpText: 'Your main Apple ID password won\'t work here. Generate an app-specific password at appleid.apple.com.', credUrl: 'https://appleid.apple.com', credUrlLabel: 'Apple ID' },
    ],
    docsUrl: 'https://support.apple.com/en-us/102654',
  },
  {
    id: 'yahoo',
    name: 'Yahoo Mail',
    description: 'Connect your Yahoo Mail account to send automated emails directly from your flows.',
    category: 'email',
    icon: <YahooMailLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'email',         label: 'Yahoo Email Address', type: 'text',     placeholder: 'you@yahoo.com' },
      { key: 'app_password',  label: 'App Password',        type: 'password', placeholder: 'xxxx xxxx xxxx xxxx', helpText: 'Standard passwords won\'t work. Generate an app password from Yahoo Account Security settings.', credUrl: 'https://login.yahoo.com/myaccount/security/', credUrlLabel: 'Yahoo Security' },
    ],
    docsUrl: 'https://help.yahoo.com/kb/generate-third-party-passwords-sln15241.html',
  },
  {
    id: 'anthropic',
    name: 'Claude AI (Anthropic)',
    description: 'AI-powered document classification, form field mapping, and error analysis. Claude is used in advisory mode only — it never submits data to external portals.',
    category: 'mcp',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3.5l-4.894 17L9.5 12.5 2 10l14.5-6.5zm-3.268 5.232L7.5 11l3.5 1.5 2.732-3.768z"/></svg>,
    status: 'connected',
    difficulty: 'quick',
    rotationDueDays: 14,
    fields: [
      { key: 'api_key', label: 'API Key', type: 'password', placeholder: 'sk-ant-xxxxxxxxxxxx', helpText: 'Get your key from console.anthropic.com' },
      { key: 'model', label: 'Model', type: 'select', placeholder: 'Claude Sonnet 4', options: ['Claude Sonnet 4 (recommended)', 'Claude Haiku', 'Claude Opus'] },
      { key: 'max_tokens', label: 'Max Tokens per Request', type: 'text', placeholder: '4096' },
    ],
    docsUrl: 'https://docs.anthropic.com',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Payment processing for subscription billing and invoice payments. Required for billing and plan management.',
    category: 'payment',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="#635BFF" xmlns="http://www.w3.org/2000/svg"><path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"/></svg>,
    status: 'connected',
    difficulty: 'moderate',
    rotationDueDays: 7,
    fields: [
      { key: 'secret_key', label: 'Secret Key', type: 'password', placeholder: 'sk_live_xxxxxxxxxxxx' },
      { key: 'publishable_key', label: 'Publishable Key', type: 'text', placeholder: 'pk_live_xxxxxxxxxxxx' },
      { key: 'webhook_secret', label: 'Webhook Signing Secret', type: 'password', placeholder: 'whsec_xxxxxxxxxxxx', helpText: 'Required for processing subscription events.' },
    ],
    docsUrl: 'https://stripe.com/docs',
  },
  {
    id: 'supabase-storage',
    name: 'Supabase Storage',
    description: 'File storage for uploaded documents, generated PDFs, and browser automation screenshots. Automatically configured with your Supabase project.',
    category: 'storage',
    icon: <SupabaseLogo />,
    status: 'connected',
    difficulty: 'quick',
    fields: [
      { key: 'url', label: 'Project URL', type: 'text', placeholder: 'https://xxx.supabase.co' },
      { key: 'service_key', label: 'Service Role Key', type: 'password', placeholder: 'eyJxxxxxxxxxxxx' },
      { key: 'bucket', label: 'Default Bucket', type: 'text', placeholder: 'uploads' },
    ],
  },

  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Accept PayPal payments and send invoices. Automate payment confirmations, refunds, and payout notifications in your flows.',
    category: 'payment',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 2.79A.859.859 0 0 1 5.79 2h7.824c2.715 0 4.698.97 5.535 2.732.77 1.62.535 3.528-.642 5.33-.016.025-.031.05-.048.073C17.3 12.018 15.47 13 13.007 13H9.893a.859.859 0 0 0-.848.72l-.972 6.093a.64.64 0 0 1-.632.524H7.076zm10.56-13.4c-.023.143-.05.287-.08.432-.978 5.017-4.323 6.752-8.595 6.752H6.93a1.057 1.057 0 0 0-1.044.893L4.6 23h3.378a.748.748 0 0 0 .738-.632l.03-.162.587-3.72.038-.205a.748.748 0 0 1 .739-.633h.464c3.013 0 5.372-1.224 6.061-4.764.289-1.479.14-2.714-.61-3.584a2.978 2.978 0 0 0-.849-.603z"/></svg>,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'client_id', label: 'Client ID', type: 'text', placeholder: 'AxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxI', helpText: 'From your PayPal Developer dashboard under My Apps & Credentials.' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'Exxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'environment', label: 'Environment', type: 'select', placeholder: 'Live', options: ['Live (Production)', 'Sandbox (Testing)'], helpText: 'Use Sandbox to test your integration before going live.' },
      { key: 'webhook_id', label: 'Webhook ID (optional)', type: 'text', placeholder: 'xxxxxxxxxxxx', helpText: 'Required to receive real-time payment events like completed payments and refunds.' },
    ],
    docsUrl: 'https://developer.paypal.com/api/rest/',
  },

  // ── Calendar ─────────────────────────────────────────────────────────────────
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sync flow deadlines, schedule automated reminders, and create calendar events when flows trigger. Ideal for appointment-based workflows.',
    category: 'calendar',
    icon: <GoogleCalendarLogo />,
    status: 'connected',
    rotationDueDays: 45,
    difficulty: 'moderate',
    fields: [
      { key: 'auth_method', label: 'Authentication', type: 'select', placeholder: 'OAuth 2.0', options: ['OAuth 2.0 (recommended)', 'Service Account'], helpText: 'OAuth lets users authorize their own calendars. Service Account is for a shared org calendar.' },
      { key: 'client_id', label: 'Client ID', type: 'text', placeholder: 'xxxx.apps.googleusercontent.com' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'GOCSPX-xxxxxxxxxxxx' },
      { key: 'calendar_id', label: 'Default Calendar', type: 'text', placeholder: 'primary', helpText: 'Use "primary" for the main calendar or a specific calendar ID.' },
    ],
    docsUrl: 'https://developers.google.com/calendar/api',
  },
  {
    id: 'outlook-calendar',
    name: 'Microsoft Outlook Calendar',
    description: 'Connect Outlook/Microsoft 365 calendars for scheduling, deadline tracking, and automated meeting creation within your flows.',
    category: 'calendar',
    icon: <OutlookLogo />,
    status: 'not_connected',
    difficulty: 'advanced',
    fields: [
      { key: 'tenant_id', label: 'Azure Tenant ID', type: 'text', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { key: 'client_id', label: 'Application (Client) ID', type: 'text', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/graph/api/resources/calendar',
  },

  // ── CRM ──────────────────────────────────────────────────────────────────────
  {
    id: 'hubspot',
    name: 'HubSpot CRM',
    description: 'Sync contacts, create deals, and trigger flows from HubSpot events. Automatically update CRM records when flows complete.',
    category: 'crm',
    icon: <HubSpotLogo />,
    status: 'connected',
    rotationDueDays: 25,
    difficulty: 'quick',
    fields: [
      { key: 'api_key', label: 'Private App Token', type: 'password', placeholder: 'pat-xxxxxxxxxxxx', helpText: 'Create a private app in HubSpot > Settings > Integrations > Private Apps.' },
      { key: 'portal_id', label: 'Portal ID', type: 'text', placeholder: '12345678' },
    ],
    docsUrl: 'https://developers.hubspot.com/docs/api',
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Connect Salesforce for lead management, opportunity tracking, and automated record updates from your automation flows.',
    category: 'crm',
    icon: <SalesforceLogo />,
    status: 'not_connected',
    difficulty: 'advanced',
    fields: [
      { key: 'instance_url', label: 'Instance URL', type: 'text', placeholder: 'https://yourorg.my.salesforce.com' },
      { key: 'client_id', label: 'Connected App Client ID', type: 'text', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'username', label: 'API Username', type: 'text', placeholder: 'api-user@yourorg.com' },
    ],
    docsUrl: 'https://developer.salesforce.com/docs',
  },
  {
    id: 'monday',
    name: 'Monday.com',
    description: 'Create items, update statuses, and trigger flows from board activity. Use Monday.com as a project hub — Flowerk.io keeps it in sync automatically.',
    category: 'crm',
    icon: <MondayLogo />,
    status: 'connected',
    difficulty: 'quick',
    rotationDueDays: 32,
    fields: [
      { key: 'api_token', label: 'API Token', type: 'password', placeholder: 'eyJhbGciOi...', helpText: 'Find your token in Monday.com > Profile > Developers > My Access Tokens.' },
      { key: 'default_board_id', label: 'Default Board ID (optional)', type: 'text', placeholder: '1234567890', helpText: 'The board ID from your Monday.com board URL. Used as the default for new items.' },
    ],
    docsUrl: 'https://developer.monday.com/apps/docs',
  },

  // ── Accounting ───────────────────────────────────────────────────────────────
  {
    id: 'quickbooks',
    name: 'QuickBooks Online',
    description: 'Auto-post invoices, sync payments, and reconcile accounts. Essential for construction, property management, and professional services businesses.',
    category: 'accounting',
    icon: <QuickBooksLogo />,
    status: 'connected',
    difficulty: 'moderate',
    rotationDueDays: 52,
    fields: [
      { key: 'auth_method', label: 'Authentication', type: 'select', placeholder: 'OAuth 2.0', options: ['OAuth 2.0 (recommended)'], helpText: 'QuickBooks requires OAuth 2.0. You\'ll be redirected to Intuit to authorize.' },
      { key: 'client_id', label: 'Client ID', type: 'text', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'realm_id', label: 'Company ID (Realm ID)', type: 'text', placeholder: '123456789', helpText: 'Found in your QuickBooks URL after /app/' },
    ],
    docsUrl: 'https://developer.intuit.com/app/developer/qbo/docs',
  },
  {
    id: 'xero',
    name: 'Xero',
    description: 'Sync invoices, bills, and bank transactions with Xero. Automate accounts receivable and payable workflows.',
    category: 'accounting',
    icon: <XeroLogo />,
    status: 'connected',
    rotationDueDays: 38,
    difficulty: 'moderate',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developer.xero.com/app/manage',                                                             credUrlLabel: 'developer.xero.com/app/manage' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developer.xero.com/app/manage',                                                             credUrlLabel: 'developer.xero.com/app/manage' },
      { key: 'tenant_id',     label: 'Xero Tenant ID', type: 'text',    placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', credUrl: 'https://developer.xero.com/documentation/guides/oauth2/auth-flow/#xero-tenant-id', credUrlLabel: 'How to find your Tenant ID' },
    ],
    docsUrl: 'https://developer.xero.com/documentation',
  },

  // ── Communication ────────────────────────────────────────────────────────────
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send flow notifications, alerts, and approvals to Slack channels. Get real-time updates on automation activity.',
    category: 'communication',
    icon: <SlackLogo />,
    status: 'connected',
    rotationDueDays: 55,
    difficulty: 'quick',
    fields: [
      { key: 'webhook_url', label: 'Incoming Webhook URL', type: 'text', placeholder: 'https://hooks.slack.com/services/T.../B.../xxxx', helpText: 'Create an incoming webhook in your Slack workspace settings.' },
      { key: 'default_channel', label: 'Default Channel', type: 'text', placeholder: '#automation-alerts' },
      { key: 'bot_token', label: 'Bot Token (optional)', type: 'password', placeholder: 'xoxb-xxxxxxxxxxxx', helpText: 'Required for interactive messages and approval buttons.' },
    ],
    docsUrl: 'https://api.slack.com/messaging/webhooks',
  },
  {
    id: 'ms-teams',
    name: 'Microsoft Teams',
    description: 'Post flow updates and approval requests to Teams channels. Integrates with your Microsoft 365 workspace.',
    category: 'communication',
    icon: <TeamsLogo />,
    status: 'connected',
    rotationDueDays: 62,
    difficulty: 'quick',
    fields: [
      { key: 'webhook_url', label: 'Incoming Webhook URL', type: 'text', placeholder: 'https://outlook.office.com/webhook/...', helpText: 'Add an Incoming Webhook connector to your Teams channel.' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors',
  },
  {
    id: 'twilio',
    name: 'Twilio SMS',
    description: 'Send SMS notifications for urgent alerts, appointment reminders, and two-factor authentication in your flows.',
    category: 'communication',
    icon: <TwilioLogo />,
    status: 'connected',
    rotationDueDays: 18,
    difficulty: 'moderate',
    fields: [
      { key: 'account_sid', label: 'Account SID', type: 'text', placeholder: 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'auth_token', label: 'Auth Token', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'from_number', label: 'From Phone Number', type: 'text', placeholder: '+15551234567', helpText: 'A Twilio phone number you own.' },
    ],
    docsUrl: 'https://www.twilio.com/docs/sms',
  },

  // ── Document & E-Signature ───────────────────────────────────────────────────
  {
    id: 'docusign',
    name: 'DocuSign',
    description: 'Send documents for electronic signature directly from your flows. Track signing status and auto-file completed documents.',
    category: 'storage',
    icon: <DocuSignLogo />,
    status: 'connected',
    rotationDueDays: 70,
    difficulty: 'moderate',
    fields: [
      { key: 'integration_key', label: 'Integration Key', type: 'text', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { key: 'secret_key', label: 'Secret Key', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'account_id', label: 'Account ID', type: 'text', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { key: 'environment', label: 'Environment', type: 'select', placeholder: 'Production', options: ['Production', 'Sandbox (Demo)'] },
    ],
    docsUrl: 'https://developers.docusign.com',
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Auto-save generated documents, store uploaded files, and organize flow outputs in Google Drive folders.',
    category: 'storage',
    icon: <GoogleDriveLogo />,
    status: 'connected',
    rotationDueDays: 90,
    difficulty: 'moderate',
    fields: [
      { key: 'client_id', label: 'OAuth Client ID', type: 'text', placeholder: 'xxxx.apps.googleusercontent.com' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'GOCSPX-xxxxxxxxxxxx' },
      { key: 'default_folder', label: 'Default Folder ID', type: 'text', placeholder: 'root', helpText: 'Use "root" for My Drive or a specific folder ID.' },
    ],
    docsUrl: 'https://developers.google.com/drive/api',
  },
  {
    id: 'onedrive',
    name: 'Microsoft OneDrive',
    description: 'Store and organize flow outputs in OneDrive or SharePoint. Works with personal Microsoft accounts and Microsoft 365 organizations.',
    category: 'storage',
    icon: <OneDriveLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'tenant_id', label: 'Azure Tenant ID', type: 'text', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', helpText: 'Use "common" for personal accounts, or your org\'s tenant ID for Microsoft 365.' },
      { key: 'client_id', label: 'Application (Client) ID', type: 'text', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', helpText: 'From your Azure App Registration.' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'default_folder', label: 'Default Folder Path', type: 'text', placeholder: '/Flowerk.io Documents', helpText: 'Path in OneDrive where files will be saved. Created automatically if it doesn\'t exist.' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/onedrive/developer/rest-api/',
  },

  // ── Social Media ────────────────────────────────────────────────────────────
  {
    id: 'linkedin',
    name: 'LinkedIn',
    description: 'Post updates, share content, and trigger flows from LinkedIn company page activity and lead gen forms.',
    category: 'social',
    icon: <LinkedInLogo />,
    status: 'connected',
    rotationDueDays: 28,
    difficulty: 'moderate',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: '86xxxxxxxx', helpText: 'From your LinkedIn Developer app under Auth.' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: '••••••••••••' },
      { key: 'access_token',  label: 'Access Token',  type: 'password', placeholder: 'AQV…', helpText: 'Generate via OAuth 2.0 with r_liteprofile and w_member_social scopes.' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/linkedin/marketing/',
  },
  {
    id: 'facebook',
    name: 'Facebook / Meta',
    description: 'Publish posts to Pages, respond to lead ads, and trigger automations from Meta Business Suite events.',
    category: 'social',
    icon: <FacebookLogo />,
    status: 'connected',
    rotationDueDays: 33,
    difficulty: 'moderate',
    fields: [
      { key: 'app_id',          label: 'App ID',              type: 'text',     placeholder: '1234567890' },
      { key: 'app_secret',      label: 'App Secret',          type: 'password', placeholder: '••••••••••••' },
      { key: 'page_access_token', label: 'Page Access Token', type: 'password', placeholder: 'EAAG…', helpText: 'Long-lived token for your Facebook Page.' },
    ],
    docsUrl: 'https://developers.facebook.com/docs/graph-api/',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'Schedule posts, auto-reply to DMs, and trigger flows from Instagram Business account activity via Meta Graph API.',
    category: 'social',
    icon: <InstagramLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'access_token',   label: 'Instagram Access Token', type: 'password', placeholder: 'IGQV…', helpText: 'Connected through your Meta/Facebook Business account.' },
      { key: 'business_account_id', label: 'Business Account ID', type: 'text', placeholder: '17841400…' },
    ],
    docsUrl: 'https://developers.facebook.com/docs/instagram-api/',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    description: 'Schedule TikTok videos, monitor comments, and connect TikTok for Business events to your automation flows.',
    category: 'social',
    icon: <TikTokLogo />,
    status: 'not_connected',
    difficulty: 'advanced',
    fields: [
      { key: 'client_key',    label: 'Client Key',    type: 'text',     placeholder: 'awxxxxxxxxxxxxxx', helpText: 'From your TikTok for Developers app.' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: '••••••••••••' },
      { key: 'access_token',  label: 'Access Token',  type: 'password', placeholder: 'act.xxxx…', helpText: 'Generated after OAuth authorization.' },
    ],
    docsUrl: 'https://developers.tiktok.com/doc/',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    description: 'Monitor subreddits, auto-post updates, and trigger flows from post or comment activity in your communities.',
    category: 'social',
    icon: <RedditLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'client_id',     label: 'App Client ID',     type: 'text',     placeholder: 'xxxxxxxxxxxxxx', helpText: 'From your Reddit app at reddit.com/prefs/apps.' },
      { key: 'client_secret', label: 'App Secret',        type: 'password', placeholder: '••••••••••••' },
      { key: 'username',      label: 'Reddit Username',   type: 'text',     placeholder: 'u/your-bot-account' },
      { key: 'password',      label: 'Reddit Password',   type: 'password', placeholder: '••••••••••••' },
    ],
    docsUrl: 'https://www.reddit.com/dev/api/',
  },

  // ── Productivity & Spreadsheets ──────────────────────────────────────────────
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    description: 'Read and write data to Google Sheets automatically. Perfect for tracking clients, jobs, payments, and reports without a database.',
    category: 'productivity',
    icon: <GoogleSheetsLogo />,
    status: 'connected',
    rotationDueDays: 110,
    difficulty: 'quick',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID',  type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', helpText: 'Create a project at console.cloud.google.com and enable the Sheets API.' },
      { key: 'client_secret', label: 'Client Secret',    type: 'password', placeholder: 'GOCSPX-xxxxxxxxxxxx' },
      { key: 'spreadsheet_id', label: 'Default Spreadsheet ID', type: 'text', placeholder: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms', helpText: 'Found in the spreadsheet URL after /d/' },
    ],
    docsUrl: 'https://developers.google.com/sheets/api',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Sync flow data with Notion databases. Log clients, jobs, invoices, and tasks directly to your Notion workspace.',
    category: 'productivity',
    icon: <NotionLogo />,
    status: 'connected',
    rotationDueDays: 50,
    difficulty: 'quick',
    fields: [
      { key: 'api_key',    label: 'Integration Token', type: 'password', placeholder: 'secret_xxxxxxxxxxxx', helpText: 'Create an integration at notion.so/my-integrations, then share your database with it.' },
      { key: 'database_id', label: 'Default Database ID', type: 'text', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Copy from the database URL in Notion.' },
    ],
    docsUrl: 'https://developers.notion.com/',
  },
  {
    id: 'airtable',
    name: 'Airtable',
    description: 'Push flow results into Airtable bases. Great for managing client lists, project trackers, and inventory without custom code.',
    category: 'productivity',
    icon: <AirtableLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'api_key',  label: 'Personal Access Token', type: 'password', placeholder: 'patxxxxxxxxxxxxxxxx', helpText: 'Create at airtable.com/create/tokens with data.records:write scope.' },
      { key: 'base_id', label: 'Base ID',                type: 'text',     placeholder: 'appXXXXXXXXXXXXXX',   helpText: 'Found in your Airtable base URL after /app.' },
    ],
    docsUrl: 'https://airtable.com/developers/web/api/introduction',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Save generated files, invoices, and reports directly to Dropbox folders. Ideal for teams that already use Dropbox for file sharing.',
    category: 'productivity',
    icon: <DropboxLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'access_token',  label: 'Access Token',   type: 'password', placeholder: 'sl.xxxxxxxxxxxx', helpText: 'Generate a long-lived token from the Dropbox App Console.' },
      { key: 'default_folder', label: 'Default Folder', type: 'text',    placeholder: '/Flowerk Documents', helpText: 'Files will be saved here. Created automatically if it does not exist.' },
    ],
    docsUrl: 'https://www.dropbox.com/developers/documentation',
  },

  // ── E-commerce & POS ────────────────────────────────────────────────────────
  {
    id: 'shopify',
    name: 'Shopify',
    description: 'Trigger flows from new orders, abandoned carts, and customer events. Auto-generate invoices and update inventory from your Shopify store.',
    category: 'ecommerce',
    icon: <ShopifyLogo />,
    status: 'connected',
    rotationDueDays: 42,
    difficulty: 'moderate',
    fields: [
      { key: 'shop_domain',   label: 'Store Domain',     type: 'text',     placeholder: 'yourstore.myshopify.com' },
      { key: 'access_token',  label: 'Admin API Token',  type: 'password', placeholder: 'shpat_xxxxxxxxxxxx', helpText: 'Create a custom app in Shopify Admin > Apps > App and sales channel settings.' },
      { key: 'webhook_secret', label: 'Webhook Secret',  type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx', helpText: 'Used to verify incoming Shopify webhook payloads.' },
    ],
    docsUrl: 'https://shopify.dev/docs/api/admin-rest',
  },
  {
    id: 'square',
    name: 'Square',
    description: 'Connect your Square POS to automate receipts, inventory updates, and daily sales reports. Works with Square Online and in-person sales.',
    category: 'ecommerce',
    icon: <SquareLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'access_token',   label: 'Access Token',    type: 'password', placeholder: 'EAAAxxxxxxxxxxxx', helpText: 'Create a Square app at developer.squareup.com and generate a production token.' },
      { key: 'location_id',    label: 'Location ID',     type: 'text',     placeholder: 'XXXXXXXXXXXXXXXX',  helpText: 'Your Square location ID, found in the Square Dashboard or via the Locations API.' },
      { key: 'environment',    label: 'Environment',     type: 'select',   placeholder: 'Production',        options: ['Production', 'Sandbox (Testing)'] },
    ],
    docsUrl: 'https://developer.squareup.com/docs',
  },
  {
    id: 'etsy',
    name: 'Etsy',
    description: 'Automate order confirmations, shipping notifications, and inventory restocking for your Etsy shop. Connects to Etsy Seller API.',
    category: 'ecommerce',
    icon: <EtsyLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'api_key',       label: 'API Key (Keystring)', type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Register your app at etsy.com/developers/register.' },
      { key: 'access_token',  label: 'Access Token',        type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx', helpText: 'Generated via OAuth 2.0 after the user grants access to their shop.' },
      { key: 'shop_id',       label: 'Shop ID',             type: 'text',     placeholder: '12345678', helpText: 'Your Etsy shop numeric ID.' },
    ],
    docsUrl: 'https://developers.etsy.com/documentation/',
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    description: 'Connect your WordPress/WooCommerce store. Trigger flows from orders and generate invoices, fulfillment notices, and financial reports.',
    category: 'ecommerce',
    icon: <WooCommerceLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'store_url',       label: 'Store URL',         type: 'text',     placeholder: 'https://yourstore.com' },
      { key: 'consumer_key',    label: 'Consumer Key',      type: 'text',     placeholder: 'ck_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Create REST API keys in WooCommerce > Settings > Advanced > REST API.' },
      { key: 'consumer_secret', label: 'Consumer Secret',   type: 'password', placeholder: 'cs_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    ],
    docsUrl: 'https://woocommerce.github.io/woocommerce-rest-api-docs/',
  },

  // ── Email Marketing ──────────────────────────────────────────────────────────
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    description: 'Add contacts to lists, trigger campaigns, and sync customer data from flows to Mailchimp. Great for follow-up sequences after a sale or onboarding.',
    category: 'marketing',
    icon: <MailchimpLogo />,
    status: 'connected',
    rotationDueDays: 65,
    difficulty: 'quick',
    fields: [
      { key: 'api_key',      label: 'API Key',         type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-us21', helpText: 'Generate at Mailchimp > Account > Extras > API Keys.' },
      { key: 'server_prefix', label: 'Server Prefix',  type: 'text',     placeholder: 'us21', helpText: 'The last part of your API key (e.g., us21). Also shown in your Mailchimp URL.' },
      { key: 'list_id',      label: 'Default Audience ID', type: 'text', placeholder: 'xxxxxxxxxx', helpText: 'From Mailchimp > Audience > Settings > Audience name and campaign defaults.' },
    ],
    docsUrl: 'https://mailchimp.com/developer/marketing/',
  },
  {
    id: 'constant-contact',
    name: 'Constant Contact',
    description: 'Sync new clients and leads to Constant Contact email lists. Automate welcome sequences and newsletters from your business flows.',
    category: 'marketing',
    icon: <ConstantContactLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'api_key',       label: 'API Key',       type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Create an app at developer.constantcontact.com to get your API key.' },
      { key: 'access_token',  label: 'Access Token',  type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx', helpText: 'Generated via OAuth 2.0 authorization.' },
      { key: 'list_id',       label: 'Default List ID', type: 'text',   placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
    ],
    docsUrl: 'https://developer.constantcontact.com/api_guide/',
  },

  // ── Forms & Surveys ──────────────────────────────────────────────────────────
  {
    id: 'typeform',
    name: 'Typeform',
    description: 'Trigger automation flows when a Typeform is submitted. Capture leads, intake forms, and survey responses directly into your workflows.',
    category: 'forms',
    icon: <TypeformLogo />,
    status: 'connected',
    rotationDueDays: 75,
    difficulty: 'quick',
    fields: [
      { key: 'api_token',  label: 'Personal Access Token', type: 'password', placeholder: 'tfp_xxxxxxxxxxxx', helpText: 'Create a token at admin.typeform.com/user/tokens.' },
      { key: 'form_id',    label: 'Default Form ID',       type: 'text',     placeholder: 'xxxxxxxx', helpText: 'Found in your Typeform URL: admin.typeform.com/form/{form_id}/...' },
    ],
    docsUrl: 'https://www.typeform.com/developers/',
  },
  {
    id: 'jotform',
    name: 'JotForm',
    description: 'Route JotForm submissions into automation flows. Ideal for client intake, job requests, applications, and any form-to-workflow use case.',
    category: 'forms',
    icon: <JotFormLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'api_key',  label: 'API Key',         type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Get your key at jotform.com/myaccount/api.' },
      { key: 'form_id',  label: 'Default Form ID', type: 'text',     placeholder: '123456789012', helpText: 'The numeric ID in your JotForm URL.' },
    ],
    docsUrl: 'https://api.jotform.com/docs/',
  },

  // ── Accounting additions ─────────────────────────────────────────────────────
  {
    id: 'wave',
    name: 'Wave',
    description: 'Free accounting for small businesses. Sync invoices, expenses, and receipts with Wave. Great for freelancers and solo entrepreneurs with no accounting budget.',
    category: 'accounting',
    icon: <WaveLogo />,
    status: 'not_connected',
    difficulty: 'quick',
    fields: [
      { key: 'api_token', label: 'Full Access Token', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx', helpText: 'Generate at developer.waveapps.com under OAuth Applications.' },
      { key: 'business_id', label: 'Business ID', type: 'text', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Found via the Wave GraphQL API or your business URL.' },
    ],
    docsUrl: 'https://developer.waveapps.com/hc/en-us/articles/360019968212-API-Reference',
  },
  {
    id: 'freshbooks',
    name: 'FreshBooks',
    description: 'Create and send FreshBooks invoices, log time entries, and sync client records automatically from your flows.',
    category: 'accounting',
    icon: <FreshBooksLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Create an app at freshbooks.com/developers.' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'account_id',    label: 'Account ID',    type: 'text',     placeholder: 'xxxxxxxxxxxx', helpText: 'Found in your FreshBooks URL: my.freshbooks.com/dashboard — the ID after /dashboard.' },
    ],
    docsUrl: 'https://www.freshbooks.com/api/start',
  },

  // ── Scheduling ───────────────────────────────────────────────────────────────
  {
    id: 'calendly',
    name: 'Calendly',
    description: 'Trigger flows when appointments are booked, rescheduled, or cancelled. Automatically send confirmations, create invoices, or update your CRM.',
    category: 'calendar',
    icon: <CalendlyLogo />,
    status: 'connected',
    rotationDueDays: 80,
    difficulty: 'quick',
    fields: [
      { key: 'api_token',  label: 'Personal Access Token', type: 'password', placeholder: 'eyJhbGci…', helpText: 'Generate at calendly.com/integrations/api_webhooks.' },
      { key: 'webhook_signing_key', label: 'Webhook Signing Key', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Created when you register a webhook subscription.' },
    ],
    docsUrl: 'https://developer.calendly.com/api-docs/',
  },

  // ── Communication additions ──────────────────────────────────────────────────
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Send appointment reminders, order confirmations, and payment alerts via WhatsApp. Uses Meta\'s WhatsApp Cloud API for business messaging.',
    category: 'communication',
    icon: <WhatsAppLogo />,
    status: 'not_connected',
    difficulty: 'moderate',
    fields: [
      { key: 'access_token',    label: 'Permanent Access Token', type: 'password', placeholder: 'EAA…', helpText: 'Create a Meta Business app at developers.facebook.com and add the WhatsApp product.' },
      { key: 'phone_number_id', label: 'Phone Number ID',        type: 'text',     placeholder: '123456789012345', helpText: 'Found in WhatsApp > Getting Started in your Meta app dashboard.' },
      { key: 'waba_id',         label: 'WhatsApp Business Account ID', type: 'text', placeholder: '123456789012345' },
    ],
    docsUrl: 'https://developers.facebook.com/docs/whatsapp/cloud-api/',
  },

  // ── Payroll & HR ─────────────────────────────────────────────────────────────
  {
    id: 'gusto',
    name: 'Gusto',
    description: 'Sync employee data, trigger onboarding flows when someone joins, and automate payroll-related notifications for your team.',
    category: 'payroll',
    icon: <GustoLogo />,
    status: 'not_connected',
    difficulty: 'advanced',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Register a Gusto app at dev.gusto.com.' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'company_id',    label: 'Company UUID',  type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', helpText: 'Found via the Gusto /v1/me endpoint after authorization.' },
    ],
    docsUrl: 'https://docs.gusto.com/',
  },
]

const CATEGORY_LABELS: Record<string, { label: string; description: string }> = {
  email:        { label: 'Email Providers',           description: 'Connect an email service to send invoices, notifications, and reminders from your flows.' },
  calendar:     { label: 'Calendar & Scheduling',     description: 'Sync deadlines, schedule reminders, and create events from your automation flows.' },
  crm:          { label: 'CRM & Contacts',            description: 'Sync client records, create deals, and trigger flows from CRM events.' },
  accounting:   { label: 'Accounting & Bookkeeping',  description: 'Auto-post invoices, sync payments, and reconcile with your accounting software.' },
  ecommerce:    { label: 'E-commerce & POS',          description: 'Connect your online store or point-of-sale to automate orders, invoices, and inventory.' },
  productivity: { label: 'Productivity & Spreadsheets', description: 'Google Sheets, Notion, Airtable, and Dropbox — sync flow data where your team already works.' },
  marketing:    { label: 'Email Marketing',           description: 'Add contacts to Mailchimp or Constant Contact and trigger campaigns from automation events.' },
  forms:        { label: 'Forms & Surveys',           description: 'Route Typeform and JotForm submissions into automation flows instantly.' },
  payroll:      { label: 'Payroll & HR',              description: 'Sync employee data and trigger onboarding or payroll flows from HR events.' },
  mcp:          { label: 'AI Assistants',             description: 'Connect AI models that help classify documents, suggest actions, and analyze errors.' },
  communication: { label: 'Communication & Alerts',   description: 'Send notifications via Slack, Teams, WhatsApp, SMS, and other messaging platforms.' },
  social:       { label: 'Social Media',              description: 'Connect LinkedIn, Facebook, Instagram, TikTok, and Reddit to post content and trigger flows.' },
  payment:      { label: 'Payments',                  description: 'Connect payment processing for billing and invoice collection.' },
  storage:      { label: 'Documents & Storage',       description: 'File storage, e-signatures, and cloud drive integration for your automation outputs.' },
}

// ─── Category ordering (shared between page + BrowseAppsPanel) ───────────────

const CATEGORY_ORDER: IntegrationCategory[] = [
  'email', 'calendar', 'crm', 'accounting', 'ecommerce',
  'productivity', 'marketing', 'forms', 'payroll',
  'communication', 'payment', 'social', 'storage', 'mcp',
]

// ─── Additional apps catalog ──────────────────────────────────────────────────

interface CatalogApp {
  id: string
  name: string
  category: IntegrationCategory
  description: string
}

const ADDITIONAL_APPS_CATALOG: CatalogApp[] = [
  // Email Providers
  { id: 'mailerlite',        name: 'MailerLite',               category: 'email',         description: 'Simple email automation for small businesses and content creators.' },
  { id: 'brevo',             name: 'Brevo (Sendinblue)',        category: 'email',         description: 'Marketing and transactional email with SMS and WhatsApp messaging.' },
  { id: 'postmark',          name: 'Postmark',                  category: 'email',         description: 'Fast transactional email delivery with extremely low bounce rates.' },
  { id: 'mailgun',           name: 'Mailgun',                   category: 'email',         description: 'Developer-focused email delivery API for high-volume transactional mail.' },
  { id: 'sparkpost',         name: 'SparkPost',                 category: 'email',         description: 'High-performance email delivery infrastructure for large-scale senders.' },
  { id: 'zoho-mail',         name: 'Zoho Mail',                 category: 'email',         description: 'Business email hosting from Zoho. Works alongside Zoho CRM and Books.' },
  // Calendar & Scheduling
  { id: 'acuity',            name: 'Acuity Scheduling',         category: 'calendar',      description: 'Online scheduling and appointment booking for service-based businesses.' },
  { id: 'cal',               name: 'Cal.com',                   category: 'calendar',      description: 'Open-source scheduling platform with Google Calendar and Outlook sync.' },
  { id: 'booksy',            name: 'Booksy',                    category: 'calendar',      description: 'Appointment booking for hair, beauty, and wellness businesses.' },
  { id: 'simplybook',        name: 'SimplyBook.me',             category: 'calendar',      description: 'Online booking system for service businesses with intake forms.' },
  { id: 'squarespace-sched', name: 'Squarespace Scheduling',    category: 'calendar',      description: 'Scheduling tool built into Squarespace websites (formerly Acuity).' },
  // CRM & Contacts
  { id: 'pipedrive',         name: 'Pipedrive',                 category: 'crm',           description: 'Sales-focused CRM with visual pipeline management for small teams.' },
  { id: 'zoho-crm',          name: 'Zoho CRM',                  category: 'crm',           description: 'Full-featured CRM with email, telephony, and social integrations.' },
  { id: 'copper',            name: 'Copper',                    category: 'crm',           description: 'CRM built for Google Workspace. Syncs automatically with Gmail.' },
  { id: 'keap',              name: 'Keap (Infusionsoft)',        category: 'crm',           description: 'CRM and marketing automation for small businesses including invoicing.' },
  { id: 'close',             name: 'Close CRM',                 category: 'crm',           description: 'CRM with built-in calling, SMS, and email sequences for sales teams.' },
  { id: 'freshsales',        name: 'Freshsales',                category: 'crm',           description: 'AI-powered CRM from Freshworks with built-in phone and chat.' },
  // Accounting & Bookkeeping
  { id: 'zoho-books',        name: 'Zoho Books',                category: 'accounting',    description: 'Online accounting software. Good alternative to QuickBooks for small teams.' },
  { id: 'sage',              name: 'Sage',                      category: 'accounting',    description: 'Accounting and HR software for small to mid-sized businesses.' },
  { id: 'harvest',           name: 'Harvest',                   category: 'accounting',    description: 'Time tracking and invoicing for freelancers and service businesses.' },
  { id: 'bonsai',            name: 'Bonsai',                    category: 'accounting',    description: 'All-in-one platform for freelancers: contracts, invoices, and taxes.' },
  { id: 'invoice-ninja',     name: 'Invoice Ninja',             category: 'accounting',    description: 'Free open-source invoicing and time tracking for freelancers.' },
  { id: 'zoho-invoice',      name: 'Zoho Invoice',              category: 'accounting',    description: 'Simple invoicing software. Free for up to 1,000 invoices per year.' },
  // Payments
  { id: 'authorize-net',     name: 'Authorize.net',             category: 'payment',       description: 'Payment gateway widely used by US businesses. Supports cards and eChecks.' },
  { id: 'braintree',         name: 'Braintree',                 category: 'payment',       description: 'Flexible payment platform from PayPal. Supports cards, PayPal, and Venmo.' },
  { id: 'gocardless',        name: 'GoCardless',                category: 'payment',       description: 'Direct debit and recurring payments. Popular for subscriptions and B2B billing.' },
  { id: 'klarna',            name: 'Klarna',                    category: 'payment',       description: 'Buy-now-pay-later platform. Increases conversion for product businesses.' },
  { id: 'paddle',            name: 'Paddle',                    category: 'payment',       description: 'Payments and subscription management for SaaS businesses.' },
  { id: 'lawpay',            name: 'LawPay',                    category: 'payment',       description: 'Payment processing designed specifically for law firms.' },
  // E-commerce & POS
  { id: 'bigcommerce',       name: 'BigCommerce',               category: 'ecommerce',     description: 'Enterprise-grade e-commerce platform. Alternative to Shopify for high volume.' },
  { id: 'amazon',            name: 'Amazon Seller Central',     category: 'ecommerce',     description: 'Manage Amazon orders, inventory, and FBA fulfillment through your flows.' },
  { id: 'ebay',              name: 'eBay',                      category: 'ecommerce',     description: 'Automate eBay order notifications, inventory updates, and listing management.' },
  { id: 'wix-stores',        name: 'Wix Stores',                category: 'ecommerce',     description: 'Connect your Wix online store to automate orders and follow-ups.' },
  { id: 'prestashop',        name: 'PrestaShop',                category: 'ecommerce',     description: 'Open-source e-commerce platform popular in Europe. Connect for order management.' },
  // Productivity & Spreadsheets
  { id: 'asana',             name: 'Asana',                     category: 'productivity',  description: 'Project and task management. Create tasks and projects from automation triggers.' },
  { id: 'trello',            name: 'Trello',                    category: 'productivity',  description: 'Visual boards for project management. Add cards automatically from flows.' },
  { id: 'clickup',           name: 'ClickUp',                   category: 'productivity',  description: 'All-in-one productivity platform. Create tasks, docs, and track time from flows.' },
  { id: 'basecamp',          name: 'Basecamp',                  category: 'productivity',  description: 'Simple project management and team communication for small teams.' },
  { id: 'linear',            name: 'Linear',                    category: 'productivity',  description: 'Issue tracking for software teams. Create and update issues from automation.' },
  { id: 'jira',              name: 'Jira',                      category: 'productivity',  description: 'Issue and project tracking from Atlassian. Part of the Confluence ecosystem.' },
  { id: 'todoist',           name: 'Todoist',                   category: 'productivity',  description: 'Task management for individuals and small teams. Simple and reliable.' },
  { id: 'box',               name: 'Box',                       category: 'productivity',  description: 'Cloud content management. Store and collaborate on files from flow outputs.' },
  { id: 'smartsheet',        name: 'Smartsheet',                category: 'productivity',  description: 'Spreadsheet-style project management. Good for construction and operations teams.' },
  // Email Marketing
  { id: 'activecampaign',    name: 'ActiveCampaign',            category: 'marketing',     description: 'Email marketing and CRM with advanced automation for service businesses.' },
  { id: 'klaviyo',           name: 'Klaviyo',                   category: 'marketing',     description: 'E-commerce email and SMS marketing with deep Shopify and WooCommerce sync.' },
  { id: 'campaign-monitor',  name: 'Campaign Monitor',          category: 'marketing',     description: 'Email marketing with beautiful templates and detailed analytics.' },
  { id: 'aweber',            name: 'AWeber',                    category: 'marketing',     description: 'Email marketing and automation for small businesses and content creators.' },
  { id: 'getresponse',       name: 'GetResponse',               category: 'marketing',     description: 'Email marketing with landing pages, webinars, and automation sequences.' },
  { id: 'drip',              name: 'Drip',                      category: 'marketing',     description: 'E-commerce CRM with email and SMS. Focused on driving repeat revenue.' },
  // Forms & Surveys
  { id: 'gravity-forms',     name: 'Gravity Forms',             category: 'forms',         description: 'Advanced form plugin for WordPress. Trigger flows from any submission.' },
  { id: 'formstack',         name: 'Formstack',                 category: 'forms',         description: 'Online form builder with workflow automation and document generation.' },
  { id: 'wufoo',             name: 'Wufoo',                     category: 'forms',         description: 'Simple online forms. Connect to trigger flows from any Wufoo submission.' },
  { id: 'surveymonkey',      name: 'SurveyMonkey',              category: 'forms',         description: 'Online surveys and feedback. Trigger flows when a survey is completed.' },
  { id: 'google-forms',      name: 'Google Forms',              category: 'forms',         description: 'Free Google form builder. Connect via Google Sheets to capture responses.' },
  { id: 'tally',             name: 'Tally',                     category: 'forms',         description: 'No-code form builder. Great for intake forms and client onboarding.' },
  // Payroll & HR
  { id: 'adp',               name: 'ADP',                       category: 'payroll',       description: 'Payroll and HR platform used by businesses of all sizes. Trigger onboarding flows.' },
  { id: 'bamboohr',          name: 'BambooHR',                  category: 'payroll',       description: 'HR software for small and medium businesses. Sync employee records and events.' },
  { id: 'rippling',          name: 'Rippling',                  category: 'payroll',       description: 'All-in-one HR, payroll, IT, and finance platform.' },
  { id: 'paychex',           name: 'Paychex',                   category: 'payroll',       description: 'Payroll and HR for small to medium businesses. Automate notifications and reports.' },
  { id: 'deputy',            name: 'Deputy',                    category: 'payroll',       description: 'Scheduling and timesheet management for shift workers.' },
  { id: 'justworks',         name: 'Justworks',                 category: 'payroll',       description: 'PEO platform offering payroll, benefits, and HR compliance for small teams.' },
  // Communication & Alerts
  { id: 'telegram',          name: 'Telegram',                  category: 'communication', description: 'Send automated messages to Telegram bots and channels from your flows.' },
  { id: 'discord',           name: 'Discord',                   category: 'communication', description: 'Post flow alerts and updates to Discord channels via webhooks.' },
  { id: 'intercom',          name: 'Intercom',                  category: 'communication', description: 'Customer messaging. Create conversations and contacts from flow events.' },
  { id: 'zendesk',           name: 'Zendesk',                   category: 'communication', description: 'Customer support ticketing. Auto-create or update tickets from automation flows.' },
  { id: 'freshdesk',         name: 'Freshdesk',                 category: 'communication', description: 'Help desk software. Create and route support tickets from incoming requests.' },
  { id: 'zoom',              name: 'Zoom',                      category: 'communication', description: 'Create and schedule Zoom meetings from your flows. Great for appointment booking.' },
  { id: 'google-meet',       name: 'Google Meet',               category: 'communication', description: 'Create Google Meet links automatically when appointments are scheduled.' },
  { id: 'front',             name: 'Front',                     category: 'communication', description: 'Shared team inbox for email, SMS, and chat. Route messages from your flows.' },
  // Social Media
  { id: 'buffer',            name: 'Buffer',                    category: 'social',        description: 'Social media scheduling. Queue posts from flows to LinkedIn, X, Facebook.' },
  { id: 'hootsuite',         name: 'Hootsuite',                 category: 'social',        description: 'Social media management. Schedule and monitor posts across all channels.' },
  { id: 'later',             name: 'Later',                     category: 'social',        description: 'Visual social media planner. Best for Instagram and Pinterest scheduling.' },
  { id: 'pinterest',         name: 'Pinterest',                 category: 'social',        description: 'Create and schedule pins from your automation flows.' },
  { id: 'twitter',           name: 'X (Twitter)',               category: 'social',        description: 'Post tweets and track mentions from your flows via the X API.' },
  { id: 'youtube',           name: 'YouTube',                   category: 'social',        description: 'Upload videos, update metadata, and track activity via the YouTube API.' },
  // Documents & Storage
  { id: 's3',                name: 'Amazon S3',                 category: 'storage',       description: 'Object storage from AWS. Store and retrieve files from automation outputs.' },
  { id: 'azure-blob',        name: 'Azure Blob Storage',        category: 'storage',       description: 'Cloud storage from Microsoft Azure. Store outputs and backups at scale.' },
  { id: 'cloudinary',        name: 'Cloudinary',                category: 'storage',       description: 'Cloud image and video management. Auto-optimize and deliver media assets.' },
  { id: 'backblaze',         name: 'Backblaze B2',              category: 'storage',       description: 'Low-cost cloud storage. Good for backing up flow outputs and generated files.' },
  { id: 'hellosign',         name: 'HelloSign (Dropbox Sign)',  category: 'storage',       description: 'E-signature platform. Send contracts for signing directly from your flows.' },
  // AI Assistants
  { id: 'openai',            name: 'OpenAI (GPT)',              category: 'mcp',           description: 'GPT-4o and other OpenAI models for text generation, classification, and analysis.' },
  { id: 'gemini',            name: 'Google Gemini',             category: 'mcp',           description: "Google's multimodal AI for document analysis, summarization, and extraction." },
  { id: 'mistral',           name: 'Mistral AI',                category: 'mcp',           description: 'Open-weight language models for classification, summarization, and extraction.' },
  { id: 'elevenlabs',        name: 'ElevenLabs',                category: 'mcp',           description: 'Text-to-speech and voice generation for automated audio notifications.' },
  { id: 'cohere',            name: 'Cohere',                    category: 'mcp',           description: 'Enterprise-grade AI for text classification, embeddings, and generation.' },
]

// ─── Shared style maps ───────────────────────────────────────────────────────

const DIFFICULTY_STYLES: Record<Difficulty, { label: string; bg: string; text: string }> = {
  quick:    { label: 'Quick setup',    bg: 'bg-emerald-50', text: 'text-emerald-700' },
  moderate: { label: 'Moderate setup', bg: 'bg-amber-50',   text: 'text-amber-700'   },
  advanced: { label: 'Advanced setup', bg: 'bg-red-50',     text: 'text-red-700'     },
}

const STATUS_CONFIG = {
  connected:     { label: 'Connected',     color: 'text-[var(--status-success)]', bg: 'bg-[var(--status-success-bg)]', dot: 'bg-[var(--status-success)]' },
  not_connected: { label: 'Not connected', color: 'text-text-tertiary',           bg: 'bg-surface-sunken',             dot: 'bg-text-tertiary'            },
  error:         { label: 'Error',         color: 'text-[var(--status-error)]',   bg: 'bg-[var(--status-error-bg)]',   dot: 'bg-[var(--status-error)]'    },
}

// ─── Browse apps panel ────────────────────────────────────────────────────────

function BrowseAppsPanel({
  addedIds,
  onAdd,
  onClose,
}: {
  addedIds: Set<string>
  onAdd: (id: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!mounted) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [mounted, onClose])

  if (!mounted) return null

  const q = query.trim().toLowerCase()
  const filtered = q
    ? ADDITIONAL_APPS_CATALOG.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
      )
    : ADDITIONAL_APPS_CATALOG

  // Group by category in the canonical order
  const groups = CATEGORY_ORDER
    .map(cat => ({ cat, items: filtered.filter(a => a.category === cat) }))
    .filter(g => g.items.length > 0)

  const totalAdded = [...addedIds].filter(id => ADDITIONAL_APPS_CATALOG.some(a => a.id === id)).length

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-border-subtle">
          <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
            <RiAddCircleLine size={17} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-semibold text-text-primary">Add more integrations</h2>
            <p className="text-[11px] text-text-tertiary mt-0.5">
              {totalAdded > 0
                ? `${totalAdded} app${totalAdded > 1 ? 's' : ''} added to your workspace`
                : `Browse ${ADDITIONAL_APPS_CATALOG.length} additional apps`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-surface flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-border-subtle">
          <div className="relative">
            <RiSearchLine size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search apps…"
              className="w-full rounded-lg border border-border-default bg-surface pl-8 pr-8 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
              >
                <RiCloseLine size={13} />
              </button>
            )}
          </div>
        </div>

        {/* App list */}
        <div className="flex-1 overflow-y-auto">
          {groups.length === 0 ? (
            <p className="text-center py-16 text-[13px] text-text-tertiary">
              No apps match &ldquo;{query}&rdquo;
            </p>
          ) : (
            groups.map(({ cat, items }) => (
              <div key={cat}>
                {/* Category header */}
                <div className="sticky top-0 bg-surface-sunken/90 backdrop-blur-sm z-10 px-5 py-2 border-b border-border-subtle">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                    {CATEGORY_LABELS[cat].label}
                  </p>
                </div>

                {/* App rows */}
                {items.map(app => {
                  const isAdded = addedIds.has(app.id)
                  return (
                    <div
                      key={app.id}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-surface-sunken transition-colors"
                    >
                      <LetterIcon name={app.name} size={32} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-text-primary leading-tight">{app.name}</p>
                        <p className="text-[11px] text-text-tertiary mt-0.5 leading-snug line-clamp-1">{app.description}</p>
                      </div>
                      <button
                        onClick={() => !isAdded && onAdd(app.id)}
                        disabled={isAdded}
                        className={[
                          'inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold flex-shrink-0 transition-all',
                          isAdded
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                            : 'bg-accent text-white hover:bg-accent/90',
                        ].join(' ')}
                      >
                        {isAdded ? (
                          <><RiCheckLine size={11} /> Added</>
                        ) : (
                          '+ Add'
                        )}
                      </button>
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-border-subtle bg-surface-sunken">
          <p className="text-[11px] text-text-tertiary">
            Added apps appear in your integrations grid as &ldquo;Not connected&rdquo; — click to configure credentials.
          </p>
          <button
            onClick={onClose}
            className="text-[12px] font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ─── Modal ───────────────────────────────────────────────────────────────────

function IntegrationModal({
  integration,
  onClose,
  isPrimary,
  isSecondary,
  onSetPrimary,
  onSetSecondary,
  onClearPrimary,
  onClearSecondary,
}: {
  integration: Integration
  onClose: () => void
  isPrimary?: boolean
  isSecondary?: boolean
  onSetPrimary?: () => void
  onSetSecondary?: () => void
  onClearPrimary?: () => void
  onClearSecondary?: () => void
}) {
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  function handleTest() {
    setTesting(true)
    setTestResult(null)
    setTimeout(() => {
      setTesting(false)
      setTestResult(integration.status === 'connected' ? 'success' : 'error')
      setTimeout(() => setTestResult(null), 3000)
    }, 1500)
  }

  const status = STATUS_CONFIG[integration.status]
  const diff   = DIFFICULTY_STYLES[integration.difficulty]

  if (!mounted) return null

  return createPortal(
    /* Backdrop */
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={onClose}
    >
      {/* Panel — stop propagation so clicks inside don't close */}
      <div
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-4 px-6 pt-6 pb-4 border-b border-border-subtle">
          <div className="w-12 h-12 rounded-xl bg-surface-sunken flex items-center justify-center flex-shrink-0">
            {integration.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[16px] font-semibold text-text-primary">{integration.name}</h2>
              <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>
            <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 ${diff.bg} ${diff.text}`}>
              {diff.label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-surface-sunken flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0 mt-0.5"
          >
            <RiCloseLine size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Description */}
          <p className="text-[13px] text-text-secondary leading-relaxed">{integration.description}</p>

          {/* Primary / Fallback role buttons */}
          {integration.status === 'connected' && (
            <div className="flex items-center gap-2">
              <button
                onClick={isPrimary ? onClearPrimary : onSetPrimary}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-[12px] font-semibold transition-colors ${
                  isPrimary
                    ? 'bg-teal-50 text-teal-800 border-teal-300 hover:bg-white'
                    : 'bg-white text-text-secondary border-border-default hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50'
                }`}
              >
                <span>{isPrimary ? '★' : '☆'}</span>
                {isPrimary ? 'Primary app' : 'Set as Primary'}
              </button>
              <button
                onClick={isSecondary ? onClearSecondary : onSetSecondary}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-[12px] font-semibold transition-colors ${
                  isSecondary
                    ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-white'
                    : 'bg-white text-text-secondary border-border-default hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50'
                }`}
              >
                <span>{isSecondary ? '⤷' : '⤷'}</span>
                {isSecondary ? 'Fallback app' : 'Set as Fallback'}
              </button>
            </div>
          )}

          {/* Key rotation banner */}
          {integration.status === 'connected' && integration.rotationDueDays != null && (
            <div className={`flex items-start gap-2.5 p-3 rounded-xl border text-[12px] ${
              integration.rotationDueDays <= 0
                ? 'bg-[var(--status-error-bg)] border-[var(--status-error)]/20 text-[var(--status-error)]'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              {integration.rotationDueDays <= 0
                ? <RiAlarmWarningLine size={15} className="flex-shrink-0 mt-0.5" />
                : <RiTimeLine         size={15} className="flex-shrink-0 mt-0.5" />}
              <div>
                <p className="font-semibold leading-tight">
                  {integration.rotationDueDays <= 0
                    ? `Key rotation overdue by ${Math.abs(integration.rotationDueDays)} days`
                    : `Key rotation due in ${integration.rotationDueDays} days`}
                </p>
                <p className="text-[11px] mt-0.5 opacity-80 leading-snug">
                  Paste your new key below and click Save Credentials to reset the timer.
                </p>
              </div>
            </div>
          )}

          {/* Fields */}
          <div className="space-y-3">
            {integration.fields.map((field) => (
              <div key={field.key}>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12px] font-medium text-text-secondary">{field.label}</label>
                  {field.credUrl && (
                    <a href={field.credUrl} target="_blank" rel="noopener noreferrer"
                       className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline">
                      {field.credUrlLabel ?? 'Get credentials'}
                      <RiExternalLinkLine size={10} />
                    </a>
                  )}
                </div>
                {field.type === 'select' ? (
                  <select
                    defaultValue={field.options?.[0]}
                    className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                  >
                    {field.options?.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    defaultValue={integration.status === 'connected' ? '••••••••••••' : ''}
                    className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                  />
                )}
                {field.helpText && (
                  <p className="text-[10px] text-text-tertiary mt-1">{field.helpText}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-2 px-6 py-4 border-t border-border-subtle">
          <button
            onClick={handleTest}
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-default bg-surface text-[12px] font-medium text-text-secondary hover:bg-surface-sunken disabled:opacity-50 transition-colors"
          >
            {testing         ? <><RiRefreshLine  size={13} className="animate-spin" /> Testing...</> :
             testResult === 'success' ? <><RiCheckLine   size={13} className="text-[var(--status-success)]" /> OK</> :
             testResult === 'error'   ? <><RiCloseLine   size={13} className="text-[var(--status-error)]"   /> Failed</> :
                                        <><RiShieldCheckLine size={13} /> Test Connection</>}
          </button>
          <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-[12px] font-medium text-white hover:bg-accent-hover transition-colors">
            <RiKey2Line size={13} />
            Save Credentials
          </button>
          {integration.docsUrl && (
            <a
              href={integration.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 text-[11px] text-accent hover:text-accent-hover transition-colors"
            >
              Docs <RiExternalLinkLine size={11} />
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

// ─── Tile card ───────────────────────────────────────────────────────────────

function IntegrationCard({
  integration,
  onOpen,
  role,
}: {
  integration: Integration
  onOpen: () => void
  role?: 'primary' | 'secondary'
}) {
  const status = STATUS_CONFIG[integration.status]
  const diff   = DIFFICULTY_STYLES[integration.difficulty]

  return (
    <button
      onClick={onOpen}
      className={`bg-surface rounded-xl border overflow-hidden flex flex-col p-4 text-left w-full hover:shadow-md transition-all group ${
        role === 'primary'
          ? 'border-teal-300 ring-1 ring-teal-200 hover:border-teal-400'
          : role === 'secondary'
            ? 'border-amber-300 ring-1 ring-amber-100 hover:border-amber-400'
            : 'border-border-default hover:border-border-strong'
      }`}
    >
      {/* Logo + status */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-shrink-0">
          {integration.icon}
        </div>
        <div className="flex items-center gap-1.5">
          {role && (
            <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
              role === 'primary'
                ? 'bg-teal-50 text-teal-700 border-teal-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {role === 'primary' ? '★ Primary' : '⤷ Fallback'}
            </span>
          )}
          <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </span>
        </div>
      </div>

      {/* Name */}
      <p className="text-[14px] font-semibold text-text-primary mb-1 group-hover:text-accent transition-colors">{integration.name}</p>

      {/* Description */}
      <p className="text-[12px] text-text-secondary leading-relaxed mb-3 flex-1">{integration.description}</p>

      {/* Difficulty */}
      <span className={`self-start inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${diff.bg} ${diff.text}`}>
        {diff.label}
      </span>

      {/* Key rotation warning strip — always at bottom */}
      {integration.status === 'connected' && integration.rotationDueDays != null && (
        <div className={`flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1.5 rounded-lg mt-2 ${
          integration.rotationDueDays <= 0
            ? 'bg-[var(--status-error-bg)] text-[var(--status-error)]'
            : 'bg-amber-50 text-amber-700'
        }`}>
          {integration.rotationDueDays <= 0
            ? <RiAlarmWarningLine size={11} className="flex-shrink-0" />
            : <RiTimeLine         size={11} className="flex-shrink-0" />}
          {integration.rotationDueDays <= 0
            ? `Key rotation ${Math.abs(integration.rotationDueDays)}d overdue`
            : `Rotate key in ${integration.rotationDueDays} days`}
        </div>
      )}
    </button>
  )
}

// ─── Category defaults picker ────────────────────────────────────────────────

function CategoryDefaultsPicker({
  connected,
  primaryId,
  secondaryId,
  onPrimary,
  onSecondary,
}: {
  connected: Integration[]
  primaryId?: string
  secondaryId?: string
  onPrimary: (id: string) => void
  onSecondary: (id: string) => void
}) {
  if (connected.length === 0) return null
  const fallbackOptions = connected.filter(i => i.id !== primaryId)
  return (
    <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
      {/* Primary */}
      <div className="flex items-center gap-1">
        <span className="text-[9px] font-bold text-teal-700 uppercase tracking-wide">Primary</span>
        <select
          value={primaryId ?? ''}
          onChange={e => {
            const newPrimary = e.target.value
            // If new primary matches existing secondary, clear secondary
            if (newPrimary && newPrimary === secondaryId) onSecondary('')
            onPrimary(newPrimary)
          }}
          onClick={e => e.stopPropagation()}
          className="w-28 text-[11px] border border-teal-200 bg-white text-teal-800 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-teal-400 cursor-pointer"
        >
          <option value="">None</option>
          {connected.map(i => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
      </div>
      {/* Fallback — only show if ≥2 connected */}
      {connected.length >= 2 && (
        <>
          <span className="text-[10px] text-text-tertiary">·</span>
          <div className="flex items-center gap-1">
            <span className="text-[9px] font-bold text-amber-700 uppercase tracking-wide">Fallback</span>
            <select
              value={secondaryId ?? ''}
              onChange={e => onSecondary(e.target.value)}
              onClick={e => e.stopPropagation()}
              className="w-28 text-[11px] border border-amber-200 bg-white text-amber-800 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer"
            >
              <option value="">None</option>
              {fallbackOptions.map(i => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function IntegrationsPage() {
  const { role, isLoading } = useAuth()
  const router = useRouter()

  // Only company admins (admin / founder) may manage integrations
  useEffect(() => {
    if (!isLoading && role === 'staff') {
      router.replace('/dashboard')
    }
  }, [role, isLoading, router])

  const [selected,      setSelected]     = useState<Integration | null>(null)
  const [search,        setSearch]       = useState('')
  type FilterKey = 'all' | 'connected' | 'attention' | IntegrationCategory
  const [activeFilter,  setActiveFilter] = useState<FilterKey>('all')
  const [addedAppIds,   setAddedAppIds]  = useState<Set<string>>(new Set())
  const [showBrowse,    setShowBrowse]   = useState(false)
  // Primary / fallback selections per category — persisted to localStorage
  const [primaryApps, setPrimaryApps] = useState<Partial<Record<IntegrationCategory, string>>>(() => {
    if (typeof window === 'undefined') return {}
    try { return JSON.parse(localStorage.getItem('fw:integration:primary') ?? '{}') } catch { return {} }
  })
  const [secondaryApps, setSecondaryApps] = useState<Partial<Record<IntegrationCategory, string>>>(() => {
    if (typeof window === 'undefined') return {}
    try { return JSON.parse(localStorage.getItem('fw:integration:secondary') ?? '{}') } catch { return {} }
  })

  // Persist whenever selections change
  useEffect(() => {
    try { localStorage.setItem('fw:integration:primary', JSON.stringify(primaryApps)) } catch {}
  }, [primaryApps])
  useEffect(() => {
    try { localStorage.setItem('fw:integration:secondary', JSON.stringify(secondaryApps)) } catch {}
  }, [secondaryApps])

  function addApp(id: string) {
    setAddedAppIds(prev => { const s = new Set(prev); s.add(id); return s })
  }

  const addedIntegrations: Integration[] = [...addedAppIds].map(id => {
    const app = ADDITIONAL_APPS_CATALOG.find(a => a.id === id)!
    return {
      id:          app.id,
      name:        app.name,
      description: app.description,
      category:    app.category,
      icon:        <LetterIcon name={app.name} />,
      status:      'not_connected' as const,
      difficulty:  'moderate' as const,
      fields:      [],
    }
  })

  const allIntegrations: Integration[] = [...INTEGRATIONS, ...addedIntegrations]

  // Auto-open the modal for a specific integration via ?open=<id> URL param
  useEffect(() => {
    if (typeof window === 'undefined') return
    const openId = new URLSearchParams(window.location.search).get('open')
    if (!openId) return
    const match = INTEGRATIONS.find(i => i.id === openId)
    if (match) setSelected(match)
  }, [])

  if (isLoading || role === 'staff') return null

  // ── Counts ────────────────────────────────────────────────────────────────
  const connectedCount = allIntegrations.filter(i => i.status === 'connected').length
  const attentionCount = allIntegrations.filter(i => i.status === 'connected' && i.rotationDueDays != null).length
  const catCounts      = Object.fromEntries(
    CATEGORY_ORDER.map(cat => [cat, allIntegrations.filter(i => i.category === cat).length])
  ) as Record<IntegrationCategory, number>

  // ── Nav items ─────────────────────────────────────────────────────────────
  const TOP_NAV: { key: FilterKey; label: string; count: number; alert?: boolean }[] = [
    { key: 'all',       label: 'All',            count: allIntegrations.length },
    { key: 'connected', label: 'Connected',       count: connectedCount },
    { key: 'attention', label: 'Needs Attention', count: attentionCount, alert: attentionCount > 0 },
  ]
  const CAT_NAV = CATEGORY_ORDER.map(cat => ({
    key: cat as FilterKey,
    label: CATEGORY_LABELS[cat].label,
    count: catCounts[cat],
  }))

  // ── Grid helper ───────────────────────────────────────────────────────────
  function renderGrid(items: Integration[], primaryId?: string, secondaryId?: string) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map(integration => (
          <IntegrationCard
            key={integration.id}
            integration={integration}
            onOpen={() => setSelected(integration)}
            role={
              integration.id === primaryId ? 'primary'
              : integration.id === secondaryId ? 'secondary'
              : undefined
            }
          />
        ))}
      </div>
    )
  }

  // ── Nav button ────────────────────────────────────────────────────────────
  function NavBtn({ item }: { item: { key: FilterKey; label: string; count: number; alert?: boolean } }) {
    const isActive = activeFilter === item.key
    return (
      <button
        onClick={() => setActiveFilter(item.key)}
        className={[
          'w-full flex items-center gap-2 px-2 py-[7px] rounded-lg text-[13px] font-medium text-left transition-colors',
          isActive
            ? 'bg-accent/10 text-accent'
            : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
        ].join(' ')}
      >
        <span className={[
          'w-1.5 h-1.5 rounded-full flex-shrink-0',
          isActive      ? 'bg-accent'
          : item.alert  ? 'bg-amber-400'
          :               'bg-border-default',
        ].join(' ')} />
        <span className="truncate flex-1">{item.label}</span>
        {item.count > 0 && (
          <span className={[
            'flex-shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none tabular-nums',
            isActive      ? 'bg-accent text-white'
            : item.alert  ? 'bg-amber-200 text-amber-800'
            :               'bg-[#EBE6DF] text-[#6B7280]',
          ].join(' ')}>
            {item.count}
          </span>
        )}
      </button>
    )
  }

  // ── Search ────────────────────────────────────────────────────────────────
  const searchQuery = search.trim().toLowerCase()
  const searchResults = searchQuery.length > 0
    ? allIntegrations.filter(i =>
        i.name.toLowerCase().includes(searchQuery) ||
        i.description.toLowerCase().includes(searchQuery)
      )
    : null

  return (
    <div className="min-h-screen page-gradient">
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <RiPlugLine size={20} className="text-accent" />
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">Integrations</h1>
          </div>
          <p className="mt-1 text-[13px] text-text-secondary">
            Connect email providers, AI models, payment processors, and storage to power your automation flows.
          </p>
        </div>
        <button
          onClick={() => setShowBrowse(true)}
          className="flex-shrink-0 btn-primary mt-1"
        >
          <RiAddCircleLine size={14} />
          Add more apps
        </button>
      </div>

      {/* Sidebar layout */}
      <div className="flex gap-8">

        {/* ── Left sidebar nav ──────────────────────────────────────────── */}
        {/* Spacer keeps the flex column width; inner div is sticky within the scroll container */}
        <div className="w-[220px] flex-shrink-0">
          <div className="sticky top-8 w-[220px] overflow-y-auto pb-8" style={{ maxHeight: 'calc(100vh - 2rem)' }}>

            {/* Status group */}
            <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest px-2 mb-2">Filter</p>
            <nav className="space-y-0.5 mb-5">
              {TOP_NAV.map(item => <NavBtn key={item.key} item={item} />)}
            </nav>

            {/* Category group */}
            <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest px-2 mb-2">Category</p>
            <nav className="space-y-0.5">
              {CAT_NAV.map(item => <NavBtn key={item.key} item={item} />)}
            </nav>
          </div>
        </div>

        {/* ── Main content ─────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 space-y-6">

          {/* Search bar */}
          <div className="relative">
            <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search integrations…"
              className="w-full rounded-lg border border-border-default bg-surface pl-8 pr-8 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
              >
                <RiCloseLine size={14} />
              </button>
            )}
          </div>

          {/* ── Search results ──────────────────────────────────────────── */}
          {searchResults !== null ? (
            searchResults.length === 0 ? (
              <div className="text-center py-16 text-[13px] text-text-tertiary">
                No integrations match &ldquo;{search}&rdquo;
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-[11px] text-text-tertiary mb-3">
                  {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;
                </p>
                {renderGrid(searchResults)}
              </div>
            )
          ) : (
            <div className="space-y-8">
              {/* All — grouped by category */}
              {activeFilter === 'all' && CATEGORY_ORDER.map(cat => {
                const meta      = CATEGORY_LABELS[cat]
                const items     = allIntegrations.filter(i => i.category === cat)
                if (items.length === 0) return null
                const connected = items.filter(i => i.status === 'connected')
                const primaryId   = primaryApps[cat]
                const secondaryId = secondaryApps[cat]
                return (
                  <section key={cat}>
                    <div className="mb-3 flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <h2 className="text-[14px] font-semibold text-text-primary">{meta.label}</h2>
                        <p className="text-[12px] text-text-tertiary mt-0.5">{meta.description}</p>
                      </div>
                      <CategoryDefaultsPicker
                        connected={connected}
                        primaryId={primaryId}
                        secondaryId={secondaryId}
                        onPrimary={id => setPrimaryApps(prev => ({ ...prev, [cat]: id }))}
                        onSecondary={id => setSecondaryApps(prev => ({ ...prev, [cat]: id }))}
                      />
                    </div>
                    {renderGrid(items, primaryId, secondaryId)}
                  </section>
                )
              })}

              {/* Connected */}
              {activeFilter === 'connected' && renderGrid(allIntegrations.filter(i => i.status === 'connected'))}

              {/* Needs Attention */}
              {activeFilter === 'attention' && renderGrid(
                allIntegrations.filter(i => i.status === 'connected' && i.rotationDueDays != null)
              )}

              {/* Category */}
              {CATEGORY_ORDER.includes(activeFilter as IntegrationCategory) && (() => {
                const cat       = activeFilter as IntegrationCategory
                const meta      = CATEGORY_LABELS[cat]
                const items     = allIntegrations.filter(i => i.category === cat)
                const connected = items.filter(i => i.status === 'connected')
                const primaryId   = primaryApps[cat]
                const secondaryId = secondaryApps[cat]
                return (
                  <section>
                    <div className="mb-3 flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <h2 className="text-[14px] font-semibold text-text-primary">{meta.label}</h2>
                        <p className="text-[12px] text-text-tertiary mt-0.5">{meta.description}</p>
                      </div>
                      <CategoryDefaultsPicker
                        connected={connected}
                        primaryId={primaryId}
                        secondaryId={secondaryId}
                        onPrimary={id => setPrimaryApps(prev => ({ ...prev, [cat]: id }))}
                        onSecondary={id => setSecondaryApps(prev => ({ ...prev, [cat]: id }))}
                      />
                    </div>
                    {renderGrid(items, primaryId, secondaryId)}
                  </section>
                )
              })()}
            </div>
          )}

        </div>
      </div>

      {/* Integration configure modal */}
      {selected && (
        <IntegrationModal
          integration={selected}
          onClose={() => setSelected(null)}
          isPrimary={primaryApps[selected.category] === selected.id}
          isSecondary={secondaryApps[selected.category] === selected.id}
          onSetPrimary={() => {
            // If this app is the current fallback, clear fallback first
            if (secondaryApps[selected.category] === selected.id) {
              setSecondaryApps(prev => ({ ...prev, [selected.category]: '' }))
            }
            setPrimaryApps(prev => ({ ...prev, [selected.category]: selected.id }))
          }}
          onClearPrimary={() => setPrimaryApps(prev => ({ ...prev, [selected.category]: '' }))}
          onSetSecondary={() => {
            // If this app is the current primary, clear primary first
            if (primaryApps[selected.category] === selected.id) {
              setPrimaryApps(prev => ({ ...prev, [selected.category]: '' }))
            }
            setSecondaryApps(prev => ({ ...prev, [selected.category]: selected.id }))
          }}
          onClearSecondary={() => setSecondaryApps(prev => ({ ...prev, [selected.category]: '' }))}
        />
      )}

      {/* Browse & add apps panel */}
      {showBrowse && (
        <BrowseAppsPanel
          addedIds={addedAppIds}
          onAdd={addApp}
          onClose={() => setShowBrowse(false)}
        />
      )}
    </div>
    </div>
  )
}
