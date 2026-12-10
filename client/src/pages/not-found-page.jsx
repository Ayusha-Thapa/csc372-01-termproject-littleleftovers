/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Page shown for urls that don't match any route.
 */
import { Link } from 'react-router-dom'

/**
 * "Page not found" message with a link home.
 * @returns {JSX.Element} the page
 */
function NotFoundPage() {
  return (
    <section className="simple-page">
      <h1>Page not found</h1>
      <p>We couldn&rsquo;t find that page.</p>
      <p><Link to="/">Back to finding recipes</Link></p>
    </section>
  )
}

export default NotFoundPage
