// Web de Valoria Land. Lo que llega del servidor lo han escrito otros: siempre con textContent.
"use strict";
{
	const { URL: BASE, KEY } = window.CONFIG;
	const LIVE = Boolean(BASE && KEY);
	const SHOW = LIVE || location.search === "?ejemplo";  // sin servidor, el ranking solo se ve así, con datos de ejemplo
	const PAGE = 50;
	const $ = (id) => document.getElementById(id);
	const CLASSES = { caballero: ["Caballero", "Knight"], arcanista: ["Arcanista", "Arcanist"], centinela: ["Centinela", "Sentinel"], oraculo: ["Oráculo", "Oracle"], nigromante: ["Nigromante", "Necromancer"] };
	// El español de la página está en el HTML; aquí va su inglés y lo que se escribe desde el código.
	const EN = {
		ranking: "Ranking", news: "News", lead: "Build your village, step through the portals and challenge what waits inside.",
		filmTitle: "The last light", filmLead: "Cénit, the Nadir and the night Valoria broke into a thousand fragments. The story of the world in just over a minute, narrated and subtitled in Spanish.",
		showTitle: "See it in action", artTitle: "How we picture it", artLead: "Illustrations made with AI, inspired by the game. They are not screenshots.", startTitle: "Start in three steps",
		step1: "Download the ZIP file. It is under 60 MB and needs no sign-up.", step2: "Extract all of it into a folder: right-click, “Extract All”.",
		step3: "Open ValoriaLand.exe (on Linux, ValoriaLand.x86_64) and create your character. New versions arrive from inside the game.",
		warn: "This is an independent game that is not signed with Microsoft yet, so Windows may warn you the first time you open it. Download it only from this page. If you trust it, press “More info” and “Run anyway”.",
		lan: "To play together with the free edition, everyone must be on the same network, such as your home wifi.", cookies: "This website uses no cookies or analytics.",
		download: "Download free for Windows", downloadLinux: "Download free for Linux",
		about1: "Choose one of three classes and climb to level 500. Your class evolves twice and, once at the top, you can reset and start again stronger.",
		about2: "Outside, a world to mine and build; inside the portals, dungeons with their own boss. The free edition is played solo or with anyone on your own network.",
		guide: "Guide", account: "Account and shop", shopNav: "Shop", soonNav: "Coming next", classTitle: "Choose how you fight", k1: "War Knight", k1t: "Melee. Takes the hits and protects the group. The simplest choice to start with.",
		k2: "Arcanist", k2t: "Ranged magic. Hits many enemies at once, but is fragile.", k3: "Sentinel", k3t: "Bow and support. Lands critical hits from afar and heals.",
		t2: "Open group portals", t2d: "One for three players and two for five, each on their own computer and on the same network.",
		t3: "Grow your home", t3d: "Mine, craft and build. Decorate with trophies and paintings from the quests you complete.",
		t4: "Meet in the plaza", t4d: "From level 15, an island for up to 16 players with trading, a notice board and a duel arena.",
		guideLong: "Read the guide and commands", soonTitle: "Coming next", soonLead: "We are working on this. It is not in the version you download here yet, and it may change.",
		s4: "Ovens and ingots", s4d: "Metal is smelted in an oven with coal or wood, and stoking the fire can earn you an extra ingot. There are three: the basic oven, the smelting furnace and the runic crucible.",
		s5: "Orichalcum, the rarest metal", s5d: "Mine it in the final boss's chamber and, with a lot of luck, in group portals. The veins are not in plain sight: you have to look for them.",
		s8: "Fire, fireplaces and sky", s8d: "New flames on torches and campfires, a sky with more natural clouds, and fireplaces for your home: a small one, and a large one where you can sit and watch the fire.",
		s6: "More balanced combat", s6d: "At high levels, the points you spend will count for more compared with your gear. The Gloom Blade will also send out a ranged wave when its slash hits nobody.",
		s7: "New version notices", s7d: "The game will tell you while you play when an update is out, so you can save and install it when it suits you.",
		s1: "Online play with Steam", s1d: "A Steam edition that lets you visit your friends' worlds and enter portals together without being on the same network.",
		s3: "Global ranking", s3d: "A table of the most advanced characters, here on the website and inside the game. Only those who choose to take part will appear.",
		q7: "What does the shop sell?", a7: "Only looks for your character. They give no advantage, and you can also get all of them by playing. Weapons, armor and wings with stats are not sold.",
		faqTitle: "Frequently asked questions", q1: "Do I have to pay or sign up?", a1: "No. The free edition is downloaded and played without an account.",
		q2: "Can I play online with my friends?", a2: "Not with the free edition yet: you must be on the same network. Online play will come with the Steam edition.",
		q3: "Does it work on Mac, Linux or mobile?", a3: "On 64-bit Windows and Linux. The Linux version is new and lightly tested: if something fails, please tell us. Not on Mac or mobile yet.",
		q4: "What computer do I need?", a4: "We have not measured minimum requirements yet. If it runs slowly, lower the graphics quality in Settings.",
		q5: "Where is my save stored?", a5: "On your computer, outside the game folder. That is why you can update without losing your characters. If you like, “Save to the cloud” also stores them with your Google account, so you can continue on another computer.",
		q6: "Can I play with a controller and in English?", a6: "Yes to both. You can change the language on the start screen.",
		rankingTitle: "Global ranking", sample: "These are sample characters: the ranking is not running yet.", place: "Place", character: "Character", level: "Level", resets: "Resets", more: "Show more",
		how: "To appear here: in the game, open “My lobby”, go to “Global ranking” and press “Take part”. It is voluntary.", newsTitle: "Latest feats", privacy: "Privacy",
		skip: "Skip to content", portals: "Portals", classesNav: "Classes", hall: "Exhibition", social: "Social", getNav: "Download", gatesTitle: "Eleven portals. How far will you get?", worldTitle: "On the other side, your village", socialTitle: "Follow the adventure", socialLead: "Videos, screenshots and news of every version. On Discord you can tell us what breaks and what you would like to see.", n_discord: "Talk to us", n_itch: "Game page", credit: "Skill emblems:", tajo_poderoso: "Mighty Slash", grito_guerra: "War Cry", torbellino: "Whirlwind", embestida: "Charge", bola_fuego: "Fireball", escudo_hielo: "Ice Shield", cadena_rayos: "Chain Lightning", meteoro: "Meteor", disparo_multiple: "Multishot", bendicion: "Natural Healing", flecha_perforante: "Piercing Arrow", lluvia_flechas: "Rain of Arrows",
	};
	const SAY = {
		es: { all: "Todas", classes: "Clase", loading: "Cargando…", empty: "Todavía no hay nadie. Puedes ser la primera persona.", noNews: "Todavía no hay noticias.", fail: "No se pudo cargar. Prueba de nuevo dentro de un rato.", missing: "Este personaje no sale en público.", close: "Cerrar ficha", evolutions: "Evoluciones", bosses: "Jefes", played: "Horas jugadas",
			nivel: (v) => ` ha llegado al nivel ${v}.`, evolucion: (v) => v > 1 ? " ha evolucionado por segunda vez." : " ha evolucionado.", reset: (v) => ` ha hecho su reset ${v}.` },
		en: { all: "All", classes: "Class", loading: "Loading…", empty: "Nobody here yet. You could be the first.", noNews: "No news yet.", fail: "Could not load. Try again in a while.", missing: "This character is not public.", close: "Close profile", evolutions: "Evolutions", bosses: "Bosses", played: "Hours played",
			nivel: (v) => ` reached level ${v}.`, evolucion: (v) => v > 1 ? " evolved for the second time." : " evolved.", reset: (v) => ` completed reset ${v}.` },
	};
	const spanish = {};
	for (const e of document.querySelectorAll("[data-t]")) spanish[e.dataset.t] = e.textContent;
	let lang = "es";
	try { lang = localStorage.getItem("lang") || (navigator.language.startsWith("es") ? "es" : "en"); } catch { /* sin almacenamiento */ }
	if (!SAY[lang]) lang = "en";
	let cls = null, people = [], news = null, turn = 0, rankSay = "loading", feedSay = "loading", full = false, open = null, openTurn = 0;
	const say = () => SAY[lang];
	const className = (c) => CLASSES[c][lang === "es" ? 0 : 1];

	// ------------------------------------------------------------ datos

	const sampleId = (i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
	const SAMPLE = [["Lumbre", "caballero", 212, 1, 2, 9, 412], ["Brisa del Norte", "centinela", 447, 0, 2, 10, 301], ["Umbra", "nigromante", 318, 0, 2, 8, 233], ["Sol de Alba", "oraculo", 251, 0, 2, 6, 180], ["Cuarzo", "arcanista", 164, 0, 1, 5, 96], ["Roble", "caballero", 97, 0, 1, 4, 51], ["Musgo", "centinela", 50, 0, 1, 2, 22], ["Tinta", "arcanista", 18, 0, 0, 1, 6]]
		.map(([name, c, level, resets, evolutions, bosses, hours], i) => ({ place: i + 1, char: sampleId(i), name, class: c, level, resets, evolutions, bosses, played: hours * 3600 }));
	const SAMPLE_NEWS = [[6, "nivel", 50], [6, "evolucion", 1], [1, "nivel", 400], [0, "reset", 1], [3, "nivel", 250], [4, "nivel", 150]]
		.map(([i, kind, value], n) => ({ char: SAMPLE[i].char, name: SAMPLE[i].name, class: SAMPLE[i].class, kind, value, at: new Date(Date.now() - (n * 9 + 2) * 3600e3).toISOString() }));

	async function call(name, params) {
		if (!LIVE) {
			if (name === "get_feed") return SAMPLE_NEWS;
			if (name === "get_profile") return SAMPLE.find((p) => p.char === params.p_char) ?? null;
			return SAMPLE.filter((p) => !params.p_class || p.class === params.p_class).map((p, i) => ({ ...p, place: i + 1 })).slice(params.p_offset);
		}
		const r = await fetch(`${BASE}/rest/v1/rpc/${name}`, { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY }, body: JSON.stringify(params), signal: AbortSignal.timeout(15000) });
		if (!r.ok) throw new Error(String(r.status));
		return r.json();
	}
	const good = (p) => p && typeof p.name === "string" && typeof p.char === "string" && Object.hasOwn(CLASSES, p.class);
	const list = (v, ok) => {
		if (!Array.isArray(v)) throw new Error("lista");
		return v.filter(ok);
	};

	// ------------------------------------------------------------ pintar

	function el(tag, text, ...kids) {
		const e = document.createElement(tag);
		if (text != null) e.textContent = text;
		e.append(...kids);
		return e;
	}
	function link(p) {
		const a = el("a", p.name);
		a.href = "#p=" + encodeURIComponent(p.char);
		a.dir = "auto";
		return a;
	}
	const num = (v) => Number(v).toLocaleString(lang);

	function paint() {
		document.documentElement.lang = lang;
		for (const e of document.querySelectorAll("[data-t]")) e.textContent = (lang === "es" ? spanish : EN)[e.dataset.t];
		for (const e of document.querySelectorAll(".guide")) e.href = lang === "es" ? "guia.html" : "guide.html";
		for (const e of document.querySelectorAll("a.shop")) e.href = lang === "es" ? "cuentas.html" : "account.html";
		$("lang").textContent = lang === "es" ? "English" : "Español";
		$("lang").lang = lang === "es" ? "en" : "es";
		$("filter").setAttribute("aria-label", say().classes);
		$("filter").replaceChildren(...[null, ...Object.keys(CLASSES)].map((c) => {
			const b = el("button", c ? className(c) : say().all);
			b.type = "button";
			b.setAttribute("aria-pressed", String(c === cls));
			b.onclick = () => {
				cls = c;
				people = [];
				loadRanking();
				$("filter").querySelector("[aria-pressed=true]").focus();
			};
			return b;
		}));
		$("rows").replaceChildren(...people.map((p) => el("tr", null, el("td", num(p.place)), el("td", null, link(p), el("small", className(p.class))), el("td", num(p.level)), el("td", num(p.resets)))));
		$("rankState").textContent = rankSay ? say()[rankSay] : "";
		$("more").hidden = !full;
		$("feed").replaceChildren(...(news ?? []).map((n) => {
			const at = new Date(n.at);
			return el("li", null, link(n), say()[n.kind](num(n.value)), el("time", isNaN(at) ? "" : at.toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" })));
		}));
		$("feedState").textContent = feedSay ? say()[feedSay] : "";
		paintProfile();
		document.dispatchEvent(new Event("idioma"));  // lo escucha escena.js
	}

	function paintProfile() {
		const box = $("profile");
		box.hidden = open === null;
		if (open === null) return;
		const close = el("button", say().close);
		close.type = "button";
		close.onclick = () => { location.hash = "ranking"; };
		if (typeof open === "string") {
			box.replaceChildren(el("p", say()[open]), close);
			return;
		}
		const name = el("h3", open.name);
		name.dir = "auto";
		const facts = [["place", open.place], ["level", open.level], ["resets", open.resets], ["evolutions", open.evolutions], ["bosses", open.bosses], ["played", Math.floor(open.played / 3600)]];
		box.replaceChildren(name, el("p", className(open.class)), el("dl", null, ...facts.map(([k, v]) => el("div", null, el("dt", say()[k] ?? (lang === "es" ? spanish : EN)[k]), el("dd", num(v))))), close);
	}

	// ------------------------------------------------------------ cargar

	async function loadRanking() {
		const mine = ++turn;
		rankSay = "loading";
		full = false;
		paint();
		try {
			const got = list(await call("get_ranking", { p_limit: PAGE, p_offset: people.length, p_class: cls }), good);
			if (mine !== turn) return;
			people = people.concat(got);
			full = got.length === PAGE;
			rankSay = people.length ? "" : "empty";
		} catch {
			if (mine !== turn) return;
			rankSay = "fail";
			full = people.length > 0;
		}
		paint();
	}
	async function loadFeed() {
		try {
			news = list(await call("get_feed", { p_limit: 20 }), (n) => good(n) && ["nivel", "evolucion", "reset"].includes(n.kind));
			feedSay = news.length ? "" : "noNews";
		} catch {
			feedSay = "fail";
		}
		paint();
	}
	async function loadProfile() {
		const id = /^#p=([0-9a-f-]{36})$/i.exec(location.hash)?.[1];
		const mine = ++openTurn;
		open = id ? "loading" : null;
		paintProfile();
		if (!id) return;
		try {
			const p = await call("get_profile", { p_char: id });
			if (mine !== openTurn) return;
			open = good(p) ? p : "missing";
		} catch {
			if (mine !== openTurn) return;
			open = "fail";
		}
		paintProfile();
		$("profile").scrollIntoView({ block: "center" });
		$("profile").focus({ preventScroll: true });
	}

	$("lang").onclick = () => {
		lang = lang === "es" ? "en" : "es";
		try { localStorage.setItem("lang", lang); } catch { /* sin almacenamiento */ }
		paint();
	};
	$("more").onclick = loadRanking;
	document.querySelector(".sample").hidden = LIVE;
	if (SHOW) {
		addEventListener("hashchange", loadProfile);
		loadRanking();
		loadFeed();
		loadProfile();
	} else {
		for (const e of document.querySelectorAll(".live")) e.hidden = true;
		paint();
	}
}
