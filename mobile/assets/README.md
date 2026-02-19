# Assets Directory

This directory should contain the following assets:

## Required Assets

1. **logo.png** - The Viswam OTT logo (copy from `../public/logo.png` or `../src/assets/logo.png`)
2. **icon.png** - App icon (1024x1024px) - You can use the logo as a base
3. **splash.png** - Splash screen image (1242x2436px recommended)
4. **adaptive-icon.png** - Android adaptive icon (1024x1024px)
5. **favicon.png** - Web favicon (48x48px)

## Quick Setup

To get started quickly, you can copy the logo:

```bash
# From the project root
cp public/logo.png mobile/assets/logo.png
cp public/logo.png mobile/assets/icon.png
cp public/logo.png mobile/assets/splash.png
cp public/logo.png mobile/assets/adaptive-icon.png
```

For production, you should create properly sized assets:
- **icon.png**: 1024x1024px
- **splash.png**: 1242x2436px (or use Expo's default)
- **adaptive-icon.png**: 1024x1024px with transparent background

## Generating Assets

You can use online tools or Expo's asset generator to create properly sized assets from your logo.
