# US 3.2.6 – Secure First Access via Activation Link

> As a System User receiving an activation link, I want to complete my first access securely through authentication, so that I can start using the system.

## 1. Goal

This user story defines the **first-access flow** for newly invited users:

- The user receives an activation link by email.
- The link drives the user through **Auth0 (IAM)** for authentication.
- The system verifies that the authenticated user matches the invited identity.
- Invalid or expired links must not grant access.
- After successful activation, the user gains **role-based access** according to their assigned role.

---

## 2. High-Level Activation Flow

### 2.1 Admin Invitation

1. An **Administrator** creates a new user through the admin UI (US 3.2.5).
2. The backend:
    - Creates the user in Auth0 (via the Management API) with the given email and name.
    - Assigns the appropriate Auth0 role.
    - Creates a local `User` record with:
        - `ExternalId` = Auth0 `sub`
        - `Email`, `Name`
        - `Role` (internal enum)
        - `Status` set to a non-active state (e.g. `INVITED`).

### 2.2 Activation / Password Setup Email

3. After the user is created, the backend triggers **Auth0’s password setup/reset flow** for that email.
4. Auth0 sends an email to the invited user containing a **unique, time-limited activation link**.
    - This link is effectively the activation link for first access.
    - It is bound to that specific user and managed by Auth0.

### 2.3 User Opens the Activation Link

5. The user clicks the link in the email:
    - They are taken to an **Auth0-hosted page** to set their password.
    - The link is validated by Auth0 for:
        - Correct user.
        - Token integrity.
        - Expiration.

6. The user sets a new password.
    - If the link is valid, the password is accepted.
    - If the link is invalid or expired, Auth0 shows an error page and does **not** allow the password to be set.

### 2.4 Authentication via IAM

7. After setting the password, the user authenticates via Auth0 (using the email and new password).
8. Auth0 issues tokens (ID token and access token) that include:
    - `sub` (unique user ID)
    - Email and profile info
    - Custom role claim: `https://schemas.portmanagement.com/roles`

9. The SPA receives the tokens via the configured callback:
    - Tokens are stored using the Auth0 Angular SDK.
    - The SPA now considers the user authenticated.

### 2.5 Backend Activation & Status Update

10. On first successful login, the SPA calls a backend endpoint (e.g. `GET /api/auth/me` or equivalent) that:
    - Reads `sub` from the validated JWT.
    - Looks up the corresponding local `User` by `ExternalId`.
    - Confirms that the user exists and is in the `INVITED` state.

11. If checks succeed:
    - The backend updates the local user `Status` from `INVITED` to `ACTIVE`.
    - From this point onward, the user is considered fully activated.

12. If checks fail (no matching user or invalid state):
    - The backend returns an error response (e.g. `403 Forbidden`).
    - The SPA can show an appropriate error message and block access.

### 2.6 Role-Based Access After Activation

13. Once the user is `ACTIVE` and authenticated:
    - Their role is present in the JWT as a custom claim.
    - **Frontend**:
        - Route guards (`authGuardFn`, `roleGuardFn`) grant access only to routes allowed for that role.
        - Menus and actions are rendered based on the role via `PermissionsService`.
    - **Backend**:
        - `[Authorize(Roles = "...")]` on controllers ensures only users with proper roles can call sensitive endpoints.

---

## 3. Error & Edge Case Handling

- **Invalid or expired activation link:**
    - Auth0’s password setup/reset link is time-limited and single-use.
    - If the link is invalid or expired, Auth0 shows an error page and does not allow password configuration.
    - The user cannot proceed to authentication from an invalid link.

- **Mismatched identity:**
    - Activation is tied to the target email/user in Auth0.
    - The local activation step (status change to `ACTIVE`) uses `ExternalId` from the authenticated token.
    - Only the user whose `sub` matches the stored `ExternalId` can complete activation.

- **Already activated users:**
    - If the backend sees a user already in `ACTIVE` status when processing first-access checks, it simply treats them as a normal authenticated user and does not re-run activation logic.

---

## 4. Acceptance Criteria Mapping

- **The activation link redirects the user to authenticate via IAM**  
  Implemented via Auth0’s password setup/reset email:
    - The activation link takes the user to Auth0’s secure password setup page.
    - After setting a password, the user proceeds through the standard Auth0 login flow, which issues JWTs for the SPA.

- **The system confirms that the authenticated user data matches the user identity related to the link**  
  Implemented by:
    - Auth0 binding the activation link to a specific user.
    - The backend matching the authenticated `sub` claim to the local `User.ExternalId` and only activating that specific user.

- **Expired or invalid links must show an error message**  
  Implemented by:
    - Auth0’s built-in handling of expired/invalid password setup links.
    - When such a link is used, Auth0 displays an error page and does not allow password configuration or login.

- **After activation, the user gains role-based access**  
  Implemented via:
    - Role assignment at invitation time (US 3.2.5).
    - Roles embedded into JWTs via Auth0 Actions.
    - Frontend guards and backend `[Authorize]` attributes that enforce permissions based on those roles once the local user is in `ACTIVE` status.

---

## 5. Notes & Possible Enhancements

- A dedicated `/activate` route in the SPA can be added to provide:
    - Custom “activation successful” and “activation failed” pages.
    - Better UX around the first-access process.
- If project requirements demand **application-side** activation tokens in addition to Auth0’s link:
    - A separate activation token and expiry can be stored in the local database and validated before status changes to `ACTIVE`.
