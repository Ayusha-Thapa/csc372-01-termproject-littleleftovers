/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Main React component for Little Leftovers.
 * Holds the shared state (search, logged-in user, recipe box)
 * and decides which page to show for each url.
 */
import { useEffect, useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import { apiRequest } from './api.js'
import SiteHeader from './components/site-header.jsx'
import SiteFooter from './components/site-footer.jsx'
import HomePage from './pages/home-page.jsx'
import RecipeDetailPage from './pages/recipe-detail-page.jsx'
import LoginPage from './pages/login-page.jsx'
import SignupPage from './pages/signup-page.jsx'
import RecipeBoxPage from './pages/recipe-box-page.jsx'
import NotFoundPage from './pages/not-found-page.jsx'

/**
 * App layout, shared state, and routes.
 * State lives here (lifted up) when more than one page needs it.
 * @returns {JSX.Element} the app
 */
function App() {
  let navigate = useNavigate()

  // search lives here so going to a recipe and back keeps your results
  // (and doesn't use more API points)
  let [search, setSearch] = useState({
    status: 'idle', // idle | loading | done | error
    results: [],
    page: 0, // which group of 3 results is showing (0 = first)
    error: '',
    values: { ingredients: '', type: '', maxTime: '' },
  })

  let [user, setUser] = useState(null)
  let [authChecked, setAuthChecked] = useState(false)

  // null = not loaded yet, [] = loaded but empty
  let [savedRecipes, setSavedRecipes] = useState(null)
  let [savedError, setSavedError] = useState('')

  // short message at the top of the page, like "You're logged out"
  let [notice, setNotice] = useState(null)

  /**
   * When the app first loads, asks the server if someone is already logged in.
   */
  useEffect(() => {
    apiRequest('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true))
  }, [])

  /**
   * Loads the recipe box when someone logs in.
   */
  useEffect(() => {
    if (user) {
      loadSavedRecipes()
    }
  }, [user])

  /**
   * Hides the notice after 6 seconds.
   * @returns {Function|undefined} cleanup that cancels the timer
   */
  useEffect(() => {
    if (!notice) {
      return
    }
    let timer = setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])

  /**
   * Shows a different page of search results. No new API request,
   * it just picks which results to show.
   * @param {number} page - page number, starting at 0
   */
  function handlePageChange(page) {
    setSearch((current) => ({ ...current, page }))
  }

  /**
   * Gets the logged-in user's saved recipes from the server.
   */
  async function loadSavedRecipes() {
    setSavedError('')
    try {
      let recipes = await apiRequest('/api/saved-recipes')
      setSavedRecipes(recipes)
    } catch (err) {
      setSavedError(err.message)
    }
  }

  /**
   * Searches for recipes and saves the results in state.
   * @param {object} values - { ingredients, type, maxTime } from the form
   */
  async function handleSearch(values) {
    setSearch((current) => ({ ...current, status: 'loading', error: '', values, page: 0 }))

    let params = new URLSearchParams({ ingredients: values.ingredients })
    if (values.type) {
      params.set('type', values.type)
    }
    if (values.maxTime) {
      params.set('maxTime', values.maxTime)
    }

    try {
      let data = await apiRequest(`/api/recipes/search?${params}`)
      setSearch((current) => ({
        ...current,
        status: 'done',
        results: data.results,
      }))
    } catch (err) {
      setSearch((current) => ({ ...current, status: 'error', error: err.message, results: [] }))
    }
  }

  /**
   * Logs in. Errors are thrown so the login form can show them.
   * @param {string} email - email from the form
   * @param {string} password - password from the form
   */
  async function handleLogin(email, password) {
    let data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setUser(data.user)
    setNotice({ type: 'success', text: 'Welcome back! You’re logged in.' })
  }

  /**
   * Makes a new account (the server logs them in too).
   * @param {string} email - email from the form
   * @param {string} password - password from the form
   */
  async function handleSignup(email, password) {
    let data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setUser(data.user)
    setNotice({ type: 'success', text: 'Your account is ready. Welcome to Little Leftovers!' })
  }

  /**
   * Logs out and goes back to the home page.
   */
  async function handleLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      setUser(null)
      setSavedRecipes(null)
      navigate('/')
      setNotice({ type: 'success', text: 'You’re logged out. See you next time!' })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    }
  }

  /**
   * Saves a recipe to the recipe box and adds it to state right away.
   * @param {object} recipe - { id, title, image } from spoonacular
   */
  async function handleSaveRecipe(recipe) {
    try {
      let saved = await apiRequest('/api/saved-recipes', {
        method: 'POST',
        body: JSON.stringify({
          spoonacularId: recipe.id,
          title: recipe.title,
          imageUrl: recipe.image,
        }),
      })
      setSavedRecipes((current) => [saved, ...(current || [])])
    } catch (err) {
      // 409 = already saved (maybe in another tab), so refresh our copy
      if (err.status === 409) {
        loadSavedRecipes()
      }
      throw err
    }
  }

  /**
   * Updates a saved recipe's note and status, then updates state.
   * @param {number} id - saved recipe id
   * @param {object} changes - { note, status }
   */
  async function handleUpdateSaved(id, changes) {
    let updated = await apiRequest(`/api/saved-recipes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(changes),
    })
    setSavedRecipes((current) => current.map((recipe) => (recipe.id === id ? updated : recipe)))
  }

  /**
   * Removes a saved recipe, then takes it out of state.
   * @param {number} id - saved recipe id
   */
  async function handleDeleteSaved(id) {
    await apiRequest(`/api/saved-recipes/${id}`, { method: 'DELETE' })
    setSavedRecipes((current) => current.filter((recipe) => recipe.id !== id))
  }

  // spoonacular ids of saved recipes, so cards can show "Saved"
  let savedIds = new Set((savedRecipes || []).map((recipe) => recipe.spoonacularId))
  let saveProps = { user, savedIds, onSave: handleSaveRecipe }

  return (
    <div id="site">
      <a id="skip-link" href="#main">Skip to main content</a>
      <SiteHeader user={user} onLogout={handleLogout} />

      <main id="main">
        <div aria-live="polite">
          {notice && (
            <div id="notice" className={`notice-${notice.type}`}>
              <p>{notice.text}</p>
              <button type="button" className="link-button" onClick={() => setNotice(null)}>
                Dismiss
              </button>
            </div>
          )}
        </div>

        <Routes>
          <Route path="/" element={<HomePage search={search} onSearch={handleSearch} onPageChange={handlePageChange} {...saveProps} />} />
          <Route path="/recipes/:id" element={<RecipeDetailPage {...saveProps} />} />
          <Route path="/login" element={<LoginPage user={user} onLogin={handleLogin} />} />
          <Route path="/signup" element={<SignupPage user={user} onSignup={handleSignup} />} />
          <Route
            path="/recipe-box"
            element={(
              <RecipeBoxPage
                user={user}
                authChecked={authChecked}
                savedRecipes={savedRecipes}
                savedError={savedError}
                onRetry={loadSavedRecipes}
                onUpdate={handleUpdateSaved}
                onDelete={handleDeleteSaved}
              />
            )}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <SiteFooter />
    </div>
  )
}

export default App
