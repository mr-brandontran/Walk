import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

interface MapViewWrapperProps {
  currentLat: number;
  currentLng: number;
  location: { coords: { latitude: number; longitude: number } } | null;
  destination: { lat: number; lng: number } | null;
  activeSessionId: string | null;
  onDestinationSelect: (lat: number, lng: number) => void;
}

export function MapViewWrapper({
  currentLat,
  currentLng,
  destination,
}: MapViewWrapperProps) {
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

