<!--
  Name: Ayusha Thapa
  Date: December 10, 2026
  CSC 372-01

  Project overview, setup instructions, and reflection.
-->

# Little Leftovers

*Turn what you have into something delicious.*

Little Leftovers helps users find recipes using ingredients they already have. Users can search by ingredients, meal type, and cooking time. After creating an account, they can save recipes, add personal notes, and mark recipes as “Want to try” or “Made it.”

**Live website:** https://csc372-01-termproject-littleleftovers.onrender.com/

## Features

- Search recipes using ingredients you have.
- View recipe photos, ingredients, and available instructions.
- Create an account, log in, and log out.
- Save recipes to a personal recipe box.
- Edit notes and cooking status.
- Remove saved recipes.

## Technologies

- React, Vite, and CSS
- Node.js and Express
- PostgreSQL hosted on Neon
- Passport Local, bcrypt, and PostgreSQL sessions
- Spoonacular API
- Render

## Setup

Use a current Node.js LTS version supported by Vite.

1. Clone this repository and open the project folder.

2. Install the backend and frontend dependencies:

   ```bash
   npm install
   npm install --prefix client
   ```

3. Create a `.env` file in the project root with your own values:

   ```dotenv
   DATABASE_URL=your-postgresql-connection-string
   SPOONACULAR_API_KEY=your-api-key
   SESSION_SECRET=your-long-random-secret
   ```

4. Create the database tables:

   ```bash
   npm run db:setup
   ```

5. Start the backend:

   ```bash
   npm run dev
   ```

6. In a second terminal, start the frontend:

   ```bash
   npm run client
   ```

7. Open http://localhost:5173.

## API Routes

Saved-recipe routes require login.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | /api/saved-recipes | View saved recipes |
| POST | /api/saved-recipes | Save a recipe |
| PUT | /api/saved-recipes/:id | Update a note or cooking status |
| DELETE | /api/saved-recipes/:id | Remove a saved recipe |
| GET | /api/recipes/search | Search Spoonacular recipes |
| GET | /api/recipes/:id | View recipe details |
| POST | /auth/signup | Create an account |
| POST | /auth/login | Log in |
| POST | /auth/logout | Log out |
| GET | /auth/me | Check the current login |

## Reflection

### Design Choices

I chose React because reusable components work well for recipe cards and forms. State updates help the interface reflect saved, edited, and deleted recipes.

The Express backend separates routes, controllers, and models to keep the code organized. PostgreSQL stores users, saved recipes, and login sessions. Each saved recipe belongs to a user, which keeps recipe boxes separate.

For the design, I chose a white background with pale yellow panels and red and orange accents to give the app a warm cooking theme.

### Challenges

One challenge was getting search results to include all the entered ingredients. The backend now checks ingredient matches before displaying results.

Some recipes did not include instructions, so the app links to the original recipe website. I also ran into connection errors when only the frontend was running and learned that both local servers need to stay running.

### Learning Outcomes

This project helped me understand how a React frontend communicates with an Express backend and how database changes connect to what users see. I also learned more about authentication, external API limitations, and deploying a full-stack app.

### Future Work

- Let users add their own recipes.
- Add more search results and recipe-box filters.
- Improve ingredient matching.

## Credits

Recipe data and photos from [Spoonacular](https://spoonacular.com/food-api).
