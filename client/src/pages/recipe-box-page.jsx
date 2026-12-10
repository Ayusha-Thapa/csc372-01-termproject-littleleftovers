/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * My Recipe Box page: the logged-in user's saved recipes.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import SavedRecipeCard from '../components/saved-recipe-card.jsx'
import { formatTitle } from '../format-title.js'

/**
 * Shows the recipe box, or the right message for each state
 * (checking login, logged out, loading, error, or empty).
 * @param {object} props
 * @param {object|null} props.user - logged-in user, or null
 * @param {boolean} props.authChecked - true once we know if someone is logged in
 * @param {object[]|null} props.savedRecipes - saved recipes, or null while loading
 * @param {string} props.savedError - error from loading the recipe box
 * @param {Function} props.onRetry - tries loading the recipe box again
 * @param {Function} props.onUpdate - updates a saved recipe
 * @param {Function} props.onDelete - removes a saved recipe by id
 * @returns {JSX.Element} the page
 */
function RecipeBoxPage({ user, authChecked, savedRecipes, savedError, onRetry, onUpdate, onDelete }) {
  let [message, setMessage] = useState('')

  /**
   * Removes a recipe and says which one was removed.
   * @param {object} recipe - the saved recipe to remove
   */
  async function handleDelete(recipe) {
    await onDelete(recipe.id)
    setMessage(`Removed “${formatTitle(recipe.title)}” from your recipe box.`)
  }

  let heading = <h1 id="box-heading">Your little recipe box</h1>

  if (!authChecked) {
    return <p className="status-message">Opening your recipe box…</p>
  }

  if (!user) {
    return (
      <section className="simple-page" aria-labelledby="box-heading">
        {heading}
        <div className="status-message">
          <p>Log in to see the recipes you&rsquo;ve saved.</p>
          <p>
            <Link to="/login" state={{ from: '/recipe-box' }}>Log in</Link> or{' '}
            <Link to="/signup" state={{ from: '/recipe-box' }}>create an account</Link>.
          </p>
        </div>
      </section>
    )
  }

  if (savedError) {
    return (
      <section className="simple-page" aria-labelledby="box-heading">
        {heading}
        <p className="message message-error">{savedError}</p>
        <button type="button" className="button button-secondary" onClick={onRetry}>Try again</button>
      </section>
    )
  }

  if (savedRecipes === null) {
    return <p className="status-message">Opening your recipe box…</p>
  }

  let madeCount = savedRecipes.filter((recipe) => recipe.status === 'made_it').length

  return (
    <section aria-labelledby="box-heading">
      <div id="box-intro">
        {heading}
        {savedRecipes.length > 0 && (
          <p className="section-intro">
            {savedRecipes.length} {savedRecipes.length === 1 ? 'recipe' : 'recipes'} saved,{' '}
            {madeCount} made so far.
          </p>
        )}
      </div>

      <div aria-live="polite">
        {message && <p className="message message-success">{message}</p>}
      </div>

      {savedRecipes.length === 0 ? (
        <div className="status-message">
          <p className="status-title">Your recipe box is empty for now.</p>
          <p>
            <Link to="/">Find a recipe</Link> and press &ldquo;Save recipe&rdquo; to keep it here.
          </p>
        </div>
      ) : (
        <div className="recipe-grid">
          {savedRecipes.map((recipe) => (
            <SavedRecipeCard
              key={recipe.id}
              recipe={recipe}
              onUpdate={onUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default RecipeBoxPage
