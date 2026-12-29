// Guía: remolinos de los portales, índice que sigue la lectura elección de clase en los talentos y recetas de crafteo.
"use strict";
{
	const css = (e, name) => getComputedStyle(e).getPropertyValue(name).trim();
	for (const c of document.querySelectorAll(".arch canvas")) vortex(c, 2)(css(c, "--c"));

	// ------------------------------------------------------------ índice

	const toc = document.querySelector(".toc"), links = [...toc.children];
	const parts = links.map((a) => document.querySelector(a.hash));
	let at = -1;
	function follow() {
		const line = innerHeight * .35;
		let now = parts.findLastIndex((s) => s.getBoundingClientRect().top <= line);
		if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) now = parts.length - 1;
		if (now === at) return;
		links[at]?.removeAttribute("aria-current");
		at = now;
		if (at < 0) return;
		const a = links[at];
		a.setAttribute("aria-current", "true");
		toc.scrollTo({ left: a.offsetLeft - (toc.clientWidth - a.offsetWidth) / 2, behavior: STILL.matches ? "auto" : "smooth" });
	}
	addEventListener("scroll", follow, { passive: true });
	addEventListener("resize", follow);
	follow();

	// ------------------------------------------------------------ una clase cada vez (sin JavaScript se ven las tres)

	const box = document.getElementById("builds"), builds = [...box.children], pick = document.createElement("div");
	pick.className = "pick";
	const buttons = builds.map((b) => {
		const x = document.createElement("button");
		x.type = "button";
		x.className = b.classList[1];
		x.textContent = b.querySelector("h3").textContent;
		x.onclick = () => choose(b);
		pick.append(x);
		return x;
	});
	function choose(b) {
		builds.forEach((o, i) => {
			o.hidden = o !== b;
			buttons[i].setAttribute("aria-pressed", String(o === b));
		});
	}
	box.before(pick);
	choose(builds[0]);

	// ------------------------------------------------------------ crafteo: una dificultad cada vez, buscador y salto a los materiales

	const recipes = document.getElementById("recipes"), bands = [...recipes.children];
	const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
	const levels = document.createElement("div"), find = document.createElement("input"), count = document.createElement("p");
	const cards = [...recipes.querySelectorAll(".cards > li")].map((li) => [li, plain(li.textContent)]);
	const kinds = [...recipes.querySelectorAll(".kind")], before = kinds.map((d) => d.open);
	const sums = kinds.map((d) => d.querySelector("summary span")), totals = sums.map((x) => x.textContent);
	levels.className = "pick";
	const tabs = bands.map((b) => {
		const x = document.createElement("button");
		x.type = "button";
		x.className = b.classList[1];
		x.textContent = b.querySelector("h4").textContent;
		x.onclick = () => { clear(); level(b); };
		levels.append(x);
		return x;
	});
	function level(b) {
		bands.forEach((o, i) => {
			o.hidden = b !== null && o !== b;
			tabs[i].setAttribute("aria-pressed", String(o === b));
		});
	}
	find.type = "search";
	find.className = "find";
	find.placeholder = find.ariaLabel = recipes.dataset.find;
	count.className = "count";
	count.setAttribute("role", "status");
	let searching = false;
	function search() {
		const words = plain(find.value).split(/\s+/).filter(Boolean);
		if (!words.length) {
			if (searching) { clear(); level(bands[0]); }
			return;
		}
		if (!searching) kinds.forEach((d, i) => { before[i] = d.open; });
		searching = true;
		let n = 0;
		for (const [li, text] of cards) {
			li.hidden = !words.every((x) => text.includes(x));
			if (!li.hidden) n++;
		}
		level(null);
		const some = (e) => e.querySelector(".cards > li:not([hidden])") !== null;
		kinds.forEach((d, i) => {
			sums[i].textContent = d.querySelectorAll(".cards > li:not([hidden])").length;
			d.hidden = !(d.open = sums[i].textContent !== "0");
		});
		for (const b of bands) b.hidden = !some(b);
		count.textContent = n ? `${recipes.dataset.found} ${n}` : recipes.dataset.none;
	}
	function clear() {
		if (!searching) return;
		searching = false;
		find.value = count.textContent = "";
		for (const [li] of cards) li.hidden = false;
		kinds.forEach((d, i) => { d.hidden = false; d.open = before[i]; sums[i].textContent = totals[i]; });
	}
	find.addEventListener("input", search);
	recipes.before(find, count, levels);
	level(bands[0]);

	function show(id) {
		const e = id.startsWith("o-") && document.getElementById(id);
		if (!e) return;
		const b = e.closest(".band");
		if (b) { clear(); level(b); }
		for (let d = e.closest("details"); d; d = d.parentElement.closest("details")) d.open = true;
		e.scrollIntoView({ block: "center", behavior: "auto" });
	}
	addEventListener("hashchange", () => show(location.hash.slice(1)));
	document.getElementById("crafteo").addEventListener("click", (ev) => {
		const a = ev.target.closest('a[href^="#o-"]');
		if (a && a.hash === location.hash) show(a.hash.slice(1));  // otra vez el mismo: no hay hashchange
	});
	show(location.hash.slice(1));

	// ------------------------------------------------------------ el otro idioma, en el mismo apartado

	const other = document.getElementById("lang");
	other.addEventListener("click", () => {
		if (at >= 0) other.hash = parts[at].id;
		try { localStorage.setItem("lang", other.lang); } catch { /* sin almacenamiento */ }
	});
}
