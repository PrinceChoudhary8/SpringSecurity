# Authentication Workflow (Session-Based, No JWT)

This project now uses session authentication between frontend and backend.

Read the complete integration and workflow guide here:

- [SESSION_BASED_INTEGRATION_GUIDE.md](../../SESSION_BASED_INTEGRATION_GUIDE.md)

Key flow:

1. `POST /auth/register` creates user with BCrypt password.
2. `POST /auth/login` authenticates and creates server session.
3. Browser stores `JSESSIONID` cookie.
4. Frontend sends cookie with `credentials: "include"`.
5. `GET /auth/me` restores logged-in user on refresh.
6. Protected endpoints (for example `GET /auth/users`) work while session is valid.
7. `POST /auth/logout` invalidates session.
