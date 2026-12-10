/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Card for one recipe in My Recipe Box, with editing and removing.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import RecipeImage from './recipe-image.jsx'
import { formatTitle } from '../format-title.js'

let STATUS_LABELS = {
  want_to_try: 'Want to try',
  made_it: 'Made it',
}

/**
 * Shows a saved recipe with its note and status.
 * "Edit" opens a small form, and "Remove" asks first before deleting.
 * @param {object} props
 * @param {object} props.recipe - saved recipe from /api/saved-recipes
 * @param {Function} props.onUpdate - saves changes with (id, { note, status })
 * @param {Function} props.onDelete - removes the recipe (gets the whole recipe)
 * @returns {JSX.Element} the card
 */
function SavedRecipeCard({ recipe, onUpdate, onDelete }) {
  let title = formatTitle(recipe.title)
  let [editing, setEditing] = useState(false)
  let [confirmingRemove, setConfirmingRemove] = useState(false)
  let [note, setNote] = useState(recipe.note)
  let [status, setStatus] = useState(recipe.status)
  let [busy, setBusy] = useState(false)
  let [message, setMessage] = useState(null)

  /**
   * Opens the edit form with the current values.
   */
  function startEditing() {
    setNote(recipe.note)
    setStatus(recipe.status)
    setMessage(null)
    setConfirmingRemove(false)
    setEditing(true)
  }

  /**
   * Sends the new note and status to the server.
   * @param {Event} event - form submit event
   */
  async function handleSave(event) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      await onUpdate(recipe.id, { note: note.trim(), status })
      setEditing(false)
      setMessage({ type: 'success', text: 'Changes saved.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  /**
   * Removes the recipe. If it works, this card disappears.
   */
  async function handleRemove() {
    setBusy(true)
    setMessage(null)
    try {
      await onDelete(recipe)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
      setConfirmingRemove(false)
      setBusy(false)
    }
  }

  return (
    <article className="recipe-card">
      <RecipeImage src={recipe.imageUrl} alt={`Photo of ${title}`} />

      <div className="recipe-card-body">
        <p className={`status-label status-${recipe.status.replaceAll('_', '-')}`}>{STATUS_LABELS[recipe.status]}</p>
        <h3 className="recipe-card-title">
          <Link to={`/recipes/${recipe.spoonacularId}`}>{title}</Link>
        </h3>

        {editing ? (
          <form className="edit-form" onSubmit={handleSave}>
            <div className="field">
              <label htmlFor={`note-${recipe.id}`}>Your note</label>
              <textarea
                id={`note-${recipe.id}`}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows="3"
                maxLength="1000"
                placeholder="Swaps, tips, or how it turned out"
              />
            </div>

            <fieldset className="status-choice">
              <legend>Cooking status</legend>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <label key={value} className="radio-label">
                  <input
                    type="radio"
                    name={`status-${recipe.id}`}
                    value={value}
                    checked={status === value}
                    onChange={(event) => setStatus(event.target.value)}
                  />
                  {label}
                </label>
              ))}
            </fieldset>

            <div className="button-row">
              <button type="submit" className="button button-primary button-small" disabled={busy}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" className="button button-secondary button-small" onClick={() => setEditing(false)} disabled={busy}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            {recipe.note ? (
              <p className="saved-note">{recipe.note}</p>
            ) : (
              <p className="saved-note saved-note-empty">No note yet.</p>
            )}

            {confirmingRemove ? (
              <div>
                <p className="confirm-question">Remove this recipe from your box?</p>
                <div className="button-row">
                  <button type="button" className="button button-primary button-small" onClick={handleRemove} disabled={busy}>
                    {busy ? 'Removing…' : 'Yes, remove'}
                  </button>
                  <button type="button" className="button button-secondary button-small" onClick={() => setConfirmingRemove(false)} disabled={busy}>
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <div className="card-actions">
                <button type="button" className="small-action" onClick={startEditing}>
                  Edit note
                </button>
                <button type="button" className="small-action" onClick={() => setConfirmingRemove(true)}>
                  Remove
                </button>
              </div>
            )}
          </>
        )}

        <div aria-live="polite">
          {message && <p className={`message message-small message-${message.type}`}>{message.text}</p>}
        </div>
      </div>
    </article>
  )
}

export default SavedRecipeCard
