/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Home page: search by ingredients and see matching recipes,
 * three at a time.
 */
import { useEffect, useRef } from 'react'
import SearchForm from '../components/search-form.jsx'
import RecipeCard from '../components/recipe-card.jsx'
import SaveButton from '../components/save-button.jsx'

let RECIPES_PER_PAGE = 3

/**
 * Shows the search form and whatever state the search is in
 * (not searched yet, loading, error, no results, or results).
 * The search data lives in App so it's still here when you come back to this page.
 * @param {object} props
 * @param {object} props.search - { status, results, page, error, values }
 * @param {Function} props.onSearch - runs a new search
 * @param {Function} props.onPageChange - shows a different page of results
 * @param {object|null} props.user - logged-in user, or null
 * @param {Set<number>} props.savedIds - spoonacular ids already in the recipe box
 * @param {Function} props.onSave - saves a recipe
 * @returns {JSX.Element} the home page
 */
function HomePage({ search, onSearch, onPageChange, user, savedIds, onSave }) {
  let isLoading = search.status === 'loading'
  let previousButton = useRef(null)
  let nextButton = useRef(null)
  let pressedPageButton = useRef(false)

  // work out which 3 results to show
  let pageCount = Math.ceil(search.results.length / RECIPES_PER_PAGE)
  let page = Math.min(search.page, Math.max(pageCount - 1, 0))
  let start = page * RECIPES_PER_PAGE
  let pageResults = search.results.slice(start, start + RECIPES_PER_PAGE)
  let isFirstPage = page === 0
  let isLastPage = page >= pageCount - 1

  /**
   * Keeps keyboard focus on a page button. When you reach the first or
   * last page, the button you pressed gets disabled, so focus moves to the other one.
   */
  useEffect(() => {
    if (!pressedPageButton.current) {
      return
    }
    pressedPageButton.current = false
    if (isLastPage && !isFirstPage) {
      previousButton.current?.focus()
    } else if (isFirstPage && !isLastPage) {
      nextButton.current?.focus()
    }
  }, [page, isFirstPage, isLastPage])

  /**
   * Moves to another page of results.
   * @param {number} newPage - page number, starting at 0
   */
  function showPage(newPage) {
    pressedPageButton.current = true
    onPageChange(newPage)
  }

  return (
    <>
      <section id="search-section" aria-labelledby="search-heading">
        <h1 id="search-heading">What&rsquo;s in your fridge?</h1>
        <p className="section-intro">
          List a few ingredients you&rsquo;d like to use, and we&rsquo;ll find the recipes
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
            <div id="search-results" className="recipe-grid">
              {pageResults.map((recipe) => (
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

            {/* only needed when there are more than 3 results */}
            {pageCount > 1 && (
              <nav id="results-pages" aria-label="Search result pages">
                <button
                  type="button"
                  className="button button-secondary"
                  ref={previousButton}
                  onClick={() => showPage(page - 1)}
                  disabled={isFirstPage}
                >
                  <span aria-hidden="true">&larr;</span> Previous recipes
                </button>
                <p id="page-indicator" aria-live="polite">
                  Page {page + 1} of {pageCount}
                </p>
                <button
                  type="button"
                  className="button button-secondary"
                  ref={nextButton}
                  onClick={() => showPage(page + 1)}
                  disabled={isLastPage}
                >
                  Next recipes <span aria-hidden="true">&rarr;</span>
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  )
}

export default HomePage
