// Lo que se mueve en la portada: el remolino de los portales, los jefes y el visor de capturas.
"use strict";
{
	const $ = (id) => document.getElementById(id);
	// id, nivel, color, jefe, nombre es/en, jefe es/en, frase es/en. Salen de client/data (dungeons, mobs, en).
	const GATES = [
		["guardian", 1, "#b18aff", "guardian", "Mazmorra del Guardián", "Guardian's Dungeon", "Guardián de la Mazmorra", "Dungeon Guardian", "El Guardián levanta los puños ante una puerta que ya no recuerda.", "The Guardian raises its fists before a door it no longer remembers."],
		["laberinto", 4, "#ffcf5c", "", "Laberinto Cambiante", "Shifting Labyrinth", "Un jefe al azar", "A random boss", "Los pasillos cambian de sitio en cada visita.", "The corridors move on every visit."],
		["cripta", 10, "#8fe0c8", "rey_esqueleto", "Cripta de Huesos", "Crypt of Bones", "Rey Esqueleto", "Skeleton King", "El Rey Esqueleto se levanta. Aún lleva puesta la corona de otra guerra.", "The Skeleton King rises, still wearing the crown of another war."],
		["magma", 30, "#ff7a3d", "demonio_magma", "Foso de Magma", "Magma Pit", "Demonio de Magma", "Magma Demon", "El Demonio de Magma deja de cavar. Sobre su cabeza hay una aldea.", "The Magma Demon stops digging. There is a village above its head."],
		["colmena", 55, "#a6d84a", "madre_enjambre", "Colmena Hundida", "Sunken Hive", "Madre del Enjambre", "Swarm Mother", "La Madre del Enjambre se coloca delante de sus crías.", "The Swarm Mother steps in front of her young."],
		["santuario", 90, "#7fe08a", "coloso_raiz", "Santuario Hundido", "Sunken Sanctuary", "Thalgrun, el Coloso de Raíz", "Thalgrun, the Root Colossus", "Thalgrun aprieta sus raíces alrededor de la grieta. No quiere soltarla.", "Thalgrun tightens his roots around the rift. He will not let go."],
		["boveda", 130, "#8fd8ff", "reina_escarcha", "Bóveda de Escarcha", "Frost Vault", "Isvara, la Reina de Escarcha", "Isvara, the Frost Queen", "Isvara abre los ojos. «Cuatro nombres. Decidme cuál sois.»", "Isvara opens her eyes. “Four names. Tell me which one you are.”"],
		["fundicion", 215, "#ff6a3a", "titan_escoria", "Fundición Abisal", "Abyssal Foundry", "Titán de Escoria", "Slag Titan", "El Titán de Escoria martillea un clavo tan largo como una torre.", "The Slag Titan hammers a nail as long as a tower."],
		["ciudadela", 270, "#6ab8ff", "senor_tormenta", "Ciudadela de la Tormenta", "Storm Citadel", "Kaelthor, Señor de la Tormenta", "Kaelthor, Lord of the Storm", "Kaelthor apunta con su lanza. Ya no distingue quién sube a ayudarle.", "Kaelthor levels his spear. He can no longer tell who climbs up to help him."],
		["observatorio", 330, "#8f9cff", "astronomo", "Observatorio Roto", "Broken Observatory", "El Astrónomo sin Rostro", "The Faceless Astronomer", "El Astrónomo no aparta el ojo de la lente. Donde tenía la cara no hay nada.", "The Astronomer keeps his eye to the lens. Where his face was, there is nothing."],
		["eclipse", 420, "#b06cff", "heraldo_eclipse", "Umbral del Eclipse", "Eclipse Threshold", "Vhaldren, Heraldo del Eclipse", "Vhaldren, Herald of the Eclipse", "Vhaldren esconde algo bajo la capa. «Nadie vendrá a ayudaros. Nunca vino nadie.»", "Vhaldren hides something under his cloak. “No one will come to help you. No one ever came.”"]
	];
	const SAY = {
		es: { level: (n) => `Desde el nivel ${n}`, shots: { prev: "Anterior", next: "Siguiente", close: "Cerrar", one: "Captura" } },
		en: { level: (n) => `From level ${n}`, shots: { prev: "Previous", next: "Next", close: "Close", one: "Screenshot" } },
	};
	const ALT_EN = {
		p_magma: "The Magma Demon in its pit", p_portal: "The portal to the Guardian's Dungeon at night",
		p_eclipse: "Three shadows attack in the Eclipse Threshold", p_aldea_aire: "A marble village seen from the air", p_exposicion: "The display room with armour and weapons",
	};
	const calm = matchMedia("(prefers-reduced-motion: reduce)");
	const english = () => document.documentElement.lang !== "es";
	const say = () => SAY[english() ? "en" : "es"];

	// ------------------------------------------------------------ remolino a bloques, como el del juego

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
			if (!seen || calm.matches) return;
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
	vortex($("vortex"), 3)("#8f5bff");
	const swirl = vortex($("swirl"), 2);

	// ------------------------------------------------------------ mazmorras

	let at = 0;
	const buttons = GATES.map(([id, level, color], i) => {
		const li = document.createElement("li"), b = document.createElement("button"), img = document.createElement("img"), n = document.createElement("span");
		b.type = "button";
		img.src = `img/arcos/${id}.webp`;
		img.alt = "";
		img.width = 480;
		img.height = 587;
		img.loading = "lazy";
		n.textContent = level;
		b.style.setProperty("--c", color);
		b.append(img, n);
		b.onclick = () => show(i);
		b.onkeydown = (e) => {
			const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: GATES.length - 1 }[e.key];
			if (to === undefined || !buttons[to]) return;
			e.preventDefault();
			show(to);
			buttons[to].focus();
		};
		li.append(b);
		$("rail").append(li);
		return b;
	});
	function words() {
		const [, level, , , ...t] = GATES[at], k = english() ? 1 : 0;
		$("gLevel").textContent = say().level(level);
		$("gName").textContent = t[k];
		$("gBoss").textContent = t[2 + k];
		$("gTale").textContent = t[4 + k];
		buttons.forEach((b, i) => {
			b.setAttribute("aria-pressed", String(i === at));
			b.setAttribute("aria-label", `${GATES[i][4 + k]}. ${say().level(GATES[i][1])}`);
		});
	}
	async function show(i) {
		if (i === at) return;
		at = i;
		const [id, , color, boss] = GATES[i], img = $("boss");
		words();
		$("gate").style.setProperty("--c", color);
		swirl(color);
		$("arch").src = `img/arcos/${id}.webp`;
		img.style.opacity = 0;
		const next = new Image();
		next.src = `img/jefes/${boss || "guardian"}.webp`;
		try { await next.decode(); } catch { /* se verá el portal sin jefe */ }
		if (at !== i) return;
		img.src = next.src;
		img.width = next.naturalWidth;
		img.height = next.naturalHeight;
		img.classList.toggle("unknown", !boss);
		img.style.opacity = 1;
		if (!calm.matches) img.animate([{ opacity: 0, transform: "translate(-50%, -14%) scale(.5)" }, { opacity: 1, offset: .35 }, { transform: "translate(-50%, 0) scale(1)" }], { duration: 620, easing: "cubic-bezier(.2,.9,.25,1)" });
	}
	$("gate").style.setProperty("--c", GATES[0][2]);
	swirl(GATES[0][2]);

	// ------------------------------------------------------------ capturas

	const links = [...document.querySelectorAll("#shots a")], viewer = $("viewer"), [prev, next, close] = viewer.querySelectorAll("button");
	const altEs = links.map((a) => a.firstElementChild.alt);
	let shot = 0;
	function open(i) {
		shot = (i + links.length) % links.length;
		const from = links[shot], img = viewer.querySelector("img");
		img.src = from.href;
		img.alt = viewer.querySelector("p").textContent = from.firstElementChild.alt;
	}
	links.forEach((a, i) => a.addEventListener("click", (e) => {
		if (e.ctrlKey || e.metaKey || e.shiftKey) return;
		e.preventDefault();
		open(i);
		viewer.showModal();
	}));
	prev.onclick = () => open(shot - 1);
	next.onclick = () => open(shot + 1);
	close.onclick = () => viewer.close();
	viewer.onclick = (e) => { if (e.target === viewer) viewer.close(); };
	viewer.onkeydown = (e) => {
		if (e.key === "ArrowLeft") open(shot - 1);
		if (e.key === "ArrowRight") open(shot + 1);
	};

	function speak() {
		words();
		links.forEach((a, i) => { a.firstElementChild.alt = english() ? ALT_EN[a.firstElementChild.dataset.a] : altEs[i]; });
		const s = say().shots;
		viewer.setAttribute("aria-label", s.one);
		prev.setAttribute("aria-label", s.prev);
		next.setAttribute("aria-label", s.next);
		close.setAttribute("aria-label", s.close);
	}
	document.addEventListener("idioma", speak);
	speak();
}
