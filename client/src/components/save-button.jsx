/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * "Save recipe" button used on recipe cards and the recipe details page.
 */
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

/**
 * Lets a logged-in user save a recipe. Shows "Saved" once it's in the recipe box,
 * a message if it was already saved, or a login link if nobody is logged in.
 * @param {object} props
 * @param {object} props.recipe - { id, title, image } from spoonacular
 * @param {object|null} props.user - logged-in user, or null
 * @param {boolean} props.isSaved - true if it's already in the recipe box
 * @param {Function} props.onSave - saves the recipe (throws if it fails)
 * @returns {JSX.Element} the button, saved message, or login link
 */
function SaveButton({ recipe, user, isSaved, onSave }) {
  let location = useLocation()
  let [saving, setSaving] = useState(false)
  let [message, setMessage] = useState(null)

  /**
   * Saves the recipe and shows what happened.
   */
  async function handleSave() {
    setSaving(true)
    setMessage(null)
    try {
      await onSave(recipe)
    } catch (err) {
      if (err.status === 409) {
        setMessage({ type: 'info', text: 'This recipe was already in your recipe box.' })
      } else {
        setMessage({ type: 'error', text: err.message })
      }
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    // remember this page so login can bring the user back here
    return (
      <Link to="/login" state={{ from: location.pathname }} className="button button-secondary">
        Log in to save
      </Link>
    )
  }

  return (
    <div className="save-control">
      {isSaved ? (
        <p className="saved-label">
          Saved to your recipe box. <Link to="/recipe-box">View box</Link>
        </p>
      ) : (
        <button type="button" className="button button-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save recipe'}
        </button>
      )}
      <div aria-live="polite">
        {message && <p className={`message message-${message.type}`}>{message.text}</p>}
      </div>
    </div>
  )
}

export default SaveButton
