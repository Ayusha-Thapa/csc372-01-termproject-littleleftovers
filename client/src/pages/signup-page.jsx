/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Signup page.
 */
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthForm from '../components/auth-form.jsx'

/**
 * Signup form. The server logs the new user in right away.
 * @param {object} props
 * @param {object|null} props.user - logged-in user, or null
 * @param {Function} props.onSignup - makes an account with (email, password)
 * @returns {JSX.Element} the page
 */
function SignupPage({ user, onSignup }) {
  let location = useLocation()
  let goTo = location.state?.from || '/recipe-box'

  if (user) {
    return <Navigate to={goTo} replace />
  }

  return (
    <section className="auth-page" aria-labelledby="signup-heading">
      <h1 id="signup-heading">Start your recipe box</h1>
      <p className="section-intro">Save your favorites. Make the most of what you have.</p>
      <AuthForm
        submitLabel="Create account"
        passwordAutoComplete="new-password"
        onSubmit={onSignup}
      />
      <p className="auth-switch">
        Already have an account? <Link to="/login" state={location.state}>Log in</Link>
      </p>
    </section>
  )
}

export default SignupPage
