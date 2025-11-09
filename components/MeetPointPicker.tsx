import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { suggestMeetPoints } from '@/lib/geo';

interface MeetPoint {
  lat: number;
  lng: number;
  name: string;
}

interface MeetPointPickerProps {
  destination: { lat: number; lng: number };
  selected?: MeetPoint;
  onSelect: (point: MeetPoint) => void;
}

export function MeetPointPicker({ destination, selected, onSelect }: MeetPointPickerProps) {
  const suggestions = suggestMeetPoints(destination);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Choose Meet Point
      </ThemedText>
      {suggestions.map((point, index) => {
        const isSelected = selected && selected.lat === point.lat && selected.lng === point.lng;
        return (
          <TouchableOpacity
            key={index}
            style={[styles.pointButton, isSelected && styles.pointButtonSelected]}
            onPress={() => onSelect(point)}>
            <ThemedText style={isSelected ? styles.pointTextSelected : styles.pointText}>
              {point.name}
            </ThemedText>
          </TouchableOpacity>
        );
      })}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    marginVertical: 8,
  },
  title: {
    marginBottom: 12,
  },
  pointButton: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  pointButtonSelected: {
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
    borderColor: '#0a7ea4',
  },
  pointText: {
    fontSize: 16,
  },
  pointTextSelected: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0a7ea4',
  },
});

