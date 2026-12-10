/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Header shown on every page: the site name, tagline, and main links.
 */
import { Link, NavLink } from 'react-router-dom'

/**
 * Site header with navigation. The links change when someone is logged in.
 * NavLink adds aria-current="page" to the link for the page you're on.
 * @param {object} props
 * @param {object|null} props.user - logged-in user, or null
 * @param {Function} props.onLogout - logs the user out
 * @returns {JSX.Element} the header
 */
function SiteHeader({ user, onLogout }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <div className="brand">
          <Link to="/" className="brand-name">Little Leftovers</Link>
          <p className="brand-tagline">Turn what you have into something delicious.</p>
        </div>

        <nav aria-label="Main">
          <ul className="nav-list">
            <li><NavLink to="/" end className="nav-link">Find recipes</NavLink></li>
            <li><NavLink to="/recipe-box" className="nav-link">My recipe box</NavLink></li>
            {user ? (
              <li>
                <button type="button" className="nav-link nav-button" onClick={onLogout}>
                  Log out
                </button>
              </li>
            ) : (
              <>
                <li><NavLink to="/login" className="nav-link">Log in</NavLink></li>
                <li><NavLink to="/signup" className="nav-link">Sign up</NavLink></li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default SiteHeader
