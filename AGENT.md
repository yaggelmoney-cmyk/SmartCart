# AGENT.md — SmartCart Project & Landing Page Guide

This folder (`SmartCart`) is the root directory of the **SmartCart** project. Any AI agent working in this workspace **MUST** follow the structure, security, and workflow rules below without exception.

---

## 1. Directory Structure

```text
SmartCart/
├── AGENT.md                  # This guide (workspace rules for AI agents)
├── .gitignore                # Excludes SmartCart.zip, APKs, keystores, and secrets
├── vercel.json               # Points Vercel outputDirectory to docs/
├── logo SmartCart.png        # READ-ONLY: Original brand logo (excluded from Git)
├── SmartCart.zip             # READ-ONLY: Android app archive (excluded from Git)
└── docs/                     # Static landing page (deployed automatically by Vercel)
    ├── index.html            # Hebrew (RTL) landing page
    ├── privacy.html          # Hebrew (RTL) privacy policy page
    ├── version.json          # Latest APK version & download URL manifest for in-app updates
    ├── css/
    │   ├── tokens.css        # Design tokens synced with app colors.xml
    │   └── styles.css        # RTL layout & component styles (CSS logical properties)
    ├── js/
    │   └── app.js            # Central APK download config + showcase, QR modal & FAQ logic
    └── assets/
        ├── logo-smartcart.png # Cropped transparent 256x256 web logo
        ├── favicon.png        # 64x64 favicon
        ├── og-smartcart.png   # 1200x630 WhatsApp / Open Graph preview image
        └── qr-smartcart.png   # QR code pointing to latest SmartCart.apk release
```

---

## 2. Hard Boundaries & Security Rules

1. **DO NOT Touch the App Code or Original Files:**
   - Never modify, overwrite, delete, or extract `SmartCart.zip` into the project directory.
   - Never modify or delete `logo SmartCart.png`.
   - All website edits must happen strictly inside `docs/`.

2. **Zero Secrets / Zero Private Data Exposure:**
   - `SmartCart.zip` contains Android configuration files (such as `google-services.json`). **NEVER** read, copy, log, or embed any API keys, Firebase credentials, package secrets, or personal data into `docs/`, `AGENT.md`, or any Git commit.
   - Before pushing to GitHub for the first time, ensure a `.gitignore` excludes `SmartCart.zip`, `*.keystore`, `*.jks`, `google-services.json`, `.env*`, and OS/editor temp files so only `docs/` and `AGENT.md` (and optionally a public release APK if explicitly requested) are published.

3. **Keep the Directory Clean:**
   - Never leave temporary scripts, build artifacts, screenshots, or scratch files inside `SmartCart/` or `docs/`.

---

## 3. Update, Vercel & GitHub Releases Workflow

- **GitHub Repository:** `yaggelmoney-cmyk/SmartCart` (`main` branch).
- **Live Site (Vercel):** `https://smartcart-app-chi.vercel.app/` (`vercel.json` sets `outputDirectory` to `docs`). Pushing to `main` automatically updates the live site.
- **APK Distribution:** Hosted via **GitHub Releases** (`https://github.com/yaggelmoney-cmyk/SmartCart/releases/latest/download/SmartCart.apk`).

1. **Local First:** Make all requested edits locally inside `docs/` and test locally (`python -m http.server 8080 --directory docs`).
2. **Verify:** Check Desktop (`1440x900`), Tablet (`768x1024`), and Mobile (`375x812`) for zero console errors, zero horizontal overflow, and clean RTL layout.
3. **Explicit Approval Before GitHub Push:**
   - **NEVER** run `git push` or publish a new GitHub Release without the user's explicit approval.
   - Summarize the local changes first, wait for approval, and then commit + push to `main` (which triggers Vercel's automatic deployment).

---

## 4. Connecting or Updating the APK (GitHub Releases)

All download buttons on the landing page (`.js-apk-download`) and version badges (`.js-app-version`) are controlled from **one single place** at the top of `docs/js/app.js`:

```js
const SMARTCART_CONFIG = {
  apkDownloadUrl: "https://github.com/yaggelmoney-cmyk/SmartCart/releases/latest/download/SmartCart.apk",
  apkFileName: "SmartCart.apk",
  appVersion: "v1.0"
};
```

- **When a new APK is provided (e.g., `v1.1`):**
  1. Ensure the source file is named `SmartCart.apk` (copy to a temporary path if needed, and delete any temporary copy afterward) so the Release asset is always named `SmartCart.apk`.
  2. Create a new GitHub Release: `gh release create v1.1 path/to/SmartCart.apk --title "SmartCart v1.1" --notes "..."`.
  3. Update `appVersion` in `docs/js/app.js` AND `version` / `versionTag` / `notes` in `docs/version.json`.
  4. Commit and push `docs/js/app.js` and `docs/version.json` after user approval so Vercel updates the live site and version manifest automatically.

---

## 5. Brand & Design System Rules

- **Official Palette (synced with Android `colors.xml`):**
  - Brand Green: `#16A36A` (soft tint `#F0FDF4`, border `#BBF7D0`, accessible ink `#0F6E47`)
  - Charcoal Primary: `#171717` (hover `#262626`)
  - Clean White & Subtle Neutrals: `#FFFFFF`, `#F9FAFB`, `#F3F4F6`, `#E5E7EB`
- **Hebrew RTL Engineering:**
  - Always keep `<html lang="he" dir="rtl">`.
  - Use CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline-start`, `text-align: start`) — never physical `left`/`right`.
  - Keep `letter-spacing: 0` on Hebrew body text, max heading weight `600`, zero faux italics, and wrap LTR tokens (`APK`, `SC-4829`, distances like `320m`) in `<span class="ltr-isolate">`.
- **Content & Anti-Slop Standard:**
  - Describe only real SmartCart capabilities (real-time shared cart + WhatsApp join code, AI list generator, nearby stores map).
  - Never invent fake reviews, fabricated download counts, or decorative emojis in the UI.
