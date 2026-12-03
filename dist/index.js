//#region src/cursor.ts
var e = "<path d=\"M9 18A9 9 0 0 1 18 9\"/><path d=\"M6 15L9 18L12 15\"/><path d=\"M15 6L18 9L15 12\"/>", t = "graduated-density.rotate", n = {
	id: t,
	image: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="3">${e}</g><g stroke="#111" stroke-width="1.4">${e}</g></g></svg>`,
	hotspotX: 12,
	hotspotY: 12,
	fallback: "grab"
}, r = {
	on: !1,
	density: 1,
	hardness: 0,
	rotation: 0,
	offset: 50,
	hue: 0,
	saturation: 0
}, i = {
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
}, a = (e, t) => Math.min(Math.max(t, i[e].min), i[e].max), o = (e, t) => {
	let { min: n, step: r } = i[e], o = (String(r).split(".")[1] ?? "").length;
	return Number((Math.round((a(e, t) - n) / r) * r + n).toFixed(o));
}, s = (e) => Math.round(e * 100) / 100;
function c(e) {
	return {
		density: e.density,
		hardness: e.hardness,
		rotation: -e.rotation,
		offset: e.offset,
		hue: e.hue / 360,
		saturation: e.saturation / 100
	};
}
function l(e) {
	return {
		density: e.density,
		hardness: e.hardness,
		rotation: e.rotation === 0 ? 0 : -e.rotation,
		offset: e.offset,
		hue: e.hue * 360,
		saturation: e.saturation * 100
	};
}
function u(e, t, n) {
	return n < 1 ? e + (t - e) * n : n < 3 ? t : n < 4 ? e + (t - e) * (4 - n) : e;
}
function d(e, t, n) {
	if (t === 0) return [
		n,
		n,
		n
	];
	let r = n < .5 ? n * (1 + t) : n + t - n * t, i = 2 * n - r, a = e * 6;
	return [
		u(i, r, a < 4 ? a + 2 : a - 4),
		u(i, r, a),
		u(i, r, a > 2 ? a - 2 : a + 4)
	];
}
function f(e, t) {
	return d(e / 360, t / 100, .5);
}
function p(e, t) {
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
var m = [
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
function h(e) {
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
var g = h(m);
function _(e, t, n) {
	let r = l({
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
			hue: s(r.hue),
			saturation: s(r.saturation)
		}
	};
}
var v = [
	_("nd2-soft", "Neutral grey ND2 (soft)", { density: 1 }),
	_("nd4-soft", "Neutral grey ND4 (soft)", { density: 2 }),
	_("nd8-soft", "Neutral grey ND8 (soft)", { density: 3 }),
	_("nd2-hard", "Neutral grey ND2 (hard)", {
		density: 1,
		hardness: 75
	}),
	_("nd4-hard", "Neutral grey ND4 (hard)", {
		density: 2,
		hardness: 75
	}),
	_("nd8-hard", "Neutral grey ND8 (hard)", {
		density: 3,
		hardness: 75
	}),
	_("orange-nd2", "Orange ND2 (soft)", {
		density: 1,
		hue: .102439,
		saturation: .8
	}),
	_("yellow-nd2", "Yellow ND2 (soft)", {
		density: 1,
		hue: .15122,
		saturation: .5
	}),
	_("purple-nd2", "Purple ND2 (soft)", {
		density: 1,
		hue: .82439,
		saturation: .5
	}),
	_("green-nd2", "Green ND2 (soft)", {
		density: 1,
		hue: .302439,
		saturation: .5
	}),
	_("red-nd2", "Red ND2 (soft)", {
		density: 1,
		hue: 0,
		saturation: .5
	}),
	_("blue-nd2", "Blue ND2 (soft)", {
		density: 1,
		hue: .663415,
		saturation: .5
	}),
	_("brown-nd4", "Brown ND4 (soft)", {
		density: 2,
		hue: .082927,
		saturation: .25
	})
], y = "graduated-density", b = `${y}.filter`, x = `${y}.local`, S = `${y}.panel`, C = `${y}.line`, w = [
	"on",
	"density",
	"hardness",
	"rotation",
	"offset",
	"hue",
	"saturation"
], T = [
	"density",
	"hardness",
	"rotation",
	"offset",
	"hue",
	"saturation"
], E = {
	on: "Enabled",
	density: "Density",
	hardness: "Hardness",
	rotation: "Rotation",
	offset: "Offset",
	hue: "Hue",
	saturation: "Saturation"
}, D = (e, t) => `${e}.${t}`, O = (e) => w.map((t) => D(e, t)), k = (e) => typeof e == "number" && Number.isFinite(e);
function A(e, t) {
	let n = { ...r }, a = e[D(t, "on")];
	typeof a == "boolean" ? n.on = a : k(a) && (n.on = a >= .5);
	for (let r of T) {
		let a = e[D(t, r)];
		k(a) && (n[r] = Math.min(Math.max(a, i[r].min), i[r].max));
	}
	return n;
}
function j(e, t, n = w) {
	let r = {};
	for (let i of n) r[D(t, i)] = e[i];
	return r;
}
//#endregion
//#region src/rt.ts
var M, N;
function P(e) {
	N = e, M = e.react;
}
//#endregion
//#region src/store.ts
var F = null;
function I() {
	F = N.stores.create()((e) => ({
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
function L() {
	if (!F) throw Error("Graduated Density's store is used before activate()");
	return F;
}
//#endregion
//#region src/edit.ts
var R = "Graduated Density", z = (e) => `${R}: ${e}`, B = {
	stage: b,
	read: () => A(N.stores.useDevelopStore.getState().paramBag, b),
	write: (e, t) => N.stores.useDevelopStore.getState().setDynParams(j(e, b, t)),
	commit: (e) => void N.stores.useDevelopStore.getState().commitEdit(z(e))
};
function V(e) {
	let t = e.maskId === null ? b : x;
	return {
		stage: t,
		read: () => A(e.getParams(), t),
		write: (n, r) => e.setParams(j(n, t, r)),
		commit: (t) => e.commit(z(t))
	};
}
function ee() {
	let e = L().getState().scope;
	return e ? V(e) : B;
}
//#endregion
//#region src/line.ts
var H = (e) => e * Math.PI / 180;
function te(e, t) {
	let n = H(-e), r = Math.sin(n);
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
var U = 1e-4;
function W(e, t) {
	let n = t.x - e.x;
	return n > U || n < -1e-4 ? Math.atan2(t.y - e.y, n) : t.y - e.y <= 0 ? -Math.PI / 2 : Math.PI / 2;
}
function G(e, t) {
	let n = H(-e), r = Math.sin(n), i = Math.cos(n);
	return (-2 * r * t.x + r - i + 1 + 2 * i * t.y) * 50;
}
function K(e, t) {
	let n = -W(e, t) / Math.PI * 180;
	return {
		rotation: n,
		offset: G(n, e)
	};
}
//#endregion
//#region src/screen.ts
function ne(e, t, n) {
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
var q = (e, t) => e.x >= t.x && e.x <= t.x + t.w && e.y >= t.y && e.y <= t.y + t.h;
function re(e, t, n, r, i) {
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
var ie = 9, ae = 10;
function oe(e, t, n) {
	if (e.part === "line") {
		let r = {
			x: t.x - e.start.x,
			y: t.y - e.start.y
		}, i = {
			x: e.a.x + r.x,
			y: e.a.y + r.y
		}, o = {
			x: e.b.x + r.x,
			y: e.b.y + r.y
		};
		return {
			patch: {
				rotation: n.rotation,
				offset: s(a("offset", G(-n.rotation, i)))
			},
			a: i,
			b: o
		};
	}
	let r = e.part === "a" ? t : e.a, i = e.part === "b" ? t : e.b, o = K(r, i);
	return {
		patch: {
			rotation: s(a("rotation", o.rotation === 0 ? 0 : -o.rotation)),
			offset: s(a("offset", o.offset))
		},
		a: r,
		b: i
	};
}
function se(e, t, n, r) {
	let i = r(e.x, e.y), a = r(t.x, t.y);
	return q(i, n) && q(a, n) ? [i, a] : ne(i, a, n);
}
var ce = (e, t, n) => {
	if (e.stage !== t) return !1;
	let r = K(e.a, e.b);
	return Math.abs((r.rotation + n.rotation + 540) % 360 - 180) <= .005 + 1e-9 && Math.abs(r.offset - n.offset) <= .005 + 1e-9;
};
function le() {
	return /* @__PURE__ */ M.createElement(J, { onTool: !0 });
}
var ue = {
	overlay: le,
	zoomable: !0,
	onEscape: () => L().getState().edit(!1)
};
function J({ onTool: e = !1 }) {
	let n = N.develop.useDevelopOverlay();
	N.stores.useDevelopStore((e) => e.paramBag), N.stores.useDevelopStore((e) => e.params.masks);
	let r = L()((e) => e.scope), i = N.stores.useDevelopStore((e) => e.photoId), a = L()((e) => e.panels), o = L()((e) => e.editing), s = N.develop.usePickDragHeld(), l = N.develop.useCanvasToolHeld(), u = M.useRef(!1), d = M.useRef(null), f = M.useRef(null), p = M.useRef(null), [m, h] = M.useState(null), [g, _] = M.useState(null), v = ee(), y = v.read(), b = o && a > 0 && y.on, x = b && !!i && r !== null, { rect: S, toScreen: C, toImage: w } = n, T = p.current && ce(p.current, v.stage, y) ? p.current : null, [E, D] = m ? [m.a, m.b] : T ? [T.a, T.b] : te(c(y).rotation, y.offset), O = (e || !l) && b && i && S && C && w ? se(E, D, S, C) : null, k = () => {
		let e = f.current;
		e && (f.current = null, e.last && (p.current = {
			stage: e.target.stage,
			a: e.last.a,
			b: e.last.b
		}), h(null), e.last && e.target.commit(e.part === "line" ? "move line" : "turn line"));
	};
	M.useEffect(() => {
		f.current = null, p.current = null, h(null);
	}, [i]);
	let A = O !== null;
	if (M.useEffect(() => {
		A || k();
	}, [A]), M.useEffect(() => () => k(), []), M.useEffect(() => b && !e ? N.ui.onEscape(() => L().getState().edit(!1)) : void 0, [b]), M.useEffect(() => {
		e || (x ? u.current ? l || (u.current = !1, L().getState().edit(!1)) : (u.current = !0, N.develop.setCanvasTool(ue)) : (u.current && N.develop.setCanvasTool(null), u.current = !1));
	}, [x, l]), M.useEffect(() => () => {
		u.current && N.develop.setCanvasTool(null);
	}, []), !O || !w) return null;
	let [j, P] = O, F = (e) => {
		if (!d.current) return null;
		let t = N.develop.framePoint(d.current, e.clientX, e.clientY);
		return w(t.x, t.y);
	}, I = (e) => (t) => {
		if (t.button !== 0 || s) return;
		let n = F(t);
		n && (t.preventDefault(), t.stopPropagation(), t.currentTarget.setPointerCapture(t.pointerId), f.current = {
			part: e,
			pointerId: t.pointerId,
			start: n,
			a: w(j.x, j.y),
			b: w(P.x, P.y),
			target: v,
			last: null
		});
	}, R = (e) => {
		let t = f.current;
		if (!t || t.pointerId !== e.pointerId || e.buttons === 0) return;
		let n = F(e);
		if (!n || !t.last && n.x === t.start.x && n.y === t.start.y) return;
		let r = t.target.read(), i = oe(t, n, r);
		t.last = {
			a: i.a,
			b: i.b
		}, h(t.last), t.target.write({
			...r,
			...i.patch,
			on: !0
		}, [
			"rotation",
			"offset",
			"on"
		]);
	}, z = (e) => {
		let t = f.current;
		t && t.pointerId === e.pointerId && (e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), k());
	}, B = f.current?.part ?? null, V = (e) => B ? B === e : g === e, H = V("line"), U = (e) => ({
		onPointerDown: I(e),
		onPointerMove: R,
		onPointerUp: z,
		onPointerCancel: z,
		onLostPointerCapture: z,
		onPointerEnter: () => _(e),
		onPointerLeave: () => _((t) => t === e ? null : t)
	}), W = (e) => {
		let t = re(e === "a" ? j : P, j, P, e === "a" ? 1 : -1, ie), n = V(e);
		return /* @__PURE__ */ M.createElement("polygon", {
			"data-gd-mark": e,
			points: t.map((e) => `${e.x},${e.y}`).join(" "),
			fill: `rgba(255,255,255,${n ? 1 : .5})`,
			stroke: `rgba(0,0,0,${n ? 1 : .5})`,
			strokeWidth: 1,
			pointerEvents: "none"
		});
	}, G = N.cursors.resolve(t);
	return /* @__PURE__ */ M.createElement("div", {
		ref: d,
		style: {
			position: "absolute",
			inset: 0,
			overflow: "hidden",
			pointerEvents: "none"
		}
	}, /* @__PURE__ */ M.createElement("svg", {
		width: "100%",
		height: "100%",
		style: {
			position: "absolute",
			inset: 0,
			overflow: "visible"
		}
	}, /* @__PURE__ */ M.createElement("line", {
		x1: j.x,
		y1: j.y,
		x2: P.x,
		y2: P.y,
		stroke: "rgba(0,0,0,0.8)",
		strokeWidth: H ? 5 : 3,
		strokeLinecap: "round",
		pointerEvents: "none"
	}), /* @__PURE__ */ M.createElement("line", {
		x1: j.x,
		y1: j.y,
		x2: P.x,
		y2: P.y,
		stroke: "rgba(255,255,255,0.8)",
		strokeWidth: H ? 2 : 1,
		strokeLinecap: "round",
		pointerEvents: "none"
	}), W("a"), W("b"), /* @__PURE__ */ M.createElement("line", {
		"data-gd-part": "line",
		x1: j.x,
		y1: j.y,
		x2: P.x,
		y2: P.y,
		stroke: "transparent",
		strokeWidth: 20,
		pointerEvents: s ? "none" : "stroke",
		style: {
			cursor: N.cursors.resolve("crop-move"),
			touchAction: "none"
		},
		...U("line")
	}, /* @__PURE__ */ M.createElement("title", null, "Drag to move the filter's line")), ["a", "b"].map((e) => {
		let t = e === "a" ? j : P;
		return /* @__PURE__ */ M.createElement("circle", {
			key: e,
			"data-gd-part": e,
			cx: t.x,
			cy: t.y,
			r: ae,
			fill: "transparent",
			pointerEvents: s ? "none" : "all",
			style: {
				cursor: G,
				touchAction: "none"
			},
			...U(e)
		}, /* @__PURE__ */ M.createElement("title", null, "Drag to turn the filter's line about its other end"));
	})));
}
//#endregion
//#region src/Panel.tsx
var Y = {
	on: "Switch the filter on or off",
	density: "How many stops (EV) the filter darkens its side of the line by; below zero it brightens the other side instead",
	hardness: "How quickly the filter fades in across the line, in percent: 0 spreads it over the whole frame, 100 over about a tenth of it",
	rotation: "Turns the filter's line, in degrees. Drag an end of the line on the photo to turn it there",
	offset: "Where the line crosses the frame, in percent: 50 runs through the centre. Drag the line on the photo to move it",
	hue: "The colour of the filter's tint, in degrees",
	saturation: "How strong the tint is, in percent: 0 is a neutral grey filter"
}, de = `linear-gradient(to right, ${[
	0,
	60,
	120,
	180,
	240,
	300,
	360
].map((e) => `hsl(${e}, 100%, 50%)`).join(", ")})`, fe = (e) => `linear-gradient(to right, rgb(51, 51, 51), hsl(${e}, 100%, 50%))`, pe = "The colour of the filter's tint. Click for the picker, or the eyedropper to take the colour from the photo; Hue and Saturation below fine-tune it", me = { paramBag: {
	[D(b, "on")]: !1,
	[D(x, "on")]: !1
} }, he = /* @__PURE__ */ new Set(["rotation", "offset"]);
function X() {
	let { Slider: e } = N.components, { Button: t, ColourField: n, Select: a, Stack: s, Toggle: c } = N.ui, l = N.develop.useParamScope(), u = V(l), d = u.read(), m = l.maskId, h = L()((e) => (e.scope?.maskId ?? null) === m), g = L()((e) => e.editing) && h && d.on;
	M.useEffect(() => (L().getState().panelShown(!0), () => L().getState().panelShown(!1)), []), M.useEffect(() => {
		if (m !== null) return L().getState().editScope(l), () => L().getState().leaveMask(m);
	}, [m]);
	let _ = (e) => {
		h || L().getState().editScope(m === null ? null : l), e && L().getState().edit(!0);
	}, y = (e, t) => {
		let n = u.read();
		u.write({
			...n,
			[e]: Math.min(Math.max(t, i[e].min), i[e].max),
			on: !0
		}, [e, "on"]), _(!n.on || he.has(e));
	}, b = (e) => {
		let t = u.read(), n = o("hue", e.hue), r = o("saturation", e.saturation ?? t.saturation);
		u.write({
			...t,
			hue: n,
			saturation: r,
			on: !0
		}, [
			"hue",
			"saturation",
			"on"
		]), _(!t.on);
	}, x = (t, n) => {
		let a = i[t];
		return /* @__PURE__ */ M.createElement(e, {
			key: t,
			label: E[t],
			title: Y[t],
			value: o(t, d[t]),
			min: a.min,
			max: a.max,
			step: a.step,
			defaultValue: r[t],
			trackBackground: n,
			onChange: (e) => y(t, e),
			onCommit: () => u.commit(E[t].toLowerCase())
		});
	};
	return /* @__PURE__ */ M.createElement(s, {
		gap: 6,
		style: m === null ? { padding: 12 } : void 0
	}, /* @__PURE__ */ M.createElement(c, {
		checked: d.on,
		label: E.on,
		title: Y.on,
		onChange: (e) => {
			u.write({
				...u.read(),
				on: e
			}, ["on"]), u.commit(e ? "on" : "off"), e && _(!0);
		}
	}), /* @__PURE__ */ M.createElement(s, { gap: 2 }, x("density"), x("hardness"), x("rotation"), x("offset")), /* @__PURE__ */ M.createElement(s, { gap: 2 }, /* @__PURE__ */ M.createElement(n, {
		label: "Tint",
		title: pe,
		hue: d.hue,
		saturation: d.saturation,
		toRgb: (e, t) => f(e, t),
		fromRgb: (e) => ({
			...p(e, u.read().hue),
			lightness: 50
		}),
		pick: me,
		onChange: b,
		onCommit: () => u.commit("tint")
	}), x("hue", de), x("saturation", fe(d.hue))), /* @__PURE__ */ M.createElement(a, {
		value: "",
		placeholder: "Presets",
		ariaLabel: "Graduated Density presets",
		title: "Neutral and tinted filters of one, two and three stops, soft or hard. The line stays where it is",
		options: v.map((e) => ({
			value: e.id,
			label: e.label
		})),
		onChange: (e) => {
			let t = v.find((t) => t.id === e);
			if (!t) return;
			let n = u.read();
			u.write({
				...n,
				...t.params,
				rotation: n.rotation,
				offset: n.offset,
				on: !0
			}, [
				"on",
				"density",
				"hardness",
				"hue",
				"saturation"
			]), u.commit(t.label), _(!n.on);
		}
	}), /* @__PURE__ */ M.createElement(t, {
		size: "sm",
		full: !0,
		active: g,
		disabled: !d.on,
		title: g ? "Take the line off the photo (Esc)" : "Show the filter's line on the photo, to move and turn it",
		onClick: () => {
			if (g) return L().getState().edit(!1);
			_(!0);
		}
	}, g ? "Done" : "Edit Line"));
}
function ge(e) {
	e.write({ ...r }, Object.keys(E)), e.commit("reset"), L().getState().edit(!1);
}
//#endregion
//#region src/glsl.ts
function Z(e) {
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
var _e = `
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
vec3 gdFilter(vec3 rgb, vec2 uv, float aspect, float gdEv, float gdHard, float gdTurn, float gdShift, float gdHueDeg, float gdSatPct) {
  float a = radians(gdTurn);
  float fh = 1.0 / sqrt(1.0 + aspect * aspect) / (1.0 - (0.5 + gdHard / 100.0 * 0.9 / 2.0)) * 0.5;
  float len = (sin(a) * (2.0 * uv.x - 1.0) - cos(a) * (2.0 * uv.y - 1.0) - 1.0 + gdShift / 100.0 * 2.0) * fh;
  vec3 tint = gdTint(gdHueDeg / 360.0, gdSatPct / 100.0);
  if (gdEv < 0.0) tint = 1.0 - tint;
  float w = smoothstep(0.0, 1.0, 0.5 + len / 1.5);
  vec3 gain = gdEv > 0.0
    ? 1.0 / (tint + (1.0 - tint) * exp2(gdEv * w))
    : tint + (1.0 - tint) * exp2(-gdEv * (1.0 - w));
  if (gdSatPct == 0.0) return rgb * gain;
  const mat3 to2020 = ${Z(m)};
  const mat3 to709 = ${Z(g)};
  return to709 * (gain * (to2020 * rgb));
}
`, ve = "if (on) {\n  lin = gdFilter(lin, srcUv, uImageAspect, density, hardness, rotation, offset, hue, saturation);\n}";
//#endregion
//#region src/stage.ts
function ye() {
	return [{
		key: "on",
		glslType: "bool",
		default: r.on,
		label: E.on
	}, ...T.map((e) => ({
		key: e,
		glslType: "float",
		default: r[e],
		range: { ...i[e] },
		label: E[e]
	}))];
}
var Q = (e) => ({
	id: e,
	glsl: ve,
	helpers: _e,
	uniforms: ye(),
	dormantWhen: { on: !1 },
	presetScope: "global"
});
function be() {
	return {
		...Q(b),
		name: "Graduated Density",
		phase: "scene-linear",
		anchor: "tone",
		priority: 5
	};
}
function xe() {
	return {
		...Q(x),
		name: "Graduated Density in masks",
		phase: "scene-linear",
		priority: 5,
		mask: { maskable: !0 }
	};
}
function Se() {
	return [be(), xe()];
}
//#endregion
//#region src/index.tsx
var $ = null;
function Ce(e) {
	P(e), I(), $ = e, e.registerCursor(n);
	for (let t of Se()) e.registerProcessingStage(t);
	e.registerPanel({
		id: S,
		title: "Graduated Density",
		component: X,
		defaultDock: {
			module: "develop",
			direction: "right",
			width: 268
		},
		modules: ["develop"],
		onReset: () => ge(B),
		ownsBag: [`${b}.`],
		mask: {
			component: X,
			owns: O(x)
		}
	}), e.registerSlot({
		id: C,
		slot: "develop-canvas-overlay",
		component: J
	});
}
function we() {
	let e = $;
	if (e) {
		$ = null;
		try {
			for (let t of Se()) e.unregisterProcessingStage(t.id);
		} catch (e) {
			console.warn("[graduated-density] deactivate failed:", e);
		}
	}
}
//#endregion
export { y as EXT_ID, S as PANEL_ID, Ce as activate, we as deactivate };

//# sourceMappingURL=index.js.map