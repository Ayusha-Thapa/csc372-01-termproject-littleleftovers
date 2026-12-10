/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Model for recipes. Gets recipe data from the Spoonacular API
 * and cleans it up so the frontend only gets what it needs.
 */

let BASE_URL = 'https://api.spoonacular.com';

/**
 * Makes an error with an HTTP status code attached.
 * The error handler uses err.status to pick the response code.
 * @param {number} status - HTTP status code to send back
 * @param {string} message - message for the user
 * @returns {Error} the error
 */
function makeError(status, message) {
  let err = new Error(message);
  err.status = status;
  return err;
}

/**
 * Sends a GET request to Spoonacular and returns the JSON.
 * @param {string} path - API path, like /recipes/complexSearch
 * @param {object} params - query string values
 * @returns {Promise<object>} the JSON response
 */
async function spoonacularGet(path, params) {
  let apiKey = process.env.SPOONACULAR_API_KEY;
  if (!apiKey) {
    throw makeError(500, 'SPOONACULAR_API_KEY is not set in .env');
  }

  let url = `${BASE_URL}${path}?${new URLSearchParams(params)}`;
  let response;
  try {
    // the key goes in a header so it never shows up in a url or a log
    response = await fetch(url, { headers: { 'x-api-key': apiKey } });
  } catch {
    throw makeError(502, 'Could not reach the recipe service. Please try again.');
  }

  // spoonacular tells us how many of today's points we've used (free plan = 50)
  let pointsUsed = response.headers.get('x-api-quota-used');
  if (pointsUsed) {
    console.log(`Spoonacular points used today: ${pointsUsed}`);
  }

  // 402 = out of points for today
  if (response.status === 402) {
    throw makeError(429, 'The daily recipe search limit has been reached. Please try again tomorrow.');
  }
  if (response.status === 404) {
    throw makeError(404, 'Recipe not found.');
  }
  if (!response.ok) {
    console.error(`Spoonacular responded with status ${response.status}`);
    throw makeError(502, 'The recipe service had a problem. Please try again.');
  }

  return response.json();
}

/**
 * Makes a word singular in a simple way, so "eggs" and "egg" match.
 * Not perfect English, but both sides go through the same function.
 * @param {string} word - one lowercase word
 * @returns {string} the singular-ish word
 */
function singular(word) {
  if (word.length > 4 && word.endsWith('ies')) {
    return word.slice(0, -3) + 'y'; // berries -> berry
  }
  if (word.endsWith('oes') || /(ches|shes|xes|sses)$/.test(word)) {
    return word.slice(0, -2); // tomatoes -> tomato, peaches -> peach
  }
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1); // eggs -> egg
  }
  return word;
}

/**
 * Splits text into singular lowercase words.
 * @param {string} text - an ingredient name
 * @returns {string[]} the words
 */
function toWords(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word !== '')
    .map(singular);
}

// words that turn an ingredient into a different product,
// so "rice" shouldn't match "rice flour" and "garlic" shouldn't match "garlic powder"
let PRODUCT_WORDS = [
  'flour', 'vinegar', 'noodle', 'paper', 'wine', 'syrup', 'cracker', 'starch',
  'powder', 'broth', 'stock', 'bouillon', 'extract', 'sauce', 'paste',
];

/**
 * Checks if a recipe ingredient matches something the user typed.
 * Every word the user typed has to be in the ingredient's name,
 * so "rice" matches "brown rice", but "brown rice" doesn't match "rice".
 * @param {object} item - ingredient object from spoonacular
 * @param {string[]} wantedWords - words from one ingredient the user typed
 * @returns {boolean} true if it matches
 */
function ingredientMatches(item, wantedWords) {
  let names = [toWords(item.name), toWords(item.originalName)];
  return names.some((words) => {
    let hasAllWords = wantedWords.every((word) => words.includes(word));
    let isOtherProduct = words.some((word) => PRODUCT_WORDS.includes(word) && !wantedWords.includes(word));
    return hasAllWords && !isOtherProduct;
  });
}

