-- GymLink unified PostgreSQL schema
-- Source: gymlink_database_tables_reference.pdf, revised so one backend can serve:
-- 1. Admin web: owner, admin, coach, and reception workflows.
-- 2. Client app: gym invite code login, member code/password login, branded app theme,
--    workouts, nutrition, progress, check-ins, notifications, and leaderboards.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =========================
-- Auth and platform billing
-- =========================

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(256),
  phone varchar(32),
  password_hash text NOT NULL,
  full_name varchar(200) NOT NULL,
  avatar_url text,
  is_email_verified boolean NOT NULL DEFAULT false,
  is_phone_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

CREATE UNIQUE INDEX users_email_unique
  ON users (lower(email))
  WHERE email IS NOT NULL;

CREATE UNIQUE INDEX users_phone_unique
  ON users (phone)
  WHERE phone IS NOT NULL;

CREATE TRIGGER users_set_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE saas_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(100) NOT NULL,
  stripe_price_id varchar(100) NOT NULL UNIQUE,
  monthly_price_amount integer NOT NULL CHECK (monthly_price_amount >= 0),
  currency varchar(3) NOT NULL DEFAULT 'usd',
  max_members integer CHECK (max_members IS NULL OR max_members > 0),
  max_staff integer CHECK (max_staff IS NULL OR max_staff > 0),
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE stripe_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_event_id varchar(255) NOT NULL UNIQUE,
  event_type varchar(100) NOT NULL,
  payload jsonb NOT NULL,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================
-- Gym tenant and admin setup
-- =========================

CREATE TABLE gyms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  name varchar(200) NOT NULL,
  slug varchar(100) NOT NULL UNIQUE,
  business_phone varchar(32),
  business_email varchar(256),
  address text,
  city varchar(100),
  country varchar(100),
  website text,
  instagram varchar(100),
  invite_code varchar(20) NOT NULL UNIQUE,
  status varchar(30) NOT NULL DEFAULT 'PendingOnboarding'
    CHECK (status IN ('PendingOnboarding','Active','Suspended','Cancelled')),
  onboarding_completed boolean NOT NULL DEFAULT false,
  onboarding_step integer NOT NULL DEFAULT 1 CHECK (onboarding_step > 0),
  default_language varchar(10) NOT NULL DEFAULT 'en',
  timezone varchar(50) NOT NULL DEFAULT 'UTC',
  membership_reminder_days integer NOT NULL DEFAULT 7 CHECK (membership_reminder_days >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  launched_at timestamptz
);

CREATE INDEX gyms_owner_id_idx ON gyms(owner_id);
CREATE INDEX gyms_invite_code_idx ON gyms(invite_code);

CREATE TRIGGER gyms_set_updated_at
BEFORE UPDATE ON gyms
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE gym_branding (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL UNIQUE REFERENCES gyms(id) ON DELETE CASCADE,
  app_display_name varchar(100),
  logo_url text,
  primary_color varchar(9) NOT NULL DEFAULT '#ff7a1a',
  secondary_color varchar(9) NOT NULL DEFAULT '#1f2937',
  accent_color varchar(9) NOT NULL DEFAULT '#22c55e',
  welcome_message text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
  CHECK (secondary_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
  CHECK (accent_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$')
);

CREATE TRIGGER gym_branding_set_updated_at
BEFORE UPDATE ON gym_branding
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE gym_app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL UNIQUE REFERENCES gyms(id) ON DELETE CASCADE,
  qr_check_in_enabled boolean NOT NULL DEFAULT true,
  workout_tracking_enabled boolean NOT NULL DEFAULT true,
  nutrition_enabled boolean NOT NULL DEFAULT true,
  progress_enabled boolean NOT NULL DEFAULT true,
  leaderboard_enabled boolean NOT NULL DEFAULT true,
  notifications_enabled boolean NOT NULL DEFAULT true,
  coach_notes_enabled boolean NOT NULL DEFAULT true,
  member_can_edit_profile boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER gym_app_settings_set_updated_at
BEFORE UPDATE ON gym_app_settings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE gym_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  saas_plan_id uuid NOT NULL REFERENCES saas_plans(id) ON DELETE RESTRICT,
  stripe_customer_id varchar(100) NOT NULL,
  stripe_subscription_id varchar(100) NOT NULL UNIQUE,
  status varchar(30) NOT NULL CHECK (status IN ('active','past_due','canceled','trialing')),
  current_period_start timestamptz NOT NULL,
  current_period_end timestamptz NOT NULL,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  trial_end_at timestamptz,
  canceled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX gym_subscriptions_gym_id_idx ON gym_subscriptions(gym_id);
CREATE INDEX gym_subscriptions_status_idx ON gym_subscriptions(status);

CREATE TRIGGER gym_subscriptions_set_updated_at
BEFORE UPDATE ON gym_subscriptions
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE gym_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role varchar(30) NOT NULL CHECK (role IN ('Owner','Admin','Coach','Reception')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_id, user_id)
);

CREATE INDEX gym_staff_gym_role_idx ON gym_staff(gym_id, role);
CREATE INDEX gym_staff_user_id_idx ON gym_staff(user_id);

-- =========================
-- Member accounts and plans
-- =========================

CREATE TABLE membership_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  name varchar(100) NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  currency varchar(3) NOT NULL DEFAULT 'JOD',
  duration_days integer NOT NULL CHECK (duration_days > 0),
  duration_label varchar(30) NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_id, name)
);

