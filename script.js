// --- CONFIGURATION ---
const planets = [
    { name: "Mercury", size: 10, orbit: 80, speed: 1.5, color: "p-mercury", type: "Rocky", day: "59d" },
    { name: "Venus", size: 18, orbit: 120, speed: 1.2, color: "p-venus", type: "Rocky", day: "243d" },
    { name: "Earth", size: 20, orbit: 170, speed: 1, color: "p-earth", type: "Terrestrial", day: "24h" },
    { name: "Mars", size: 14, orbit: 230, speed: 0.8, color: "p-mars", type: "Rocky", day: "24h 37m" },
    { name: "Jupiter", size: 50, orbit: 340, speed: 0.4, color: "p-jupiter", type: "Gas Giant", day: "9h 56m" },
    { name: "Saturn", size: 42, orbit: 480, speed: 0.3, color: "p-saturn", type: "Gas Giant", day: "10h 42m", ring: true }
];

// --- STATE MANAGEMENT ---
const scene = {
    rotationX: 70, // Tilt angle
    rotationZ: 0,
    zoom: 1,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    speedMultiplier: 1
};

const solarSystem = document.getElementById('solar-system');
const universe = document.getElementById('universe');

// --- INITIALIZATION ---
function init() {
    generatePlanets();
    generateAsteroids();
    createStars();
    
    // Start Animation Loop
    requestAnimationFrame(animate);

    // Event Listeners for Camera
    universe.addEventListener('mousedown', (e) => {
        scene.isDragging = true;
        scene.lastMouseX = e.clientX;
        scene.lastMouseY = e.clientY;
    });

    window.addEventListener('mouseup', () => scene.isDragging = false);

    window.addEventListener('mousemove', (e) => {
        if (!scene.isDragging) return;
        
        const deltaX = e.clientX - scene.lastMouseX;
        const deltaY = e.clientY - scene.lastMouseY;

        scene.rotationZ += deltaX * 0.5;
        scene.rotationX -= deltaY * 0.5;

        // Clamp rotation X to prevent flipping upside down completely
        scene.rotationX = Math.max(0, Math.min(90, scene.rotationX));

        scene.lastMouseX = e.clientX;
        scene.lastMouseY = e.clientY;
    });

    window.addEventListener('wheel', (e) => {
        // Zoom Logic
        scene.zoom += e.deltaY * -0.001;
        scene.zoom = Math.min(Math.max(0.5, scene.zoom), 3); // Clamp zoom
    });
}

// --- GENERATION ---
function generatePlanets() {
    planets.forEach(p => {
        // 1. Orbit Ring
        const ring = document.createElement('div');
        ring.className = 'orbit-ring';
        ring.style.width = `${p.orbit * 2}px`;
        ring.style.height = `${p.orbit * 2}px`;
        solarSystem.appendChild(ring);

        // 2. Planet Axis (For Rotation)
        const axis = document.createElement('div');
        axis.className = 'planet-axis';
        axis.id = `axis-${p.name}`;
        // Store current angle in DOM element for easy access
        axis.dataset.angle = Math.random() * 360; 
        
        // 3. Planet Body
        const planet = document.createElement('div');
        planet.className = `planet ${p.color}`;
        planet.style.width = `${p.size}px`;
        planet.style.height = `${p.size}px`;
        
        // Add Rings for Saturn
        if (p.ring) {
            const rings = document.createElement('div');
            rings.className = 'rings';
            planet.appendChild(rings);
        }

        // Add Shadow Overlay
        const shadow = document.createElement('div');
        shadow.className = 'planet-shadow';
        planet.appendChild(shadow);

        // Click Event
        planet.onclick = (e) => {
            e.stopPropagation();
            showPlanetData(p);
        };

        // Assemble
        axis.appendChild(planet); // Note: We don't append planet to ring, but to axis. 
        // We need to offset the planet to the orbit radius
        planet.style.transform = `translate(-50%, -50%) translateY(-${p.orbit}px)`;

        // Fix the shadow orientation:
        // We will handle counter-rotation in the animate loop
        
        solarSystem.appendChild(axis);
    });
}

