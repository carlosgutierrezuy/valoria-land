// La tienda de aspectos y la cuenta: cuentas.html y account.html. Lo que se vende viene de catalogo.js.
"use strict";
(() => {
	const { URL: BASE, KEY } = window.CUENTAS ?? {};
	const EN = document.documentElement.lang === "en";
	const T = EN ? {
		buy: "Buy", soon: "Coming soon", enter: "Sign in and buy", owned: "You have it", zen: (n) => `or ${n} Zen, by playing`, apart: (p) => `Separately, ${p}`, turn: "See it from every side", both: "Includes both versions",
		all: "All", groups: { pack: "Packs", skin: "Skins", espalda: "Back", cabeza: "Head", ropa: "Clothes" },
		ready: (n) => `You are signed in. To get “${n}”, press Buy.`, oldZen: (n) => `${n} Zen`, waiting: "To collect", collected: "Collected", refunded: "Refunded", yours: "Yours", returning: "Refund in progress", test: " (test)",
		undo: "Withdraw from purchase", ask: (n, p) => `We will refund ${p} and “${n}” will be removed from your characters.`, confirm: "Confirm withdrawal", keep: "Keep it",
		asked: "Withdrawal registered. The refund is on its way.", late: "The 14 days to withdraw have passed. If something is wrong with your purchase, write to us.", manual: "We have registered your withdrawal with today's date, but the refund did not go out on its own. We will send it ourselves: you do not need to do anything else.",
		paid: "Payment received. Your purchase can take a few seconds to appear.", cancelled: "Payment cancelled. You have not been charged.", already: "You already have this look, or part of this pack.",
		error: "That did not work. Try again in a moment.", expired: "Your session has expired. Sign in again.", closed: "The shop is not open yet.", signin: "Sign-in was not completed. Try again.",
		support: "Support for Valoria", supportReady: (p) => `You are signed in. To support with ${p}, press the amount.`, supportClosed: "Support is not open yet.",
		supportAsk: (p) => `We will refund ${p}. Up to 10 potions will be removed from the backpack of the character who collected them and, if it is your only contribution, so will your name on the board.`,
		names: { pendiente: "We are reviewing your name. It will appear once we approve it.", aprobado: "Your name is on the board.", rechazado: "We could not approve this name. Try another one.", quitado: "Your name is not on the board.", nombre_malo: "Use between 3 and 24 characters, without links or symbols such as < > @ /.", sin_apoyo: "To appear on the board you need a contribution that has not been refunded." },
	} : {
		buy: "Comprar", soon: "Próximamente", enter: "Entrar y comprar", owned: "Ya lo tienes", zen: (n) => `o ${n} Zen, jugando`, apart: (p) => `Por separado, ${p}`, turn: "Verlo por todos los lados", both: "Vienen las dos versiones",
		all: "Todo", groups: { pack: "Packs", skin: "Skins", espalda: "Espalda", cabeza: "Cabeza", ropa: "Ropa" },
		ready: (n) => `Ya has entrado. Para llevarte «${n}», pulsa Comprar.`, oldZen: (n) => `${n} Zen`, waiting: "Por recoger", collected: "Recogida", refunded: "Devuelta", yours: "Tuyo", returning: "Devolución en curso", test: " (prueba)",
		undo: "Desistir de la compra", ask: (n, p) => `Te devolveremos ${p} y «${n}» desaparecerá de tus personajes.`, confirm: "Confirmar desistimiento", keep: "Me lo quedo",
		asked: "Desistimiento registrado. La devolución está en camino.", late: "Ya han pasado los 14 días para desistir. Si tu compra tiene algún problema, escríbenos.", manual: "Hemos registrado tu desistimiento con fecha de hoy, pero la devolución no ha salido sola. La haremos a mano: no tienes que hacer nada más.",
		paid: "Pago recibido. Tu compra puede tardar unos segundos en aparecer.", cancelled: "Pago cancelado. No se te ha cobrado nada.", already: "Ya tienes este aspecto, o parte de este pack.",
		error: "No ha funcionado. Vuelve a intentarlo dentro de un momento.", expired: "Tu sesión ha caducado. Vuelve a entrar.", closed: "La tienda todavía no está abierta.", signin: "No se ha completado la entrada. Vuelve a intentarlo.",
		support: "Apoyo a Valoria", supportReady: (p) => `Ya has entrado. Para apoyar con ${p}, pulsa la cantidad.`, supportClosed: "Los apoyos aún no están abiertos.",
		supportAsk: (p) => `Te devolveremos ${p}. Se retirarán hasta 10 pociones de la mochila del personaje que las recogió y, si es tu única aportación, tu nombre del tablón.`,
		names: { pendiente: "Estamos revisando tu nombre. Se verá cuando lo aprobemos.", aprobado: "Tu nombre está en el tablón.", rechazado: "No hemos podido aprobar este nombre. Prueba con otro.", quitado: "Tu nombre no está en el tablón.", nombre_malo: "Usa entre 3 y 24 caracteres, sin enlaces ni signos como < > @ /.", sin_apoyo: "Para aparecer en el tablón hace falta una aportación sin devolver." },
	};
	// Solo para enseñarlo: qué se vende y a qué precio lo decide la función create-checkout-session.
	const SALE = (window.TIENDA ?? []).filter((x) => x.cents);
	const RETIRED = [{ id: "mochila", name: ["Mochila de trotamundos", "Globetrotter's Backpack"] }];  // ya no se venden, pero salen en «Tus compras»
	const GROUPS = ["pack", "skin", "espalda", "cabeza", "ropa"];
	const PLAZO = 15 * 864e5; // el mismo que en pago.ts
	const LOCALE = EN ? "en-GB" : "es-ES";
	const num = (n) => n.toLocaleString(LOCALE, { useGrouping: "always" });
	const euros = (cents) => (cents / 100).toLocaleString(LOCALE, { style: "currency", currency: "EUR" });
	const tr = (pair) => pair[EN ? 1 : 0];
	const $ = (id) => document.getElementById(id);
	const HERE = location.origin + location.pathname;
	const PASE = "valoria.cuenta", SECRETO = "valoria.entrada", TIENDA = "valoria.tienda", APOYO = "valoria.apoyo";

	const el = (tag, text, cls) => {
		const e = document.createElement(tag);
		e.textContent = text;
		if (cls) e.className = cls;
		return e;
	};
	let quiet = 0;
	const say = (text) => {
		$("mensaje").textContent = text;
		$("mensaje").hidden = !text;
		clearTimeout(quiet);
		quiet = setTimeout(() => { $("mensaje").hidden = true; }, 12000);
	};
	// El portal de la entrada se enciende en oro al entrar.
	vortex($("sky"), 3)("#8f5bff");
	const swirl = vortex($("swirl"), 2);

	// ---- sesión: dura lo que la pestaña
	let session = null;
	const keep = (s) => {
		session = s && { access: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000, user: { email: s.user.email, name: s.user.user_metadata?.full_name, since: s.user.created_at } };
		if (session) sessionStorage.setItem(PASE, JSON.stringify(session));
		else sessionStorage.removeItem(PASE);
	};
	const token = async (kind, body) => {
		const r = await fetch(`${BASE}/auth/v1/token?grant_type=${kind}`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
		if (r.status >= 500 || r.status === 429) throw new Error("auth");
		keep(r.ok ? await r.json() : null);
	};
	let renewing = null;
	async function call(path, options = {}) {
		if (session && Date.now() > session.until) {
			renewing ??= token("refresh_token", { refresh_token: session.refresh }).finally(() => { renewing = null; });
			await renewing;
		}
		const r = session && await fetch(BASE + path, { ...options, headers: { apikey: KEY, Authorization: `Bearer ${session.access}`, "Content-Type": "application/json" } });
		if (!r || r.status === 401) {
			keep(null);
			show();
			throw new Error("expired");
		}
		return r;
	}
	const url64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	async function signIn(article, amount) {
		for (const [key, value] of [[TIENDA, article], [APOYO, amount]]) {
			if (value) sessionStorage.setItem(key, value);
			else sessionStorage.removeItem(key);
		}
		const secret = url64(crypto.getRandomValues(new Uint8Array(32)));
		sessionStorage.setItem(SECRETO, secret);
		const proof = url64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret)));
		location.href = `${BASE}/auth/v1/authorize?` + new URLSearchParams({ provider: "google", prompt: "select_account", redirect_to: HERE, code_challenge: proof, code_challenge_method: "s256" });
	}
	async function signOut() {
		const pass = session?.access;
		keep(null);
		show();
		say("");
		if (pass) await fetch(`${BASE}/auth/v1/logout?scope=local`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${pass}` } }).catch(() => {});
	}

	// ---- pantalla
	let owned = new Set(), busy = false, open = true, supportOpen = false;
	function show() {
		$("panel-sin-sesion").hidden = Boolean(session);
		for (const id of ["panel-con-sesion", "historial"]) $(id).hidden = !session;
		$("arriba").classList.toggle("lit", Boolean(session));
		swirl(session ? "#ffcf5c" : "#8f5bff");
		if (!session) {
			owned = new Set();
			$("mecenas").hidden = true;
		}
		paintButtons();
		if (!session) return;
		$("email-perfil").textContent = session.user.email ?? "";
		$("nombre-perfil").textContent = session.user.name ?? "";
		$("fecha-perfil").textContent = new Date(session.user.since).toLocaleDateString(LOCALE);
	}
	const cards = new Map();
	const amounts = [...$("cantidades").children];
	function paintButtons() {
		for (const b of amounts) b.disabled = busy || !supportOpen;
		for (const [x, { button }] of cards) {
			const mine = x.pieces.some((p) => owned.has(p));
			button.textContent = mine ? T.owned : !open ? T.soon : session ? T.buy : T.enter;
			button.setAttribute("aria-label", `${button.textContent}: ${tr(x.name)}`);
			button.disabled = mine || busy || !open;
			button.classList.toggle("mine", mine);
		}
	}
	function card(x) {
		const li = el("li", "", `aspecto ${x.group}`), view = el("a", "", "figs"), button = el("button", "", "get small");
		view.href = `exposicion.html#aspecto-${x.id}`;
		view.title = T.turn;
		view.setAttribute("aria-label", `${T.turn}: ${tr(x.name)}`);
		for (const v of x.two ? ["", "_2"] : [""]) {
			const img = new Image();
			img.loading = "lazy";
			img.alt = "";
			img.src = `img/sala/aspecto-${x.id}${v}-mini.webp`;
			view.append(img);
		}
		button.type = "button";
		button.addEventListener("click", () => session ? buy(x) : signIn(x.id));
		li.append(view, el("h3", tr(x.name)));
		if (x.parts) li.append(el("p", x.parts.map(tr).join(", ") + ".", "lleva"));
		else if (x.two) li.append(el("p", T.both, "lleva"));
		li.append(el("p", euros(x.cents), "precio"), el("p", x.apart ? T.apart(euros(x.apart)) : T.zen(num(x.zen)), "zen"), button);
		cards.set(x, { li, button });
		return li;
	}
	function filter(group) {
		$("filtros").replaceChildren(...[null, ...GROUPS].map((g) => {
			const b = el("button", g ? T.groups[g] : T.all);
			b.type = "button";
			b.setAttribute("aria-pressed", String(g === group));
			b.addEventListener("click", () => {
				filter(g);
				$("filtros").querySelector("[aria-pressed=true]").focus();
			});
			return b;
		}));
		for (const [x, { li }] of cards) li.hidden = Boolean(group) && x.group !== group;
	}
	// El artículo que se eligió en la exposición o antes de entrar: se señala, pero no se compra solo.
	function point(id) {
		const x = SALE.find((s) => s.id === id);
		if (!x) return null;
		const { li } = cards.get(x);
		li.classList.add("elegido");
		li.scrollIntoView({ block: "center" });
		return x;
	}

	// ---- compras
	async function rows(path) {
		const r = await call("/rest/v1/" + path);
		if (!r.ok) throw new Error("history");
		return await r.json();
	}
	async function history() {
		const [bought, supports, zen] = await Promise.all([
			rows("compras?select=id,articulo,piezas,amount_cents,prueba,status,created_at,desistida&order=created_at.desc"),
			rows("apoyos?select=id,amount_cents,prueba,status,created_at,desistida&order=created_at.desc"),
			rows("zen_transactions?select=zen_amount,amount_cents,prueba,status,recogida,created_at&order=created_at.desc"),
		]);
		owned = new Set(bought.filter((c) => c.status === "completed").flatMap((c) => c.piezas));
		paintButtons();
		const pending = zen.reduce((n, t) => n + (t.status === "completed" && !t.recogida ? t.zen_amount : 0), 0);
		$("valor-zen").textContent = num(pending);
		$("saldo-zen").hidden = !pending;
		const line = (t, name, state, cls) => {
			const row = document.createElement("tr"), last = el("td", "");
			last.append(el("span", state, cls));
			row.append(el("td", new Date(t.created_at).toLocaleDateString(LOCALE)), el("td", name + (t.prueba ? T.test : "")), el("td", euros(t.amount_cents)), last);
			return row;
		};
		for (const s of supports) s.apoyo = true;
		const all = bought.concat(supports);
		const list = all.map((c) => {
			const x = [...(window.TIENDA ?? []), ...RETIRED].find((s) => s.id === c.articulo), name = c.apoyo ? T.support : x ? tr(x.name) : c.articulo;
			if (c.status === "refunded") return [c, line(c, name, T.refunded, "back")];
			if (c.desistida) return [c, line(c, name, T.returning, "wait")];
			const row = line(c, name, T.yours, "done");
			if (Date.now() - Date.parse(c.created_at) < PLAZO) {
				const undo = el("button", T.undo, "undo");
				undo.type = "button";
				undo.addEventListener("click", () => ask(row, c, name));
				row.lastChild.append(undo);
			}
			return [c, row];
		}).concat(zen.map((t) => [t, t.status === "refunded" ? line(t, T.oldZen(num(t.zen_amount)), T.refunded, "back") : line(t, T.oldZen(num(t.zen_amount)), ...t.recogida ? [T.collected, "done"] : [T.waiting, "wait"])]));
		list.sort(([a], [b]) => Date.parse(b.created_at) - Date.parse(a.created_at));
		$("tabla-historial").replaceChildren(...list.map(([, row]) => row));
		$("historial-vacio").hidden = list.length > 0;
		return all;
	}
	// Desistir: se pide y se confirma en dos pasos, en una fila bajo la compra.
	function ask(row, c, name) {
		$("tabla-historial").querySelector(".ask")?.remove();
		const box = el("tr", "", "ask"), cell = el("td", ""), yes = el("button", T.confirm, "get small"), no = el("button", T.keep, "get small second");
		cell.colSpan = 4;
		yes.type = no.type = "button";
		yes.addEventListener("click", () => withdraw(c, [yes, no]));
		no.addEventListener("click", () => {
			box.remove();
			row.querySelector(".undo").focus();
		});
		const both = el("p", "", "gets");
		both.append(yes, no);
		cell.append(el("p", c.apoyo ? T.supportAsk(euros(c.amount_cents)) : T.ask(name, euros(c.amount_cents))), both);
		box.append(cell);
		row.after(box);
		yes.focus();
	}
	async function withdraw(c, buttons) {
		buttons.forEach((b) => { b.disabled = true; });
		say("");
		try {
			const r = await call("/functions/v1/create-checkout-session", { method: "POST", body: JSON.stringify(c.apoyo ? { desistir_apoyo: c.id } : { desistir: c.id }) });
			const d = await r.json();
			say(r.ok ? T.asked : { fuera_de_plazo: T.late, devolucion_pendiente: T.manual }[d.error] ?? T.error);
			await watch((all) => all.some((x) => x.id === c.id && x.status === "refunded") || !r.ok);
			if (c.apoyo) await patron();
		} catch (e) {
			say(e.message === "expired" ? T.expired : T.error);
			buttons.forEach((b) => { b.disabled = false; });
		}
	}
	// El aviso de Stripe llega aparte: se mira unas cuantas veces más.
	async function watch(done) {
		for (let i = 0; i < 6; i++) {
			if (i) await new Promise((ok) => setTimeout(ok, 2000));
			if (done(await history())) return true;
		}
		return false;
	}
	// ---- apoyar a Valoria. El intento distingue otra aportación de un doble clic: cambia al volver a cargar la página o si Stripe contesta con un fallo, que si no lo repetiría.
	const tries = new Map();
	const support = (cents) => {
		if (!tries.has(cents)) tries.set(cents, crypto.randomUUID());
		return pay({ apoyo: cents, intento: tries.get(cents) });
	};
	const buy = (x) => pay({ articulo: x.id });
	// El nombre del tablón. Solo se manda al pulsar.
	const nameState = (state) => {
		$("estado-mecenas").textContent = T.names[state] ?? T.error;
		$("btn-quitar-nombre").hidden = !["pendiente", "aprobado", "rechazado"].includes(state);
	};
	async function patron() {
		const r = await call("/functions/v1/create-checkout-session", { method: "POST", body: JSON.stringify({ mecenas: true }) });
		if (!r.ok) return;
		const d = await r.json();
		$("mecenas").hidden = !d.apoya;
		$("nombre-mecenas").value = d.nombre ?? d.propuesta;
		if (d.estado) nameState(d.estado);
		else {
			$("estado-mecenas").textContent = "";
			$("btn-quitar-nombre").hidden = true;
		}
	}
	async function putName(name) {
		const buttons = $("mecenas").querySelectorAll("button");
		buttons.forEach((b) => { b.disabled = true; });
		try {
			const r = await call("/functions/v1/create-checkout-session", { method: "POST", body: JSON.stringify({ nombre: name }) });
			const d = await r.json();
			if (r.ok) nameState(d.estado);
			else $("estado-mecenas").textContent = T.names[d.error] ?? T.error;
		} catch (e) {
			if (e.message === "expired") say(T.expired);
			else $("estado-mecenas").textContent = T.error;
		}
		buttons.forEach((b) => { b.disabled = false; });
	}
	async function pay(what) {
		busy = true;
		paintButtons();
		say("");
		try {
			const r = await call("/functions/v1/create-checkout-session", { method: "POST", body: JSON.stringify({ ...what, idioma: EN ? "en" : "es" }) });
			const d = await r.json();
			if (r.ok && d.url?.startsWith("https://checkout.stripe.com/")) {
				location.href = d.url;
				return;
			}
			tries.clear();
			say({ tienda_cerrada: T.closed, apoyo_cerrado: T.supportClosed, ya_lo_tienes: T.already }[d.error] ?? T.error);
			if (d.error === "ya_lo_tienes") await history();
		} catch (e) {
			say(e.message === "expired" ? T.expired : T.error);
		}
		busy = false;
		paintButtons();
	}

	async function start() {
		if (!BASE || !KEY) {
			$("aviso-configuracion").hidden = false;
			$("estado-sesion").hidden = $("tienda").hidden = $("recoger").hidden = true;
			swirl("#8f5bff");
			return;
		}
		$("lista-aspectos").append(...SALE.map(card));
		filter(null);
		for (const b of amounts) b.addEventListener("click", () => session ? support(Number(b.dataset.centimos)) : signIn("", b.dataset.centimos));
		$("mecenas").addEventListener("submit", (e) => {
			e.preventDefault();
			putName($("nombre-mecenas").value);
		});
		$("btn-quitar-nombre").addEventListener("click", () => putName(""));
		$("btn-entrar-google").addEventListener("click", () => signIn(""));
		$("btn-cerrar-sesion").addEventListener("click", signOut);
		// Al volver de Stripe con «atrás», el navegador recupera la página con los botones apagados.
		addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

		// Los avisos de «modo de prueba» y de tienda cerrada los decide el servidor.
		fetch(`${BASE}/functions/v1/create-checkout-session`).then((r) => r.json()).then((d) => {
			$("modo-prueba").hidden = !d.prueba;
			open = d.abierta !== false;
			$("tienda-cerrada").hidden = open;
			supportOpen = d.apoyo === true;
			$("apoyo-cerrado").hidden = supportOpen;
			paintButtons();
		}).catch(() => { $("apoyo-cerrado").hidden = supportOpen; });

		const query = new URLSearchParams(location.search);
		if (location.search || location.hash.includes("error")) window.history.replaceState(null, "", HERE);
		try {
			session = JSON.parse(sessionStorage.getItem(PASE));
			const secret = sessionStorage.getItem(SECRETO);
			sessionStorage.removeItem(SECRETO);
			if (query.has("code") && secret) await token("pkce", { auth_code: query.get("code"), code_verifier: secret });
			if ((query.has("code") || query.has("error")) && !session) say(T.signin);
			show();
			const paid = query.get("pago"), before = sessionStorage.getItem(TIENDA), amount = sessionStorage.getItem(APOYO);
			sessionStorage.removeItem(TIENDA);
			sessionStorage.removeItem(APOYO);
			if (query.has("articulo")) point(query.get("articulo"));
			if (before && session && query.has("code")) {
				const x = point(before);
				if (x) say(T.ready(tr(x.name)));
			}
			const chosen = session && query.has("code") && amounts.find((b) => b.dataset.centimos === amount);
			if (chosen) {
				chosen.classList.add("elegida");
				$("apoyo").scrollIntoView();
				say(T.supportReady(euros(Number(amount))));
			}
			if (paid === "cancelado") say(T.cancelled);
			if (paid === "exito") say(T.paid);
			if (paid === "apoyo") $("gracias").hidden = $("apoyo-tarda").hidden = false;
			if (!session) return;
			const had = new Set((await history()).map((c) => c.id));
			if (paid === "exito") $("historial").scrollIntoView();
			else if (paid === "apoyo") $("apoyo").scrollIntoView();
			else return await patron();
			// Al volver de pagar, la compra puede estar ya apuntada: cuenta como nueva si es de hace un momento.
			const there = await watch((all) => all.some((c) => !had.has(c.id) || Date.now() - Date.parse(c.created_at) < 60000));
			if (there) $("apoyo-tarda").hidden = true;
			await patron();
		} catch (e) {
			show();
			say(e.message === "expired" ? T.expired : T.error);
		}
	}
	// Selector de idioma: abre la versión en el otro idioma (cuentas.html <-> account.html)
	const langBtn = document.getElementById("lang");
	if (langBtn) {
		langBtn.type = "button";
		langBtn.addEventListener("click", () => {
			location.href = document.documentElement.lang === "es" ? "account.html" : "cuentas.html";
		});
	}
	start();
})();
