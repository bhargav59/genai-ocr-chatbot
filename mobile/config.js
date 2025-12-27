import { Platform } from 'react-native';

const ENV = {
  dev: {
    apiUrl: Platform.select({
      ios: 'http://localhost:8000',
      android: 'http://10.0.2.2:8000',
      web: 'http://localhost:8000',
    }),
  },
  prod: {
    apiUrl: 'https://api.your-production-domain.com', // Replace with actual production URL
  },
};

const getEnvVars = (env = '') => {
  // In a real Expo app, you might use Updates.releaseChannel or __DEV__
  if (__DEV__) {
    return ENV.dev;
  }
  return ENV.prod;
};

export default getEnvVars();
