# Paid&Due website and Android App Links

This GitHub Pages site hosts the Android Digital Asset Links declaration and the click-gated Supabase email callback pages for Paid&Due.

- Android App Link callback: /paiddue
- Email verification/recovery landing page: /paiddue/continue
- Browser fallback when the Android app is not installed: /paiddue/
- Android association: /.well-known/assetlinks.json

Email confirmation and password recovery use Supabase's PKCE authorization-code flow. The website only forwards the original Supabase confirmation URL after an explicit user click; it never exchanges tokens or creates a session. See [AUTH_EMAIL_TEMPLATES.md](AUTH_EMAIL_TEMPLATES.md) for the required Dashboard templates and redirect configuration.


## Account deletion

- Public account deletion request page: https://guruoshan.github.io/paiddue/delete-account/
- Privacy and data retention information: https://guruoshan.github.io/paiddue/privacy-policy/