CREATE INDEX membership_plans_gym_active_idx ON membership_plans(gym_id, is_active, sort_order);

CREATE TABLE gym_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_display_id varchar(20) NOT NULL,
  login_id varchar(10),
  status varchar(30) NOT NULL DEFAULT 'PendingSetup'
    CHECK (status IN ('Active','PendingSetup','Inactive','ExpiringSoon')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  assigned_coach_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_id, user_id),
  UNIQUE (gym_id, member_display_id)
);

CREATE UNIQUE INDEX gym_members_login_id_unique
  ON gym_members(gym_id, login_id)
  WHERE login_id IS NOT NULL;

CREATE INDEX gym_members_gym_status_idx ON gym_members(gym_id, status);
CREATE INDEX gym_members_assigned_coach_idx ON gym_members(assigned_coach_user_id);

CREATE TRIGGER gym_members_set_updated_at
BEFORE UPDATE ON gym_members
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE member_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  membership_plan_id uuid NOT NULL REFERENCES membership_plans(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status varchar(30) NOT NULL CHECK (status IN ('Active','Expired','Cancelled')),
  payment_method varchar(30) CHECK (payment_method IS NULL OR payment_method IN ('Manual','Online')),
  amount_paid numeric(10,2) CHECK (amount_paid IS NULL OR amount_paid >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

CREATE INDEX member_subscriptions_member_status_idx ON member_subscriptions(gym_member_id, status);
CREATE INDEX member_subscriptions_end_date_idx ON member_subscriptions(end_date);

CREATE TABLE member_body_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  weight numeric(5,1),
  body_fat_percent numeric(4,1),
  muscle_mass numeric(5,1),
  height numeric(5,1),
  waist numeric(5,1),
  chest numeric(5,1),
  arms numeric(5,1),
  inbody_report_url text,
  measured_at timestamptz NOT NULL DEFAULT now(),
  source varchar(30) NOT NULL CHECK (source IN ('Onboarding','InBody','Manual','App')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX member_body_metrics_member_date_idx ON member_body_metrics(gym_member_id, measured_at DESC);

CREATE TABLE member_progress_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  pose varchar(30) CHECK (pose IS NULL OR pose IN ('Front','Side','Back','Other')),
  captured_at timestamptz NOT NULL DEFAULT now(),
  source varchar(20) NOT NULL DEFAULT 'App' CHECK (source IN ('App','Admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX member_progress_photos_member_date_idx ON member_progress_photos(gym_member_id, captured_at DESC);

-- =========================
-- Exercises and workouts
-- =========================

CREATE TABLE exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid REFERENCES gyms(id) ON DELETE CASCADE,
  created_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  name varchar(200) NOT NULL,
  target_area varchar(50) NOT NULL
    CHECK (target_area IN ('Chest','Back','Shoulders','Arms','Core','Legs','Full Body','Cardio','Other')),
  description text,
  video_link_url text,
  video_file_url text,
  thumbnail_url text,
  level varchar(20) CHECK (level IS NULL OR level IN ('Beginner','Intermediate','Advanced')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX exercises_gym_idx ON exercises(gym_id);
CREATE INDEX exercises_search_idx ON exercises(gym_id, target_area, is_active);

CREATE TRIGGER exercises_set_updated_at
BEFORE UPDATE ON exercises
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE workout_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  name varchar(200) NOT NULL,
  goal varchar(50) NOT NULL,
  difficulty varchar(20) NOT NULL CHECK (difficulty IN ('Beginner','Intermediate','Advanced')),
  duration_weeks integer NOT NULL CHECK (duration_weeks > 0),
  sessions_per_week integer CHECK (sessions_per_week IS NULL OR sessions_per_week > 0),
  coach_notes text,
  status varchar(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Active','Draft','Archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX workout_programs_gym_status_idx ON workout_programs(gym_id, status);

CREATE TRIGGER workout_programs_set_updated_at
BEFORE UPDATE ON workout_programs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE workout_program_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_program_id uuid NOT NULL REFERENCES workout_programs(id) ON DELETE CASCADE,
  name varchar(100) NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (workout_program_id, sort_order)
);

CREATE TABLE workout_program_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_program_day_id uuid NOT NULL REFERENCES workout_program_days(id) ON DELETE CASCADE,
  exercise_id uuid NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
  sets integer NOT NULL CHECK (sets > 0),
  reps varchar(20) NOT NULL,
  suggested_weight numeric(6,1),
  duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds > 0),
  sort_order integer NOT NULL DEFAULT 0,
  notes text,
  UNIQUE (workout_program_day_id, sort_order)
);

CREATE TABLE member_workout_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  workout_program_id uuid NOT NULL REFERENCES workout_programs(id) ON DELETE RESTRICT,
  assigned_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date,
  status varchar(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Completed','Cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX member_workout_assignments_member_status_idx
  ON member_workout_assignments(gym_member_id, status);

CREATE TABLE workout_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  workout_program_day_id uuid REFERENCES workout_program_days(id) ON DELETE SET NULL,
  workout_name varchar(200) NOT NULL,
  started_at timestamptz NOT NULL,
  completed_at timestamptz,
  duration_minutes integer CHECK (duration_minutes IS NULL OR duration_minutes >= 0),
  total_volume numeric(10,1),
  completed_sets integer,
  completed_exercises integer,
  total_exercises integer,
  workout_type varchar(30),
  notes text,
  source varchar(20) NOT NULL DEFAULT 'Live' CHECK (source IN ('Live','Import','Admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (completed_at IS NULL OR completed_at >= started_at)
);

CREATE INDEX workout_sessions_member_started_idx ON workout_sessions(gym_member_id, started_at DESC);

CREATE TABLE workout_exercise_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_session_id uuid NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id uuid REFERENCES exercises(id) ON DELETE SET NULL,
  exercise_name varchar(200) NOT NULL,
  target_area varchar(50),
  sort_order integer NOT NULL DEFAULT 0,
  was_skipped boolean NOT NULL DEFAULT false
);

CREATE TABLE workout_set_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_exercise_log_id uuid NOT NULL REFERENCES workout_exercise_logs(id) ON DELETE CASCADE,
  set_number integer NOT NULL CHECK (set_number > 0),
  weight numeric(6,1),
  reps integer CHECK (reps IS NULL OR reps >= 0),
  duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  is_completed boolean NOT NULL DEFAULT false,
  is_bodyweight boolean NOT NULL DEFAULT false,
  UNIQUE (workout_exercise_log_id, set_number)
);

CREATE TABLE cardio_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_session_id uuid NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  cardio_type varchar(30) NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  distance_km numeric(5,1),
  calories_burned integer,
  intensity varchar(20) CHECK (intensity IS NULL OR intensity IN ('Easy','Moderate','Hard')),
  was_skipped boolean NOT NULL DEFAULT false
);

CREATE TABLE personal_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  exercise_id uuid NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
  exercise_name varchar(200) NOT NULL,
  best_weight numeric(6,1),
  best_reps integer,
  best_duration_seconds integer,
  achieved_at timestamptz NOT NULL,
  workout_session_id uuid REFERENCES workout_sessions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX personal_records_member_exercise_idx ON personal_records(gym_member_id, exercise_id);

-- =========================
-- Nutrition
-- =========================

CREATE TABLE nutrition_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  name varchar(200) NOT NULL,
  goal varchar(50) NOT NULL,
  target_calories integer NOT NULL CHECK (target_calories > 0),
  target_protein integer NOT NULL CHECK (target_protein >= 0),
  target_carbs integer NOT NULL CHECK (target_carbs >= 0),
  target_fats integer NOT NULL CHECK (target_fats >= 0),
  target_water_liters numeric(3,1),
  coach_notes text,
  status varchar(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Active','Draft','Archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX nutrition_plans_gym_status_idx ON nutrition_plans(gym_id, status);

CREATE TRIGGER nutrition_plans_set_updated_at
BEFORE UPDATE ON nutrition_plans
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE nutrition_plan_meal_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nutrition_plan_id uuid NOT NULL REFERENCES nutrition_plans(id) ON DELETE CASCADE,
  name varchar(50) NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (nutrition_plan_id, sort_order)
);

CREATE TABLE nutrition_meal_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_category_id uuid NOT NULL REFERENCES nutrition_plan_meal_categories(id) ON DELETE CASCADE,
  name varchar(200) NOT NULL,
  calories integer NOT NULL CHECK (calories >= 0),
  protein numeric(5,1) NOT NULL CHECK (protein >= 0),
  carbs numeric(5,1) NOT NULL CHECK (carbs >= 0),
  fats numeric(5,1) NOT NULL CHECK (fats >= 0),
  prep_time_minutes integer,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (meal_category_id, sort_order)
);

CREATE TABLE nutrition_meal_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_option_id uuid NOT NULL REFERENCES nutrition_meal_options(id) ON DELETE CASCADE,
  name varchar(200) NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE nutrition_meal_instructions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_option_id uuid NOT NULL REFERENCES nutrition_meal_options(id) ON DELETE CASCADE,
  step_number integer NOT NULL CHECK (step_number > 0),
  instruction text NOT NULL,
  UNIQUE (meal_option_id, step_number)
);

CREATE TABLE member_nutrition_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  nutrition_plan_id uuid NOT NULL REFERENCES nutrition_plans(id) ON DELETE RESTRICT,
  assigned_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date,
  status varchar(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Completed','Cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX member_nutrition_assignments_member_status_idx
  ON member_nutrition_assignments(gym_member_id, status);

CREATE TABLE member_daily_nutrition_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  water_intake_liters numeric(3,1) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_member_id, log_date)
);

