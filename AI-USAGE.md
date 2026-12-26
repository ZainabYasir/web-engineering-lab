
# AI Usage Declaration
## Web Engineering Lab 08

### AI Tool Used

ChatGPT

### AI Assistance

AI assistance was used for:

- Understanding API design and HTTP methods.
- Generating the GET Route Handler.
- Implementing offset and cursor pagination.
- Generating the POST Route Handler.
- Implementing input validation.
- Implementing idempotency using a Map.
- Preparing API documentation and test cases.

### Work Reviewed

I reviewed:

- HTTP methods and status codes.
- Query parameter validation.
- JSON input validation.
- Pagination logic.
- Idempotency behavior.
- Error response structure.

### Rejected Suggestions

No AI-generated suggestions were intentionally rejected.

### Final Verification

I will run the application, test the API endpoints, inspect responses, and verify that the existing Lab 7 feedback page still works.

## Web Engineering Lab 09

### AI Tool Used

ChatGPT

### AI Assistance

AI assistance was used to review the Drizzle schema, database client, migrations, seed and demonstration scripts, transaction helper, N+1 query comparison, and database-backed Office Hours page against the lab instructions. It also helped prepare the database notes.

### Work Reviewed

I reviewed the table relationships and constraints, transaction behavior, feedback index, query loading strategy, and page output. Node.js initially failed in `os.userInfo()` with `uv_os_get_passwd returned ENOMEM`; I then ran the migration and demonstration scripts using a temporary process-local compatibility shim.

### Rejected Suggestions

No AI-generated suggestions were intentionally rejected.

### Final Verification

The migration and TypeScript demonstration scripts ran; their observed results are recorded in `web/DB-NOTES.md`.
