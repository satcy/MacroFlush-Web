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
function ee(e) {
	return e === 0 || e === 1 ? e : e < .5 ? 2 ** (20 * e - 10) / 2 : (2 - 2 ** (-20 * e + 10)) / 2;
}
function te(e) {
	return e ** 4;
}
function ne(e) {
	return 1 - (1 - e) ** 4;
}
function re(e) {
	return e < .5 ? 8 * e ** 4 : 1 - (-2 * e + 2) ** 4 / 2;
}
function ie(e) {
	return e ** 5;
}
function ae(e) {
	return 1 - (1 - e) ** 5;
}
function oe(e) {
	return e < .5 ? 16 * e ** 5 : 1 - (-2 * e + 2) ** 5 / 2;
}
function se(e) {
	return 1 - Math.sqrt(Math.max(0, 1 - e ** 2));
}
function ce(e) {
	return Math.sqrt(Math.max(0, 1 - (e - 1) ** 2));
}
function le(e) {
	return e < .5 ? (1 - Math.sqrt(Math.max(0, 1 - (2 * e) ** 2))) / 2 : (Math.sqrt(Math.max(0, 1 - (-2 * e + 2) ** 2)) + 1) / 2;
}
function ue(e) {
	return e === 0 || e === 1 ? e : 2.70158 * e ** 3 - 1.70158 * e ** 2;
}
function de(e) {
	return e === 0 || e === 1 ? e : 1 + 2.70158 * (e - 1) ** 3 + 1.70158 * (e - 1) ** 2;
}
function fe(e) {
	if (e === 0 || e === 1) return e;
	let t = 2.5949095;
	return e < .5 ? (2 * e) ** 2 * (7.189819 * e - t) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (2 * e - 2) + t) + 2) / 2;
}
function pe(e) {
	return e === 0 || e === 1 ? e : -(2 ** (10 * e - 10)) * Math.sin((10 * e - 10.75) * (2 * Math.PI / 3));
}
function me(e) {
	return e === 0 || e === 1 ? e : 2 ** (-10 * e) * Math.sin((10 * e - .75) * (2 * Math.PI / 3)) + 1;
}
function he(e) {
	if (e === 0 || e === 1) return e;
	let t = Math.sin((20 * e - 11.125) * (2 * Math.PI / 4.5));
	return e < .5 ? -(2 ** (20 * e - 10) * t) / 2 : 2 ** (-20 * e + 10) * t / 2 + 1;
}
function h(e) {
	if (e === 0 || e === 1) return e;
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e - 1.5 / n) ** 2 + .75 : e < 2.5 / n ? t * (e - 2.25 / n) ** 2 + .9375 : t * (e - 2.625 / n) ** 2 + .984375;
}
function ge(e) {
	return e === 0 || e === 1 ? e : 1 - h(1 - e);
}
function _e(e) {
	return e === 0 || e === 1 ? e : e < .5 ? (1 - h(1 - 2 * e)) / 2 : (1 + h(2 * e - 1)) / 2;
}
function ve(e) {
	return e * e * (3 - 2 * e);
}
function ye(e) {
	return e ** 3 * (e * (e * 6 - 15) + 10);
}
var be = {
	linear: r,
	quadIn: i,
	quadOut: a,
	quadInOut: o,
	cubicIn: s,
	cubicOut: c,
	cubicInOut: l,
	quartIn: te,
	quartOut: ne,
	quartInOut: re,
	quintIn: ie,
	quintOut: ae,
	quintInOut: oe,
	sineIn: u,
	sineOut: d,
	sineInOut: f,
	expoIn: p,
	expoOut: m,
	expoInOut: ee,
	circIn: se,
	circOut: ce,
	circInOut: le,
	backIn: ue,
	backOut: de,
	backInOut: fe,
	elasticIn: pe,
	elasticOut: me,
	elasticInOut: he,
	bounceIn: ge,
	bounceOut: h,
	bounceInOut: _e,
	smoothStep: ve,
	smootherStep: ye
};
function xe(e, t) {
	let [n = 0, r = 0, i = 1, a = 1] = t, o = v(e), s = o;
	for (let e = 0; e < 8; e += 1) {
		let e = _(s, 0, n, i, 1) - o, t = Se(s, 0, n, i, 1);
		if (Math.abs(e) < 1e-5 || Math.abs(t) < 1e-5) break;
		s = v(s - e / t);
	}
	let c = 0, l = 1;
	for (let e = 0; e < 12; e += 1) {
		let e = _(s, 0, n, i, 1);
		if (Math.abs(e - o) < 1e-5) break;
		e < o ? c = s : l = s, s = (c + l) / 2;
	}
	return _(s, 0, r, a, 1);
}
function g(e, t, n) {
	let r = v(t);
	return e === "step" ? 0 : e === "bezier" ? xe(r, n ?? [
		.25,
		.1,
		.25,
		1
	]) : be[e]?.(r) ?? r;
}
function _(e, t, n, r, i) {
	let a = 1 - e;
	return a ** 3 * t + 3 * a ** 2 * e * n + 3 * a * e ** 2 * r + e ** 3 * i;
}
function Se(e, t, n, r, i) {
	let a = 1 - e;
	return 3 * a ** 2 * (n - t) + 6 * a * e * (r - n) + 3 * e ** 2 * (i - r);
}
function v(e) {
	return Math.max(0, Math.min(1, e));
}
var Ce = 2 ** 31 - 1, we = 4096, Te = 8192, y = (e) => typeof e == "object" && !!e && !Array.isArray(e), b = (e) => typeof e == "number" && Number.isSafeInteger(e) && Math.abs(e) <= Ce, Ee = [...n, "bezier"], De = new Set(Ee), Oe = (e) => typeof e == "string" && De.has(e), ke = (e) => Array.isArray(e) && e.length === 4 && [
	0,
	1,
	2,
	3
].every((t) => {
	let n = e[t], r = t % 2 ? -3 : 0, i = t % 2 ? 3 : 1;
	return typeof n == "number" && Number.isFinite(n) && n >= r && n <= i;
}), Ae = [
	.25,
	.1,
	.25,
	1
];
function x(e, t, n) {
	let r = 1 - e;
	return 3 * r * r * e * t + 3 * r * e * e * n + e * e * e;
}
function S(e, t, n) {
	if (e !== "bezier") return g(e, t);
	if (t <= 0) return 0;
	if (t >= 1) return 1;
	let [r, i, a, o] = n ?? Ae;
	if (r === i && a === o) return t;
	let s = 0, c = 1, l = t;
	for (let e = 0; e < 8; e++) {
		let e = x(l, r, a);
		if (e === t) return x(l, i, o);
		e < t ? s = l : c = l;
		let n = 1 - l, u = 3 * (n * n * r + 2 * n * l * (a - r) + l * l * (1 - a));
		if (u <= 1e-4) break;
		let d = (e - t) / u;
		if (Math.abs(d) <= 1e-13) return x(l - d, i, o);
		let f = l - d;
		if (f <= s || f >= c) break;
		l = f;
	}
	for (let e = 0; e < 46; e++) {
		let e = (s + c) * .5, n = x(e, r, a);
		if (n === t) return x(e, i, o);
		n < t ? s = e : c = e;
	}
	return x((s + c) * .5, i, o);
}
function je(e) {
	if (!y(e) || Object.keys(e).some((e) => ![
		"values",
		"tracks",
		"offsetFrames"
	].includes(e))) throw Error("Invalid Instrument Clip automation fields.");
	let { values: n, tracks: r, offsetFrames: i } = e;
	if (n === void 0 && r === void 0) throw Error("Invalid Instrument Clip automation values or tracks.");
	if (n !== void 0) {
		if (!y(n)) throw Error("Instrument Clip automation values must be a record.");
		let e = Object.entries(n);
		if (!e.length || e.length > 32 || e.some(([e, n]) => !t(e) || typeof n != "number" || !Number.isFinite(n))) throw Error("Invalid Instrument Clip automation values.");
	}
	if (i !== void 0 && (r === void 0 || !b(i))) throw Error("Invalid Instrument Clip automation offsetFrames.");
	if (r === void 0) return;
	if (!y(r)) throw Error("Instrument Clip automation tracks must be a record.");
	let a = Object.entries(r);
	if (!a.length || a.length > 32) throw Error("Invalid Instrument Clip automation tracks.");
	let o = 0;
	for (let [e, n] of a) {
		if (!t(e) || !Array.isArray(n) || !n.length || n.length > we || (o += n.length) > Te) throw Error("Invalid Instrument Clip automation track size or name.");
		let r = -Infinity;
		for (let t of n) {
			if (!y(t) || Object.keys(t).some((e) => ![
				"frame",
				"value",
				"easing",
				"bezier"
			].includes(e)) || !b(t.frame) || t.frame <= r || typeof t.value != "number" || !Number.isFinite(t.value) || !Oe(t.easing) || t.bezier !== void 0 && !ke(t.bezier)) throw Error(`Invalid Instrument Clip automation key in "${e}".`);
			r = t.frame;
		}
	}
}
function C(e) {
	let t = Object.keys(e), n = [...t].sort();
	return n.every((e, n) => e === t[n]) ? e : Object.fromEntries(n.map((t) => [t, e[t]]));
}
function Me(e) {
	let t = e.values && C(e.values), n = e.tracks && C(e.tracks), r = {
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
	let a = (t - r.frame) / (i.frame - r.frame), o = r.easing === "linear" ? a : S(r.easing, a, r.bezier);
	return r.value * (1 - o) + i.value * o;
}
var T = 2 ** 31 - 1, E = 1e5, Pe = 1048576, D = (e) => Object.prototype.hasOwnProperty.call(e, "sample"), Fe = (e) => !D(e), Ie = (e) => "zones" in e.sample;
function Le(e, t, n) {
	if (!(!Number.isInteger(t) || !Number.isInteger(n))) return e.zones.find((e) => t >= e.noteLow && t <= e.noteHigh && n >= (e.velocityLow ?? 1) && n <= (e.velocityHigh ?? 127));
}
function Re(e, t) {
	if (!e || !D(e)) return;
	let n = t && Object.prototype.hasOwnProperty.call(t, e.id) ? t[e.id] : void 0;
	return n === null ? void 0 : n ?? (t ? "Sample audio is not ready." : "Sample playback is not available yet.");
}
var O = (e) => typeof e == "object" && !!e && !Array.isArray(e), k = (e) => O(e) ? e.kind : void 0, A = (e) => Array.isArray(e) ? e : [], j = (e) => k(e) === "instrument" || k(e) === "score";
function M(e, t, n) {
	if (!O(e) || Object.keys(e).some((e) => !t.includes(e))) throw Error(`Invalid ${n} fields.`);
	return e;
}
function N(e, t, n) {
	if (typeof e != "string" || e.length > n || !e.trim() || /[\u0000-\u001f\u007f-\u009f]/u.test(e)) throw Error(`${t} must be non-empty text, with at most ${n} UTF-16 code units and no control characters.`);
}
function ze(e) {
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
function L(e) {
	if (e !== void 0 && (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 1)) throw Error("Music gain must be a finite number from 0 to 1.");
}
function R(e) {
	if (e !== void 0 && (typeof e != "number" || !Number.isFinite(e) || e < -1 || e > 1)) throw Error("Music pan must be a finite number from -1 to 1.");
}
function Be(e) {
	let t = e.pan === 0, n = e.solo === !1;
	if (!t && !n) return e;
	let r = { ...e };
	return t && delete r.pan, n && delete r.solo, r;
}
function z(e, t) {
	return e < t ? -1 : e === t ? 0 : 1;
}
function B(e, t) {
	return e.start - t.start || z(e.id, t.id);
}
function Ve(e) {
	let t = M(e, [
		"id",
		"start",
		"duration",
		"pitch",
		"velocity"
	], "score note");
	ze(t.id), I(t.start, 0, T, "Note start"), I(t.duration, 1, T - t.start, "Note duration"), I(t.pitch, 0, 127, "Note pitch"), I(t.velocity, 1, 127, "Note velocity");
}
function He(e) {
	let t = M(e, [
		"kind",
		"id",
		"name",
		"ticksPerBeat",
		"notes"
	], "score asset");
	if (t.kind !== "score" || t.ticksPerBeat !== 960) throw Error("Expected a Score with 960 ticks per beat.");
	if (N(t.id, "Score ID", 256), P(t.name, "Score name"), !Array.isArray(t.notes) || t.notes.length > 1e5) throw Error(`A Score must contain an array of at most ${E} notes.`);
	let n = /* @__PURE__ */ new Set();
	for (let e of t.notes) {
		if (Ve(e), n.has(e.id)) throw Error(`Duplicate note ID ${F(e.id)} in Score ${F(t.id)}.`);
		n.add(e.id);
	}
}
function Ue(e) {
	let t = O(e) && Object.prototype.hasOwnProperty.call(e, "sample"), n = M(e, [
		"kind",
		"id",
		"name",
		t ? "sample" : "source"
	], "instrument asset");
	if (n.kind !== "instrument") throw Error("Expected an Instrument asset.");
	if (N(n.id, "Instrument ID", 256), P(n.name, "Instrument name"), t) {
		O(n.sample) && Object.prototype.hasOwnProperty.call(n.sample, "zones") ? Ke(n.sample, n.name) : We(n.sample);
		return;
	}
	if (typeof n.source != "string" || n.source.length > 1048576 || new TextEncoder().encode(n.source).byteLength > 1048576) throw Error("Instrument source must be text of at most 1 MiB in UTF-8.");
}
var V = [
	"audioAssetId",
	"rootNote",
	"cents",
	"trimStartUs",
	"trimEndUs",
	"gain"
], H = {
	attack: 60,
	decay: 60,
	sustain: 1,
	release: 60
}, U = 3e7;
function W(e) {
	N(e.audioAssetId, "Sample audio asset ID", 256), I(e.rootNote, 0, 127, "Sample root note"), I(e.cents, -1200, 1200, "Sample pitch correction"), I(e.trimStartUs, 0, 29999999, "Sample trim start"), e.trimEndUs !== "eof" && I(e.trimEndUs, e.trimStartUs + 1, U, "Sample trim end"), G(e.gain, "gain", 4);
}
function G(e, t, n) {
	if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > n) throw Error(`Sample ${t} must be between 0 and ${n}.`);
}
function K(e, t = !1) {
	let n = M(e, Object.keys(H), "Sample ADSR");
	if (t && !Object.keys(n).length) throw Error("Sample Zone ADSR override must specify at least one field.");
	for (let [e, r] of Object.entries(H)) (!t || Object.prototype.hasOwnProperty.call(n, e)) && G(n[e], e, r);
}
function q(e) {
	if (e !== "one-shot" && e !== "gate") throw Error("Invalid Sample playback mode.");
}
function We(e) {
	let t = M(e, [
		...V,
		"mode",
		"adsr"
	], "Sample Instrument");
	W(t), q(t.mode), K(t.adsr);
}
function Ge(e, t) {
	let n = M(e, [
		...V,
		"id",
		"noteLow",
		"noteHigh",
		"velocityLow",
		"velocityHigh",
		"adsr",
		"loop"
	], "Sample Zone");
	N(n.id, "Sample Zone ID", 256), W(n), I(n.noteLow, 0, 127, "Zone noteLow"), I(n.noteHigh, n.noteLow, 127, "Zone noteHigh");
	let r = n.velocityLow === void 0 ? 1 : n.velocityLow;
	if (I(r, 1, 127, "Zone velocityLow"), n.velocityHigh !== void 0 && I(n.velocityHigh, r, 127, "Zone velocityHigh"), n.adsr !== void 0 && K(n.adsr, !0), n.loop === void 0) return;
	if (t !== "gate") throw Error("Sample loops require Gate mode.");
	let i = M(n.loop, [
		"startUs",
		"endUs",
		"crossfadeUs"
	], "Sample loop"), a = n.trimEndUs === "eof" ? U : Number(n.trimEndUs);
	I(i.startUs, Number(n.trimStartUs), a - 1, "Sample loop start"), I(i.endUs, i.startUs + 1, a, "Sample loop end"), i.crossfadeUs !== void 0 && I(i.crossfadeUs, 0, Math.min(2e4, Math.floor((i.endUs - i.startUs) / 4)), "Sample loop crossfade");
}
function Ke(e, t) {
	let n = `Instrument ${F(t)}`, r = M(e, [
		"mode",
		"adsr",
		"zones"
	], `${n} Sample`);
	if (q(r.mode), K(r.adsr), !Array.isArray(r.zones) || r.zones.length < 1 || r.zones.length > 32) throw Error(`${n} must contain 1–32 Sample Zones.`);
	let i = [];
	for (let [e, t] of r.zones.entries()) {
		let a = O(t) && typeof t.id == "string" ? F(t.id) : `#${e + 1}`;
		try {
			Ge(t, r.mode);
			for (let e of i) {
				if (e.id === t.id) throw Error("Duplicate Zone ID.");
				let n = Math.max(t.noteLow, e.noteLow), r = Math.min(t.noteHigh, e.noteHigh), i = Math.max(t.velocityLow ?? 1, e.velocityLow ?? 1), a = Math.min(t.velocityHigh ?? 127, e.velocityHigh ?? 127);
				if (n <= r && i <= a) throw Error(`Overlaps Zone ${F(e.id)} at notes ${n}–${r}, velocities ${i}–${a}.`);
			}
			i.push(t);
		} catch (e) {
			throw Error(`${n}, Zone ${a}: ${e.message}`);
		}
	}
}
function qe(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && O(e.sample) && Object.prototype.hasOwnProperty.call(e.sample, "zones"));
}
function Je(e) {
	return O(e) && A(e.assets).some((e) => O(e) && e.kind === "instrument" && Object.prototype.hasOwnProperty.call(e, "sample"));
}
function J(e) {
	I(e.inFrame, 0, 2 ** 53 - 1 - 1, "Instrument Clip inFrame"), I(e.outFrame, e.inFrame + 1, 2 ** 53 - 1, "Instrument Clip outFrame"), I(e.scoreOffsetTicks, -T, T, "Score offset");
}
function Ye(e, t) {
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
	if (N(n.id, "Instrument Clip ID", 256), P(n.name, "Instrument Clip name"), J({
		inFrame: n.inFrame,
		outFrame: n.outFrame,
		scoreOffsetTicks: n.scoreOffsetTicks
	}), L(n.gain), R(n.pan), n.automation !== void 0 && je(n.automation), N(n.instrumentId, "Instrument reference", 256), N(n.scoreId, "Score reference", 256), t.get(n.instrumentId) !== "instrument") throw Error(`Instrument Clip ${F(n.id)} needs an Instrument asset: ${F(n.instrumentId)}.`);
	if (t.get(n.scoreId) !== "score") throw Error(`Instrument Clip ${F(n.id)} needs a Score asset: ${F(n.scoreId)}.`);
}
function Xe(e, t) {
	let n = M(e, [
		"kind",
		"id",
		"name",
		"muted",
		"gain",
		"pan",
		"solo",
		"clips"
	], "music layer");
	if (n.kind !== "music" || !Array.isArray(n.clips)) throw Error("Expected a music layer with a clip array.");
	if (N(n.id, "Music layer ID", 256), P(n.name, "Music layer name"), L(n.gain), R(n.pan), n.solo !== void 0 && typeof n.solo != "boolean") throw Error("Music layer solo must be a boolean.");
	if (n.muted !== void 0 && typeof n.muted != "boolean") throw Error("Music layer muted must be a boolean.");
	let r = /* @__PURE__ */ new Set();
	for (let e of n.clips) {
		if (k(e) !== "instrument") throw Error(`Music layers accept only Instrument Clips (layer "${n.id}").`);
		if (Ye(e, t), r.has(e.id)) throw Error(`Duplicate clip ID "${e.id}" in music layer "${n.id}".`);
		r.add(e.id);
	}
}
function Y(e) {
	return A(e).some((e) => O(e) && (e.kind === "music" || A(e.clips).some((e) => k(e) === "instrument")));
}
function X(e) {
	return O(e) && e.kind === "composition" && O(e.composition) ? e.composition.layers : void 0;
}
function Ze(e) {
	return O(e) && (Y(e.layers) || A(e.assets).some((e) => j(e) || Y(X(e))));
}
function Qe(e, t) {
	if (!Y(e)) return;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let i of A(e)) if (O(i)) {
		if (typeof i.id == "string") {
			if (n.has(i.id)) throw Error(`Duplicate layer ID "${i.id}" in composition.`);
			n.add(i.id);
		}
		i.kind === "music" && Xe(i, t);
		for (let e of A(i.clips)) if (O(e)) {
			if (e.kind === "instrument" && i.kind !== "music") throw Error("Instrument Clips require a music layer.");
			if (typeof e.id == "string") {
				if (r.has(e.id)) throw Error(`Duplicate clip ID "${e.id}" in composition.`);
				r.add(e.id);
			}
		}
	}
}
function $e(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.assets) {
		if (k(n) === "instrument" ? Ue(n) : k(n) === "score" && He(n), !O(n) || typeof n.id != "string" || typeof n.kind != "string") continue;
		let e = t.get(n.id);
		if (t.has(n.id)) {
			if (j(n) || e === "instrument" || e === "score") throw Error(`Duplicate music asset ID "${n.id}".`);
		} else t.set(n.id, n.kind);
	}
	Qe(e.layers, t);
	for (let n of e.assets) Qe(X(n), t);
}
//#endregion
//#region src/core/cues.ts
function et(e) {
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
function tt(e, t, n) {
	let r = Object.entries(et(e)).map(([e, t]) => ({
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
var Z = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.code = e, this.name = "SourceResolutionError";
	}
};
function Q(e) {
	if (e === void 0 || e.trim() === "") return { status: "missing" };
	let t = e.trim();
	if (/^data:/i.test(t)) {
		if (!/^data:[^,]*,/i.test(t)) throw new Z("invalid", "Malformed data URI.");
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
			throw new Z("invalid", "Malformed source URL.");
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
	if (/^(?:\/|\\|[a-zA-Z]:[\\/]|file:)/.test(t)) throw new Z("unsupported", "Legacy filesystem paths require an explicit linked import.");
	if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(t)) throw new Z("invalid", "Unsupported source URL scheme.");
	return {
		status: "ready",
		source: {
			kind: "url",
			url: e,
			base: "asset-base"
		}
	};
}
function nt(e) {
	if (e.kind !== "image" && e.kind !== "video" && e.kind !== "audio" && e.kind !== "font" && e.kind !== "model-3d") return;
	let t = Q(e.sourceUrl);
	if (e.kind !== "audio" || !e.stemSources) return { source: t };
	let n = {};
	for (let t of [
		"drums",
		"bass",
		"other",
		"vocals"
	]) e.stemSources[t] !== void 0 && (n[t] = Q(e.stemSources[t]));
	return {
		source: t,
		stems: n
	};
}
//#endregion
//#region src/core/musicTiming.ts
var rt = /* @__PURE__ */ new WeakMap();
function it(e) {
	let t = rt.get(e);
	return t || (t = e.notes.every((t, n) => n === 0 || B(e.notes[n - 1], t) <= 0) ? e.notes : [...e.notes].sort(B), rt.set(e, t)), t;
}
function at(e) {
	let t = 60 / 960 / e;
	if (!Number.isFinite(e) || !Number.isFinite(t) || t <= 0) throw Error("Invalid music tempo.");
	return t;
}
function ot(e) {
	if (!Number.isFinite(e) || e <= 0) throw Error("Invalid composition frame rate.");
}
function st(e) {
	if (!Number.isSafeInteger(e) || e <= 0) throw Error("Invalid audio sample rate.");
}
function ct(e, t) {
	let n = Math.round(e * t);
	if (!Number.isSafeInteger(n)) throw Error("Music time exceeds the safe sample range.");
	return n === 0 ? 0 : n;
}
function lt(e, t, n, r) {
	if (t.scoreId !== e.id) throw Error("Instrument Clip does not reference this Score.");
	J(t);
	let { fps: i, bpm: a, sampleRate: o } = n;
	ot(i), st(o);
	let s = at(a), c = t.inFrame / i, l = t.outFrame / i, u = r(c), d = r(l), f = (e) => c + (e - t.scoreOffsetTicks) * s;
	return {
		startSample: u,
		endSample: d,
		attackSample: (e) => r(Math.min(l, f(e.start))),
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
		}
	};
}
function ut(e, t, n, r, i, a) {
	if (r >= i || !e.notes.length) return !1;
	let { startSample: o, endSample: s, attackSample: c, span: l } = lt(e, t, n, a), u = Math.max(r, o), d = Math.min(i, s);
	if (u >= d) return !1;
	let f = it(e), p = 0, m = f.length;
	for (; p < m;) {
		let e = p + Math.floor((m - p) / 2), n = f[e];
		n.start < t.scoreOffsetTicks || c(n) < u ? p = e + 1 : m = e;
	}
	for (let e = p; e < f.length && c(f[e]) < d; e++) if (l(f[e])) return !0;
	return !1;
}
function dt(e, t, n, r = (e) => ct(e, n.sampleRate)) {
	let { startSample: i, endSample: a, span: o } = lt(e, t, n, r), s = [];
	for (let t of it(e)) {
		let e = o(t);
		e && s.push(e);
	}
	return {
		startSample: i,
		endSample: a,
		notes: s
	};
}
//#endregion
//#region src/music/musicMixPlan.ts
function ft(e = 0) {
	let t = Math.abs(e) === 1 ? 0 : Math.fround(Math.cos(e * Math.PI / 2));
	return e < 0 ? [1, t] : [t, 1];
}
function pt(e, t) {
	return e.order === t.order && e.gain === t.gain && e.balance[0] === t.balance[0] && e.balance[1] === t.balance[1] && e.layer.id === t.layer.id && e.layer.order === t.layer.order && e.layer.gain === t.layer.gain && e.layer.balance[0] === t.layer.balance[0] && e.layer.balance[1] === t.layer.balance[1];
}
function $(e, t) {
	return !t || e.solo === !0 && !e.muted && e.gain !== 0;
}
function mt(e) {
	let t = e.some((e) => e.kind === "music" && e.solo === !0);
	return {
		active: t,
		excluded: t ? e.filter((e) => e.kind === "music" && !$(e, !0)) : []
	};
}
//#endregion
//#region src/core/musicOutputContracts.ts
var ht = Object.freeze({
	eventsPerVisit: 32,
	bytesPerVisit: 4096,
	eventsPerSecond: 240,
	pendingPerPlacement: 8,
	pendingMilliseconds: 150,
	liveVoices: 8
});
function gt(e) {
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
export { S as A, Be as C, qe as D, Je as E, w as M, g as N, $e as O, t as P, F as S, Ze as T, z as _, mt as a, D as b, dt as c, Q as d, et as f, E as g, T as h, $ as i, Ne as j, Me as k, Z as l, Pe as m, gt as n, pt as o, tt as p, ft as r, ut as s, ht as t, nt as u, Re as v, Le as w, Ie as x, Fe as y };
