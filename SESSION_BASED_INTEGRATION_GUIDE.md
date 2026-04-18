# Session-Based Frontend + Backend Integration Guide (No JWT)

This project is integrated using **Spring Security session authentication** only.
No JWT token is used.

## 1) Authentication Model Used

- User logs in with `email + password` at `POST /auth/login`
- Spring authenticates credentials via `AuthenticationManager`
- On success, Spring stores auth in HTTP session (`JSESSIONID` cookie)
- Frontend sends cookie automatically on next API calls using `credentials: "include"`
- Protected backend endpoints are accessible while session is valid

## 2) Backend Changes Added

### A. Fixed authority creation
File: `Backend/main/src/main/java/com/auth/main/Service/Impl/CustomUserDetailsService.java`

- Updated authority from empty string to valid role:
  - `new SimpleGrantedAuthority("ROLE_USER")`

Why:
- Empty authority can break auth flow and cause unexpected failures.

### B. Security config updated for session + frontend integration
File: `Backend/main/src/main/java/com/auth/main/Config/SecurityConfig.java`

Added:
- `cors(Customizer.withDefaults())`
- `OPTIONS /**` permit for preflight
- Public routes:
  - `/auth/login`
  - `/auth/register`
  - `/auth/logout`
  - `/error`
- `CorsConfigurationSource` bean:
  - allowed origin: `http://localhost:8080`
  - methods: `GET, POST, PUT, DELETE, OPTIONS`
  - headers: `*`
  - `allowCredentials(true)`

Why:
- Frontend runs on `8080`, backend on `9090` (cross-origin).
- Session cookies require credentialed CORS configuration.

### C. Login/Logout controller hardened for session auth
File: `Backend/main/src/main/java/com/auth/main/Controller/AuthController.java`

Added/updated:
- Removed password debug prints
- Added `AuthenticationException` handling in login:
  - returns `401` for bad credentials
- Added `POST /auth/logout`:
  - invalidates HTTP session
  - clears `SecurityContext`

Why:
- Clean auth response handling for frontend UX.
- Explicit session invalidation on logout.

### D. Added current-user endpoint for session bootstrap
File: `Backend/main/src/main/java/com/auth/main/Controller/UserController.java`

Added:
- `GET /auth/me` (requires authenticated session)
- Uses `Principal` and existing `userService.getUserByEmail(principal.getName())`

Why:
- Frontend needs a way to restore authenticated user on page refresh.

## 3) Frontend Changes Added

### A. Replaced JWT context with session-based context
File: `authflow-ui-main/src/contexts/AuthContext.tsx`

Changes:
- Removed token/localStorage-based auth
- Added backend base URL:
  - `VITE_API_BASE_URL` (fallback `http://localhost:9090`)
- All requests use `credentials: "include"`
- `login()` -> `POST /auth/login` then `GET /auth/me`
- `register()` -> `POST /auth/register` with `{ fullName, email, password }`
- `logout()` -> `POST /auth/logout` and clear client user state
- `refreshUser()` -> `GET /auth/me`
- `isAuthenticated` now depends on `user` presence (session-backed)

### B. Navbar logout adapted to async session logout
File: `authflow-ui-main/src/components/Navbar.tsx`

- `handleLogout` now `await logout()`

### C. Dashboard integrated with real backend protected endpoint
File: `authflow-ui-main/src/pages/Dashboard.tsx`

Changes:
- Removed `/api/blogs` + Bearer token usage
- Uses `GET /auth/users` with session cookie
- On `401/403`, logs out and redirects to login
- Displays real users from backend response

### D. Profile page integrated with session current-user endpoint
File: `authflow-ui-main/src/pages/Profile.tsx`

Changes:
- Simplified to session-backed profile view
- Uses `refreshUser()` from context (`GET /auth/me`)
- Added logout button (session logout)

## 4) End-to-End Workflow

1. User registers:
   - Frontend `POST /auth/register`
   - Backend hashes password and stores user

2. User logs in:
   - Frontend `POST /auth/login` with credentials include
   - Backend authenticates via `AuthenticationManager + DaoAuthenticationProvider`
   - Backend writes auth into session
   - Browser stores session cookie

3. Frontend bootstraps session:
   - Calls `GET /auth/me`
   - If cookie valid, backend returns user data
   - Frontend marks user authenticated

4. Protected calls:
   - Frontend calls `GET /auth/users` with credentials include
   - Backend authorizes via session

5. Logout:
   - Frontend `POST /auth/logout`
   - Backend invalidates session
   - Frontend clears local user state

## 5) Required Runtime Settings

- Backend should run at `http://localhost:9090`
- Frontend should run at `http://localhost:8080`
- Frontend requests must include:
  - `credentials: "include"`
- Backend CORS must keep:
  - exact allowed origin `http://localhost:8080`
  - `allowCredentials(true)`

## 6) Important Notes

- This integration is fully valid without JWT.
- It is session/cookie-based authentication.
- In production, use HTTPS and tighten CORS/cookie settings accordingly.
