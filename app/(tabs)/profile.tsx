import { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Alert, Modal, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/hooks/use-auth';
import { useUser, useUpdateUser } from '@/hooks/use-users';
import { signOut } from '@/lib/auth';
import { showToast } from '@/lib/toast';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const { user, loading: authLoading } = useAuth();
  const { data: userDoc, isLoading, error } = useUser(user?.uid || null);
  const updateUser = useUpdateUser();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const [displayName, setDisplayName] = useState('');
  const [major, setMajor] = useState('');
  const [year, setYear] = useState('');
  const [bio, setBio] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [activities, setActivities] = useState<string[]>([]);
  const [newActivity, setNewActivity] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [saving, setSaving] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  
  const yearOptions = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate', 'Other'];

  // Initialize form when user data loads
  useEffect(() => {
    if (hasInitialized) return;
    
    if (userDoc) {
      setDisplayName(userDoc.displayName || '');
      setMajor(userDoc.major || '');
      setYear(userDoc.year || '');
      setBio(userDoc.bio || '');
      setInstagramHandle(userDoc.instagramHandle || '');
      setActivities(userDoc.activities || []);
      setProfilePicture(userDoc.profilePicture || '');
      setHasInitialized(true);
    } else if (user?.uid) {
      setDisplayName('');
      setMajor('');
      setYear('');
      setBio('');
      setInstagramHandle('');
      setActivities([]);
      setProfilePicture('');
      setHasInitialized(true);
    }
  }, [userDoc, user?.uid, hasInitialized]);

  // Fallback initialization
  useEffect(() => {
    if (!hasInitialized && user?.uid) {
      const timeout = setTimeout(() => {
        if (!hasInitialized) {
          setDisplayName('');
          setMajor('');
          setYear('');
          setBio('');
          setInstagramHandle('');
          setActivities([]);
          setProfilePicture('');
          setHasInitialized(true);
        }
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [user?.uid, hasInitialized]);

  const handleSave = async () => {
    if (!user?.uid) return;

    setSaving(true);
    try {
      if (!userDoc) {
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email || '',
          domain: 'ucla.edu',
          displayName: displayName || undefined,
          major: major || undefined,
          year: year || undefined,
          bio: bio || undefined,
          instagramHandle: instagramHandle || undefined,
          activities: activities.length > 0 ? activities : undefined,
          profilePicture: profilePicture || undefined,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          stats: {
            requests90d: 0,
            completed90d: 0,
          },
          popScore: 40,
          popBand: 'C' as const,
        });
      } else {
        await updateUser.mutateAsync({
          uid: user.uid,
          data: {
            displayName: displayName || undefined,
            major: major || undefined,
            year: year || undefined,
            bio: bio || undefined,
            instagramHandle: instagramHandle || undefined,
            activities: activities.length > 0 ? activities : undefined,
            profilePicture: profilePicture || undefined,
          },
        });
      }
      showToast('Profile saved!', 'success');
    } catch (error) {
      console.error('Save failed:', error);
      showToast('Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddActivity = () => {
    if (newActivity.trim() && !activities.includes(newActivity.trim())) {
      setActivities([...activities, newActivity.trim()]);
      setNewActivity('');
    }
  };

  const handleRemoveActivity = (activity: string) => {
    setActivities(activities.filter(a => a !== activity));
  };

  const handlePickImage = async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof document !== 'undefined') {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = (e: any) => {
            const file = e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (event) => {
                const result = event.target?.result as string;
                setProfilePicture(result);
                showToast('Profile picture selected! Click Save to upload.', 'success');
              };
              reader.readAsDataURL(file);
            }
          };
          input.click();
        }
        return;
      }

      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions to upload a photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfilePicture(result.assets[0].uri);
        showToast('Profile picture selected! Click Save to upload.', 'success');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      showToast('Failed to pick image', 'error');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera permissions to take a photo.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfilePicture(result.assets[0].uri);
        showToast('Profile picture taken! Click Save to upload.', 'success');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      showToast('Failed to take photo', 'error');
    }
  };

  const showImagePickerOptions = () => {
    if (Platform.OS === 'web') {
      handlePickImage();
    } else {
      Alert.alert(
        'Select Profile Picture',
        'Choose an option',
        [
          { text: 'Camera', onPress: handleTakePhoto },
          { text: 'Photo Library', onPress: handlePickImage },
          { text: 'Cancel', style: 'cancel' },
        ],
        { cancelable: true }
      );
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/auth');
      showToast('Signed out successfully', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to sign out', 'error');
    }
  };

  if (authLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" color={colors.tint} style={styles.loader} />
        <ThemedText style={styles.loadingText}>Loading profile...</ThemedText>
      </ThemedView>
    );
  }

  if (!user) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.loadingText}>Please sign in to view your profile</ThemedText>
      </ThemedView>
    );
  }

  const cardBackground = isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        
        {/* Profile Banner with Gradient Background */}
        <View style={styles.bannerContainer}>
          <LinearGradient
            colors={isDark ? ['#0a7ea4', '#06526C'] : ['#0a7ea4', '#1AA4F6']}
            style={styles.bannerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          {profilePicture && (
            <Image
              source={{ uri: profilePicture }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              blurRadius={20}
            />
          )}
          <View style={styles.bannerOverlay} />
          
          {/* Profile Picture - Centered and Overlapping */}
          <View style={styles.profilePictureWrapper}>
            <View style={styles.profilePictureContainer}>
              {profilePicture ? (
                <Image
                  source={{ uri: profilePicture }}
                  style={styles.profilePicture}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <View style={[styles.profilePicturePlaceholder, { backgroundColor: colors.tint + '30' }]}>
                  <Ionicons name="person" size={50} color="#fff" />
                </View>
              )}
              <TouchableOpacity
                style={[styles.editPictureButton, { backgroundColor: colors.tint || '#0a7ea4' }]}
                onPress={showImagePickerOptions}
                activeOpacity={0.8}>
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            {/* Name and Email */}
            <TextInput
              style={[styles.nameInput, { color: '#fff' }]}
              placeholder="Your name"
              placeholderTextColor="rgba(255, 255, 255, 0.7)"
              value={displayName}
              onChangeText={setDisplayName}
              placeholderText="Enter your name"
            />
            <ThemedText style={[styles.email, { color: 'rgba(255, 255, 255, 0.9)' }]}>
              {userDoc?.email || user?.email}
            </ThemedText>
          </View>
        </View>

        {/* Stats Cards - Stylized Badges with Icons */}
        <View style={styles.statsSection}>
          <View style={[styles.statCard, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
            <View style={[styles.statBadge, { backgroundColor: (colors.tint || '#0a7ea4') + '20' }]}>
              <Ionicons name="location-outline" size={26} color={colors.tint || '#0a7ea4'} />
            </View>
            <ThemedText style={[styles.statValue, { color: colors.text }]}>{userDoc?.stats?.completed90d ?? 0}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Walks</ThemedText>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
            <View style={[styles.statBadge, { backgroundColor: (colors.tint || '#0a7ea4') + '20' }]}>
              <Ionicons name="trophy-outline" size={26} color={colors.tint || '#0a7ea4'} />
            </View>
            <ThemedText style={[styles.statValue, { color: colors.text }]}>{userDoc?.popBand ?? 'C'}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Band</ThemedText>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
            <View style={[styles.statBadge, { backgroundColor: (colors.tint || '#0a7ea4') + '20' }]}>
              <Ionicons name="star-outline" size={26} color={colors.tint || '#0a7ea4'} />
            </View>
            <ThemedText style={[styles.statValue, { color: colors.text }]}>{userDoc?.popScore ?? 40}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Score</ThemedText>
          </View>
        </View>

        {/* Bio Card with Icon */}
        <View style={[styles.card, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="document-text-outline" size={22} color={colors.tint || '#0a7ea4'} />
            <ThemedText style={[styles.cardTitle, { color: colors.text }]}>Bio</ThemedText>
          </View>
          <TextInput
            style={[styles.bioInput, { color: colors.text }]}
            placeholder="Tell us about yourself..."
            placeholderTextColor={colors.icon}
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Academic Info Card with Icon */}
        <View style={[styles.card, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="school-outline" size={22} color={colors.tint || '#0a7ea4'} />
            <ThemedText style={[styles.cardTitle, { color: colors.text }]}>Academic Info</ThemedText>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="book-outline" size={14} color={colors.icon} />
                <ThemedText style={[styles.label, { color: colors.icon }]}>Major</ThemedText>
              </View>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: cardBorder }]}
                placeholder="e.g., Computer Science"
                placeholderTextColor={colors.icon}
                value={major}
                onChangeText={setMajor}
              />
            </View>
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="calendar-outline" size={14} color={colors.icon} />
                <ThemedText style={[styles.label, { color: colors.icon }]}>Year</ThemedText>
              </View>
              <TouchableOpacity
                style={[styles.yearPickerButton, { backgroundColor: colors.background, borderColor: cardBorder }]}
                onPress={() => setShowYearPicker(true)}>
                <ThemedText style={[styles.yearPickerText, { color: year ? colors.text : colors.icon }]}>
                  {year || 'Select year...'}
                </ThemedText>
                <Ionicons name="chevron-down" size={18} color={colors.icon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Activities & Hobbies Card with Icon */}
        <View style={[styles.card, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="heart-outline" size={22} color={colors.tint || '#0a7ea4'} />
            <ThemedText style={[styles.cardTitle, { color: colors.text }]}>Activities & Hobbies</ThemedText>
          </View>
          <View style={styles.activitiesContainer}>
            {activities.map((activity, index) => (
              <View key={index} style={[styles.activityTag, { backgroundColor: (colors.tint || '#0a7ea4') + '20' }]}>
                <Ionicons name="pricetag-outline" size={14} color={colors.tint || '#0a7ea4'} style={{ marginRight: 4 }} />
                <ThemedText style={[styles.activityTagText, { color: colors.tint || '#0a7ea4' }]}>
                  {activity}
                </ThemedText>
                <TouchableOpacity
                  onPress={() => handleRemoveActivity(activity)}
                  style={styles.removeActivityButton}>
                  <Ionicons name="close-circle" size={18} color={colors.tint || '#0a7ea4'} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <View style={styles.addActivityContainer}>
            <TextInput
              style={[styles.addActivityInput, { backgroundColor: colors.background, color: colors.text, borderColor: cardBorder }]}
              placeholder="Add an activity..."
              placeholderTextColor={colors.icon}
              value={newActivity}
              onChangeText={setNewActivity}
              onSubmitEditing={handleAddActivity}
            />
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.tint || '#0a7ea4' }]}
              onPress={handleAddActivity}
              activeOpacity={0.8}>
              <Ionicons name="add" size={28} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Instagram Card with Icon */}
        <View style={[styles.card, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="logo-instagram" size={22} color={colors.tint || '#0a7ea4'} />
            <ThemedText style={[styles.cardTitle, { color: colors.text }]}>Instagram</ThemedText>
          </View>
          <View style={[styles.instagramInputContainer, { borderColor: cardBorder }]}>
            <Ionicons name="logo-instagram" size={22} color="#E4405F" style={styles.instagramIcon} />
            <TextInput
              style={[styles.instagramInput, { color: colors.text }]}
              placeholder="@username"
              placeholderTextColor={colors.icon}
              value={instagramHandle}
              onChangeText={setInstagramHandle}
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Sign Out Button with Icon */}
        <TouchableOpacity
          style={[styles.signOutButton, { borderColor: cardBorder, backgroundColor: cardBackground }]}
          onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={22} color="#dc3545" />
          <ThemedText style={[styles.signOutButtonText, { color: '#dc3545' }]}>Sign Out</ThemedText>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating Save Button with Icon */}
      <View style={styles.floatingSaveContainer}>
        <TouchableOpacity
          style={[styles.floatingSaveButton, { backgroundColor: colors.tint || '#0a7ea4' }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}>
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
              <ThemedText style={[styles.floatingSaveText, { color: '#FFFFFF' }]}>Save Changes</ThemedText>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Year Picker Modal */}
      <Modal
        visible={showYearPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowYearPicker(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setShowYearPicker(false)}
          />
          <View style={styles.modalContentWrapper}>
            <ThemedView style={[styles.modalContent, { backgroundColor: colors.background }]}>
              <View style={styles.modalHeader}>
                <Ionicons name="calendar-outline" size={24} color={colors.tint} />
                <ThemedText type="title" style={styles.modalTitle}>Select Year</ThemedText>
              </View>
              <ScrollView style={styles.yearOptionsList} showsVerticalScrollIndicator={false}>
                {yearOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.yearOption,
                      year === option && { backgroundColor: colors.tint + '20' },
                    ]}
                    onPress={() => {
                      setYear(option);
                      setShowYearPicker(false);
                    }}>
                    <ThemedText
                      style={[
                        styles.yearOptionText,
                        { color: colors.text },
                        year === option && { color: colors.tint, fontWeight: '600' },
                      ]}>
                      {option}
                    </ThemedText>
                    {year === option && (
                      <Ionicons name="checkmark-circle" size={22} color={colors.tint} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={[styles.modalCloseButton, { borderColor: cardBorder }]}
                onPress={() => setShowYearPicker(false)}>
                <Ionicons name="close" size={18} color={colors.text} style={{ marginRight: 6 }} />
                <ThemedText style={{ color: colors.text }}>Cancel</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Space for floating button
  },
  // Banner Section
  bannerContainer: {
    height: 200,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  bannerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  profilePictureWrapper: {
    position: 'absolute',
    bottom: -60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  profilePictureContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
  },
  profilePicturePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  editPictureButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
    minWidth: 200,
  },
  email: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.9,
  },
  // Stats Section
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 80,
    marginBottom: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  // Card Styles
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  // Bio
  bioInput: {
    fontSize: 15,
    lineHeight: 22,
    minHeight: 100,
    padding: 0,
  },
  // Academic Info
  infoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    minHeight: 48,
  },
  yearPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    minHeight: 48,
  },
  yearPickerText: {
    fontSize: 15,
    flex: 1,
  },
  // Activities
  activitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  activityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activityTagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  removeActivityButton: {
    marginLeft: 6,
  },
  addActivityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  addActivityInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    minWidth: 56,
    minHeight: 56,
  },
  // Instagram
  instagramInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  instagramIcon: {
    marginRight: 10,
  },
  instagramInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
  },
  // Sign Out
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
    minHeight: 48,
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  // Floating Save Button
  floatingSaveContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    backgroundColor: 'transparent',
  },
  floatingSaveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  floatingSaveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContentWrapper: {
    width: '100%',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
    justifyContent: 'center',
  },
  modalTitle: {
    textAlign: 'center',
  },
  yearOptionsList: {
    maxHeight: 300,
  },
  yearOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  yearOptionText: {
    fontSize: 16,
  },
  modalCloseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  // Loading
  loader: {
    marginTop: 100,
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  bottomSpacer: {
    height: 20,
  },
});
