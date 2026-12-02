import Link from 'next/link'

/** The "I agree" box for the Guest terms and privacy policy. */
export function GuestTermsCheckbox({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className="flex items-start gap-2 text-sm text-slate-700">
      <input
        type="checkbox"
        name="acceptedGuestTerms"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="mt-0.5 h-4 w-4"
      />
      <span>
        I agree to the{' '}
        <Link href="/terms/guest" target="_blank" className="font-medium text-blue-600 hover:underline">
          Guest terms
        </Link>{' '}
        and{' '}
        <Link href="/privacy" target="_blank" className="font-medium text-blue-600 hover:underline">
          privacy policy
        </Link>
        .
      </span>
    </label>
  )
}

/** Set before a Google sign-up leaves the sign-up page, so the welcome page can keep the box ticked. */
export const GUEST_TERMS_TICKED_KEY = 'spaceshare:guest-terms-ticked'
