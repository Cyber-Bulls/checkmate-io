-- Fix: Anyone can insert fake monitor check data
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "System can insert monitor checks" ON public.monitor_checks;

-- Create a restrictive policy: only service role can insert (for edge functions)
-- Regular authenticated users cannot insert monitor checks directly
CREATE POLICY "Service role can insert monitor checks"
ON public.monitor_checks
FOR INSERT
TO service_role
WITH CHECK (true);

-- Also add policy for users to insert checks only for their own monitors
-- This allows client-side checking if needed, but restricted to owned monitors
CREATE POLICY "Users can insert checks for own monitors"
ON public.monitor_checks
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.monitors
    WHERE monitors.id = monitor_checks.monitor_id
    AND monitors.user_id = auth.uid()
  )
);