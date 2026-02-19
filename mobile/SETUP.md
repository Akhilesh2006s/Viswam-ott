# Quick Setup Guide for Viswam OTT Mobile App

## Prerequisites

1. **Install Node.js** (v18 or higher)
   - Download from: https://nodejs.org/

2. **Install Expo CLI globally:**
   ```bash
   npm install -g expo-cli
   ```

3. **Install Expo Go on your phone:**
   - iOS: Download from App Store
   - Android: Download from Google Play Store

## Setup Steps

1. **Navigate to the mobile directory:**
   ```bash
   cd mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```
   
   This will:
   - Start the Metro bundler
   - Open Expo DevTools in your browser
   - Display a QR code in the terminal

4. **Run on your device:**
   - **iOS:** Open Camera app and scan the QR code, or press `i` in the terminal
   - **Android:** Open Expo Go app and scan the QR code, or press `a` in the terminal

## Troubleshooting

### Issue: "Cannot find module"
**Solution:** Delete `node_modules` and `package-lock.json`, then run `npm install` again.

### Issue: Metro bundler won't start
**Solution:** Clear the cache:
```bash
expo start -c
```

### Issue: App won't connect to backend
**Solution:** 
- Make sure your backend server is running
- Check that your phone and computer are on the same network
- Verify the API URL in `config/api.ts`

### Issue: Assets not loading
**Solution:** Make sure all assets are in the `assets/` directory. Copy the logo from the parent directory if needed.

## Development Commands

- `npm start` - Start Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device
- `npm run web` - Run in web browser (limited functionality)

## Building for Production

For production builds, use EAS Build:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android
eas build --platform ios
```

## Next Steps

1. Test the login functionality
2. Browse subjects and videos
3. Test video playback
4. Customize the UI as needed

## Notes

- The app uses the same backend API as the web version
- All authentication tokens are stored securely using AsyncStorage
- The app is optimized for mobile devices with touch-friendly UI
