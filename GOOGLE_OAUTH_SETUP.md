# Google OAuth setup for Nursing Pro 2.0

Auth.js v5 uses the `AUTH_*` environment-variable names in this project.

## Google Cloud Console

1. Create/select a Google Cloud project and configure the OAuth consent screen.
2. Create an OAuth client of type **Web application**.
3. Add the deployed origin to **Authorized JavaScript origins**, for example `https://YOUR-PROJECT.vercel.app`.
4. Add this exact **Authorized redirect URI**: `https://YOUR-PROJECT.vercel.app/api/auth/callback/google`.
5. Copy the client ID and client secret into Vercel as `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

## Vercel environment variables

- `AUTH_SECRET`: a long random secret generated for this application.
- `AUTH_TRUST_HOST`: `true` for the trusted Vercel deployment.
- `AUTH_GOOGLE_ID`: Google OAuth client ID.
- `AUTH_GOOGLE_SECRET`: Google OAuth client secret.
- `DATABASE_URL`: Neon/PostgreSQL pooled connection string for runtime.
- `DIRECT_URL`: direct PostgreSQL connection string for migrations when available.

Auth.js v5 normally detects the deployment URL on Vercel. Do not add `AUTH_URL` or `NEXTAUTH_URL` unless the project has a specific documented proxy/custom-domain requirement. Never commit real credentials to GitHub. Redeploy after changing environment variables.

## Login flow

Browser -> `/api/auth/signin/google` -> Google consent -> `/api/auth/callback/google` -> Auth.js validates callback and creates/updates the database session -> browser returns to `/`.

The callback URL must match exactly, including HTTPS, hostname and path. A redirect mismatch is a Google OAuth configuration error; an Auth.js `UnknownAction` at `/api/auth/error` should be diagnosed separately from Google consent settings.
