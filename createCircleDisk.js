export function createCircleDisk(centerX, centerY, radius, numSegments){
    const vertices = [centerX, centerY];
    const angleStep = (2 * Math.PI)/numSegments;

    for(let i = 0; i <= numSegments; i++){
        const angle = i * angleStep;
        vertices.push(centerX + radius * Math.cos(angle));
        vertices.push(centerY + radius * Math.sin(angle));

    }
    console.log("Generated Circle Vertices:", vertices);
    return new Float32Array(vertices);

}