CREATE TRIGGER member_daily_nutrition_logs_set_updated_at
BEFORE UPDATE ON member_daily_nutrition_logs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE member_meal_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_nutrition_log_id uuid NOT NULL REFERENCES member_daily_nutrition_logs(id) ON DELETE CASCADE,
  meal_category_id uuid NOT NULL REFERENCES nutrition_plan_meal_categories(id) ON DELETE RESTRICT,
  selected_meal_option_id uuid NOT NULL REFERENCES nutrition_meal_options(id) ON DELETE RESTRICT,
  is_eaten boolean NOT NULL DEFAULT false,
  eaten_at timestamptz,
  UNIQUE (daily_nutrition_log_id, meal_category_id)
);

-- =========================
-- Check-ins and QR tokens
-- =========================

CREATE TABLE qr_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  token varchar(255) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  is_used boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX qr_tokens_member_active_idx ON qr_tokens(gym_member_id, expires_at, is_used);

CREATE TABLE check_ins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  method varchar(20) NOT NULL CHECK (method IN ('QR','Manual','Admin')),
  qr_token_id uuid REFERENCES qr_tokens(id) ON DELETE SET NULL,
  notes text
);

CREATE INDEX check_ins_gym_date_idx ON check_ins(gym_id, checked_in_at DESC);
CREATE INDEX check_ins_member_date_idx ON check_ins(gym_member_id, checked_in_at DESC);

