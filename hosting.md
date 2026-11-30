# Deploy Snowstep with Vercel

Deploy Snowstep as two Vercel projects from the same Git repository: one for the Express API and one for the React/Vite website.

## Backend project

1. Import the repository as a Vercel project.
2. Set **Root Directory** to `backend` (or `shoestore/backend` if `shoestore` is a folder inside the repository).
3. Use the **Express** framework preset or automatic Express detection. Leave the Build Command and Output Directory at their defaults.
4. Add these environment variables in **Project Settings → Environment Variables**:
   - `MONGODB_URI`: MongoDB Atlas connection string.
   - `AUTH_TOKEN_SECRET`: a private random secret of at least 32 characters.
   - `FRONTEND_ORIGIN`: the deployed frontend's exact origin, without a trailing slash.
5. Deploy and copy the backend project's domain from **Overview → Domains**.

The local `.env` file is not uploaded to Vercel. Do not commit it or put secrets in frontend variables.

## Frontend project

1. Import the same repository as a second Vercel project.
2. Set **Root Directory** to `frontend` (or `shoestore/frontend` if `shoestore` is a folder inside the repository).
3. Select **Vite** as the Framework Preset.
4. Use Build Command `npm run build` and Output Directory `dist`.
5. Add this environment variable before deploying:
   - `VITE_API_URL`: the backend origin copied above, with no trailing slash or API path. Example: `https://snowstep-api.vercel.app`.
6. Deploy and copy the frontend project's domain.

Set `FRONTEND_ORIGIN` in the backend project to this frontend domain, then redeploy the backend so its CORS configuration uses the correct origin. The frontend and backend projects must use different Vercel domains.

## Verify the deployment

Open these URLs using the backend project's domain:

- `/api/health` should return `"database":"connected"`.
- `/api/shoes`
- `/api/shoes/categories`
- `/api/shoes/brands`

Then open the frontend project's domain. If you change `VITE_API_URL`, redeploy the frontend because Vite embeds it during the build. Vercel's Git integration can deploy future pushes from the configured production branch; the repository's CI workflow only builds and validates pull requests.
