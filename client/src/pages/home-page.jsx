/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Home page: search by ingredients and see matching recipes.
 */
import SearchForm from '../components/search-form.jsx'
import RecipeCard from '../components/recipe-card.jsx'
import SaveButton from '../components/save-button.jsx'

/**
 * Shows the search form and whatever state the search is in
 * (not searched yet, loading, error, no results, or results).
 * The search data lives in App so it's still here when you come back to this page.
 * @param {object} props
 * @param {object} props.search - { status, results, error, values }
 * @param {Function} props.onSearch - runs a new search
 * @param {object|null} props.user - logged-in user, or null
 * @param {Set<number>} props.savedIds - spoonacular ids already in the recipe box
 * @param {Function} props.onSave - saves a recipe
 * @returns {JSX.Element} the home page
 */
function HomePage({ search, onSearch, user, savedIds, onSave }) {
  let isLoading = search.status === 'loading'

  return (
    <>
      <section id="search-section" aria-labelledby="search-heading">
        <h1 id="search-heading">What&rsquo;s in your fridge?</h1>
        <p className="section-intro">
          List a few ingredients you&rsquo;d like to use up, and we&rsquo;ll find
          recipes that use all of them.
        </p>
        <SearchForm initialValues={search.values} onSearch={onSearch} isLoading={isLoading} />
      </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading" className="visually-hidden">Search results</h2>

        {/* screen readers announce changes in this area */}
        <div aria-live="polite">
          {isLoading && <p className="status-message">Looking for recipes…</p>}

          {search.status === 'error' && (
            <p className="message message-error">{search.error}</p>
          )}

          {search.status === 'done' && search.results.length === 0 && (
            <div className="status-message">
              <p className="status-title">No matching recipes found.</p>
              <p>Try adjusting your ingredients or filters.</p>
            </div>
          )}
        </div>

        {search.status === 'done' && search.results.length > 0 && (
          <>
            <div className="recipe-grid">
              {search.results.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe}>
                  <SaveButton
                    recipe={recipe}
                    user={user}
                    isSaved={savedIds.has(recipe.id)}
                    onSave={onSave}
                  />
                </RecipeCard>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  )
}

export default HomePage
