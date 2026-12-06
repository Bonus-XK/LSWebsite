/* 动态背景（跟随鼠标的粒子连线）
 * 与原版一致：移动端不启用、粒子数可配置；
 * 新增：尊重"减少动态效果"、页面切到后台时暂停 rAF，省电、减少主线程占用。 */
(function () {
  var isMobile =
    /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(navigator.userAgent);
  if (isMobile) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var script = document.currentScript || (function () {
    var all = document.getElementsByTagName("script");
    return all[all.length - 1];
  })();

  function attr(name, fallback) {
    return (script && script.getAttribute(name)) || fallback;
  }

  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");
  var config = {
    z: attr("zIndex", "-1"),
    opacity: attr("opacity", "0.5"),
    color: attr("color", "0,0,0"),
    count: parseInt(attr("count", "99"), 10),
  };

  canvas.id = "dz-canvas";
  canvas.style.cssText =
    "position:fixed;top:0;left:0;z-index:" + config.z + ";opacity:" + config.opacity + ";pointer-events:none";
  document.body.appendChild(canvas);

  var width = 0, height = 0;
  var mouse = { x: null, y: null, max: 20000 };
  var particles = [];
  var rafId = null;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.xa;
      p.y += p.ya;
      p.xa *= p.x > width || p.x < 0 ? -1 : 1;
      p.ya *= p.y > height || p.y < 0 ? -1 : 1;
      ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);

      // 粒子之间以及粒子与鼠标之间的连线
      for (var j = i + 1; j < particles.length; j++) {
        link(p, particles[j]);
      }
      link(p, mouse);
    }
    rafId = document.hidden ? null : requestAnimationFrame(draw);
  }

  function link(a, b) {
    if (b.x === null || b.y === null) return;
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    var dist = dx * dx + dy * dy;
    if (dist >= b.max) return;
    if (b === mouse && dist >= b.max / 2) {
      a.x -= 0.03 * dx;
      a.y -= 0.03 * dy;
    }
    var ratio = (b.max - dist) / b.max;
    ctx.beginPath();
    ctx.lineWidth = ratio / 2;
    ctx.strokeStyle = "rgba(" + config.color + "," + (ratio + 0.2) + ")";
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function start() {
    if (rafId === null && !document.hidden) rafId = requestAnimationFrame(draw);
  }

  resize();
  for (var i = 0; i < config.count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      xa: 2 * Math.random() - 1,
      ya: 2 * Math.random() - 1,
      max: 6000,
    });
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "mousemove",
    function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    },
    { passive: true }
  );
  document.addEventListener("mouseleave", function () {
    mouse.x = null;
    mouse.y = null;
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) start();
  });

  setTimeout(start, 100);
})();
