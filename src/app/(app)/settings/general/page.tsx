import { redirect } from 'next/navigation'

// This route has been superseded by the new settings layout.
// Redirect visitors to the profile page.
export default function GeneralSettingsRedirect() {
  redirect('/settings/profile')
}
