import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

interface NearbyUser {
  id: string;
  name: string;
  major: string;
  year: string;
  lat: number;
  lng: number;
  walkStyle: string;
  destination: string;
  imageUrl?: string;
  distance: number;
}

interface EnhancedMapViewProps {
  currentLat: number;
  currentLng: number;
  location: { coords: { latitude: number; longitude: number } } | null;
  destination: { lat: number; lng: number; name?: string } | null;
  nearbyUsers: NearbyUser[];
  meetupPoint: { lat: number; lng: number } | null;
  onUserMarkerPress: (user: NearbyUser) => void;
  tintColor: string;
}

export function EnhancedMapView({
  currentLat,
  currentLng,
  destination,
  nearbyUsers,
}: EnhancedMapViewProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.placeholder}>
        <ThemedText type="title" style={styles.text}>
          Maps not available on web
        </ThemedText>
        <ThemedText style={styles.subtext}>
          Please use the iOS or Android app to access map features.
        </ThemedText>
        <ThemedText style={styles.subtext}>
          Location: {currentLat.toFixed(4)}, {currentLng.toFixed(4)}
        </ThemedText>
        {destination && (
          <ThemedText style={styles.subtext}>
            Destination: {destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}
          </ThemedText>
        )}
        <ThemedText style={styles.subtext}>
          Nearby Users: {nearbyUsers.length}
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  text: {
    marginBottom: 16,
    textAlign: 'center',
  },
  subtext: {
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.7,
  },
});

