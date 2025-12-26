const canvas = document.querySelector("#webgl");
const scene = new THREE.Scene();

/* ================= CAMERA ================= */
const sizes = { width: innerWidth, height: innerHeight };

const camera = new THREE.PerspectiveCamera(60, sizes.width / sizes.height, 0.1, 500);
camera.position.set(0, 6, 26);
scene.add(camera);

/* ================= RENDERER ================= */
const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

/* ================= MOUSE (SUBTLE PARALLAX) ================= */
const mouse = { x: 0, y: 0 };

addEventListener("mousemove", (e) => {
    mouse.x = (e.clientX / sizes.width - 0.5) * 2;
    mouse.y = (e.clientY / sizes.height - 0.5) * 2;
});

/* ================= SHADER MATERIAL ================= */
const cubeMaterial = new THREE.ShaderMaterial({
    uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color("#00ffff") },
    },
    vertexShader: `
        varying vec3 vPos;
        void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }
    `,
    fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec3 vPos;

        void main() {
            float pulse = sin(vPos.y * 4. + uTime * 2.) * .5 + .5;
            gl_FragColor = vec4(uColor + pulse * .35, 1.);
        }
    `,
});

/* ================= ORBITING CUBES ================= */
const cubeGroup = new THREE.Group();
scene.add(cubeGroup);

const cubes = [];
function createCube(r, s, size, color) {
    const g = new THREE.BoxGeometry(size, size, size);
    const m = cubeMaterial.clone();
    m.uniforms.uColor.value = new THREE.Color(color);

    const cube = new THREE.Mesh(g, m);
    cube.userData = { r, s, a: Math.random() * Math.PI * 2 };

    cubeGroup.add(cube);
    cubes.push(cube);
}

createCube(5, 0.004, 1.6, "#ff0055");
createCube(8, 0.003, 2.0, "#00ffff");
createCube(11, 0.002, 2.4, "#9d00ff");

/* ================= BACKGROUND STARFIELD ================= */
const starCount = 10000;
const starPos = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 180;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 120;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 180;
}

const bgStars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(starPos, 3)),
    new THREE.PointsMaterial({
        color: 0x557799,
        size: 0.05,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
    })
);
scene.add(bgStars);

/* ================= RESIZE ================= */
addEventListener("resize", () => {
    sizes.width = innerWidth;
    sizes.height = innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
});

/* ================= ANIMATION ================= */
const clock = new THREE.Clock();

function animate() {
    const t = clock.getElapsedTime();

    /* Cubes */
    cubes.forEach((c) => {
        c.material.uniforms.uTime.value = t;
        c.userData.a += c.userData.s;
        c.position.x = Math.cos(c.userData.a) * c.userData.r;
        c.position.z = Math.sin(c.userData.a) * c.userData.r;
        c.rotation.x += 0.003;
        c.rotation.y += 0.004;
    });

    /* Cosmic motion */
    cubeGroup.rotation.y = t * 0.05;
    bgStars.rotation.y = t * 0.01;

    /* Subtle mouse parallax */
    camera.position.x += (mouse.x * 3 - camera.position.x) * 0.03;
    camera.position.y += (6 - mouse.y * 2 - camera.position.y) * 0.03;

    camera.lookAt(scene.position);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();
