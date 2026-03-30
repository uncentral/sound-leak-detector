import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { HeatMapData, DbReading } from '../types';
import { dbToColor } from '../lib/heatmap';

interface Props {
  heatMap: HeatMapData;
  opacity?: number;
}

/**
 * Heat map overlay component that renders colored cells over the reference photo.
 *
 * Uses a grid of absolutely-positioned View elements with colored backgrounds.
 * Each cell represents an interpolated dB value from the scan data.
 *
 * For production, this should use react-native-skia or a Canvas for better
 * performance with larger grids.
 */
export default function HeatMapOverlay({ heatMap, opacity = 0.6 }: Props) {
  if (!heatMap.grid.length) return null;

  const { grid, width, height, minDb, maxDb } = heatMap;

  return (
    <View style={[styles.overlay, { opacity }]} pointerEvents="none">
      {grid.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((value, colIndex) => {
            const [r, g, b] = dbToColor(value, minDb, maxDb, 255);
            return (
              <View
                key={colIndex}
                style={[
                  styles.cell,
                  {
                    backgroundColor: `rgb(${r}, ${g}, ${b})`,
                    width: `${100 / width}%`,
                  },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
  },
});
