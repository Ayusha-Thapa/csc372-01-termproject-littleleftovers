/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Login page.
 */
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthForm from '../components/auth-form.jsx'

/**
 * Login form. Once logged in, it sends you back to the page you came from
 * (like a recipe you wanted to save), or to your recipe box.
 * @param {object} props
 * @param {object|null} props.user - logged-in user, or null
 * @param {Function} props.onLogin - logs in with (email, password)
 * @returns {JSX.Element} the page
 */
function LoginPage({ user, onLogin }) {
  let location = useLocation()
  let goTo = location.state?.from || '/recipe-box'

  if (user) {
    return <Navigate to={goTo} replace />
  }

  return (
    <section className="auth-page" aria-labelledby="login-heading">
      <h1 id="login-heading">Welcome back</h1>
      <p className="section-intro">Log in to save recipes and open your little recipe box.</p>
      <AuthForm
        submitLabel="Log in"
        passwordAutoComplete="current-password"
        onSubmit={onLogin}
      />
      <p className="auth-switch">
        New here? <Link to="/signup" state={location.state}>Create an account</Link>
      </p>
    </section>
  )
}

export default LoginPage
