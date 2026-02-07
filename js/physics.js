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
     * @param {number} v0_mph - Initial velocity (mph)
     * @param {number} theta_deg - Launch angle (degrees)
     * @param {number} phi_deg - Launch direction (degrees)
     * @param {number} wind_mph - Wind speed (mph)
     * @param {number} wind_dir_deg - Wind direction (degrees relative to target)
     * @returns {Array} Array of {x, y, z} points
     */
    calculateTrajectory(v0_mph, theta_deg, phi_deg, wind_mph = 0, wind_dir_deg = 0) {
        // Convert to metric
        let v0 = v0_mph * 0.44704; // mph to m/s
        let theta = (theta_deg * Math.PI) / 180;
        let phi = (phi_deg * Math.PI) / 180;
        
        // Wind vectors (m/s)
        let wind_v = wind_mph * 0.44704;
        let wind_dir = (wind_dir_deg * Math.PI) / 180;
        let wind_vx = wind_v * Math.cos(wind_dir);
        let wind_vz = wind_v * Math.sin(wind_dir);

        let vx = v0 * Math.cos(theta) * Math.cos(phi);
        let vy = v0 * Math.sin(theta);
        let vz = v0 * Math.cos(theta) * Math.sin(phi);

        let x = 0, y = 0.01, z = 0; // Initial position (slightly above ground)
        let dt = 0.01; // Time step (10ms)
        let trajectory = [{ x, y, z, t: 0 }];

        while (y >= 0 && trajectory.length < 1000) {
            // Relative velocity to air
            let v_rel_x = vx - wind_vx;
            let v_rel_y = vy;
            let v_rel_z = vz - wind_vz;
            let v_rel = Math.sqrt(v_rel_x * v_rel_x + v_rel_y * v_rel_y + v_rel_z * v_rel_z);

            let area = Math.PI * this.BALL_RADIUS * this.BALL_RADIUS;
            
            // Drag force based on relative velocity
            let drag = 0.5 * this.AIR_DENSITY * v_rel * v_rel * this.DRAG_COEFF * area;

            // Lift force (simplified Magnus effect)
            let lift = 0.5 * this.AIR_DENSITY * v_rel * v_rel * this.LIFT_COEFF * area;

            // Acceleration
            let ax = -(drag * (v_rel_x / v_rel)) / this.BALL_MASS;
            let ay = (-this.GRAVITY * this.BALL_MASS - drag * (v_rel_y / v_rel) + lift) / this.BALL_MASS;
            let az = -(drag * (v_rel_z / v_rel)) / this.BALL_MASS;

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
