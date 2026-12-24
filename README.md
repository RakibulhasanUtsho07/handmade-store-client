# Kaaru — Handmade Store Client

A Next.js frontend for the Handmade Store marketplace.

## Local development

1. Install dependencies:

   \`npm install\`

2. Copy \`.env.example\` to \`.env.local\` and set the backend API origin:

   \`NEXT_PUBLIC_API_BASE_URL=http://localhost:5000\`

3. Start the frontend:

   \`npm run dev\`

The API origin should point to the Express backend. The backend must allow the frontend origin through its \`CLIENT_URL\` setting.

## Authentication

- \`/register\` creates a customer account through \`POST /api/auth/register\`.
- \`/login\` signs in through \`POST /api/auth/login\`.
- The API sets the HttpOnly session cookie. Browser requests use \`credentials: "include"\`; the frontend does not store session tokens in localStorage.
- Registration is followed by a separate sign-in, matching the current backend contract.

For production deployments on different sites, configure the backend cookie and CORS settings for the deployed frontend/API origins before enabling authentication.
