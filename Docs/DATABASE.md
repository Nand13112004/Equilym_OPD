# DATABASE.md
Database schema and relationships.

Database: Neon PostgreSQL. Tables are created by Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

## ER diagram
```
patients 1 ----< appointments >---- 1 doctors
                     | 1
                     |
                     | 0..1
                 consultations
```

## Tables

### patients
| Column | Type | Rules |
|---|---|---|
| id | bigserial PK | generated |
| name | varchar | required |
| gender | varchar | required (Male / Female / Other) |
| age | integer | required, 0-130 |
| phone | varchar(15) | required, exactly 10 digits |

### doctors
| Column | Type | Rules |
|---|---|---|
| id | bigserial PK | generated |
| name | varchar | |
| specialization | varchar | |

Seeded on first start: Dr. Anita Sharma (General Physician), Dr. Rahul Mehta (Pediatrics), Dr. Priya Nair (Orthopedics).

### appointments
| Column | Type | Rules |
|---|---|---|
| id | bigserial PK | generated |
| patient_id | bigint FK -> patients.id | required |
| doctor_id | bigint FK -> doctors.id | required |
| appointment_time | timestamp | required |
| status | varchar | `BOOKED` or `COMPLETED` (enum as string) |

### consultations
| Column | Type | Rules |
|---|---|---|
| id | bigserial PK | generated |
| appointment_id | bigint FK -> appointments.id | required, **unique** (one consultation per appointment) |
| blood_pressure | varchar | e.g. `120/80` |
| temperature_c | double precision | degrees Celsius |
| notes | varchar(2000) | required to complete |
| completed | boolean | default false |
| completed_at | timestamp | set on completion |

## Relationships
- Patient to Appointment: one-to-many (appointment holds `patient_id`).
- Doctor to Appointment: one-to-many.
- Appointment to Consultation: one-to-one.
- A patient's history is reached through appointments: patient -> appointments -> consultation.

## Business rules in data
- Completing a consultation sets `consultations.completed = true`, `completed_at = now`, and `appointments.status = COMPLETED` in one transaction.
- A completed consultation cannot be edited (409).

## Key queries
| Purpose | Repository method |
|---|---|
| Search patients | `findByNameContainingIgnoreCaseOrPhoneContaining` |
| Today's appointments | `findByAppointmentTimeBetweenOrderByAppointmentTimeAsc` |
| Consultation by appointment | `findByAppointmentId` |
| Patient history | `findByAppointmentPatientIdAndCompletedTrueOrderByCompletedAtDesc` |

## Production recommendations
- Replace `ddl-auto=update` with Flyway or Liquibase migrations.
- Add indexes on `patients(phone)`, `appointments(appointment_time)`, `appointments(patient_id)`.
- Add a unique constraint on `(doctor_id, appointment_time)` to prevent double booking.
- Consider unique phone numbers per patient or a duplicate warning.