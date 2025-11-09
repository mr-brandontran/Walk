import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { quantize } from '@/lib/geo';

export interface LocationState {
  location: Location.LocationObject | null;
  coarsePos: { latQ: number; lngQ: number } | null;
  loading: boolean;
  error: string | null;
}

export function useLocation() {
  const [state, setState] = useState<LocationState>({
    location: null,
    coarsePos: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    async function startLocationTracking() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setState((prev) => ({ ...prev, loading: false, error: 'Location permission denied' }));
          return;
        }

        // Get initial location
        const initialLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        
        const coarsePos = quantize({
          lat: initialLocation.coords.latitude,
          lng: initialLocation.coords.longitude,
        });

        setState({
          location: initialLocation,
          coarsePos,
          loading: false,
          error: null,
        });

        // Watch position changes
        // OPTIMIZATION: Reduced frequency to save Firestore writes
        // Updates every 30 seconds OR every 50 meters (matches quantization grid)
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 30000, // Update every 30 seconds (was 5 seconds)
            distanceInterval: 50, // Or every 50 meters (matches quantization)
          },
          (location) => {
            const coarsePos = quantize({
              lat: location.coords.latitude,
              lng: location.coords.longitude,
            });
            setState((prev) => ({
              ...prev,
              location,
              coarsePos,
            }));
          }
        );
      } catch (error) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        }));
      }
    }

    startLocationTracking();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  return state;
}

