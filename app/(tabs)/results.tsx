import { useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Project } from '../../types';
import { getProject } from '../../lib/storage';
import HeatMapOverlay from '../../components/HeatMapOverlay';

export default function ResultsScreen() {
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [opacity, setOpacity] = useState(0.6);
  const [showOverlay, setShowOverlay] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (projectId) {
        getProject(projectId).then(setProject);
      }
    }, [projectId])
  );

  if (!project || !project.heatMap || !project.photoUri) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyTitle}>Heat Map Results</Text>
        <Text style={styles.emptyText}>
          {!projectId
            ? 'Select a project from the Projects tab to view its heat map.'
            : 'This project does not have a heat map yet. Complete the scan first.'}
        </Text>

        {/* Demo section */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>How it works</Text>
          <Text style={styles.demoStep}>1. Take a reference photo of the area</Text>
          <Text style={styles.demoStep}>2. Record video scanning a dB meter across the area</Text>
          <Text style={styles.demoStep}>3. App reads dB values and tracks meter position</Text>
          <Text style={styles.demoStep}>4. Heat map shows sound levels: green=quiet, red=loud</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: project.photoUri }} style={styles.photo} resizeMode="contain" />
        {showOverlay && project.heatMap && (
          <HeatMapOverlay heatMap={project.heatMap} opacity={opacity} />
        )}
      </View>

      <View style={styles.controls}>
        <View style={styles.legend}>
          <View style={[styles.legendDot, { backgroundColor: '#00ff00' }]} />
          <Text style={styles.legendText}>{project.heatMap.minDb} dB</Text>
          <View style={[styles.legendDot, { backgroundColor: '#ffff00' }]} />
          <Text style={styles.legendText}>
            {Math.round((project.heatMap.minDb + project.heatMap.maxDb) / 2)} dB
          </Text>
          <View style={[styles.legendDot, { backgroundColor: '#ff0000' }]} />
          <Text style={styles.legendText}>{project.heatMap.maxDb} dB</Text>
        </View>

        <View style={styles.opacityRow}>
          <Text style={styles.label}>Overlay</Text>
          <Pressable
            style={styles.toggleBtn}
            onPress={() => setShowOverlay(!showOverlay)}
          >
            <Text style={styles.toggleText}>{showOverlay ? 'ON' : 'OFF'}</Text>
          </Pressable>
        </View>

        <View style={styles.opacityRow}>
          <Text style={styles.label}>Opacity</Text>
          <View style={styles.opacityBtns}>
            {[0.3, 0.5, 0.7, 0.9].map((val) => (
              <Pressable
                key={val}
                style={[styles.opacityBtn, opacity === val && styles.opacityActive]}
                onPress={() => setOpacity(val)}
              >
                <Text style={styles.opacityBtnText}>{Math.round(val * 100)}%</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.readingCount}>
          {project.readings.length} data points collected
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#16213e' },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 40,
  },
  emptyText: {
    color: '#8899aa',
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 30,
    fontSize: 14,
  },
  demoBox: {
    margin: 20,
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  demoTitle: { color: '#e94560', fontSize: 16, fontWeight: '600', marginBottom: 12 },
  demoStep: { color: '#aab', fontSize: 14, marginBottom: 8, paddingLeft: 4 },
  imageContainer: { flex: 1, position: 'relative' },
  photo: { flex: 1 },
  controls: {
    backgroundColor: '#1a1a2e',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  legendDot: { width: 14, height: 14, borderRadius: 7 },
  legendText: { color: '#aab', fontSize: 12 },
  opacityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: { color: '#fff', fontSize: 14 },
  toggleBtn: {
    backgroundColor: '#0f3460',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  opacityBtns: { flexDirection: 'row', gap: 6 },
  opacityBtn: {
    backgroundColor: '#0f3460',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  opacityActive: { backgroundColor: '#e94560' },
  opacityBtnText: { color: '#fff', fontSize: 12 },
  readingCount: { color: '#556677', fontSize: 12, textAlign: 'center', marginTop: 8 },
});
