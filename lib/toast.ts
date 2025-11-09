import { Platform, Alert } from 'react-native';

/**
 * Simple toast utility
 * For MVP, uses Alert on native and console on web
 */
export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  if (Platform.OS === 'web') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // Could integrate with a toast library here
  } else {
    Alert.alert(
      type === 'error' ? 'Error' : type === 'success' ? 'Success' : 'Info',
      message,
      [{ text: 'OK' }]
    );
  }
}

