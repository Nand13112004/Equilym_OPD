# API.md
API contracts and endpoints. Base URL: `http://localhost:8080` (the UI calls `/api/...` through the dev proxy).
Format: JSON. Dates: ISO-8601 `yyyy-MM-ddTHH:mm:ss`.

## Error format
```json
{ "message": "Phone must be 10 digits" }
```
| Status | Meaning |
|---|---|
| 400 | Validation failed or notes missing on completion |
| 404 | Patient, doctor or appointment not found |
| 409 | Consultation already completed |

## Patients
### POST /api/patients
Request:
```json
{ "name": "Asha Patel", "gender": "Female", "age": 34, "phone": "9876543210" }
```
Response `201`: the patient with `id`.

### GET /api/patients?q=term
Lists all patients; with `q`, filters by name (contains, case-insensitive) or phone (contains).
Response `200`: array of patients.

### GET /api/patients/{id}/consultations
Completed consultations for the patient, newest first. Response `200`: array of consultations.

## Doctors
### GET /api/doctors
Response `200`:
```json
[ { "id": 1, "name": "Dr. Anita Sharma", "specialization": "General Physician" } ]
```

## Appointments
### POST /api/appointments
Request:
```json
{ "patientId": 1, "doctorId": 2, "appointmentTime": "2026-11-27T10:30:00" }
```
Response `201`: appointment with nested `patient`, `doctor`, `status: "BOOKED"`. Errors: 400, 404.

### GET /api/appointments/today
Appointments whose time falls today (server date), ordered by time. Response `200`: array.

### GET /api/appointments
All appointments, ordered by appointment time. Response `200`: array.

## Consultations (nested under an appointment)
### GET /api/appointments/{id}/consultation
Returns the consultation or `null` (empty body) if none exists yet.

### PUT /api/appointments/{id}/consultation
Creates or updates a draft.
```json
{ "bloodPressure": "120/80", "temperatureC": 37.1, "notes": "Mild fever, advised rest" }
```
Response `200`: consultation. Errors: 404 (appointment), 409 (already completed).

### POST /api/appointments/{id}/consultation/complete
Same body as PUT; `notes` required. Saves, marks consultation `completed=true` with `completedAt`, and sets the appointment to `COMPLETED`. Response `200`: consultation. Errors: 400, 404, 409.

## Object shapes
```json
Patient       { "id":1, "name":"", "gender":"", "age":0, "phone":"" }
Appointment   { "id":1, "patient":{...}, "doctor":{...}, "appointmentTime":"...", "status":"BOOKED|COMPLETED" }
Consultation  { "id":1, "appointment":{...}, "bloodPressure":"", "temperatureC":0.0,
                "notes":"", "completed":false, "completedAt":null }
```

## Versioning and change rules
No versioning yet. Changing a field name or status code is a breaking change: update this file, the Angular `models.ts`/`ApiService`, and tests in the same change.

## Example (curl)
```
curl -X POST http://localhost:8080/api/patients -H "Content-Type: application/json" \
  -d '{"name":"Asha Patel","gender":"Female","age":34,"phone":"9876543210"}'
```