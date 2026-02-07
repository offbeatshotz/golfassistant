/**
 * physics.js - Ball flight and distance calculations
 */

class GolfPhysics {
    constructor() {
        this.GRAVITY = 9.81; // m/s^2
        this.AIR_DENSITY = 1.225; // kg/m^3
        this.BALL_RADIUS = 0.02135; // meters
        this.BALL_MASS = 0.0459; // kg
        this.DRAG_COEFF = 0.25; // Simplified drag coefficient
        this.LIFT_COEFF = 0.15; // Simplified lift (spin) coefficient
    }

    /**
     * Calculate ball trajectory
     * @param {number} v0 - Initial velocity (mph)
     * @param {number} theta - Launch angle (degrees)
     * @param {number} phi - Launch direction (degrees)
     * @returns {Array} Array of {x, y, z} points
     */
    calculateTrajectory(v0_mph, theta_deg, phi_deg) {
        // Convert to metric
        let v0 = v0_mph * 0.44704; // mph to m/s
        let theta = (theta_deg * Math.PI) / 180;
        let phi = (phi_deg * Math.PI) / 180;

        let vx = v0 * Math.cos(theta) * Math.cos(phi);
        let vy = v0 * Math.sin(theta);
        let vz = v0 * Math.cos(theta) * Math.sin(phi);

        let x = 0, y = 0.01, z = 0; // Initial position (slightly above ground)
        let dt = 0.01; // Time step (10ms)
        let trajectory = [{ x, y, z, t: 0 }];

        while (y >= 0 && trajectory.length < 1000) {
            // Drag force: Fd = 1/2 * rho * v^2 * Cd * A
            let v = Math.sqrt(vx * vx + vy * vy + vz * vz);
            let area = Math.PI * this.BALL_RADIUS * this.BALL_RADIUS;
            let drag = 0.5 * this.AIR_DENSITY * v * v * this.DRAG_COEFF * area;

            // Lift force (simplified Magnus effect)
            let lift = 0.5 * this.AIR_DENSITY * v * v * this.LIFT_COEFF * area;

            // Acceleration
            let ax = -(drag * (vx / v)) / this.BALL_MASS;
            let ay = (-this.GRAVITY * this.BALL_MASS - drag * (vy / v) + lift) / this.BALL_MASS;
            let az = -(drag * (vz / v)) / this.BALL_MASS;

            // Update velocity
            vx += ax * dt;
            vy += ay * dt;
            vz += az * dt;

            // Update position
            x += vx * dt;
            y += vy * dt;
            z += vz * dt;

            trajectory.push({ 
                x: x * 1.09361, // m to yds
                y: y * 1.09361, 
                z: z * 1.09361, 
                t: trajectory.length * dt 
            });
        }

        return trajectory;
    }

    getCarryDistance(trajectory) {
        if (trajectory.length === 0) return 0;
        return trajectory[trajectory.length - 1].x;
    }

    getTotalDistance(carry) {
        // Simple rule of thumb: total = carry + roll (approx 10-15% of carry for driver, less for irons)
        return carry * 1.12;
    }
}

window.GolfPhysics = GolfPhysics;
