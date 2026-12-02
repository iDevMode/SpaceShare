'use client'

import { cn } from '@/lib/utils'

/** Errors from the Host API, keyed by field path ("address.postcode"), plus a general message. */
export interface FormErrors {
  message?: string
  fields: Record<string, string>
}

export const NO_ERRORS: FormErrors = { fields: {} }

/** Sends a form as JSON and turns a refusal into FormErrors. */
export async function submitJson(
  url: string,
  method: 'POST' | 'PUT',
  body: unknown
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; errors: FormErrors }> {
  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return { ok: false, errors: { message: 'You seem to be offline. Please try again.', fields: {} } }
  }
  const data = await response.json().catch(() => ({}))
  if (response.ok) return { ok: true, data }
  const fields: Record<string, string> = { ...(data.fields ?? {}) }
  if (data.field) fields[data.field] = data.error
  return { ok: false, errors: { message: data.error ?? 'Something went wrong. Please try again.', fields } }
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="text-sm font-semibold">{label}</span>
      {hint && <span className="block text-sm text-mute">{hint}</span>}
      {children}
      {error && <span className="block text-sm text-red-600">{error}</span>}
    </label>
  )
}

export const inputClass = (invalid?: boolean) =>
  cn(
    'block w-full rounded-control border bg-surface px-3 py-2.5 text-base md:text-sm',
    invalid ? 'border-red-500' : 'border-line focus:border-ink'
  )

export function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 border-t border-line pt-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-4 w-full text-lg font-semibold">{title}</legend>
      <div className="clear-left space-y-4">{children}</div>
    </fieldset>
  )
}

export function FormMessage({ errors, saved }: { errors: FormErrors; saved?: string }) {
  if (errors.message) {
    return (
      <p role="alert" className="rounded-control bg-red-50 p-3 text-sm text-red-700">
        {errors.message}
      </p>
    )
  }
  if (saved) {
    return (
      <p role="status" className="rounded-control bg-soft p-3 text-sm">
        {saved}
      </p>
    )
  }
  return null
}
