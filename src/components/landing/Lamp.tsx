"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { hazeShader, sceneShader, vertexShader } from "@/components/landing/lampShaders";
import { wordmarkLayouts, type WordmarkLayout } from "@/data/wordmark";

// The full stop of "ogarnij fizykę." is a lamp on a cord. It swings in from the
// left behind the dark letters, the front light comes up, and it comes to rest
// as the full stop. It can be grabbed and thrown.
//
// The letters are measured from the SVG among the children, so the layout stays
// in CSS and the canvas only paints the same letters in the same place.
// `data-lamp` says who shows them (globals.css): "waiting" for the first frame,
// "on" = the canvas, "off" = the SVG, because there is no WebGL.

const FREQUENCY = 2.05; // rad/s of small swings, one takes about 3 s
const DAMPING = 0.27; // 1 would stop without swinging back
const MAX_ANGLE = 1.15; // rad
const HAZE_SCALE = 1 / 3;
const MAX_PIXELS = 4_500_000; // a 4K screen gets a slightly softer picture instead of a slow one

type Scene = {
  em: number; // px per em
  radius: number;
  anchor: { x: number; y: number };
  length: number; // of the cord
};

export default function Lamp({ children, className = "" }: { children: ReactNode; className?: string }) {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "on" | "off">("waiting");

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const handle = handleRef.current;
    if (!hero || !canvas || !handle) return;
    // With less motion the CSS shows the SVG from the start
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const painter = createPainter(canvas);
    if (!painter) {
      setState("off");
      return;
    }

    let scene: Scene | null = null;
    let angle = 0; // 0 = hanging straight down
    let speed = 0;
    let grabbed: number | null = null; // angle the pointer pulls to
    let front = 0; // how far the front light is up
    let frame = 0;
    let last = 0;
    let clock = 0;
    let isVisible = false;

    function measure() {
      const svg = [...hero!.querySelectorAll<SVGSVGElement>("svg[data-layout]")].find((element) => element.clientWidth > 0);
      if (!svg) return;
      const box = hero!.getBoundingClientRect();
      const place = svg.getBoundingClientRect();
      const layout = wordmarkLayouts[svg.dataset.layout as keyof typeof wordmarkLayouts];
      const scale = place.width / layout.viewBox.width;
      const x = place.left - box.left;
      const y = place.top - box.top - layout.viewBox.y * scale; // baseline of the first line
      const length = Math.max(box.height * 1.1, place.width * 0.85);
      scene = {
        em: scale * 1000,
        radius: layout.dot.radius * scale,
        anchor: { x: x + layout.dot.x * scale, y: y + layout.dot.y * scale - length },
        length,
      };
      painter!.resize(box.width, box.height, layout, x, y, scale);
    }

    function lampPosition({ anchor, length }: Scene) {
      return { x: anchor.x + length * Math.sin(angle), y: anchor.y + length * Math.cos(angle) };
    }

    function tick(now: number) {
      if (!scene) return;
      const dt = Math.min((now - last) / 1000, 1 / 30); // after a hidden tab don't jump ahead
      last = now;
      clock += dt;
      front = Math.min(1, Math.max(0, (clock - 0.6) / 1.3));

      if (grabbed === null) {
        // Damped pendulum: angle'' = -w² sin(angle) - 2 z w angle'.
        // Semi-implicit Euler: speed first, then the angle from the new speed.
        // Unlike plain Euler it doesn't add energy, so the swing never grows.
        speed -= (FREQUENCY ** 2 * Math.sin(angle) + 2 * DAMPING * FREQUENCY * speed) * dt;
        angle += speed * dt;
      } else {
        const next = angle + (grabbed - angle) * (1 - Math.exp(-dt * 18));
        speed = dt > 0 ? speed * 0.6 + ((next - angle) / dt) * 0.4 : speed;
        angle = next;
      }
      angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle));

      const lamp = lampPosition(scene);
      handle!.style.translate = `${lamp.x}px ${lamp.y}px`;
      painter!.draw({ ...scene, lamp, front: front * front * (3 - 2 * front), time: clock });
      setState("on"); // the same value again costs nothing, React ignores it

      // At rest nothing changes on the screen, so stop using the battery
      const isResting = grabbed === null && front === 1 && Math.abs(angle) < 0.0004 && Math.abs(speed) < 0.001;
      frame = isVisible && !isResting ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (frame || !isVisible || !scene) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    measure();
    if (scene) {
      // Start left of the letters, or as far as the cord can swing
      const { anchor, length, radius } = scene as Scene;
      angle = -Math.min(MAX_ANGLE, Math.asin(Math.min(1, (anchor.x + radius * 3) / length)));
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      wake();
    });
    observer.observe(hero);
    const resizer = new ResizeObserver(() => {
      measure();
      wake();
      if (!frame && scene && clock > 0) tick(performance.now());
    });
    resizer.observe(hero);

    function pull(event: PointerEvent) {
      if (!scene || grabbed === null) return;
      const box = hero!.getBoundingClientRect();
      const dx = event.clientX - box.left - scene.anchor.x;
      const dy = event.clientY - box.top - scene.anchor.y;
      grabbed = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, Math.atan2(dx, Math.max(dy, 1))));
      wake();
    }
    function grab(event: PointerEvent) {
      grabbed = angle;
      handle!.setPointerCapture(event.pointerId); // keep getting its moves outside the handle
      pull(event);
    }
    function release() {
      grabbed = null;
      wake();
    }
    // The browser may take the GPU away (sleep, too many tabs): go back to the SVG
    function onLost(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(frame);
      isVisible = false;
      setState("off");
    }
    handle.addEventListener("pointerdown", grab);
    handle.addEventListener("pointermove", pull);
    handle.addEventListener("pointerup", release);
    handle.addEventListener("pointercancel", release);
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      handle.removeEventListener("pointerdown", grab);
      handle.removeEventListener("pointermove", pull);
      handle.removeEventListener("pointerup", release);
      handle.removeEventListener("pointercancel", release);
      canvas.removeEventListener("webglcontextlost", onLost);
      painter.destroy();
    };
  }, []);

  return (
    <section ref={heroRef} data-lamp={state} className={`relative isolate overflow-hidden ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 size-full ${state === "on" ? "" : "opacity-0"}`} />
      {children}
      {/* The part that catches the finger or the mouse, bigger than the lamp */}
      <div
        ref={handleRef}
        aria-hidden="true"
        className={`absolute top-0 left-0 z-20 -mt-12 -ml-12 size-24 cursor-grab touch-none rounded-full active:cursor-grabbing ${state === "on" ? "" : "hidden"}`}
      />
    </section>
  );
}

