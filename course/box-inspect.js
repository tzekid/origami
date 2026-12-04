// Display only the exposed sheet layers. The authoring mesh retains all 128
// original triangles; collapsing coincident layers here avoids depth flicker.
const boxModel = (() => {
  const vertex = `
    attribute vec3 position, normal;
    attribute vec2 innerPaper, outerPaper;
    uniform vec3 right, up, eye;
    uniform vec2 scale;
    varying vec3 place, surfaceNormal;
    varying vec2 paper;
    varying float inBox;
    void main() {
      vec3 p = position - vec3(0.,0.,.5);
      gl_Position = vec4(dot(p,right)*scale.x, dot(p,up)*scale.y, -.40*dot(p,eye), 1.);
      inBox = step(0., dot(normal,eye));
      surfaceNormal = mix(-normal,normal,inBox);
      paper = mix(outerPaper,innerPaper,inBox);
      place = position;
    }`;
  const fragment = `
    precision mediump float;
    varying vec3 place, surfaceNormal;
    varying vec2 paper;
    varying float inBox;
    void main() {
      // UV coordinates refer to the original unfolded diamond. Its free
      // edges make the four diagonal seams on the floor, only from inside.
      float cutEdge = abs(4.-abs(paper.x)-abs(paper.y))*.7071;
      float edgeInk = 1.-smoothstep(.006,.021,cutEdge);
      // The first two folds cross the square. They leave gentle creases on
      // the otherwise uninterrupted underside and on the returned paper.
      float line = min(abs(paper.x),abs(paper.y));
      float oldCrease = 1.-smoothstep(.002,.021,line);
      float onBase = abs(surfaceNormal.z);
      float wallDistance = 1.-max(abs(place.x),abs(place.y));
      float fromCorner = mix(place.z,wallDistance,onBase);
      float cornerShade = inBox*(1.-smoothstep(.0,.32,fromCorner));
      float rim = (1.-onBase)*smoothstep(.966,.998,place.z);
      // Light the two directions of wall differently so their upright corner
      // remains readable even when the near wall occludes the entire floor.
      float light = .81 + .22*dot(surfaceNormal, normalize(vec3(-.72,.35,.79)));
      float horizontal = mix(abs(place.x),abs(place.y),abs(surfaceNormal.x));
      float sideFold = (1.-onBase)*smoothstep(.962,.999,horizontal);
      vec3 color = vec3(.64,.79,.71)*light;
      color *= 1.-.15*cornerShade-.047*oldCrease-.085*sideFold;
      color = mix(color, vec3(.32,.44,.37)*light, .74*edgeInk);
      color = mix(color,vec3(.86,.90,.80)*light,.70*rim);
      gl_FragColor = vec4(color,1.);
    }`;
  function mount(canvas) {
    const vertices = boxInspectSheet.flatMap(([points,normal,inner,outer]) =>
      points.flatMap((p,i) => [...p,...normal,...inner[i],...outer[i]]));
    // The 2×2×1 closed box fits at every default-zoom angle, including
    // diagonally across its two tall corners and directly underneath.
    return mountPaperMesh(canvas, {
      vertex, fragment, vertices, fitWidth:3.23, fitHeight:3.35,
      attributes:[['position',3], ['normal',3], ['innerPaper',2], ['outerPaper',2]]
    });
  }
  return {mount};
})();
