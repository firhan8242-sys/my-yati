const canvas = document.getElementById("galaxy");
const ctx = canvas.getContext("2d");
const finalMessage = document.getElementById("finalMessage");

let W, H;
let particles = [];
let rain = [];
let currentScene = -1;
let heartStarted = false;

const startTime = performance.now();


// CANVAS SIZE

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = W * dpr;
    canvas.height = H * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createRain();
}

window.addEventListener("resize", resize);


// DIGITAL RAIN

const characters = "01LOVEYOUアイウエオ♥";

function createRain() {
    rain = [];

    const columns = Math.ceil(W / 14);

    for (let i = 0; i < columns; i++) {
        rain.push({
            x: i * 14,
            y: -Math.random() * 100,
            speed: 6,
            length: 25 + Math.random() * 35,
            firstWave: true
        });
    }
}

function drawRain() {
    ctx.font = "11px monospace";

    rain.forEach(drop => {

        for (let j = 0; j < drop.length; j++) {

            const y = drop.y - j * 14;

            if (y > 0 && y < H) {

                const char = characters[
                    Math.floor(Math.random() * characters.length)
                ];

                const alpha = 1 - j / drop.length;

                ctx.fillStyle =
                    `rgba(255, 65, 165, ${alpha * 0.7})`;

                ctx.fillText(char, drop.x, y);
            }
        }

        drop.y += drop.speed;

        if (drop.y > H + drop.length * 14) {
            drop.y = -Math.random() * 300;
            drop.speed = 1 + Math.random() * 5;
            drop.firstWave = false;
}
    });
}


// PARTICLE TEXT GENERATOR

function createTextPoints(text, fontSize) {

    const offscreen = document.createElement("canvas");
    const octx = offscreen.getContext("2d");

    offscreen.width = 900;
    offscreen.height = 300;

    octx.fillStyle = "#ffffff";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.font = `bold ${fontSize}px Arial`;

    octx.fillText(text, 450, 150);

    const data = octx.getImageData(
        0, 0, 900, 300
    ).data;

    const points = [];

    for (let y = 0; y < 300; y += 4) {
        for (let x = 0; x < 900; x += 4) {

            const index = (y * 900 + x) * 4;

            if (data[index + 3] > 100) {
                points.push({ x, y });
            }
        }
    }

    return points;
}


// HEART SHAPE

function createHeartPoints() {

    const points = [];

    for (let t = 0; t < Math.PI * 2; t += 0.012) {

        const x = 16 * Math.pow(Math.sin(t), 3);

        const y = -(
            13 * Math.cos(t)
            - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t)
            - Math.cos(4 * t)
        );

        points.push({ x, y });
    }

    return points;
}


// PLACE PARTICLES

function setParticles(points, type) {

    particles = [];

    let scale;

    if (type === "heart") {
        scale = Math.min(W / 55, H / 43);
    } else {
        scale = Math.min(W / 850, H / 280);
    }

    const centerX = W / 2;
    const centerY = H / 2;

    points.forEach(point => {

        let x, y;

        if (type === "heart") {
            x = centerX + point.x * scale;
            y = centerY + point.y * scale;
        } else {
            x = centerX + (point.x - 450) * scale;
            y = centerY + (point.y - 150) * scale;
        }

        particles.push({
            x,
            y,
            size: type === "heart"
                ? 1.5 + Math.random() * 2
                : 1.5 + Math.random() * 1.5,
            phase: Math.random() * Math.PI * 2,
            drift: Math.random() * 1.5,
            color: type === "heart" ? "#ff4aab" : "#ffd1e9"
        });
    });
}


// DRAW PARTICLES

function drawParticles(time) {

    particles.forEach(p => {

        const flicker =
            0.65 + Math.sin(time * 0.003 + p.phase) * 0.35;

        const x =
            p.x + Math.sin(time * 0.001 + p.phase) * p.drift;

        const y =
            p.y + Math.cos(time * 0.001 + p.phase) * p.drift;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            p.size * flicker,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = p.color;

        ctx.shadowBlur = 15;
        ctx.shadowColor = "#ff168c";

        ctx.fill();
    });

    ctx.shadowBlur = 0;
}


// ANIMATION TIMELINE

const scenes = [
    { time: 2000, text: "3", size: 180 },
    { time: 3500, text: "2", size: 180 },
    { time: 5000, text: "1", size: 180 },

    { time: 7000, text: "YOU", size: 125 },
    { time: 9000, text: "ARE", size: 125 },
    { time: 11000, text: "MY", size: 125 },
    { time: 13000, text: "LOVE", size: 125 }
];


// MAIN ANIMATION

function animate(now) {

    const elapsed = now - startTime;

    ctx.fillStyle = "rgba(3, 0, 8, 0.20)";
    ctx.fillRect(0, 0, W, H);

    drawRain();

    // Find current scene

    let sceneIndex = scenes.findIndex((scene, index) => {

        const nextTime = scenes[index + 1]
            ? scenes[index + 1].time
            : 25500;

        return elapsed >= scene.time && elapsed < nextTime;
    });


    // Change particle text

    if (sceneIndex !== -1 && currentScene !== sceneIndex) {

        currentScene = sceneIndex;

        const scene = scenes[sceneIndex];

        setParticles(
            createTextPoints(scene.text, scene.size),
            "text"
        );

        heartStarted = false;
        finalMessage.classList.remove("show");
    }


    // Final heart

    if (elapsed >= 15500 && !heartStarted) {

        heartStarted = true;

        setParticles(
            createHeartPoints(),
            "heart"
        );

        finalMessage.classList.add("show");
    }


    drawParticles(now);

    requestAnimationFrame(animate);
}


// START

resize();
requestAnimationFrame(animate);