type Frame = Scene & { lamp: { x: number; y: number }; front: number; time: number };

// Everything that talks to WebGL: two programs, the letters as a texture and a
// small off-screen picture for the haze. Returns null when WebGL2 is missing.
function createPainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const haze = createProgram(gl, hazeShader);
  const scene = createProgram(gl, sceneShader);
  if (!haze || !scene) return null;

  // One triangle that covers the whole screen; the fragment shader does the rest
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const lettersTexture = createTexture(gl, 0);
  const hazeTexture = createTexture(gl, 1);
  const hazeTarget = gl.createFramebuffer();
  // Half floats keep the dark gradient smooth; without the extension 8 bits have to do
  const hasFloat = gl.getExtension("EXT_color_buffer_float") !== null;

  let size = { width: 0, height: 0, scale: 1 };

  function resize(width: number, height: number, layout: WordmarkLayout, x: number, y: number, unit: number) {
    const scale = Math.min(window.devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (width * height)));
    size = { width, height, scale };
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    // The letters, drawn once by the browser's own 2D canvas
    const picture = new OffscreenCanvas(canvas.width, canvas.height);
    const pen = picture.getContext("2d")!;
    for (const word of layout.words) {
      pen.setTransform(unit * scale, 0, 0, unit * scale, (x + word.x * unit) * scale, (y + word.y * unit) * scale);
      pen.fill(new Path2D(word.path));
    }
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, lettersTexture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, picture);
    gl!.generateMipmap(gl!.TEXTURE_2D); // the smaller, blurred copies
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR);

    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, hazeTexture);
    const [w, h] = hazeSize();
    if (hasFloat) gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.R16F, w, h, 0, gl!.RED, gl!.HALF_FLOAT, null);
    else gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, w, h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, hazeTarget);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, hazeTexture, 0);
  }

  function hazeSize(): [number, number] {
    return [Math.ceil(canvas.width * HAZE_SCALE), Math.ceil(canvas.height * HAZE_SCALE)];
  }

  function draw({ em, radius, anchor, lamp, front, time }: Frame) {
    const pass = (program: WebGLProgram, target: WebGLFramebuffer | null, width: number, height: number, scale: number) => {
      const at = (name: string) => gl!.getUniformLocation(program, name);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, target);
      gl!.viewport(0, 0, width, height);
      gl!.useProgram(program);
      gl!.uniform1i(at("uLetters"), 0);
      gl!.uniform1i(at("uHaze"), 1);
      gl!.uniform2f(at("uSize"), size.width, size.height);
      gl!.uniform1f(at("uScale"), scale);
      gl!.uniform2f(at("uLamp"), lamp.x, lamp.y);
      gl!.uniform2f(at("uAnchor"), anchor.x, anchor.y);
      gl!.uniform1f(at("uEm"), em);
      gl!.uniform1f(at("uRadius"), radius);
      gl!.uniform1f(at("uFront"), front);
      gl!.uniform1f(at("uTime"), time);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    };
    const [w, h] = hazeSize();
    pass(haze!, hazeTarget, w, h, size.scale * HAZE_SCALE);
    pass(scene!, null, canvas.width, canvas.height, size.scale);
  }

  function destroy() {
    gl!.deleteProgram(haze);
    gl!.deleteProgram(scene);
    gl!.deleteTexture(lettersTexture);
    gl!.deleteTexture(hazeTexture);
    gl!.deleteFramebuffer(hazeTarget);
  }

  return { resize, draw, destroy };
}

function createTexture(gl: WebGL2RenderingContext, unit: number) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return texture;
}

// Compiles and links a program, like cc + ld but inside the browser
function createProgram(gl: WebGL2RenderingContext, fragmentSource: string): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error("Lamp shader:", gl.getProgramInfoLog(program));
  return null;
}
