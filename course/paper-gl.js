// Common depth-buffered orbit camera. Each folded model supplies its own paper and shaders.
function mountPaperMesh(canvas, {vertex, fragment, vertices, attributes, fitWidth, fitHeight}) {
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true, depth:true});
  if (!gl || !gl.getContextAttributes()?.depth) return null;
  const program = gl.createProgram(), shaders = [], buffer = gl.createBuffer();
  function destroy() {
    gl.deleteBuffer(buffer);
    for (const shader of shaders) gl.deleteShader(shader);
    gl.deleteProgram(program);
    if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { destroy(); return null; }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { destroy(); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const stride = attributes.reduce((total, [, length]) => total + length, 0);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, length] of attributes) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, length, gl.FLOAT, false, stride * 4, offset * 4);
    offset += length;
  }
  const uniform = Object.fromEntries(['right','up','eye','scale'].map(name =>
    [name, gl.getUniformLocation(program, name)]));
  gl.clearColor(0,0,0,0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LESS);
  function draw({yaw, pitch, zoom}) {
    const radians = Math.PI / 180;
    const s = Math.sin(yaw*radians), c = Math.cos(yaw*radians);
    const h = Math.sin(pitch*radians), v = Math.cos(pitch*radians);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth*dpr));
    const height = Math.max(1, Math.round(canvas.clientHeight*dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
    }
    const fit = Math.min(width/fitWidth, height/fitHeight) * zoom;
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uniform.right,c,-s,0);
    gl.uniform3f(uniform.up,-s*h,-c*h,v);
    gl.uniform3f(uniform.eye,s*v,c*v,h);
    gl.uniform2f(uniform.scale,2*fit/width,2*fit/height);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length/stride);
  }
  return {draw, destroy};
}
