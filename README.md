# HdPag MVP

This scaffold provides a minimal prototype for the HdPag MVP:

- `backend`: Node/Express service that issues S3 presigned upload/download URLs.
- `web`: React + Vite app that encrypts files client-side, uploads ciphertext, and provides a viewer link.
- `mobile`: Minimal Expo app that opens the web uploader on mobile (Android-ready).

Prerequisites:
- Node 16+
- An AWS S3 bucket (set env vars below)

Backend env vars (create a `.env` in `mvp/backend`):

```
AWS_REGION=your-region
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET=your-bucket-name
PORT=4000
```

Run backend:

```bash
cd mvp/backend
npm install
node index.js
```

Run web app:

```bash
cd mvp/web
npm install
npm run dev
```

Mobile (Expo):

```bash
cd mvp/mobile
npm install
npm start
```

Security note: this MVP encodes the encryption key in the viewer URL for simplicity. For production, use secure key exchange or KMS and avoid embedding keys in links.
