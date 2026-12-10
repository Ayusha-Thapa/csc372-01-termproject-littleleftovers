/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Form for searching recipes by ingredients, with optional filters.
 */
import { useState } from 'react'

// values are spoonacular's meal types ("Main meal" is their "main course")
let MEAL_TYPES = [
  { value: '', label: 'Any' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'main course', label: 'Main meal' },
  { value: 'dessert', label: 'Dessert' },
]

let COOKING_TIMES = [
  { value: '', label: 'Any time' },
  { value: '15', label: '15 minutes or less' },
  { value: '30', label: '30 minutes or less' },
  { value: '45', label: '45 minutes or less' },
  { value: '60', label: '1 hour or less' },
]

/**
 * Ingredient search form. Keeps its own input values in state
 * and hands them to onSearch when submitted.
 * @param {object} props
 * @param {object} props.initialValues - { ingredients, type, maxTime } from the last search
 * @param {Function} props.onSearch - called with the form values
 * @param {boolean} props.isLoading - true while a search is running
 * @returns {JSX.Element} the form
 */
function SearchForm({ initialValues, onSearch, isLoading }) {
  let [ingredients, setIngredients] = useState(initialValues.ingredients)
  let [type, setType] = useState(initialValues.type)
  let [maxTime, setMaxTime] = useState(initialValues.maxTime)
  let [formError, setFormError] = useState('')

  /**
   * Checks the form and starts the search.
   * @param {Event} event - form submit event
   */
  function handleSubmit(event) {
    event.preventDefault()
    if (ingredients.trim() === '') {
      setFormError('Add at least one ingredient to search.')
      return
    }
    setFormError('')
    onSearch({ ingredients: ingredients.trim(), type, maxTime })
  }

  return (
    <form className="search-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="ingredients">Ingredients you have</label>
        <input
          id="ingredients"
          type="text"
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
          placeholder="eggs, rice, spinach"
          autoComplete="off"
          aria-describedby={formError ? 'ingredients-hint ingredients-error' : 'ingredients-hint'}
          aria-invalid={formError ? 'true' : 'false'}
        />
        <p id="ingredients-hint" className="field-hint">Separate ingredients with commas.</p>
        {formError && <p id="ingredients-error" className="field-error">{formError}</p>}
      </div>

      <div className="search-form-row">
        <div className="field">
          <label htmlFor="meal-type">Meal type</label>
          <select id="meal-type" value={type} onChange={(event) => setType(event.target.value)}>
            {MEAL_TYPES.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="max-time">Cooking time</label>
          <select id="max-time" value={maxTime} onChange={(event) => setMaxTime(event.target.value)}>
            {COOKING_TIMES.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="button button-primary" disabled={isLoading}>
          {isLoading ? 'Searching…' : 'Find recipes'}
        </button>
      </div>
    </form>
  )
}

export default SearchForm
