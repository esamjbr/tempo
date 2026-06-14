# Tempo Project Instructions

## Project overview

Tempo is a gym management platform built by Optech. The product is designed for gym owners, coaches, reception staff, and clients.

The platform includes:

* Gym owner/admin management
* Coach workflows
* Reception workflows
* Client/member workflows
* Workout planning and workout sessions
* Nutrition-related flows
* Subscription and billing logic
* Paddle payment integration
* Role-based permissions
* Multi-gym data isolation
* Admin panel
* Flutter mobile client app
* ASP.NET Core backend API
* PostgreSQL database

This repository should be treated as a production-oriented SaaS codebase. Security, authorization, tenant isolation, database safety, and clean merge coordination are high priorities.

---

## Business context

Tempo is the first software product under Optech.

The product should help gyms manage their internal operations and client experience. Gym owners may promote their own gym while using Tempo as the underlying platform.

The system must support multiple gyms. Data from one gym must never be visible or modifiable by users from another gym.

---

## Main user roles

The main roles are:

* Super Admin / Optech Admin
* Gym Owner
* Gym Admin
* Coach
* Reception
* Client / Member

Role behavior must be enforced on the backend. Frontend navigation hiding is not enough security.

For example:

* If reception users are not allowed to create workouts, the backend endpoint must reject that action.
* If a coach can only manage assigned clients, backend logic must enforce that assignment.
* If a user belongs to Gym A, they must not access Gym B records even if they guess IDs.

---

## Expected tech stack

### Backend

* ASP.NET Core
* C#
* Entity Framework Core
* PostgreSQL
* JWT / refresh-token based authentication
* Role-based authorization
* Rate limiting
* Centralized exception handling middleware

### Frontend

* Flutter mobile app
* Admin panel, likely web-based
* Role-aware navigation
* API-driven user flows

### Database

* PostgreSQL
* EF Core migrations
* Foreign keys, constraints, and indexes should be treated as part of the application integrity model

### Payments

* Paddle is the preferred payment provider
* Do not assume Stripe unless existing legacy code still references it
* Webhook/payment state must be verified server-side
* Frontend subscription state must never be trusted as the source of truth

---

## Development philosophy

Follow these principles:

1. Read before editing.
2. Plan before changing.
3. Make small, focused diffs.
4. Preserve existing architecture unless there is a strong reason to change it.
5. Never weaken authorization or validation for convenience.
6. Never assume frontend checks are enough.
7. Never make destructive database changes without explicit approval.
8. Prefer clear, maintainable code over clever abstractions.
9. If something is uncertain, state the assumption before editing.
10. Always mention what was tested and what was not tested.

---

## Before editing code

Before making code changes, do the following:

1. Restate the task.
2. Inspect the relevant files.
3. Explain the current flow.
4. Identify the files likely to change.
5. Identify security, database, and API risks.
6. Propose a safe implementation plan.
7. Wait for approval if the change is broad, risky, or affects auth, billing, migrations, or shared contracts.

For small obvious fixes, still inspect related files before editing.

---

## After editing code

After code changes, always provide:

1. Summary of what changed.
2. Files changed.
3. Why the change was needed.
4. Security impact.
5. Database impact.
6. API contract impact.
7. Tests/build commands run.
8. Anything not tested.
9. Remaining risks or follow-up items.

---

## Architecture rules

* Follow existing folder structure and naming conventions.
* Do not introduce new architectural layers unless necessary.
* Do not change public DTOs or API contracts unless explicitly requested.
* Do not rename shared models casually.
* Do not change partner-owned areas without clearly explaining why.
* Keep controllers/endpoints thin when possible.
* Keep business logic in services or appropriate domain/application layers.
* Keep database queries explicit and scoped.
* Avoid duplicated authorization logic when a reusable policy/service is more appropriate.
* Avoid mixing frontend-only permission logic with backend authority.

---

## Backend rules

When working on backend code, inspect the complete flow:

* Endpoint/controller
* Request DTO
* Validator
* Authorization attribute/policy
* Service method
* Repository/query method
* Entity/model
* EF Core configuration
* Migration if applicable
* Tests if available

Check for:

* Missing authentication
* Missing authorization
* Missing role check
* Missing gym/tenant isolation
* Missing ownership check
* Insecure ID-based access
* Input validation gaps
* Over-posting or mass assignment
* Unsafe logs
* Unhandled exceptions
* Missing rate limits for sensitive endpoints
* Missing indexes for common queries

---

## Authorization and permission rules

Backend authorization is mandatory.

Do not rely on:

* Hidden frontend navigation
* Disabled frontend buttons
* Client-side role checks
* Client-provided user IDs
* Client-provided gym IDs
* Client-provided subscription status

Always verify:

* The authenticated user identity
* The user role
* The user’s gym/tenant
* Whether the user owns or is assigned to the target resource
* Whether the operation is allowed for that role

For every sensitive endpoint, ask:

1. Who can call this?
2. Which gym does the target data belong to?
3. Can the caller access that gym?
4. Can the caller access this specific record?
5. Can the frontend lie about this value?
6. What happens if another user guesses the ID?

