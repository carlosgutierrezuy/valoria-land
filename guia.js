// Guía: remolinos de los portales, índice que sigue la lectura y elección de clase en los talentos.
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

	// ------------------------------------------------------------ el otro idioma, en el mismo apartado

	const other = document.getElementById("lang");
	other.addEventListener("click", () => {
		if (at >= 0) other.hash = parts[at].id;
		try { localStorage.setItem("lang", other.lang); } catch { /* sin almacenamiento */ }
	});
}
