# Security review

The admin UI requires an authenticated user with app_metadata.role = admin. This is a UI guard, not a database security boundary. Configure and verify Supabase RLS before deploying.

## Proposed database policy (review existing policies first)

```sql
ALTER TABLE public.contatos ENABLE ROW LEVEL SECURITY;
CREATE POLICY contatos_admin_read ON public.contatos
FOR SELECT TO authenticated
USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
```

This example is not applied automatically. Existing permissive SELECT policies must be reviewed and removed where appropriate; policies may combine permissively. Assign admin roles only from trusted server-side administration. Test anonymous, ordinary authenticated and admin accounts independently. Review grants, other tables, storage and Edge Function authorization.

The public client anon key is not a service-role secret. Never put a service-role key in React environment variables. The tracked .env remains in history and must be reviewed separately.

Contact and career forms are currently prototypes; do not collect real personal data until server validation, authorization, retention and abuse controls are implemented. The Discord/Resend function requires a separate authorization review.
