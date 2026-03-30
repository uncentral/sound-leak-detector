import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Project } from '../../types';
import { createProject, deleteProject, getProjects, saveProject } from '../../lib/storage';

export default function ProjectsScreen() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newName, setNewName] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadProjects();
    }, [])
  );

  async function loadProjects() {
    const all = await getProjects();
    setProjects(all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
  }

  async function handleCreate() {
    if (!newName.trim()) return;
    const project = createProject(newName.trim());
    await saveProject(project);
    setNewName('');
    setShowNewProject(false);
    router.push(`/project/${project.id}`);
  }

  async function handleDelete(id: string) {
    Alert.alert('Delete Project', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteProject(id);
          loadProjects();
        },
      },
    ]);
  }

  const statusLabels: Record<string, string> = {
    photo: 'Take Photo',
    video: 'Record Video',
    calibrating: 'Calibrate',
    processing: 'Processing...',
    done: 'Complete',
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sound Leak Detector</Text>
      <Text style={styles.subtitle}>
        Detect sound leaks by scanning with a dB meter
      </Text>

      {showNewProject ? (
        <View style={styles.newProject}>
          <TextInput
            style={styles.input}
            placeholder="Project name (e.g., Living Room Wall)"
            placeholderTextColor="#666"
            value={newName}
            onChangeText={setNewName}
            autoFocus
            onSubmitEditing={handleCreate}
          />
          <View style={styles.buttonRow}>
            <Pressable style={styles.cancelBtn} onPress={() => setShowNewProject(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.createBtn} onPress={handleCreate}>
              <Text style={styles.createText}>Create</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable style={styles.addBtn} onPress={() => setShowNewProject(true)}>
          <Text style={styles.addText}>+ New Scan Project</Text>
        </Pressable>
      )}

      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        style={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/project/${item.id}`)}
            onLongPress={() => handleDelete(item.id)}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <View style={[styles.statusBadge, item.status === 'done' && styles.doneBadge]}>
                <Text style={styles.statusText}>
                  {statusLabels[item.status] || item.status}
                </Text>
              </View>
            </View>
            <Text style={styles.cardDate}>
              {new Date(item.updatedAt).toLocaleDateString()}
            </Text>
            {item.readings.length > 0 && (
              <Text style={styles.cardInfo}>
                {item.readings.length} readings collected
              </Text>
            )}
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No projects yet. Tap "+ New Scan Project" to get started.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#16213e', padding: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 8 },
  subtitle: { fontSize: 14, color: '#8899aa', marginTop: 4, marginBottom: 20 },
  addBtn: {
    backgroundColor: '#e94560',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  addText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  newProject: { marginBottom: 16 },
  input: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  buttonRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cancelBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
  },
  cancelText: { color: '#888', fontSize: 14 },
  createBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#e94560',
    alignItems: 'center',
  },
  createText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  list: { flex: 1 },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#fff', flex: 1 },
  statusBadge: {
    backgroundColor: '#0f3460',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  doneBadge: { backgroundColor: '#2d6a4f' },
  statusText: { color: '#fff', fontSize: 12 },
  cardDate: { color: '#556677', fontSize: 12, marginTop: 6 },
  cardInfo: { color: '#8899aa', fontSize: 12, marginTop: 4 },
  emptyText: { color: '#556677', textAlign: 'center', marginTop: 40, fontSize: 14 },
});
