/**
 * OCR module for reading dB values from a dB meter display in video frames.
 *
 * This module provides the interface for extracting numeric dB readings
 * from video frames. In production, this would use ML Kit Text Recognition
 * or a custom trained model. For the MVP, we provide a simulation mode
 * and the real implementation hooks.
 */

export interface OcrResult {
  /** The detected dB value, or null if no reading found */
  value: number | null;
  /** Confidence score 0-1 */
  confidence: number;
  /** Bounding box of the detected text in the frame [x, y, width, height] normalized 0-1 */
  boundingBox: [number, number, number, number] | null;
}

/**
 * Extract dB reading from a video frame.
 *
 * In production, this calls ML Kit Text Recognition or Tesseract OCR
 * to detect numeric values on the dB meter display.
 *
 * @param frameUri - URI to the extracted video frame image
 * @returns The OCR result with detected dB value
 */
export async function readDbFromFrame(frameUri: string): Promise<OcrResult> {
  // TODO: Integrate with ML Kit Text Recognition
  // 1. Run text recognition on the frame
  // 2. Filter for numeric patterns (e.g., "45.2 dB", "67 dBA")
  // 3. Parse the numeric value
  // 4. Return with confidence and bounding box

  // For now, return a placeholder that indicates OCR is not yet configured
  console.log(`[OCR] Would process frame: ${frameUri}`);

  return {
    value: null,
    confidence: 0,
    boundingBox: null,
  };
}

/**
 * Parse a dB value from a text string.
 * Handles formats like "45.2 dB", "67 dBA", "52.1", etc.
 */
export function parseDbValue(text: string): number | null {
  // Match patterns like "45.2 dB", "67 dBA", "52.1 db", or just numbers
  const patterns = [
    /(\d+\.?\d*)\s*dB[A-Z]?/i,
    /(\d+\.?\d*)\s*decibel/i,
    /^(\d+\.?\d*)$/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const value = parseFloat(match[1]);
      // Sanity check: typical dB meter range is 30-130
      if (value >= 0 && value <= 200) {
        return value;
      }
    }
  }

  return null;
}

/**
 * Batch process multiple frames for dB readings.
 * Useful for processing an entire video's worth of frames.
 */
export async function batchReadFrames(
  frameUris: string[],
  onProgress?: (processed: number, total: number) => void
): Promise<OcrResult[]> {
  const results: OcrResult[] = [];

  for (let i = 0; i < frameUris.length; i++) {
    const result = await readDbFromFrame(frameUris[i]);
    results.push(result);
    onProgress?.(i + 1, frameUris.length);
  }

  return results;
}
