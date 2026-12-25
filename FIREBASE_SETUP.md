# ReUseIt — Firebase Setup Guide (Beginner-Friendly)

Follow these steps to connect your ReUseIt frontend to **Firebase Authentication**, **Cloud Firestore**, and **Firebase Storage**.

## 1. Create a Free Firebase Project
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com) and sign in with Google.
2. Click **Create a project** (or **Add project**), name it `reuseit-campus`, and finish creation.

## 2. Register a Web App & Get Your Config Keys
1. In your Firebase Project Overview, click the **Web icon (`</>`)** to add a web app named `ReUseIt`.
2. Copy the `firebaseConfig` object values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
3. Create a `.env` file in the root of this repository (copy `.env.example`) and paste those values:
   ```env
   VITE_FIREBASE_API_KEY="AIzaSyD2kgJ_mX69zIAzZgWE7wyk6MyoKkhruc4"
   VITE_FIREBASE_AUTH_DOMAIN="re-useit.firebaseapp.com"
   VITE_FIREBASE_PROJECT_ID="re-useit"
   VITE_FIREBASE_STORAGE_BUCKET="re-useit.firebasestorage.app"
   VITE_FIREBASE_MESSAGING_SENDER_ID="3056808641"
   VITE_FIREBASE_APP_ID="1:3056808641:web:fa89815d4fb567f1819a40"
   VITE_CLOUDINARY_CLOUD_NAME=jjhme50b
   VITE_CLOUDINARY_UPLOAD_PRESET=reuseit_upload
   ```
4. Restart the dev server (`npm run dev`).

## 3. Enable Firebase Authentication
1. In the Firebase Console sidebar, go to **Build → Authentication → Get started**.
2. Open the **Sign-in method** tab, click **Email/Password**, toggle **Enable**, and click **Save**.
3. Under **Settings → Authorized domains**, ensure `localhost` is listed (and later add your Vercel domain).

## 4. Create Cloud Firestore & Apply Security Rules
1. Go to **Build → Firestore Database → Create database**.
2. Choose **Start in production mode** and select a location near your campus.
3. Open the **Rules** tab in Firestore, paste the entire contents of [`firestore.rules`](firestore.rules), and click **Publish**.

## 5. Enable Firebase Storage & Apply Rules
1. Go to **Build → Storage → Get started** (accept default bucket setup).
2. Open the **Rules** tab in Storage, paste the entire contents of [`storage.rules`](storage.rules), and click **Publish**.

> **Note on CORS for local image uploads (if needed):** Standard `uploadBytes` from `firebase/storage` works directly from `localhost` in Firebase web apps once Storage is enabled and `storage.rules` are published.
