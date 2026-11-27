# TASKS.md
Task tracking. Move items between sections as work progresses.

## Done
- [x] Spring Boot project, Maven config, Neon PostgreSQL connection via env vars
- [x] Patient entity with validation; register, list, search by name or phone
- [x] Doctor entity and seeding of 3 doctors; `GET /api/doctors`
- [x] Appointment booking (patient + doctor + time); list today's appointments
- [x] Consultation: vitals (BP, temperature), notes, save draft, mark complete
- [x] Completed consultations per patient
- [x] Global validation error handler and CORS
- [x] Angular app: Patients, Appointments, Consultation screens, routing, API service
- [x] README with run steps and code-flow explanation
- [x] Project docs (this docs folder)

## In progress
- [ ] First end-to-end run against Neon (rotate the exposed DB password first)

## Next (demo polish)
- [ ] Run the manual test script in TESTING.md and fix anything found
- [ ] Add `.gitignore` at repo root (`target/`, `node_modules/`, `.env`)
- [ ] Add a few sample patients for the demo
- [ ] Prepare a 5-minute walkthrough: register, book, consult, history

## Backlog: functional
- [ ] Prevent double booking (same doctor, same time) with a clear 409 error
- [ ] Reject appointments in the past
- [ ] Edit and deactivate patients
- [ ] Doctor management screen
- [ ] Filter appointments by doctor or date; cancel appointment
- [ ] Pagination for the patient list
- [ ] Sample reports: appointments per day, completed consultations per doctor
- [ ] Extra vitals (pulse, SpO2, weight)

## Backlog: security (see SECURITY.md)
- [ ] Basic login (Spring Security), then roles RECEPTIONIST / DOCTOR / ADMIN
- [ ] Restrict CORS to the real frontend origin
- [ ] Least-privilege database user
- [ ] Audit log for record access

## Backlog: quality
- [ ] Unit tests for PatientService, AppointmentService, ConsultationService
- [ ] `@WebMvcTest` tests for controllers
- [ ] `@DataJpaTest` tests for repository queries
- [ ] Angular tests for `ApiService` and forms
- [ ] Flyway migrations replacing `ddl-auto=update`
- [ ] CI pipeline running `mvn test` and `npm run build`
- [ ] Dockerfile and deployment notes

## Task template
```
- [ ] <short title>
  - Why:
  - Acceptance criteria:
  - Docs to update:
```