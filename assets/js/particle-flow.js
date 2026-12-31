(() => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  document.body.prepend(canvas);

  const main = document.querySelector('[role="main"]');
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const light = ["#3478ef", "#479af8", "#13b4cc", "#7067ea", "#9780ea", "#f4a345"];
  const dark = ["#75baff", "#86ceff", "#5edbe6", "#92a0ff", "#bf9cff", "#fbc582"];
  const tau = Math.PI * 2;
  const particles = [];
  let width, height, gutter, band, mobile;
  let pointerX = -1000, pointerY = -1000;
  let time = 0, last = 0, frame;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    gutter = main.getBoundingClientRect().left + 15;
    mobile = width < 768;
    band = Math.max(gutter, 23);
    const scale = Math.min(devicePixelRatio, mobile ? 1.5 : 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    ctx.lineCap = "round";

    const count = Math.min(840, Math.max(92, Math.round((band * height) / 400)));
    // Keep the same paths when the viewport changes size.
    while (particles.length < count) {
      const depth = Math.random();
      particles.push({
        right: particles.length % 2 === 0,
        start: Math.random(),
        phase: Math.random() * tau,
        spread: (Math.random() + Math.random() - 1) * (Math.random() < 0.6 ? 0.2 : 1.1),
        color: Math.floor(Math.random() * 5.45),
        depth,
        length: Math.random() < 0.4 ? 0.1 : 1.5 + 5 * depth,
        dx: 0,
        dy: 0,
      });
    }
    particles.length = count;
    draw();
  }

  function draw() {
    const colors = document.documentElement.dataset.theme === "dark" ? dark : light;
    const scroll = reduced.matches ? 0 : window.scrollY;
    const opening = reduced.matches ? 1 : 1 - 0.35 * Math.exp(-time * 1.6);
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      const { depth, phase, right } = p;
      const travel = (time * (6 + 11 * depth) + scroll * (0.025 + depth * 0.05)) / (height + 40);
      const y = ((p.start + 1 - (travel % 1)) % 1) * (height + 40) - 20;
      // Two offset waves. Align the short strokes with each curve's tangent.
      const angle = (y / height) * tau + (right ? 2.6 : -0.6) + 0.13 * Math.sin(time * 0.25 + phase);
      const offset = 0.46 + 0.39 * Math.cos(angle) + opening * p.spread + 0.05 * Math.sin(phase + time * 0.44);
      const x = right ? width - band * offset : band * offset;
      const slope = ((right ? 1 : -1) * 0.39 * band * tau * Math.sin(angle)) / height;
      const length = (p.length * (mobile ? 0.65 : 1)) / Math.sqrt(1 + slope * slope);

      const vx = x - pointerX;
      const vy = y - pointerY;
      const push = mobile || reduced.matches ? 0 : Math.max(0, 1 - (vx * vx + vy * vy) / 18000) ** 2;
      p.dx += (vx * push - p.dx) * 0.14;
      p.dy += (vy * push - p.dy) * 0.14;
      const px = x + p.dx;
      const py = y + p.dy;
      const edge = Math.min(px, width - px);
      const fade = Math.min(1, Math.max(0, (gutter - edge) / Math.min(55, gutter * 0.6)));
      ctx.globalAlpha = (0.2 + 0.47 * depth) * (0.08 + 0.92 * fade);
      ctx.strokeStyle = colors[p.color];
      ctx.lineWidth = 0.85 + depth * 1.25;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + length * slope, py + length);
      ctx.stroke();
    }
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < (mobile ? 49 : 32)) return;
    time += Math.min(now - last, 80) / 1000;
    last = now;
    draw();
  }

  function setMotion() {
    cancelAnimationFrame(frame);
    if (!reduced.matches) frame = requestAnimationFrame(animate);
    else draw();
  }

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  });
  document.documentElement.addEventListener("pointerleave", () => (pointerX = -1000));
  window.addEventListener("resize", resize);
  reduced.addEventListener("change", setMotion);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  resize();
  setMotion();
})();
