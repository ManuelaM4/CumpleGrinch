// Luciérnagas flotando + polvo mágico que sigue el dedo o el mouse
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lienzo = document.getElementById("polvo");
  const ctx = lienzo.getContext("2d");
  const ajustar = () => { lienzo.width = innerWidth; lienzo.height = innerHeight; };
  addEventListener("resize", ajustar);
  ajustar();

  const luciernagas = Array.from({ length: 40 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    fase: Math.random() * 6.28, r: 1 + Math.random() * 2,
  }));
  let chispas = [];

  addEventListener("pointermove", (e) => {
    for (let i = 0; i < 2; i++) {
      chispas.push({ x: e.clientX, y: e.clientY, vx: Math.random() - 0.5, vy: Math.random(), vida: 1 });
    }
  });

  function punto(x, y, r, color, alfa) {
    ctx.globalAlpha = alfa;
    ctx.fillStyle = ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function animar(t) {
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    luciernagas.forEach((l) => {
      l.y -= 0.2;
      l.x += Math.sin(t / 1000 + l.fase) * 0.4;
      if (l.y < -10) l.y = lienzo.height + 10;
      punto(l.x, l.y, l.r, "#fff3a3", 0.5 + 0.5 * Math.sin(t / 500 + l.fase));
    });
    chispas = chispas.filter((c) => c.vida > 0);
    chispas.forEach((c) => {
      c.x += c.vx; c.y += c.vy; c.vida -= 0.025;
      punto(c.x, c.y, 2, "#ffe27a", Math.max(c.vida, 0));
    });
    requestAnimationFrame(animar);
  }
  requestAnimationFrame(animar);
})();
