// Remolino a bloques de los portales, como el del juego. Lo usan la portada y la guía.
"use strict";
const STILL = matchMedia("(prefers-reduced-motion: reduce)");
// Devuelve la función que lo pinta de un color.
function vortex(canvas, arms) {
	const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
	const img = c.createImageData(w, h), px = new Uint32Array(img.data.buffer), field = [];
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const dx = (x + .5) / w - .5, dy = ((y + .5) / h - .5) * (w > h ? h / w : 1.15);
		const r = Math.hypot(dx, dy), noise = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
		field.push([Math.atan2(dy, dx), Math.log(r + .06), r, noise]);
	}
	let tones = [], seen = false, last = 0;
	function draw(t) {
		for (let i = 0; i < field.length; i++) {
			const [a, l, r, n] = field[i];
			const v = Math.sin(a * arms + l * 5 + t * 1.6) + .5 * Math.sin(a * (arms + 2) - l * 7 - t) + (n - .5) * .5 + Math.max(0, .7 - r * 1.6);
			px[i] = tones[Math.max(0, Math.min(4, Math.floor(v * 1.5 + 2)))];
		}
		c.putImageData(img, 0, 0);
	}
	function tick(now) {
		if (!seen || STILL.matches) return;
		if (now - last > 70) {
			last = now;
			draw(now / 1000);
		}
		requestAnimationFrame(tick);
	}
	new IntersectionObserver(([e]) => {
		const was = seen;
		seen = e.isIntersecting;
		if (seen && !was) requestAnimationFrame(tick);
	}).observe(canvas);
	return (hex) => {
		const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
		tones = [[.16, 0], [.34, 0], [.58, 0], [.95, 0], [1, .5]].map(([k, white]) => {
			const [r, g, b] = rgb.map((v) => Math.round(v * k + (255 - v * k) * white));
			return (255 << 24 | b << 16 | g << 8 | r) >>> 0;
		});
		draw(last / 1000);
	};
}
