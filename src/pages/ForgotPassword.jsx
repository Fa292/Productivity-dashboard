import { useContext, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { AuthContext } from '../context/Authcontext.jsx'
import { requestPasswordReset, messageForError } from '../services/authService.js'
import AuthLayout from '../layouts/AuthLayout.jsx'
import AuthField from '../components/auth/AuthField.jsx'
import AuthFeedback from '../components/auth/AuthFeedback.jsx'
import AuthSubmitButton from '../components/auth/AuthSubmitButton.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const BACK_LINK_CLASS =
  'rounded-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800'

export default function ForgotPassword() {
  const { status } = useContext(AuthContext)

  const emailRef = useRef(null)
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  // The email the confirmation was sent for; non-empty means "sent" state.
  const [sentTo, setSentTo] = useState('')

  // A signed-in visitor already has access and doesn't need recovery.
  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return

    setFormError('')
    const trimmed = email.trim()
    if (!trimmed) {
      setFieldError('Enter your email address.')
      emailRef.current?.focus()
      return
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setFieldError('Enter a valid email address.')
      emailRef.current?.focus()
      return
    }

    setFieldError('')
    setPending(true)
    try {
      await requestPasswordReset({ email: trimmed })
      setSentTo(trimmed)
    } catch (error) {
      setFormError(messageForError(error))
      emailRef.current?.focus()
    } finally {
      setPending(false)
    }
  }

  // Confirmation state. We never reveal whether an account exists, so the
  // message is intentionally conditional on "if an account exists".
  if (sentTo) {
    return (
      <AuthLayout title="Check your email" description="One more step to reset your password.">
        <AuthFeedback tone="success">
          If an account exists for <span className="font-medium">{sentTo}</span>, we’ve sent a link to
          reset your password. The link expires in 30 minutes.
        </AuthFeedback>

        <p className="mt-5 text-sm leading-6 text-gray-500 dark:text-gray-400">
          Didn’t get it? Check your spam folder, or{' '}
          <button
            type="button"
            onClick={() => {
              setSentTo('')
              setEmail('')
              // Return focus to the field for a quick retry.
              requestAnimationFrame(() => emailRef.current?.focus())
            }}
            className={`${BACK_LINK_CLASS} underline-offset-2 hover:underline`}
          >
            try a different email
          </button>
          .
        </p>

        <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          <Link to="/login" className={BACK_LINK_CLASS}>
            Back to sign in
          </Link>
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your email and we’ll send you a link to get back in."
    >
      <form onSubmit={handleSubmit} className="space-y-5" aria-busy={pending} noValidate>
        <AuthField
          ref={emailRef}
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={pending}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (fieldError) setFieldError('')
          }}
          error={fieldError}
          placeholder="you@company.com"
        />

        {formError && <AuthFeedback tone="error">{formError}</AuthFeedback>}

        <AuthSubmitButton pending={pending} pendingLabel="Sending link…">
          Send reset link
        </AuthSubmitButton>
      </form>

      {/* Announce submission state to assistive tech without moving focus. */}
      <div aria-live="polite" className="sr-only">
        {pending ? 'Sending reset link…' : ''}
      </div>

      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        Remembered it?{' '}
        <Link to="/login" className={BACK_LINK_CLASS}>
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
