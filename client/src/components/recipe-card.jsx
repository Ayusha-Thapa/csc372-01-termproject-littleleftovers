/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Card for one recipe in the search results.
 */
import { Link } from 'react-router-dom'
import RecipeImage from './recipe-image.jsx'
import { formatTitle } from '../format-title.js'

/**
 * Shows a recipe's photo, title, cooking time, and which ingredients
 * you have or still need. Only shows info spoonacular actually sent.
 * @param {object} props
 * @param {object} props.recipe - recipe from /api/recipes/search
 * @param {JSX.Element} [props.children] - optional buttons, like "Save"
 * @returns {JSX.Element} the card
 */
function RecipeCard({ recipe, children }) {
  let title = formatTitle(recipe.title)
  let used = recipe.usedIngredients
  let missed = recipe.missedIngredients

  return (
    <article className="recipe-card">
      <RecipeImage src={recipe.image} alt={`Photo of ${title}`} />

      <div className="recipe-card-body">
        <h3 className="recipe-card-title">
          <Link to={`/recipes/${recipe.id}`} className="card-link">{title}</Link>
        </h3>

        {typeof recipe.readyInMinutes === 'number' && (
          <p className="recipe-card-time">Ready in {recipe.readyInMinutes} minutes</p>
        )}

        {used && used.length > 0 && (
          <p className="ingredient-line">
            <span className="ingredient-label">You have:</span> {used.join(', ')}
          </p>
        )}

        {/* null means spoonacular didn't tell us, so we show nothing */}
        {missed && missed.length > 0 && (
          <p className="ingredient-line">
            <span className="ingredient-label need">You&rsquo;ll need:</span> {missed.join(', ')}
          </p>
        )}
        {missed && missed.length === 0 && (
          <p className="ingredient-line">No extra ingredients listed.</p>
        )}

        {children && <div className="recipe-card-actions">{children}</div>}
      </div>
    </article>
  )
}

export default RecipeCard
