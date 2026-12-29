// Sala de exposición: vitrinas con la pieza elegida, que se gira con el ratón, el dedo o las flechas.
"use strict";
{
	const $ = (id) => document.getElementById(id);
	const CLASSES = ["caballero", "arcanista", "centinela"], TURNS = 16;
	const SAY = {
		es: { all: "Todas", every: "Cualquier clase", from: (n) => `Desde el nivel ${n}`, level: (n) => `Nivel ${n}`, start: "Al empezar", evo: "Solo se puede llevar tras la última evolución.", craft: "Se fabrica con materiales de criaturas míticas.", two: "Con 2 piezas", four: "Con las 4 piezas", parts: "Piezas", stats: "Atributos de base", turns: (a, b) => `${a} pasa a ser ${b}.`, wears: "Lleva: ", turn: "Girar la pieza", filter: "Clase",
			kinds: "Tipo", any: "Todos", groups: { pack: "Packs", skin: "Skins", espalda: "Espalda", cabeza: "Cabeza", ropa: "Ropa" }, versions: "Versión", nope: "Solo con Zen", euros: "En la tienda", once: (p) => `${p}, impuestos incluidos. Pago único.`, playing: "Jugando", zen: (n) => `${n} Zen, en el espejo encantado.`, has: "Incluye", apart: (list, p) => `${list}. Por separado cuestan ${p}.`, both: "Vienen las dos versiones.", buy: "Ver en la tienda", unsold: "No se vende: solo se consigue jugando.", author: "Autor del dibujo original" },
		en: { all: "All", every: "Any class", from: (n) => `From level ${n}`, level: (n) => `Level ${n}`, start: "At the start", evo: "Can only be worn after the final evolution.", craft: "Crafted with materials from mythical creatures.", two: "With 2 pieces", four: "With all 4 pieces", parts: "Pieces", stats: "Base stats", turns: (a, b) => `${a} becomes ${b}.`, wears: "Wearing: ", turn: "Turn the piece", filter: "Class",
			kinds: "Type", any: "All", groups: { pack: "Packs", skin: "Skins", espalda: "Back", cabeza: "Head", ropa: "Clothes" }, versions: "Version", nope: "Zen only", euros: "In the shop", once: (p) => `${p}, taxes included. One-time payment.`, playing: "By playing", zen: (n) => `${n} Zen, at the enchanted mirror.`, has: "Includes", apart: (list, p) => `${list}. Bought separately they cost ${p}.`, both: "Both versions are included.", buy: "See it in the shop", unsold: "Not for sale: you can only get it by playing.", author: "Author of the original drawing" },
	};
	const texts = [...document.querySelectorAll("[data-en]")];
	for (const e of texts) e.dataset.es = e.textContent;
	let lang = "es";
	try { lang = localStorage.getItem("lang") || (navigator.language.startsWith("es") ? "es" : "en"); } catch { /* sin almacenamiento */ }
	if (!SAY[lang]) lang = "en";
	const say = () => SAY[lang], tr = (pair) => pair[lang === "es" ? 0 : 1];
	const className = (c) => tr(SALA.evo[c].name);
	// Un atributo: ["+5%", "Defensa", "Defense"].
	const stat = ([v, es, en]) => `${v}\u00a0${tr([es, en])}`;
	const euros = (cents) => (cents / 100).toLocaleString(lang === "es" ? "es-ES" : "en-GB", { style: "currency", currency: "EUR" });
	const number = (n) => n.toLocaleString(lang === "es" ? "es-ES" : "en-GB");

	function el(tag, text, ...kids) {
		const e = document.createElement(tag);
		if (text != null) e.textContent = text;
		e.append(...kids);
		return e;
	}
	const css = (e, cls) => { e.className = cls; return e; };
	function img(src, w, h) {
		const i = el("img");
		i.loading = "lazy";
		i.alt = "";
		i.width = w;
		i.height = h;
		i.src = src;
		return i;
	}
	function choice(text, on, act) {
		const b = el("button", text);
		b.type = "button";
		b.setAttribute("aria-pressed", String(on));
		b.onclick = act;
		return b;
	}
	// Los colores oscuros o apagados se avivan: tienen que leerse sobre la noche.
	function bright(hex) {
		let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
		const top = Math.max(...rgb);
		rgb = rgb.map((v) => v * 245 / top);
		const light = (rgb[0] * 3 + rgb[1] * 6 + rgb[2]) / 10, k = Math.max(0, (135 - light) / (255 - light));
		return "#" + rgb.map((v) => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
	}

	// ------------------------------------------------------------ evoluciones

	let hero = "caballero";
	function paintTree() {
		const data = SALA.evo[hero];
		$("evoluciones").className = "evos " + hero;
		$("classes").replaceChildren(...CLASSES.map((c) => choice(className(c), c === hero, () => {
			hero = c;
			paintTree();
			$("classes").querySelector("[aria-pressed=true]").focus();
		})));
		const base = css(el("div", null, el("h3", say().start), css(el("div", null, img(`img/${hero}.webp`, 400, 760), el("h4", tr(data.name))), "form")), "tier base");
		$("tree").replaceChildren(base, ...data.tiers.map((t) => css(el("div", null, el("h3", say().level(t.level)), ...t.options.map((o) => {
			const [a, aEn, b, bEn] = o.skill;
			return css(el("div", null, img(`img/sala/evolucion-${o.id}.webp`, 602, 700), el("h4", tr(o.name)), el("p", tr(o.desc)),
				css(el("p", null, ...o.bonus.map((s) => el("span", stat(s)))), "up"), el("p", say().turns(tr([a, aEn]), tr([b, bEn]))),
				css(el("p", say().wears + o.wears.map(tr).join(", ") + "."), "wears")), "form");
		})), "tier")));
	}

	// ------------------------------------------------------------ vitrinas

	const HOME = { armadura: "dragon", arma: "espada_runica", alas: "alas_tempestad", aspecto: "demonio" };
	const GROUPS = ["pack", "skin", "espalda", "cabeza", "ropa"];
	const halls = Object.keys(HOME).map((kind) => {
		const box = $(kind), q = (s) => box.querySelector(s), piece = q(".piece"), info = q(".info"), pick = q(".shelf .pick"), shelf = q(".shelf ul");
		// Los aspectos se reparten por tipo y no por clase, y algunos tienen dos versiones.
		const looks = kind === "aspecto", all = looks ? TIENDA : SALA[kind], fits = (x, k) => looks ? x.group === k : x.cls.includes(k);
		let version = 0;
		const swirl = q("canvas") && vortex(q("canvas"), 2);
		let cls = null, now = all.find((x) => x.id === HOME[kind]), turn = 0, ready = false, spin = 0, loadTurn = 0;

		function face(n) {
			turn = ((Math.round(n) % TURNS) + TURNS) % TURNS;
			piece.style.backgroundPosition = `${turn % 4 * 100 / 3}% ${Math.floor(turn / 4) * 100 / 3}%`;
			piece.setAttribute("aria-valuenow", turn + 1);
		}
		// Al elegirla da una vuelta entera, para enseñar que se puede girar.
		function show() {
			const mine = ++loadTurn, src = `img/sala/${kind}-${now.id}${version ? "_2" : ""}.webp`, pre = new Image();
			cancelAnimationFrame(spin);
			piece.classList.add("wait");
			pre.onload = () => {
				if (mine !== loadTurn) return;
				piece.style.backgroundImage = `url(${src})`;
				piece.classList.remove("wait");
				face(0);
				if (STILL.matches) return;
				const from = performance.now();
				const step = (t) => {
					const k = Math.min(1, Math.max(0, (t - from) / 1100));
					face(TURNS * (1 - (1 - k) ** 3));
					if (k < 1) spin = requestAnimationFrame(step);
				};
				spin = requestAnimationFrame(step);
			};
			pre.src = src;
		}
		function choose(x, link) {
			now = x;
			version = 0;
			paint();
			show();
			if (link) history.replaceState(null, "", `#${kind}-${x.id}`);
		}
		function lookInfo(s) {
			const kids = [css(el("p", now.cents ? euros(now.cents) : s.nope), "level"), el("h3", tr(now.two && version ? now.two[1] : now.name)), css(el("p", `${s.groups[now.group]} · ${s.every}`), "wearer")];
			const rows = [];
			if (now.parts) rows.push([s.has, s.apart(now.parts.map(tr).join(", "), euros(now.apart))]);
			if (now.cents) rows.push([s.euros, s.once(euros(now.cents))]);
			rows.push([s.playing, s.zen(number(now.zen))]);
			if (now.by) rows.push([s.author, `${now.by[1]}, «${now.by[0]}» (${now.by[2]}).`]);
			if (now.two) kids.push(el("p", s.both));
			kids.push(el("dl", null, ...rows.map(([a, b]) => el("div", null, el("dt", a), el("dd", b)))));
			if (now.cents) {
				const link = css(el("a", s.buy), "get");
				link.href = `${lang === "es" ? "cuentas" : "account"}.html?articulo=${now.id}`;
				kids.push(css(el("p", null, link), "gets"));
			} else kids.push(el("p", s.unsold));
			info.replaceChildren(...kids);
			const two = q(".two");
			two.hidden = !now.two;
			two.setAttribute("role", "group");
			two.setAttribute("aria-label", s.versions);
			two.replaceChildren(...(now.two ?? []).map((name, i) => choice(tr(name), i === version, () => {
				version = i;
				paint();
				show();
				two.querySelector("[aria-pressed=true]").focus();
			})));
		}
		function gearInfo(s) {
			const kids = [css(el("p", s.from(now.level)), "level"), el("h3", tr(now.name))];
			const who = now.cls.length === CLASSES.length ? s.every : now.cls.map(className).join(", ");
			kids.push(css(el("p", now.fam ? `${tr(now.fam)} · ${who}` : who), "wearer"));
			if (now.desc) kids.push(el("p", tr(now.desc)));
			const rows = now.parts ? [[s.two, now.two.map(stat).join(", ")], [s.four, now.four.map(stat).join(", ")], [s.parts, now.parts.map(tr).join(", ")]] : [[s.stats, now.stats.map(stat).join(", ")]];
			kids.push(el("dl", null, ...rows.map(([a, b]) => el("div", null, el("dt", a), el("dd", b)))));
			if (now.craft) kids.push(el("p", s.craft));
			if (now.evo && kind !== "alas") kids.push(el("p", s.evo));
			info.replaceChildren(...kids);
		}
		function paint() {
			const c = bright(now.color), s = say();
			box.style.setProperty("--c", c);
			swirl?.(now.color);
			piece.setAttribute("aria-label", `${s.turn}: ${tr(now.name)}`);
			pick.setAttribute("role", "group");
			pick.setAttribute("aria-label", looks ? s.kinds : s.filter);
			if (kind !== "alas") pick.replaceChildren(...[null, ...looks ? GROUPS : CLASSES].map((k) => choice(looks ? k ? s.groups[k] : s.any : k ? className(k) : s.all, k === cls, () => {
				cls = k;
				if (k && !fits(now, k)) choose(all.find((x) => fits(x, k)), true);
				else paint();
				pick.querySelector("[aria-pressed=true]").focus();
			})));
			looks ? lookInfo(s) : gearInfo(s);
			const at = shelf.scrollLeft;
			shelf.replaceChildren(...all.filter((x) => !cls || fits(x, cls)).map((x) => {
				const b = choice(null, x === now, () => {
					choose(x, true);
					shelf.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
				});
				b.append(img(`img/sala/${kind}-${x.id}-mini.webp`, 120, 88), el("span", looks ? x.cents ? euros(x.cents) : "Zen" : x.level));
				b.style.setProperty("--c", bright(x.color));
				b.title = tr(x.name);
				b.setAttribute("aria-label", `${tr(x.name)}. ${looks ? x.cents ? euros(x.cents) : s.nope : s.from(x.level)}`);
				return el("li", null, b);
			}));
			const on = shelf.querySelector("[aria-pressed=true]")?.parentNode;
			shelf.scrollLeft = at;
			// En el móvil es una tira: que la elegida no quede fuera de la vista.
			if (on && shelf.scrollWidth > shelf.clientWidth && (on.offsetLeft - shelf.offsetLeft < at || on.offsetLeft - shelf.offsetLeft + on.offsetWidth > at + shelf.clientWidth))
				shelf.scrollLeft = on.offsetLeft - shelf.offsetLeft - (shelf.clientWidth - on.offsetWidth) / 2;
		}

		let grab = null;
		piece.onpointerdown = (e) => {
			cancelAnimationFrame(spin);
			grab = [e.clientX, turn];
			piece.setPointerCapture(e.pointerId);
		};
		piece.onpointermove = (e) => { if (grab) face(grab[1] - (e.clientX - grab[0]) / 22); };
		piece.onpointerup = piece.onpointercancel = () => { grab = null; };
		piece.onkeydown = (e) => {
			const d = { ArrowRight: -1, ArrowUp: -1, ArrowLeft: 1, ArrowDown: 1 }[e.key];
			if (!d) return;
			e.preventDefault();
			cancelAnimationFrame(spin);
			face(turn + d);
		};
		// La hoja de la pieza no se baja hasta acercarse a su vitrina.
		new IntersectionObserver(([e], o) => {
			if (!e.isIntersecting) return;
			o.disconnect();
			if (!ready) show();
			ready = true;
		}, { rootMargin: "300px" }).observe(q(".stage"));
		return { kind, all, paint, open: (x) => { cls = null; ready = true; choose(x); } };
	});

	// ------------------------------------------------------------ idioma y enlaces a una pieza

	function paint() {
		document.documentElement.lang = lang;
		for (const e of texts) e.textContent = e.dataset[lang];
		document.title = lang === "es" ? "Sala de exposición de Valoria Land" : "Valoria Land exhibition hall";
		for (const e of document.querySelectorAll(".guide, #guide")) e.href = lang === "es" ? "guia.html" : "guide.html";
		for (const e of document.querySelectorAll("a.shop")) e.href = (lang === "es" ? "cuentas.html" : "account.html") + (e.closest("nav") ? "#tienda" : "");
		$("lang").textContent = lang === "es" ? "English" : "Español";
		$("lang").lang = lang === "es" ? "en" : "es";
		paintTree();
		for (const h of halls) h.paint();
	}
	$("lang").onclick = () => {
		lang = lang === "es" ? "en" : "es";
		try { localStorage.setItem("lang", lang); } catch { /* sin almacenamiento */ }
		paint();
	};
	function visit() {
		for (const h of halls) {
			const x = h.all.find((p) => location.hash === `#${h.kind}-${p.id}`);
			if (!x) continue;
			h.open(x);
			$(h.kind).scrollIntoView();
		}
	}
	vortex($("sky"), 3)("#7d4ddb");
	paint();
	visit();
	addEventListener("hashchange", visit);
}
