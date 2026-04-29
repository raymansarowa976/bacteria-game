let gl;
const MAX_BACTERIA = 10;
const bacterias = [];
let bacteriaBuffer = null;
let glContext = null;
let game_points = 0;
let player_points = 0;
let mouseX = 0;
let mouseY = 0;
const bacteriasReachedThreshold = new Set();
const POINTS_TO_WIN = 50;  // New constant for points victory

export function initBacteriaSystems(glContext) {
    gl = glContext;
    gl.clearColor(0, 0, 0, 1);
    
    bacteriaBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bacteriaBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(1000), gl.DYNAMIC_DRAW);
    
    for (let i = 0; i < 3; i++) {
        createBacteria();
    }

    const canvas = gl.canvas;
    canvas.addEventListener('mousemove', (event) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = ((event.clientX - rect.left) / canvas.width) * 2 - 1;
        mouseY = ((event.clientY - rect.top) / canvas.height) * -2 + 1;
    });

    canvas.addEventListener('click', () => {
        checkMouseOver();
    });

    window.addEventListener('keydown', (event) => {
        if (event.code === "Space") {
            checkMouseOver();
        }
    });
}

function createBacteria() {
    if (bacterias.length >= MAX_BACTERIA) {
        return;
    }
    
    const colors = [
        [1.0, 0.0, 0.0, 1.0], //red
        [0.0, 1.0, 0.0, 1.0], //green
        [0.0, 0.0, 1.0, 1.0], //blue
        [1.0, 1.0, 0.0, 1.0], //yellow
        [1.0, 0.0, 1.0, 1.0], //magenta
        [0.0, 1.0, 1.0, 1.0], //cyan
        [1.0, 0.5, 0.0, 1.0], //orange
        [0.5, 0.0, 1.0, 1.0], //purple
        [0.0, 0.8, 0.2, 1.0], //lime
        [1.0, 0.4, 0.7, 1.0]  //pink
    ];
    
    let angle = Math.random() * 2 * Math.PI;
    let radius = 0.8;
    
    const bacteria = {
        id: Date.now() + Math.random(),
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        size: 0.02,
        growthSpeed: 0.005 + Math.random() * 0.01,
        color: colors[bacterias.length % colors.length],
        lastScored: 0,
        hasReachedThreshold: false,
        spawnTime: Date.now() // Track when the bacteria appears
    };
    
    bacterias.push(bacteria);
}

export function updateBacteria() {
    const currentTime = Date.now();
    
    for (const bacteria of bacterias) {
        bacteria.size = Math.min(bacteria.size + bacteria.growthSpeed, 0.15);
        
        if (bacteria.size >= 0.1 && !bacteria.hasReachedThreshold) {
            bacteria.hasReachedThreshold = true;
            bacteriasReachedThreshold.add(bacteria.id);
            game_points += 1;
        }

        document.getElementById('game_points').innerHTML = 'Game gains: ' + game_points;
        document.getElementById('player_points').innerHTML = 'Player gains: ' + player_points;
    }
    
    if (bacterias.length === 0) {
        document.getElementById('win_lose').innerHTML = 'You win! All bacteria eliminated.';
    } else if (player_points >= POINTS_TO_WIN) {
        document.getElementById('win_lose').innerHTML = 'You win! Reached 50 points!';
    } else if (game_points >= POINTS_TO_WIN) {
        document.getElementById('win_lose').innerHTML = 'You lose! Game reached 50 points!';
    }
    
    if (!document.getElementById('win_lose').innerHTML.trim() && 
        Math.random() < 0.02 && bacterias.length < MAX_BACTERIA) {
        createBacteria();
    }
}

function checkMouseOver() {
    for (let i = bacterias.length - 1; i >= 0; i--) {
        const bacteria = bacterias[i];
        const dx = mouseX - bacteria.x;
        const dy = mouseY - bacteria.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < bacteria.size) {
            bacteriasReachedThreshold.delete(bacteria.id);
            bacterias.splice(i, 1);
            
            player_points += 1;

            document.getElementById('player_points').innerHTML = 'Player gains: ' + player_points;

            return true;
        }
    }
    return false;
}

export function drawBacteria(program, a_Position, u_Color) {
    for (const bacteria of bacterias) {
        const vertices = createBacteriaVertices(bacteria);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, bacteriaBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        
        gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(a_Position);
        
        gl.uniform4f(u_Color, ...bacteria.color);
        gl.drawArrays(gl.TRIANGLE_FAN, 0, vertices.length/2);
    }
}

function createBacteriaVertices(bacteria) {
    let vertices = [];
    const numSegments = 30;
    
    vertices.push(bacteria.x, bacteria.y);
    
    for (let i = 0; i <= numSegments; i++) {
        const t = (i/numSegments) * 2 * Math.PI;
        const angle = t;
        
        vertices.push(
            bacteria.x + bacteria.size * Math.cos(angle),
            bacteria.y + bacteria.size * Math.sin(angle)
        );
    }
    return new Float32Array(vertices);
}



