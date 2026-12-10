/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * One helper for calling our backend, so every page handles errors the same way.
 */

/**
 * Calls our API and returns the JSON response.
 * If the request fails, it throws an Error with a message we can show the user.
 * @param {string} path - API path, like /api/recipes/search?ingredients=eggs
 * @param {object} [options] - fetch options (method, body, signal...)
 * @returns {Promise<any>} the JSON data, or null for a 204 response
 */
export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch (err) {
    // the page cancelled the request on purpose (see useEffect cleanup)
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new Error('Could not reach the server. Please check your connection and try again.');
  }

  // 204 = it worked but there's no body (like after a delete)
  if (response.status === 204) {
    return null;
  }

  let data = await response.json().catch(() => null);
  if (!response.ok) {
    let message = data?.error;
    // no JSON at all usually means our server isn't running or didn't answer
    if (!message && response.status >= 500) {
      message = "Can't reach the Little Leftovers server right now. Please try again in a moment.";
    }
    let err = new Error(message || 'Something went wrong. Please try again.');
    err.status = response.status;
    throw err;
  }
  return data;
}
