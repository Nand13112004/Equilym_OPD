# PROMPTS.md
Reusable prompts and AI instructions for working on the OPD mini-module.

## Project context (paste at the start of any AI session)
```
Project: OPD Mini-Module (Patient Registration, Appointment Booking, Consultation Summary).
Stack: Spring Boot 3.2 (Java 17), Spring Data JPA, Neon PostgreSQL, Angular 17 (standalone components), Maven.
Layers: controller -> service -> repository. Entities in model/, request objects in dto/.
Rules: business logic only in services; validation with Bean Validation; no secrets in code
(use env vars NEON_DB_URL, NEON_DB_USER, NEON_DB_PASSWORD); follow docs/CODING_STANDARDS.md.
```

## Standing instructions for the AI
- Keep changes small and demo-ready; do not add libraries without saying why.
- Do not change existing API contracts (docs/API.md) unless asked; if you must, update API.md too.
- Never print or hardcode passwords, tokens or connection strings.
- Explain the change in plain language so it can be explained in a review.

## Prompt templates

### Add a backend feature
```
Add <feature> to the backend. Follow controller -> service -> repository.
Add validation, return clear error messages, and update docs/API.md and docs/DATABASE.md if needed.
Show every file changed in full.
```

### Add an Angular screen or change
```
In the Angular app, <change>. Use standalone components, ApiService for all HTTP calls,
and show loading, empty, success and error states. Keep styles in styles.css.
```

### Write tests
```
Write <unit|integration> tests for <class>. Cover the happy path, validation failures,
not-found cases and one edge case. Follow docs/TESTING.md.
```

### Debug an error
```
Here is the error output (passwords removed): <paste>.
Explain the root cause in two sentences, then give the smallest fix.
```

### Explain code for review
```
Explain <file/flow> as if for a code review: what it does, why it is designed that way,
and two questions a reviewer might ask with answers.
```

### Code review
```
Review this change against docs/CODING_STANDARDS.md and docs/SECURITY.md.
List problems by severity, then suggest fixes.
```

## Do not paste into AI tools
Database passwords, full connection strings with credentials, real patient data.