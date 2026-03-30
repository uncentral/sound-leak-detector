import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, Image, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function CaptureScreen() {
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<'photo' | 'video'>('photo');
  const [cameraRef, setCameraRef] = useState<CameraView | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Camera permission is required</Text>
        <Pressable style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </Pressable>
      </View>
    );
  }

  async function takePhoto() {
    if (!cameraRef) return;
    const photo = await cameraRef.takePictureAsync();
    if (photo) {
      setCapturedPhoto(photo.uri);
    }
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets.length > 0) {
      setCapturedPhoto(result.assets[0].uri);
    }
  }

  async function startRecording() {
    if (!cameraRef) return;
    setIsRecording(true);
    try {
      const video = await cameraRef.recordAsync();
      if (video) {
        Alert.alert('Video Recorded', 'Video saved for processing.', [
          { text: 'OK' },
        ]);
      }
    } finally {
      setIsRecording(false);
    }
  }

  function stopRecording() {
    cameraRef?.stopRecording();
    setIsRecording(false);
  }

  if (capturedPhoto) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: capturedPhoto }} style={styles.preview} />
        <View style={styles.previewActions}>
          <Pressable style={styles.retakeBtn} onPress={() => setCapturedPhoto(null)}>
            <Text style={styles.btnText}>Retake</Text>
          </Pressable>
          <Pressable
            style={styles.useBtn}
            onPress={() => {
              Alert.alert('Photo Saved', 'Reference photo saved to project.');
              setCapturedPhoto(null);
            }}
          >
            <Text style={styles.btnText}>Use Photo</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.modeRow}>
        <Pressable
          style={[styles.modeBtn, mode === 'photo' && styles.modeActive]}
          onPress={() => setMode('photo')}
        >
          <Text style={styles.modeText}>Reference Photo</Text>
        </Pressable>
        <Pressable
          style={[styles.modeBtn, mode === 'video' && styles.modeActive]}
          onPress={() => setMode('video')}
        >
          <Text style={styles.modeText}>dB Meter Video</Text>
        </Pressable>
      </View>

      <CameraView
        ref={(ref) => setCameraRef(ref)}
        style={styles.camera}
        mode={mode === 'photo' ? 'picture' : 'video'}
      >
        {mode === 'video' && (
          <View style={styles.guideOverlay}>
            <Text style={styles.guideText}>
              {isRecording
                ? 'Slowly scan the dB meter across the area...'
                : 'Position the dB meter at one corner of the area'}
            </Text>
            {isRecording && <View style={styles.recordingDot} />}
          </View>
        )}
      </CameraView>

      <View style={styles.controls}>
        {mode === 'photo' ? (
          <>
            <Pressable style={styles.galleryBtn} onPress={pickImage}>
              <Text style={styles.btnText}>Gallery</Text>
            </Pressable>
            <Pressable style={styles.captureBtn} onPress={takePhoto}>
              <View style={styles.captureBtnInner} />
            </Pressable>
            <View style={{ width: 60 }} />
          </>
        ) : (
          <>
            <View style={{ width: 60 }} />
            <Pressable
              style={[styles.captureBtn, isRecording && styles.recordingBtn]}
              onPress={isRecording ? stopRecording : startRecording}
            >
              <View
                style={[
                  styles.captureBtnInner,
                  isRecording && styles.recordingInner,
                ]}
              />
            </Pressable>
            <View style={{ width: 60 }} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  message: { color: '#fff', textAlign: 'center', marginTop: 60, fontSize: 16 },
  permBtn: {
    backgroundColor: '#e94560',
    padding: 14,
    borderRadius: 10,
    margin: 20,
    alignItems: 'center',
  },
  permBtnText: { color: '#fff', fontWeight: '600' },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: '#1a1a2e',
    padding: 4,
    margin: 8,
    borderRadius: 10,
  },
  modeBtn: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeActive: { backgroundColor: '#e94560' },
  modeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  camera: { flex: 1 },
  guideOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
  },
  guideText: { color: '#fff', fontSize: 14, textAlign: 'center' },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e94560',
    marginTop: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1a1a2e',
  },
  galleryBtn: {
    width: 60,
    height: 40,
    backgroundColor: '#0f3460',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  captureBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBtnInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
  },
  recordingBtn: { borderColor: '#e94560' },
  recordingInner: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#e94560',
  },
  preview: { flex: 1 },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#1a1a2e',
  },
  retakeBtn: {
    backgroundColor: '#0f3460',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
  },
  useBtn: {
    backgroundColor: '#e94560',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
  },
});