-- =========================
-- Notifications and broadcasts
-- =========================

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  recipient_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category varchar(30) NOT NULL CHECK (category IN ('Workouts','Nutrition','Subscription','Gym','Coach')),
  title varchar(200) NOT NULL,
  message text NOT NULL,
  action_type varchar(50),
  action_payload jsonb,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX notifications_recipient_read_idx ON notifications(recipient_user_id, is_read, created_at DESC);

CREATE TABLE notification_broadcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  sent_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  title varchar(200) NOT NULL,
  body text NOT NULL,
  recipient_count integer NOT NULL CHECK (recipient_count >= 0),
  sent_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX notification_broadcasts_gym_sent_idx ON notification_broadcasts(gym_id, sent_at DESC);

-- =========================
-- Leaderboards and coach notes
-- =========================

CREATE TABLE leaderboard_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  board_type varchar(30) NOT NULL CHECK (board_type IN ('Lifters','Attendance','WorkoutCompletion','NutritionCompliance')),
  exercise_name varchar(200),
  period varchar(20) NOT NULL CHECK (period IN ('Week','Month','AllTime')),
  rankings jsonb NOT NULL,
  computed_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX leaderboard_snapshots_unique
  ON leaderboard_snapshots(gym_id, board_type, period, (coalesce(exercise_name, '')), computed_at);

