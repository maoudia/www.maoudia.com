// The points of the Fusion show: the page, a face, a network, then both at once.
export const SHOW_VERTEX = `
      attribute vec3 head, net, both; attribute float light, dice; uniform float time, one, two, three, size, dim, photo; uniform vec3 person, agent; varying vec3 vColor; varying float vAlpha;
      float ease(float v, float late) { float t = clamp(v * 1.5 - late * 0.5, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
      vec3 spin(vec3 p, float a) { return vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); }
      void main() {
        float a = ease(one, dice), b = ease(two, dice), c = ease(three, dice);
        vec3 p = mix(position, spin(head, sin(time * 0.6) * 0.22), a);
        p = mix(p, spin(net * (1.0 + 0.04 * sin(time * 2.0 + net.y * 8.0)), time * 0.7), b);
        p = mix(p, spin(both, sin(time * 0.7) * 0.2), c);
        // Between two shapes, the points swirl.
        float loose = sin(a * 3.1416) + sin(b * 3.1416) + sin(c * 3.1416);
        p += vec3(sin(dice * 40.0 + time * 2.0), cos(dice * 70.0 + time * 1.7), sin(dice * 90.0)) * loose * 0.22;
        float sweep = smoothstep(0.07, 0.0, abs(p.y - 0.9 + mod(time * 0.7, 2.2)));
        // First one half each, then together everywhere.
        float half_ = step(head.x, 0.0), mixed = step(0.5, fract(dice * 7.0));
        vColor = mix(agent, person, mix(half_, mixed, max(b, c))) * (0.55 + sweep); vColor = mix(vColor, vec3(1.0), light * 0.4 * a);
        vAlpha = mix(0.5, clamp(light * 0.95 + 0.12, 0.0, 1.0), a * (1.0 - b)) ; vAlpha = mix(vAlpha, clamp(light + 0.15, 0.0, 1.0), c) * dim * (1.0 - photo * step(dice, 0.75));
        vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view;
        gl_PointSize = size * (0.013 + light * 0.012 + sweep * 0.012) / -view.z;
      }`
export const SHOW_FRAGMENT = `
      varying vec3 vColor; varying float vAlpha;
      void main() { float far = length(gl_PointCoord - 0.5) * 2.0; if (far > 1.0) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(1.0, 0.35, far)); 
        #include <colorspace_fragment>
      }`
