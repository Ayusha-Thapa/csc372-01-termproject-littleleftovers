/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Email and password form, shared by the login and signup pages.
 */
import { useState } from 'react'

/**
 * Email/password form. Checks the basics, then calls onSubmit.
 * If onSubmit throws, the error message is shown above the button.
 * @param {object} props
 * @param {string} props.submitLabel - button text, like "Log in"
 * @param {string} props.passwordAutoComplete - "current-password" or "new-password"
 * @param {Function} props.onSubmit - called with (email, password)
 * @returns {JSX.Element} the form
 */
function AuthForm({ submitLabel, passwordAutoComplete, onSubmit }) {
  let [email, setEmail] = useState('')
  let [password, setPassword] = useState('')
  let [error, setError] = useState('')
  let [submitting, setSubmitting] = useState(false)

  /**
   * Checks the form and sends it.
   * @param {Event} event - form submit event
   */
  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    // bcrypt only uses 72 bytes, so the server won't take longer passwords
    if (new TextEncoder().encode(password).length > 72) {
      setError('Password is too long.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      await onSubmit(email.trim(), password)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete={passwordAutoComplete}
        />
      </div>

      {error && <p className="message message-error" role="alert">{error}</p>}

      <button type="submit" className="button button-primary button-full" disabled={submitting}>
        {submitting ? 'One moment…' : submitLabel}
      </button>
    </form>
  )
}

export default AuthForm
