export function PageFooter() {
  return (
    <footer className="px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 max-w-6xl mx-auto w-full">
      <div className="border-t border-border-subtle pt-4 sm:pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <p className="text-[11px] text-text-tertiary">
          © 2026 Flowerk.io. All rights reserved.
        </p>
        <div className="flex items-center gap-5">
          <a
            href="#"
            className="text-[11px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            Privacy Policy
          </a>
          <a
            href="#"
            className="text-[11px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            Terms of Service
          </a>
          <a
            href="#"
            className="text-[11px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            Help &amp; Support
          </a>
          <span className="text-[11px] text-text-tertiary">v0.1.0</span>
        </div>
      </div>
    </footer>
  )
}
