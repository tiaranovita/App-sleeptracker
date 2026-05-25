import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tiara.calmnight',
  appName: 'CalmNight',
  webDir: 'www',
"plugins": {
  "SplashScreen": {
    "launchShowDuration": 2000,
    "backgroundColor": "#1A2B4C",
    "androidScaleType": "CENTER_CROP"
  }
}
};

export default config;