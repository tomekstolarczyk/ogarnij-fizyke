// The two GPU programs behind the hero (see Lamp.tsx). A fragment shader is a
// small C-like function that the graphics card runs for every pixel at once.
// Coordinates are CSS pixels of the hero, y grows downwards, like in the DOM.

const shared = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uLetters; // alpha = 1 inside the letters
uniform vec2 uSize;         // size of the hero
uniform float uScale;       // canvas pixels per CSS pixel
uniform vec2 uLamp;
uniform float uEm;          // font size, the unit of every distance below
out vec4 color;

// Interleaved gradient noise: a cheap dither without a visible pattern
float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

export const vertexShader = /* glsl */ `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

// 1. Light in the haze, drawn at a third of the resolution (it is blurry anyway).
//
// The lamp hangs behind the letters and there is a thin fog in front of them.
// The fog above pixel p, seen from the front, is lit by rays which crossed the
// plane of the letters somewhere on the segment from p to the lamp. So the
// light at p is an integral along that segment of "not covered by a letter".
export const hazeShader = /* glsl */ `${shared}
uniform float uTime;

// Whole-number arithmetic: with floats the two sides of a cell border would round
// differently and a line would show up there
float hash(vec2 cell) {
  uvec2 n = uvec2(ivec2(cell) + 32768) * uvec2(1597334673u, 3812015801u);
  return float((n.x ^ n.y) * 1597334673u) / 4294967295.0;
}
float noise(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x), mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x), f.y);
}
float smoke(vec2 p) {
  float sum = 0.0, weight = 0.5;
  for (int i = 0; i < 4; i++) { sum += weight * noise(p); p = p * 2.03 + 17.0; weight *= 0.5; }
  return sum;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 toLamp = uLamp - p;
  float distance = length(toLamp);

  const int STEPS = 64;
  float stepLength = distance / float(STEPS);
  // Long steps read a smaller, blurred copy of the letters, so thin gaps aren't missed
  float blur = max(0.0, log2(max(stepLength * uScale * 3.0, 1.0)));
  float start = dither(gl_FragCoord.xy);
  float open = 0.0, total = 0.0;
  for (int i = 0; i < STEPS; i++) {
    float t = (float(i) + start) / float(STEPS);
    float weight = exp(-t * 2.2) + 0.12; // most of the fog is close to the letters
    open += weight * (1.0 - textureLod(uLetters, (p + toLamp * t) / uSize, blur).a);
    total += weight;
  }
  float rays = pow(open / total, 2.2);

  float r = distance / uEm;
  float falloff = 0.62 / (1.0 + r * r * 0.95) + 0.6 / (1.0 + r * r * 20.0);
  float drift = mix(1.0, 0.45 + 1.1 * smoke(p / uEm * 1.7 + vec2(uTime * 0.05, -uTime * 0.03)), 0.55);
  color = vec4(falloff * rays * drift);
}`;

// 2. The picture: haze, cord, lamp and the letters in front of them
export const sceneShader = /* glsl */ `${shared}
uniform sampler2D uHaze;
uniform vec2 uAnchor;   // where the cord is attached, above the screen
uniform float uRadius;  // of the lamp
uniform float uFront;   // light from the front: 0 = letters are silhouettes, 1 = chalk white

const vec3 PAGE = vec3(0.0275, 0.0353, 0.0314);   // --color-background
const vec3 CHALK = vec3(0.949, 0.937, 0.906);     // --color-foreground
const vec3 GREEN = vec3(0.10, 0.80, 0.33);

void main() {
  vec2 p = vec2(gl_FragCoord.x / uScale, uSize.y - gl_FragCoord.y / uScale);
  float haze = texture(uHaze, vec2(p.x / uSize.x, 1.0 - p.y / uSize.y)).r;
  haze *= smoothstep(0.0, 0.22, 1.0 - p.y / uSize.y); // no seam where the hero ends
  vec3 light = GREEN * haze * 0.55 + vec3(0.5, 1.0, 0.7) * haze * haze * haze * 0.25;
  vec3 c = PAGE + light;

  float fromLamp = length(p - uLamp);

  // Cord: distance from the pixel to the segment anchor-lamp
  vec2 cord = uLamp - uAnchor;
  float along = clamp(dot(p - uAnchor, cord) / dot(cord, cord), 0.0, 1.0);
  float width = max(0.6, uEm * 0.0032);
  float onCord = 1.0 - smoothstep(width - 0.5, width + 0.5, length(p - uAnchor - cord * along));
  c = mix(c, mix(vec3(0.33, 0.34, 0.32), vec3(0.5, 1.0, 0.65), exp(-fromLamp / (uEm * 0.35))), onCord);

  // Lamp: a glowing ball with a small highlight of the studio's soft box
  float edge = 1.0 / (uRadius * uScale);
  float d = fromLamp / uRadius;
  float onLamp = 1.0 - smoothstep(1.0 - edge, 1.0 + edge, d);
  float depth = sqrt(max(1.0 - d * d, 0.0));
  vec3 ball = mix(vec3(0.10, 0.76, 0.32), vec3(0.62, 1.0, 0.76), pow(depth, 1.5));
  ball += 0.30 * smoothstep(0.42, 0.18, length((p - uLamp) / uRadius - vec2(-0.34, -0.42)));
  c += vec3(0.12, 0.9, 0.38) * exp(-max(d - 1.0, 0.0) * 1.1) * 0.55 * (1.0 - onLamp);
  c = mix(c, ball, onLamp);

  // Letters stand in front of everything; a bit of fog glows in front of them
  float onLetter = texture(uLetters, p / uSize).a;
  vec3 letter = CHALK * uFront + PAGE * 0.35 * (1.0 - uFront) + GREEN * haze * 0.2;
  c = mix(c, letter, onLetter);

  // Noise smaller than one step of an 8-bit colour hides the bands in dark gradients
  color = vec4(c + (dither(gl_FragCoord.xy + 7.0) - 0.5) / 255.0, 1.0);
}`;
