# Walkify

A cross-platform Expo (React Native) + TypeScript MVP for finding walking partners at UCLA. Built with Expo Router, Firebase, and React Query.

## Features

- **Email Link Authentication**: Restricted to @ucla.edu email addresses
- **Coarse Location Tracking**: Only stores ~50m quantized coordinates, never precise GPS
- **Walk Session Management**: Set departure windows, pace preferences, and route preferences
- **Smart Matching**: Popularity-based matching algorithm with exploration
- **Privacy First**: No background location tracking, minimal data collection

## Tech Stack

- **Expo SDK** (~54.0) with TypeScript
- **Expo Router** for navigation
- **react-native-maps** + **expo-location** for location services
- **Firebase Web SDK** (Auth + Firestore)
- **React Query (TanStack)** for server state management

## Setup

### Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- Firebase project with Authentication and Firestore enabled
- Expo Go app on your iOS/Android device (for testing)

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd walkify
   npm install
   ```

2. **Set up Firebase:**
   - Create a Firebase project at https://console.firebase.google.com
   - Enable Email/Password authentication (we use email link)
   - Create a Firestore database
   - Copy your Firebase config values

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Firebase configuration:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. **Set up Firestore Rules:**
   - In Firebase Console, go to Firestore Database > Rules
   - Copy the contents of `firestore.rules` and paste into the rules editor
   - Publish the rules

5. **Configure Firebase Authentication:**
   - Go to Authentication > Sign-in method
   - Enable "Email/Password" provider
   - Configure authorized domains to include your Expo app domain

6. **Configure Expo Linking:**
   - The app uses the `walkify://` scheme for deep linking
   - This is already configured in `app.json`

### Running the App

1. **Start the Expo development server:**
   ```bash
   npm start
   ```

2. **Open in Expo Go:**
   - Scan the QR code with Expo Go (iOS) or Camera app (Android)
   - Or press `i` for iOS simulator, `a` for Android emulator

3. **Test the authentication flow:**
   - Enter your @ucla.edu email address
   - Check your email for the magic link
   - Click the link to sign in

## Project Structure

```
walkify/
├── app/
│   ├── (tabs)/
│   │   ├── walk.tsx          # Main walk session screen
│   │   ├── matches.tsx        # Match candidates screen
│   │   └── profile.tsx        # User profile screen
│   ├── auth.tsx               # Authentication screen
│   └── _layout.tsx            # Root layout with auth guard
├── components/
│   ├── CandidateCard.tsx      # Match candidate display
│   └── MeetPointPicker.tsx    # Meet point selection
├── lib/
│   ├── firebase.ts            # Firebase initialization
│   ├── auth.ts                # Authentication helpers
│   ├── firestore.ts           # Firestore operations
│   ├── geo.ts                 # Location quantization & utilities
│   ├── popularity.ts          # Popularity scoring
│   ├── match.ts               # Matching algorithms
│   └── toast.ts               # Toast notifications
├── hooks/
│   ├── use-auth.ts            # Auth state hook
│   ├── use-location.ts        # Location tracking hook
│   ├── use-react-query.ts     # React Query provider
│   ├── use-walk-sessions.ts   # Walk session hooks
│   ├── use-users.ts           # User data hooks
│   └── use-matches.ts         # Match hooks
└── firestore.rules            # Firestore security rules
```

## Core Features

### Authentication
- Email link authentication restricted to @ucla.edu
- Automatic user document creation on first sign-in
- Domain verification and email verification tracking

### Walk Sessions
- Create walk sessions with destination and meet point
- Set departure window (2/5/10 minutes)
- Choose pace (walk/jog) and route preference (main/well-lit)
- Stream coarse location updates (~50m quantization)

### Matching Algorithm
- Queries open sessions within ±10 minutes and ~150m
- Popularity-based filtering (bands A-E)
- 10% exploration to allow cross-band matching
- Scoring based on ETA overlap, route preference, proximity
- Shows top 3 candidates

### Privacy & Security
- No precise coordinates stored (only quantized ~50m)
- Firestore rules prevent writing `preciseCoords` or `precisePath`
- No background location tracking
- Minimal data collection

## Popularity Model

Users are assigned popularity bands (A-E) based on activity:
- **Raw Popularity**: `requests90d + completed90d`
- **Score**: `round(100 * sigmoid((raw - 20) / 10))`
- **Bands**: A (80-100), B (60-79), C (40-59), D (20-39), E (0-19)
- New users default to C band for first 3 walks
- Matching gate: same/adjacent band only (10% exploration override)

## Firestore Schema

### users/{uid}
```
{
  email: string
  displayName?: string
  major?: string
  year?: string
  domain: "ucla.edu"
  emailVerifiedAt?: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
  stats: {
    requests90d: number
    completed90d: number
    lastWalkAt?: Timestamp
  }
  popScore: number (0-100)
  popBand: "A"|"B"|"C"|"D"|"E"
  trustScore?: number
}
```

### walkSessions/{id}
```
{
  ownerUid: string
  destinationId?: string
  destinationName?: string
  meetPoint: { lat: number, lng: number }
  departAt: Timestamp
  pace: "walk"|"jog"
  routePref: "main"|"welllit"
  coarsePos: { latQ: number, lngQ: number }
  status: "open"|"matched"|"closed"
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### matches/{id}
```
{
  aUid: string
  bUid: string
  sessionA: string
  sessionB: string
  createdAt: Timestamp
  status: "active"|"ended"
}
```

### ratings/{id}
```
{
  matchId: string
  raterUid: string
  score: number (1-5)
  vouchText?: string
  createdAt: Timestamp
}
```

## Development

### TypeScript
The project uses TypeScript. Run type checking:
```bash
npx tsc --noEmit
```

### Linting
```bash
npm run lint
```

## Testing

For MVP testing, you can simulate two devices by:
1. Running Expo on multiple devices/simulators
2. Creating walk sessions with overlapping windows
3. Observing match candidates appear in the Matches tab

## Notes

- This is an MVP focused on the core loop
- Some features are stubbed (e.g., search functionality, ratings UI)
- Cloud Functions for popularity recomputation are optional but recommended
- The app requires Expo Go for testing (no custom builds needed)

## License

Private project - All rights reserved
