import { CalibrationPoint, DbReading } from '../types';

/**
 * Position tracking module for detecting the dB meter stick position
 * in video frames and mapping it to the reference photo coordinates.
 *
 * The tracking works in two phases:
 * 1. Detect the meter/stick position in each video frame
 * 2. Map video coordinates to photo coordinates using calibration points
 */

export interface TrackingResult {
  /** Detected X position in video frame (0-1 normalized) */
  x: number;
  /** Detected Y position in video frame (0-1 normalized) */
  y: number;
  /** Confidence of the detection (0-1) */
  confidence: number;
}

/**
 * Detect the dB meter stick position in a video frame.
 *
 * In production, this would use:
 * - Color-based detection (bright colored tape on the stick)
 * - Shape detection (stick/rod shape)
 * - Object tracking between frames for smoothing
 *
 * @param frameUri - URI to the extracted video frame image
 * @param previousPosition - Previous frame's detection for tracking continuity
 */
export async function detectMeterPosition(
  frameUri: string,
  _previousPosition?: TrackingResult
): Promise<TrackingResult | null> {
  // TODO: Implement with react-native-vision-camera frame processor
  // or cloud-based CV processing
  //
  // Approach:
  // 1. Convert frame to HSV color space
  // 2. Filter for the marker color (e.g., bright orange/green tape)
  // 3. Find contours and compute centroid
  // 4. Apply Kalman filter for smooth tracking between frames

  console.log(`[Tracking] Would detect position in frame: ${frameUri}`);

  return null;
}

/**
 * Map a video coordinate to a photo coordinate using calibration points.
 * Uses perspective transform (homography) when 4 calibration points are available,
 * or affine transform with 3 points.
 */
export function mapVideoToPhoto(
  videoX: number,
  videoY: number,
  calibrationPoints: CalibrationPoint[]
): { x: number; y: number } | null {
  if (calibrationPoints.length < 3) {
    return null;
  }

  // Use affine transformation with first 3 points
  // For 4+ points, we'd use a full homography (perspective transform)
  const [p0, p1, p2] = calibrationPoints;

  // Source triangle (video coordinates)
  const srcX0 = p0.videoX, srcY0 = p0.videoY;
  const srcX1 = p1.videoX, srcY1 = p1.videoY;
  const srcX2 = p2.videoX, srcY2 = p2.videoY;

  // Destination triangle (photo coordinates)
  const dstX0 = p0.photoX, dstY0 = p0.photoY;
  const dstX1 = p1.photoX, dstY1 = p1.photoY;
  const dstX2 = p2.photoX, dstY2 = p2.photoY;

  // Compute affine transform matrix
  const det = (srcX0 - srcX2) * (srcY1 - srcY2) - (srcX1 - srcX2) * (srcY0 - srcY2);
  if (Math.abs(det) < 1e-10) return null;

  const a = ((dstX0 - dstX2) * (srcY1 - srcY2) - (dstX1 - dstX2) * (srcY0 - srcY2)) / det;
  const b = ((srcX0 - srcX2) * (dstX1 - dstX2) - (srcX1 - srcX2) * (dstX0 - dstX2)) / det;
  const c = dstX0 - a * srcX0 - b * srcY0;
  const d = ((dstY0 - dstY2) * (srcY1 - srcY2) - (dstY1 - dstY2) * (srcY0 - srcY2)) / det;
  const e = ((srcX0 - srcX2) * (dstY1 - dstY2) - (srcX1 - srcX2) * (dstY0 - dstY2)) / det;
  const f = dstY0 - d * srcX0 - e * srcY0;

  const photoX = a * videoX + b * videoY + c;
  const photoY = d * videoX + e * videoY + f;

  return {
    x: Math.max(0, Math.min(1, photoX)),
    y: Math.max(0, Math.min(1, photoY)),
  };
}

/**
 * Combine OCR readings with tracking positions to create DbReadings.
 * Filters out low-confidence detections.
 */
export function combineReadingsWithPositions(
  ocrValues: { value: number | null; timestamp: number }[],
  positions: (TrackingResult | null)[],
  calibrationPoints: CalibrationPoint[],
  minConfidence = 0.5
): DbReading[] {
  const readings: DbReading[] = [];

  for (let i = 0; i < ocrValues.length; i++) {
    const ocr = ocrValues[i];
    const pos = positions[i];

    if (ocr.value === null || pos === null || pos.confidence < minConfidence) {
      continue;
    }

    const photoPos = mapVideoToPhoto(pos.x, pos.y, calibrationPoints);
    if (!photoPos) continue;

    readings.push({
      value: ocr.value,
      x: photoPos.x,
      y: photoPos.y,
      timestamp: ocr.timestamp,
    });
  }

  return readings;
}
