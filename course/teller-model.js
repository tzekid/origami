// A finished fortune teller seen from the finger-pocket side. A quadrant of
// the small folded square has two square layers, each creased on its diagonal.
// Only the two outside edges join the flap to its backing. Leaving the other
// two edges free makes a pocket with a pointed end, open toward the center.
const tellerModel = (() => {
  const sub = (a, b) => a.map((n, i) => n - b[i]);
  const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const unit = a => a.map(n => n / Math.hypot(...a));

  function makePaper() {
    const center = [0, 0, 0], faces = [];
    const drop = -.36, span = Math.sqrt(1 - drop * drop);
    // Fold the cross-shaped backing, keeping each triangle's sides at
    // 1, 1 and sqrt(2). The deeper solution pulls the four tips together.
    const tipXY = (span - Math.SQRT2 * drop * drop) / (1 + drop * drop);
    const tipZ = (1 - span * tipXY) / drop;
    // The free corner has the same distances to both seam ends and the tip
    // as the center. Reflect the center across that plane to pop the flap.
    const n = [drop - tipZ, drop - tipZ, 2 * tipXY - span];
    const lip = n.map(c => 2 * c * dot([span, 0, drop], n) / dot(n, n));
    const onX = [-1, 1].map(s => [s * span, 0, drop]);
    const onY = [-1, 1].map(s => [0, s * span, drop]);
    for (const [i, sx] of [-1, 1].entries()) for (const [j, sy] of [-1, 1].entries()) {
      const x = onX[i], y = onY[j], tip = [sx * tipXY, sy * tipXY, tipZ];
      const free = [sx * lip[0], sy * lip[1], lip[2]];
      for (const flap of [false, true]) {
        const corner = flap ? free : center, opposite = flap ? center : free;
        for (const [side, end] of [x, y].entries()) {
          const points = [corner, end, tip];
          let normal = unit(cross(sub(end, corner), sub(tip, corner)));
          if (dot(normal, sub(opposite, corner)) > 0) normal = normal.map(t => -t);
          faces.push({
            points, normal, uv: [[0, 0], side === 0 ? [1, 0] : [0, 1], [1, 1]],
            kind: flap ? 1 : 0, count: sy > 0 ? 1 : 2, sx, sy
          });
        }
      }
    }
    return faces;
  }

  // This guide occupies the space a fingertip enters. It starts just outside
  // one index pocket, passes between its lips, and ends short of the tip.
  // Its own triangles take part in the same depth test as the paper.
  function entryGuide(paper) {
    const pocket = paper.filter(f => f.sx === 1 && f.sy === -1);
    const [center, , tip] = pocket[0].points;
    const free = pocket[2].points[0];
    const mouth = center.map((v, k) => (v + free[k]) / 2);
    const along = sub(tip, mouth);
    const direction = unit(along), first = unit([1,1,0]);
    const second = cross(direction, first);
    const point = t => mouth.map((v,k) => v + t * along[k]);
    const ring = (t, radius) => Array.from({length:6}, (_, i) => {
      const a = i * Math.PI / 3;
      return point(t).map((v,k) => v + radius * (first[k]*Math.cos(a) + second[k]*Math.sin(a)));
    });
    const tail = ring(-.30, .018), shaft = ring(.02, .018), head = ring(.02, .067);
    const end = point(.22), start = point(-.30), triangles = [];
    function add(a, b, c) {
      triangles.push({points:[a,b,c], normal:unit(cross(sub(b,a), sub(c,a))),
        uv:[[0,0],[0,0],[0,0]], kind:2, count:0});
    }
    for (let i=0; i<6; i++) {
      const j = (i+1)%6;
      add(tail[i],tail[j],shaft[j]); add(tail[i],shaft[j],shaft[i]);
      add(start,tail[j],tail[i]);
      add(shaft[i],shaft[j],head[j]); add(shaft[i],head[j],head[i]);
      add(head[i],head[j],end);
    }
    return triangles;
  }

  const vertex = `
    attribute vec3 position, normal;
    attribute vec2 coord;
    attribute float kind, count;
    uniform vec3 right, up, eye;
    uniform vec2 scale;
    varying vec2 uv;
    varying float layer, marks, outside, shade;
    void main() {
      vec3 p = position - vec3(0., 0., -.30);
      gl_Position = vec4(dot(p, right)*scale.x, dot(p, up)*scale.y, -.40*dot(p, eye), 1.);
      uv = coord; layer = kind; marks = count;
      outside = dot(normal, eye);
      vec3 facing = outside >= 0. ? normal : -normal;
      shade = .86 + .15*dot(facing, normalize(vec3(-.48, -.32, .82)));
    }`;
  const fragment = `
    precision mediump float;
    varying vec2 uv;
    varying float layer, marks, outside, shade;
    float disk(vec2 center) {
      return 1. - smoothstep(.044, .053, distance(uv, center));
    }
    void main() {
      if (layer > 1.5) {
        gl_FragColor = vec4(vec3(.64,.26,.12) * shade, 1.);
        return;
      }
      bool exterior = outside >= 0.;
      vec3 ink = vec3(.12,.25,.23);
      vec3 paper;
      if (layer > .5) {
        paper = exterior ? vec3(.49,.74,.66) : vec3(.72,.80,.71);
        // The narrow exposed edge follows the V of the free corner.
        float lip = min(uv.x, uv.y);
        paper = mix(vec3(.13,.31,.29), paper, smoothstep(.006,.018,lip));
        float marksHere = marks < 1.5 ? disk(vec2(.13,.25))
          : max(disk(vec2(.08,.215)), disk(vec2(.18,.31)));
        // The finger guides wrap over the exposed lip and are visible from
        // either side of that lip. Other layers can completely obscure them.
        paper = mix(paper, ink, marksHere);
      } else {
        paper = exterior ? vec3(.90,.77,.60) : vec3(.97,.89,.73);
      }
      // Inside the pocket, light falls off toward its closed point.
      if (!exterior)
        paper *= 1. - .34 * smoothstep(.18,1.,min(uv.x,uv.y));
      float diagonal = abs(uv.x - uv.y);
      if (layer < .5 && exterior) {
        // Four triangular flaps meet here. Their loose edges go diagonally
        // from the center to the outer corners. Each triangle bends again
        // along its own middle, which stays continuous and unoutlined.
        paper *= .89 + .11 * smoothstep(.012,.065,diagonal);
        paper = mix(vec3(.41,.32,.24), paper, smoothstep(.007,.026,diagonal));
        paper *= .66 + .34*smoothstep(.035,.67,max(uv.x,uv.y));
      } else {
        paper *= .88 + .12 * smoothstep(.001,.013,diagonal);
      }
      float seam = 1. - max(uv.x, uv.y);
      paper *= .82 + .18 * smoothstep(.003,.014,seam);
      gl_FragColor = vec4(paper * shade, 1.);
    }`;

  function mount(canvas) {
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
    const faces = makePaper();
    const vertices = faces.concat(entryGuide(faces)).flatMap(f => f.points.flatMap((p, i) => [
      ...p, ...f.normal, ...f.uv[i], f.kind, f.count
    ]));
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    let offset = 0;
    for (const [name, length] of [['position',3], ['normal',3], ['coord',2], ['kind',1], ['count',1]]) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, length, gl.FLOAT, false, 40, offset * 4);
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
      const fit = Math.min(width/2.18, height/2.51) * zoom;
      gl.viewport(0,0,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uniform.right,c,-s,0);
      gl.uniform3f(uniform.up,-s*h,-c*h,v);
      gl.uniform3f(uniform.eye,s*v,c*v,h);
      gl.uniform2f(uniform.scale,2*fit/width,2*fit/height);
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length/10);
    }
    return {draw, destroy};
  }
  return {mount, makePaper, entryGuide};
})();
