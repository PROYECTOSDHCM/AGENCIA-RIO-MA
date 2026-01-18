# Create User Edge Function

This function allows administrators to create new users (members) without logging out.

## Deployment

To deploy this function, you need the Supabase CLI installed and logged in.

Run the following command:

```bash
supabase functions deploy create-user
```

## Environment Variables

This function doesn't require extra environment variables beyond the default `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` which are automatically injected.
