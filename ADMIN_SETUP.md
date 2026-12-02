# Vasukii admin: one-time setup (about 15 minutes)

The shop works without any of this (it uses the bundled catalogue). Do these steps to switch on the admin panel at **/admin**.

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Add project** (name it e.g. `vasukii`). Analytics is optional.
2. **Build → Firestore Database → Create database.** Choose **Production mode** and a region close to India (e.g. `asia-south1`).
3. **Build → Authentication → Get started → Sign-in method → Google → Enable.** Use your own admin Google account as the support email.
4. **Build → Storage → Get started** (for product photos). Storage may require the Blaze (pay-as-you-go) plan on newer projects. Light use costs almost nothing, but you can skip photos and keep using the existing image paths.
5. **Project settings (gear) → General → Your apps → Web (`</>`)** → register an app. Copy the config values shown.
6. **Authentication → Settings → Authorized domains:** add your Vercel domain (e.g. `vasukii-m6hf.vercel.app`) and your custom domain if you have one. `localhost` is there by default.

## 2. Publish the security rules (important)
1. Open `firestore.rules`, replace `REPLACE_WITH_ADMIN_EMAIL@gmail.com` with **your admin Gmail address**, then paste the file into **Firestore → Rules → Publish**.
2. Do the same with `storage.rules` in **Storage → Rules → Publish**.

These rules are what actually protect your data. Without them, nobody (including you) can write. With them, only your verified Google account can.

## 3. Add environment variables in Vercel
**Vercel → your project → Settings → Environment Variables** (Production, Preview and Development):

| Name | Value |
|---|---|
| `VITE_FIREBASE_API_KEY` | from the Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | e.g. `vasukii.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | e.g. `vasukii` |
| `VITE_FIREBASE_STORAGE_BUCKET` | e.g. `vasukii.firebasestorage.app` |
| `VITE_FIREBASE_APP_ID` | from the config |
| `VITE_ADMIN_EMAIL` | your admin Gmail (same one as in the rules) |

These Firebase values are public identifiers, not secrets. Redeploy after adding them.

## 4. First login and import
1. Open `https://<your-site>/admin` and sign in with Google.
2. Go to the **Import** tab and click **Import existing products**. This copies all current products, categories, tags and collections into the database. It never overwrites anything.
3. Open the **Shop** and check that it looks the same. It now reads from the database.

## Run locally
Copy `.env.example` to `.env`, fill the values, then `npm install` and `npm run dev`.
