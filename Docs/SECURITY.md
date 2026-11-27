# SECURITY.md
Security requirements.

## Current status (honest summary)
This is a demo. **There is no authentication or authorization yet.** Anyone who can reach the API can read and write patient data. Do not deploy publicly or store real patient data until the "Required before production" items are done.

## Implemented
- Secrets (DB URL, user, password) come from environment variables, not source code.
- TLS to the database (`sslmode=require`).
- Server-side input validation (Bean Validation) with safe error messages.
- Parameterized queries only (Spring Data JPA); no string-built SQL, which prevents SQL injection.
- CORS restricted to `http://localhost:4200` for `/api/**`.
- Errors return a message only, never stack traces (Spring `include-message` is for messages, no trace).

## Required before production
1. **Authentication:** Spring Security with login (JWT or session). Hash passwords with BCrypt.
2. **Authorization (roles):** RECEPTIONIST (patients, appointments), DOCTOR (consultations, history), ADMIN. Restrict endpoints by role.
3. **HTTPS** everywhere; set secure, HttpOnly, SameSite cookies if sessions are used.
4. **CORS:** allow only the real frontend origin.
5. **Audit log:** who viewed or changed which patient record and when.
6. **Rate limiting** on login and search endpoints.
7. **Data protection:** patient data is sensitive personal and health data; follow applicable law (for India, the DPDP Act 2023; HIPAA or GDPR where relevant). Define retention and consent.
8. **Backups and encryption at rest** (Neon provides storage encryption; confirm backup policy).
9. **Dependency scanning:** keep Spring Boot and npm packages patched; run `mvn dependency-check` / `npm audit`.
10. **Least-privilege DB user** for the app (not the owner role) with only the needed permissions.

## Secrets handling
- Never commit `.env`, passwords or connection strings.
- If a secret is exposed (pasted in chat, committed, logged): **rotate it immediately** in the Neon dashboard.
- Do not paste real credentials into AI tools or issue trackers.

## Frontend
- Angular escapes template output by default; never use `innerHTML` with user data.
- Do not store tokens in `localStorage` if XSS risk exists; prefer HttpOnly cookies.
- Validate on the client for UX, but never rely on it for security.

## Privacy rules for development
- Use fake data only (names, phones) in demos and tests.
- Do not log patient names, phone numbers or notes.
- Mask phone numbers in any future logs or exports.

## Reporting
Report suspected vulnerabilities to the project maintainer privately, not in public issues.