//Retrieve <canvas> element
import {initBacteriaSystems, updateBacteria, drawBacteria} from './createBacteria.js';
import {createCircleDisk} from './createCircleDisk.js';
let gl;
let diskBuffer;
let program;
let a_Position;
let u_Color;

function main(){
    var canvas = document.getElementById('webgl');
    gl = canvas.getContext("webgl");
    if (!gl){
        console.log('Failed to get WebGL context');
        return;
    }

    program = initShaders(gl,"vshader", "fshader");
    if(!program){
        console.error("Failed to initialize shaders");
        return;
    }
    gl.useProgram(program);

    gl.clearColor(0,0,0,1);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.DEPTH_TEST);
    gl.viewport(0,0,canvas.width,canvas.height);

    const numSegments = 50;
    const circleDisk = createCircleDisk(0,0,0.8,numSegments);

    diskBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, diskBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, circleDisk, gl.STATIC_DRAW);

    a_Position = gl.getAttribLocation(program, "a_Position");
    u_Color = gl.getUniformLocation(program, "u_Color");

    initBacteriaSystems(gl);
    render();
}

function render(){
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.bindBuffer(gl.ARRAY_BUFFER, diskBuffer);
    gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(a_Position);

    gl.uniform4f(u_Color, 1.0,1.0,1.0,1.0);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 50 + 2);

    updateBacteria();
    drawBacteria(program, a_Position, u_Color);

    requestAnimationFrame(render);
}

window.onload = main;



