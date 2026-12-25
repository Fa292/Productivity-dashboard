import { useContext, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthContext } from '../context/Authcontext.jsx'
import { resetPassword, AuthError, messageForError } from '../services/authService.js'
import AuthLayout from '../layouts/AuthLayout.jsx'
import AuthField from '../components/auth/AuthField.jsx'
import AuthFeedback from '../components/auth/AuthFeedback.jsx'
import AuthSubmitButton from '../components/auth/AuthSubmitButton.jsx'

const MIN_PASSWORD_LENGTH = 8

const LINK_CLASS =
  'rounded-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800'

// Shared card for a dead-end link: no token in the URL, or the backend
// rejected the token as invalid/expired. Offers a way to request another.
function InvalidLink() {
  return (
    <AuthLayout title="Link no longer valid" description="This password reset link can’t be used.">
      <AuthFeedback tone="error">
        This reset link is invalid or has expired. Reset links can only be used once and expire after
        30 minutes.
      </AuthFeedback>

      <div className="mt-6">
        <Link
          to="/forgot-password"
          className="flex h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-5 text-base font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
        >
          Request a new link
        </Link>
      </div>

      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        <Link to="/login" className={LINK_CLASS}>
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default function ResetPassword() {
  const { status } = useContext(AuthContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const passwordRef = useRef(null)
  const confirmRef = useRef(null)

  const [values, setValues] = useState({ password: '', confirm: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  // Set true once the backend rejects the token mid-submit.
  const [linkDead, setLinkDead] = useState(false)
  const [done, setDone] = useState(false)

  // A signed-in visitor doesn't need to reset via a link.
  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }

  // No token at all is a dead link before the user types anything.
  if (!token || linkDead) {
    return <InvalidLink />
  }

  const update = (name) => (event) => {
    setValues((prev) => ({ ...prev, [name]: event.target.value }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function validate() {
    const errors = {}
    if (!values.password) {
      errors.password = 'Choose a new password.'
    } else if (values.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    }
    if (!values.confirm) {
      errors.confirm = 'Re-enter your new password.'
    } else if (values.confirm !== values.password) {
      errors.confirm = 'Passwords don’t match.'
    }
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return

    setFormError('')
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      if (errors.password) passwordRef.current?.focus()
      else if (errors.confirm) confirmRef.current?.focus()
      return
    }

    setFieldErrors({})
    setPending(true)
    try {
      await resetPassword({ token, password: values.password })
      setDone(true)
    } catch (error) {
      // An invalid/expired token takes over the whole screen; other failures
      // (e.g. connection) stay inline so the user can retry.
      if (error instanceof AuthError && error.code === 'invalid_token') {
        setLinkDead(true)
      } else {
        setFormError(messageForError(error))
        passwordRef.current?.focus()
      }
    } finally {
      setPending(false)
    }
  }

  if (done) {
    return (
      <AuthLayout title="Password updated" description="Your password has been changed.">
        <AuthFeedback tone="success">
          You can now sign in with your new password.
        </AuthFeedback>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-5 text-base font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
          >
            Continue to sign in
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Choose a new password" description="Set a new password for your Helix account.">
      <form onSubmit={handleSubmit} className="space-y-5" aria-busy={pending} noValidate>
        <AuthField
          ref={passwordRef}
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          disabled={pending}
          value={values.password}
          onChange={update('password')}
          error={fieldErrors.password}
          hint={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
        />

        <AuthField
          ref={confirmRef}
          label="Confirm new password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          disabled={pending}
          value={values.confirm}
          onChange={update('confirm')}
          error={fieldErrors.confirm}
        />

        {formError && <AuthFeedback tone="error">{formError}</AuthFeedback>}

        <AuthSubmitButton pending={pending} pendingLabel="Updating password…">
          Update password
        </AuthSubmitButton>
      </form>

      {/* Announce submission state to assistive tech without moving focus. */}
      <div aria-live="polite" className="sr-only">
        {pending ? 'Updating password…' : ''}
      </div>

      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        <Link to="/login" className={LINK_CLASS}>
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
