import React from 'react';
import MapView, { Marker, Polyline } from 'react-native-maps';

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
  location,
  destination,
  activeSessionId,
  onDestinationSelect,
}: MapViewWrapperProps) {
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: currentLat,
        longitude: currentLng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
      onPress={(e) => {
        if (!activeSessionId) {
          onDestinationSelect(
            e.nativeEvent.coordinate.latitude,
            e.nativeEvent.coordinate.longitude
          );
        }
      }}>
      {location && (
        <Marker
          coordinate={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          }}
          title="Your Location"
          pinColor="blue"
        />
      )}
      {destination && (
        <Marker
          coordinate={{
            latitude: destination.lat,
            longitude: destination.lng,
          }}
          title="Destination"
          pinColor="red"
        />
      )}
      {destination && location && (
        <Polyline
          coordinates={[
            {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            },
            {
              latitude: destination.lat,
              longitude: destination.lng,
            },
          ]}
          strokeColor="#0a7ea4"
          strokeWidth={3}
        />
      )}
    </MapView>
  );
}

const styles = {
  map: {
    flex: 1,
  },
};

