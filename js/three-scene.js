/**
 * three-scene.js - 3D Visualization using Three.js
 */

class ShotVisualizer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        
        this.init();
    }

    init() {
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setClearColor(0x000000, 0);
        this.container.appendChild(this.renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        sunLight.position.set(10, 20, 10);
        this.scene.add(sunLight);

        // Ground (Golf Course)
        const groundGeo = new THREE.PlaneGeometry(500, 500);
        const groundMat = new THREE.MeshPhongMaterial({ color: 0x14532d });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        this.scene.add(ground);

        // Grid/Markers
        const grid = new THREE.GridHelper(500, 50, 0x22c55e, 0x166534);
        grid.position.y = 0.05;
        this.scene.add(grid);

        // Flag/Hole
        this.flagGroup = new THREE.Group();
        this.scene.add(this.flagGroup);
        this.updateFlagPosition(350); // Default distance

        // Camera setup
        this.camera.position.set(-10, 5, 0);
        this.camera.lookAt(50, 0, 0);

        this.animate();
        
        // Handle resize
        window.addEventListener('resize', () => {
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        });
    }

    updateFlagPosition(distanceYds) {
        // Clear previous flag
        while(this.flagGroup.children.length > 0) { 
            this.flagGroup.remove(this.flagGroup.children[0]); 
        }

        const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 8, 8);
        const poleMat = new THREE.MeshPhongMaterial({ color: 0xcccccc });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(distanceYds, 4, 0);
        this.flagGroup.add(pole);

        const flagGeo = new THREE.BoxGeometry(2, 1.2, 0.1);
        const flagMat = new THREE.MeshPhongMaterial({ color: 0xff0000 });
        const flag = new THREE.Mesh(flagGeo, flagMat);
        flag.position.set(distanceYds + 1, 7, 0);
        this.flagGroup.add(flag);

        // Add hole marker on ground
        const holeGeo = new THREE.CircleGeometry(0.5, 32);
        const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const hole = new THREE.Mesh(holeGeo, holeMat);
        hole.rotation.x = -Math.PI / 2;
        hole.position.set(distanceYds, 0.06, 0);
        this.flagGroup.add(hole);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        this.renderer.render(this.scene, this.camera);
    }

    drawTrajectory(points) {
        // Clear previous paths
        this.scene.children = this.scene.children.filter(child => 
            !(child instanceof THREE.Line) && !(child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry)
        );

        const curvePoints = points.map(p => new THREE.Vector3(p.x, p.y, p.z));
        const curve = new THREE.CatmullRomCurve3(curvePoints);
        
        const geometry = new THREE.TubeGeometry(curve, points.length, 0.1, 8, false);
        const material = new THREE.MeshPhongMaterial({ 
            color: 0xffffff,
            emissive: 0x3b82f6,
            emissiveIntensity: 0.5
        });
        const mesh = new THREE.Mesh(geometry, material);
        this.scene.add(mesh);

        // Add ball at the end
        const ballGeo = new THREE.SphereGeometry(0.3, 16, 16);
        const ballMat = new THREE.MeshPhongMaterial({ color: 0xffffff });
        const ball = new THREE.Mesh(ballGeo, ballMat);
        const lastPoint = points[points.length - 1];
        ball.position.set(lastPoint.x, lastPoint.y, lastPoint.z);
        this.scene.add(ball);

        // Dynamic camera tracking
        this.camera.position.set(lastPoint.x / 2 - 20, lastPoint.y + 10, lastPoint.z);
        this.camera.lookAt(lastPoint.x, lastPoint.y, lastPoint.z);
    }
}

window.ShotVisualizer = ShotVisualizer;
