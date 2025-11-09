import { useState, useEffect, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Modal, ActivityIndicator, Dimensions, Animated } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EnhancedMapView } from '@/components/EnhancedMapView';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLocation } from '@/hooks/use-location';
import { useCreateWalkSession, useUpdateWalkSession, useWalkSession } from '@/hooks/use-walk-sessions';
import { showToast } from '@/lib/toast';
import { Timestamp } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Types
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

// Mock nearby users data
const mockNearbyUsers: Omit<NearbyUser, 'distance'>[] = [
  {
    id: '1',
    name: 'Jamie',
    major: 'Biology',
    year: 'Sophomore',
    lat: 34.0695,
    lng: -118.4448,
    walkStyle: 'Fast',
    destination: 'Powell Library',
  },
  {
    id: '2',
    name: 'Alex',
    major: 'Math',
    year: 'Junior',
    lat: 34.0701,
    lng: -118.4440,
    walkStyle: 'Chill',
    destination: 'Bruin Café',
  },
  {
    id: '3',
    name: 'Morgan',
    major: 'Computer Science',
    year: 'Senior',
    lat: 34.0685,
    lng: -118.4455,
    walkStyle: 'Talkative',
    destination: 'Powell Library',
  },
  {
    id: '4',
    name: 'Casey',
    major: 'Engineering',
    year: 'Graduate',
    lat: 34.0710,
    lng: -118.4435,
    walkStyle: 'Quiet',
    destination: 'Engineering Building',
  },
];

// Mock destination suggestions
const mockDestinations = [
  { name: 'Powell Library', lat: 34.0689, lng: -118.4452 },
  { name: 'Bruin Café', lat: 34.0701, lng: -118.4440 },
  { name: 'Engineering Building', lat: 34.0710, lng: -118.4435 },
  { name: 'Student Activities Center', lat: 34.0695, lng: -118.4448 },
  { name: 'Royce Hall', lat: 34.0720, lng: -118.4420 },
];

