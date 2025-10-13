import { loadShadersFromURLS, buildProgramFromSources, setupWebGL } from "./libs/utils.js";

let canvas;
let gl;
let program;

let vao;
let indexBuffer;
let uniformLocations = {};

const MAX_POINTS = 60000;
let numSamples = 60000; // start at maximum
let drawModePoints = false; // false = lines, true = points
let family = 1;
let params = [1.0, 1.0, 0.0]; // a, b, c
let t0 = 0.0;
let t1 = Math.PI * 2;
let keysPanelVisible = true;
let isDarkMode = true;

const defaultParamsByFamily = {
    1: { a: 1.0, b: 1.0, c: 0.0, t0: 0.0, t1: Math.PI * 2 },
    2: { a: 1.0, b: 17.0, c: 0.0, t0: 0.0, t1: Math.PI * 2 },
    3: { a: 1.0, b: 8.6, c: 0.0, t0: 0.0, t1: Math.PI * 10 },
    4: { a: 7.6, b: 5.1, c: 0.0, t0: 0.0, t1: 10.0 },
    5: { a: 1.0, b: 4.0, c: 0.0, t0: 0.0, t1: 10.0 },
    6: { a: 4.0, b: 1.0, c: 0.0, t0: 0.0, t1: Math.PI * 2 }
};

let zoom = 1.0;
let pan = [0.0, 0.0];
let isDragging = false;
let lastMouse = [0, 0];
let selectedParamIndex = 0; // 0=a,1=b,2=c
let animating = false;
let animationSign = 1.0;

function resize(target) {
    const width = target.innerWidth;
    const height = target.innerHeight;

    canvas.width = width;
    canvas.height = height;

    gl.viewport(0, 0, width, height);
}

function updateInfoPanel() {
    document.getElementById("theme-mode").textContent = isDarkMode ? "Dark" : "Bright";
    document.getElementById("curve-name").textContent = `Curve ${family}`;
    document.getElementById("t-min").textContent = t0.toFixed(2);
    document.getElementById("t-max").textContent = t1.toFixed(2);
    document.getElementById("coef-a").textContent = params[0].toFixed(2);
    document.getElementById("coef-b").textContent = params[1].toFixed(2);
    document.getElementById("coef-c").textContent = params[2].toFixed(2);
}

function setup(shaders) {
    canvas = document.getElementById("gl-canvas");
    gl = setupWebGL(canvas, { alpha: true, preserveDrawingBuffer: false });

    program = buildProgramFromSources(gl, shaders["shader1.vert"], shaders["shader1.frag"]);
    gl.useProgram(program);
    uniformLocations.u_family = gl.getUniformLocation(program, "u_family");
    uniformLocations.u_params = gl.getUniformLocation(program, "u_params");
    uniformLocations.u_t0 = gl.getUniformLocation(program, "u_t0");
    uniformLocations.u_t1 = gl.getUniformLocation(program, "u_t1");
    uniformLocations.u_numSamples = gl.getUniformLocation(program, "u_numSamples");
    uniformLocations.u_pan = gl.getUniformLocation(program, "u_pan");
    uniformLocations.u_zoom = gl.getUniformLocation(program, "u_zoom");
    uniformLocations.u_aspectScale = gl.getUniformLocation(program, "u_aspectScale");
    gl.useProgram(null);

    applyDefaultsForFamily(1);

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const indices = new Float32Array(MAX_POINTS);
    for (let i = 0; i < MAX_POINTS; i++) indices[i] = i;
    indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const locIndex = 0;
    gl.enableVertexAttribArray(locIndex);
    gl.vertexAttribPointer(locIndex, 1, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);

    setupInput();

    resize(window);

    window.addEventListener("resize", (event) => {
        resize(event.target);
    });

    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    
    updateInfoPanel();

    window.requestAnimationFrame(animate);
}