/**
 * Sorts one search result into what the user has and what they'd need,
 * using the recipe's own ingredient list (not its title).
 * @param {object} recipe - search result from spoonacular
 * @param {string[][]} wanted - words for each ingredient the user typed
 * @returns {object|null} card data, or null if any ingredient is missing
 */
function matchRecipe(recipe, wanted) {
  let all = [...(recipe.usedIngredients || []), ...(recipe.missedIngredients || [])];

  // every ingredient the user typed has to be in the recipe
  let hasEverything = wanted.every((words) => all.some((item) => ingredientMatches(item, words)));
  if (!hasEverything) {
    return null;
  }

  let used = all.filter((item) => wanted.some((words) => ingredientMatches(item, words)));
  let missed = all.filter((item) => !used.includes(item));

  return {
    id: recipe.id,
    title: recipe.title,
    image: recipe.image || null,
    readyInMinutes: recipe.readyInMinutes ?? null,
    servings: recipe.servings ?? null,
    usedIngredients: [...new Set(used.map((item) => item.name))],
    missedIngredients: [...new Set(missed.map((item) => item.name))],
  };
}

/**
 * Turns instructions that come back as HTML into plain text lines.
 * We never put HTML on the page, so we remove the tags here.
 * @param {string} html - instructions text that may have HTML tags
 * @returns {string[]} one string per line
 */
function htmlToLines(html) {
  return html
    .replace(/<\/(li|p|ol|ul)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

/**
 * Gets the cooking steps for a recipe, if spoonacular has them.
 * @param {object} recipe - recipe information from spoonacular
 * @returns {string[]} the steps, or an empty array if there are none
 */
function getSteps(recipe) {
  let steps = [];
  if (Array.isArray(recipe.analyzedInstructions)) {
    steps = recipe.analyzedInstructions
      .flatMap((section) => (section.steps || []).map((step) => step.step))
      .filter((step) => step);
  }
  // some recipes only have one block of instruction text instead
  if (steps.length === 0 && recipe.instructions) {
    steps = htmlToLines(recipe.instructions);
  }
  return steps;
}

/**
 * Searches for recipes that use ALL of the given ingredients.
 * Spoonacular's search also returns partial matches, so we ask for
 * recipes using the most of our ingredients first, then keep only the
 * ones whose ingredient lists really include everything.
 * @param {object} options - search options
 * @param {string[]} options.ingredients - ingredients the user has
 * @param {string} [options.type] - meal type, like "breakfast"
 * @param {number} [options.maxTime] - max cooking time in minutes
 * @returns {Promise<object>} { results }
 */
export async function searchRecipes({ ingredients, type, maxTime }) {
  let params = {
    includeIngredients: ingredients.join(','),
    sort: 'max-used-ingredients', // recipes using the most of our ingredients first
    fillIngredients: true, // adds used/missing ingredient lists
    addRecipeInformation: true, // adds cooking time and servings
    ignorePantry: false, // count every ingredient, even salt and water
    number: 12,
  };
  if (type) {
    params.type = type;
  }
  if (maxTime) {
    params.maxReadyTime = maxTime;
  }

  let data = await spoonacularGet('/recipes/complexSearch', params);
  let wanted = ingredients.map(toWords).filter((words) => words.length > 0);

  let results = (data.results || [])
    .map((recipe) => matchRecipe(recipe, wanted))
    .filter((recipe) => recipe !== null)
    .sort((a, b) => a.missedIngredients.length - b.missedIngredients.length); // fewest extras first

  return { results };
}

/**
 * Gets the full details for one recipe.
 * @param {number} id - spoonacular recipe id
 * @returns {Promise<object>} recipe details for the detail page
 */
export async function getRecipeById(id) {
  let recipe = await spoonacularGet(`/recipes/${id}/information`, { includeNutrition: false });

  return {
    id: recipe.id,
    title: recipe.title,
    image: recipe.image || null,
    readyInMinutes: recipe.readyInMinutes ?? null,
    servings: recipe.servings ?? null,
    sourceName: recipe.sourceName || null,
    sourceUrl: recipe.sourceUrl || null,
    diets: Array.isArray(recipe.diets) ? recipe.diets : [],
    ingredients: (recipe.extendedIngredients || []).map((item) => item.original),
    steps: getSteps(recipe),
  };
}
