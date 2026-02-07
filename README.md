# GolfMonitor AI 🏌️‍♂️🤖

An AI-powered golf launch monitor and swing analyzer that runs entirely in your browser. Hosted on GitHub Pages, it uses Computer Vision (MediaPipe) to analyze your swing and calculate launch metrics.

## 🌟 Features

- **Launch Data**: Real-time estimation of Ball Speed, Club Speed, Launch Angle, and Launch Direction.
- **3D Shot Tracer**: Visualizes the ball flight path in a 3D environment using Three.js.
- **Swing Analysis**: Tracks club path and detects swing phases (Backswing, Downswing, Impact).
- **Distance Metrics**: Calculates Carry and Total distance using a physics-based ballistic model.
- **Zero Install**: Works on any device with a camera and a modern web browser.

## 🚀 Quick Start (Host on GitHub)

1. **Fork/Upload** this repository to your GitHub account.
2. Go to **Settings** > **Pages**.
3. Under **Build and deployment**, set the source to `Deploy from a branch`.
4. Select the `main` branch and `/root` folder.
5. Click **Save**. Your monitor will be live at `https://<your-username>.github.io/<repo-name>/`.

## 🛠️ Technical Stack

- **Computer Vision**: [MediaPipe Pose](https://google.github.io/mediapipe/solutions/pose) for body and swing tracking.
- **3D Rendering**: [Three.js](https://threejs.org/) for the shot tracer.
- **Physics**: Custom ballistic engine with air resistance (drag) and lift (Magnus effect) calculations.
- **UI/UX**: HTML5, Tailwind CSS, and Lucide Icons for a modern, responsive interface.

## 📱 Mobile Usage

For best results:
1. Mount your phone on a tripod at waist height.
2. Position the camera approximately 6-8 feet directly behind the golfer (Down the Line view) or facing the golfer (Face On view).
3. Ensure good lighting for better tracking accuracy.

## 📝 Note on Accuracy

This is a browser-based AI tool. While it provides useful insights for practice, metrics are estimated based on visual tracking and physics models. For professional-grade data, compare with hardware-based launch monitors.

---
Created for the Golf AI community. Enjoy your practice! ⛳
