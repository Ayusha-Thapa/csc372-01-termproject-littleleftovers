/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Recipe photo with a "Photo unavailable" box if there's no image
 * or it fails to load.
 */
import { useState } from 'react'

/**
 * Shows a recipe photo, or a placeholder if it's missing or broken.
 * @param {object} props
 * @param {string|null} props.src - image url from spoonacular
 * @param {string} props.alt - description of the photo
 * @returns {JSX.Element} the image or placeholder
 */
function RecipeImage({ src, alt }) {
  let [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <div className="recipe-photo photo-unavailable">Photo unavailable</div>
  }

  return (
    <img
      className="recipe-photo"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

export default RecipeImage
