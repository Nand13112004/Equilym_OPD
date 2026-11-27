# DEVELOPMENT_WORKFLOW.md
Step-by-step development process.

## 1. One-time setup
1. Install JDK 17+, Maven 3.9+, Node.js 18.19+ (or 20), npm.
2. Create a free Neon project; note host, database, user, password.
3. Set environment variables (PowerShell):
   ```powershell
   $env:NEON_DB_URL="jdbc:postgresql://<host>/<db>?sslmode=require"
   $env:NEON_DB_USER="<user>"
   $env:NEON_DB_PASSWORD="<password>"
   ```
   URL has no `user:password@` and no `channel_binding`.
4. `cd frontend && npm install`.

## 2. Daily run
| Terminal | Commands |
|---|---|
| Backend | `cd backend` then `mvn spring-boot:run` (wait for `Started OpdApplication`) |
| Frontend | `cd frontend` then `npm start`, open http://localhost:4200 |

Quick health check: http://localhost:8080/api/doctors returns 3 doctors.

## 3. Building a feature
1. Add the task to TASKS.md and note acceptance criteria.
2. Update docs first when the change affects contracts: API.md, DATABASE.md.
3. Backend: entity/DTO -> repository -> service (rules + transaction) -> controller.
4. Write tests (TESTING.md) alongside the code.
5. Frontend: model -> `ApiService` method -> component -> route/nav link.
6. Manual check in the browser, including an error case and an empty state.
7. Run `mvn test` and `npm run build`.
8. Self-review with the checklist in CODING_STANDARDS.md.
9. Commit, push branch, open pull request.
10. Move the task to Done in TASKS.md; record any design choice in DECISIONS.md.

## 4. Branching and commits
`main` always runs. Work on `feature/<name>`; merge via pull request after review. Never commit secrets.

## 5. Troubleshooting
| Symptom | Cause / fix |
|---|---|
| `mvn` not recognized | Add Maven `bin` to PATH, set `JAVA_HOME` to the real JDK folder, open a new terminal |
| `JAVA_HOME not defined correctly` | Path contains a placeholder or typo |
| `JDBC URL invalid port number` | Credentials were put inside the URL; use separate variables |
| Connection timeout on first call | Neon wakes from idle; retry after a few seconds |
| CORS error in browser | Use `npm start` (proxy) and keep backend on :8080 |
| Port 8080 in use | Stop the other process or set `server.port` |

## 6. Definition of done
Works end to end in the UI, validated, documented, tested, no secrets, reviewed.