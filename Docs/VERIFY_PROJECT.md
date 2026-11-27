# VERIFY_PROJECT.md
Instructions for an AI agent (GitHub Copilot Agent mode) to verify the OPD mini-module end to end.

## Your job
Understand the project, run it, test it, and report. Fix only problems that are clearly bugs, and only after telling me what you will change.

## Hard rules
- **Never ask for, print, store or write database credentials.** I set `NEON_DB_URL`, `NEON_DB_USER`, `NEON_DB_PASSWORD` myself in the terminal. Never put them in any file.
- Windows PowerShell is the shell. Use PowerShell syntax.
- Do not delete data, drop tables, or change `ddl-auto`.
- Do not change API contracts or add dependencies without asking.
- Test data is fake only.

## Step 0: Read the project
Read `CLAUDE.md`, then `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/DATABASE.md`, `docs/CODING_STANDARDS.md`. Then read the source in `backend/src/main/java/com/opd` and `frontend/src/app`. Summarize in 5 lines what the app does so I can confirm you understood.

## Step 1: Check prerequisites
Run and report versions:
```powershell
java -version      # need 17+
mvn -v             # need Maven 3.9+
node -v            # need 18.19+ (or 20)
npm -v
```
Check that the three env vars exist **without printing their values**:
```powershell
"NEON_DB_URL","NEON_DB_USER","NEON_DB_PASSWORD" | ForEach-Object { "$_ set: " + [bool](Get-Item "Env:$_" -ErrorAction SilentlyContinue) }
```
If any is `False`, stop and tell me to set them. Also check that `NEON_DB_URL` starts with `jdbc:postgresql://`, has no `@` and no `channel_binding` (print only `True/False`, not the value).

## Step 2: Static checks
1. Compile the backend: `cd backend; mvn -q -DskipTests compile`. Run tests if any exist: `mvn test`.
2. Install and build the frontend: `cd frontend; npm install; npm run build`.
3. Review code against `docs/CODING_STANDARDS.md` and `docs/SECURITY.md`. List findings by severity (bug, risk, style). Do not fix yet.
4. Check that `docs/API.md` matches the controllers and that `frontend/src/app/core/models.ts` matches the backend JSON. List any mismatch.

## Step 3: Run the backend
Start it in a **separate background terminal** (it keeps running): `cd backend; mvn spring-boot:run`.
Wait until the log shows `Started OpdApplication`. If it fails, quote the first `ERROR` line (remove any secrets) and explain the cause. Common cause: bad `NEON_DB_URL` format.

## Step 4: API smoke test
In another terminal from the project root:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/smoke-test.ps1
```
It checks doctors, validation, register, search, booking, today's list, consultation draft/complete rules, the 409 on edit, and patient history. Report every PASS/FAIL line. For each FAIL, find the root cause in the code.

## Step 5: Frontend check
Start it in a third background terminal: `cd frontend; npm start`. Confirm it compiles and serves http://localhost:4200. Confirm the proxy works by calling `Invoke-RestMethod http://localhost:4200/api/doctors`.
You cannot click the UI, so instead read each page component and confirm for the Patients, Appointments and Consultation screens: the form fields match the API, error and empty states exist, and buttons call the right `ApiService` method. Then give me this manual checklist to do in the browser (do not skip it):
1. Patients: register a patient; try phone `123` and see the error; search by name and phone.
2. Appointments: book for the current time; it appears in today's list.
3. Consultation: click *Start consultation*, save a draft, reload, values remain; *Mark complete* is disabled without notes; complete it; history shows the visit.

## Step 6: Report
Give a final report in this format:
```
SUMMARY: working / partly working / broken
PREREQUISITES: versions, env vars ok?
BUILD: backend ok?, frontend ok?
SMOKE TEST: X passed, Y failed (list failures)
CODE REVIEW: bugs / risks / style (short list)
DOC MISMATCHES: ...
RECOMMENDED FIXES: ordered by importance, each with the file and the change
```
Then ask me which fixes to apply. When applying a fix: change the minimum, update the matching doc, re-run Steps 2 and 4, and show the result.

## Step 7: Clean up
Stop the background servers you started. Do not leave processes running. Remind me that smoke-test data remains in the database and that I can delete it if wanted.