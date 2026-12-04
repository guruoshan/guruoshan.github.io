# Paid&Due Supabase email templates

The email landing pages are click-gated. They preserve the original Supabase confirmation URL and navigate to it only after the user presses Continue. Supabase then performs its **GET /auth/v1/verify PKCE flow**, issues a one-time authorization code, and redirects to the Android App Link. The website must never exchange a recovery token or create a browser session.

In Supabase Dashboard → Authentication → Email Templates, update only the relevant templates after reviewing this pull request.

## Confirm signup

Subject: Verify your Paid&Due email address

    <h2>Welcome to Paid&amp;Due</h2>
    <p>Thanks for registering. Verify your email address to finish creating your Paid&amp;Due account.</p>
    <p><a href="https://guruoshan.github.io/paiddue/continue#confirmation_url={{ .ConfirmationURL | urlquery }}">Verify email address</a></p>
    <p>If you did not create this account, you can ignore this email.</p>

## Reset password

Subject: Reset your Paid&Due password

    <h2>Reset your Paid&amp;Due password</h2>
    <p>We received a request to reset the password for your account.</p>
    <p><a href="https://guruoshan.github.io/paiddue/continue#confirmation_url={{ .ConfirmationURL | urlquery }}">Continue to password reset</a></p>
    <p>If you did not request this, you can safely ignore this email.</p>

The ConfirmationURL is URL-encoded into the fragment. Fragments are not sent in the initial GitHub Pages HTTP request. The page validates that the URL targets this Supabase project's /auth/v1/verify endpoint, has an allowed email type, and redirects only to https://guruoshan.github.io/paiddue. It does not call Supabase or consume the one-time token while the page loads or is previewed.

## PKCE handoff

1. Android calls resetPasswordForEmail() while the Supabase client is configured with FlowType.PKCE. The Android SDK creates and stores the PKCE verifier.
2. Android records the pending recovery marker before requesting the reset email.
3. The email opens /paiddue/continue. Merely opening or previewing the page does not verify the link.
4. The user presses Continue. The page navigates to the original Supabase ConfirmationURL (GET /auth/v1/verify).
5. Supabase validates the PKCE-prefixed verification token and redirects to /paiddue?code=....
6. Android receives the App Link, recognises the pending recovery, and calls exchangeCodeForSession(code) using the verifier stored on that device.
7. Android validates the server-issued session with retrieveUserForCurrentSession() and requires amr.method=recovery before showing Choose New Password.

The website contains no POST /auth/v1/verify call, no token-hash exchange, no session import, and no password update. The authorization code is useful only with the PKCE verifier held by the Android installation that requested the email. If the app is not installed or the verifier is unavailable, the browser fallback instructs the user to open the requesting Android app; it does not bypass PKCE.

## Required Supabase configuration

- Keep the project's existing Site URL unless a separate approved change is required.
- Confirm that https://guruoshan.github.io/paiddue is in Authentication → URL Configuration → Redirect URLs.
- Keep the Android app's existing HTTPS App Link host/path and Digital Asset Links association.
- Do not add the /paiddue/continue page as the Auth redirect target. It is only the click-gated email landing page.
- Do not change SMTP credentials, OTP expiry, RLS, database schema, Edge Functions, or other Auth settings for this fix.

The Android client explicitly supplies https://guruoshan.github.io/paiddue as redirectUrl for password recovery and signup. The Dashboard allowlist must match that exact URL.

## Dashboard rollout checklist

- Review and save the Confirm signup and Reset password templates above.
- Do not change any production Auth settings other than the two reviewed email templates.
- Send a fresh signup confirmation and password reset email after saving the templates. Old emails still contain the old token-hash flow and must not be used for acceptance testing.

## Acceptance tests

- Loading or previewing /paiddue/continue does not call /auth/v1/verify.
- The Continue button navigates to the original Supabase ConfirmationURL using GET.
- Supabase redirects with ?code=...; it does not return access/refresh tokens to the website.
- The Android app exchanges the code and verifies amr.method=recovery before displaying the password form.
- Expired and reused links fail safely at Supabase and never create a website session.
- A second recovery request produces a new PKCE verifier and one-time link; only the latest valid flow on that Android installation should be tested.
