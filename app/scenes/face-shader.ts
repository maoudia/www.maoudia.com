// The assistant of the site: a glossy ball, half orange (the person), half blue (the agent), a dark visor, two eyes of light and two hands.
// Everything is a distance field, so each edge stays sharp at any size. face.ts moves it.
export const FACE_VERTEX = `#version 300 es
in vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }`
export const FACE_FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size, gaze; uniform float time, night, zoom;
uniform vec3 turn;   // yaw, pitch, roll
uniform vec4 eyes;   // left closed, right closed, happy, wide
uniform vec4 mouth;  // shown, open, round, smile
uniform vec4 body;   // up, squash, wave, phase of the wave
uniform vec2 mood;   // thinking, warm cheeks

const vec3 ORANGE = vec3(1.0, 0.13, 0.004), BLUE = vec3(0.012, 0.13, 1.0);
mat2 spin(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }

/** From the room to the ball. */
vec3 toBall(vec3 p) { p.y -= body.x; p.xy = spin(turn.z) * p.xy; p.yz = spin(-turn.y) * p.yz; p.xz = spin(-turn.x) * p.xz; return p; }
vec3 scaleOf() { return vec3(1.0 + body.y * 0.5, 1.0 - body.y, 1.0 + body.y * 0.5); }
/** The visor on the front of the ball, seen flat: below 0 is inside. */
float visor(vec2 q) { vec2 d = abs(q - vec2(0.0, 0.02)) - vec2(0.36, 0.17); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.36; }
float ball(vec3 p) {
  vec3 q = toBall(p) / scaleOf(); float d = length(q) - 1.0;
  // The visor sits in a soft groove.
  if (q.z > 0.0) { float edge = visor(q.xy); d += 0.026 * exp(-pow(edge / 0.036, 2.0)) - 0.012 * smoothstep(0.02, -0.06, edge); }
  return d * 0.86;
}
vec3 handAt(float side) {
  float up = side > 0.0 ? body.z : 0.0, bob = sin(time * 1.7 + side) * 0.035;
  vec3 rest = vec3(side * 1.13, -0.66 + bob + body.x * 0.6, 0.42), high = vec3(side * 1.1 + sin(body.w) * 0.09, 0.56 + body.x, 0.55);
  vec3 think = vec3(side * 0.62, -0.86 + body.x * 0.6, 0.85); if (side > 0.0) rest = mix(rest, think, mood.x);
  return mix(rest, high, up);
}
float hand(vec3 p, float side) {
  vec3 q = p - handAt(side); q.x *= side; q.xy = spin(side > 0.0 ? mix(-0.35, 0.15 + sin(body.w) * 0.4, body.z) : -0.35) * q.xy;
  float palm = length(q * vec3(1.0, 0.88, 1.15)) - 0.185;
  vec3 t = q - vec3(-0.165, 0.07, 0.05); t.xy = spin(-0.5) * t.xy; return smin(palm, length(t * vec3(1.0, 0.72, 1.0)) - 0.062, 0.12) * 0.82;
}
vec2 map(vec3 p) { vec2 hit = vec2(ball(p), 1.0); float r = hand(p, 1.0), l = hand(p, -1.0); if (r < hit.x) hit = vec2(r, 3.0); if (l < hit.x) hit = vec2(l, 2.0); return hit; }
vec3 normal(vec3 p) { vec2 e = vec2(0.0012, -0.0012); return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }

