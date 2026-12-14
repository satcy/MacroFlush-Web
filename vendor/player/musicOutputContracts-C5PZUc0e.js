//#region src/music/patchName.ts
var e = /* @__PURE__ */ new Set(["prototype", ...Object.getOwnPropertyNames(Object.prototype)]);
function t(t) {
	return typeof t == "string" && /^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(t) && !e.has(t);
}
//#endregion
//#region src/core/easing.ts
var n = /* @__PURE__ */ "linear.step.quadIn.quadOut.quadInOut.cubicIn.cubicOut.cubicInOut.quartIn.quartOut.quartInOut.quintIn.quintOut.quintInOut.sineIn.sineOut.sineInOut.expoIn.expoOut.expoInOut.circIn.circOut.circInOut.backIn.backOut.backInOut.elasticIn.elasticOut.elasticInOut.bounceIn.bounceOut.bounceInOut.smoothStep.smootherStep".split(".");
function r(e) {
	return e;
}
function i(e) {
	return e * e;
}
function a(e) {
	return e * (2 - e);
}
function o(e) {
	return e < .5 ? 2 * e * e : -1 + (4 - 2 * e) * e;
}
function s(e) {
	return e * e * e;
}
function c(e) {
	return 1 + --e * e * e;
}
function l(e) {
	return e < .5 ? 4 * e * e * e : (e - 1) * (2 * e - 2) * (2 * e - 2) + 1;
}
function u(e) {
	return e === 1 ? 1 : 1 - Math.cos(e * Math.PI / 2);
}
function d(e) {
	return Math.sin(e * Math.PI / 2);
}
function f(e) {
	return e === 0 || e === .5 || e === 1 ? e : (1 - Math.cos(Math.PI * e)) / 2;
}
function p(e) {
	return e === 0 ? 0 : 2 ** (10 * e - 10);
}
function m(e) {
	return e === 1 ? 1 : 1 - 2 ** (-10 * e);
}
function h(e) {
	return e === 0 || e === 1 ? e : e < .5 ? 2 ** (20 * e - 10) / 2 : (2 - 2 ** (-20 * e + 10)) / 2;
}
function g(e) {
	return e ** 4;
}
function ee(e) {
	return 1 - (1 - e) ** 4;
}
function te(e) {
	return e < .5 ? 8 * e ** 4 : 1 - (-2 * e + 2) ** 4 / 2;
}
function ne(e) {
	return e ** 5;
}
function re(e) {
	return 1 - (1 - e) ** 5;
}
function ie(e) {
	return e < .5 ? 16 * e ** 5 : 1 - (-2 * e + 2) ** 5 / 2;
}
function ae(e) {
	return 1 - Math.sqrt(Math.max(0, 1 - e ** 2));
}
function oe(e) {
	return Math.sqrt(Math.max(0, 1 - (e - 1) ** 2));
}
function se(e) {
	return e < .5 ? (1 - Math.sqrt(Math.max(0, 1 - (2 * e) ** 2))) / 2 : (Math.sqrt(Math.max(0, 1 - (-2 * e + 2) ** 2)) + 1) / 2;
}
function ce(e) {
	return e === 0 || e === 1 ? e : 2.70158 * e ** 3 - 1.70158 * e ** 2;
}
function le(e) {
	return e === 0 || e === 1 ? e : 1 + 2.70158 * (e - 1) ** 3 + 1.70158 * (e - 1) ** 2;
}
function ue(e) {
	if (e === 0 || e === 1) return e;
	let t = 2.5949095;
	return e < .5 ? (2 * e) ** 2 * (7.189819 * e - t) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (2 * e - 2) + t) + 2) / 2;
}
function de(e) {
	return e === 0 || e === 1 ? e : -(2 ** (10 * e - 10)) * Math.sin((10 * e - 10.75) * (2 * Math.PI / 3));
}
function fe(e) {
	return e === 0 || e === 1 ? e : 2 ** (-10 * e) * Math.sin((10 * e - .75) * (2 * Math.PI / 3)) + 1;
}
function pe(e) {
	if (e === 0 || e === 1) return e;
	let t = Math.sin((20 * e - 11.125) * (2 * Math.PI / 4.5));
	return e < .5 ? -(2 ** (20 * e - 10) * t) / 2 : 2 ** (-20 * e + 10) * t / 2 + 1;
}
function _(e) {
	if (e === 0 || e === 1) return e;
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e - 1.5 / n) ** 2 + .75 : e < 2.5 / n ? t * (e - 2.25 / n) ** 2 + .9375 : t * (e - 2.625 / n) ** 2 + .984375;
}
function me(e) {
	return e === 0 || e === 1 ? e : 1 - _(1 - e);
}
function he(e) {
	return e === 0 || e === 1 ? e : e < .5 ? (1 - _(1 - 2 * e)) / 2 : (1 + _(2 * e - 1)) / 2;
}
function ge(e) {
	return e * e * (3 - 2 * e);
}
function _e(e) {
	return e ** 3 * (e * (e * 6 - 15) + 10);
}
var ve = {
	linear: r,
	quadIn: i,
	quadOut: a,
	quadInOut: o,
	cubicIn: s,
	cubicOut: c,
	cubicInOut: l,
	quartIn: g,
	quartOut: ee,
	quartInOut: te,
	quintIn: ne,
	quintOut: re,
	quintInOut: ie,
	sineIn: u,
	sineOut: d,
	sineInOut: f,
	expoIn: p,
	expoOut: m,
	expoInOut: h,
	circIn: ae,
	circOut: oe,
	circInOut: se,
	backIn: ce,
	backOut: le,
	backInOut: ue,
	elasticIn: de,
	elasticOut: fe,
	elasticInOut: pe,
	bounceIn: me,
	bounceOut: _,
	bounceInOut: he,
	smoothStep: ge,
	smootherStep: _e
};
function ye(e, t) {
	let [n = 0, r = 0, i = 1, a = 1] = t, o = y(e), s = o;
	for (let e = 0; e < 8; e += 1) {
		let e = v(s, 0, n, i, 1) - o, t = xe(s, 0, n, i, 1);
		if (Math.abs(e) < 1e-5 || Math.abs(t) < 1e-5) break;
		s = y(s - e / t);
	}
	let c = 0, l = 1;
	for (let e = 0; e < 12; e += 1) {
		let e = v(s, 0, n, i, 1);
		if (Math.abs(e - o) < 1e-5) break;
		e < o ? c = s : l = s, s = (c + l) / 2;
	}
	return v(s, 0, r, a, 1);
}
function be(e, t, n) {
	let r = y(t);
	return e === "step" ? 0 : e === "bezier" ? ye(r, n ?? [
		.25,
		.1,
		.25,
		1
	]) : ve[e]?.(r) ?? r;
}
function v(e, t, n, r, i) {
	let a = 1 - e;
	return a ** 3 * t + 3 * a ** 2 * e * n + 3 * a * e ** 2 * r + e ** 3 * i;
}
function xe(e, t, n, r, i) {
	let a = 1 - e;
	return 3 * a ** 2 * (n - t) + 6 * a * e * (r - n) + 3 * e ** 2 * (i - r);
}
function y(e) {
	return Math.max(0, Math.min(1, e));
}
var Se = 2 ** 31 - 1, Ce = 4096, we = 8192, b = (e) => typeof e == "object" && !!e && !Array.isArray(e), x = (e) => typeof e == "number" && Number.isSafeInteger(e) && Math.abs(e) <= Se, Te = [...n, "bezier"], Ee = new Set(Te), De = (e) => typeof e == "string" && Ee.has(e), Oe = (e) => Array.isArray(e) && e.length === 4 && [
	0,
	1,
	2,
	3
].every((t) => {
	let n = e[t], r = t % 2 ? -3 : 0, i = t % 2 ? 3 : 1;
	return typeof n == "number" && Number.isFinite(n) && n >= r && n <= i;
}), ke = [
	.25,
	.1,
	.25,
	1
];
function S(e, t, n) {
	let r = 1 - e;
	return 3 * r * r * e * t + 3 * r * e * e * n + e * e * e;
}
function C(e, t, n) {
	if (e !== "bezier") return be(e, t);
	if (t <= 0) return 0;
	if (t >= 1) return 1;
	let [r, i, a, o] = n ?? ke;
	if (r === i && a === o) return t;
	let s = 0, c = 1, l = t;
	for (let e = 0; e < 8; e++) {
		let e = S(l, r, a);
		if (e === t) return S(l, i, o);
		e < t ? s = l : c = l;
		let n = 1 - l, u = 3 * (n * n * r + 2 * n * l * (a - r) + l * l * (1 - a));
		if (u <= 1e-4) break;
		let d = (e - t) / u;
		if (Math.abs(d) <= 1e-13) return S(l - d, i, o);
		let f = l - d;
		if (f <= s || f >= c) break;
		l = f;
	}
	for (let e = 0; e < 46; e++) {
		let e = (s + c) * .5, n = S(e, r, a);
		if (n === t) return S(e, i, o);
		n < t ? s = e : c = e;
	}
	return S((s + c) * .5, i, o);
}
function Ae(e) {
	if (!b(e) || Object.keys(e).some((e) => ![
		"values",
		"tracks",
		"offsetFrames"
	].includes(e))) throw Error("Invalid Instrument Clip automation fields.");
	let { values: n, tracks: r, offsetFrames: i } = e;
	if (n === void 0 && r === void 0) throw Error("Invalid Instrument Clip automation values or tracks.");
	if (n !== void 0) {
		if (!b(n)) throw Error("Instrument Clip automation values must be a record.");
		let e = Object.entries(n);
		if (!e.length || e.length > 32 || e.some(([e, n]) => !t(e) || typeof n != "number" || !Number.isFinite(n))) throw Error("Invalid Instrument Clip automation values.");
	}
	if (i !== void 0 && (r === void 0 || !x(i))) throw Error("Invalid Instrument Clip automation offsetFrames.");
	if (r === void 0) return;
	if (!b(r)) throw Error("Instrument Clip automation tracks must be a record.");
	let a = Object.entries(r);
	if (!a.length || a.length > 32) throw Error("Invalid Instrument Clip automation tracks.");
	let o = 0;
	for (let [e, n] of a) {
		if (!t(e) || !Array.isArray(n) || !n.length || n.length > Ce || (o += n.length) > we) throw Error("Invalid Instrument Clip automation track size or name.");
		let r = -Infinity;
		for (let t of n) {
			if (!b(t) || Object.keys(t).some((e) => ![
				"frame",
				"value",
				"easing",
				"bezier"
			].includes(e)) || !x(t.frame) || t.frame <= r || typeof t.value != "number" || !Number.isFinite(t.value) || !De(t.easing) || t.bezier !== void 0 && !Oe(t.bezier)) throw Error(`Invalid Instrument Clip automation key in "${e}".`);
			r = t.frame;
		}
	}
}
function je(e) {
	let t = Object.keys(e), n = [...t].sort();
	return n.every((e, n) => e === t[n]) ? e : Object.fromEntries(n.map((t) => [t, e[t]]));
}
function Me(e) {
	let t = e.values && je(e.values), n = e.tracks && je(e.tracks), r = {
		...t ? { values: t } : {},
		...n ? { tracks: n } : {},
		...e.offsetFrames ? { offsetFrames: e.offsetFrames } : {}
	};
	return t === e.values && n === e.tracks && Object.keys(r).join() === Object.keys(e).join() ? e : r;
}
function w(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >>> 1;
		e[i].frame <= t ? n = i + 1 : r = i;
	}
	return n;
}
function Ne(e, t) {
	if (!e.length) return;
	let n = w(e, t);
	if (!n) return e[0].value;
	let r = e[n - 1], i = e[n];
	if (!i || r.easing === "step" || t === r.frame) return r.value;
	let a = (t - r.frame) / (i.frame - r.frame), o = r.easing === "linear" ? a : C(r.easing, a, r.bezier);
	return r.value * (1 - o) + i.value * o;
}
var T = 2 ** 31 - 1, Pe = 1e5, Fe = 1048576, Ie = 1048576, Le = 1200;
function Re({ rootNote: e, cents: t }) {
	return {
		noteLow: Math.max(0, e + Math.ceil((-1200 - t) / 100)),
		noteHigh: Math.min(127, e + Math.floor((Le - t) / 100))
	};
}
var E = class extends Error {
	code;
	constructor(e, t) {
		super(`[${e}] ${t}`), this.code = e;
	}
}, D = (e) => Object.prototype.hasOwnProperty.call(e, "sample"), ze = (e) => !D(e), Be = (e) => "zones" in e.sample;
function Ve(e, t) {
	if (!e || !D(e)) return;
	let n = t && Object.prototype.hasOwnProperty.call(t, e.id) ? t[e.id] : void 0;
	return n === null ? void 0 : n ?? (t ? "Sample audio is not ready." : "Sample playback is not available yet.");
}
var O = (e) => typeof e == "object" && !!e && !Array.isArray(e), k = (e) => O(e) ? e.kind : void 0, A = (e) => Array.isArray(e) ? e : [], j = (e) => e === "instrument" || e === "score" || e === "effect";
function M(e, t, n) {
	if (!O(e) || Object.keys(e).some((e) => !t.includes(e))) throw Error(`Invalid ${n} fields.`);
	return e;
}
function N(e, t, n) {
	if (typeof e != "string" || e.length > n || !e.trim() || /[\u0000-\u001f\u007f-\u009f]/u.test(e)) throw Error(`${t} must be non-empty text, with at most ${n} UTF-16 code units and no control characters.`);
}
function He(e) {
	N(e, "Note ID", 128);
}
function P(e, t) {
	N(e, t, 256);
}
function F(e) {
	return JSON.stringify(e.length > 80 ? e.slice(0, 80) + "…" : e);
}
function I(e, t, n, r) {
	if (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) throw Error(`${r} must be an integer from ${t} to ${n}.`);
}
function Ue(e) {
	if (e !== void 0 && (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 1)) throw Error("Music gain must be a finite number from 0 to 1.");
}
function We(e) {
	if (e !== void 0 && (typeof e != "number" || !Number.isFinite(e) || e < -1 || e > 1)) throw Error("Music pan must be a finite number from -1 to 1.");
}
function Ge(e) {
	let t = e.pan === 0, n = e.solo === !1;
	if (!t && !n) return e;
	let r = { ...e };
	return t && delete r.pan, n && delete r.solo, r;
}
function Ke(e, t) {
	return e < t ? -1 : e === t ? 0 : 1;
}
function L(e, t) {
	return e.start - t.start || Ke(e.id, t.id);
}
function qe(e) {
	let t = M(e, [
		"id",
		"start",
		"duration",
		"pitch",
		"velocity"
	], "score note");
	He(t.id), I(t.start, 0, T, "Note start"), I(t.duration, 1, T - t.start, "Note duration"), I(t.pitch, 0, 127, "Note pitch"), I(t.velocity, 1, 127, "Note velocity");
}
function Je(e) {
	let t = M(e, [
		"kind",
		"id",
		"name",
		"ticksPerBeat",
		"notes"
	], "score asset");
	if (t.kind !== "score" || t.ticksPerBeat !== 960) throw Error("Expected a Score with 960 ticks per beat.");
	if (N(t.id, "Score ID", 256), P(t.name, "Score name"), !Array.isArray(t.notes) || t.notes.length > 1e5) throw Error(`A Score must contain an array of at most ${Pe} notes.`);
	let n = /* @__PURE__ */ new Set();
	for (let e of t.notes) {
		if (qe(e), n.has(e.id)) throw Error(`Duplicate note ID ${F(e.id)} in Score ${F(t.id)}.`);
		n.add(e.id);
	}
}
function Ye(e) {
	let t = O(e) && Object.prototype.hasOwnProperty.call(e, "sample"), n = M(e, [
		"kind",
		"id",
		"name",
		t ? "sample" : "source"
	], "instrument asset");
	if (n.kind !== "instrument") throw Error("Expected an Instrument asset.");
	if (N(n.id, "Instrument ID", 256), P(n.name, "Instrument name"), t) {
		O(n.sample) && Object.prototype.hasOwnProperty.call(n.sample, "zones") ? rt(n.sample, n.name) : tt(n.sample, `Instrument ${F(n.name)} Sample`);
		return;
	}
	if (typeof n.source != "string" || n.source.length > 1048576 || new TextEncoder().encode(n.source).byteLength > 1048576) throw Error("Instrument source must be text of at most 1 MiB in UTF-8.");
}
function Xe(e) {
	let t = M(e, [
		"kind",
		"id",
		"name",
		"source"
	], "music effect asset");
	if (t.kind !== "effect") throw Error("Expected a Music Effect asset.");
	if (N(t.id, "Music Effect ID", 256), P(t.name, "Music Effect name"), typeof t.source != "string" || t.source.length > 1048576 || new TextEncoder().encode(t.source).byteLength > 1048576) throw Error("Music Effect source must be text of at most 1 MiB in UTF-8.");
}
function Ze(e) {
	if (!O(e) || ![Object.prototype, null].includes(Object.getPrototypeOf(e)) || !Object.keys(e).length || Object.keys(e).length > 16) throw Error("Effect automation requires 1–16 tracks.");
	let n = 0;
	for (let [r, i] of Object.entries(e)) {
		if (!t(r) || !Array.isArray(i) || !i.length || i.length > 4096 || (n += i.length) > 8192) throw Error("Invalid Effect track name or key count (4096 per track, 8192 per insert).");
		let e = -Infinity;
		for (let t of i) {
			if (!O(t) || Object.keys(t).some((e) => ![
				"frame",
				"value",
				"easing"
			].includes(e)) || !x(t.frame) || t.frame < 0 || t.frame <= e || typeof t.value != "number" || !Number.isFinite(t.value) || t.easing !== "step" && t.easing !== "linear") throw Error(`Invalid Effect automation key in "${r}". Expected increasing non-negative integer frames, finite values and Step or Linear.`);
			e = t.frame;
		}
	}
}
function Qe(e, n) {
	if (!Array.isArray(e)) throw Error("Music Effect inserts must be an array.");
	if (e.length > 4) throw Error("A Music Layer can contain at most 4 effect inserts.");
	let r = /* @__PURE__ */ new Set();
	for (let i of e) {
		let e = M(i, [
			"id",
			"effectId",
			"bypass",
			"values",
			"tracks"
		], "music effect insert");
		if (N(e.id, "Music Effect insert ID", 256), N(e.effectId, "Music Effect reference", 256), r.has(e.id)) throw Error(`Duplicate Music Effect insert ID ${F(e.id)}.`);
		if (r.add(e.id), n.get(e.effectId) !== "effect") throw Error(`Music Effect insert ${F(e.id)} needs an Effect asset: ${F(e.effectId)}.`);
		if (e.bypass !== void 0 && typeof e.bypass != "boolean") throw Error("Music Effect bypass must be a boolean.");
		if (e.tracks !== void 0 && Ze(e.tracks), e.values !== void 0) {
			if (!O(e.values) || ![Object.prototype, null].includes(Object.getPrototypeOf(e.values)) || Object.keys(e.values).length > 16) throw Error("Music Effect values must be an object with at most 16 parameters.");
			for (let [n, r] of Object.entries(e.values)) if (!t(n) || typeof r != "number" || !Number.isFinite(r)) throw Error("Music Effect values require parameter names and finite numbers.");
		}
	}
}
function $e(e) {
	let { bypass: t, values: n } = e, r = n !== void 0 && Object.keys(n).length === 0;
	if (t !== !1 && !r && !Object.prototype.hasOwnProperty.call(e, "tracks")) return e;
	let i = { ...e };
	t === !1 && delete i.bypass, r && delete i.values;
	let a = e.tracks;
	return a === void 0 ? delete i.tracks : i.tracks = Object.fromEntries(Object.keys(a).sort().map((e) => [e, a[e].map(({ frame: e, value: t, easing: n }) => ({
		frame: e,
		value: t,
		easing: n
	}))])), i;
}
var et = [
	"audioAssetId",
	"rootNote",
	"cents",
	"trimStartUs",
	"trimEndUs",
	"gain"
], R = {
	attack: 60,
	decay: 60,
	sustain: 1,
	release: 60
}, z = 3e7;
function B(e) {
	N(e.audioAssetId, "Sample audio asset ID", 256), I(e.rootNote, 0, 127, "Sample root note"), I(e.cents, -1200, 1200, "Sample pitch correction"), I(e.trimStartUs, 0, 29999999, "Sample trim start"), e.trimEndUs !== "eof" && I(e.trimEndUs, e.trimStartUs + 1, z, "Sample trim end"), V(e.gain, "gain", 4);
}
function V(e, t, n) {
	if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > n) throw Error(`Sample ${t} must be between 0 and ${n}.`);
}
function H(e, t = !1) {
	let n = M(e, Object.keys(R), "Sample ADSR");
	if (t && !Object.keys(n).length) throw Error("Sample Zone ADSR override must specify at least one field.");
	for (let [e, r] of Object.entries(R)) (!t || Object.prototype.hasOwnProperty.call(n, e)) && V(n[e], e, r);
}
function U(e) {
	if (e !== "one-shot" && e !== "gate") throw Error("Invalid Sample playback mode.");
}
function W(e, t) {
	if (Object.prototype.hasOwnProperty.call(e, "interpolation") && e.interpolation !== "bandlimited-v1") throw Error(`${t}: interpolation must be "bandlimited-v1" or omitted.`);
}
function tt(e, t = "Sample Instrument") {
	let n = M(e, [
		...et,
		"mode",
		"adsr",
		"interpolation"
	], "Sample Instrument");
	W(n, t), B(n), U(n.mode), H(n.adsr);
}
function nt(e, t) {
	let n = M(e, [
		...et,
		"id",
		"noteLow",
		"noteHigh",
		"velocityLow",
		"velocityHigh",
		"adsr",
		"loop",
		"direction"
	], "Sample Zone");
	N(n.id, "Sample Zone ID", 256), B(n), I(n.noteLow, 0, 127, "Zone noteLow"), I(n.noteHigh, n.noteLow, 127, "Zone noteHigh");
	let r = n.velocityLow === void 0 ? 1 : n.velocityLow;
	if (I(r, 1, 127, "Zone velocityLow"), n.velocityHigh !== void 0 && I(n.velocityHigh, r, 127, "Zone velocityHigh"), n.adsr !== void 0 && H(n.adsr, !0), n.direction !== void 0 && n.direction !== "reverse") throw Error("Sample Zone direction must be \"reverse\" or omitted for forward playback.");
	if (n.loop === void 0) return;
	if (t !== "gate") throw Error("Sample loops require Gate mode.");
	let i = M(n.loop, [
		"startUs",
		"endUs",
		"crossfadeUs"
	], "Sample loop"), a = n.trimEndUs === "eof" ? z : Number(n.trimEndUs);
	I(i.startUs, Number(n.trimStartUs), a - 1, "Sample loop start"), I(i.endUs, i.startUs + 1, a, "Sample loop end"), i.crossfadeUs !== void 0 && I(i.crossfadeUs, 0, Math.min(2e4, Math.floor((i.endUs - i.startUs) / 4)), "Sample loop crossfade");
}
function rt(e, t) {
	let n = `Instrument ${F(t)}`, r = M(e, [
		"mode",
		"adsr",
		"zones",
		"zoneGroups",
		"interpolation"
	], `${n} Sample`);
	if (W(r, n), U(r.mode), H(r.adsr), !Array.isArray(r.zones) || r.zones.length < 1 || r.zones.length > 32) throw Error(`${n} must contain 1–32 Sample Zones.`);
	let i = /* @__PURE__ */ new Map();
	for (let [e, t] of r.zones.entries()) {
		let a = O(t) && typeof t.id == "string" ? F(t.id) : `#${e + 1}`;
		try {
			if (nt(t, r.mode), i.has(t.id)) throw Error("Duplicate Zone ID.");
			i.set(t.id, t);
		} catch (e) {
			throw Error(`${n}, Zone ${a}: ${e instanceof Error ? e.message : "Invalid Sample Zone."}`);
		}
	}
	let a = at(r.zoneGroups, i, n), o = [];
	for (let e of i.values()) {
		if (r.interpolation === "bandlimited-v1") {
			let n = it(t, e);
			if (n) throw n;
		}
		for (let t of o) {
			let r = a.get(e.id);
			if (r !== void 0 && r === a.get(t.id)) continue;
			let i = Math.max(e.noteLow, t.noteLow), o = Math.min(e.noteHigh, t.noteHigh), s = Math.max(e.velocityLow ?? 1, t.velocityLow ?? 1), c = Math.min(e.velocityHigh ?? 127, t.velocityHigh ?? 127);
			if (i <= o && s <= c) throw Error(`${n}, Zone ${F(e.id)}: Overlaps Zone ${F(t.id)} at notes ${i}–${o}, velocities ${s}–${c}.`);
		}
		o.push(e);
	}
}
function it(e, t) {
	let n = `Instrument ${F(e)}, Zone ${F(t.id)}`;
	if (t.loop) return new E("sample-interpolation-loop", `${n}: interpolation requires non-looping Samples.`);
	let { noteLow: r, noteHigh: i } = Re(t);
	if (t.noteLow < r || t.noteHigh > i) return new E("sample-interpolation-range", `${n}: notes ${t.noteLow}–${t.noteHigh} exceed the supported MIDI range ${r}–${i} (±1200 effective cents).`);
}
function at(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	if (e === void 0) return r;
	if (!Array.isArray(e) || e.length < 1 || e.length > 16) throw Error(`${n} must contain 1–16 Sample Zone groups when zoneGroups is present.`);
	let i = /* @__PURE__ */ new Set();
	for (let [a, o] of e.entries()) {
		let e = O(o) && typeof o.id == "string" ? F(o.id) : `#${a + 1}`;
		try {
			let e = M(o, [
				"id",
				"mode",
				"zoneIds"
			], "Sample Zone group");
			if (N(e.id, "Sample Zone group ID", 256), i.has(e.id)) throw Error("Duplicate group ID.");
			if (i.add(e.id), e.mode !== "round-robin" && e.mode !== "layer") throw Error("Invalid group mode.");
			let n = e.mode === "layer" ? 4 : 8;
			if (!Array.isArray(e.zoneIds) || e.zoneIds.length < 2 || e.zoneIds.length > n) throw Error(`A ${e.mode} group must contain 2–${n} Zones.`);
			let a;
			for (let n of e.zoneIds) {
				N(n, "Sample Zone ID", 256);
				let i = t.get(n);
				if (!i) throw Error(`Unknown Zone ${F(n)}.`);
				if (r.has(n)) throw Error(`Zone ${F(n)} may appear only once across all groups.`);
				if (r.set(n, e.id), a && (a.noteLow !== i.noteLow || a.noteHigh !== i.noteHigh || (a.velocityLow ?? 1) !== (i.velocityLow ?? 1) || (a.velocityHigh ?? 127) !== (i.velocityHigh ?? 127))) throw Error(`Zone ${F(n)} must have the same note and velocity range as ${F(a.id)}.`);
				a ??= i;
			}
		} catch (t) {
			throw Error(`${n}, Sample Zone group ${e}: ${t instanceof Error ? t.message : "Invalid Sample Zone group."}`);
		}
	}
	return r;
}
function ot(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && O(e.sample) && Object.prototype.hasOwnProperty.call(e.sample, "zoneGroups") && e.sample.zoneGroups !== void 0);
}
function st(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && O(e.sample) && Object.prototype.hasOwnProperty.call(e.sample, "interpolation"));
}
function ct(e) {
	let t;
	for (let n of e) n.kind === "instrument" && n.sample?.interpolation === "bandlimited-v1" && (t ??= /* @__PURE__ */ new Set()).add(n.id);
	return t;
}
function lt(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && O(e.sample) && A(e.sample.zones).some((e) => O(e) && Object.prototype.hasOwnProperty.call(e, "direction") && e.direction !== void 0));
}
function ut(e) {
	return O(e) && (e.sampleSeekMode !== void 0 || A(e.assets).some((e) => O(e) && e.kind === "composition" && O(e.composition) && e.composition.sampleSeekMode !== void 0));
}
function dt(e) {
	return O(e) && (e.musicMasterGain !== void 0 || A(e.assets).some((e) => O(e) && e.kind === "composition" && O(e.composition) && e.composition.musicMasterGain !== void 0));
}
function ft(e) {
	return !Object.is(e, -0) && typeof e == "number" && Number.isFinite(e) && e >= 0 && e <= 1;
}
function pt(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && O(e.sample) && Object.prototype.hasOwnProperty.call(e.sample, "zones"));
}
function mt(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && Object.prototype.hasOwnProperty.call(e, "sample"));
}
function G(e) {
	I(e.inFrame, 0, 2 ** 53 - 1 - 1, "Instrument Clip inFrame"), I(e.outFrame, e.inFrame + 1, 2 ** 53 - 1, "Instrument Clip outFrame"), I(e.scoreOffsetTicks, -T, T, "Score offset");
}
function ht(e, t) {
	let n = M(e, [
		"kind",
		"id",
		"name",
		"inFrame",
		"outFrame",
		"instrumentId",
		"scoreId",
		"scoreOffsetTicks",
		"gain",
		"pan",
		"automation"
	], "instrument clip");
	if (n.kind !== "instrument") throw Error("Expected an Instrument Clip.");
	if (N(n.id, "Instrument Clip ID", 256), P(n.name, "Instrument Clip name"), G({
		inFrame: n.inFrame,
		outFrame: n.outFrame,
		scoreOffsetTicks: n.scoreOffsetTicks
	}), Ue(n.gain), We(n.pan), n.automation !== void 0 && Ae(n.automation), N(n.instrumentId, "Instrument reference", 256), N(n.scoreId, "Score reference", 256), t.get(n.instrumentId) !== "instrument") throw Error(`Instrument Clip ${F(n.id)} needs an Instrument asset: ${F(n.instrumentId)}.`);
	if (t.get(n.scoreId) !== "score") throw Error(`Instrument Clip ${F(n.id)} needs a Score asset: ${F(n.scoreId)}.`);
}
function gt(e, t) {
	let n = M(e, [
		"kind",
		"id",
		"name",
		"muted",
		"gain",
		"pan",
		"solo",
		"clips",
		"inserts"
	], "music layer");
	if (n.kind !== "music" || !Array.isArray(n.clips)) throw Error("Expected a music layer with a clip array.");
	if (N(n.id, "Music layer ID", 256), P(n.name, "Music layer name"), Ue(n.gain), We(n.pan), n.solo !== void 0 && typeof n.solo != "boolean") throw Error("Music layer solo must be a boolean.");
	if (n.muted !== void 0 && typeof n.muted != "boolean") throw Error("Music layer muted must be a boolean.");
	Object.prototype.hasOwnProperty.call(n, "inserts") && Qe(n.inserts, t);
	let r = /* @__PURE__ */ new Set();
	for (let e of n.clips) {
		if (k(e) !== "instrument") throw Error(`Music layers accept only Instrument Clips (layer "${n.id}").`);
		if (ht(e, t), r.has(e.id)) throw Error(`Duplicate clip ID "${e.id}" in music layer "${n.id}".`);
		r.add(e.id);
	}
}
function K(e) {
	return A(e).some((e) => O(e) && (e.kind === "music" || A(e.clips).some((e) => k(e) === "instrument")));
}
function q(e) {
	return O(e) && e.kind === "composition" && O(e.composition) ? e.composition.layers : void 0;
}
var J = (e) => O(e) && Object.prototype.hasOwnProperty.call(e, "inserts");
function _t(e) {
	if (!Array.isArray(e.inserts) || e.inserts.length !== 0) return e;
	let { inserts: t, ...n } = e;
	return n;
}
function vt(e) {
	return e.map($e);
}
function yt(e) {
	let t = (e) => A(e).some((e) => O(e) && e.kind === "music" && A(e.inserts).length > 0);
	return O(e) && (t(e.layers) || A(e.assets).some((e) => t(q(e))));
}
function bt(e) {
	let t = (e) => A(e).some((e) => O(e) && A(e.inserts).some((e) => O(e) && e.tracks !== void 0));
	return O(e) && (t(e.layers) || A(e.assets).some((e) => t(q(e))));
}
function xt(e) {
	return O(e) && (A(e.layers).some(J) || A(e.assets).some((e) => k(e) === "effect" || A(q(e)).some(J)));
}
function St(e) {
	return O(e) && (K(e.layers) || A(e.assets).some((e) => j(k(e)) || K(q(e))));
}
function Ct(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
	for (let r of e) if (O(r)) {
		typeof r.id == "string" && n.add(r.id);
		for (let e of A(r.clips)) O(e) && typeof e.id == "string" && n.add(e.id);
		if (r.kind === "music") {
			for (let e of A(r.inserts)) if (!(!O(e) || typeof e.id != "string")) {
				if (t.has(e.id)) throw Error(`Duplicate Music Effect insert ID ${F(e.id)} in composition.`);
				t.add(e.id);
			}
		}
	}
	for (let e of t) if (n.has(e)) throw Error(`Music Effect insert ID ${F(e)} conflicts with a layer or clip in composition.`);
}
function wt(e, t) {
	if (A(e).some((e) => J(e) && e.kind !== "music")) throw Error("Only Music Layers can contain Music Effect inserts.");
	if (!K(e)) return;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let i of A(e)) if (O(i)) {
		if (typeof i.id == "string") {
			if (n.has(i.id)) throw Error(`Duplicate layer ID "${i.id}" in composition.`);
			n.add(i.id);
		}
		i.kind === "music" && gt(i, t);
		for (let e of A(i.clips)) if (O(e)) {
			if (e.kind === "instrument" && i.kind !== "music") throw Error("Instrument Clips require a music layer.");
			if (typeof e.id == "string") {
				if (r.has(e.id)) throw Error(`Duplicate clip ID "${e.id}" in composition.`);
				r.add(e.id);
			}
		}
	}
	A(e).some(J) && Ct(A(e));
}
function Tt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.assets) {
		if (k(n) === "instrument" ? Ye(n) : k(n) === "score" ? Je(n) : k(n) === "effect" && Xe(n), !O(n) || typeof n.id != "string" || typeof n.kind != "string") continue;
		let e = t.get(n.id);
		if (t.has(n.id)) {
			if (j(n.kind) || j(e)) throw Error(`Duplicate music asset ID "${n.id}".`);
		} else t.set(n.id, n.kind);
	}
	wt(e.layers, t);
	for (let n of e.assets) wt(q(n), t);
}
//#endregion
//#region src/core/cues.ts
function Y(e) {
	return !e || typeof e != "object" || Array.isArray(e) ? {} : Object.fromEntries(Object.entries(e).flatMap(([e, t]) => {
		if (typeof t == "number" && Number.isFinite(t)) return [[e, {
			frame: Math.max(0, Math.floor(t)),
			mode: "loop"
		}]];
		if (!t || typeof t != "object" || Array.isArray(t)) return [];
		let n = t, r = Number(n.frame);
		if (!Number.isFinite(r)) return [];
		let i = Number(n.endFrame);
		return [[e, {
			frame: Math.max(0, Math.floor(r)),
			endFrame: Number.isFinite(i) ? Math.max(0, Math.floor(i)) : void 0,
			mode: n.mode === "loop" || n.mode === "none" ? n.mode : "stop"
		}]];
	}));
}
function Et(e, t, n) {
	let r = Object.entries(Y(e)).map(([e, t]) => ({
		name: e,
		...t
	})).sort((e, t) => e.frame - t.frame), i = [...r].reverse().find((e) => e.frame <= n);
	if (!i) return null;
	let a = r.find((e) => e.frame > i.frame)?.frame ?? Math.max(1, t), o = Math.max(i.frame + 1, Math.min(Math.max(1, t), i.endFrame ?? a));
	return n < o ? {
		name: i.name,
		rangeStart: i.frame,
		rangeEnd: o,
		mode: i.mode
	} : null;
}
//#endregion
//#region src/core/sourceRef.ts
var X = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.code = e, this.name = "SourceResolutionError";
	}
};
function Z(e) {
	if (e === void 0 || e.trim() === "") return { status: "missing" };
	let t = e.trim();
	if (/^data:/i.test(t)) {
		if (!/^data:[^,]*,/i.test(t)) throw new X("invalid", "Malformed data URI.");
		return {
			status: "ready",
			source: {
				kind: "embedded",
				dataUrl: e
			}
		};
	}
	if (t.startsWith("blob:")) return {
		status: "transient",
		url: e
	};
	if (/^https?:/i.test(t)) {
		try {
			new URL(t);
		} catch {
			throw new X("invalid", "Malformed source URL.");
		}
		return {
			status: "ready",
			source: {
				kind: "url",
				url: e,
				base: "absolute"
			}
		};
	}
	if (/^(?:\/|\\|[a-zA-Z]:[\\/]|file:)/.test(t)) throw new X("unsupported", "Legacy filesystem paths require an explicit linked import.");
	if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(t)) throw new X("invalid", "Unsupported source URL scheme.");
	return {
		status: "ready",
		source: {
			kind: "url",
			url: e,
			base: "asset-base"
		}
	};
}
function Dt(e) {
	if (e.kind !== "image" && e.kind !== "video" && e.kind !== "audio" && e.kind !== "font" && e.kind !== "model-3d") return;
	let t = Z(e.sourceUrl);
	if (e.kind !== "audio" || !e.stemSources) return { source: t };
	let n = {};
	for (let t of [
		"drums",
		"bass",
		"other",
		"vocals"
	]) e.stemSources[t] !== void 0 && (n[t] = Z(e.stemSources[t]));
	return {
		source: t,
		stems: n
	};
}
//#endregion
//#region src/core/musicTiming.ts
var Ot = /* @__PURE__ */ new WeakMap(), kt = /* @__PURE__ */ new WeakMap();
function Q(e) {
	let t = Ot.get(e);
	return t || (t = e.notes.every((t, n) => n === 0 || L(e.notes[n - 1], t) <= 0) ? e.notes : [...e.notes].sort(L), Ot.set(e, t)), t;
}
function At(e) {
	let t = 60 / 960 / e;
	if (!Number.isFinite(e) || !Number.isFinite(t) || t <= 0) throw Error("Invalid music tempo.");
	return t;
}
function jt(e) {
	if (!Number.isFinite(e) || e <= 0) throw Error("Invalid composition frame rate.");
}
function Mt(e) {
	if (!Number.isSafeInteger(e) || e <= 0) throw Error("Invalid audio sample rate.");
}
function Nt(e, t) {
	let n = Math.round(e * t);
	if (!Number.isSafeInteger(n)) throw Error("Music time exceeds the safe sample range.");
	return n === 0 ? 0 : n;
}
function $(e, t, n, r) {
	if (t.scoreId !== e.id) throw Error("Instrument Clip does not reference this Score.");
	G(t);
	let { fps: i, bpm: a, sampleRate: o } = n;
	jt(i), Mt(o);
	let s = At(a), c = t.inFrame / i, l = t.outFrame / i, u = r(c), d = r(l), f = (e) => c + (e - t.scoreOffsetTicks) * s, p = (e) => r(Math.min(l, f(e)));
	return {
		startSample: u,
		endSample: d,
		attackSample: (e) => p(e.start),
		span: (e) => {
			if (e.start < t.scoreOffsetTicks) return null;
			let n = f(e.start);
			if (n >= l) return null;
			let i = r(n), a = r(Math.min(l, f(e.start + e.duration)));
			return i < a ? {
				startSample: i,
				offSample: a,
				noteId: e.id,
				pitch: e.pitch,
				velocity: e.velocity
			} : null;
		},
		tickSample: p
	};
}
function Pt(e, t, n, r, i, a) {
	if (r >= i || !e.notes.length) return !1;
	let { startSample: o, endSample: s, attackSample: c, span: l } = $(e, t, n, a), u = Math.max(r, o), d = Math.min(i, s);
	if (u >= d) return !1;
	let f = Q(e), p = 0, m = f.length;
	for (; p < m;) {
		let e = p + Math.floor((m - p) / 2), n = f[e];
		n.start < t.scoreOffsetTicks || c(n) < u ? p = e + 1 : m = e;
	}
	for (let e = p; e < f.length && c(f[e]) < d; e++) if (l(f[e])) return !0;
	return !1;
}
function Ft(e, t, n, r = (e) => Nt(e, n.sampleRate)) {
	let { startSample: i, endSample: a, span: o } = $(e, t, n, r), s = [];
	for (let t of Q(e)) {
		let e = o(t);
		e && s.push(e);
	}
	return {
		startSample: i,
		endSample: a,
		notes: s
	};
}
function It(e) {
	let t = kt.get(e);
	if (t) return t;
	let n = Q(e), r = new Float64Array(n.length), i = 0, a = 127, o = 0;
	for (let [e, t] of n.entries()) i = Math.max(i, t.start + t.duration), r[e] = i, a = Math.min(a, t.pitch), o = Math.max(o, t.pitch);
	let s = {
		latestOff: r,
		lowestPitch: a,
		highestPitch: o
	};
	return kt.set(e, s), s;
}
function* Lt(e, t, n, r, i, a, o, s) {
	let { latestOff: c } = It(e), l = Q(e), { startSample: u, endSample: d, attackSample: f, span: p, tickSample: m } = $(e, t, n, s);
	if (d <= r || u >= i) return;
	let h = 0, g = l.length;
	for (; h < g;) {
		let e = h + Math.floor((g - h) / 2), n = l[e], i = o === void 0 ? m(c[e]) + a : f(n) + o;
		n.start < t.scoreOffsetTicks || i <= r ? h = e + 1 : g = e;
	}
	for (let e = h; e < l.length && f(l[e]) < i; e++) yield p(l[e]);
}
//#endregion
//#region src/music/musicMixPlan.ts
function Rt(e = 0) {
	let t = Math.abs(e) === 1 ? 0 : Math.fround(Math.cos(e * Math.PI / 2));
	return e < 0 ? [1, t] : [t, 1];
}
function zt(e, t) {
	return e.order === t.order && e.gain === t.gain && e.balance[0] === t.balance[0] && e.balance[1] === t.balance[1] && e.layer.id === t.layer.id && e.layer.order === t.layer.order && e.layer.gain === t.layer.gain && e.layer.balance[0] === t.layer.balance[0] && e.layer.balance[1] === t.layer.balance[1];
}
function Bt(e, t) {
	return !t || e.solo === !0 && !e.muted && e.gain !== 0;
}
function Vt(e) {
	let t = e.some((e) => e.kind === "music" && e.solo === !0);
	return {
		active: t,
		excluded: t ? e.filter((e) => e.kind === "music" && !Bt(e, !0)) : []
	};
}
//#endregion
//#region src/core/musicOutputContracts.ts
var Ht = Object.freeze({
	eventsPerVisit: 32,
	bytesPerVisit: 4096,
	eventsPerSecond: 240,
	pendingPerPlacement: 8,
	pendingMilliseconds: 150,
	liveVoices: 8
});
function Ut(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return null;
	let t = e;
	if (Object.keys(t).length !== 5 || ![
		"alias",
		"note",
		"vel",
		"offsetTicks",
		"durationTicks"
	].every((e) => Object.prototype.hasOwnProperty.call(t, e))) return null;
	let { alias: n, note: r, vel: i, offsetTicks: a, durationTicks: o } = t;
	if (typeof n != "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(n)) return null;
	let s = (e, t, n) => typeof e == "number" && Number.isInteger(e) && e >= t && e <= n;
	return !s(r, 0, 127) || !s(i, 1, 127) || !s(a, 0, 960) || !s(o, 1, 3840) ? null : {
		alias: n,
		note: r,
		vel: i,
		offsetTicks: a,
		durationTicks: o
	};
}
//#endregion
export { Be as A, ut as B, L as C, ft as D, yt as E, xt as F, Me as G, ot as H, St as I, w as J, C as K, dt as L, _t as M, Ge as N, ze as O, bt as P, mt as R, Ke as S, Ve as T, pt as U, lt as V, Tt as W, t as X, be as Y, Ie as _, Vt as a, Le as b, It as c, X as d, Dt as f, Fe as g, Et as h, Bt as i, F as j, D as k, Lt as l, Y as m, Ut as n, zt as o, Z as p, Ne as q, Rt as r, Pt as s, Ht as t, Ft as u, T as v, ct as w, vt as x, Pe as y, st as z };
