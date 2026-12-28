// How the graphics card paints the brain. `shift` in fibreVertex moves the two ends of a fibre with their neurons.
export const SKIN_VERTEX = `attribute float fold, glow; uniform float time, size, awake, day, focus; uniform vec3 person, agent; varying vec3 vColor; varying float vAlpha;
      void main() {
        vec3 p = position; float breath = 1.0 + 0.008 * sin(time * 1.1); p *= breath * mix(1.35, 1.0, awake);
        vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view;
        float back = smoothstep(-8.6, -5.2, view.z), wave = smoothstep(0.12, 0.0, abs(position.x + 1.9 - mod(time * 0.45, 5.5)));
        vec3 base = mix(person, agent, smoothstep(-0.25, 0.25, position.z));
        vColor = mix(base + glow * 0.7 + wave * 0.25, base * (0.92 - 0.35 * fold - 0.2 * glow), day);
        vAlpha = (pow(fold, 2.2) * 0.42 + 0.05 + glow * 0.6 + wave * 0.22) * mix(0.3, 1.0, back) * awake * (1.0 + day * 0.7) * (1.0 - focus * 0.5 * (1.0 - glow));
        gl_PointSize = size * (0.55 + fold * 0.6 + glow * 1.3) / -view.z;
      }`
export const SKIN_FRAGMENT = `varying vec3 vColor; varying float vAlpha; void main() { float far = length(gl_PointCoord - 0.5); if (far > 0.5) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(0.5, 0.1, far)); }`

export const fibreVertex = (
  neurons: number,
) => `attribute vec3 info; attribute vec2 ends; attribute float on; uniform vec2 shift[${neurons}]; uniform float awake; varying vec3 vInfo; varying float vOn;
      void main() { vInfo = info; vOn = on; float t = info.x; vec3 p = position - normal * 0.007 * sin(t * 3.1416) * (1.0 - on * 0.7); vec4 view = modelViewMatrix * vec4(p, 1.0); view.xy += mix(shift[int(ends.x + 0.5)], shift[int(ends.y + 0.5)], t) * -view.z; gl_Position = projectionMatrix * view; }`
export const FIBRE_FRAGMENT = `uniform float time, awake, day, focus; uniform vec3 person, agent; varying vec3 vInfo; varying float vOn;
      void main() {
        float run = fract(time * (0.22 + vOn * 0.4) + vInfo.y), head = smoothstep(0.16, 0.0, run * 1.2 - vInfo.x) * step(vInfo.x, run * 1.2);
        vec3 color = mix(person, agent, vInfo.z);
        gl_FragColor = vec4(mix(color, mix(vec3(1.0), color * 0.5, day), head * 0.7), (0.1 + day * 0.12 + vOn * 0.5 + head * (0.25 + vOn * 0.75)) * awake * mix(1.0, vOn, focus));
      }`
