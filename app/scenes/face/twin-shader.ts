// The points of the digital twin: how they arrive, breathe and shine.
export const TWIN_VERTEX = `
      attribute float light; attribute float dice;
      uniform float time, merge, seam, free, shown, size;
      varying float vLight; varying float vShown;
      void main() {
        vec3 p = position;
        // Points arrive from all around. Once merged, they keep their half.
        p.xy += normalize(p.xy + vec2(0.0001, 0.12)) * (1.0 - shown) * (0.15 + dice * 0.5);
        p.z = p.z * free + sin(time * 1.3 + p.y * 14.0 + dice * 3.0) * 0.006;
        float wave = smoothstep(0.08, 0.0, abs(p.y - 0.75 + mod(time * 0.28, 1.6)));
        vLight = light + wave * 0.7; vShown = shown * (1.0 - merge * step(position.x, seam + 0.004));
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = size * (0.55 + light * 0.75 + wave * 0.5) / -view.z;
      }`
export const TWIN_FRAGMENT = `
      uniform vec3 deep, bright; varying float vLight; varying float vShown;
      void main() {
        float far = length(gl_PointCoord - 0.5);
        if (far > 0.5) discard;
        gl_FragColor = vec4(mix(deep, bright, clamp(vLight, 0.22, 1.0)), smoothstep(0.5, 0.34, far) * vShown);
        #include <colorspace_fragment>
      }`
