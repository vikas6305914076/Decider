# Auth Setup

Use this file to finish the Supabase side of auth.

## 1. Environment variables

Create a `.env` file in this project with:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
EXPO_PUBLIC_AUTH_REDIRECT_URL=thedecider://auth-callback
```

## 2. Supabase redirect URLs

In Supabase Dashboard:

- Go to `Authentication` -> `URL Configuration`
- Add this redirect URL:

```text
thedecider://auth-callback
```

If you test with Expo Go instead of a dev build, the redirect URL can change per session. A custom scheme is more reliable in a dev build or production build.

## 3. Google login

In Supabase Dashboard:

- Go to `Authentication` -> `Providers` -> `Google`
- Enable Google provider
- Add the Supabase callback URL shown there into your Google Cloud OAuth app
- Keep `thedecider://auth-callback` in Supabase redirect URLs

## 4. Deep linking

The app scheme is already set in `app.json`:

```json
"scheme": "thedecider"
```

## 5. Test checklist

- Sign up with email/password
- Confirm email from inbox
- Open the app again and sign in
- Test `Forgot password`
- Test `OTP / Magic link`
- Test `Continue with Google`
