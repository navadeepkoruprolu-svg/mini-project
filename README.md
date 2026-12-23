# ReUseIt — Campus Item Exchange

**Give your unused items a second life.**

ReUseIt is a full-stack campus marketplace where students can sell, exchange, or lend textbooks, calculators, lab equipment, stationery, laptops, and headphones within their university community.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router
- **3D & Shaders:** Three.js, React Three Fiber, Drei, custom WebGL `RippleBackground`
- **Scroll & Motion:** Lenis smooth scrolling + rAF scroll choreography + `prefers-reduced-motion` support
- **Backend:** Firebase (Authentication, Cloud Firestore with Security Rules, Firebase Storage)

## Quick Start
```bash
npm install
cp .env.example .env
# Add your VITE_FIREBASE_* keys to .env (see FIREBASE_SETUP.md)
npm run dev
```

## Firebase Rules & Setup
See [`FIREBASE_SETUP.md`](FIREBASE_SETUP.md) and publish:
1. [`firestore.rules`](firestore.rules) in Firebase Console → Firestore Database → Rules
2. [`storage.rules`](storage.rules) in Firebase Console → Storage → Rules
