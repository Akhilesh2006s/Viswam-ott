# Viswam OTT Mobile App

This is the Expo React Native mobile app for Viswam OTT - A Centralized Digital Learning Platform for Schools.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app installed on your iOS/Android device (for testing)

## Setup Instructions

1. **Navigate to the mobile directory:**
   ```bash
   cd mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Expo development server:**
   ```bash
   npm start
   ```

   Or use the specific platform commands:
   ```bash
   npm run android  # For Android
   npm run ios      # For iOS
   npm run web      # For web (if needed)
   ```

4. **Run on your device:**
   - Install the Expo Go app from the App Store (iOS) or Google Play Store (Android)
   - Scan the QR code shown in the terminal or Expo DevTools
   - The app will load on your device

## Project Structure

```
mobile/
├── App.tsx                 # Main app entry point with navigation
├── screens/                # Screen components
│   ├── HomeScreen.tsx
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── LearningLibraryScreen.tsx
│   ├── SubjectsScreen.tsx
│   ├── VideoPlayerScreen.tsx
│   └── ...
├── config/                 # Configuration files
│   └── api.ts             # API endpoints
├── constants/              # Constants and styles
│   ├── Colors.ts
│   └── Styles.ts
├── utils/                  # Utility functions
│   └── storage.ts         # AsyncStorage wrapper
├── assets/                 # Images and other assets
└── package.json
```

## Features

- ✅ School login authentication
- ✅ Dashboard with statistics
- ✅ Subject browsing
- ✅ Video library
- ✅ Video playback
- ✅ Pull-to-refresh
- ✅ Offline token storage
- ✅ Navigation between screens

## API Configuration

The app connects to the backend API. The API base URL is configured in `config/api.ts`. Make sure your backend server is running and accessible.

## Building for Production

### Android

```bash
expo build:android
```

### iOS

```bash
expo build:ios
```

Or use EAS Build (recommended):

```bash
npm install -g eas-cli
eas build --platform android
eas build --platform ios
```

## Notes

- The app uses AsyncStorage for token management (replacing localStorage from web)
- All API calls use the same endpoints as the web app
- The UI is optimized for mobile devices
- Video playback uses Expo AV

## Troubleshooting

1. **Metro bundler issues:** Clear cache with `expo start -c`
2. **Dependencies issues:** Delete `node_modules` and `package-lock.json`, then run `npm install` again
3. **Connection issues:** Make sure your device and computer are on the same network

## Development

- The app uses React Navigation for routing
- React Query is used for data fetching and caching
- All styling uses React Native StyleSheet
- Icons are from Expo Vector Icons (Ionicons)
