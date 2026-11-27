# TESTING.md
Testing strategy and expectations.

## Status
No automated tests are written yet. This file defines what to add. Minimum for the demo: manual checks below. Target for a complete submission: service-layer unit tests plus controller tests.

## Strategy (test pyramid)
| Level | Tool | Scope |
|---|---|---|
| Unit | JUnit 5, Mockito | Service logic with repositories mocked |
| Web layer | `@WebMvcTest`, MockMvc | Controllers, validation, status codes, JSON shape |
| Integration | `@DataJpaTest` (H2 or Testcontainers PostgreSQL) | Repository queries |
| Frontend unit | Karma/Jasmine (Angular default) | Components and `ApiService` with `HttpTestingController` |
| Manual / E2E | Browser | Full user flows |

Backend test dependency (already in `pom.xml`): `spring-boot-starter-test`. Run: `mvn test`.

## What to test (backend)
**PatientService**
- Register trims the name and ignores a client-supplied id.
- `list(null)` and `list("  ")` return all; `list("987")` uses the search method.

**AppointmentService**
- Book with unknown patient -> 404 "Patient not found".
- Book with unknown doctor -> 404 "Doctor not found".
- Booked appointment has status BOOKED.
- `today()` queries from start of today to end of today.

**ConsultationService**
- `save` creates a new consultation when none exists, updates when one does.
- `save` on a completed consultation -> 409.
- `complete` with blank notes -> 400 and nothing is saved.
- `complete` sets `completed`, `completedAt` and the appointment status COMPLETED.
- `completedForPatient` returns only completed items.

**Controllers (MockMvc)**
- `POST /api/patients` with phone `123` -> 400 with message "Phone must be 10 digits".
- `POST /api/patients` valid -> 201.
- `POST /api/appointments` missing doctorId -> 400.
- `GET /api/appointments/{id}/consultation` with none -> 200 empty/null.

**Repositories (`@DataJpaTest`)**
- Search matches name case-insensitively and phone by substring.
- Today's query excludes yesterday and tomorrow.

## Example unit test
```java
@ExtendWith(MockitoExtension.class)
class ConsultationServiceTest {
    @Mock ConsultationRepository consultations;
    @Mock AppointmentRepository appointments;
    @InjectMocks ConsultationService service;

    @Test
    void complete_withBlankNotes_throwsBadRequest() {
        ConsultationRequest req = new ConsultationRequest();
        req.setNotes("  ");
        var ex = assertThrows(ResponseStatusException.class, () -> service.complete(1L, req));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verifyNoInteractions(consultations);
    }
}
```

## Frontend tests
- `ApiService` sends `GET /api/patients?q=asha` when searching.
- Patients form: submit disabled until all fields valid; shows the server error message on 400.
- Consultation: "Mark complete" disabled while notes are empty.

## Manual test script (demo checklist)
1. Open `/api/doctors`: 3 doctors appear.
2. Register patient with phone `123` -> error "Phone must be 10 digits".
3. Register a valid patient -> appears in list; search by name part and by phone part.
4. Book an appointment for now -> appears in today's list as Booked.
5. Start consultation, save a draft, reload the page and reopen: values remain.
6. Try Mark complete with empty notes -> disabled / rejected.
7. Add notes, Mark complete -> appointment disappears from open list; history shows the visit.
8. Try to edit the completed consultation through the API -> 409.

## Quality bar
- New behaviour comes with tests; bug fixes come with a regression test.
- Tests are independent, use fake data, and do not hit the real Neon database.
- Aim for 70%+ coverage on the service layer.
- CI (when added): run `mvn test` and `npm run build` on every pull request.s