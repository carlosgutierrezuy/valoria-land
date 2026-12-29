// Páginas de cuenta: cuentas.html y account.html. Entrada con Google, saldo y compra de Zen.
"use strict";
(() => {
	const { URL: BASE, KEY } = window.CUENTAS ?? {};
	const EN = document.documentElement.lang === "en";
	const T = EN ? {
		buy: "Buy", enter: "Sign in to buy", ready: "You are signed in. Choose your pack.", stripe: "Zen purchase", waiting: "To collect", collected: "Collected", refunded: "Refunded", test: " (test)",
		paid: "Payment received. Your Zen can take a few seconds to appear.", cancelled: "Payment cancelled. You have not been charged.",
		error: "That did not work. Try again in a moment.", expired: "Your session has expired. Sign in again.", closed: "The shop is not open yet.", signin: "Sign-in was not completed. Try again.",
		names: ["Beginner", "Standard", "Large", "Epic", "Legend"],
	} : {
		buy: "Comprar", enter: "Entrar y comprar", ready: "Ya has entrado. Elige tu paquete.", stripe: "Compra de Zen", waiting: "Por recoger", collected: "Recogida", refunded: "Devuelta", test: " (prueba)",
		paid: "Pago recibido. El Zen puede tardar unos segundos en aparecer.", cancelled: "Pago cancelado. No se te ha cobrado nada.",
		error: "No ha funcionado. Vuelve a intentarlo dentro de un momento.", expired: "Tu sesión ha caducado. Vuelve a entrar.", closed: "La tienda todavía no está abierta.", signin: "No se ha completado la entrada. Vuelve a intentarlo.",
		names: ["Principiante", "Estándar", "Grande", "Épico", "Leyenda"],
	};
	// Solo para enseñarlos: el precio que se cobra lo decide la función create-checkout-session.
	const PACKS = [["principiante", 1000, 0.99], ["estandar", 5000, 4.49], ["grande", 20000, 14.99], ["epico", 50000, 29.99], ["leyenda", 100000, 59.99]];
	const SIZES = [[440, 339], [426, 440], [440, 262], [440, 425], [440, 415]];
	const LOCALE = EN ? "en-GB" : "es-ES";
	const num = (n) => n.toLocaleString(LOCALE, { useGrouping: "always" });
	const $ = (id) => document.getElementById(id);
	const HERE = location.origin + location.pathname;
	const PASE = "valoria.cuenta", SECRETO = "valoria.entrada", TIENDA = "valoria.tienda";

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
	async function signIn(toShop) {
		if (toShop) sessionStorage.setItem(TIENDA, "1");
		else sessionStorage.removeItem(TIENDA);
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
	function show() {
		$("panel-sin-sesion").hidden = Boolean(session);
		for (const id of ["panel-con-sesion", "historial-zen"]) $(id).hidden = !session;
		$("arriba").classList.toggle("lit", Boolean(session));
		swirl(session ? "#ffcf5c" : "#8f5bff");
		$("lista-paquetes").querySelectorAll("button").forEach((b, i) => {
			b.textContent = session ? T.buy : T.enter;
			b.setAttribute("aria-label", `${b.textContent}: ${num(PACKS[i][1])} Zen`);
		});
		if (!session) return;
		$("email-perfil").textContent = session.user.email ?? "";
		$("nombre-perfil").textContent = session.user.name ?? "";
		$("fecha-perfil").textContent = new Date(session.user.since).toLocaleDateString(LOCALE);
	}
	async function history() {
		const r = await call("/rest/v1/zen_transactions?select=zen_amount,prueba,status,recogida,created_at&order=created_at.desc");
		if (!r.ok) throw new Error("history");
		const rows = await r.json();
		$("valor-zen").textContent = num(rows.reduce((n, t) => n + (t.status === "completed" && !t.recogida ? t.zen_amount : 0), 0));
		$("tabla-historial").replaceChildren(...rows.map((t) => {
			const tr = document.createElement("tr");
			const [state, cls] = t.status === "refunded" ? [T.refunded, "back"] : t.recogida ? [T.collected, "done"] : [T.waiting, "wait"];
			const last = el("td", "");
			last.append(el("span", state, cls));
			tr.append(el("td", new Date(t.created_at).toLocaleDateString(LOCALE)), el("td", T.stripe + (t.prueba ? T.test : "")), el("td", "+" + num(t.zen_amount)), last);
			return tr;
		}));
		$("historial-vacio").hidden = rows.length > 0;
		return rows.length;
	}
	async function buy(pack) {
		const buttons = [...$("lista-paquetes").querySelectorAll("button")];
		buttons.forEach((b) => { b.disabled = true; });
		say("");
		try {
			const r = await call("/functions/v1/create-checkout-session", { method: "POST", body: JSON.stringify({ paquete: pack, idioma: EN ? "en" : "es" }) });
			const d = await r.json();
			if (r.ok && d.url?.startsWith("https://checkout.stripe.com/")) {
				location.href = d.url;
				return;
			}
			say(d.error === "tienda_cerrada" ? T.closed : T.error);
		} catch (e) {
			say(e.message === "expired" ? T.expired : T.error);
		}
		buttons.forEach((b) => { b.disabled = false; });
	}

	async function start() {
		if (!BASE || !KEY) {
			$("aviso-configuracion").hidden = false;
			$("estado-sesion").hidden = $("comprar-zen").hidden = $("recoger").hidden = true;
			swirl("#8f5bff");
			return;
		}
		$("lista-paquetes").append(...PACKS.map(([id, zen, price], i) => {
			const card = el("li", "", "paquete");
			const img = new Image(...SIZES[i]);
			img.src = `img/zen/zen-${i + 1}.webp`;
			img.alt = "";
			const button = el("button", "", "get small");
			button.type = "button";
			button.addEventListener("click", () => session ? buy(id) : signIn(true));
			card.append(img, el("h3", `${num(zen)} Zen`), el("p", T.names[i], "clase"), el("p", price.toLocaleString(LOCALE, { style: "currency", currency: "EUR" }), "precio"), button);
			return card;
		}));
		$("btn-entrar-google").addEventListener("click", () => signIn(false));
		$("btn-cerrar-sesion").addEventListener("click", signOut);
		// Al volver de Stripe con «atrás», el navegador recupera la página con los botones apagados.
		addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

		// El aviso «modo de prueba» lo decide la clave que tenga puesta el servidor.
		fetch(`${BASE}/functions/v1/create-checkout-session`).then((r) => r.json()).then((d) => { $("modo-prueba").hidden = !d.prueba; }).catch(() => {});

		const query = new URLSearchParams(location.search);
		if (location.search || location.hash.includes("error")) window.history.replaceState(null, "", HERE);
		try {
			session = JSON.parse(sessionStorage.getItem(PASE));
			const secret = sessionStorage.getItem(SECRETO);
			sessionStorage.removeItem(SECRETO);
			if (query.has("code") && secret) await token("pkce", { auth_code: query.get("code"), code_verifier: secret });
			if ((query.has("code") || query.has("error")) && !session) say(T.signin);
			show();
			const paid = query.get("pago"), toShop = sessionStorage.getItem(TIENDA);
			sessionStorage.removeItem(TIENDA);
			if (toShop && session && query.has("code")) {
				say(T.ready);
				$("comprar-zen").scrollIntoView();
			}
			if (paid === "cancelado") say(T.cancelled);
			if (paid === "exito") say(T.paid);
			if (!session) return;
			let before = await history();
			// El aviso de Stripe llega aparte: se mira unas cuantas veces más.
			for (let i = 0; paid === "exito" && i < 5; i++) {
				await new Promise((ok) => setTimeout(ok, 2000));
				if (await history() > before) break;
			}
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
