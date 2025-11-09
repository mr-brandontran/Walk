import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { UserDoc } from '@/lib/firestore';

interface CandidateCardProps {
  user: UserDoc;
  onAccept: () => void;
  onReject: () => void;
}

export function CandidateCard({ user, onAccept, onReject }: CandidateCardProps) {
  return (
    <ThemedView style={styles.card}>
      <ThemedText type="defaultSemiBold" style={styles.name}>
        {user.displayName || user.email.split('@')[0]}
      </ThemedText>
      {user.major && (
        <ThemedText style={styles.detail}>Major: {user.major}</ThemedText>
      )}
      {user.year && (
        <ThemedText style={styles.detail}>Year: {user.year}</ThemedText>
      )}
      <ThemedText style={styles.trust}>
        Trust Score: {user.trustScore?.toFixed(1) || 'N/A'}
      </ThemedText>
      
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.button, styles.rejectButton]} onPress={onReject}>
          <ThemedText style={styles.buttonText}>Pass</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.acceptButton]} onPress={onAccept}>
          <ThemedText style={[styles.buttonText, styles.acceptButtonText]}>Walk Together</ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  name: {
    fontSize: 18,
    marginBottom: 8,
  },
  detail: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  trust: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 8,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  acceptButton: {
    backgroundColor: '#0a7ea4',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  acceptButtonText: {
    color: '#fff',
  },
});

