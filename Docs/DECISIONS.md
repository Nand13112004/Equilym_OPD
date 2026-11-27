# DECISIONS.md
Architecture decision records (ADRs). Newest at the bottom. Format: context, decision, consequences.

## ADR-001: Layered architecture (controller / service / repository)
- **Context:** Small team and a review that needs the code flow explained clearly.
- **Decision:** Strict layering. Controllers handle HTTP, services hold rules and transactions, repositories handle data.
- **Consequences:** Easy to explain and test; slightly more files than putting everything in controllers.

## ADR-002: Spring Boot + JPA + Angular
- **Context:** Required by the assignment.
- **Decision:** Spring Boot 3.2 (Java 17), Spring Data JPA, Angular 17 with standalone components.
- **Consequences:** Fast setup and mainstream skills; Spring Boot 3 needs Java 17+.

## ADR-003: Neon PostgreSQL instead of MySQL
- **Context:** The assignment names MySQL, but no local MySQL was available.
- **Decision:** Use Neon (serverless PostgreSQL) via the PostgreSQL JDBC driver.
- **Consequences:** No local DB install, works from any machine. Code is database-neutral JPA, so returning to MySQL only needs the driver and URL. Free tier sleeps when idle, so the first request can be slow; Hikari timeout is set to 30 s and `minimum-idle=0`.

## ADR-004: Credentials from environment variables
- **Context:** A password was exposed during setup, showing the risk of hardcoded or pasted secrets.
- **Decision:** `application.properties` reads `NEON_DB_URL`, `NEON_DB_USER`, `NEON_DB_PASSWORD`.
- **Consequences:** Nothing secret in source control; each developer sets variables locally. Exposed passwords must be rotated.

## ADR-005: Request DTOs with IDs for appointments
- **Context:** Booking needs a patient and a doctor.
- **Decision:** Clients send `patientId` and `doctorId`; the service loads and verifies entities.
- **Consequences:** Smaller payloads, server-side existence checks (404), no trust in client-supplied nested objects.

## ADR-006: Consultation as its own entity linked one-to-one with an appointment
- **Context:** A visit may be saved as a draft before completion, and history must be queryable.
- **Decision:** `consultations` table with unique `appointment_id`; a `completed` flag and `completed_at`.
- **Consequences:** Draft/complete workflow is simple; history query goes through the appointment to the patient.

## ADR-007: Save draft and complete are separate endpoints
- **Context:** Doctors may enter vitals first and finish later.
- **Decision:** `PUT .../consultation` saves; `POST .../consultation/complete` saves, validates notes, and completes in one `@Transactional` method.
- **Consequences:** Consultation and appointment status never get out of sync. Completed records are locked (409).

## ADR-008: Two vitals fields only
- **Context:** Assignment asks for "any 2 fields".
- **Decision:** `bloodPressure` (text, e.g. 120/80) and `temperatureC` (number, Celsius).
- **Consequences:** Minimal scope. Adding pulse/SpO2 later is an additive column and form field.

## ADR-009: `ddl-auto=update` for schema management
- **Context:** Time-boxed demo.
- **Decision:** Let Hibernate create and update tables.
- **Consequences:** Fast to start; not safe for production. Move to Flyway/Liquibase before real use.

## ADR-010: Dev proxy plus CORS
- **Context:** Angular (4200) calls Spring Boot (8080).
- **Decision:** Angular dev-server proxy for `/api`, and CORS allowed for `http://localhost:4200`.
- **Consequences:** Works with `npm start` or direct calls; production needs a reverse proxy or updated CORS origin.

## ADR-011: No authentication in the demo
- **Context:** Login was optional in the assignment and time is limited.
- **Decision:** Defer Spring Security; document the gap in SECURITY.md.
- **Consequences:** Not safe for real data; first item for production hardening.

## ADR-012: Doctors are seeded, not managed
- **Context:** Doctor management is out of scope.
- **Decision:** `DataSeeder` inserts three doctors when the table is empty.
- **Consequences:** Demo-ready dropdown; doctor CRUD is a backlog item.

## Template for new decisions
```
## ADR-0XX: <title>
- Context:
- Decision:
- Consequences:
```