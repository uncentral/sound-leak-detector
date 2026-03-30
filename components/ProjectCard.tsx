import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Project } from '../types';

interface Props {
  project: Project;
  onPress: () => void;
  onLongPress?: () => void;
}

const statusLabels: Record<string, string> = {
  photo: 'Take Photo',
  video: 'Record Video',
  calibrating: 'Calibrate',
  processing: 'Processing...',
  done: 'Complete',
};

export default function ProjectCard({ project, onPress, onLongPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress} onLongPress={onLongPress}>
      <View style={styles.header}>
        <Text style={styles.title}>{project.name}</Text>
        <View style={[styles.badge, project.status === 'done' && styles.doneBadge]}>
          <Text style={styles.badgeText}>
            {statusLabels[project.status] || project.status}
          </Text>
        </View>
      </View>
      <Text style={styles.date}>{new Date(project.updatedAt).toLocaleDateString()}</Text>
      {project.readings.length > 0 && (
        <Text style={styles.info}>{project.readings.length} readings collected</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '600', color: '#fff', flex: 1 },
  badge: {
    backgroundColor: '#0f3460',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  doneBadge: { backgroundColor: '#2d6a4f' },
  badgeText: { color: '#fff', fontSize: 12 },
  date: { color: '#556677', fontSize: 12, marginTop: 6 },
  info: { color: '#8899aa', fontSize: 12, marginTop: 4 },
});
