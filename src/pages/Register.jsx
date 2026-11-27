import { useContext, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/Authcontext.jsx'
import { messageForError } from '../services/authService.js'
import AuthLayout from '../layouts/AuthLayout.jsx'
import AuthField from '../components/auth/AuthField.jsx'
import AuthFeedback from '../components/auth/AuthFeedback.jsx'
import AuthSubmitButton from '../components/auth/AuthSubmitButton.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

export default function Register() {
  const { status, signUp } = useContext(AuthContext)
  const navigate = useNavigate()

  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const confirmRef = useRef(null)

  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)

  // A signed-in visitor goes straight into the workspace rather than seeing
  // the registration form.
  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }

  const update = (name) => (event) => {
    setValues((prev) => ({ ...prev, [name]: event.target.value }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function validate() {
    const errors = {}
    if (!values.name.trim()) {
      errors.name = 'Enter your name.'
    }
    if (!values.email.trim()) {
      errors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    if (!values.password) {
      errors.password = 'Choose a password.'
    } else if (values.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    }
    if (!values.confirm) {
      errors.confirm = 'Re-enter your password.'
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
      // Move focus to the first invalid field.
      if (errors.name) nameRef.current?.focus()
      else if (errors.email) emailRef.current?.focus()
      else if (errors.password) passwordRef.current?.focus()
      else if (errors.confirm) confirmRef.current?.focus()
      return
    }

    setFieldErrors({})
    setPending(true)
    try {
      await signUp({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        remember: true,
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormError(messageForError(error))
      emailRef.current?.focus()
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Start organizing your work in Helix."
    >
      <form onSubmit={handleSubmit} className="space-y-5" aria-busy={pending} noValidate>
        <AuthField
          ref={nameRef}
          label="Name"
          name="name"
          type="text"
          autoComplete="name"
          required
          disabled={pending}
          value={values.name}
          onChange={update('name')}
          error={fieldErrors.name}
          placeholder="Maya Okonkwo"
        />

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
          label="Confirm password"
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

        <AuthSubmitButton pending={pending} pendingLabel="Creating account…">
          Create account
        </AuthSubmitButton>
      </form>

      {/* Announce submission state to assistive tech without moving focus. */}
      <div aria-live="polite" className="sr-only">
        {pending ? 'Creating account…' : ''}
      </div>

      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="rounded-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