/** A photo studio: a wide window above on the left, a thin light on the right, a warm floor. */
float box(vec2 p, vec2 half_, float soft) { vec2 d = abs(p) - half_; return smoothstep(soft, -soft, length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.08); }
vec3 studio(vec3 r) {
  vec3 light = mix(vec3(0.16, 0.18, 0.24), vec3(0.6, 0.68, 0.8), smoothstep(-0.6, 0.9, r.y)) * mix(1.0, 0.55, night);
  vec3 a = r; a.xz = spin(0.5) * a.xz; a.yz = spin(-0.78) * a.yz; if (a.z > 0.0) light += vec3(1.0, 0.98, 0.95) * 4.2 * box(a.xy / a.z, vec2(0.34, 0.13), 0.07);
  vec3 b = r; b.xz = spin(-1.25) * b.xz; if (b.z > 0.0) light += vec3(0.8, 0.9, 1.0) * 2.4 * box(b.xy / b.z, vec2(0.05, 0.62), 0.08);
  light += vec3(1.0, 0.55, 0.3) * 0.5 * smoothstep(0.2, 1.0, -r.y);
  return light;
}

float line(vec2 p, vec2 a, vec2 b) { vec2 v = p - a, w = b - a; return length(v - w * clamp(dot(v, w) / dot(w, w), 0.0, 1.0)); }
/** One eye: a pill, that closes to a line, bends into a smile or grows with surprise. */
float eye(vec2 p, float shut) {
  float happy = eyes.z, line = max(shut, happy), tall = 0.115 * (1.0 - line), thick = mix(0.082, 0.034, line) + eyes.w * 0.03, wide = line * 0.095;
  p.x += p.y * gaze.x * 0.22; p.y += (happy - shut * (1.0 - happy)) * (5.0 * p.x * p.x - 0.03);
  p -= clamp(p, -vec2(wide, tall), vec2(wide, tall)); return length(p) - thick;
}
/** The mouth: a line of light that bends, and opens on the voice. */
float lips(vec2 p) {
  float w = mix(0.12, 0.055, mouth.z), x = clamp(p.x, -w, w), bend = mouth.w * 3.2 * (1.0 - mouth.z);
  float thin = length(p - vec2(x, bend * (x * x - w * w * 0.5))) - 0.019;
  vec2 r = vec2(w + 0.012, mix(0.17, 0.09, mouth.z) * mouth.y + 0.004), q = p - vec2(0.0, bend * w * w * 0.5 * mouth.y); float k = length(q / r);
  float full = k * (k - 1.0) / max(length(q / (r * r)), 0.001), lid = q.y - mix(0.004, 0.2, mouth.z);
  float smile = length(max(vec2(full, lid) + 0.02, 0.0)) + min(max(full, lid) + 0.02, 0.0) - 0.02;
  return mix(thin, smile, smoothstep(0.04, 0.16, mouth.y));
}

