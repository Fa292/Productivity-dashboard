import { useContext, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/Authcontext.jsx'
import { messageForError } from '../services/authService.js'
import AuthLayout from '../layouts/AuthLayout.jsx'
import AuthField from '../components/auth/AuthField.jsx'
import AuthFeedback from '../components/auth/AuthFeedback.jsx'
import AuthSubmitButton from '../components/auth/AuthSubmitButton.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Only return the user to an internal path, never an absolute/external URL.
function safeRedirect(from) {
  if (from && typeof from.pathname === 'string' && from.pathname.startsWith('/') && !from.pathname.startsWith('//')) {
    return `${from.pathname}${from.search || ''}`
  }
  return '/dashboard'
}

export default function Login() {
  const { status, signIn } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const destination = safeRedirect(location.state?.from)

  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const [values, setValues] = useState({ email: '', password: '' })
  const [remember, setRemember] = useState(true)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)

  // A signed-in visitor (including the initial session restore) continues
  // straight into the workspace rather than seeing the sign-in form.
  if (status === 'authenticated') {
    return <Navigate to={destination} replace />
  }

  const update = (name) => (event) => {
    setValues((prev) => ({ ...prev, [name]: event.target.value }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function validate() {
    const errors = {}
    if (!values.email.trim()) {
      errors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    if (!values.password) {
      errors.password = 'Enter your password.'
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
      // Move focus to the first invalid field.
      if (errors.email) emailRef.current?.focus()
      else if (errors.password) passwordRef.current?.focus()
      return
    }

    setFieldErrors({})
    setPending(true)
    try {
      await signIn({ email: values.email.trim(), password: values.password, remember })
      navigate(destination, { replace: true })
    } catch (error) {
      setFormError(messageForError(error))
      passwordRef.current?.focus()
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your Helix workspace."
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
          value={values.email}
          onChange={update('email')}
          error={fieldErrors.email}
          placeholder="you@company.com"
        />

        <AuthField
          ref={passwordRef}
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={pending}
          value={values.password}
          onChange={update('password')}
          error={fieldErrors.password}
          labelAction={
            <Link
              to="/forgot-password"
              className="rounded-sm text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800"
            >
              Forgot password?
            </Link>
          }
        />

        <label className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-300">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            disabled={pending}
            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:focus-visible:ring-offset-gray-800"
          />
          Keep me signed in
        </label>

        {formError && <AuthFeedback tone="error">{formError}</AuthFeedback>}

        <AuthSubmitButton pending={pending} pendingLabel="Signing in…">
          Sign in
        </AuthSubmitButton>
      </form>

      {/* Announce submission state to assistive tech without moving focus. */}
      <div aria-live="polite" className="sr-only">
        {pending ? 'Signing in…' : ''}
      </div>

      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        New to Helix?{' '}
        <Link
          to="/register"
          className="rounded-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
