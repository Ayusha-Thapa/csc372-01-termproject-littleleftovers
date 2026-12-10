/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Formats recipe titles in title case for display.
 * The original title from Spoonacular or the database isn't changed.
 */

// small words that stay lowercase unless they start or end the title
let SMALL_WORDS = [
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into', 'nor',
  'of', 'on', 'or', 'per', 'the', 'to', 'vs', 'via', 'with',
]

// abbreviations that stay in capital letters
let ABBREVIATIONS = ['BLT', 'BBQ', 'PB&J', 'PBJ', 'DIY', 'NYC', 'USA', 'UK']

/**
 * Capitalizes the first letter of a word part and lowercases the rest,
 * so "MOM'S" becomes "Mom's" (no capital after the apostrophe).
 * @param {string} part - one word, or one piece of a hyphenated word
 * @returns {string} the capitalized part
 */
function capitalize(part) {
  let lower = part.toLowerCase()
  // skip leading punctuation like quotes or parentheses
  return lower.replace(/[a-z]/, (letter) => letter.toUpperCase())
}

/**
 * Formats one word of the title.
 * @param {string} word - the word as it came from the title
 * @param {boolean} isEdge - true for the first or last word
 * @param {boolean} keepMixedCase - true if words like "McCormick" can be trusted
 * @returns {string} the formatted word
 */
function formatWord(word, isEdge, keepMixedCase) {
  let core = word.replace(/^[^A-Za-z0-9&]+|[^A-Za-z0-9&]+$/g, '').toUpperCase()
  if (ABBREVIATIONS.includes(core)) {
    return word.toUpperCase()
  }

  // a capital letter in the middle (like "McCormick") was probably on purpose
  if (keepMixedCase && /[a-z]/.test(word) && /.[A-Z]/.test(word)) {
    return word
  }

  return word
    .split('-')
    .map((part, index) => {
      let isSmall = SMALL_WORDS.includes(part.toLowerCase())
      // "ready-to-eat" -> "Ready-to-Eat", but the first part is always capitalized
      if (isSmall && (index > 0 || !isEdge)) {
        return part.toLowerCase()
      }
      return capitalize(part)
    })
    .join('-')
}

/**
 * Turns a recipe title into title case, like
 * "SAFFRON INFUSED RICE PUDDING WITH PANCAKES" ->
 * "Saffron Infused Rice Pudding with Pancakes".
 * @param {string} title - the original title
 * @returns {string} the title for display
 */
export function formatTitle(title) {
  if (!title) {
    return ''
  }
  let words = title.trim().split(/\s+/)
  // if the whole title is in capitals, mixed-case words can't be trusted
  let keepMixedCase = /[a-z]/.test(title)

  return words
    .map((word, index) => {
      let afterColon = index > 0 && words[index - 1].endsWith(':')
      let isEdge = index === 0 || index === words.length - 1 || afterColon
      return formatWord(word, isEdge, keepMixedCase)
    })
    .join(' ')
}
