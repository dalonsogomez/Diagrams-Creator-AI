# API Authentication Flow

This document describes the authentication flow for our API using JWT tokens.

## Participants
- Client (Web/Mobile App)
- API Gateway
- Auth Service
- User Database
- Resource Service

## Authentication Sequence

1. Client sends login request to API Gateway
   - POST /auth/login
   - Body: { email, password }

2. API Gateway forwards request to Auth Service

3. Auth Service validates credentials:
   - Queries User Database for user by email
   - Compares hashed password

4. User Database returns user data if found

5. Auth Service generates JWT token if credentials valid:
   - Creates access token (expires in 15 minutes)
   - Creates refresh token (expires in 7 days)
   - Stores refresh token in database

6. Auth Service returns tokens to API Gateway

7. API Gateway returns tokens to Client:
   - Response: { accessToken, refreshToken, user }

8. Client stores tokens securely (localStorage/Keychain)

## Accessing Protected Resources

9. Client sends request to protected endpoint:
   - GET /api/user/profile
   - Header: Authorization: Bearer {accessToken}

10. API Gateway validates access token:
    - Checks token signature
    - Checks expiration

11. If token valid, API Gateway forwards request to Resource Service

12. Resource Service processes request and returns data

13. API Gateway returns data to Client

## Token Refresh Flow

14. When access token expires, Client sends refresh request:
    - POST /auth/refresh
    - Body: { refreshToken }

15. API Gateway forwards to Auth Service

16. Auth Service validates refresh token:
    - Checks token in database
    - Checks expiration

17. If valid, Auth Service generates new access token

18. Auth Service returns new access token to Client

## Error Cases

- Invalid credentials: Return 401 Unauthorized
- Expired access token: Return 401 with error code
- Invalid refresh token: Return 403 Forbidden, user must re-login
- Missing authorization header: Return 401 Unauthorized
