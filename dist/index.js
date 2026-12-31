//#region src/model.ts
var e = {
	on: !1,
	density: 1,
	hardness: 0,
	rotation: 0,
	offset: 50,
	hue: 0,
	saturation: 0
}, t = {
	density: {
		min: -8,
		max: 8,
		step: .01
	},
	hardness: {
		min: 0,
		max: 100,
		step: 1
	},
	rotation: {
		min: -180,
		max: 180,
		step: .1
	},
	offset: {
		min: -25,
		max: 125,
		step: .1
	},
	hue: {
		min: 0,
		max: 360,
		step: .1
	},
	saturation: {
		min: 0,
		max: 100,
		step: .1
	}
}, n = (e, n) => Math.min(Math.max(n, t[e].min), t[e].max), r = (e, r) => {
	let { min: i, step: a } = t[e], o = (String(a).split(".")[1] ?? "").length;
	return Number((Math.round((n(e, r) - i) / a) * a + i).toFixed(o));
}, i = (e) => Math.round(e * 100) / 100;
function a(e) {
	return {
		density: e.density,
		hardness: e.hardness,
		rotation: -e.rotation,
		offset: e.offset,
		hue: e.hue / 360,
		saturation: e.saturation / 100
	};
}
function o(e) {
	return {
		density: e.density,
		hardness: e.hardness,
		rotation: e.rotation === 0 ? 0 : -e.rotation,
		offset: e.offset,
		hue: e.hue * 360,
		saturation: e.saturation * 100
	};
}
function s(e, t, n) {
	return n < 1 ? e + (t - e) * n : n < 3 ? t : n < 4 ? e + (t - e) * (4 - n) : e;
}
function c(e, t, n) {
	if (t === 0) return [
		n,
		n,
		n
	];
	let r = n < .5 ? n * (1 + t) : n + t - n * t, i = 2 * n - r, a = e * 6;
	return [
		s(i, r, a < 4 ? a + 2 : a - 4),
		s(i, r, a),
		s(i, r, a > 2 ? a - 2 : a + 4)
	];
}
function l(e, t) {
	return c(e / 360, t / 100, .5);
}
function u(e, t) {
	let [n, r, i] = e, a = Math.max(n, r, i), o = a - Math.min(n, r, i), s = Math.min(Math.max(o * 100, 0), 100);
	if (o === 0) return {
		hue: t,
		saturation: 0
	};
	let c = a === n ? ((r - i) / o + 6) % 6 : a === r ? (i - n) / o + 2 : (n - r) / o + 4;
	return {
		hue: Math.min(Math.max(c * 60, 0), 360),
		saturation: s
	};
}
var d = [
	.627403895934699,
	.329283038377884,
	.043313065687417,
	.069097289358232,
	.919540395075459,
	.011362315566309,
	.01639143887515,
	.088013307877226,
	.895595253247624
];
function f(e) {
	let [t, n, r, i, a, o, s, c, l] = e, u = a * l - o * c, d = -(i * l - o * s), f = i * c - a * s, p = t * u + n * d + r * f;
	return [
		u / p,
		-(n * l - r * c) / p,
		(n * o - r * a) / p,
		d / p,
		(t * l - r * s) / p,
		-(t * o - r * i) / p,
		f / p,
		-(t * c - n * s) / p,
		(t * a - n * i) / p
	];
}
var p = f(d);
function m(e, t, n) {
	let r = o({
		density: 1,
		hardness: 0,
		rotation: 0,
		offset: 50,
		hue: 0,
		saturation: 0,
		...n
	});
	return {
		id: e,
		label: t,
		params: {
			...r,
			hue: i(r.hue),
			saturation: i(r.saturation)
		}
	};
}
var h = [
	m("nd2-soft", "Neutral grey ND2 (soft)", { density: 1 }),
	m("nd4-soft", "Neutral grey ND4 (soft)", { density: 2 }),
	m("nd8-soft", "Neutral grey ND8 (soft)", { density: 3 }),
	m("nd2-hard", "Neutral grey ND2 (hard)", {
		density: 1,
		hardness: 75
	}),
	m("nd4-hard", "Neutral grey ND4 (hard)", {
		density: 2,
		hardness: 75
	}),
	m("nd8-hard", "Neutral grey ND8 (hard)", {
		density: 3,
		hardness: 75
	}),
	m("orange-nd2", "Orange ND2 (soft)", {
		density: 1,
		hue: .102439,
		saturation: .8
	}),
	m("yellow-nd2", "Yellow ND2 (soft)", {
		density: 1,
		hue: .15122,
		saturation: .5
	}),
	m("purple-nd2", "Purple ND2 (soft)", {
		density: 1,
		hue: .82439,
		saturation: .5
	}),
	m("green-nd2", "Green ND2 (soft)", {
		density: 1,
		hue: .302439,
		saturation: .5
	}),
	m("red-nd2", "Red ND2 (soft)", {
		density: 1,
		hue: 0,
		saturation: .5
	}),
	m("blue-nd2", "Blue ND2 (soft)", {
		density: 1,
		hue: .663415,
		saturation: .5
	}),
	m("brown-nd4", "Brown ND4 (soft)", {
		density: 2,
		hue: .082927,
		saturation: .25
	})
], g = "graduated-density", _ = `${g}.filter`, v = `${g}.local`, y = `${g}.panel`, b = `${g}.line`, x = [
	"on",
	"density",
	"hardness",
	"rotation",
	"offset",
	"hue",
	"saturation"
], S = [
	"density",
	"hardness",
	"rotation",
	"offset",
	"hue",
	"saturation"
], C = {
	on: "Enabled",
	density: "Density",
	hardness: "Hardness",
	rotation: "Rotation",
	offset: "Offset",
	hue: "Hue",
	saturation: "Saturation"
}, w = (e, t) => `${e}.${t}`, T = (e) => x.map((t) => w(e, t)), E = (e) => typeof e == "number" && Number.isFinite(e);
function D(n, r) {
	let i = { ...e }, a = n[w(r, "on")];
	typeof a == "boolean" ? i.on = a : E(a) && (i.on = a >= .5);
	for (let e of S) {
		let a = n[w(r, e)];
		E(a) && (i[e] = Math.min(Math.max(a, t[e].min), t[e].max));
	}
	return i;
}
function O(e, t, n = x) {
	let r = {};
	for (let i of n) r[w(t, i)] = e[i];
	return r;
}
//#endregion
//#region src/rt.ts
var k, A;
function j(e) {
	A = e, k = e.react;
}
//#endregion
//#region src/store.ts
var M = null;
function N() {
	M = A.stores.create()((e) => ({
		panels: 0,
		editing: !1,
		scope: null,
		edit: (t) => e({ editing: t }),
		panelShown: (t) => e((e) => {
			let n = Math.max(0, e.panels + (t ? 1 : -1));
			return n === 0 ? {
				panels: n,
				editing: !1
			} : { panels: n };
		}),
		editScope: (t) => e({ scope: t }),
		leaveMask: (t) => e((e) => e.scope?.maskId === t ? { scope: null } : {})
	}));
}
function P() {
	if (!M) throw Error("Graduated Density's store is used before activate()");
	return M;
}
//#endregion
//#region src/edit.ts
var F = "Graduated Density", I = (e) => `${F}: ${e}`, L = {
	stage: _,
	read: () => D(A.stores.useDevelopStore.getState().paramBag, _),
	write: (e, t) => A.stores.useDevelopStore.getState().setDynParams(O(e, _, t)),
	commit: (e, t) => void A.stores.useDevelopStore.getState().commitEdit(I(e), { detail: t })
};
function R(e) {
	let t = e.maskId === null ? _ : v;
	return {
		stage: t,
		read: () => D(e.getParams(), t),
		write: (n, r) => e.setParams(O(n, t, r)),
		commit: (t, n) => e.commit(I(t), { detail: n })
	};
}
function ee() {
	let e = P().getState().scope;
	return e ? R(e) : L;
}
//#endregion
//#region src/line.ts
var z = (e) => e * Math.PI / 180;
function te(e, t) {
	let n = z(-e), r = Math.sin(n);
	if (Math.abs(r) < 1e-9) return e === 0 ? [{
		x: .1,
		y: t / 100
	}, {
		x: .9,
		y: t / 100
	}] : [{
		x: .9,
		y: 1 - t / 100
	}, {
		x: .1,
		y: 1 - t / 100
	}];
	if (Math.abs(r) === 1) return e === 90 ? [{
		x: t / 100,
		y: .9
	}, {
		x: t / 100,
		y: .1
	}] : [{
		x: 1 - t / 100,
		y: .1
	}, {
		x: 1 - t / 100,
		y: .9
	}];
	let i = Math.cos(n), a = (r - i + 1 - t / 50) * .5 / r, o = (r + i + 1 - t / 50) * .5 / r, s = 0, c = 1, l = 1 / (o - a), u = -a * l;
	o > 1 && (c = l + u, o = 1), o < 0 && (c = u, o = 0), a > 1 && (s = l + u, a = 1), a < 0 && (s = u, a = 0), o -= (o - a) * .1, a += (o - a) * .1, c -= (c - s) * .1, s += (c - s) * .1;
	let d = {
		x: a,
		y: s
	}, f = {
		x: o,
		y: c
	};
	return e < 90 && e > -90 ? a < o ? [d, f] : [f, d] : o < a ? [d, f] : [f, d];
}
var B = 1e-4;
function V(e, t) {
	let n = t.x - e.x;
	return n > B || n < -1e-4 ? Math.atan2(t.y - e.y, n) : t.y - e.y <= 0 ? -Math.PI / 2 : Math.PI / 2;
}
function H(e, t) {
	let n = z(-e), r = Math.sin(n), i = Math.cos(n);
	return (-2 * r * t.x + r - i + 1 + 2 * i * t.y) * 50;
}
function U(e, t) {
	let n = -V(e, t) / Math.PI * 180;
	return {
		rotation: n,
		offset: H(n, e)
	};
}
//#endregion
//#region src/screen.ts
function W(e, t, n) {
	let r = t.x - e.x, i = t.y - e.y;
	if (r === 0 && i === 0) return null;
	let a = -Infinity, o = Infinity, s = (e, t) => {
		if (e === 0) return t >= 0;
		let n = t / e;
		return e < 0 ? a = Math.max(a, n) : o = Math.min(o, n), !0;
	};
	if (!(s(-r, e.x - n.x) && s(r, n.x + n.w - e.x) && s(-i, e.y - n.y) && s(i, n.y + n.h - e.y)) || !(o > a)) return null;
	let c = a + (o - a) * .1, l = o - (o - a) * .1;
	return [{
		x: e.x + r * c,
		y: e.y + i * c
	}, {
		x: e.x + r * l,
		y: e.y + i * l
	}];
}
var G = (e, t) => e.x >= t.x && e.x <= t.x + t.w && e.y >= t.y && e.y <= t.y + t.h;
function ne(e, t, n, r, i) {
	let a = Math.hypot(n.x - t.x, n.y - t.y) || 1, o = (n.x - t.x) / a * i, s = (n.y - t.y) / a * i, c = {
		x: e.x + r * o,
		y: e.y + r * s
	};
	return [
		e,
		c,
		{
			x: (e.x + c.x) / 2 - s,
			y: (e.y + c.y) / 2 + o
		}
	];
}
//#endregion
//#region src/Overlay.tsx
var re = 9;
function ie(e, t, r) {
	if (e.part === "line") {
		let a = {
			x: t.x - e.start.x,
			y: t.y - e.start.y
		}, o = {
			x: e.a.x + a.x,
			y: e.a.y + a.y
		}, s = {
			x: e.b.x + a.x,
			y: e.b.y + a.y
		};
		return {
			patch: {
				rotation: r.rotation,
				offset: i(n("offset", H(-r.rotation, o)))
			},
			a: o,
			b: s
		};
	}
	let a = e.part === "a" ? t : e.a, o = e.part === "b" ? t : e.b, s = U(a, o);
	return {
		patch: {
			rotation: i(n("rotation", s.rotation === 0 ? 0 : -s.rotation)),
			offset: i(n("offset", s.offset))
		},
		a,
		b: o
	};
}
function ae(e, t, n, r) {
	let i = r(e.x, e.y), a = r(t.x, t.y);
	return G(i, n) && G(a, n) ? [i, a] : W(i, a, n);
}
var oe = (e, t, n) => {
	if (e.stage !== t) return !1;
	let r = U(e.a, e.b);
	return Math.abs((r.rotation + n.rotation + 540) % 360 - 180) <= .005 + 1e-9 && Math.abs(r.offset - n.offset) <= .005 + 1e-9;
};
function se() {
	return /* @__PURE__ */ k.createElement(K, { onTool: !0 });
}
var ce = {
	overlay: se,
	zoomable: !0,
	onEscape: () => P().getState().edit(!1)
};
function K({ onTool: e = !1 }) {
	let t = A.develop.useDevelopOverlay(), n = A.i18n.useT();
	A.stores.useDevelopStore((e) => e.paramBag), A.stores.useDevelopStore((e) => e.params.masks);
	let r = P()((e) => e.scope), i = A.stores.useDevelopStore((e) => e.photoId), o = P()((e) => e.panels), s = P()((e) => e.editing), c = A.develop.useCanvasToolHeld(), l = k.useRef(!1), u = k.useRef(null), d = k.useRef(null), f = k.useRef(null), [p, m] = k.useState(null), [h, g] = k.useState(null), _ = ee(), v = _.read(), y = s && o > 0 && v.on, b = y && !!i && r !== null, { rect: x, toScreen: S, toImage: C } = t, w = f.current && oe(f.current, _.stage, v) ? f.current : null, [T, E] = p ? [p.a, p.b] : w ? [w.a, w.b] : te(a(v).rotation, v.offset), D = (e || !c) && y && i && x && S && C ? ae(T, E, x, S) : null, O = () => {
		let e = d.current;
		if (e && (d.current = null, e.last && (f.current = {
			stage: e.target.stage,
			a: e.last.a,
			b: e.last.b
		}), m(null), e.last)) {
			let { rotation: t, offset: n } = e.target.read();
			e.target.commit(e.part === "line" ? "move line" : "turn line", `Rotation ${t} · Offset ${n}`);
		}
	};
	k.useEffect(() => {
		d.current = null, f.current = null, m(null);
	}, [i]);
	let j = D !== null;
	if (k.useEffect(() => {
		j || O();
	}, [j]), k.useEffect(() => () => O(), []), k.useEffect(() => y && !e ? A.ui.onEscape(() => P().getState().edit(!1)) : void 0, [y]), k.useEffect(() => {
		e || (b ? l.current ? c || (l.current = !1, P().getState().edit(!1)) : (l.current = !0, A.develop.setCanvasTool(ce)) : (l.current && A.develop.setCanvasTool(null), l.current = !1));
	}, [b, c]), k.useEffect(() => () => {
		l.current && A.develop.setCanvasTool(null);
	}, []), !D || !C) return null;
	let [M, N] = D, F = (e) => {
		if (!u.current) return null;
		let t = A.develop.framePoint(u.current, e.clientX, e.clientY);
		return C(t.x, t.y);
	}, I = (e) => (t) => {
		if (t.button !== 0) return;
		let n = F(t);
		n && (t.preventDefault(), t.stopPropagation(), t.currentTarget.setPointerCapture(t.pointerId), d.current = {
			part: e,
			pointerId: t.pointerId,
			start: n,
			a: C(M.x, M.y),
			b: C(N.x, N.y),
			target: _,
			last: null
		});
	}, L = (e) => {
		let t = d.current;
		if (!t || t.pointerId !== e.pointerId || e.buttons === 0) return;
		let n = F(e);
		if (!n || !t.last && n.x === t.start.x && n.y === t.start.y) return;
		let r = t.target.read(), i = ie(t, n, r);
		t.last = {
			a: i.a,
			b: i.b
		}, m(t.last), t.target.write({
			...r,
			...i.patch,
			on: !0
		}, [
			"rotation",
			"offset",
			"on"
		]);
	}, R = (e) => {
		let t = d.current;
		t && t.pointerId === e.pointerId && (e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), O());
	}, z = d.current?.part ?? null, B = (e) => z ? z === e : h === e, V = (e) => ({
		onPointerDown: I(e),
		onPointerMove: L,
		onPointerUp: R,
		onPointerCancel: R,
		onLostPointerCapture: R,
		onPointerEnter: () => g(e),
		onPointerLeave: () => g((t) => t === e ? null : t)
	}), { HandleDot: H, HandleLine: U, HandleShape: W } = A.develop;
	return /* @__PURE__ */ k.createElement("div", {
		ref: u,
		style: {
			position: "absolute",
			inset: 0,
			overflow: "hidden",
			pointerEvents: "none"
		}
	}, /* @__PURE__ */ k.createElement("svg", {
		width: "100%",
		height: "100%",
		style: {
			position: "absolute",
			inset: 0,
			overflow: "visible"
		}
	}, /* @__PURE__ */ k.createElement(U, {
		"data-gd-part": "line",
		from: M,
		to: N,
		hot: B("line"),
		title: n("Drag to move the filter's line"),
		...V("line")
	}), ["a", "b"].map((e) => {
		let t = e === "a" ? 1 : -1;
		return /* @__PURE__ */ k.createElement(W, {
			key: `mark-${e}`,
			"data-gd-mark": e,
			points: ne(e === "a" ? M : N, M, N, t, re),
			closed: !0,
			filled: !0,
			hot: B(e)
		});
	}), ["a", "b"].map((e) => /* @__PURE__ */ k.createElement(H, {
		key: e,
		"data-gd-part": e,
		at: e === "a" ? M : N,
		cursor: "crop-rotate",
		hot: B(e),
		title: n("Drag to turn the filter's line about its other end"),
		...V(e)
	}))));
}
//#endregion
//#region src/Panel.tsx
var le = {
	density: "How many stops (EV) the filter darkens its side of the line by; below zero it brightens the other side instead",
	hardness: "How quickly the filter fades in across the line, in percent: 0 spreads it over the whole frame, 100 over about a tenth of it",
	rotation: "Turns the filter's line, in degrees. Drag an end of the line on the photo to turn it there",
	offset: "Where the line crosses the frame, in percent: 50 runs through the centre. Drag the line on the photo to move it",
	hue: "The colour of the filter's tint, in degrees",
	saturation: "How strong the tint is, in percent: 0 is a neutral grey filter"
}, ue = "The colour of the filter's tint. Click for the picker, or the eyedropper to take the colour from the photo; Hue and Saturation below fine-tune it", de = { paramBag: {
	[w(_, "on")]: !1,
	[w(v, "on")]: !1
} }, fe = /* @__PURE__ */ new Set(["rotation", "offset"]);
function q() {
	let { Slider: n } = A.components, { Button: i, ColourField: a, Select: o, Stack: s } = A.ui, c = A.i18n.useT(), d = A.develop.useParamScope(), f = R(d), p = f.read(), m = d.maskId, g = P()((e) => (e.scope?.maskId ?? null) === m), _ = P()((e) => e.editing) && g;
	k.useEffect(() => (P().getState().panelShown(!0), () => P().getState().panelShown(!1)), []), k.useEffect(() => {
		if (m !== null) return P().getState().editScope(d), () => P().getState().leaveMask(m);
	}, [m]);
	let v = (e) => {
		g || P().getState().editScope(m === null ? null : d), e && P().getState().edit(!0);
	}, y = (e, n) => {
		let r = f.read();
		f.write({
			...r,
			[e]: Math.min(Math.max(n, t[e].min), t[e].max)
		}, [e]), v(fe.has(e));
	}, b = (e) => {
		let t = f.read(), n = r("hue", e.hue), i = r("saturation", e.saturation ?? t.saturation);
		f.write({
			...t,
			hue: n,
			saturation: i
		}, ["hue", "saturation"]), v(!1);
	}, x = (i, a) => {
		let o = t[i];
		return /* @__PURE__ */ k.createElement(n, {
			key: i,
			label: c(C[i]),
			title: c(le[i]),
			value: r(i, p[i]),
			min: o.min,
			max: o.max,
			step: o.step,
			defaultValue: e[i],
			trackBackground: a,
			onChange: (e) => y(i, e),
			onCommit: () => f.commit(C[i].toLowerCase())
		});
	};
	return /* @__PURE__ */ k.createElement(s, {
		gap: 6,
		style: m === null ? { padding: 12 } : void 0
	}, /* @__PURE__ */ k.createElement(s, { gap: 2 }, x("density"), x("hardness"), x("rotation"), x("offset")), /* @__PURE__ */ k.createElement(s, { gap: 2 }, /* @__PURE__ */ k.createElement(a, {
		label: c("Tint"),
		title: c(ue),
		hue: p.hue,
		saturation: p.saturation,
		toRgb: (e, t) => l(e, t),
		fromRgb: (e) => ({
			...u(e, f.read().hue),
			lightness: 50
		}),
		pick: de,
		onChange: b,
		onCommit: () => {
			let { hue: e, saturation: t } = f.read();
			f.commit("tint", `Hue ${e}° · Saturation ${t}`);
		}
	}), x("hue", A.ui.gradients.hue()), x("saturation", A.ui.gradients.saturation(p.hue, { neutral: [
		.2,
		.2,
		.2
	] }))), /* @__PURE__ */ k.createElement(o, {
		value: "",
		placeholder: c("Presets"),
		ariaLabel: c("Graduated Density presets"),
		title: c("Neutral and tinted filters of one, two and three stops, soft or hard. The line stays where it is"),
		options: h.map((e) => ({
			value: e.id,
			label: c(e.label)
		})),
		onChange: (e) => {
			let t = h.find((t) => t.id === e);
			if (!t) return;
			let n = f.read();
			f.write({
				...n,
				...t.params,
				rotation: n.rotation,
				offset: n.offset
			}, [
				"density",
				"hardness",
				"hue",
				"saturation"
			]), f.commit(t.label, "Density, hardness and tint"), v(!1);
		}
	}), /* @__PURE__ */ k.createElement(i, {
		size: "sm",
		full: !0,
		active: _,
		title: c(_ ? "Take the line off the photo (Esc)" : "Show the filter's line on the photo, to move and turn it"),
		onClick: () => {
			if (_) return P().getState().edit(!1);
			v(!0);
		}
	}, c(_ ? "Done" : "Edit Line")));
}
function pe(e, t) {
	e && (P().getState().editScope(t.maskId === null ? null : t), P().getState().edit(!0));
}
function me(t) {
	t.write({ ...e }, Object.keys(C)), t.commit("reset", "All settings"), P().getState().edit(!1);
}
//#endregion
//#region src/glsl.ts
function J(e) {
	return `mat3(${[
		0,
		1,
		2
	].flatMap((t) => [
		0,
		1,
		2
	].map((n) => e[n * 3 + t])).map((e) => e.toPrecision(17)).join(", ")})`;
}
var he = `
float gdChannel(float m1, float m2, float h6) {
  if (h6 < 1.0) return m1 + (m2 - m1) * h6;
  if (h6 < 3.0) return m2;
  return h6 < 4.0 ? m1 + (m2 - m1) * (4.0 - h6) : m1;
}
vec3 gdTint(float h, float s) {
  if (s == 0.0) return vec3(0.5);
  float m2 = 0.5 + s - 0.5 * s;
  float m1 = 1.0 - m2;
  float h6 = h * 6.0;
  return vec3(
    gdChannel(m1, m2, h6 < 4.0 ? h6 + 2.0 : h6 - 4.0),
    gdChannel(m1, m2, h6),
    gdChannel(m1, m2, h6 > 2.0 ? h6 - 2.0 : h6 + 4.0));
}
vec3 gdGain(vec2 uv, float aspect, float gdEv, float gdHard, float gdTurn, float gdShift, float gdHueDeg, float gdSatPct) {
  float a = radians(gdTurn);
  float fh = 1.0 / sqrt(1.0 + aspect * aspect) / (1.0 - (0.5 + gdHard / 100.0 * 0.9 / 2.0)) * 0.5;
  float len = (sin(a) * (2.0 * uv.x - 1.0) - cos(a) * (2.0 * uv.y - 1.0) - 1.0 + gdShift / 100.0 * 2.0) * fh;
  vec3 tint = gdTint(gdHueDeg / 360.0, gdSatPct / 100.0);
  if (gdEv < 0.0) tint = 1.0 - tint;
  float w = smoothstep(0.0, 1.0, 0.5 + len / 1.5);
  return gdEv > 0.0
    ? 1.0 / (tint + (1.0 - tint) * exp2(gdEv * w))
    : tint + (1.0 - tint) * exp2(-gdEv * (1.0 - w));
}
vec3 gdApply(vec3 rgb, vec3 gain, float gdSatPct) {
  if (gdSatPct == 0.0) return rgb * gain;
  const mat3 to2020 = ${J(d)};
  const mat3 to709 = ${J(p)};
  return to709 * (gain * (to2020 * rgb));
}
`, Y = (e) => `gdGain(${e}, uImageAspect, density, hardness, rotation, offset, hue, saturation)`, X = (e) => `if (on) {
  lin = gdApply(lin, ${Y(e)}, saturation);
}`, Z = X("srcUv"), ge = `if (on) {
  vec3 gdLight = ${Y("srcUv")};
  vec2 gdEdge = clamp(slPlaceUv, vec2(0.0), vec2(1.0));
  if (slPlaceUv != gdEdge) gdLight *= ${Y("slPlaceUv")} / ${Y("gdEdge")};
  lin = gdApply(lin, gdLight, saturation);
}`, _e = X("slPlaceUv");
//#endregion
//#region src/stage.ts
function ve() {
	return [{
		key: "on",
		glslType: "bool",
		default: e.on,
		label: C.on
	}, ...S.map((n) => ({
		key: n,
		glslType: "float",
		default: e[n],
		range: { ...t[n] },
		label: C[n],
		...n === "hue" ? { display: { unit: "°" } } : {}
	}))];
}
var Q = (e) => ({
	id: e,
	helpers: he,
	uniforms: ve(),
	dormantWhen: { on: !1 },
	presetScope: "global"
});
function ye(e) {
	return {
		...Q(_),
		glsl: e ? ge : Z,
		name: "Graduated Density",
		phase: "scene-linear",
		anchor: "tone",
		priority: 5
	};
}
function be(e) {
	return {
		...Q(v),
		glsl: e ? _e : Z,
		name: "Graduated Density in masks",
		phase: "scene-linear",
		priority: 5,
		mask: { maskable: !0 }
	};
}
function xe(e) {
	return [ye(e), be(e)];
}
//#endregion
//#region src/index.tsx
var $ = null, Se = (e) => "registerLibraryGrouping" in e;
function Ce(e) {
	j(e), N(), $ = e;
	for (let t of xe(Se(e))) e.registerProcessingStage(t);
	e.registerPanel({
		id: y,
		title: "Graduated Density",
		component: q,
		defaultDock: {
			module: "develop",
			direction: "right",
			width: 268
		},
		modules: ["develop"],
		onReset: () => me(L),
		ownsBag: [`${_}.`],
		mask: {
			component: q,
			owns: T(v)
		},
		switch: {
			param: w(_, "on"),
			maskParam: w(v, "on"),
			onFlip: pe
		}
	}), e.registerSlot({
		id: b,
		slot: "develop-canvas-overlay",
		component: K
	});
}
function we() {
	let e = $;
	if (e) {
		$ = null;
		try {
			for (let t of [_, v]) e.unregisterProcessingStage(t);
		} catch (e) {
			console.warn("[graduated-density] deactivate failed:", e);
		}
	}
}
//#endregion
export { g as EXT_ID, y as PANEL_ID, Ce as activate, we as deactivate };

//# sourceMappingURL=index.js.map