CREATE INDEX leaderboard_snapshots_gym_board_idx
  ON leaderboard_snapshots(gym_id, board_type, period, computed_at DESC);

CREATE TABLE coach_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_member_id uuid NOT NULL REFERENCES gym_members(id) ON DELETE CASCADE,
  author_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  note_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX coach_notes_member_created_idx ON coach_notes(gym_member_id, created_at DESC);

-- =========================
-- Shared backend read models
-- =========================

CREATE VIEW admin_client_overview AS
SELECT
  gm.id AS gym_member_id,
  gm.gym_id,
  gm.member_display_id,
  gm.login_id,
  gm.status,
  gm.joined_at,
  u.full_name,
  u.email,
  u.phone,
  coach.full_name AS assigned_coach_name,
  ms.status AS subscription_status,
  mp.name AS membership_plan_name,
  ms.end_date AS subscription_end_date,
  last_check.checked_in_at AS last_check_in_at
FROM gym_members gm
JOIN users u ON u.id = gm.user_id
LEFT JOIN users coach ON coach.id = gm.assigned_coach_user_id
LEFT JOIN LATERAL (
  SELECT member_subscriptions.*
  FROM member_subscriptions
  WHERE member_subscriptions.gym_member_id = gm.id
  ORDER BY
    CASE WHEN member_subscriptions.status = 'Active' THEN 0 ELSE 1 END,
    member_subscriptions.end_date DESC
  LIMIT 1
) ms ON true
LEFT JOIN membership_plans mp ON mp.id = ms.membership_plan_id
LEFT JOIN LATERAL (
  SELECT check_ins.checked_in_at
  FROM check_ins
  WHERE check_ins.gym_member_id = gm.id
  ORDER BY check_ins.checked_in_at DESC
  LIMIT 1
) last_check ON true;

CREATE VIEW member_app_profile AS
SELECT
  gm.id AS gym_member_id,
  gm.gym_id,
  g.name AS gym_name,
  g.invite_code,
  gb.app_display_name,
  gb.logo_url,
  gb.primary_color,
  gb.secondary_color,
  gb.accent_color,
  gas.qr_check_in_enabled,
  gas.workout_tracking_enabled,
  gas.nutrition_enabled,
  gas.progress_enabled,
  gas.leaderboard_enabled,
  gas.notifications_enabled,
  u.full_name,
  gm.member_display_id,
  gm.login_id,
  gm.status,
  gm.assigned_coach_user_id
FROM gym_members gm
JOIN gyms g ON g.id = gm.gym_id
JOIN users u ON u.id = gm.user_id
LEFT JOIN gym_branding gb ON gb.gym_id = g.id
LEFT JOIN gym_app_settings gas ON gas.gym_id = g.id;

-- Client app login contract:
-- 1. Find gym by gyms.invite_code.
-- 2. Find member by gym_members.gym_id + gym_members.login_id.
-- 3. Verify submitted password against users.password_hash for gym_members.user_id.
-- 4. Load member_app_profile to apply branding and feature visibility.
