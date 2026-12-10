/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Footer shown on every page, with credit to Spoonacular.
 */

/**
 * Site footer. Spoonacular's free plan asks for a link back to their API.
 * @returns {JSX.Element} the footer
 */
function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Recipe data and photos from{' '}
        <a href="https://spoonacular.com/food-api">Spoonacular</a>
      </p>
      <p>Ayusha Thapa</p>
    </footer>
  )
}

export default SiteFooter
