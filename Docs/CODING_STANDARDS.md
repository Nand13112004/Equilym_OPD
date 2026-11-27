# CODING_STANDARDS.md
Code quality and conventions.

## General
- Small, single-purpose classes and methods. Prefer clarity over cleverness.
- No dead code, no commented-out code, no TODOs without an entry in TASKS.md.
- No secrets in source. Read them from environment variables.
- Every change that alters behaviour updates the matching doc (API.md, DATABASE.md).

## Java / Spring
- Java 17, constructor injection (no field `@Autowired`).
- Naming: classes `PascalCase`, methods/fields `camelCase`, packages lowercase.
- Layering: controller -> service -> repository. No business logic in controllers; no HTTP types in services except `ResponseStatusException`.
- Entities: private fields, getters/setters, validation annotations with human-readable `message`.
- Accept request DTOs for create/update when the payload differs from the entity (e.g. IDs instead of nested objects).
- Multi-step writes use `@Transactional` on the service method.
- Use derived queries first; add `@Query` only when a method name becomes unreadable.
- Errors: throw `ResponseStatusException` with the right status (400 bad input, 404 missing, 409 state conflict). Messages must tell the user what to fix.
- REST: plural nouns (`/api/patients`), verbs via HTTP method, return 201 for create.
- Never return stack traces or internal details to clients.
- Logging: use SLF4J, never `System.out`; never log personal data or credentials.

## Angular / TypeScript
- Standalone components; `strict` TypeScript; no `any` except in the shared error helper.
- All HTTP calls go through `ApiService`.
- Every screen handles: loading/initial, empty, success and error states, with messages that say what to do next.
- Button labels name the action ("Register patient", "Mark complete").
- Keep component templates readable; extract a component when a template passes ~100 lines.
- Accessibility: labels on all inputs, visible keyboard focus, no colour-only meaning.

## Database
- Table names plural snake_case; foreign keys `<entity>_id`.
- Schema changes are documented in DATABASE.md in the same change.

## Git
- Small commits, imperative messages: `Add double-booking check`.
- Branch per task: `feature/<name>`, `fix/<name>`.
- `.gitignore` must exclude `target/`, `node_modules/`, `dist/`, `.angular/`, `.env`.

## Review checklist
- [ ] Layering respected
- [ ] Validation and error messages present
- [ ] No secrets or personal data in code or logs
- [ ] Docs updated
- [ ] Tests added or updated