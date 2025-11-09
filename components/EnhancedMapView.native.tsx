import React, { useState } from 'react';
import MapView, { Marker, Polyline, Circle } from 'react-native-maps';
import { View, StyleSheet, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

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
  location,
  destination,
  nearbyUsers,
  meetupPoint,
  onUserMarkerPress,
  tintColor,
}: EnhancedMapViewProps) {
  const [pulseAnim] = useState(new Animated.Value(1));

  // Pulsing animation for user location
  React.useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: currentLat,
        longitude: currentLng,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      }}
      mapType="standard"
      showsUserLocation={false}
      showsMyLocationButton={false}>
      
      {/* User Location - Pulsing Blue Circle */}
      {location && (
        <>
          <Circle
            center={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            radius={30}
            fillColor={tintColor + '30'}
            strokeColor={tintColor}
            strokeWidth={2}
          />
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="Your Location">
            <Animated.View
              style={[
                styles.userMarker,
                {
                  backgroundColor: tintColor,
                  transform: [{ scale: pulseAnim }],
                },
              ]}>
              <Ionicons name="person" size={20} color="#FFFFFF" />
            </Animated.View>
          </Marker>
        </>
      )}

      {/* Destination Marker */}
      {destination && (
        <Marker
          coordinate={{
            latitude: destination.lat,
            longitude: destination.lng,
          }}
          title={destination.name || 'Destination'}>
          <View style={[styles.destinationMarker, { backgroundColor: '#dc3545' }]}>
            <Ionicons name="flag" size={20} color="#FFFFFF" />
          </View>
        </Marker>
      )}

      {/* Nearby Users - Avatar Pins */}
      {nearbyUsers.map((user) => (
        <Marker
          key={user.id}
          coordinate={{
            latitude: user.lat,
            longitude: user.lng,
          }}
          title={user.name}
          onPress={() => onUserMarkerPress(user)}>
          <View style={styles.userPinContainer}>
            {user.imageUrl ? (
              <Image
                source={{ uri: user.imageUrl }}
                style={styles.userAvatar}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.userAvatarPlaceholder, { backgroundColor: tintColor + '20' }]}>
                <Ionicons name="person" size={16} color={tintColor} />
              </View>
            )}
            <View style={[styles.pinDot, { backgroundColor: tintColor }]} />
          </View>
        </Marker>
      ))}

      {/* Meetup Point Marker */}
      {meetupPoint && (
        <Marker
          coordinate={{
            latitude: meetupPoint.lat,
            longitude: meetupPoint.lng,
          }}
          title="Meetup Point">
          <View style={[styles.meetupMarker, { backgroundColor: '#10B981' }]}>
            <Ionicons name="location" size={24} color="#FFFFFF" />
          </View>
        </Marker>
      )}

      {/* Route to Destination */}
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
          strokeColor={tintColor}
          strokeWidth={4}
          lineDashPattern={[5, 5]}
        />
      )}

      {/* Route to Meetup Point */}
      {meetupPoint && location && (
        <Polyline
          coordinates={[
            {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            },
            {
              latitude: meetupPoint.lat,
              longitude: meetupPoint.lng,
            },
          ]}
          strokeColor="#10B981"
          strokeWidth={3}
        />
      )}

      {/* Route from Meetup to Destination */}
      {meetupPoint && destination && (
        <Polyline
          coordinates={[
            {
              latitude: meetupPoint.lat,
              longitude: meetupPoint.lng,
            },
            {
              latitude: destination.lat,
              longitude: destination.lng,
            },
          ]}
          strokeColor="#10B981"
          strokeWidth={3}
        />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  userMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  destinationMarker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 5,
  },
  userPinContainer: {
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userAvatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  pinDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: -6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  meetupMarker: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 6,
  },
});

