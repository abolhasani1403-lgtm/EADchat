import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.eadchat.app',
  appName: 'EADchat',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
