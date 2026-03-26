# Zena Studio — Anti-Tarnish Jewellery Store

A fully responsive jewellery e-commerce site with Firebase Firestore backend and WhatsApp ordering.

## 📁 File Structure

```
zena_studio/
├── index.html      ← Main HTML structure
├── styles.css      ← All CSS styles
├── main.js         ← All JavaScript + Firebase logic
├── vercel.json     ← Vercel deployment config
└── README.md
```

## 🚀 Deploy to Vercel via GitHub

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit — Zena Studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/zena-studio.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → Log in with GitHub
2. Click **"Add New Project"**
3. Import your `zena-studio` repository
4. Framework Preset: **Other** (it's a plain static site)
5. Root Directory: leave as `/` (or `zena_studio/` if in a subfolder)
6. Click **Deploy** ✓

Vercel auto-detects static files — no build command needed.

## 🔥 Firebase Setup

If you haven't already:
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a project → Add a **Web App**
3. Copy your config values into `main.js` (the `firebaseConfig` object at the top)
4. Enable **Firestore Database** in test mode

## ⚙️ Config to Update in `main.js`

| Variable | Description |
|---|---|
| `firebaseConfig` | Your Firebase project credentials |
| `WA_NUMBER` | WhatsApp number (country code + number, no +) |
| `OWNER_USER` | Admin login username |
| `OWNER_PASS` | Admin login password |

## 📱 Features
- Real-time Firebase product sync across all devices
- Owner dashboard (add/edit/delete products)
- WhatsApp ordering integration
- Product modal with multi-image gallery
- Category filter + management
- Animated canvas background
- Fully responsive (mobile + tablet + desktop)