vec3 shade(vec3 p, vec3 n, vec3 view, float kind, float pixel) {
  vec3 r = reflect(view, n), base; float facing = max(0.0, dot(n, -view)), fresnel = 0.045 + 0.955 * pow(1.0 - facing, 5.0), shine = 1.0; vec3 glow = vec3(0.0);
  float near = 1.0;
  if (kind < 1.5) {
    vec3 q = toBall(p) / scaleOf(); float edge = visor(q.xy), glass = q.z > 0.0 ? smoothstep(pixel, -pixel, edge) : 0.0;
    base = mix(ORANGE, BLUE, smoothstep(-0.16, 0.16, q.x + 0.05 * sin(q.y * 2.4)));
    // Where the two meet, the light is white and violet, not grey.
    base += vec3(0.62, 0.3, 0.5) * exp(-pow(q.x / 0.15, 2.0)) * 0.55;
    if (glass > 0.0) {
      // The eyes float a little behind the glass.
      vec3 v = view; v.xy = spin(turn.z) * v.xy; v.yz = spin(-turn.y) * v.yz; v.xz = spin(-turn.x) * v.xz;
      vec2 f = q.xy + v.xy / max(0.35, -v.z) * 0.1 - vec2(gaze.x * 0.17, gaze.y * 0.12 + 0.05);
      vec2 l = f - vec2(-0.235, 0.0), m = f - vec2(0.235, 0.0); float lit = min(eye(l, eyes.x), eye(m, eyes.y)), say = mouth.x > 0.02 ? lips(f - vec2(0.0, -0.265)) + (1.0 - mouth.x) * 0.05 : 1.0;
      float ink = smoothstep(pixel, -pixel, min(lit, say));
      vec3 halo = mix(vec3(1.0, 0.5, 0.2), vec3(0.3, 0.55, 1.0), smoothstep(-0.3, 0.3, f.x));
      glow = vec3(1.0, 0.99, 0.97) * ink * 1.5 + halo * (0.5 * (exp(-dot(l, l) * mix(26.0, 60.0, max(eyes.x, eyes.z))) + exp(-dot(m, m) * mix(26.0, 60.0, max(eyes.y, eyes.z)))) + 0.2 * mouth.x * exp(-dot(f + vec2(0.0, 0.265), f + vec2(0.0, 0.265)) * 70.0)) * (1.0 - ink);
      glow += vec3(1.0, 0.25, 0.3) * mood.y * 0.5 * (exp(-dot(f - vec2(-0.42, -0.17), f - vec2(-0.42, -0.17)) * 90.0) + exp(-dot(f - vec2(0.42, -0.17), f - vec2(0.42, -0.17)) * 90.0));
      vec3 deep = mix(vec3(0.0015, 0.002, 0.006), vec3(0.007, 0.011, 0.032), smoothstep(0.5, -0.6, q.y));
      base = mix(base, deep, glass); glow *= glass; near = 1.0 - glass * 0.62;
    }
    near *= 1.0 - 0.55 * exp(-pow(edge / 0.03, 2.0)) * step(0.0, q.z);
  } else base = kind < 2.5 ? ORANGE : BLUE;
  // The hands darken the ball where they come close.
  float shadow = 1.0; if (kind < 1.5) shadow = clamp(0.35 + 2.4 * min(hand(p, 1.0), hand(p, -1.0)), 0.0, 1.0);
  vec3 sun = normalize(vec3(-0.55, 0.85, 0.75)); float wrap = max(0.0, (dot(n, sun) + 0.35) / 1.35), under = max(0.0, -n.y);
  vec3 lit = base * (wrap * wrap * 1.55 * shadow + mix(0.34, 0.2, night) * (0.6 + 0.4 * n.y) + 0.2 * under);
  // Light that goes through the edge, as in a sweet.
  lit += base * pow(1.0 - facing, 2.4) * 0.5;
  return lit * near + studio(r) * fresnel * shine * near * mix(1.0, 0.8, night) + studio(normalize(mix(r, n, 0.35))) * 0.035 + glow;
}
vec3 film(vec3 c) { c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - size) / size.y / zoom * 1.6; uv.y -= 0.14;
  vec3 from = vec3(0.0, 0.0, 9.0), view = normalize(vec3(uv, 0.0) - from); float pixel = 3.4 / size.y / zoom, far = 7.2, kind = 0.0, close = 1.0; vec3 p; float edgeAt = far;
  for (int i = 0; i < 72; i++) {
    p = from + view * far; vec2 hit = map(p); if (hit.x < close) { close = hit.x; edgeAt = far; }
    if (hit.x < 0.0007) { kind = hit.y; break; } far += hit.x; if (far > 11.2) break;
  }
  float cover = 1.0;
  if (kind < 0.5) { cover = smoothstep(pixel, 0.0, close); p = from + view * edgeAt; if (cover > 0.0) kind = map(p).y; }
  vec3 paint = vec3(0.0); if (cover > 0.0) paint = film(shade(p, normal(p), view, kind, pixel));
  // A soft shadow on the ground: it gets smaller when the ball goes up.
  vec2 g = (uv - vec2(0.0, -1.42)) / vec2(0.62 - body.x * 0.7, 0.075); float ground = 0.26 * exp(-dot(g, g) * 1.3) * mix(1.0, 1.5, night);
  float alpha = cover + ground * (1.0 - cover); color = vec4(paint * cover, alpha);
}`
