/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Recipe details page: photo, ingredients, steps, and a link to the original recipe.
 */
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import RecipeImage from '../components/recipe-image.jsx'
import SaveButton from '../components/save-button.jsx'

/**
 * Loads one recipe from our API using the id in the url (/recipes/:id).
 * Only shows details spoonacular actually sent.
 * @param {object} props
 * @param {object|null} props.user - logged-in user, or null
 * @param {Set<number>} props.savedIds - spoonacular ids already in the recipe box
 * @param {Function} props.onSave - saves a recipe
 * @returns {JSX.Element} the page
 */
function RecipeDetailPage({ user, savedIds, onSave }) {
  let { id } = useParams()
  // result remembers which id it belongs to, so "loading" is just
  // "we don't have a result for this id yet"
  let [result, setResult] = useState({ id: null, recipe: null, error: '' })
  let loading = result.id !== id
  let { recipe, error } = result

  useEffect(() => {
    // cancel the request if the user leaves before it finishes
    let controller = new AbortController()

    apiRequest(`/api/recipes/${id}`, { signal: controller.signal })
      .then((data) => setResult({ id, recipe: data, error: '' }))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setResult({ id, recipe: null, error: err.message })
        }
      })

    return () => controller.abort()
  }, [id])

  if (loading) {
    return <p className="status-message">Getting the recipe…</p>
  }

  if (error) {
    return (
      <section className="simple-page">
        <h1>We couldn&rsquo;t open that recipe</h1>
        <p className="message message-error">{error}</p>
        <p><Link to="/">Back to your search</Link></p>
      </section>
    )
  }

  return (
    <article className="recipe-detail">
      <p className="back-link"><Link to="/">&larr; Back to your search</Link></p>

      <div className="recipe-detail-top">
        <div className="recipe-detail-photo">
          <RecipeImage src={recipe.image} alt={`Photo of ${recipe.title}`} />
        </div>

        <div className="recipe-detail-info">
          <h1>{recipe.title}</h1>

          <ul className="recipe-facts">
            {typeof recipe.readyInMinutes === 'number' && <li>Ready in {recipe.readyInMinutes} minutes</li>}
            {typeof recipe.servings === 'number' && <li>Serves {recipe.servings}</li>}
          </ul>
          {recipe.diets.length > 0 && (
            <p className="recipe-diets">Diet info from Spoonacular: {recipe.diets.join(', ')}</p>
          )}

          {recipe.sourceUrl && (
            <p className="recipe-source">
              Original recipe from{' '}
              <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">
                {recipe.sourceName || 'the source website'}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </p>
          )}

          <SaveButton
            recipe={recipe}
            user={user}
            isSaved={savedIds.has(recipe.id)}
            onSave={onSave}
          />
        </div>
      </div>

      <div className="recipe-detail-columns">
        <section aria-labelledby="ingredients-heading">
          <h2 id="ingredients-heading">Ingredients</h2>
          {recipe.ingredients.length > 0 ? (
            <ul className="ingredient-list">
              {recipe.ingredients.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>No ingredient list was included for this recipe.</p>
          )}
        </section>

        <section aria-labelledby="steps-heading">
          <h2 id="steps-heading">Instructions</h2>
          {recipe.steps.length > 0 ? (
            <ol className="step-list">
              {recipe.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          ) : (
            <div className="missing-steps">
              <p>The steps for this recipe aren&rsquo;t included here.</p>
              {recipe.sourceUrl ? (
                <p>
                  <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Read the full instructions on {recipe.sourceName || 'the original recipe'}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </p>
              ) : (
                <p>No link to the original recipe was provided.</p>
              )}
            </div>
          )}
        </section>
      </div>
    </article>
  )
}

export default RecipeDetailPage
