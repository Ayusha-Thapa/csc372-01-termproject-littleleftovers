<!--
  Name: Ayusha Thapa
  Date: December 10, 2026
  Course: CSC 372-01

  README for Little Leftovers: setup, routes, deployment, and reflection.
-->

# Little Leftovers

**Turn what you have into something delicious.**

Little Leftovers is a recipe finder for the food already in your kitchen. Type in a few ingredients, pick a meal type or a time limit if you want, and get real recipes from Spoonacular that use every ingredient you entered. Each result shows what you already have and what you'd still need. Open a recipe for the full ingredients and steps, and log in to save favorites to your own **recipe box**, where you can add notes and mark what you've made.

CSC 372-01 Web Development final project, by Ayusha Thapa.

**Live site:** _Not deployed yet. Add the Render URL here after deploying and checking it works._

---

## Features

- **Ingredient search** that only shows recipes using *all* of your ingredients (so "eggs, rice" means both), with optional meal type (Any, Breakfast, Main meal, Dessert) and cooking time filters
- If nothing matches, the page suggests removing an ingredient or loosening the filters
- **Recipe cards** with photo, cooking time, "You have" and "You'll need" ingredient lists
- **Recipe details** with ingredients, numbered steps, diet info, and a link to the original recipe. When Spoonacular has no steps, the page says so and links to the original source instead of inventing any.
- **Email and password accounts** (sign up, log in, log out). Visitors can search and browse without an account.
- **My Recipe Box** (logged-in users only): save recipes, edit a personal note, set the status to "Want to try" or "Made it", and remove recipes
- Saved recipes are stored in PostgreSQL, so they stay after refreshing or logging out and back in
- Loading, success, error, and empty states on every page
- Responsive layout (phone to desktop), keyboard-friendly, with a skip link and visible focus outlines

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, React Router 7, Vite, plain CSS |
| Backend | Node.js, Express 5 (routes → controllers → models) |
| Database | PostgreSQL (hosted on Neon), `pg` driver with parameterized queries |
| Auth | Passport Local, bcrypt password hashing, express-session with sessions stored in PostgreSQL (`connect-pg-simple`) |
| External API | [Spoonacular Food API](https://spoonacular.com/food-api) |
| Hosting | Render (one web service runs the API and serves the built React app) |

No TypeScript, ORM, or CSS framework, which kept the code simple to read for the course.

## Project structure

```text
little-leftovers/
├── package.json            # backend dependencies and scripts
├── server/
│   ├── server.js           # Express app setup, sessions, routes, static files
│   ├── config/passport.js  # email/password login strategy
│   ├── db/                 # pool, schema.sql, setup script, one-time migration
│   ├── middleware/         # login check, 404 and error handlers
│   ├── routes/             # URL → controller
│   ├── controllers/        # checks input, sends responses and status codes
│   └── models/             # database queries and Spoonacular requests
└── client/
    ├── index.html
    ├── vite.config.js      # dev proxy for /api and /auth
    └── src/
        ├── app.jsx         # routes and shared state (user, saved recipes, search)
        ├── api.js          # small fetch helper
        ├── index.css
        ├── components/     # header, footer, cards, forms, buttons
        └── pages/          # home, recipe details, login, signup, recipe box
```

---

## Running it locally

### What you need

- Node.js 20.11 or newer (developed on Node 26)
- A PostgreSQL database (I used a free [Neon](https://neon.tech) project)
- A free [Spoonacular API key](https://spoonacular.com/food-api/console)

### 1. Install

From the project folder:

```bash
npm install
npm install --prefix client
```

### 2. Environment variables

Create a file named `.env` in the project root (it's in `.gitignore`, so it never gets committed):

| Variable | What it is |
| --- | --- |
| `PORT` | Port for the Express server locally, e.g. `3000` |
| `DATABASE_URL` | PostgreSQL connection string from Neon (includes `sslmode=require`) |
| `SPOONACULAR_API_KEY` | Your Spoonacular API key |
| `SESSION_SECRET` | A long random string used to sign the login cookie |
| `NODE_ENV` | Leave out locally. Set to `production` on Render. |

One way to make a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Database setup

Create the tables (safe to run more than once, since it uses `CREATE TABLE IF NOT EXISTS`):

```bash
npm run db:setup
```

This runs `server/db/schema.sql` and creates three tables:

- **users**: `id`, `email` (unique), `password_hash`, `created_at`
- **saved_recipes**: `id`, `user_id` (→ users, deleted with the user), `spoonacular_id`, `title`, `image_url`, `note`, `status` (`want_to_try` or `made_it`), `created_at`, `updated_at`. Each user can only save a recipe once (`UNIQUE (user_id, spoonacular_id)`).
- **user_sessions**: login sessions, used by `connect-pg-simple`

`npm run db:migrate` was a one-time change for my database, from an earlier GitHub-login version of the users table to email and password. A new database doesn't need it.

Only the recipe's Spoonacular id, title, and image URL are saved, since Spoonacular's terms limit what apps can store. Full details are fetched when you open a recipe.

### 4. Start it

Use two terminals:

```bash
npm run dev
```

```bash
npm run client
```

Then open <http://localhost:5173>. Vite forwards `/api` and `/auth` requests to Express on port 3000. If the server in the first terminal isn't running, the site shows "Can't reach the Little Leftovers server right now."

### Checks

```bash
npm run build --prefix client
```

```bash
npm run lint --prefix client
```

---

## API routes

All routes return JSON. Errors look like `{ "error": "message" }`.

### Health

| Method | Route | Description | Responses |
| --- | --- | --- | --- |
| GET | `/api/health` | Checks the server and database | 200, 503 if the database is down |

### Recipes (Spoonacular, no login needed)

| Method | Route | Description | Responses |
| --- | --- | --- | --- |
| GET | `/api/recipes/search?ingredients=eggs,rice&type=breakfast&maxTime=30` | Up to 12 recipes that use **every** ingredient, fewest extra ingredients first. Returns `{ results: [...] }`. `type` and `maxTime` are optional. | 200; 400 bad input; 429 daily limit reached; 502 Spoonacular problem |
| GET | `/api/recipes/:id` | One recipe's details: ingredients, steps, time, servings, diets, source link | 200; 400 bad id; 404 not found; 429; 502 |

The search accepts up to 10 ingredients. Allowed `type` values are `breakfast`, `main course`, and `dessert`. `maxTime` is minutes (1–600).

**How "all ingredients" works:** Spoonacular's search also returns recipes that use only *some* of the ingredients. So the server asks for recipes using the most of your ingredients first (12 results, about 1.7 API points), then checks each recipe's actual ingredient list, not its title, and keeps only recipes that include everything you typed. Matching allows simple variations: "eggs" matches "egg" and "egg yolks", and "rice" matches "brown rice". It doesn't count a different product, so "rice" won't match "rice flour" and "garlic" won't match "garlic powder". Pantry items like salt and water are counted like any other ingredient, so "You'll need" lists everything else the recipe uses.

### Auth

| Method | Route | Body | Description | Responses |
| --- | --- | --- | --- | --- |
| POST | `/auth/signup` | `{ email, password }` | Creates an account and logs in. The password can't be empty and can be at most 72 bytes (bcrypt's limit). There's no minimum length, to keep the class demo simple. | 201; 400; 409 email already used |
| POST | `/auth/login` | `{ email, password }` | Logs in | 200; 400; 401 wrong email or password |
| GET | `/auth/me` | none | The logged-in user, or `{ user: null }` | 200 |
| POST | `/auth/logout` | none | Logs out and deletes the session | 204 |

### Saved recipes (login required: 401 without it)

Every query also checks `user_id`, so users can only see and change their own saved recipes. Someone else's recipe id returns 404.

| Method | Route | Body | Description | Responses |
| --- | --- | --- | --- | --- |
| GET | `/api/saved-recipes` | none | Your saved recipes, newest first | 200 |
| POST | `/api/saved-recipes` | `{ spoonacularId, title, imageUrl, note?, status? }` | Saves a recipe | 201; 400; 409 already saved |
| PUT | `/api/saved-recipes/:id` | `{ note?, status? }` | Updates the note and/or status | 200; 400; 404 |
| DELETE | `/api/saved-recipes/:id` | none | Removes it from your box | 204; 404 |

Unknown `/api` routes return 404. Unexpected errors return 500 with a general message, so the details aren't shown to users.

---

## Deploying to Render

The app deploys as **one Render web service**: Express serves the API and, in production, the built React files from `client/dist`. Because the frontend and API share one address, no CORS setup is needed and the login cookie just works.

### Render settings

1. Push the project to GitHub (without `.env`).
2. In Render: **New → Web Service**, connect the GitHub repository.
3. Settings:

| Setting | Value |
| --- | --- |
| Language / Runtime | Node |
| Branch | `main` (or whichever branch you push) |
| Root Directory | _(leave blank)_ |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Instance Type | Free |
| Health Check Path | `/api/health` (under Advanced) |

4. Under **Environment**, add:

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | your Neon connection string |
| `SPOONACULAR_API_KEY` | your Spoonacular key |
| `SESSION_SECRET` | a long random string (Render's "Generate" button works) |

Don't set `PORT` on Render; Render provides it.

5. Click **Create Web Service** and wait for the build to finish.

### What the build does

- `npm install` installs the server packages.
- `npm run build` installs the client packages (including Vite) and builds React into `client/dist`.
- `npm start` runs `node server/server.js`. With `NODE_ENV=production` it serves `client/dist`, sends `index.html` for page routes like `/recipe-box`, trusts Render's proxy, and uses secure (HTTPS-only) cookies.

### After deploying

The tables already exist in the Neon database, so no extra step is needed if Render uses the same `DATABASE_URL`. For a different database, run `npm run db:setup` once with that database's URL in your local `.env`.

Check the live site:

1. `https://<your-app>.onrender.com/api/health` shows `"database": "connected"`
2. Search, open a recipe, sign up, save, edit, remove, log out, log back in
3. Refreshing on `/recipe-box` still loads the page

Free Render services go to sleep after about 15 minutes without visits, and the first visit afterward can take around a minute. Open the site a few minutes before presenting.

---

## Design choices

- **A recipe journal, not a dashboard.** A white page with lots of space, real food photos up front, and white recipe cards with soft borders. The search, signup, and login forms sit on soft pale-yellow panels (`#FFF8DF` with a `#E8DFC5` border) so they stand out from the page.
- **Colors.** Tomato red `#AD352B` for the name, headings, and main buttons; burnt orange `#B65024` for small accents like heading underlines and the active page in the menu; butter yellow `#FFF0BC` and pale peach `#FBE3D3` for small highlights like success messages and status labels; warm charcoal `#392D28` for text. All text colors pass WCAG AA contrast (4.5:1 or more; most are above 6:1).
- **Errors look different from the brand.** Since the brand color is red, error messages use a deep berry color (`#7A1F5C`) on pale pink so they don't blend in with headings and buttons.
- **Fonts.** Fraunces (a soft serif) for headings and Nunito Sans for body text, both from Google Fonts.
- **Honest data.** Only Spoonacular's own photos are used, cropped to the same 4:3 shape. Missing photos show "Photo unavailable", missing steps link to the original recipe, and diet labels only appear when Spoonacular provides them. Recipe pages always show the complete ingredient list.
- **Browsing is open, saving needs an account.** Anyone can search. Saving asks you to log in, then brings you back to where you were.
- **Quiet card actions.** In the recipe box, "Edit note" and "Remove" are small, understated buttons, so the recipe title and your note stand out. The editor changes both the note and the "Want to try" / "Made it" status.
- **Native dropdowns.** The meal type and cooking time menus are regular `<select>` elements with a custom arrow placed 16px from the right edge. Where the open menu appears is decided by the browser and operating system (on a Mac it opens over the field). A custom dropdown would have needed a lot of extra keyboard and screen reader code, and the native one already works with both and on phones.
- **One shared state for saved recipes** in `app.jsx`, so saving, editing, or removing a recipe updates every page right away without reloading.
- **Simple, readable code** for the course: plain JavaScript, file headers, JSDoc on functions, lowercase file names, and `let` declarations, following the CSC 372 Code Quality Guide.

## Challenges

These are the real problems that came up while building this:

- **Switching login methods.** I first planned GitHub OAuth, then decided regular email and password signup made more sense for a recipe app. I switched to Passport Local with bcrypt and wrote a migration to change the users table safely.
- **Spoonacular's limits.** The free plan allows 50 points per day, and the terms only allow storing a recipe's id, title, and image. So saved recipes keep just those three fields, details are fetched live, and testing had to use as few requests as possible. The server logs the points used after each request.
- **Getting search results to use every ingredient.** At first, searching "eggs, rice" returned recipes with only eggs or only rice, because Spoonacular's ingredient search matches *any* of them. I changed the server to sort by the most ingredients used, then check each recipe's ingredient list and keep only full matches. The first version also counted "glutinous rice flour" as rice, so I added a short list of words like flour, vinegar, and powder that mean a different product.
- **Flavor preferences.** I wanted a "What are you craving? Savory, Sweet, Spicy" option, but Spoonacular's search has no flavor filter. Its taste data needs a separate request for each recipe, which would use up the daily limit fast. So the form uses meal types Spoonacular really supports: Breakfast, Main meal, and Dessert.
- **Missing instructions.** One recipe I tested (id 716429) came back from Spoonacular with no steps at all. Instead of showing an empty list, the details page now explains that the steps aren't included and links to the original recipe.
- **"Something went wrong" on search.** This turned out to be the Express server not running: only the Vite frontend was started, so the proxy returned an empty 502. The same thing happens for a moment while `npm run dev` restarts after a server file is saved. I changed the error message to say the server can't be reached, and the README now says to run both terminals.
- **React StrictMode in development** runs effects twice, which could double the API calls on the recipe page. The page cancels the first request with an `AbortController`. In testing, opening a recipe used exactly one Spoonacular call. Production builds don't double effects at all.
- **Tooling vs. the Code Quality Guide.** The guide asks for `let`, while the linter's `prefer-const` rule would flag it. I followed the guide and left that rule off.
- **Small gotchas:** Express 5 needs `/{*splat}` instead of `*` for the catch-all route, and macOS ignores filename case while Render's Linux servers don't, so file renames and imports had to match exactly.

<!-- Ayusha: add anything else that was hard for you personally (and cut anything above you don't want to mention). -->

## What I learned

- How an Express app is organized into routes, controllers, and models, and why that makes the code easier to follow
- Writing SQL with parameterized queries (`$1`, `$2`) and using `user_id` in every query so users can't touch each other's data
- How sessions and cookies work for login, why passwords are hashed with bcrypt, and why the same message is shown for a wrong email or a wrong password
- Working with a real external API: reading its docs, handling its errors and limits, and respecting its terms
- Managing shared state in React and updating the page right after a successful request
- Building forms that are accessible: labels, error messages linked with `aria-describedby`, live regions for status messages, and checking color contrast
- Deploying a full-stack app as one service

<!-- Ayusha: put these in your own words and add what stood out most to you. -->

## Future work

- Password reset and email verification, plus a minimum password length for real (non-demo) use
- A "craving" filter (savory, sweet, spicy) if a flavor data source fits within the API limit
- A list of pantry staples you always have, so they don't show up under "You'll need"
- Filtering and sorting the recipe box (for example, only "Want to try")
- Short-term caching of recipe details to save API points
- Paging through more than 12 search results
- Automated tests for the API routes

---

## Reflection

_This section needs Ayusha's own words. The notes below are a factual starting point from how the project went. Rewrite them in your voice and add your own thoughts._

- I started with a plan for the smallest complete version (search, details, accounts, and a saved-recipe box with full CRUD) and built it in stages: backend setup, Spoonacular search, login, saved-recipe routes, then the React pages.
- The plan changed along the way: GitHub login became email and password, and the color palette went through a few versions before landing on tomato red and pale yellow on white, and the search was changed to require every ingredient.
- Each stage was tested before moving on, with as few Spoonacular calls as possible because of the daily limit.
- _[Your thoughts: what you're proud of, what you'd do differently, how your understanding of full-stack apps changed, how much time it took.]_

## Credits and acknowledgments

- Recipe data and photos from [Spoonacular](https://spoonacular.com/food-api). Each recipe page links to its original source.
- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Nunito Sans](https://fonts.google.com/specimen/Nunito+Sans) from Google Fonts.
- **AI assistance:** I used Claude (Anthropic's AI assistant, through Claude Code) during this project. It helped plan the stages, write and revise code, debug problems, run checks and browser tests, and draft this README. I chose the project idea, features, and design direction, reviewed and tested the work, and made the final decisions.
  <!-- Ayusha: check this matches the AI-use wording your course asks for, and adjust how you describe your own role. -->
