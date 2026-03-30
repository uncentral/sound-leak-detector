import { useState } from 'react';
import {
  GestureResponderEvent,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CalibrationPoint } from '../types';

interface Props {
  photoUri: string;
  videoFrameUri: string;
  onCalibrationComplete: (points: CalibrationPoint[]) => void;
}

/**
 * Calibration guide that lets users mark matching points between
 * the reference photo and a video frame.
 *
 * Users tap on matching locations in both images to create
 * calibration point pairs. At least 3 pairs are needed for
 * affine transformation mapping.
 */
export default function CalibrationGuide({
  photoUri,
  videoFrameUri,
  onCalibrationComplete,
}: Props) {
  const [points, setPoints] = useState<CalibrationPoint[]>([]);
  const [activeImage, setActiveImage] = useState<'video' | 'photo'>('video');
  const [pendingVideoPoint, setPendingVideoPoint] = useState<{
    x: number;
    y: number;
  } | null>(null);

  function handleImageTap(event: GestureResponderEvent, imageType: 'video' | 'photo') {
    const { locationX, locationY } = event.nativeEvent;
    // These would need to be normalized based on image dimensions
    // For now, use approximate normalized coordinates
    const x = locationX / 300; // placeholder image width
    const y = locationY / 400; // placeholder image height

    if (imageType === 'video') {
      setPendingVideoPoint({ x, y });
      setActiveImage('photo');
    } else if (pendingVideoPoint) {
      const newPoint: CalibrationPoint = {
        videoX: pendingVideoPoint.x,
        videoY: pendingVideoPoint.y,
        photoX: x,
        photoY: y,
      };
      const updated = [...points, newPoint];
      setPoints(updated);
      setPendingVideoPoint(null);
      setActiveImage('video');
    }
  }

  const canComplete = points.length >= 3;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Calibration</Text>
      <Text style={styles.instruction}>
        {activeImage === 'video'
          ? `Tap a landmark on the VIDEO frame (${points.length}/3+ points)`
          : 'Now tap the SAME spot on the PHOTO'}
      </Text>

      <View style={styles.imagesRow}>
        <Pressable
          style={[styles.imageBox, activeImage === 'video' && styles.activeBox]}
          onPress={(e) => handleImageTap(e, 'video')}
        >
          <Text style={styles.imageLabel}>Video Frame</Text>
          <Image source={{ uri: videoFrameUri }} style={styles.image} resizeMode="contain" />
          {points.map((p, i) => (
            <View
              key={`v${i}`}
              style={[
                styles.marker,
                { left: `${p.videoX * 100}%`, top: `${p.videoY * 100}%` },
              ]}
            >
              <Text style={styles.markerText}>{i + 1}</Text>
            </View>
          ))}
        </Pressable>

        <Pressable
          style={[styles.imageBox, activeImage === 'photo' && styles.activeBox]}
          onPress={(e) => handleImageTap(e, 'photo')}
        >
          <Text style={styles.imageLabel}>Reference Photo</Text>
          <Image source={{ uri: photoUri }} style={styles.image} resizeMode="contain" />
          {points.map((p, i) => (
            <View
              key={`p${i}`}
              style={[
                styles.marker,
                { left: `${p.photoX * 100}%`, top: `${p.photoY * 100}%` },
              ]}
            >
              <Text style={styles.markerText}>{i + 1}</Text>
            </View>
          ))}
        </Pressable>
      </View>

      <View style={styles.actions}>
        {points.length > 0 && (
          <Pressable
            style={styles.undoBtn}
            onPress={() => setPoints(points.slice(0, -1))}
          >
            <Text style={styles.btnText}>Undo Last</Text>
          </Pressable>
        )}
        {canComplete && (
          <Pressable
            style={styles.doneBtn}
            onPress={() => onCalibrationComplete(points)}
          >
            <Text style={styles.btnText}>Done ({points.length} points)</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#16213e', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  instruction: { color: '#e94560', fontSize: 14, marginBottom: 16 },
  imagesRow: { flex: 1, gap: 10 },
  imageBox: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#0f3460',
    position: 'relative',
  },
  activeBox: { borderColor: '#e94560' },
  imageLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    padding: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  image: { flex: 1 },
  marker: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -12,
    marginTop: -12,
  },
  markerText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  undoBtn: {
    backgroundColor: '#0f3460',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  doneBtn: {
    flex: 1,
    backgroundColor: '#e94560',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '600' },
});