---

## Multi-tenant data isolation rules

Tempo is a multi-gym system.

Every query that accesses gym-owned data must be scoped by gym/tenant where applicable.

Examples of risky patterns:

```csharp
await _db.Workouts.FindAsync(id);
```

Prefer scoped access:

```csharp
await _db.Workouts
    .FirstOrDefaultAsync(w => w.Id == id && w.GymId == currentGymId);
```

If a record is not owned by the caller’s gym, the system should generally return forbidden or not found depending on existing project conventions.

Never allow cross-gym data access by raw ID lookup.

---

## Security checklist

For security reviews, always check:

* Broken access control
* IDOR
* Missing tenant isolation
* Missing ownership checks
* Weak validation
* Secret leakage
* Sensitive data in logs
* SQL injection
* Command injection
* Mass assignment
* Unsafe file upload
* Insecure CORS
* Weak token handling
* Weak refresh-token handling
* Missing rate limits
* Webhook trust issues
* Payment status tampering
* Excessive error details
* Insecure default values

Classify findings as:

* Critical
* High
* Medium
* Low

For each finding include:

* Location
* Why it matters
* Exploit scenario
* Recommended fix
* Test to prove the fix

---

## Authentication rules

When working with authentication:

* Never log access tokens.
* Never log refresh tokens.
* Never store plaintext passwords.
* Never expose password hashes.
* Validate token lifetime behavior.
* Validate refresh-token rotation if implemented.
* Ensure logout/revocation behavior is clear.
* Ensure expired/invalid tokens are rejected.
* Ensure auth failure responses do not leak sensitive detail.

---

## Rate limiting rules

Rate limiting should exist for sensitive endpoints, especially:

* Login
* Register
* Refresh token
* Forgot password
* Reset password
* Payment/webhook-related endpoints where applicable
* Sensitive admin actions

A global limiter may exist as a safety net, but sensitive operations should have stricter policies where needed.

When changing rate limits, explain:

* Which endpoints are affected
* Whether the limit is per IP, per user, per gym, or another partition
* Whether the value is user-friendly
* Whether it protects against abuse
* Whether it could block legitimate gym usage

---

## Database rules

When working with entities, EF Core configuration, or migrations:

* Do not create destructive migrations without explicit approval.
* Do not drop columns/tables unless explicitly requested.
* Check nullability against existing data.
* Check foreign key behavior.
* Add indexes for frequent lookup fields.
* Prefer constraints for critical invariants.
* Preserve existing data where possible.
* Mention required backfills.
* Mention rollback risk.
* Do not casually modify partner-owned tables.

For every migration, review:

* What schema changes are introduced?
* Can existing production data satisfy the new constraints?
* Are any columns becoming non-nullable?
* Are default values safe?
* Are indexes needed?
* Are foreign keys correct?
* Is the migration reversible?
* Could this break another team member’s code?

---

## Known database integrity concerns

Workout/import-related data may include consistency rules between status and import flags.

If working near workout sessions or imported sessions, check consistency between fields such as:

* `status`
* `is_imported`
* import-related metadata

Do not violate existing database constraints.

If a constraint exists, application code must respect it before saving changes.

---

## Payment and subscription rules

Tempo should use Paddle as the preferred payment provider.

When working on billing/subscription logic:

* Do not assume Stripe unless maintaining legacy compatibility.
* Do not trust frontend payment status.
* Verify Paddle webhook signatures server-side.
* Store provider IDs carefully.
* Avoid hard-coding provider names in generic billing tables unless intentional.
* Make subscription status transitions explicit.
* Handle webhook retries/idempotency.
* Avoid duplicate subscription records.
* Log payment events without exposing secrets.
* Make test mode vs live mode clear.

Payment-related changes must include:

* Database impact
* Webhook impact
* Security impact
* Failure/retry behavior
* Manual testing steps

---

## Flutter/mobile rules

When working on the Flutter app:

* Match existing folder structure and state-management approach.
* Keep API models consistent with backend DTOs.
* Handle loading states.
* Handle empty states.
* Handle API errors gracefully.
* Do not hard-code production URLs.
* Do not store secrets in the app.
* Do not treat frontend role checks as security.
* Keep role-based UI behavior consistent with backend permissions.

For UI changes, explain:

* Screen changed
* User role affected
* API endpoint used
* Empty/loading/error behavior
* Navigation impact

---

## Admin panel rules

The admin panel should support role-aware flows.

When designing or modifying admin panel features:

* Buttons should reflect backend permissions.
* Hidden UI is only a UX choice, not security.
* All critical actions must be backed by protected endpoints.
* Each flow should handle success, validation error, forbidden, unauthorized, and server error states.
* Avoid designing only one static screen if the task requires full clickable flow design.

Important admin panel flows may include:

* Gym management
* User/staff management
* Coach management
* Client/member management
* Workout management
* Nutrition management
* Subscription/billing management
* Reports/dashboard views

---

