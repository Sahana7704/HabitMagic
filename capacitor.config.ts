import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sahana.habitmagic',
  appName: 'HabitMagic',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon',
      iconColor: '#630ed4',
      sound: 'alarm.wav',
    },
  },
};

export default config;
