# PIDKI — iOS Build & Submit Workflow

**Last updated:** November 30, 2026
**For:** Fast iteration on TestFlight before submitting for review

> Quick reference guide for building, submitting, and testing on TestFlight during the pre-launch iteration cycle.

---

## 📋 Table of Contents

1. [Prerequisites](#-prerequisites)
2. [Complete iteration workflow](#-complete-iteration-workflow)
3. [Quick commands](#-quick-commands)
4. [Common troubleshooting](#-common-troubleshooting)
5. [How to Submit for Review (when ready)](#-how-to-submit-for-review)
6. [Important URLs](#-important-urls)
7. [Project data](#-project-data)

---

## ✅ Prerequisites

Before starting a new build cycle, verify:

- [ ] Backend on Railway is running (`https://pidki-bed-production.up.railway.app`)
- [ ] Neon database is active
- [ ] Reviewer user exists in production (`reviewer@pidki.com` / `ReviewerPidki!123`)
- [ ] `EXPO_PUBLIC_API_URL` variable is configured in EAS Cloud (already done)
- [ ] Logged into EAS (`eas whoami` should show your username)
- [ ] TestFlight installed on iPhone

---

## 🔄 Complete iteration workflow

### Typical cycle when you find a bug or want to improve something:

```
1. Edit code
   ↓
2. Make new build
   ↓
3. Upload to App Store Connect
   ↓
4. Wait for Apple email (processing)
   ↓
5. TestFlight shows new build automatically
   ↓
6. Update on your iPhone
   ↓
7. Test
   ↓
8. If bug → go back to step 1
   If OK → ready to Submit for Review
```

**Time per cycle:** ~25-30 minutes (including compilation + Apple processing)

---

## ⚡ Quick commands

### 1. Enter the project directory

```bash
cd ~/Documents/Projects/Pidki/code/pidki-app
```

### 2. Generate new production build

```bash
eas build --profile production --platform ios
```

**What it does:**
- Compiles the app with production configuration
- Auto-increments `buildNumber`
- Signs with Distribution Certificate
- Uploads binary to EAS Cloud
- Takes ~15-20 minutes

**What it will NO LONGER ask you** (because configuration is saved):
- Apple login
- Generate certificates
- Generate provisioning profile

**What it might ask:**
- `Do you want to continue?` → answer `Y`

### 3. Upload the build to App Store Connect

```bash
eas submit --platform ios --latest
```

**What it does:**
- Automatically takes the latest build generated (`--latest`)
- Uploads to App Store Connect via API key
- Will NOT ask for login (uses saved API key)
- Takes ~2-5 minutes

### 4. Wait for Apple processing

Apple processes the build in ~5-15 minutes.

An email will arrive at `js.ricardo.gonzales@gmail.com` when done:

- ✅ Processed OK: *"Your app PIDKI has completed processing"*
- ⚠️ With warnings: *"We noticed one or more issues with a recent delivery"*
- ❌ Rejected: *"Your binary has been rejected"*

### 5. Update in TestFlight (iPhone)

Open TestFlight on your iPhone → PIDKI → tap "Update" or "Install"

The new version automatically replaces the previous one.

---

## 🎯 Additional useful commands

### View your latest builds

```bash
eas build:list --platform ios --limit 5
```

### View your latest submit

```bash
eas submit:list --platform ios --limit 5
```

### Verify you're logged in

```bash
eas whoami
```

### View production environment variables

```bash
eas env:list --environment production
```

### Add new environment variable to production

```bash
eas env:create --environment production --name VAR_NAME --value "value" --visibility plaintext
```

### View logs of the latest build

```bash
eas build:view --platform ios
```

### Cancel a build in progress

```bash
eas build:cancel
```

---

## 🔧 Common troubleshooting

### Error: "No credentials found"

If it asks to generate certificates again, something got corrupted. Solutions:

```bash
# Check credentials
eas credentials

# If necessary, re-generate (only if there's NO published app yet)
eas credentials --platform ios
```

### Error: "Environment variables not found"

Verify the variable is uploaded to EAS Cloud:

```bash
eas env:list --environment production
```

If `EXPO_PUBLIC_API_URL` is missing, add it:

```bash
eas env:create \
  --environment production \
  --name EXPO_PUBLIC_API_URL \
  --value "https://pidki-bed-production.up.railway.app/api" \
  --visibility plaintext
```

### Error: "Missing purpose string in Info.plist"

Add the permission strings in `app.json`:

```json
"ios": {
  "infoPlist": {
    "ITSAppUsesNonExemptEncryption": false,
    "NSPhotoLibraryUsageDescription": "PIDKI needs access to your gallery...",
    "NSCameraUsageDescription": "PIDKI needs access to your camera...",
    "NSLocationWhenInUseUsageDescription": "PIDKI does not use your location..."
  }
}
```

### Build does not appear in TestFlight

- Check Apple email (could be in spam)
- Wait up to 30 min (sometimes Apple takes longer)
- In App Store Connect → PIDKI → TestFlight → look for the version

### "This build is already in review" when trying to submit

You already submitted this build. Make a new one:

```bash
eas build --profile production --platform ios
```

---

## 🚀 How to Submit for Review

**ONLY when you're 100% sure the app works well in TestFlight.**

### Step 1: Go to App Store Connect

```
https://appstoreconnect.apple.com/apps/6839774906/distribution
```

### Step 2: Associate the final build with the version

1. In version "iOS App 1.0 (Prepare for Submission)"
2. Scroll to the **"Build"** section
3. Click **"Select a Build"**
4. Choose the latest build you uploaded and successfully tested on TestFlight
5. Click **Done**

### Step 3: Verify everything is filled in

- ✅ Promotional Text
- ✅ Description
- ✅ Keywords
- ✅ Support URL (https://www.pidki.com)
- ✅ Marketing URL
- ✅ Copyright
- ✅ Screenshots (6 uploaded)
- ✅ Build selected
- ✅ Age Rating (18+)
- ✅ Privacy Policy URL
- ✅ App Privacy declarations published
- ✅ Pricing (Free)
- ✅ Availability (Peru)
- ✅ App Review Information (reviewer credentials + notes)

### Step 4: Click "Add for Review"

Blue button at top right.

### Step 5: Final questions

**Export Compliance:**
- Does the app use encryption? → **No**
- (This is automatic thanks to `ITSAppUsesNonExemptEncryption: false`)

**Content Rights:**
- Does it contain third-party content? → **No**

**Advertising Identifier (IDFA):**
- Do you use IDFA? → **No**

### Step 6: Click "Submit for Review"

🚀 **The app is being reviewed by Apple.**

### Step 7: Wait for approval

- **Typical time:** 24-48 hours
- **Status:** You can track progress in App Store Connect
- **Email:** Apple notifies you if approved or rejected

### Possible statuses:

| Status | Meaning |
|---|---|
| Waiting For Review | In review queue |
| In Review | A reviewer is testing your app |
| Pending Developer Release | Approved, waiting for you to publish |
| Ready for Sale | 🎉 Live on App Store |
| Metadata Rejected | Need to fix metadata/copy |
| Binary Rejected | Need to fix code |

---

## 🌐 Important URLs

### Dashboards

| Resource | URL |
|---|---|
| **App Store Connect (PIDKI)** | https://appstoreconnect.apple.com/apps/6839774906 |
| **TestFlight (PIDKI)** | https://appstoreconnect.apple.com/apps/6839774906/testflight/ios |
| **EAS Builds** | https://expo.dev/accounts/js.ricardo.gonzales/projects/pidki-app/builds |
| **EAS Variables** | https://expo.dev/accounts/js.ricardo.gonzales/projects/pidki-app/environment-variables |
| **EAS Credentials** | https://expo.dev/accounts/js.ricardo.gonzales/projects/pidki-app/credentials |
| **Apple Developer** | https://developer.apple.com/account |

### Documentation

| Resource | URL |
|---|---|
| **EAS Build docs** | https://docs.expo.dev/build/introduction/ |
| **EAS Submit docs** | https://docs.expo.dev/submit/introduction/ |
| **TestFlight guide** | https://developer.apple.com/testflight/ |

---

## 📊 Project data

### Apple

| Field | Value |
|---|---|
| **Apple ID** | js.ricardo.gonzales@gmail.com |
| **Team ID** | H5KV4AQ4TQ |
| **Team Name** | Jose Ricardo Gonzales |
| **Bundle ID** | com.pidki.app |
| **App ID (Apple)** | 6839774906 |
| **App Name** | PIDKI |

### Expo / EAS

| Field | Value |
|---|---|
| **Expo Account** | js.ricardo.gonzales |
| **Project** | pidki-app |
| **Project ID** | 3c324a9c-ccc7-40c9-a46a-fac7ade15a42 |
| **Slug** | pidki-app |

### Backend

| Field | Value |
|---|---|
| **Backend URL** | https://pidki-bed-production.up.railway.app |
| **API Base** | https://pidki-bed-production.up.railway.app/api |
| **Platform** | Railway |
| **Database** | Neon (PostgreSQL) |

### Reviewer Account

| Field | Value |
|---|---|
| **Email** | reviewer@pidki.com |
| **Password** | ReviewerPidki!123 |
| **Pre-loaded circles** | 3 (Pending, Active, Completed) |

---

## 🧪 Pre-submit for review checklist

Before clicking **"Add for Review"**, verify on TestFlight:

### Authentication
- [ ] Login with reviewer works
- [ ] Logout works
- [ ] Register with new user works

### Core features
- [ ] Dashboard loads with the 3 pre-loaded circles
- [ ] Open "Pending" circle
- [ ] Open "Active" circle
- [ ] Open "Completed" circle
- [ ] Create new circle from scratch
- [ ] Invite members (verify email arrives)
- [ ] Perform draw (sorteo)

### UI/UX
- [ ] Correct icon on iPhone home screen
- [ ] Splash screen appears correctly
- [ ] No crashes when navigating
- [ ] Scroll works on all screens
- [ ] Keyboard doesn't cover important inputs
- [ ] Smooth transitions

### Legal
- [ ] Privacy Policy link opens
- [ ] Terms of Service link opens
- [ ] Support email (mailto) opens Mail app

### Backend
- [ ] All requests work
- [ ] No "network error" messages
- [ ] No timeout errors

---

## 💡 Tips and best practices

### 1. Always test on TestFlight before Submit for Review

Never submit directly to review without having tested the build on a real iPhone. It's the only way to guarantee it works.

### 2. Make frequent builds but conscious submits

Each `eas build` counts against your monthly quota (30 free). But `eas submit` is free.

### 3. Version your commits well

Before each build:
```bash
git add .
git commit -m "fix: [description of change]"
```

This way you can track what changes are in each build.

### 4. Keep a changelog of what you test

Keep a `TESTFLIGHT-TESTING.md` file where you note:
- Build 5: tested login, OK
- Build 6: fix for draw bug, tested OK
- Build 7: new feature X, tested OK

### 5. When finally submitting, make a NEW build

Even if you tested build 7 and it's OK, make a "clean" build 8 right before submitting. Sometimes TestFlight caches and it's better to have a fresh build.

---

## 🎯 Super quick summary

To iterate:

```bash
cd ~/Documents/Projects/Pidki/code/pidki-app
eas build --profile production --platform ios
eas submit --platform ios --latest
# Wait for email
# Test on TestFlight
# Repeat if bugs
```

When 100% ready:

```
1. Go to https://appstoreconnect.apple.com/apps/6839774906
2. Select the latest build in version 1.0
3. Click "Add for Review"
4. Answer final questions
5. Click "Submit for Review"
6. Wait 24-48h
7. 🚀 LAUNCH
```

---

**End of document.** 🎉
