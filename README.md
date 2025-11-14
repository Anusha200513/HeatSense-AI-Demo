# HeatSenseAI Demo

HeatSenseAI Demo is a React (Vite) application that provides heatwave risk insights, onboarding, and advisory content for users in India. It supports Supabase-backed authentication and storage, with a built-in development fallback that uses localStorage when environment keys are not configured.

## Project Structure

- `heatwave-app/`: React app source
  - `src/App.jsx`: Routes and app shell
  - `src/context/AuthContext.jsx`: Authentication, profile existence state, dev-mode logic
  - `src/components/`: UI components
    - `landing/LandingPage.jsx`: Marketing landing
    - `auth/Login.jsx`, `auth/Signup.jsx`: Auth screens
    - `profile/ProfileForm.jsx`: Onboarding profile form
    - `location/LocationPermission.jsx`: Location permission & geolocation
    - `dashboard/*.jsx`: Weather, risk assessment, advisory preview
    - `settings/Settings.jsx`: User settings and account actions
    - `shared/ProtectedRoute.jsx`: Route guards and public route
  - `src/services/`: App services
    - `databaseService.js`: Profile/settings CRUD (Supabase + dev localStorage)
    - `weatherService.js`: Weather fetching (OpenWeather or mock)
    - `riskCalculator.js`: Risk scoring utilities
    - `advisoryService.js`: Advisory lists
  - `src/config/supabase.js`: Supabase client with safe mock when keys are missing

## Tech Stack

- React 18, Vite, React Router 6
- Tailwind CSS (utility classes in UI)
- Supabase (auth + database) with dev-mode localStorage fallback
- OpenWeather API for geocoding and weather (optional; mocked when absent)

## Setup & Run

1. Install dependencies
   - `cd heatwave-app`
   - `npm install`
2. Development server
   - `npm run dev`
   - Open the printed local URL in your browser
3. Production build
   - `npm run build`
   - `npm run preview`

## Environment Variables

Create a `.env` in `heatwave-app/` to enable Supabase and weather APIs:

- `VITE_SUPABASE_URL="https://<your>.supabase.co"`
- `VITE_SUPABASE_ANON_KEY="<anon-key>"`
- `VITE_OPENWEATHER_API_KEY="<openweather-key>"` (optional; when missing, weather is mocked and geocoding falls back to OpenStreetMap)

When `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` are missing, the app runs in dev mode:
- Auth is mocked (`dev_user` in localStorage)
- Profile and settings are stored in localStorage under `dev_profile_<userId>` and `dev_settings_<userId>`

## Routes & Flow

- `/` Landing
- `/signup` Create account
- `/login` Sign in
- `/profile` Profile form (Step 1 of 2)
- `/location` Location permission (Step 2 of 2)
- `/dashboard` Main app
- `/advisory` Advisory details
- `/settings` Preferences and account

### Onboarding

- After signup, fill in the profile (`src/components/profile/ProfileForm.jsx:70–87`)
- On successful save, profile is created via `createUserProfile` (`src/services/databaseService.js:18–48`)
- Navigate to the location screen (`src/components/profile/ProfileForm.jsx:80`)
- Allow location to update city and settings (`src/components/location/LocationPermission.jsx:61–75`)
- Skip is supported and sets `location_permission: false` (`src/components/location/LocationPermission.jsx:82–86`)

## Implemented Features

- Authentication
  - Email/password signup/login
  - Google login trigger (mocked in dev mode)
  - Dev-mode auth and local state persistence
- Profile management
  - Profile create, validation, and storage (Supabase or localStorage)
  - Immediate check of `profileExists` state in auth context
- Location permission
  - Geolocation request, reverse geocoding via OpenWeather (with OSM fallback)
  - City update and settings update; dev-mode stores lat/lon
- Dashboard
  - Fetch user profile
  - Weather fetching via OpenWeather or mocked data
  - Heat risk calculation and advisory preview
- Advisory details
  - Expanded advisories based on risk level
- Settings
  - User preferences, update settings, delete account (with dev-mode handling)
- Routing & Guards
  - Public and protected routes
  - Location route currently bypasses guard to avoid initial render redirect issues
  - `ProtectedRoute` performs re-checks for `profileExists`

## Current Status

- Blank screen on `/location` was addressed by:
  - Removing duplicate component definitions in `LocationPermission.jsx`
  - Updating `checkProfileExists` to set `profileExists` in context (`src/context/AuthContext.jsx:93–112`)
  - Adding dev-mode support to `updateUserProfile` (`src/services/databaseService.js:50–73`)
  - Bypassing guard on `/location` for smoother onboarding (`src/App.jsx:40`)
- React Router shows future flag warnings in console; they are informational and not breaking.

## Troubleshooting

- If `/location` appears blank or redirects unexpectedly:
  - Clear local storage keys: `last_path`, `dev_user`, `dev_profile_<userId>`, `dev_settings_<userId>`
  - Ensure only one `LocationPermission` component definition exists (`src/components/location/LocationPermission.jsx`)
  - Confirm environment variables when using Supabase
- Dev mode data reset during signup:
  - Signup clears previous `dev_profile_*` and `dev_settings_*` for the same email (`src/context/AuthContext.jsx:50–57`)

## Notes for Development

- `supabase.js` returns a safe mock client when keys are missing; DB calls won’t crash the app (`src/config/supabase.js:1–36`)
- `ProtectedRoute` shows a loading overlay during state re-checks (`src/components/shared/ProtectedRoute.jsx:24–33`)
- Last visited path is tracked in `localStorage` and restored post-auth (`src/App.jsx:21–31`)