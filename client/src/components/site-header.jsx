/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Header shown on every page: the logo, site name, tagline, and main links.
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
    <header id="site-header">
      <div id="header-inner">
        <div>
          {/* empty alt: the site name next to it already labels the link */}
          <Link to="/" id="brand-link">
            <img id="brand-logo" src="/favicon.svg" alt="" width="36" height="36" />
            Little Leftovers
          </Link>
          <p id="brand-tagline">Turn what you have into something delicious.</p>
        </div>

        <nav aria-label="Main">
          <ul id="nav-list">
            <li><NavLink to="/" end className="nav-link">Find recipes</NavLink></li>
            <li><NavLink to="/recipe-box" className="nav-link">My recipe box</NavLink></li>
            {user ? (
              <li>
                <button type="button" id="logout-button" className="nav-link" onClick={onLogout}>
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
