# Sound Leak Detector

A mobile app that detects sound leaks by creating visual heat maps from dB meter scans.

## How It Works

1. **Take a reference photo** of the area you want to inspect (wall, window, room)
2. **Record a video** while slowly scanning a dB meter on a stick across the area
3. **The app processes the video** using computer vision to:
   - Read dB values from the meter display (OCR)
   - Track the meter's position across frames
4. **A heat map is generated** overlaid on your reference photo showing sound levels

Green = quiet | Yellow = moderate | Red = loud

## Tech Stack

- **React Native + Expo** - Cross-platform mobile app
- **TypeScript** - Type-safe codebase
- **expo-camera** - Photo and video capture
- **ML Kit / OCR** - Reading dB values from meter display
- **Computer Vision** - Tracking meter position in video frames
- **Custom heat map renderer** - IDW interpolation with color mapping

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your phone (for development)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/sound-leak-detector.git
cd sound-leak-detector

# Install dependencies
npm install

# Start the development server
npx expo start
```

Scan the QR code with Expo Go (Android) or Camera app (iOS) to run on your device.

## Project Structure

```
├── app/                    # Expo Router screens
│   ├── (tabs)/             # Tab navigation
│   │   ├── index.tsx       # Home/Projects list
│   │   ├── capture.tsx     # Camera (photo + video)
│   │   └── results.tsx     # Heat map viewer
│   └── project/[id].tsx    # Project detail/workflow
├── components/
│   ├── HeatMapOverlay.tsx  # Heat map canvas overlay
│   ├── CalibrationGuide.tsx # Video-to-photo calibration
│   └── ProjectCard.tsx     # Project list item
├── lib/
│   ├── ocr.ts              # dB meter OCR reading
│   ├── tracking.ts         # Position tracking
│   ├── heatmap.ts          # Heat map generation (IDW)
│   └── storage.ts          # AsyncStorage persistence
└── types/
    └── index.ts            # TypeScript definitions
```

## Development Roadmap

- [x] Project scaffolding and navigation
- [x] Photo capture and import
- [x] Video recording with guide overlay
- [x] Heat map generation with IDW interpolation
- [x] Calibration UI for video-to-photo mapping
- [x] Project management with local storage
- [ ] ML Kit OCR integration for dB meter reading
- [ ] Real-time position tracking with color detection
- [ ] Export heat map as shareable image
- [ ] Multi-layer comparison (before/after insulation)
- [ ] Report generation with dB statistics

## How the Heat Map Works

The heat map uses **Inverse Distance Weighting (IDW)** interpolation to estimate dB levels across the entire area from discrete measurement points:

1. dB readings are extracted from video frames via OCR
2. Meter positions are tracked and mapped to photo coordinates
3. A 50x50 grid is created over the photo
4. Each grid cell's value is interpolated from nearby readings
5. Values are color-mapped: green (quiet) → yellow → red (loud)

## Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

## License

MIT
