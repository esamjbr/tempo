# GymLink Database Review

## What the PDF Already Covered

The reference PDF already had the right high-level idea: one shared backend for gyms, staff, members, subscriptions, workouts, nutrition, check-ins, notifications, leaderboards, and coach notes.

## What Needed To Be Tightened

- The PDF was a reference, not an executable schema.
- Client app login needed to be explicit: gym invite code, member login code, and the member user's password hash.
- Admin web roles needed constraints for Owner, Admin, Coach, and Reception.
- Gym-specific exercise content needed clearer support for a reusable coach-created exercise library.
- The client app theme needed a direct read path from gym branding/settings.
- Progress needed a stronger app-friendly model, so progress photos were added beside body metrics, PRs, sessions, and nutrition logs.
- Dashboard/client screens needed fast read models, so two views were added:
  - `admin_client_overview`
  - `member_app_profile`

## Main Result

The editable schema is now in:

`database/gymlink_unified_schema.sql`

It is designed for this flow:

1. Owner signs up in the web dashboard.
2. Owner subscribes and gets a gym `invite_code`.
3. Owner adds staff and clients in the web dashboard.
4. Each client gets a `login_id` plus a password stored as `users.password_hash`.
5. Client opens the mobile app, enters the gym invite code, then enters their login code and password.
6. The app loads `member_app_profile` to get the client, gym theme, and enabled app features.
7. Coaches/owners create reusable exercises in the exercise library, then add those exercises to workout program days with program-specific sets and reps.
8. Coaches/owners use the admin web to manage workouts, nutrition, progress, check-ins, notes, broadcasts, and leaderboards.
