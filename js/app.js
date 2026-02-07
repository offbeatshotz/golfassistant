/**
 * app.js - Main Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('input-video');
    const canvas = document.getElementById('output-canvas');
    const startBtn = document.getElementById('start-btn');
    const saveBtn = document.getElementById('save-session');
    const modeSelect = document.getElementById('mode-select');
    
    // Initialize modules
    const vision = new GolfVision(video, canvas);
    const physics = new GolfPhysics();
    const visualizer = new ShotVisualizer('three-container');
    
    // Persistence Logic
    const STORAGE_KEY = 'golf_monitor_session';
    
    let isStarted = false;
    let currentMode = 'full-swing';
    let holeDistance = 350;
    let courseName = '';
    let windSpeed = 0;
    let windDir = 0;
    let shotHistory = [];

    // Load saved data on startup
    function loadSavedSession() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            holeDistance = data.holeDistance || 350;
            courseName = data.courseName || '';
            windSpeed = data.windSpeed || 0;
            windDir = data.windDir || 0;
            shotHistory = data.shotHistory || [];
            currentMode = data.currentMode || 'full-swing';
            
            // Update UI with loaded data
            updateHoleUI();
            updateWindUI();
            courseNameEl.value = courseName;
            windDirEl.value = windDir;
            renderShotHistory();
            modeSelect.value = currentMode;
            vision.setMode(currentMode);
            
            console.log('Session loaded for ' + (courseName || 'last trip') + '!');
        }
    }

    function saveSession() {
        const data = {
            courseName,
            holeDistance,
            windSpeed,
            windDir,
            shotHistory,
            currentMode,
            lastSaved: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        
        // Visual feedback
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-check mr-2"></i> Saved!';
        saveBtn.classList.replace('bg-blue-600', 'bg-green-600');
        setTimeout(() => {
            saveBtn.innerHTML = originalText;
            saveBtn.classList.replace('bg-green-600', 'bg-blue-600');
        }, 2000);
    }

    saveBtn.addEventListener('click', saveSession);

    // UI Elements
    const ballSpeedEl = document.getElementById('ball-speed');
    const clubSpeedEl = document.getElementById('club-speed');
    const launchAngleEl = document.getElementById('launch-angle');
    const launchDirEl = document.getElementById('launch-dir');
    const carryDistEl = document.getElementById('carry-dist');
    const holeDistEl = document.getElementById('hole-dist');
    const courseNameEl = document.getElementById('course-name');
    const windSpeedEl = document.getElementById('wind-speed');
    const windDirEl = document.getElementById('wind-dir');
    const decWindBtn = document.getElementById('dec-wind');
    const incWindBtn = document.getElementById('inc-wind');
    const decHoleBtn = document.getElementById('dec-hole-dist');
    const incHoleBtn = document.getElementById('inc-hole-dist');
    const shotsListEl = document.getElementById('shots-list');
    const swingProgressEl = document.getElementById('swing-progress');

    // Wind Controls
    decWindBtn.addEventListener('click', () => {
        windSpeed = Math.max(0, windSpeed - 1);
        updateWindUI();
    });

    incWindBtn.addEventListener('click', () => {
        windSpeed += 1;
        updateWindUI();
    });

    windDirEl.addEventListener('change', (e) => {
        windDir = parseInt(e.target.value);
        saveSession();
    });

    function updateWindUI() {
        windSpeedEl.innerHTML = `${windSpeed} <span class="text-[10px] text-slate-500">mph</span>`;
        saveSession();
    }

    // Course Name Controls
    courseNameEl.addEventListener('input', (e) => {
        courseName = e.target.value;
        saveSession();
    });

    // Hole Distance Controls
    decHoleBtn.addEventListener('click', () => {
        holeDistance = Math.max(10, holeDistance - 10);
        updateHoleUI();
    });

    incHoleBtn.addEventListener('click', () => {
        holeDistance += 10;
        updateHoleUI();
    });

    function updateHoleUI() {
        holeDistEl.innerHTML = `${holeDistance} <span class="text-xl text-slate-500 font-normal">yds</span>`;
        visualizer.updateFlagPosition(holeDistance);
        saveSession(); // Auto-save distance updates
    }

    modeSelect.addEventListener('change', (e) => {
        currentMode = e.target.value;
        vision.setMode(currentMode);
        saveSession(); // Auto-save on mode change
    });

    startBtn.addEventListener('click', async () => {
        if (!isStarted) {
            await vision.start();
            startBtn.innerHTML = '<i class="fas fa-stop mr-2"></i> Stop Session';
            startBtn.classList.replace('bg-green-600', 'bg-red-600');
            isStarted = true;
        } else {
            vision.stop();
            startBtn.innerHTML = '<i class="fas fa-play mr-2"></i> Start Session';
            startBtn.classList.replace('bg-red-600', 'bg-green-600');
            isStarted = false;
        }
    });

    // Handle detected shots
    vision.onSwingDetected = (data) => {
        // Calculate physics with wind
        const trajectory = physics.calculateTrajectory(data.ballSpeed, data.launchAngle, data.launchDir, windSpeed, windDir);
        const carry = physics.getCarryDistance(trajectory);
        const total = physics.getTotalDistance(carry);

        // Update Hole Distance
        holeDistance = Math.max(0, Math.round(holeDistance - total));
        updateHoleUI();

        // Update UI
        updateMetrics(data, carry);
        visualizer.drawTrajectory(trajectory);
        addShotToHistory(data, carry);
        
        // Progress bar animation
        swingProgressEl.style.width = '100%';
        setTimeout(() => { swingProgressEl.style.width = '0%'; }, 1000);
    };

    function updateMetrics(data, carry) {
        ballSpeedEl.innerHTML = `${data.ballSpeed.toFixed(1)} <span class="text-sm text-slate-500">mph</span>`;
        clubSpeedEl.innerHTML = `${data.clubSpeed.toFixed(1)} <span class="text-sm text-slate-500">mph</span>`;
        launchAngleEl.innerHTML = `${data.launchAngle.toFixed(1)}<span class="text-sm text-slate-500">°</span>`;
        launchDirEl.innerHTML = `${data.launchDir.toFixed(1)}<span class="text-sm text-slate-500">°</span>`;
        carryDistEl.innerHTML = `${Math.round(carry)} <span class="text-xl text-slate-500 font-normal">yds</span>`;
    }

    function addShotToHistory(data, carry) {
        const shot = {
            id: Date.now(),
            time: new Date().toLocaleTimeString(),
            carry: Math.round(carry),
            ballSpeed: data.ballSpeed.toFixed(1)
        };
        
        shotHistory.unshift(shot);
        if (shotHistory.length > 5) shotHistory.pop();

        renderShotHistory();
        saveSession(); // Auto-save history
    }

    function renderShotHistory() {
        if (shotHistory.length === 0) {
            shotsListEl.innerHTML = '<p class="text-slate-500 text-sm italic">No shots recorded yet.</p>';
            return;
        }

        shotsListEl.innerHTML = shotHistory.map(shot => `
            <div class="bg-slate-800/50 p-3 rounded-lg flex justify-between items-center border border-slate-700 animate-slide-in">
                <div>
                    <p class="text-xs text-slate-500">${shot.time}</p>
                    <p class="font-bold">${shot.carry} yds</p>
                </div>
                <div class="text-right text-xs text-slate-400">
                    ${shot.ballSpeed} mph
                </div>
            </div>
        `).join('');
    }

    // Load session on init
    loadSavedSession();
});