function animate(timestamp) {
    window.requestAnimationFrame(animate);

    if (animating) {
        const delta = 0.002 * animationSign;
        params[selectedParamIndex] += delta;
        if (params[selectedParamIndex] > 20.0 || params[selectedParamIndex] < -20.0) {
            animationSign *= -1.0;
        }
        updateInfoPanel();
    }

    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);

    const w = canvas.width, h = canvas.height;
    let sx = 1.0, sy = 1.0;
    if (w > h) sx = h / w; else sy = w / h;

    gl.uniform1i(uniformLocations.u_family, family);
    gl.uniform1fv(uniformLocations.u_params, params);
    gl.uniform1f(uniformLocations.u_t0, t0);
    gl.uniform1f(uniformLocations.u_t1, t1);
    gl.uniform1i(uniformLocations.u_numSamples, numSamples);
    gl.uniform2fv(uniformLocations.u_pan, pan);
    gl.uniform1f(uniformLocations.u_zoom, zoom);
    gl.uniform2f(uniformLocations.u_aspectScale, sx, sy);

    gl.bindVertexArray(vao);
    if (drawModePoints) {
        gl.drawArrays(gl.POINTS, 0, numSamples);
    } else {
        gl.drawArrays(gl.LINE_STRIP, 0, numSamples);
    }
    gl.bindVertexArray(null);

    gl.useProgram(null);
}

loadShadersFromURLS(["shader1.vert", "shader1.frag"]).then(shaders => setup(shaders));

function toggleTheme() {
    isDarkMode = !isDarkMode;
    if (isDarkMode) {
        document.body.classList.remove('bright-mode');
        gl.clearColor(0.0, 0.0, 0.0, 1.0); // Black background for dark mode
    } else {
        document.body.classList.add('bright-mode');
        gl.clearColor(1.0, 1.0, 1.0, 1.0); // White background for bright mode
    }
    updateInfoPanel();
}

function applyDefaultsForFamily(f) {
    family = f;
    const d = defaultParamsByFamily[f];
    params[0] = d.a;
    params[1] = d.b;
    params[2] = d.c;
    t0 = d.t0;
    t1 = d.t1;
    updateInfoPanel();
}

function setupInput() {
    window.addEventListener("keydown", (e) => {
        if (e.key >= '1' && e.key <= '6') {
            applyDefaultsForFamily(parseInt(e.key));
            return;
        }
        switch (e.key) {
            case 'h':
            case 'H':
                keysPanelVisible = !keysPanelVisible;
                const keysPanel = document.getElementById("keys-panel");
                if (keysPanelVisible) {
                    keysPanel.classList.remove("hidden");
                } else {
                    keysPanel.classList.add("hidden");
                }
                break;
            case 'r':
            case 'R':
                applyDefaultsForFamily(family);
                break;
            case 'p':
            case 'P':
                drawModePoints = !drawModePoints;
                break;
            case ' ':
                animating = !animating;
                break;
            case 's':
            case 'S':
                toggleTheme();
                break;
            case 't':
                t1 += Math.PI / 8.0;
                updateInfoPanel();
                break;
            case 'T':
                t1 = Math.max(t0 + 0.0001, t1 - Math.PI / 8.0);
                updateInfoPanel();
                break;
            case 'ArrowLeft':
                selectedParamIndex = (selectedParamIndex + 2) % 3;
                break;
            case 'ArrowRight':
                selectedParamIndex = (selectedParamIndex + 1) % 3;
                break;
            case 'ArrowUp':
                animating = false;
                params[selectedParamIndex] += 0.1;
                updateInfoPanel();
                break;
            case 'ArrowDown':
                animating = false;
                params[selectedParamIndex] -= 0.1;
                updateInfoPanel();
                break;
        }
    });

    canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        const scale = Math.exp(-e.deltaY * 0.001);
        zoom *= scale;
        zoom = Math.max(0.05, Math.min(zoom, 50));
    }, { passive: false });

    canvas.addEventListener("mousedown", (e) => {
        isDragging = true;
        lastMouse = [e.clientX, e.clientY];
    });
    window.addEventListener("mouseup", () => { isDragging = false; });
    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const dx = e.clientX - lastMouse[0];
        const dy = e.clientY - lastMouse[1];
        lastMouse = [e.clientX, e.clientY];
        const w = canvas.width, h = canvas.height;
        const ndcDX = (2 * dx) / w;
        const ndcDY = (-2 * dy) / h;
        let sx = 1.0, sy = 1.0;
        if (w > h) sx = h / w; else sy = w / h;
        const worldDX = (ndcDX / sx) / Math.max(zoom, 1e-6);
        const worldDY = (ndcDY / sy) / Math.max(zoom, 1e-6);
        pan[0] += worldDX;
        pan[1] += worldDY;
    });
}