## API contract rules

Before changing an endpoint contract:

1. Check existing frontend usage.
2. Check admin panel usage.
3. Check mobile app usage.
4. Check tests.
5. Check DTO naming and serialization.
6. Explain backward compatibility impact.

Avoid changing response shapes casually.

If a breaking change is necessary, document:

* Old shape
* New shape
* Why it changed
* Frontend changes required
* Migration or rollout concerns

---

## Merge coordination rules

This project may be worked on by multiple people.

When preparing merge work:

* Identify which files belong to which feature/person if known.
* Avoid overwriting partner work.
* Review current git diff before editing.
* Check for DTO conflicts.
* Check for migration conflicts.
* Check for route conflicts.
* Check for service method naming conflicts.
* Check for frontend/backend contract mismatches.
* Create a merge checklist when requested.

For merge instructions, include:

* Branches involved
* Areas owned by each person
* Files likely to conflict
* Migration order
* API contracts to verify
* Manual test flows
* Build/test commands
* Risks before merging

---

## Testing rules

Prefer tests for:

* Happy path
* Invalid input
* Unauthorized request
* Forbidden request
* Cross-gym access attempt
* Nonexistent record
* Wrong role
* Ownership mismatch
* Duplicate operation
* Payment webhook replay/idempotency
* Database constraint violation
* Regression cases

Do not invent a new testing framework if the repo already has one.

Follow existing test naming, structure, and style.

If tests do not exist, suggest the most valuable test cases and explain manual verification steps.

---

## Common backend commands

Use the actual project commands if different.

```bash
dotnet build
```

```bash
dotnet test
```

```bash
dotnet ef migrations add <MigrationName>
```

```bash
dotnet ef database update
```

If the solution/project path is required, inspect the repo and use the correct path.

---

## Common Flutter commands

Use the actual project commands if different.

```bash
flutter pub get
```

```bash
flutter analyze
```

```bash
flutter test
```

```bash
flutter run
```

---

## Common Git commands

Safe read-only commands:

```bash
git status
```

```bash
git diff
```

```bash
git log --oneline --decorate -20
```

```bash
git branch
```

Do not run these unless explicitly requested:

```bash
git add
```

```bash
git commit
```

```bash
git push
```

```bash
git reset
```

```bash
git rebase
```

---

## Pull request format

When generating a PR description, use this format:

```md
## Summary

- 

## Why this change was needed

- 

## What changed

- 

## Security impact

- 

## Database impact

- 

## API impact

- 

## Frontend impact

- 

## Testing done

- 

## Risks / follow-up

- 
```

Do not claim tests were run unless they were actually run.

If tests were not run, write:

```md
## Testing done

- Not run. Reason: <reason>
```

---

## Code review format

When reviewing code, use:

```md
## Verdict

Approve / Request changes / Needs discussion

## Must fix

- 

## Should fix

- 

## Nice to have

- 

## Security concerns

- 

## Database concerns

- 

## Testing gaps

- 

## Questions

- 
```

---

## Debugging protocol

When debugging an error:

1. Read the exact error.
2. Identify the failing layer.
3. Locate the stack trace file/line.
4. Inspect the related code.
5. Rank likely causes.
6. Make one change at a time.
7. Re-run the smallest relevant command.
8. Explain the root cause.
9. Explain the final fix.

Do not shotgun unrelated changes.

---

## Refactoring protocol

Before refactoring:

1. Identify current behavior.
2. Identify tests or missing tests.
3. Define the target design.
4. Split the refactor into safe steps.
5. Avoid changing public behavior.
6. Preserve API contracts unless explicitly requested.
7. Provide rollback strategy.
8. Do not edit until the plan is approved if the refactor is large.

---

## Documentation rules

When creating documentation:

* Keep it practical.
* Use clear sections.
* Include exact files, commands, and flows when known.
* Mention assumptions.
* Mention unresolved dependencies.
* Avoid pretending something is complete if it is pending partner work.
* Distinguish between backend, frontend, database, and business logic.

---

## Preferred response style

Use clear engineering language.

Be direct and honest.

Do not over-promise.

When there are risks, say them clearly.

When something is unknown, say what must be inspected.

When a task is large, provide a safe phased plan.

---

## Default task behavior

For most tasks, follow this pattern:

```text
Inspect first.
Do not edit yet.
Explain the current flow.
List files involved.
Identify security/database/API risks.
Propose a safe plan.
Then wait for approval before risky changes.
```

For small safe changes, make the change only after inspecting the relevant files.

---

## Things to avoid

Avoid:

* Large unreviewed rewrites
* Silent API contract changes
* Destructive migrations
* Weakening authorization
* Trusting frontend state
* Ignoring tenant isolation
* Adding packages without explaining why
* Committing without explicit request
* Pushing without explicit request
* Hiding test failures
* Saying something is secure without reviewing the relevant code

---

## Final reminder

Tempo is a SaaS-style gym management system. Treat authorization, tenant isolation, database consistency, and payment integrity as core product requirements, not optional improvements.
