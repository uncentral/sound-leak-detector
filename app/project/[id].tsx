import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Project } from '../../types';
import { getProject, saveProject } from '../../lib/storage';
import { generateHeatMap } from '../../lib/heatmap';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (id) {
        getProject(id).then(setProject);
      }
    }, [id])
  );

  if (!project) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading...</Text>
      </View>
    );
  }

  const steps = [
    {
      key: 'photo',
      title: '1. Take Reference Photo',
      description: 'Capture or import a photo of the area you want to scan for sound leaks.',
      done: !!project.photoUri,
      action: () => router.push({ pathname: '/(tabs)/capture', params: { projectId: project.id } }),
    },
    {
      key: 'video',
      title: '2. Record dB Meter Scan',
      description:
        'Record video while slowly moving a dB meter on a stick across the area. Keep the meter display visible.',
      done: !!project.videoUri,
      action: () => router.push({ pathname: '/(tabs)/capture', params: { projectId: project.id } }),
    },
    {
      key: 'calibrate',
      title: '3. Calibrate Positions',
      description:
        'Mark at least 3 matching points between the video and photo to align coordinates.',
      done: project.calibrationPoints.length >= 3,
      action: () => {
        // TODO: Open calibration screen
      },
    },
    {
      key: 'process',
      title: '4. Process & Generate Heat Map',
      description:
        'The app will extract dB readings from the video, track positions, and generate a heat map overlay.',
      done: project.status === 'done',
      action: async () => {
        if (project.readings.length > 0) {
          const heatMap = generateHeatMap(project.readings);
          const updated = { ...project, heatMap, status: 'done' as const };
          await saveProject(updated);
          setProject(updated);
        }
      },
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{project.name}</Text>
      <Text style={styles.date}>
        Created {new Date(project.createdAt).toLocaleDateString()}
      </Text>

      {project.photoUri && (
        <Image source={{ uri: project.photoUri }} style={styles.thumbnail} resizeMode="cover" />
      )}

      <View style={styles.stepsContainer}>
        {steps.map((step, i) => (
          <Pressable
            key={step.key}
            style={[styles.step, step.done && styles.stepDone]}
            onPress={step.action}
          >
            <View style={styles.stepHeader}>
              <Text style={styles.stepCheck}>{step.done ? '✓' : (i + 1).toString()}</Text>
              <Text style={[styles.stepTitle, step.done && styles.stepTitleDone]}>
                {step.title}
              </Text>
            </View>
            <Text style={styles.stepDesc}>{step.description}</Text>
          </Pressable>
        ))}
      </View>

      {project.status === 'done' && (
        <Pressable
          style={styles.viewBtn}
          onPress={() =>
            router.push({ pathname: '/(tabs)/results', params: { projectId: project.id } })
          }
        >
          <Text style={styles.viewBtnText}>View Heat Map</Text>
        </Pressable>
      )}

      {/* Debug: show reading count */}
      {project.readings.length > 0 && (
        <Text style={styles.debugText}>
          {project.readings.length} dB readings | {project.calibrationPoints.length} calibration
          points
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#16213e', padding: 16 },
  loading: { color: '#888', textAlign: 'center', marginTop: 40 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  date: { color: '#556677', fontSize: 12, marginTop: 4, marginBottom: 16 },
  thumbnail: { height: 200, borderRadius: 12, marginBottom: 16 },
  stepsContainer: { gap: 10 },
  step: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  stepDone: { borderColor: '#2d6a4f' },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  stepCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0f3460',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  stepTitle: { fontSize: 15, fontWeight: '600', color: '#fff', flex: 1 },
  stepTitleDone: { color: '#4ade80' },
  stepDesc: { color: '#8899aa', fontSize: 13, paddingLeft: 38 },
  viewBtn: {
    backgroundColor: '#e94560',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  viewBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  debugText: { color: '#556677', fontSize: 12, textAlign: 'center', marginTop: 16, marginBottom: 40 },
});