export default function WalkScreen() {
  const { user } = useAuth();
  const { location, loading: locationLoading } = useLocation();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [destination, setDestination] = useState<{ lat: number; lng: number; name?: string } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedUser, setSelectedUser] = useState<NearbyUser | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [meetupPoint, setMeetupPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [matchedUsers, setMatchedUsers] = useState<string[]>([]);
  const [drawerAnim] = useState(new Animated.Value(0));

  const { data: activeSession } = useWalkSession(null);
  const createSession = useCreateWalkSession();
  const updateSession = useUpdateWalkSession();

  const currentLat = location?.coords.latitude || 34.0689; // Default to UCLA
  const currentLng = location?.coords.longitude || -118.4452;

  // Calculate distances for nearby users
  const nearbyUsers: NearbyUser[] = useMemo(() => {
    if (!location) return [];

    return mockNearbyUsers.map((user) => {
      const distance = calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        user.lat,
        user.lng
      );
      return { ...user, distance };
    }).filter((user) => user.distance <= 1.5); // Within 1.5 miles
  }, [location]);

  // Filter destinations based on search
  const filteredDestinations = useMemo(() => {
    if (!searchQuery) return [];
    return mockDestinations.filter((dest) =>
      dest.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Animate drawer
  useEffect(() => {
    Animated.spring(drawerAnim, {
      toValue: showDrawer ? 1 : 0,
      useNativeDriver: true,
      tension: 50,
      friction: 10,
    }).start();
  }, [showDrawer]);

  const drawerTranslateY = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  // Calculate distance between two points (Haversine formula)
  function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Calculate meetup point (midpoint)
  function calculateMeetupPoint(user1: { lat: number; lng: number }, user2: { lat: number; lng: number }) {
    return {
      lat: (user1.lat + user2.lat) / 2,
      lng: (user1.lng + user2.lng) / 2,
    };
  }

  const handleDestinationSelect = (dest: { name: string; lat: number; lng: number }) => {
    setDestination({ lat: dest.lat, lng: dest.lng, name: dest.name });
    setSearchQuery(dest.name);
    setShowSuggestions(false);
    showToast(`Destination set: ${dest.name}`, 'success');
  };

  const handleUserMarkerPress = (user: NearbyUser) => {
    setSelectedUser(user);
    setShowProfileModal(true);
  };

  const handleRequestWalk = (user: NearbyUser) => {
    showToast(`👋 Request sent to ${user.name}!`, 'success');
    setMatchedUsers([...matchedUsers, user.id]);
    
    // If both users match, create meetup point
    if (matchedUsers.includes(user.id) && location) {
      const meetup = calculateMeetupPoint(
        { lat: location.coords.latitude, lng: location.coords.longitude },
        { lat: user.lat, lng: user.lng }
      );
      setMeetupPoint(meetup);
      showToast(`You matched with ${user.name}! Meet at the midpoint ☕`, 'success');
    }
    
    setShowProfileModal(false);
  };

  const cardBackground = isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';

  if (locationLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" color={colors.tint} style={styles.loader} />
        <ThemedText style={styles.loadingText}>Loading map...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Map View */}
      <EnhancedMapView
        currentLat={currentLat}
        currentLng={currentLng}
        location={location}
        destination={destination}
        nearbyUsers={nearbyUsers}
        meetupPoint={meetupPoint}
        onUserMarkerPress={handleUserMarkerPress}
        tintColor={colors.tint || '#0a7ea4'}
      />

      {/* Floating Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
        <Ionicons name="search-outline" size={20} color={colors.icon} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search destination..."
          placeholderTextColor={colors.icon}
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            setShowSuggestions(text.length > 0);
          }}
          onFocus={() => setShowSuggestions(searchQuery.length > 0)}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => {
            setSearchQuery('');
            setShowSuggestions(false);
          }}>
            <Ionicons name="close-circle" size={20} color={colors.icon} />
          </TouchableOpacity>
        )}
      </View>

      {/* Destination Suggestions */}
      {showSuggestions && filteredDestinations.length > 0 && (
        <View style={[styles.suggestionsContainer, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <ScrollView style={styles.suggestionsList}>
            {filteredDestinations.map((dest, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionItem}
                onPress={() => handleDestinationSelect(dest)}>
                <Ionicons name="location-outline" size={18} color={colors.tint} />
                <ThemedText style={[styles.suggestionText, { color: colors.text }]}>
                  {dest.name}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Filter Button */}
      <TouchableOpacity
        style={[styles.filterButton, { backgroundColor: cardBackground, borderColor: cardBorder }]}
        onPress={() => showToast('Filter options coming soon!', 'info')}>
        <Ionicons name="options-outline" size={20} color={colors.icon} />
      </TouchableOpacity>

      {/* Nearby Walkers Toggle */}
      <TouchableOpacity
        style={[styles.drawerToggle, { backgroundColor: colors.tint }]}
        onPress={() => setShowDrawer(!showDrawer)}>
        <Ionicons name="people-outline" size={20} color="#FFFFFF" />
        <ThemedText style={styles.drawerToggleText}>
          {nearbyUsers.length} Nearby
        </ThemedText>
      </TouchableOpacity>

      {/* Nearby Walkers Drawer */}
      <Animated.View
        style={[
          styles.drawer,
          {
            backgroundColor: cardBackground,
            borderColor: cardBorder,
            transform: [{ translateY: drawerTranslateY }],
          },
        ]}>
        <View style={styles.drawerHeader}>
          <ThemedText style={[styles.drawerTitle, { color: colors.text }]}>
            Nearby Walkers
          </ThemedText>
          <TouchableOpacity onPress={() => setShowDrawer(false)}>
            <Ionicons name="chevron-down" size={24} color={colors.icon} />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.drawerContent}>
          {nearbyUsers.length === 0 ? (
            <ThemedText style={[styles.emptyText, { color: colors.icon }]}>
              No nearby walkers found
            </ThemedText>
          ) : (
            nearbyUsers.map((user) => (
              <TouchableOpacity
                key={user.id}
                style={[styles.walkerRow, { borderColor: cardBorder }]}
                onPress={() => handleUserMarkerPress(user)}>
                {user.imageUrl ? (
                  <Image source={{ uri: user.imageUrl }} style={styles.walkerAvatar} contentFit="cover" />
                ) : (
                  <View style={[styles.walkerAvatarPlaceholder, { backgroundColor: colors.tint + '20' }]}>
                    <Ionicons name="person" size={20} color={colors.tint} />
                  </View>
                )}
                <View style={styles.walkerInfo}>
                  <ThemedText style={[styles.walkerName, { color: colors.text }]}>
                    {user.name}
                  </ThemedText>
                  <ThemedText style={[styles.walkerDetails, { color: colors.icon }]}>
                    {user.major} • {user.walkStyle} • {user.distance.toFixed(1)} mi
                  </ThemedText>
                  <ThemedText style={[styles.walkerDestination, { color: colors.icon }]}>
                    → {user.destination}
                  </ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.icon} />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </Animated.View>

      {/* Profile Preview Modal */}
      <Modal
        visible={showProfileModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowProfileModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.profileModal, { backgroundColor: colors.background }]}>
            {selectedUser && (
              <>
                <View style={styles.profileHeader}>
                  {selectedUser.imageUrl ? (
                    <Image
                      source={{ uri: selectedUser.imageUrl }}
                      style={styles.profileImage}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={[styles.profileImagePlaceholder, { backgroundColor: colors.tint + '20' }]}>
                      <Ionicons name="person" size={40} color={colors.tint} />
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowProfileModal(false)}>
                    <Ionicons name="close" size={24} color={colors.icon} />
                  </TouchableOpacity>
                </View>

                <ThemedText style={[styles.profileName, { color: colors.text }]}>
                  {selectedUser.name}
                </ThemedText>
                <ThemedText style={[styles.profileDetails, { color: colors.icon }]}>
                  {selectedUser.major} • {selectedUser.year}
                </ThemedText>

                <View style={[styles.walkingStyleBadge, { backgroundColor: colors.tint + '20' }]}>
                  <Ionicons name="footsteps-outline" size={16} color={colors.tint} />
                  <ThemedText style={[styles.walkingStyleText, { color: colors.tint }]}>
                    {selectedUser.walkStyle} Walker
                  </ThemedText>
                </View>

                <View style={styles.destinationInfo}>
                  <Ionicons name="location-outline" size={18} color={colors.icon} />
                  <ThemedText style={[styles.destinationText, { color: colors.icon }]}>
                    Heading to {selectedUser.destination}
                  </ThemedText>
                </View>

                <View style={styles.distanceInfo}>
                  <Ionicons name="navigate-outline" size={18} color={colors.icon} />
                  <ThemedText style={[styles.distanceText, { color: colors.icon }]}>
                    {selectedUser.distance.toFixed(1)} miles away
                  </ThemedText>
                </View>

                <TouchableOpacity
                  style={[styles.requestButton, { backgroundColor: colors.tint }]}
                  onPress={() => handleRequestWalk(selectedUser)}>
                  <Ionicons name="hand-left-outline" size={20} color="#FFFFFF" />
                  <ThemedText style={styles.requestButtonText}>Request to Walk</ThemedText>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    marginTop: 100,
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  searchContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 80,
    left: 16,
    right: 16,
    maxHeight: 200,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  suggestionText: {
    fontSize: 15,
  },
  filterButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  drawerToggle: {
    position: 'absolute',
    bottom: 20,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  drawerToggleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  drawer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: SCREEN_HEIGHT * 0.5,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  drawerContent: {
    flex: 1,
  },
  walkerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  walkerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  walkerAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  walkerInfo: {
    flex: 1,
  },
  walkerName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  walkerDetails: {
    fontSize: 13,
    marginBottom: 2,
  },
  walkerDestination: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  emptyText: {
    textAlign: 'center',
    padding: 32,
    opacity: 0.7,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  profileModal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  profileHeader: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: 8,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileDetails: {
    fontSize: 15,
    marginBottom: 16,
  },
  walkingStyleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 16,
  },
  walkingStyleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  destinationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  destinationText: {
    fontSize: 14,
  },
  distanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  distanceText: {
    fontSize: 14,
  },
  requestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
  },
  requestButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
