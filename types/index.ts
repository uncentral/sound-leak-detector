export interface DbReading {
  /** dB value read from the meter */
  value: number;
  /** X position in the reference photo (0-1 normalized) */
  x: number;
  /** Y position in the reference photo (0-1 normalized) */
  y: number;
  /** Timestamp in the video (ms) */
  timestamp: number;
}

export interface CalibrationPoint {
  /** X position in the video frame (0-1 normalized) */
  videoX: number;
  /** Y position in the video frame (0-1 normalized) */
  videoY: number;
  /** X position in the reference photo (0-1 normalized) */
  photoX: number;
  /** Y position in the reference photo (0-1 normalized) */
  photoY: number;
}

export interface HeatMapData {
  /** Grid of interpolated dB values */
  grid: number[][];
  /** Width of the grid */
  width: number;
  /** Height of the grid */
  height: number;
  /** Minimum dB value in the data */
  minDb: number;
  /** Maximum dB value in the data */
  maxDb: number;
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /** URI to the reference photo */
  photoUri: string | null;
  /** URI to the scanning video */
  videoUri: string | null;
  /** Calibration points mapping video to photo coordinates */
  calibrationPoints: CalibrationPoint[];
  /** Raw dB readings extracted from video */
  readings: DbReading[];
  /** Generated heat map data */
  heatMap: HeatMapData | null;
  /** Processing status */
  status: 'photo' | 'video' | 'calibrating' | 'processing' | 'done';
}

export type RootTabParamList = {
  index: undefined;
  capture: { projectId?: string };
  results: { projectId: string };
};
