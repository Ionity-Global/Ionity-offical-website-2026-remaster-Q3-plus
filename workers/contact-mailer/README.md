# Ionity Contact Mailer (Cloudflare Worker + Firebase Mailer)

Handles `POST /api/contact` from `contact.html` and notifies:
- `johanvanantwerp@gmail.com`
- `ai@ionity.today`
- `robin.d@ionity.today`

Writes to Firebase Firestore `mail` collection (for the official **Firebase Trigger Email from Firestore** extension) and optionally sends via **Resend**.

## Deploy

```powershell
cd workers/contact-mailer
npx wrangler login
npx wrangler secret put FIREBASE_PROJECT_ID
npx wrangler secret put FIREBASE_CLIENT_EMAIL
npx wrangler secret put FIREBASE_PRIVATE_KEY
# Optional direct email via Resend:
npx wrangler secret put RESEND_API_KEY
npx wrangler deploy
```