function generateAsteroids() {
    const asteroidBelt = document.createElement('div');
    asteroidBelt.className = 'planet-axis'; // Reusing axis class for centering
    
    for (let i = 0; i < 200; i++) {
        const asteroid = document.createElement('div');
        asteroid.className = 'asteroid';
        
        // Random distance between Mars (230) and Jupiter (340)
        const dist = 260 + Math.random() * 50;
        const angle = Math.random() * 360;
        const size = Math.random() * 4 + 1;

        asteroid.style.width = `${size}px`;
        asteroid.style.height = `${size}px`;
        
        // Position using trigonometry
        const x = Math.cos(angle * (Math.PI/180)) * dist;
        const y = Math.sin(angle * (Math.PI/180)) * dist;

        // Random height variation (3D effect)
        const z = (Math.random() - 0.5) * 20;

        asteroid.style.transform = `translate3d(${x}px, ${y}px, ${z}px)`;
        asteroidBelt.appendChild(asteroid);
    }
    
    // Animate the belt as a whole group
    asteroidBelt.animate([
        { transform: 'rotateZ(0deg)' },
        { transform: 'rotateZ(360deg)' }
    ], {
        duration: 60000,
        iterations: Infinity,
        easing: 'linear'
    });

    solarSystem.appendChild(asteroidBelt);
}

function createStars() {
    for(let i=0; i<500; i++) {
        const star = document.createElement('div');
        star.style.position = 'absolute';
        star.style.width = '2px';
        star.style.height = '2px';
        star.style.background = 'white';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.opacity = Math.random();
        // Parallax depth
        star.style.transform = `translateZ(-${Math.random() * 1000}px)`;
        universe.appendChild(star);
    }
}

// --- ANIMATION LOOP ---
function animate() {
    // 1. Update Camera
    solarSystem.style.transform = `
        rotateX(${scene.rotationX}deg) 
        rotateZ(${scene.rotationZ}deg) 
        scale3d(${scene.zoom}, ${scene.zoom}, ${scene.zoom})
    `;

    // 2. Update Planets
    planets.forEach(p => {
        const axis = document.getElementById(`axis-${p.name}`);
        let angle = parseFloat(axis.dataset.angle);
        
        // Update Angle
        angle += (p.speed * 0.1) * scene.speedMultiplier;
        axis.dataset.angle = angle;
        
        // Apply Rotation to Parent Axis (Orbit)
        axis.style.transform = `rotateZ(${angle}deg)`;

        // 3. Counter-Rotate Planet Body
        // This keeps the planet "upright" relative to the camera 
        // AND keeps the shadow facing away from the sun
        const planetBody = axis.querySelector('.planet');
        
        // We cancel the Orbit Rotation (angle) and the Camera Tilt (scene.rotationX)
        // This is the key to 3D billboards in CSS
        planetBody.style.transform = `
            translate(-50%, -50%) 
            translateY(-${p.orbit}px) 
            rotateZ(${-angle}deg) 
            rotateX(${-scene.rotationX}deg)
        `;
    });

    requestAnimationFrame(animate);
}

// --- UI INTERACTIONS ---
function changeSpeed(val) {
    scene.speedMultiplier = val;
    document.getElementById('current-speed').innerText = `Speed: ${val}x`;
}

function showPlanetData(p) {
    const panel = document.getElementById('planet-data');
    document.getElementById('data-name').innerText = p.name;
    document.getElementById('data-radius').innerText = p.size * 1000 + " km"; // Fake data scale
    document.getElementById('data-day').innerText = p.day;
    document.getElementById('data-year').innerText = Math.round(365 / p.speed) + " days";
    document.getElementById('data-type').innerText = p.type;
    
    panel.classList.remove('hidden');
}

function clearFocus() {
    document.getElementById('planet-data').classList.add('hidden');
}

// Start
init();