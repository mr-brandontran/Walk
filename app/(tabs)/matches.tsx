import { useState, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Modal, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { showToast } from '@/lib/toast';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Types
interface MatchUser {
  id: string;
  name: string;
  major: string;
  year: string;
  bio: string;
  imageUrl?: string;
  walkCount: number;
  isFriend: boolean;
  lastWalkDate: string;
  badges?: string[];
  walkingStyle?: string;
}

// Mock Data - Matches (recent walks)
const mockMatches: MatchUser[] = [
  {
    id: '1',
    name: 'Alex Chen',
    major: 'Computer Science',
    year: 'Junior',
    bio: 'Fast walker, loves music 🎵',
    imageUrl: undefined,
    walkCount: 3,
    isFriend: false,
    lastWalkDate: '2 days ago',
    badges: ['Same Dorm'],
    walkingStyle: 'Fast walker, loves music',
  },
  {
    id: '2',
    name: 'Jordan Martinez',
    major: 'Business Economics',
    year: 'Sophomore',
    bio: 'Casual stroller, always on time ⏰',
    imageUrl: undefined,
    walkCount: 1,
    isFriend: false,
    lastWalkDate: '1 week ago',
    badges: ['Verified UCLA'],
    walkingStyle: 'Casual stroller',
  },
  {
    id: '3',
    name: 'Sam Taylor',
    major: 'Psychology',
    year: 'Senior',
    bio: 'Morning walk enthusiast ☀️',
    imageUrl: undefined,
    walkCount: 5,
    isFriend: true,
    lastWalkDate: '3 days ago',
    badges: ['3 walks together'],
    walkingStyle: 'Morning walker',
  },
];

// Mock Data - Friends (multiple walks)
const mockFriends: MatchUser[] = [
  {
    id: '3',
    name: 'Sam Taylor',
    major: 'Psychology',
    year: 'Senior',
    bio: 'Morning walk enthusiast ☀️',
    imageUrl: undefined,
    walkCount: 5,
    isFriend: true,
    lastWalkDate: '3 days ago',
    badges: ['5 walks together'],
    walkingStyle: 'Morning walker',
  },
  {
    id: '4',
    name: 'Morgan Lee',
    major: 'Biology',
    year: 'Junior',
    bio: 'Evening walker, great conversation 🗣️',
    imageUrl: undefined,
    walkCount: 8,
    isFriend: true,
    lastWalkDate: '1 day ago',
    badges: ['8 walks together', 'Same Dorm'],
    walkingStyle: 'Evening walker',
  },
  {
    id: '5',
    name: 'Casey Johnson',
    major: 'Engineering',
    year: 'Graduate',
    bio: 'Quick pace, always punctual ⚡',
    imageUrl: undefined,
    walkCount: 12,
    isFriend: true,
    lastWalkDate: '5 days ago',
    badges: ['12 walks together'],
    walkingStyle: 'Quick pace',
  },
];

// Suggested Friends (people with similar patterns)
const mockSuggested: MatchUser[] = [
  {
    id: '6',
    name: 'Riley Kim',
    major: 'Communications',
    year: 'Sophomore',
    bio: 'Similar walking schedule 📅',
    imageUrl: undefined,
    walkCount: 0,
    isFriend: false,
    lastWalkDate: 'Never',
    badges: ['Similar schedule'],
    walkingStyle: 'Regular walker',
  },
];

type TabType = 'matches' | 'friends';

export default function MatchesScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('matches');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'walks' | 'nearby'>('recent');
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<MatchUser | null>(null);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const cardBackground = isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';

  // Get data based on active tab
  const data = activeTab === 'matches' ? mockMatches : mockFriends;

  // Filter and sort data
  const filteredData = useMemo(() => {
    let filtered = data.filter((user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.major.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort
    if (sortBy === 'recent') {
      filtered.sort((a, b) => {
        const aDays = parseInt(a.lastWalkDate) || 999;
        const bDays = parseInt(b.lastWalkDate) || 999;
        return aDays - bDays;
      });
    } else if (sortBy === 'walks') {
      filtered.sort((a, b) => b.walkCount - a.walkCount);
    }

    return filtered;
  }, [data, searchQuery, sortBy]);

  const handleWave = (user: MatchUser) => {
    showToast(`👋 You waved at ${user.name}!`, 'success');
  };

  const handleMessage = (user: MatchUser) => {
    setSelectedUser(user);
    setShowMessageModal(true);
  };

  const handleCloseMessage = () => {
    setShowMessageModal(false);
    setSelectedUser(null);
  };

  // Activity Recap Widget
  const activityRecap = {
    walksThisWeek: 4,
    newMatches: 2,
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with Activity Recap */}
      <View style={styles.header}>
        <ThemedText type="title" style={[styles.headerTitle, { color: colors.text }]}>
          Matches & Friends
        </ThemedText>
        <View style={[styles.activityRecap, { backgroundColor: colors.tint + '15', borderColor: colors.tint + '30' }]}>
          <Ionicons name="people-outline" size={18} color={colors.tint} />
          <ThemedText style={[styles.activityText, { color: colors.tint }]}>
            You walked with {activityRecap.walksThisWeek} people this week 👣
          </ThemedText>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'matches' && [styles.activeTab, { backgroundColor: colors.tint }],
          ]}
          onPress={() => setActiveTab('matches')}>
          <Ionicons
            name="people-outline"
            size={20}
            color={activeTab === 'matches' ? '#FFFFFF' : colors.icon}
          />
          <ThemedText
            style={[
              styles.tabText,
              { color: activeTab === 'matches' ? '#FFFFFF' : colors.icon },
            ]}>
            Matches
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'friends' && [styles.activeTab, { backgroundColor: colors.tint }],
          ]}
          onPress={() => setActiveTab('friends')}>
          <Ionicons
            name="heart-outline"
            size={20}
            color={activeTab === 'friends' ? '#FFFFFF' : colors.icon}
          />
          <ThemedText
            style={[
              styles.tabText,
              { color: activeTab === 'friends' ? '#FFFFFF' : colors.icon },
            ]}>
            Friends
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Search and Filter Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <Ionicons name="search-outline" size={20} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search by name or major..."
            placeholderTextColor={colors.icon}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterButton, { backgroundColor: cardBackground, borderColor: cardBorder }]}
          onPress={() => {
            const options: ('recent' | 'walks' | 'nearby')[] = ['recent', 'walks', 'nearby'];
            const currentIndex = options.indexOf(sortBy);
            setSortBy(options[(currentIndex + 1) % options.length]);
          }}>
          <Ionicons name="options-outline" size={18} color={colors.icon} />
        </TouchableOpacity>
      </View>

      {/* Sort Indicator */}
      {sortBy !== 'recent' && (
        <View style={styles.sortIndicator}>
          <ThemedText style={[styles.sortText, { color: colors.icon }]}>
            Sorted by: {sortBy === 'walks' ? 'Most walks together' : 'Nearby'}
          </ThemedText>
        </View>
      )}

      {/* Matches/Friends List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {filteredData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color={colors.icon} />
            <ThemedText style={[styles.emptyText, { color: colors.icon }]}>
              No {activeTab === 'matches' ? 'matches' : 'friends'} found
            </ThemedText>
          </View>
        ) : (
          filteredData.map((user, index) => (
            <MatchCard
              key={user.id}
              user={user}
              onWave={() => handleWave(user)}
              onMessage={() => handleMessage(user)}
              cardBackground={cardBackground}
              cardBorder={cardBorder}
              colors={colors}
              index={index}
            />
          ))
        )}

        {/* Suggested Friends Section (only on Friends tab) */}
        {activeTab === 'friends' && (
          <View style={styles.suggestedSection}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              Suggested Friends
            </ThemedText>
            <ThemedText style={[styles.sectionSubtitle, { color: colors.icon }]}>
              People with similar walking patterns
            </ThemedText>
            {mockSuggested.map((user, index) => (
              <MatchCard
                key={user.id}
                user={user}
                onWave={() => handleWave(user)}
                onMessage={() => handleMessage(user)}
                cardBackground={cardBackground}
                cardBorder={cardBorder}
                colors={colors}
                index={index + filteredData.length}
                isSuggested
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Message Modal */}
      <Modal
        visible={showMessageModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseMessage}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="title" style={[styles.modalTitle, { color: colors.text }]}>
                Message {selectedUser?.name}
              </ThemedText>
              <TouchableOpacity onPress={handleCloseMessage}>
                <Ionicons name="close" size={24} color={colors.icon} />
              </TouchableOpacity>
            </View>
            <View style={styles.chatPreview}>
              <ThemedText style={[styles.chatText, { color: colors.icon }]}>
                Chat feature coming soon! 💬
              </ThemedText>
              <ThemedText style={[styles.chatText, { color: colors.icon }]}>
                You'll be able to message {selectedUser?.name} here.
              </ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.tint }]}
              onPress={handleCloseMessage}>
              <ThemedText style={styles.modalButtonText}>Got it</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

// Match Card Component
interface MatchCardProps {
  user: MatchUser;
  onWave: () => void;
  onMessage: () => void;
  cardBackground: string;
  cardBorder: string;
  colors: any;
  index: number;
  isSuggested?: boolean;
}

function MatchCard({
  user,
  onWave,
  onMessage,
  cardBackground,
  cardBorder,
  colors,
  index,
  isSuggested = false,
}: MatchCardProps) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      style={[styles.card, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
      {/* Profile Section */}
      <View style={styles.cardHeader}>
        <View style={styles.profileSection}>
          {user.imageUrl ? (
            <Image source={{ uri: user.imageUrl }} style={styles.avatar} contentFit="cover" />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.tint + '20' }]}>
              <Ionicons name="person" size={32} color={colors.tint} />
            </View>
          )}
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <ThemedText style={[styles.name, { color: colors.text }]}>{user.name}</ThemedText>
              {user.badges?.includes('Verified UCLA') && (
                <Ionicons name="checkmark-circle" size={18} color={colors.tint} />
              )}
            </View>
            <ThemedText style={[styles.major, { color: colors.icon }]}>
              {user.major} • {user.year}
            </ThemedText>
            {user.walkingStyle && (
              <ThemedText style={[styles.walkingStyle, { color: colors.icon }]}>
                {user.walkingStyle}
              </ThemedText>
            )}
          </View>
        </View>
      </View>

      {/* Bio */}
      {user.bio && (
        <ThemedText style={[styles.bio, { color: colors.text }]}>{user.bio}</ThemedText>
      )}

      {/* Badges */}
      {user.badges && user.badges.length > 0 && (
        <View style={styles.badgesContainer}>
          {user.badges.map((badge, idx) => (
            <View key={idx} style={[styles.badge, { backgroundColor: colors.tint + '20' }]}>
              <ThemedText style={[styles.badgeText, { color: colors.tint }]}>{badge}</ThemedText>
            </View>
          ))}
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Ionicons name="footsteps-outline" size={16} color={colors.icon} />
          <ThemedText style={[styles.statText, { color: colors.icon }]}>
            {user.walkCount} {user.walkCount === 1 ? 'walk' : 'walks'}
          </ThemedText>
        </View>
        <ThemedText style={[styles.lastWalk, { color: colors.icon }]}>
          Last: {user.lastWalkDate}
        </ThemedText>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.waveButton, { backgroundColor: colors.tint + '20', borderColor: colors.tint }]}
          onPress={onWave}>
          <Ionicons name="hand-left-outline" size={20} color={colors.tint} />
          <ThemedText style={[styles.buttonText, { color: colors.tint }]}>Wave 👋</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.messageButton, { backgroundColor: colors.tint }]}
          onPress={onMessage}>
          <Ionicons name="chatbubble-outline" size={20} color="#FFFFFF" />
          <ThemedText style={styles.messageButtonText}>Message 💬</ThemedText>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  activityRecap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  activityText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  activeTab: {
    borderWidth: 0,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sortIndicator: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sortText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    opacity: 0.7,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    marginBottom: 12,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
  },
  major: {
    fontSize: 14,
    marginBottom: 2,
  },
  walkingStyle: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 2,
  },
  bio: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
  },
  lastWalk: {
    fontSize: 12,
    opacity: 0.7,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  waveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  messageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  messageButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  suggestedSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 16,
    opacity: 0.7,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  chatPreview: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  chatText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
