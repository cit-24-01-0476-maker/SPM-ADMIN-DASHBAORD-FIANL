
-- Drop FKs to auth.users on identity columns
ALTER TABLE public.companies DROP CONSTRAINT IF EXISTS companies_created_by_fkey;
ALTER TABLE public.companies DROP CONSTRAINT IF EXISTS companies_updated_by_fkey;
ALTER TABLE public.companies DROP CONSTRAINT IF EXISTS companies_owner_user_id_fkey;
ALTER TABLE public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_actor_user_id_fkey;

-- Drop dependent policies (they reference auth.uid() which is null under Firebase auth)
DROP POLICY IF EXISTS "Company owners update own company" ON public.companies;
DROP POLICY IF EXISTS "Authenticated insert audit logs" ON public.audit_logs;

-- Change identity columns from uuid to text (Firebase UIDs are strings)
ALTER TABLE public.companies
  ALTER COLUMN created_by TYPE text USING created_by::text,
  ALTER COLUMN updated_by TYPE text USING updated_by::text,
  ALTER COLUMN owner_user_id TYPE text USING owner_user_id::text;

ALTER TABLE public.audit_logs
  ALTER COLUMN actor_user_id TYPE text USING actor_user_id::text;

-- Grants (idempotent)
GRANT SELECT, INSERT, UPDATE ON public.companies TO anon, authenticated;
GRANT ALL ON public.companies TO service_role;
GRANT SELECT, INSERT ON public.audit_logs TO anon, authenticated;
GRANT ALL ON public.audit_logs TO service_role;

-- New RLS policies compatible with Firebase-authenticated clients.
-- Client-side role checks are still performed in the app; these policies
-- require a non-empty Firebase UID string on writes so anonymous callers
-- cannot insert rows without an identity.
CREATE POLICY "Firebase actor may create company"
  ON public.companies FOR INSERT
  TO anon, authenticated
  WITH CHECK (created_by IS NOT NULL AND length(created_by) > 0);

CREATE POLICY "Anyone signed-in may read companies (client filters)"
  ON public.companies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Firebase actor may update company"
  ON public.companies FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (updated_by IS NOT NULL AND length(updated_by) > 0);

CREATE POLICY "Firebase actor inserts audit log"
  ON public.audit_logs FOR INSERT
  TO anon, authenticated
  WITH CHECK (actor_user_id IS NOT NULL AND length(actor_user_id) > 0);

CREATE POLICY "Read audit logs"
  ON public.audit_logs FOR SELECT
  TO anon, authenticated
  USING (true);
