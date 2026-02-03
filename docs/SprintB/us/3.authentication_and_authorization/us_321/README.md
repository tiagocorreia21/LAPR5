# US 3.2.1 – Authentication via External IAM Provider (Auth0)

> As a (Non-Authenticated) System User, I want to authenticate using the external IAM provider, so that I can securely access the system without managing separate credentials.

## 1. Goal

This user story defines how the Single Page Application (SPA) authenticates users through an external Identity and Access Management (IAM) provider (Auth0), without the backend handling any passwords.

Key objectives:

- Delegate all credential management to Auth0 (OAuth2/OIDC).
- Automatically redirect unauthenticated users to the IAM login page.
- Ensure a valid access token is available to the SPA after login.
- Support logout, clearing local session/tokens.

---

## 2. High-Level Flow

1. **Accessing a protected page**
    - The user navigates to a protected route (e.g., `/admin`).
    - The Angular `authGuardFn` checks `isAuthenticated$` from the Auth0 SDK.
    - If the user is not authenticated, the guard triggers `loginWithRedirect` and stores the target URL.

2. **Redirection to Auth0**
    - The browser is redirected to the Auth0 Universal Login page:
        - `https://<auth0-domain>/authorize?...`
    - The user authenticates using credentials managed by Auth0.

3. **Callback handling**
    - On successful authentication, Auth0 redirects to:
        - `http://localhost:4200/callback`
    - The Auth0 Angular SDK exchanges the authorization code for tokens:
        - Access token
        - ID token
        - (Optionally) refresh token

4. **Token storage & SPA session**
    - Tokens are stored via the SDK using:
        - `cacheLocation: 'localstorage'`
        - `useRefreshTokens: true`
    - The SPA marks the user as authenticated and navigates to the original target route.

5. **Logout**
    - When the user clicks "Logout":
        - The SPA calls `auth.logout({ logoutParams: { returnTo: window.location.origin }})`.
        - Auth0 clears the server-side session.
        - Local tokens are removed and the user returns to a public route.

---

## 3. SPA Implementation

### 3.1 Auth0 Configuration

Configured in the Angular application (e.g. `app.config.ts`) using `@auth0/auth0-angular`:

- `domain`: Auth0 tenant domain.
- `clientId`: SPA client ID.
- `authorizationParams.redirect_uri`: `window.location.origin + '/callback'`.
- `authorizationParams.audience`: Custom API identifier (e.g. `https://bilbao-port`).
- `cacheLocation: 'localstorage'`.
- `useRefreshTokens: true`.
- `httpInterceptor.allowedList`: all backend API URLs (e.g. `http://localhost:8080/api/*`).

### 3.2 Auth Guard

- `authGuardFn`:
    - Subscribes to `auth.isAuthenticated$`.
    - If unauthenticated, calls `loginWithRedirect` passing the target URL in `appState`.
    - Prevents route activation until the user is logged in.

### 3.3 Token Usage

- The Auth0 HTTP interceptor (`authHttpInterceptorFn`) automatically attaches:
    - `Authorization: Bearer <access_token>`
- This header is added only for requests matching the configured `allowedList`.

---

## 4. Backend Involvement

- The backend **does not** handle credentials or logins.
- There is no local password storage.
- The backend only:
    - Validates JWTs issued by Auth0 on each protected request.
    - Uses claims (including roles) to enforce authorization.

---

## 5. Acceptance Criteria Mapping

- **SPA integrates with IAM via OAuth2/OIDC**  
  Implemented: Angular SPA uses `@auth0/auth0-angular` configured with domain, clientId, audience, redirect URI and standard OAuth2/OIDC flows.

- **Unauthenticated users are redirected to IAM login page**  
  Implemented: `authGuardFn` redirects to Auth0 Universal Login whenever `isAuthenticated$` is false for a protected route.

- **System does not handle password storage**  
  Implemented: No password fields in the domain model or database; all password management is done by Auth0.

- **Valid access token is available to the front-end after authentication**  
  Implemented: Auth0 SDK stores tokens in local storage and provides them through `getAccessTokenSilently` and HTTP interceptor integration.

- **Logout clears tokens/session data**  
  Implemented: `auth.logout` triggers logout at Auth0 and clears local tokens, returning the user to a public route.

---

## 6. Notes & Considerations

- For production, token storage in `localStorage` should be combined with robust XSS protection (CSP, input sanitization).
- Callback and logout URLs must be configured consistently in both Auth0 and the SPA environment configuration.
