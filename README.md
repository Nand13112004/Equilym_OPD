# OPD Mini-Module

Patient Registration, Appointment Booking, Doctor Consultation Summary.

**Stack:** Spring Boot 3.2 (Java 17) + Spring Data JPA + Neon (serverless PostgreSQL) + Angular 17 (standalone components)

> Switching to MySQL later only needs the driver in `pom.xml` and the datasource URL; the code is database-neutral JPA.

## Run

### 1. Neon database
1. Create a free project at https://neon.tech.
2. In the dashboard click **Connect**, and note the host, database, user and password.
3. Put them in `backend/src/main/resources/application.properties`, or set env vars:
```
NEON_DB_URL=jdbc:postgresql://<host>/<dbname>?sslmode=require
NEON_DB_USER=<user>
NEON_DB_PASSWORD=<password>
```
Use the `jdbc:postgresql://` form (not the `postgresql://` string Neon shows). Tables are created automatically on first start.

### 2. Backend
```
cd backend
mvn spring-boot:run
```
Runs on http://localhost:8080. Tables are created by JPA (`ddl-auto=update`) and 3 sample doctors are seeded on first start.

### 3. Frontend
```
cd frontend
npm install
npm start
```
Open http://localhost:4200 (`/api` calls are proxied to port 8080).

## REST APIs

| Method | URL | Purpose |
|---|---|---|
| POST | /api/patients | Register patient |
| GET | /api/patients?q=term | List / search by name or phone |
| GET | /api/patients/{id}/consultations | Completed consultations of a patient |
| GET | /api/doctors | List doctors |
| POST | /api/appointments | Book `{patientId, doctorId, appointmentTime}` |
| GET | /api/appointments/today | Today's appointments |
| GET | /api/appointments/{id}/consultation | Get consultation (null if none) |
| PUT | /api/appointments/{id}/consultation | Save draft `{bloodPressure, temperatureC, notes}` |
| POST | /api/appointments/{id}/consultation/complete | Save + mark complete |

## Code flow (for review)

Controller -> Service -> Repository -> Database, with entities in `model/` and request objects in `dto/`.

1. **Register patient:** `PatientController.register` validates with `@Valid` (Bean Validation on `Patient`), `PatientService` trims the name and saves via `PatientRepository`. Search uses the derived query `findByNameContainingIgnoreCaseOrPhoneContaining`.
2. **Book appointment:** `AppointmentService.book` loads the Patient and Doctor (404 if missing) and saves an `Appointment` with status `BOOKED`. "Today" uses a between-query from start of day to end of day.
3. **Consultation:** `ConsultationService.save` creates or updates a `Consultation` (one per appointment). `complete` requires notes, sets `completed=true` and `completedAt`, and flips the appointment to `COMPLETED`, all in one `@Transactional` method. Completed consultations for a patient come from `findByAppointmentPatientIdAndCompletedTrue...`.

**UI flow:** Patients page -> register/search. Appointments page -> pick patient and doctor, see today's list, click *Start consultation*. Consultation page -> enter BP, temperature and notes, *Mark complete*, and the patient's completed history appears on the right.

## Design notes / next steps
- Doctors are seeded; there is no doctor CRUD (out of scope).
- Optional items (login, reports) are not included; Spring Security with a simple login or a `/api/reports/daily` count query would be the natural additions.
- CORS is enabled for `http://localhost:4200` in `WebConfig`.
