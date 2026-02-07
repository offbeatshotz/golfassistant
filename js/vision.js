/**
 * vision.js - Computer Vision logic using MediaPipe
 */

class GolfVision {
    constructor(videoElement, canvasElement) {
        this.video = videoElement;
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d');
        this.pose = null;
        this.camera = null;
        this.onSwingDetected = null;
        this.isTracking = false;
        
        // Tracking state
        this.ballPath = [];
        this.clubHeadPath = [];
        this.lastFrameTime = 0;
        this.swingPhase = 'setup'; // setup, backswing, downswing, impact, follow-through
        this.mode = 'full-swing';
        
        this.init();
    }

    setMode(mode) {
        this.mode = mode;
        this.swingPhase = 'setup';
        this.updateStatus(`Mode: ${mode}`);
    }

    async init() {
        this.pose = new Pose({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
        });

        this.pose.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.pose.onResults(this.onResults.bind(this));
    }

    async start() {
        try {
            // Request the rear camera (environment) explicitly
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            this.video.srcObject = stream;
            this.video.play();

            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    await this.pose.send({ image: this.video });
                },
                width: 1280,
                height: 720
            });
            this.camera.start();
            this.isTracking = true;
        } catch (err) {
            console.error("Error accessing rear camera: ", err);
            // Fallback to default camera if environment fails
            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    await this.pose.send({ image: this.video });
                },
                width: 1280,
                height: 720
            });
            this.camera.start();
            this.isTracking = true;
        }
    }

    stop() {
        if (this.camera) this.camera.stop();
        
        // Properly stop all tracks in the stream
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
        }
        
        this.isTracking = false;
    }

    onResults(results) {
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update canvas size to match video
        if (this.canvas.width !== this.video.videoWidth) {
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;
        }

        // Draw pose landmarks
        if (results.poseLandmarks) {
            this.analyzeSwing(results.poseLandmarks);
            drawConnectors(this.ctx, results.poseLandmarks, POSE_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
            drawLandmarks(this.ctx, results.poseLandmarks, { color: '#FF0000', lineWidth: 1, radius: 3 });
            
            // Track club head (estimated from hand positions)
            this.trackClubHead(results.poseLandmarks);
        }

        this.ctx.restore();
    }

    trackClubHead(landmarks) {
        // Estimate club head position based on wrist positions
        const leftWrist = landmarks[15];
        const rightWrist = landmarks[16];
        
        // Club head is usually further out from the hands
        // This is a simplification; a real app would use a separate object detector
        const avgWristX = (leftWrist.x + rightWrist.x) / 2;
        const avgWristY = (leftWrist.y + rightWrist.y) / 2;
        
        this.clubHeadPath.push({ x: avgWristX, y: avgWristY, t: Date.now() });
        if (this.clubHeadPath.length > 30) this.clubHeadPath.shift();

        // Draw club path
        this.ctx.beginPath();
        this.ctx.strokeStyle = '#3b82f6';
        this.ctx.lineWidth = 3;
        for (let i = 1; i < this.clubHeadPath.length; i++) {
            const p1 = this.clubHeadPath[i-1];
            const p2 = this.clubHeadPath[i];
            this.ctx.moveTo(p1.x * this.canvas.width, p1.y * this.canvas.height);
            this.ctx.lineTo(p2.x * this.canvas.width, p2.y * this.canvas.height);
        }
        this.ctx.stroke();
    }

    analyzeSwing(landmarks) {
        // Detect swing phases based on wrist movement
        const rightWrist = landmarks[16];
        
        // Simple heuristic for swing phase
        if (this.swingPhase === 'setup' && rightWrist.y < landmarks[12].y) {
            this.swingPhase = 'backswing';
            this.updateStatus('Backswing...');
        } else if (this.swingPhase === 'backswing' && rightWrist.y > landmarks[12].y) {
            this.swingPhase = 'downswing';
            this.updateStatus('Downswing!');
        }
        
        // Check for impact (highest velocity at lowest point)
        if (this.swingPhase === 'downswing') {
            // Impact detection logic would go here
            // For now, we simulate a shot when the club reaches the bottom
            if (rightWrist.y > 0.8) {
                this.swingPhase = 'impact';
                this.triggerShot();
            }
        }
    }

    triggerShot() {
        if (this.onSwingDetected) {
            // Mock shot data
            const shotData = {
                ballSpeed: 110 + Math.random() * 20,
                clubSpeed: 90 + Math.random() * 15,
                launchAngle: 10 + Math.random() * 5,
                launchDir: (Math.random() - 0.5) * 4
            };
            this.onSwingDetected(shotData);
            
            setTimeout(() => {
                this.swingPhase = 'setup';
                this.updateStatus('Ready');
            }, 2000);
        }
    }

    updateStatus(text) {
        const overlay = document.getElementById('status-overlay');
        if (overlay) {
            overlay.innerHTML = `<div class="w-2 h-2 bg-green-500 rounded-full mr-2"></div> ${text}`;
        }
    }
}

window.GolfVision = GolfVision;
