import { A as e, M as t, P as n, S as r, _ as i, a, b as o, c as s, f as c, i as l, j as u, o as d, r as f, s as p, t as m, u as h, v as g, w as _, x as v, y } from "./musicOutputContracts-DEAvEKzA.js";
var b = "macroflush-raw-v1", x = Object.freeze({
	state: 8,
	locals: 16,
	stack: 32,
	instructions: 256,
	work: 64,
	loopDepth: 2,
	loopProduct: 16
}), S = Object.freeze({
	voices: 24,
	workPerSample: 24 * x.work
}), C = [
	"t",
	"note",
	"vel",
	"sampleRate"
], w = Object.freeze([
	{
		name: "sin",
		arity: 1,
		cost: 4,
		evaluate: Math.sin
	},
	{
		name: "cos",
		arity: 1,
		cost: 4,
		evaluate: Math.cos
	},
	{
		name: "abs",
		arity: 1,
		cost: 1,
		evaluate: Math.abs
	},
	{
		name: "min",
		arity: 2,
		cost: 1,
		evaluate: Math.min
	},
	{
		name: "max",
		arity: 2,
		cost: 1,
		evaluate: Math.max
	},
	{
		name: "floor",
		arity: 1,
		cost: 1,
		evaluate: Math.floor
	},
	{
		name: "ceil",
		arity: 1,
		cost: 1,
		evaluate: Math.ceil
	},
	{
		name: "sqrt",
		arity: 1,
		cost: 3,
		evaluate: Math.sqrt
	},
	{
		name: "midiToHz",
		arity: 1,
		cost: 5,
		evaluate: (e) => 440 * 2 ** ((e - 69) / 12)
	}
]);
function T(e) {
	throw Error(`Invalid raw program. ${e}`);
}
var E = (e, t, n) => typeof e == "number" && Number.isInteger(e) && e >= t && e <= n;
function ee(e) {
	let t = e;
	(!t || typeof t != "object" || t.version !== 1 || Object.keys(t).some((e) => ![
		"version",
		"state",
		"locals",
		"instructions"
	].includes(e)) || !Array.isArray(t.state) || t.state.length > x.state || !E(t.locals, 0, x.locals) || !Array.isArray(t.instructions) || !E(t.instructions.length, 1, x.instructions)) && T("Bad version or limits.");
	let r = /* @__PURE__ */ new Set();
	for (let e of t.state) (!e || typeof e != "object" || !n(e.name) || r.has(e.name) || !Number.isFinite(e.initial) || Object.is(e.initial, -0) || Object.keys(e).some((e) => e !== "name" && e !== "initial")) && T("Invalid state slot."), r.add(e.name);
	return t;
}
function D(e) {
	let t = ee(e), { instructions: n } = t, r = [0], i = [0], a = 0, o = 0;
	for (let [e, s] of n.entries()) {
		(!Array.isArray(s) || !E(s[0], 0, 22)) && T("Unknown opcode.");
		let [c, l] = s, u = e + 1, d = 0, f = 0, p = 1, m = c <= 5 || c === 19 || c === 20 || c === 21;
		switch ((s.length !== (m ? 2 : 1) || m && typeof l != "number") && T("Invalid instruction operand."), c) {
			case 0:
				Number.isFinite(l) || T("Non-finite literal."), Object.is(l, -0) && T("Non-canonical literal."), f = 1;
				break;
			case 1:
				E(l, 0, C.length - 1) || T("Invalid input slot."), f = 1;
				break;
			case 2:
			case 4:
				E(l, 0, t.state.length - 1) || T("Invalid state slot."), d = +(c === 4), f = 1 - d;
				break;
			case 3:
			case 5:
				E(l, 0, t.locals - 1) || T("Invalid local slot."), d = +(c === 5), f = 1 - d;
				break;
			case 11:
			case 12:
				d = f = 1;
				break;
			case 21:
			case 20:
				E(l, u, n.length - 1) || T("Jump must target a later instruction."), d = +(c === 21);
				break;
			case 19:
				E(l, 0, w.length - 1) || T("Unrecognized math operation."), d = w[l].arity, p = w[l].cost, f = 1;
				break;
			case 22:
				d = 1;
				break;
			default: d = 2, f = 1;
		}
		let h = r[e], g = i[e];
		(h === void 0 || g === void 0) && T("Unreachable instruction."), (h < d || c === 22 && h !== 1) && T("Stack underflow or invalid return.");
		let _ = h - d + f, v = g + p;
		if (a = Math.max(a, _), o = Math.max(o, v), (a > x.stack || o > x.work) && T("Execution budget exceeded."), c === 22) continue;
		let y = (e) => {
			e >= n.length && T("Missing return."), r[e] !== void 0 && r[e] !== _ && T("Branches have different stack heights."), r[e] = _, i[e] = Math.max(i[e] ?? 0, v);
		};
		c !== 20 && y(u), (c === 20 || c === 21) && y(l);
	}
	return {
		program: t,
		maxWork: o,
		stackSize: a
	};
}
//#endregion
//#region src/music/softClip.ts
var te = "macroflush-softclip-v1", O = Object.freeze({
	nodes: 64,
	connections: 128,
	depth: 32,
	expressions: 256,
	params: 32,
	bytes: 131072
}), k = Object.freeze({
	portableNyquist: 22050,
	filterQ: 1e3,
	gain: 16,
	softClipDrive: 16
}), A = Object.freeze({
	nodes: 4,
	workPerSample: 128,
	softClipWork: 8,
	activeNodes: 80,
	scheduledNodes: 128
}), ne = 2 ** -126;
function re(e) {
	return e.version < 4 && e.nodes[0].kind === "raw";
}
function ie(e) {
	return e.kind === "raw" || e.kind === "softClip";
}
function ae(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e) i.kind === "raw" ? (n++, r += D(i.program).maxWork) : i.kind === "softClip" && (r += A.softClipWork), ie(i) && t++;
	return {
		count: t,
		raw: n,
		work: r
	};
}
var j = class extends Error {
	expression;
	constructor(e, t) {
		super(e), this.expression = t;
	}
};
function M(e, t) {
	let n = `Invalid Instrument IR. ${e}`;
	throw t ? new j(n, t.expression) : Error(n);
}
function N(e, t, n) {
	return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((e) => !t.includes(e))) && M(`Invalid ${n}.`), e;
}
function P(e, t) {
	return (typeof e != "number" || !Number.isFinite(e)) && M(`Non-finite ${t}.`), Object.is(e, -0) && M(`Non-canonical ${t}.`), e;
}
function oe(e, t, n) {
	return (typeof e != "number" || !Number.isInteger(e) || Object.is(e, -0) || e < 0 || e >= t) && M(`Invalid ${n}.`), e;
}
function se(e, t, n) {
	(!Array.isArray(e) || e.length > t.max || e.length < (t.min ?? 0)) && M(`${n} limit.`);
	for (let t = 0; t < e.length; t++) Object.prototype.hasOwnProperty.call(e, t) || M(`Sparse ${n.toLowerCase()} array.`);
	return e;
}
function ce(e, t, n) {
	e && (e.value < 0 || e.value > t) && M(`Constant ${n} must be between 0 and ${t}.`, e);
}
function F(e, t) {
	let n = P(e, t);
	(n <= 0 || n > 60) && M(`${t} must be greater than 0 and at most 60 seconds.`);
}
function le(e) {
	let t = P(e, "releaseFade duration");
	(t <= 0 || t > .05) && M("releaseFade must be greater than 0 and at most 0.05 seconds.");
}
function ue(e) {
	return e === "white" || e === "pink";
}
function de(e) {
	return typeof e == "number" && Number.isInteger(e) && !Object.is(e, -0) && e >= 0 && e <= 4294967295;
}
function I(e) {
	return e === "linear" || e === "exponential";
}
function fe(e) {
	return e === "<" || e === "<=" || e === ">" || e === ">=" || e === "===" || e === "!==";
}
function pe(e, t, n) {
	switch (e) {
		case "<": return t < n;
		case "<=": return t <= n;
		case ">": return t > n;
		case ">=": return t >= n;
		case "===": return t === n;
		case "!==": return t !== n;
	}
}
function me(e, t, n) {
	e === "div" && n === 0 && M("Constant division by zero.");
	let r = e === "add" ? t + n : e === "sub" ? t - n : e === "mul" ? t * n : t / n;
	return P(r === 0 ? 0 : r, "constant expression");
}
function he(e) {
	return e === "sine" || e === "triangle" || e === "saw" || e === "square";
}
function ge(e) {
	let t = N(e, [
		"name",
		"default",
		"min",
		"max",
		"step"
	], "parameter");
	n(t.name) || M("Invalid parameter name.");
	let r = P(t.default, "parameter default");
	t.min !== void 0 && P(t.min, "parameter minimum") > r && M(`Default is below minimum for ${t.name}.`), t.max !== void 0 && P(t.max, "parameter maximum") < r && M(`Default exceeds maximum for ${t.name}.`), t.step !== void 0 && P(t.step, "parameter step") <= 0 && M(`Step must be positive for ${t.name}.`);
}
function L(e) {
	let t = N(e, [
		"attack",
		"decay",
		"sustain",
		"release"
	], "ADSR");
	for (let [e, n] of [
		["attack", 60],
		["decay", 60],
		["sustain", 1],
		["release", 60]
	]) {
		let r = P(t[e], `ADSR ${e}`);
		(r < 0 || r > n) && M(`ADSR ${e} must be between 0 and ${n}.`);
	}
}
function _e(e) {
	let t = N(e, [
		"version",
		"oneShot",
		"releaseFade",
		"params",
		"nodes",
		"output",
		"connections"
	], "patch"), r = t.version === 4, i = t.version === 3 || r, a = t.version === 2 || i;
	!a && t.version !== 1 && M("Unsupported version."), Object.prototype.hasOwnProperty.call(t, "oneShot") && (a || M("One-shot requires IR v2."), F(t.oneShot, "One-shot duration")), Object.prototype.hasOwnProperty.call(t, "releaseFade") && (i || M("releaseFade requires IR v3."), t.oneShot !== void 0 && M("releaseFade and oneShot cannot be combined."), le(t.releaseFade));
	let o = se(t.params, { max: O.params }, "Parameter"), s = se(t.nodes, {
		min: 1,
		max: O.nodes
	}, "Node"), c = se(t.connections, { max: O.connections }, "Connection"), l = /* @__PURE__ */ new Set();
	for (let e of o) ge(e), l.has(e.name) && M(`Duplicate parameter ${e.name}.`), l.add(e.name);
	let u = 0;
	function d(e, t = 0) {
		try {
			return f(e, t);
		} catch (t) {
			throw t instanceof Error && !(t instanceof j) ? new j(t.message, e) : t;
		}
	}
	function f(e, t) {
		(t > O.depth || ++u > O.expressions) && M("Expression limit.");
		let r = e?.kind, a = (t) => ({
			value: t,
			expression: e
		});
		switch (r) {
			case "number": return a(P(N(e, ["kind", "value"], "literal").value, "literal"));
			case "note":
			case "vel":
				N(e, ["kind"], "voice input");
				return;
			case "param": {
				let t = N(e, ["kind", "name"], "parameter reference").name;
				(!n(t) || !l.has(t)) && M("Unknown parameter reference.");
				return;
			}
			case "midiToHz": {
				let n = d(N(e, ["kind", "input"], "midiToHz").input, t + 1);
				return n && a(P(440 * 2 ** ((n.value - 69) / 12), "constant MIDI frequency"));
			}
			case "compare": {
				i || M("Comparisons require IR v3.");
				let { operator: n, left: r, right: o } = N(e, [
					"kind",
					"operator",
					"left",
					"right"
				], "comparison");
				fe(n) || M("Unknown comparison operator.");
				let s = d(r, t + 1), c = d(o, t + 1);
				return s && c ? a(Number(pe(n, s.value, c.value))) : void 0;
			}
			case "select": {
				i || M("Select requires IR v3.");
				let { condition: n, whenTrue: r, whenFalse: a } = N(e, [
					"kind",
					"condition",
					"whenTrue",
					"whenFalse"
				], "selection"), o = d(n, t + 1), s = d(r, t + 1), c = d(a, t + 1);
				return o === void 0 ? void 0 : o.value === 0 ? c : s;
			}
			case "add":
			case "sub":
			case "mul":
			case "div": {
				let { left: n, right: i } = N(e, [
					"kind",
					"left",
					"right"
				], "arithmetic expression"), o = d(n, t + 1), s = d(i, t + 1);
				return o && s ? a(me(r, o.value, s.value)) : void 0;
			}
			default: M("Unknown expression kind.");
		}
	}
	let p = (e) => {
		let t = e?.kind;
		if (t === "value") return d(N(e, ["kind", "value"], "control").value);
		if (t === "envelope") {
			let t = N(e, [
				"kind",
				"scale",
				"adsr"
			], "envelope control");
			return L(t.adsr), d(t.scale);
		}
		return M("Unknown control kind.");
	}, m = s.map((e, n) => {
		let i = e?.kind, o;
		switch (i) {
			case "osc":
				if (o = N(e, [
					"kind",
					"id",
					"wave",
					"frequency"
				], "oscillator"), he(o.wave) || M("Unknown oscillator waveform."), o.frequency?.kind === "sweep") {
					a || M("Pitch sweeps require IR v2.");
					let e = N(o.frequency, [
						"kind",
						"from",
						"to",
						"seconds",
						"curve"
					], "pitch sweep");
					F(e.seconds, "Pitch sweep duration"), I(e.curve) || M("Unknown pitch sweep curve.");
					for (let t of [e.from, e.to]) {
						let n = d(t);
						ce(n, k.portableNyquist, "pitch sweep frequency"), e.curve === "exponential" && n && n.value < ne && M("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.", n);
					}
				} else ce(d(o.frequency), k.portableNyquist, "oscillator frequency");
				break;
			case "noise":
				a || M("Noise requires IR v2."), o = N(e, [
					"kind",
					"id",
					"color",
					"seed"
				], "noise source"), (!ue(o.color) || !de(o.seed)) && M("Invalid noise color or seed.");
				break;
			case "lp":
			case "hp":
			case "bp":
				o = N(e, [
					"kind",
					"id",
					"cutoff",
					"q"
				], "filter"), ce(p(o.cutoff), k.portableNyquist, "filter cutoff"), ce(d(o.q), k.filterQ, "filter Q");
				break;
			case "gain":
				o = N(e, [
					"kind",
					"id",
					"level"
				], "gain node"), ce(p(o.level), k.gain, "gain"), t.releaseFade !== void 0 && o.level.kind === "envelope" && M("releaseFade cannot be combined with a gain ADSR.");
				break;
			case "mix":
				o = N(e, ["kind", "id"], "mixer");
				break;
			case "raw":
				o = N(e, r ? [
					"kind",
					"id",
					"program",
					"oneShot"
				] : [
					"kind",
					"id",
					"program"
				], "raw processor"), !r && s.length !== 1 && M("A mixed raw processor requires IR v4."), !r && t.releaseFade !== void 0 && M("releaseFade is only available for voice()."), Object.prototype.hasOwnProperty.call(o, "oneShot") && F(o.oneShot, "Raw source one-shot duration");
				break;
			case "softClip":
				r || M("softClip requires IR v4."), o = N(e, [
					"kind",
					"id",
					"drive"
				], "softClip processor"), ce(d(o.drive), k.softClipDrive, "softClip drive");
				break;
			default: return M("Unknown node kind.");
		}
		return Object.is(o.id, n) || M("Node IDs must match node order."), i;
	}), h = ae(s);
	r && h.count === 0 && M("IR v4 requires a Worklet node."), (h.count > A.nodes || h.work > A.workPerSample) && M("Instrument Worklet budget exceeded.");
	let g = oe(t.output, m.length, "output node"), _ = Array.from(m, () => /* @__PURE__ */ new Set());
	for (let e of c) {
		let [t, n] = se(e, {
			min: 2,
			max: 2
		}, "Connection indices"), r = oe(t, m.length, "connection source"), i = oe(n, m.length, "connection destination");
		_[i].has(r) && M("Duplicate connection."), _[i].add(r);
	}
	for (let [e, t] of m.entries()) {
		let n = _[e].size;
		(t === "osc" || t === "raw" || t === "noise" ? n !== 0 : t === "mix" ? n < 2 : n !== 1) && M(`Wrong input count for node ${e}.`);
	}
	let v = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), b = (e) => {
		v.has(e) && M("Signal graph contains a cycle.");
		let t = y.get(e);
		if (t !== void 0) return t;
		v.add(e);
		let n = 1 + Math.max(0, ...[..._[e]].map(b));
		return v.delete(e), n > O.depth && M("Signal graph depth limit."), y.set(e, n), n;
	};
	b(g), y.size !== m.length && M("Disconnected nodes."), new TextEncoder().encode(JSON.stringify(e)).byteLength > O.bytes && M("Byte limit.");
}
//#endregion
//#region src/music/musicVoiceAllocator.ts
var ve = Object.freeze({
	active: 32,
	retiring: 8
}), ye = (e) => Math.round(.005 * e), be = .15, xe = .25;
function Se(e) {
	return {
		workletLookaheadSamples: Math.ceil(be * e),
		workletRetirementSamples: Math.ceil(xe * e)
	};
}
function Ce(e) {
	return e.workletLookaheadSamples + e.workletRetirementSamples;
}
function R(e) {
	return e.worklets?.count ?? Number(e.rawWork !== null);
}
function we(e) {
	let t = 0, n = 0, r = 0, i = 0;
	for (let a of e) t += R(a), r += Number(a.rawWork !== null), n += a.worklets ? Number(a.worklets.raw > 0) : Number(a.rawWork !== null), i += a.worklets?.work ?? a.rawWork ?? 0;
	return {
		count: t,
		raw: n,
		standalone: r,
		work: i
	};
}
function Te(e) {
	if (e.standalone > S.voices) return "raw-budget";
	if (e.work > S.workPerSample || e.count > A.activeNodes) return e.count === e.standalone ? "raw-budget" : "worklet-budget";
}
var Ee = class extends Error {
	identity;
	sample;
	budget;
	measured;
	limit;
	scripts;
	instrument;
	constructor(e, t, n, r, i, a = e.origin === "script" ? [e] : [], o) {
		let s = a.map((e) => `Clip "${e.clipId}" sequence ${e.sequence}`).join(", ");
		super(`${o ? `Instrument "${o}", ` : ""}Clip "${e.clipId}", note "${e.noteId}", sample ${t}: ${n} requires ${r}; limit ${i}.${s ? ` Involved scripts: ${s}.` : ""}`), this.identity = e, this.sample = t, this.budget = n, this.measured = r, this.limit = i, this.scripts = a, this.instrument = o, this.name = "MusicVoiceReservationError";
	}
};
function De(e, t) {
	let n = e.identity, r = t.identity;
	return e.startSample - t.startSample || (n.origin === "script" ? r.origin === "script" ? n.sequence - r.sequence : 1 : r.origin === "script" ? -1 : n.occurrence - r.occurrence || i(n.clipId, r.clipId) || i(n.scoreId, r.scoreId) || i(n.noteId, r.noteId));
}
var Oe = (e) => Number.isSafeInteger(e) && e >= 0;
function ke(e, t) {
	if (!Oe(e)) throw Error("Invalid Instrument steal fade.");
	let n = 0, r = 0, i = [], a = [], o = [], s = /* @__PURE__ */ new Map(), c = t ? Ce(t) : 0;
	function l(e) {
		for (let [t, n] of s) n + c <= e && s.delete(t);
	}
	function u(e, n) {
		t && R(e) && s.set(e, n);
	}
	function d(e) {
		if (!t || !R(e)) return;
		let n = e.startSample, r = e.endSample + c, i = /* @__PURE__ */ new Set([n]);
		for (let t of s.keys()) t !== e && t.startSample > n && t.startSample < r && i.add(t.startSample);
		let a;
		for (let t of i) {
			let n = R(e), r = e.worklets !== void 0, i = e.identity.origin === "script", o = i ? 0 : n, l = !i && r, u = i ? [e.identity] : [];
			for (let [i, a] of s) i === e || i.startSample > t || a + c <= t || (n += R(i), r ||= i.worklets !== void 0, i.identity.origin === "script" ? u.push(i.identity) : (o += R(i), l ||= i.worklets !== void 0));
			if (r && n > A.scheduledNodes) {
				let e = !i && l && o > A.scheduledNodes;
				if (e || !u.length) return {
					count: n,
					scripts: e ? [] : u
				};
				a ??= {
					count: n,
					scripts: u
				};
			}
		}
		return a;
	}
	function f(e) {
		return !d(e);
	}
	function p(e, t, n, r, i, a = []) {
		let o = e.identity.origin === "script" ? [e.identity] : a.filter((e) => e.identity.origin === "script").map((e) => e.identity);
		throw new Ee(e.identity, t, n, r, i, o);
	}
	function h(s, c, f = () => !0) {
		if (!Oe(c) || c < n) throw Error("Invalid Instrument allocation window.");
		for (let { identity: e } of s) if (e.origin === "script" && !Oe(e.sequence ?? -1)) throw Error(`Invalid scripted Instrument sequence for Clip "${e.clipId}".`);
		let h = [...s].sort(De);
		for (let [e, t] of h.entries()) {
			let { startSample: r, offSample: i, endSample: a, rawWork: o, worklets: s } = t;
			if (!Oe(r) || !Oe(i) || !Oe(a) || r < n || r >= c || i <= r || a < i || !Oe(t.identity.occurrence) || o !== null && (!Oe(o) || o > x.work) || s && (o !== null || !Oe(s.count) || s.count < 1 || s.count > A.nodes || !Oe(s.raw) || s.raw > s.count || !Oe(s.work) || s.work > A.workPerSample)) throw Error("Invalid Instrument voice reservation.");
			if (e > 0 && De(h[e - 1], t) === 0) throw Error("Duplicate Instrument voice reservation.");
		}
		let g = [];
		function _(e) {
			for (let t of [a, o]) for (let n = t.length - 1; n >= 0; n--) t[n].endSample <= e && t.splice(n, 1);
		}
		function v(t, n) {
			let r = n + Math.min(e, t.endSample - n);
			return r !== t.endSample && (n < r && o.push({
				voice: t,
				endSample: r
			}), u(t, r), g.push({
				type: "cut",
				voice: t,
				startSample: n,
				endSample: r,
				reason: "script-tail-shortened"
			}), !0);
		}
		function y(e) {
			let t = a.findIndex((e) => e.voice.identity.origin === "script");
			if (t < 0) return !1;
			let [{ voice: n, endSample: r }] = a.splice(t, 1);
			return v(n, e) || o.push({
				voice: n,
				endSample: r
			}), !0;
		}
		function b(e) {
			return i.reduce((t, n, r) => n.offSample <= e && (t < 0 || n.offSample < i[t].offSample) ? r : t, -1);
		}
		function C(e) {
			let t = b(e);
			for (; t >= 0;) {
				let [n] = i.splice(t, 1);
				_(n.offSample), n.endSample > n.offSample && (a.length < ve.retiring || n.identity.origin !== "script" && y(n.offSample) ? a.push({
					voice: n,
					endSample: n.endSample
				}) : n.identity.origin === "script" ? v(n, n.offSample) || o.push({
					voice: n,
					endSample: n.endSample
				}) : (u(n, n.offSample), g.push({
					type: "cut",
					voice: n,
					startSample: n.offSample,
					endSample: n.offSample
				}))), t = b(e);
			}
			_(e);
		}
		for (let n of h) {
			let s = n.startSample;
			C(s), l(s - (t?.workletLookaheadSamples ?? 0));
			let c = n.identity.origin === "script", h = R(n), _ = c || h ? [
				...i,
				...a.map((e) => e.voice),
				...o.map((e) => e.voice)
			] : [];
			if (c) {
				let e = _.filter((e) => e.identity.origin === "script").length + 1;
				e > m.liveVoices && p(n, s, "script-voice-budget", e, m.liveVoices);
			}
			let v = h ? we([..._, n]) : void 0, b = v && Te(v);
			if (b && v) {
				let e = _.filter((e) => e.identity.origin === "script" && R(e)), t = !c && e.length > 0 && Te(we([..._.filter((e) => e.identity.origin !== "script"), n]));
				t ? b = t : (c || e.length) && (v.standalone > S.voices && p(n, s, "raw-voice-budget", v.standalone, S.voices, e), v.work > S.workPerSample && p(n, s, b + "-work", v.work, S.workPerSample, e), p(n, s, b + "-nodes", v.count, A.activeNodes, e));
			}
			let x = i.length === ve.active, w = x && a.length === ve.retiring, T = w && !c && a.some((e) => e.voice.identity.origin === "script");
			if (!b && w && !T && (b = "retiring-budget", (c || i.some((e) => e.identity.origin === "script")) && p(n, s, b, a.length + 1, ve.retiring, [...i, ...a.map((e) => e.voice)])), !b) {
				let e = d(n);
				if (e && (b = "worklet-reservation-budget", e.scripts.length)) throw new Ee(n.identity, s, b, e.count, A.scheduledNodes, e.scripts);
			}
			if (b) {
				r++, g.push({
					type: "skip",
					voice: n,
					reason: b
				});
				continue;
			}
			if (x && (c || i.some((e) => e.identity.origin === "script")) && p(n, s, "active-voice-budget", i.length + 1, ve.active, i), !f(n)) {
				c && p(n, s, "graph-admission", 1, 0);
				continue;
			}
			if (x) {
				T && y(s);
				let t = i.shift(), n = s + Math.min(e, t.endSample - s);
				s < n && a.push({
					voice: t,
					endSample: n
				}), u(t, n), g.push({
					type: "cut",
					voice: t,
					startSample: s,
					endSample: n
				});
			}
			i.push(n), u(n, n.endSample), g.push({
				type: "start",
				voice: n
			});
		}
		return c > n && (C(c - 1), l(c - (t?.workletLookaheadSamples ?? 0))), n = c, g;
	}
	return {
		schedule: h,
		trackWorkletEnd: u,
		workletReservationFits: f,
		restore(e) {
			i.length = 0, a.length = 0, o.length = 0;
			for (let { plan: r, releaseSample: o, endSample: s } of e) s + c > n - (t?.workletLookaheadSamples ?? 0) && u(r, s), !(r.startSample >= n || s < n) && (o < n ? a.push({
				voice: r,
				endSample: s
			}) : i.push(r));
			i.sort(De);
		},
		cancel(e, t = !1) {
			t || s.delete(e);
			let n = i.indexOf(e);
			n >= 0 && i.splice(n, 1);
			for (let t of [a, o]) {
				let n = t.findIndex((t) => t.voice === e);
				n >= 0 && t.splice(n, 1);
			}
		},
		getCounts: () => ({
			active: i.length,
			retiring: a.length,
			raw: we([
				...i,
				...a.map((e) => e.voice),
				...o.map((e) => e.voice)
			]).raw,
			skipped: r
		})
	};
}
//#endregion
//#region src/music/sampleVoicePlan.ts
function Ae(e, t) {
	let n = e[0];
	if (t < n.sample) return 0;
	for (let r of e.slice(1)) {
		if (t < r.sample) return n.gain + (r.gain - n.gain) * (t - n.sample) / (r.sample - n.sample);
		n = r;
	}
	return n.gain;
}
var je = 1 / 16, Me = 16;
function Ne(e, t, n) {
	let r = (e) => Math.round(e * t.sourceRate / 1e6), i = r(e.trimStartUs), a = e.trimEndUs === "eof" ? t.frames : r(e.trimEndUs), o = i / t.sourceRate, s = Math.min(a / t.sourceRate, n.length / n.sampleRate) - o;
	return {
		valid: i < a && a <= t.frames,
		offsetSeconds: o,
		durationSeconds: s
	};
}
function Pe(e, t, n, { startSample: r, offSample: i, clipEndSample: a, note: o }, s) {
	let { sampleRate: c } = n, l = Math.fround(2 ** ((o - e.rootNote + e.cents / 100) / 12));
	if (!Number.isFinite(l) || l < je || l > Me) throw Error(`Sample playback rate ${l} is outside the supported range 1/16–16. Edit this note in the Score.`);
	let { valid: u, offsetSeconds: d, durationSeconds: f } = Ne(e, t, n);
	if (!u) throw Error("Sample trim is outside the supported range.");
	if (s) {
		let e = (s.endFrame - s.startFrame) / l;
		if (e < 2) throw Error(`Sample loop period is ${e} output samples; the minimum is 2.`);
	}
	let p = s ? a : Math.min(a, r + Math.round(f * c / l)), m = e.mode === "gate", h = m ? Math.min(i, p) : p, g = m ? Math.min(p, h + Math.round(e.adsr.release * c)) : p;
	if (g - r < 2 || h <= r) throw Error("Sample playback needs at least two output samples.");
	return {
		startSample: r,
		hardEnd: p,
		offSample: h,
		endSample: g,
		rate: l,
		offsetSeconds: d,
		durationSeconds: f,
		gate: m
	};
}
function z(e, t, n, r, i) {
	let { sampleRate: a } = n, { velocity: o } = r, { startSample: s, hardEnd: c, offSample: l, endSample: u, rate: d, offsetSeconds: f, durationSeconds: p, gate: m } = Pe(e, t, n, r, i), h = Math.floor((u - s) / 2), g = Math.min(ye(a), h), _ = u === c ? u - g : u, v = Math.min(l, _), y = m ? Math.round(e.adsr.attack * a) : g, b = Math.min(v, s + (m && u - s > ye(a) ? y : Math.min(y, h))), x = e.gain * o / 127, S = m && y ? x * (b - s) / y : x, C = [{
		sample: s,
		gain: 0
	}, {
		sample: b,
		gain: S
	}];
	if (m && b - s === y) {
		let t = Math.round(e.adsr.decay * a), n = Math.min(v, b + t), r = t ? (n - b) / t : 1;
		C.push({
			sample: n,
			gain: x * (1 - (1 - e.adsr.sustain) * r)
		});
	}
	if (m && l < _) {
		let t = Ae(C, l);
		C.push({
			sample: l,
			gain: t
		});
		let n = Math.round(e.adsr.release * a), r = n ? (_ - l) / n : 1;
		C.push({
			sample: _,
			gain: t * Math.max(0, 1 - r)
		});
	} else C.push({
		sample: _,
		gain: Ae(C, _)
	});
	return C.push({
		sample: u,
		gain: 0
	}), {
		startSample: s,
		offSample: l,
		endSample: u,
		rate: d,
		offsetSeconds: f,
		durationSeconds: p,
		envelope: C,
		...i ? { loop: i } : {}
	};
}
function Fe(e, t, n, r) {
	let i = z(e.settings, e.info, e.buffer, {
		...n,
		note: n.pitch,
		clipEndSample: r
	}, e.loop);
	return {
		identity: t,
		startSample: i.startSample,
		offSample: i.offSample,
		endSample: i.endSample,
		rawWork: null,
		sample: i,
		buffer: e.buffer
	};
}
//#endregion
//#region src/music/buildSampleVoice.ts
function Ie(e, t, n, r, i, a, o) {
	let s = (t) => a + (t - i) / e.sampleRate, c = e.createBufferSource(), l = e.createGain();
	l.gain.value = 0, o && (c.onended = o), c.buffer = n, c.playbackRate.value = r.rate, c.connect(l), l.connect(t);
	let u = r.endSample, d = !1, f, p = r.offsetSeconds;
	try {
		l.gain.setValueAtTime(0, s(r.startSample));
		for (let e of r.envelope.slice(1)) l.gain.linearRampToValueAtTime(e.gain, s(e.sample));
		r.loop ? (c.loop = !0, c.loopStart = r.loop.startFrame / n.sampleRate, c.loopEnd = r.loop.endFrame / n.sampleRate, c.start(s(r.startSample), p)) : c.start(s(r.startSample), p, r.durationSeconds), c.stop(s(u));
	} catch (e) {
		throw c.disconnect(), l.disconnect(), e;
	}
	return {
		cut(e, t) {
			if (d || e >= u) return;
			let n = Math.min(u, t), i = s(e), a = f && e >= f.start ? f.level * (f.end - e) / (f.end - f.start) : Ae(r.envelope, e);
			l.gain.cancelScheduledValues(i), l.gain.linearRampToValueAtTime(a, i), l.gain.linearRampToValueAtTime(0, s(n)), c.stop(s(n)), u = n, f = {
				start: e,
				end: n,
				level: a
			};
		},
		dispose() {
			if (!d) {
				d = !0, o && (c.onended = null);
				try {
					c.stop();
				} finally {
					c.disconnect(), l.disconnect();
				}
			}
		}
	};
}
//#endregion
//#region src/music/sampleAudition.ts
var B = (e, t) => ({
	ok: !1,
	reason: e,
	message: t
});
function Le() {
	let e = /* @__PURE__ */ new Set(), t, n = (e) => Math.ceil(e.currentTime * e.sampleRate);
	function r(n, r) {
		if (e.delete(n)) {
			t === n && (t = void 0);
			try {
				n.graph.dispose();
			} catch {} finally {
				try {
					n.release();
				} finally {
					n.complete(n.reason ?? r);
				}
			}
		}
	}
	function i(t, i, a = !1, o) {
		if (!e.has(t)) return;
		if (a || t.context.state !== "running") {
			r(t, i);
			return;
		}
		if (t.reason && (!t.releasing || o !== void 0)) return;
		let s = n(t.context);
		if (s <= t.start || s >= t.end) {
			r(t, i);
			return;
		}
		t.reason = i, t.releasing = o !== void 0, t.end = Math.min(t.end, s + (o ?? ye(t.context.sampleRate)));
		try {
			t.graph.cut(s, t.end);
		} catch {
			r(t, i);
		}
	}
	function a(e, t, n, r) {
		return o(e, t, n.id, {
			settings: n.sample,
			info: r.info,
			buffer: r.buffer
		}, r, n.sample.rootNote, 127);
	}
	function o(a, o, s, c, l, u, d) {
		let f = t, p = n(a), m = ye(a.sampleRate), h = Math.max(p, ...Array.from(e, (e) => e.context !== a || e.start >= p ? p : e.reason ? e.end : Math.min(e.end, p + m))), g = Math.max(p + 128, h), _;
		try {
			let e = c.loop ? g + 60 * a.sampleRate : 2 ** 53 - 1;
			_ = Fe(c, {
				occurrence: 0,
				clipId: s,
				scoreId: "",
				noteId: ""
			}, {
				pitch: u,
				velocity: d,
				startSample: g,
				offSample: e
			}, 2 ** 53 - 1).sample;
		} catch (e) {
			return B("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings.");
		}
		let v;
		try {
			v = l.retain();
		} catch {
			return B("not-ready", "The Sample buffer is no longer ready.");
		}
		let y, b = new Promise((e) => {
			y = e;
		}), x;
		try {
			x = {
				graph: Ie(a, o, l.buffer, _, 0, 0, () => r(x, "ended")),
				context: a,
				token: l,
				release: v.release,
				start: g,
				end: _.endSample,
				complete: y
			};
		} catch {
			return v.release(), B("graph-error", "Unable to start the Sample audio graph.");
		}
		return e.add(x), t = x, f && i(f, "replaced"), {
			ok: !0,
			handle: {
				stop: () => i(x, "stopped"),
				release: () => {
					if (c.settings.mode !== "gate") return;
					let e = Math.round(c.settings.adsr.release * a.sampleRate);
					i(x, "stopped", !1, e);
				},
				ended: b
			}
		};
	}
	return {
		start: a,
		play: o,
		reconcile(e, n) {
			t && t.token !== e && i(t, n);
		},
		stopAll(t, n = !1) {
			for (let r of e) i(r, t, n);
		}
	};
}
//#endregion
//#region src/music/instrumentParameters.ts
function V(e) {
	let t = re(e);
	return e.params.map(({ name: e, ...n }) => ({
		...n,
		key: e,
		type: "number",
		group: "custom",
		...t ? { writable: !1 } : {}
	}));
}
function H(e, t) {
	return Math.max(e.min ?? -Infinity, Math.min(e.max ?? Infinity, t ?? e.default));
}
//#endregion
//#region src/core/sampleInstrumentCommands.ts
function Re(e, t, n = []) {
	let r = t.find((t) => t.id === e);
	if (!r) return {
		status: "missing-asset",
		audioAssetId: e
	};
	if (r.kind !== "audio") return {
		status: "wrong-asset-kind",
		audioAssetId: e
	};
	let i = n.find((t) => t.assetId === e && t.stem === void 0);
	if (i?.status === "resolving") return {
		status: "pending",
		audioAssetId: e
	};
	if (i?.status === "ready") return {
		status: "ready",
		audioAssetId: e
	};
	let a = r.sourceRef, o = a ? {
		status: "ready",
		source: a
	} : h(r)?.source;
	return !o || o.status === "missing" ? {
		status: "missing-source",
		audioAssetId: e
	} : i ? {
		status: "unresolved-source",
		audioAssetId: e,
		code: i.status,
		...i.message ? { message: i.message } : {}
	} : {
		status: o.status === "transient" || o.source.kind === "embedded" ? "ready" : "pending",
		audioAssetId: e
	};
}
//#endregion
//#region src/music/sampleWav.ts
var U = Object.freeze({
	inputBytes: 32 * 1024 ** 2,
	workingBytes: 132 * 1024 ** 2,
	seconds: 30,
	concurrentDecodes: 2,
	minRate: 8e3,
	maxRate: 96e3
}), W = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.code = e, this.name = "SampleAudioError";
	}
}, G = 4096, K = [
	1,
	0,
	0,
	0,
	0,
	0,
	16,
	0,
	128,
	0,
	0,
	170,
	0,
	56,
	155,
	113
], ze = (e) => Number.isSafeInteger(e) && e >= U.minRate && e <= U.maxRate;
function q(e) {
	throw new W("wav-format", `Sample WAV: ${e}.`);
}
function Be(e) {
	if (!Number.isSafeInteger(e) || e < 0 || e > U.inputBytes) throw new W("input-limit", `Sample input has ${e} bytes; maximum is ${U.inputBytes}.`);
}
function Ve(e, t) {
	Be(e.byteLength), ze(t) || q("unsupported output sample rate");
	let n = new DataView(e), r = (e, t) => [...t].every((t, r) => n.getUint8(e + r) === t.charCodeAt(0));
	(e.byteLength < 44 || !r(0, "RIFF") || !r(8, "WAVE") || n.getUint32(4, !0) + 8 !== e.byteLength) && q("invalid RIFF length or type");
	let i, a, o = 0;
	for (let t = 12; t < e.byteLength;) {
		(++o > G || t + 8 > e.byteLength) && q("too many or truncated chunks");
		let s = n.getUint32(t + 4, !0), c = t + 8, l = c + s, u = l + (s & 1 && (l !== e.byteLength || r(t, "data")) ? 1 : 0);
		if (u > e.byteLength && q("chunk length exceeds file"), r(t, "fmt ")) {
			(i || a || ![
				16,
				18,
				40
			].includes(s)) && q("invalid or duplicate format chunk");
			let e = n.getUint16(c, !0), t = n.getUint16(c + 2, !0), r = n.getUint32(c + 4, !0), o = n.getUint16(c + 14, !0), l = t * o / 8;
			e === 65534 && s === 40 ? (n.getUint16(c + 16, !0) !== 22 || n.getUint16(c + 18, !0) !== o || !K.every((e, t) => n.getUint8(c + 24 + t) === e)) && q("unsupported extensible PCM format") : (e !== 1 || s === 40 || s === 18 && n.getUint16(c + 16, !0) !== 0) && q("unsupported PCM format; use 16/24-bit PCM WAV, mono or stereo"), (t !== 1 && t !== 2 || o !== 16 && o !== 24 || !ze(r) || n.getUint16(c + 12, !0) !== l || n.getUint32(c + 8, !0) !== r * l) && q("unsupported channels, sample rate, bit depth or PCM alignment"), i = {
				channels: t,
				sourceRate: r,
				bits: o,
				align: l
			};
		}
		r(t, "data") && ((!i || !s || s % i.align) && q("missing format or invalid PCM data length"), a ??= {
			dataOffset: c,
			dataBytes: s
		}), t = u;
	}
	(!i || !a) && q("missing format or data");
	let { channels: s, sourceRate: c, bits: l, align: u } = i, d = a.dataBytes / u;
	if (d > U.seconds * c) throw new W("duration-limit", "Sample WAV: sample exceeds 30 seconds.");
	let f = Math.ceil(d * t / c), p = f * s * 4, m = e.byteLength - a.dataBytes > 65536 ? 4.25 : c < t ? 2.25 : c > t ? 2.125 : 2, h = Math.ceil(Math.max(p, d * s * 4) * 4.3) + Math.ceil(m * e.byteLength) + 45;
	return {
		...a,
		channels: s,
		sourceRate: c,
		bits: l,
		frames: d,
		outputFrames: f,
		pcmBytes: p,
		workingBytes: h
	};
}
function He(e, t) {
	let { dataOffset: n, dataBytes: r, channels: i, sourceRate: a, bits: o } = t, s = Ve(e, a);
	(s.dataOffset !== n || s.dataBytes !== r || s.channels !== i || s.bits !== o || s.sourceRate !== a) && q("WAV input changed after inspection");
	let c = new ArrayBuffer(44 + r + (r & 1)), l = new DataView(c), u = (e, t) => [...t].forEach((t, n) => l.setUint8(e + n, t.charCodeAt(0)));
	u(0, "RIFF"), u(8, "WAVE"), u(12, "fmt "), u(36, "data");
	let d = i * o / 8;
	return l.setUint32(4, c.byteLength - 8, !0), l.setUint32(16, 16, !0), l.setUint16(20, 1, !0), l.setUint16(22, i, !0), l.setUint32(24, a, !0), l.setUint32(28, a * d, !0), l.setUint16(32, d, !0), l.setUint16(34, o, !0), l.setUint32(40, r, !0), new Uint8Array(c, 44, r).set(new Uint8Array(e, n, r)), c;
}
//#endregion
//#region src/music/sampleDecodeCache.ts
function Ue(e) {
	let t = 0, n = [];
	function r() {
		t--, n.shift()?.();
	}
	return (i) => (i.throwIfAborted(), t < e ? (t++, Promise.resolve(r)) : new Promise((e, a) => {
		let o = () => {
			i.removeEventListener("abort", s), t++, e(r);
		}, s = () => {
			let e = n.indexOf(o);
			e >= 0 && n.splice(e, 1), a(i.reason);
		};
		n.push(o), i.addEventListener("abort", s, { once: !0 });
	}));
}
function We({ decode: e, workingBytes: t = U.workingBytes, inputBytes: n = U.inputBytes }) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = Ue(U.concurrentDecodes), o = Ue(1), s = 0, c = 0, l = !1, u = /* @__PURE__ */ new Set(), d = () => {
		for (let e of u) e();
	};
	function f(e) {
		return e.throwIfAborted(), new Promise((t, n) => {
			let r = () => {
				u.delete(i), e.removeEventListener("abort", a);
			}, i = () => {
				r(), t();
			}, a = () => {
				r(), n(e.reason);
			};
			u.add(i), e.addEventListener("abort", a, { once: !0 });
		});
	}
	async function p(r, i, l, u, p) {
		let m = l.controller.signal, h, g, _ = 0;
		async function v(e) {
			for (;;) {
				if (m.throwIfAborted(), s + e > t) {
					if (p?.()) continue;
					throw new W("decode-budget", `Sample decoding would use ${s + e} bytes; maximum is ${t}.`);
				}
				if (s + c - _ + e <= t) break;
				await f(m);
			}
			c += e - _, _ = e, d();
		}
		try {
			h = await a(m), g = await o(m), m.throwIfAborted();
			let u, d;
			for (;;) {
				if (m.throwIfAborted(), u = Math.min(n, Math.floor((t - s) / 2)), u < 44) {
					if (p?.()) continue;
					throw new W("decode-budget", "Sample decode budget has no room for another WAV.");
				}
				if (s + c + u * 2 > t) {
					await f(m);
					continue;
				}
				await v(u * 2);
				try {
					if (d = await r.load(m, u), (d instanceof Blob ? d.size : d.byteLength) > u && u < n && p?.()) {
						await v(0);
						continue;
					}
				} catch (e) {
					if (m.throwIfAborted(), e instanceof W) {
						if (e.code === "decode-budget" && u < n && p?.()) {
							await v(0);
							continue;
						}
						throw e;
					}
					throw new W("source-unavailable", "Unable to read Sample audio.");
				}
				break;
			}
			m.throwIfAborted();
			let _ = d instanceof Blob ? d.size : d.byteLength;
			if (Be(_), _ > u) throw new W(u === n ? "input-limit" : "decode-budget", `Sample input has ${_} bytes; available capacity is ${u}.`);
			await v(_ * 2);
			let y = d instanceof Blob ? await d.arrayBuffer() : d;
			m.throwIfAborted();
			let b = Ve(y, i);
			await v(b.workingBytes);
			let x = He(y, b);
			g(), g = void 0;
			let S;
			try {
				S = await e(x, i);
			} catch {
				throw m.throwIfAborted(), new W("decode-failed", "The browser could not decode the Sample WAV.");
			}
			if (m.throwIfAborted(), S.sampleRate !== i || S.numberOfChannels !== b.channels || !Number.isSafeInteger(S.length) || S.length < 1 || S.length > b.outputFrames || S.length < Math.max(1, Math.floor(b.frames * i / b.sourceRate) - 1)) throw new W("decode-shape", "Decoded Sample dimensions differ from the validated WAV.");
			return l.retainedBytes = S.length * S.numberOfChannels * 4, s += l.retainedBytes, {
				buffer: S,
				info: b
			};
		} finally {
			c -= _, d(), g?.();
			try {
				u?.release();
			} finally {
				h?.();
			}
		}
	}
	async function m(e, t, n, a) {
		if (n.throwIfAborted(), l) throw new W("source-unavailable", "Sample decode cache is closed.");
		let o = r.get(e.key) ?? /* @__PURE__ */ new Map(), c = o.get(t);
		if (!c) {
			let n = new AbortController(), s;
			try {
				s = e.retain?.();
			} catch {
				throw new W("source-unavailable", "The Sample source snapshot is no longer available.");
			}
			let l = Promise.resolve().then(() => p(e, t, d, s, a));
			i.add(l);
			let u = () => {
				i.delete(l);
			};
			l.then(u, u);
			let d = {
				controller: n,
				pending: l,
				owners: 0,
				retainedBytes: 0
			};
			c = d, o.set(t, c), r.set(e.key, o);
		}
		let u = c;
		function f() {
			u.owners++;
			let n = !1;
			return {
				retain() {
					if (n || l) throw new W("source-unavailable", "The Sample buffer lease is unavailable.");
					return f();
				},
				release() {
					n || (n = !0, !--u.owners && (o.get(t) === u && (o.delete(t), o.size || r.delete(e.key)), s -= u.retainedBytes, d(), u.controller.abort()));
				}
			};
		}
		let { retain: m, release: h } = f(), g = () => {};
		try {
			let e = new Promise((e, t) => {
				g = () => {
					h(), t(n.reason);
				}, n.addEventListener("abort", g, { once: !0 });
			}), t = await Promise.race([u.pending, e]);
			return n.throwIfAborted(), {
				...t,
				retain: m,
				release: h
			};
		} catch (e) {
			throw h(), n.throwIfAborted(), e;
		} finally {
			n.removeEventListener("abort", g);
		}
	}
	let h = /* @__PURE__ */ new WeakMap();
	async function g(e, n, r, i, a, o) {
		let u = h.get(e.buffer) ?? /* @__PURE__ */ new Map();
		h.set(e.buffer, u);
		let p;
		for (;;) {
			if (a.throwIfAborted(), l) throw new W("source-unavailable", "Sample decode cache is closed.");
			if (p = u.get(n), p) break;
			let m = s + r;
			if (m > t) {
				if (o?.()) continue;
				throw new W("decode-budget", `Sample loop buffers would use ${m} bytes; maximum is ${t}.`);
			}
			if (m + c > t) {
				await f(a);
				continue;
			}
			c += r;
			try {
				p = {
					buffer: i(),
					owners: 0,
					parent: e.retain(),
					bytes: r
				}, u.set(n, p), s += r;
			} finally {
				c -= r, d();
			}
			break;
		}
		let m = p;
		function g() {
			m.owners++;
			let t = !1;
			return {
				buffer: m.buffer,
				info: e.info,
				retain() {
					if (t || l) throw new W("source-unavailable", "The Sample loop buffer lease is unavailable.");
					return g();
				},
				release() {
					t || (t = !0, --m.owners === 0 && (u.delete(n), s -= m.bytes, m.parent.release(), d()));
				}
			};
		}
		return g();
	}
	return {
		acquire: m,
		derive: g,
		stats: () => ({
			retained: s,
			reserved: c
		}),
		drain: () => Promise.allSettled(i),
		dispose() {
			l = !0, d();
			for (let e of r.values()) for (let t of e.values()) t.controller.abort(new W("source-unavailable", "Sample decode cache was disposed."));
		}
	};
}
async function Ge(e, t, n = U.inputBytes, r) {
	let i = AbortSignal.timeout(3e4), a = AbortSignal.any([t, i]), o = await fetch(e, {
		signal: a,
		redirect: r
	}).catch((e) => {
		throw t.throwIfAborted(), i.aborted ? new W("source-unavailable", "Reading the Sample audio timed out.") : e;
	});
	if (!o.ok || !o.body) throw new W("source-unavailable", "Unable to read Sample audio.");
	let s = o.body.getReader(), c = [], l = 0;
	function u(e) {
		if (Be(e), e > n) throw new W("decode-budget", `Sample input exceeds its ${n}-byte reservation.`);
	}
	try {
		let e = o.headers.get("content-encoding"), t = o.type === "cors" || e && e.trim().toLowerCase() !== "identity" ? null : o.headers.get("content-length"), n = t === null ? void 0 : Number(t);
		n !== void 0 && u(n);
		let r = n === void 0 ? void 0 : new Uint8Array(n);
		for (;;) {
			let { value: e, done: t } = await s.read();
			if (t) break;
			let n = l;
			if (l += e.byteLength, u(l), r) {
				if (l > r.byteLength) throw new W("source-unavailable", "Sample input length changed while reading.");
				r.set(e, n);
			} else c.push(e);
		}
		if (r) {
			if (r.byteLength !== l) throw new W("source-unavailable", "Sample input ended before its declared length.");
			return r.buffer;
		}
		let i = new Uint8Array(l), a = 0;
		for (let e of c) i.set(e, a), a += e.byteLength;
		return i.buffer;
	} catch (e) {
		throw t.throwIfAborted(), i.aborted ? new W("source-unavailable", "Reading the Sample audio timed out.") : e;
	} finally {
		try {
			await s.cancel();
		} catch {}
		s.releaseLock();
	}
}
//#endregion
//#region src/music/sampleAudioSource.ts
var Ke = /* @__PURE__ */ new WeakMap();
function qe(e, t, n, r) {
	let i = e.revision?.(t);
	if (e.cacheScope || r) return JSON.stringify([
		e.cacheScope,
		t,
		i ? ["revision", i] : ["url", n]
	]);
	let a = Ke.get(e);
	a || Ke.set(e, a = /* @__PURE__ */ new Map());
	let o = a.get(t);
	return o || a.set(t, o = {}), o;
}
function Je(e, t, n) {
	let r = n?.audioAssetId ?? (v(e) ? void 0 : e.sample.audioAssetId);
	if (!r) throw new W("source-unavailable", `Instrument "${e.name}" requires a Sample Zone.`);
	let i = `Instrument "${e.name}"${n ? `, Zone ${JSON.stringify(n.id)}` : ""}`;
	if (t.sourcesReady === !1) throw new W("source-unavailable", `${i} audio asset "${r}": audio is still resolving; try again when it is ready.`);
	let a = t.assets.find((e) => e.id === r), o = t.deferredLinkedAudio?.get(r) ?? (a?.kind === "audio" ? a.sourceUrl : void 0), s = Re(r, t.assets, t.states);
	if (a?.kind !== "audio" || !o || s.status !== "ready") {
		let e = s.status === "unresolved-source" ? `${s.code}: ${s.message ?? "resolver failed"}` : s.status === "pending" ? "audio is still resolving; try again when it is ready" : s.status;
		throw new W("source-unavailable", `${i} audio asset "${r}": ${e === "ready" ? "no resolved URL" : e}.`);
	}
	return {
		key: qe(t, r, o, n),
		load: (e, n) => Ge(o, e, n, t.rejectRedirects ? "error" : void 0),
		...t.retain ? { retain: () => t.retain() } : {}
	};
}
function Ye(e, t, n) {
	if (!n) return {};
	try {
		return { source: Je(e, n, t) };
	} catch (e) {
		return { issue: {
			code: "source-unavailable",
			message: e.message
		} };
	}
}
//#endregion
//#region src/music/sampleWaveform.ts
var Xe = 320, Ze = /* @__PURE__ */ new WeakMap();
function Qe(e, t) {
	let n = Ze.get(e);
	if (n) return n;
	let r = Math.floor(t.frames * 1e6 / t.sourceRate), i = new Float32Array(Xe * 2), a = Array.from({ length: e.numberOfChannels }, (t, n) => e.getChannelData(n));
	for (let t = 0; t < Xe; t++) {
		let n = Math.floor(t * e.length / Xe), r = Math.min(e.length, Math.max(n + 1, Math.floor((t + 1) * e.length / Xe))), o = 0, s = 0;
		for (let e = n; e < r; e += Math.max(1, Math.floor((r - n) / 128))) for (let t of a) {
			let n = t[e];
			o = Math.min(o, n), s = Math.max(s, n);
		}
		i[2 * t] = o, i[2 * t + 1] = s;
	}
	let o = {
		durationUs: r,
		peaks: i
	};
	return Ze.set(e, o), o;
}
//#endregion
//#region src/music/prepareSampleZone.ts
function $e(e, t) {
	return `Instrument ${r(e.name)}, Zone ${r(t.id)}`;
}
function et(e, t, n) {
	if (!e.loop) return;
	let r = (e) => Math.round(e * t.sourceRate / 1e6), i = (e) => Math.round(e * n.sampleRate / t.sourceRate), a = r(e.loop.startUs), o = r(e.loop.endUs), s = r(e.trimStartUs), c = e.trimEndUs === "eof" ? t.frames : r(e.trimEndUs), l = i(a), u = i(o), d = o === t.frames && u === n.length + 1 && Math.floor(o * n.sampleRate / t.sourceRate) === n.length ? n.length : u;
	if (s > a || a >= o || o > c || c > t.frames || l >= d || d > n.length) throw new W("loop-range", `Sample loop frames ${l}–${d} must fit the trim and the decoded buffer (${n.length} frames).`);
	let f = i(r(e.loop.crossfadeUs ?? 0));
	if (f > Math.floor((d - l) / 4)) throw new W("loop-range", `Sample loop crossfade has ${f} decoded frames; maximum is ${Math.floor((d - l) / 4)}.`);
	return {
		first: l,
		last: d,
		fade: f
	};
}
async function tt(e, t, n, r, i, a, o) {
	let s = {
		...t,
		mode: e.sample.mode,
		adsr: {
			...e.sample.adsr,
			...t.adsr
		}
	};
	try {
		i.throwIfAborted();
		let e = et(t, n.info, n.buffer);
		if (!e) return {
			sample: {
				settings: s,
				info: n.info,
				buffer: n.buffer
			},
			lease: n
		};
		let { first: c, last: l, fade: u } = e, d = n.buffer.sampleRate, f = {
			startFrame: c + u,
			endFrame: l
		};
		if (!u) return {
			sample: {
				settings: s,
				info: n.info,
				buffer: n.buffer,
				loop: f
			},
			lease: n
		};
		let p = n.buffer.numberOfChannels, m = Qe(n.buffer, n.info), h = await r.derive(n, JSON.stringify([
			c,
			l,
			u
		]), p * l * 4, () => {
			let e = a(p, l, d);
			for (let t = 0; t < p; t++) {
				let r = n.buffer.getChannelData(t), i = e.getChannelData(t);
				i.set(r.subarray(0, l));
				for (let e = 0; e < u; e++) {
					let t = u > 1 ? e / (u - 1) : 1;
					i[l - u + e] = r[l - u + e] * (1 - t) + r[c + e] * t;
				}
			}
			return e;
		}, i, o);
		return n.release(), {
			sample: {
				settings: s,
				info: n.info,
				buffer: h.buffer,
				waveform: m,
				loop: f
			},
			lease: h
		};
	} catch (r) {
		throw n.release(), i.throwIfAborted(), new W(r instanceof W ? r.code : "decode-failed", `${$e(e, t)}: ${r instanceof Error ? r.message : String(r)}`);
	}
}
//#endregion
//#region src/music/samplePlaybackAssets.ts
var nt = (e, t) => JSON.stringify([
	e.sample.mode,
	e.sample.adsr,
	t
]);
function rt(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), s, c, l = 0, u, d = (e, t) => JSON.stringify([e, t]), f = /* @__PURE__ */ new Map(), p = [], m = null, h;
	function g(e, n) {
		t.delete(e), n.controller.abort(), n.lease?.release();
	}
	function _() {
		for (let [e, n] of t) g(e, n);
		for (let [e, t] of n) b(e, t);
		r.clear(), i.clear(), a.clear(), s = void 0, c = void 0, f.clear(), p = [], h?.dispose(), h = void 0, m = null;
	}
	function y(r, s, c) {
		m !== c && (_(), m = c), u = s;
		let l = /* @__PURE__ */ new Map();
		f.clear(), p = r.filter(o);
		let d = new Map(p.map((e) => [e.id, e]));
		for (let [e, t] of n) {
			let n = d.get(t.instrumentId), r = n && v(n) ? n.sample.zones.find((e) => e.id === t.zone.id) : void 0, o = n && r ? Ye(n, r, s) : void 0;
			(!n || !v(n) || !r || t.key !== (o?.source?.key ?? o?.issue?.message) || t.settings !== nt(n, r)) && (a.delete(e), i.delete(e), b(e, t));
		}
		if (s) {
			for (let e of p) if (!v(e)) try {
				l.set(e.id, {
					instrument: e,
					source: Je(e, s)
				});
			} catch (t) {
				f.set(e.id, {
					code: t instanceof W ? t.code : "source-unavailable",
					message: t instanceof Error ? t.message : "Sample source unavailable."
				});
			}
		}
		for (let [e, n] of t) l.get(e)?.source.key !== n.key && g(e, n);
		if (c?.state === "running") {
			h ??= We({ decode: (e) => c.decodeAudioData(e) });
			for (let [n, { instrument: r, source: i }] of l) {
				if (t.has(n)) continue;
				let a = {
					key: i.key,
					controller: new AbortController()
				};
				t.set(n, a), h.acquire(i, c.sampleRate, a.controller.signal).then((r) => {
					if (t.get(n) !== a) {
						r.release();
						return;
					}
					a.lease = r, e();
				}, (i) => {
					t.get(n) === a && (a.issue = {
						code: i instanceof W ? i.code : "decode-failed",
						message: `Instrument "${r.name}": ${i instanceof Error ? i.message : "Sample could not be decoded."}`
					}, e());
				});
			}
		}
	}
	function b(e, t) {
		n.delete(e), t.controller.abort(), t.lease?.release(), c === t && (c = void 0);
	}
	function x() {
		let e = /* @__PURE__ */ new Map();
		for (let [t, a] of n) {
			if (!a.lease) continue;
			let n = a.lease.buffer, o = e.get(n) ?? {
				entries: [],
				lastUsed: 0,
				protected: !1
			};
			o.entries.push([t, a]), o.lastUsed = Math.max(o.lastUsed, a.lastUsed), o.protected ||= a.pins > 0 || r.has(t) || i.has(t), e.set(n, o);
		}
		let t;
		for (let n of e.values()) !n.protected && (!t || n.lastUsed < t.lastUsed) && (t = n);
		if (!t) return !1;
		for (let e of t.entries) b(...e);
		return !0;
	}
	function S() {
		i.size && [...i].every((e) => {
			let t = n.get(e);
			return t?.lease || t?.issue;
		}) && i.clear();
	}
	function C(t, a, o, s = !1) {
		let d = m, f = u, p = h;
		if (d?.state !== "running" || !f || !p) return;
		let g = n.get(o);
		if (g) {
			if (g.issue?.code !== "decode-budget" || !s) return;
			b(o, g);
		}
		let { source: _, issue: v } = Ye(t, a, f), y = new AbortController(), C = {
			key: _?.key ?? v.message,
			controller: y,
			instrumentId: t.id,
			zone: a,
			settings: nt(t, a),
			pins: 0,
			lastUsed: ++l,
			issue: v
		};
		if (n.set(o, C), !_) return;
		let w = () => (r.has(o) || i.has(o)) && x();
		p.acquire(_, d.sampleRate, y.signal, w).then(async (e) => {
			if (n.get(o) !== C) {
				e.release();
				return;
			}
			let r = await tt(t, a, e, p, y.signal, (e, t, n) => d.createBuffer(e, t, n), w);
			if (n.get(o) !== C) {
				r.lease.release();
				return;
			}
			C.sample = r.sample;
			let i = r.lease;
			C.lease = {
				...i,
				retain() {
					let e = i.retain();
					C.pins++;
					let t = !0;
					return { release() {
						t && (t = !1, C.pins--, e.release());
					} };
				}
			};
		}).catch((e) => {
			if (n.get(o) !== C) return;
			let r = e instanceof Error ? e.message : "Sample Zone could not be decoded.";
			C.issue = {
				code: e instanceof W ? e.code : "decode-failed",
				message: r.startsWith("Instrument ") ? r : `${$e(t, a)}: ${r}`
			};
		}).finally(() => {
			n.get(o) === C && (c === C && (c = void 0), S(), E(), e());
		});
	}
	function w(e, t) {
		let i = r;
		r = new Set(Array.from(e, ([e, t]) => Array.from(t, (t) => d(e.id, t.id))).flat());
		for (let [t, r] of e) for (let e of r) {
			let r = d(t.id, e.id);
			C(t, e, r, !i.has(r));
			let a = n.get(r);
			a && !i.has(r) && (a.lastUsed = ++l);
		}
		s = t, E();
	}
	function T() {
		return [...r].some((e) => {
			let t = n.get(e);
			return t && !t.issue && !t.lease;
		});
	}
	function E() {
		if (!(c || i.size || !s || m?.state !== "running" || !u || T())) for (let [e, t] of s) for (let i of t) {
			let t = d(e.id, i.id);
			if (a.has(t) || (a.add(t), r.has(t) || n.has(t))) continue;
			C(e, i, t);
			let o = n.get(t);
			if (o && !o.issue) {
				c = o;
				return;
			}
		}
	}
	function ee(e) {
		if (m?.state !== "running" || !u || !h) return !1;
		i = new Set(e.sample.zones.map((t) => d(e.id, t.id)));
		for (let t of e.sample.zones) C(e, t, d(e.id, t.id), !0);
		return S(), !0;
	}
	return {
		sync: y,
		clear: _,
		prepareZones: w,
		prepareInstrument: ee,
		zone(e, t, r = !0) {
			let i = n.get(d(e, t));
			return r && i?.lease && (i.lastUsed = ++l), i;
		},
		get: (e) => t.get(e)?.lease,
		hasReady(e) {
			return !!(t.get(e)?.lease || [...n.values()].some((t) => t.instrumentId === e && t.lease));
		},
		key: (e) => t.get(e)?.key,
		isPending(e) {
			let n = (e) => !e.issue && !e.lease, r = t.get(e);
			return !!(r && n(r));
		},
		hasPendingNeededZones: T,
		readStates: () => p.flatMap((e) => {
			if (v(e)) return e.sample.zones.map((t) => {
				let r = n.get(d(e.id, t.id)), i = r?.issue;
				return {
					instrumentId: e.id,
					assetId: t.audioAssetId,
					zoneId: t.id,
					phase: i ? "error" : r?.lease ? "ready" : r ? "decoding" : "idle",
					...i && { error: i }
				};
			});
			let r = t.get(e.id), i = f.get(e.id) ?? r?.issue;
			return {
				instrumentId: e.id,
				assetId: e.sample.audioAssetId,
				phase: i ? "error" : r?.lease ? "ready" : r ? "decoding" : "idle",
				...i && { error: i }
			};
		}),
		readReasons: () => {
			let e = Object.create(null);
			for (let [n, r] of t) e[n] = r.issue?.message ?? (r.lease ? null : "Sample audio is still decoding.");
			for (let [t, n] of f) e[t] = n.message;
			for (let t of n.values()) {
				let { instrumentId: n } = t;
				t.lease ? e[n] = null : n in e || (e[n] = t.issue?.message ?? "Sample Zone audio is still decoding.");
			}
			return e;
		},
		reason: (e) => f.get(e)?.message ?? t.get(e)?.issue?.message ?? (t.get(e)?.lease ? void 0 : "Sample playback is not available yet.")
	};
}
//#endregion
//#region src/music/musicOutputTiming.ts
function it(e, t, n, r, i, a) {
	if (!(Number.isFinite(t) && t > 0 && Number.isFinite(n) && n > 0) || ![
		r,
		i,
		a
	].every(Number.isSafeInteger)) return null;
	let o = n * 60 / (t * 960), s = r + Math.round(e.offsetTicks * o), c = Math.max(s, i), l = Math.max(1, Math.round(e.durationTicks * o)), u = Math.min(c + l, a);
	return Number.isSafeInteger(c) && Number.isSafeInteger(u) && c < u ? {
		start: c,
		end: u,
		delayedSamples: c - s
	} : null;
}
//#endregion
//#region src/music/instrumentAutomationControls.ts
var at = {
	names: [],
	varying: [],
	nonlinear: [],
	conditional: []
}, ot = /* @__PURE__ */ new WeakMap(), st = /* @__PURE__ */ new WeakMap(), ct = (e) => [...new Set(e.flat())];
function lt(e) {
	let t = ot.get(e);
	if (t) return t;
	let n;
	switch (e.kind) {
		case "number":
		case "note":
		case "vel": return at;
		case "param":
			n = {
				...at,
				names: [e.name],
				varying: [e.name]
			};
			break;
		case "midiToHz": {
			let t = lt(e.input);
			n = {
				...t,
				nonlinear: t.varying
			};
			break;
		}
		case "compare":
		case "select": {
			let t = ct((e.kind === "compare" ? [e.left, e.right] : [
				e.condition,
				e.whenTrue,
				e.whenFalse
			]).map((e) => lt(e).names));
			n = {
				...at,
				names: t,
				conditional: t
			};
			break;
		}
		default: {
			let t = lt(e.left), r = lt(e.right), i = ct([t.names, r.names]), a = ct([t.varying, r.varying]);
			n = {
				names: i,
				varying: a,
				nonlinear: e.kind === "mul" && t.varying.length && r.varying.length || e.kind === "div" && r.varying.length ? a : ct([t.nonlinear, r.nonlinear]),
				conditional: ct([t.conditional, r.conditional])
			};
		}
	}
	return ot.set(e, n), n;
}
function ut(e) {
	return lt(e).names;
}
function J(e) {
	let t = st.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
	function o(e, t) {
		let { names: o, nonlinear: s, conditional: c } = lt(e);
		for (let e of o) n.add(e);
		if (t) for (let e of o) r.set(e, t);
		for (let e of s) a.add(e);
		for (let e of c) i.add(e);
	}
	function s(e, t) {
		o(e.kind === "value" ? e.value : e.scale, t);
	}
	for (let t of e.nodes) switch (t.kind) {
		case "osc":
			t.frequency.kind === "sweep" ? (o(t.frequency.from, "Pitch sweep endpoints cannot be animated."), o(t.frequency.to, "Pitch sweep endpoints cannot be animated.")) : o(t.frequency, "Oscillator pitch cannot be animated.");
			break;
		case "gain":
			s(t.level);
			break;
		case "softClip":
			o(t.drive, "Instrument softClip drive cannot be keyframed.");
			break;
		case "lp":
		case "hp":
		case "bp": s(t.cutoff, t.cutoff.kind === "envelope" ? "A filter cutoff with ADSR cannot be animated." : void 0), o(t.q, "Filter Q cannot be animated.");
	}
	let c = Object.fromEntries(e.params.map(({ name: t }) => {
		let o = re(e) ? "Raw patches cannot read declared parameters." : r.get(t) ?? (i.has(t) ? "Parameters used in select() or a comparison cannot be keyframed." : a.has(t) ? "An automated control requires a linear expression of its parameters." : n.has(t) ? void 0 : "This parameter does not control the patch.");
		return [t, o ? {
			supported: !1,
			reason: o
		} : { supported: !0 }];
	}));
	return st.set(e, c), c;
}
//#endregion
//#region src/music/instrumentAdaptiveRamp.ts
function Y(e, t) {
	return .8 * (t ? Math.min(1, .002 * Math.max(20, e)) : 2e-4);
}
function dt(e, t) {
	return e >= 0 && e <= t;
}
function ft(e, t) {
	let n = [0], r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = e[i], s = e[a], c = 1, l = 0;
		for (let n = i + 1; n < a; n++) {
			let r = e[n], u = pt(o, s, n - i, a - i);
			if (dt(r, t.max) && !dt(u, t.max)) {
				l = n;
				break;
			}
			let d = Math.abs(u - r) / Y(r, t.frequency);
			d > c && (l = n, c = d);
		}
		l ? r.push([l, a], [i, l]) : n.push(a);
	}
	return n;
}
function pt(e, t, n, r) {
	if (e === t || n === 0) return e;
	if (n === r) return t;
	let i = n / r;
	return e * (1 - i) + t * i;
}
//#endregion
//#region src/music/instrumentRampCertificate.ts
function mt(e, t, n) {
	if (e === "sineInOut") return Math.PI ** 2 / 2;
	if (e === "sineIn" || e === "sineOut") return (Math.PI / 2) ** 2;
	if (e === "smoothStep") return 6;
	if (e === "smootherStep") return 15;
	if (e === "backInOut") return 80;
	if (e === "backIn" || e === "backOut") return 20;
	if (e === "elasticInOut" && t > 0 && n < 1 && (n <= .5 || t >= .5)) {
		let e = 20 * Math.LN2, r = 40 * Math.PI / 4.5;
		return (e * e + r * r) * 2 ** (n <= .5 ? 20 * n - 11 : 9 - 20 * t);
	}
	if (e === "bounceOut" && [
		1 / 2.75,
		2 / 2.75,
		2.5 / 2.75
	].every((e) => n <= e || t >= e)) return 15.125;
}
function ht(e, t, n) {
	let r = 1 - e;
	return 3 * r * r * e * t + 3 * r * e * e * n + e * e * e;
}
function gt(e, t, n) {
	let r = 1 - e;
	return 3 * (r * r * t + 2 * r * e * (n - t) + e * e * (1 - n));
}
function _t(e, t, n, r) {
	if (e === 0 || e === 1) return e;
	let i = e + (r ? 1e-14 : -1e-14), a = 0, o = 1;
	for (let e = 0; e < 44; e++) {
		let e = (a + o) * .5;
		ht(e, t, n) < i ? a = e : o = e;
	}
	return r ? o : a;
}
function vt(e, t, n, r) {
	let i = (t - e) / 3, a = ht(e, n, r), o = ht(t, n, r);
	return [
		a,
		a + i * gt(e, n, r),
		o - i * gt(t, n, r),
		o
	];
}
function yt(t, n, r, i, a, o, s) {
	let c = n.frame - t.frame, l = (r - t.frame) / c, u = (i - t.frame) / c;
	if (u - l < 1e-8) return !1;
	let d = n.value - t.value, f = e(t.easing, l, t.bezier), p = e(t.easing, u, t.bezier), m, h, g;
	if (t.easing === "bezier") {
		let [e, n, r, i] = t.bezier ?? [
			.25,
			.1,
			.25,
			1
		], a = _t(l, e, r, !1), o = _t(u, e, r, !0), s = vt(a, o, e, r), c = vt(a, o, n, i), d = (p - f) / (u - l);
		g = Math.max(...c.map((e, t) => Math.abs(e - (f + (s[t] - l) * d)))) + 1e-13 * (1 + Math.abs(d)), m = Math.min(...c), h = Math.max(...c);
	} else {
		let e = mt(t.easing, l, u);
		if (e === void 0) return !1;
		g = e * (u - l) ** 2 / 8, m = Math.min(f, p) - g, h = Math.max(f, p) + g;
	}
	let _ = t.value + d * m, v = t.value + d * h, y = Math.min(_, v), b = Math.max(_, v), x = (1 + Math.abs(t.value) + Math.abs(n.value)) * 1e-10;
	return y - x >= Math.max(0, a.min ?? -Infinity) && b + x <= Math.min(o, a.max ?? Infinity) && g * Math.abs(d) + x <= Y(y, s);
}
//#endregion
//#region src/music/instrumentAutomationSchedule.ts
var bt = 4194304, xt = 16384, St = /* @__PURE__ */ new Map(), Ct = /* @__PURE__ */ new Map(), wt = /* @__PURE__ */ new WeakMap(), Tt = 0, Et = 0, Dt = 0;
function Ot(e) {
	let t = wt.get(e);
	return t === void 0 && wt.set(e, t = ++Dt), t;
}
function kt(e) {
	return e.offsets.byteLength + e.levels.byteLength + (e.outside?.byteLength ?? 0) + 128;
}
function At(e, t, n, r, i, a) {
	let o = e && St.get(e);
	if (o) return St.delete(e), St.set(e, o), o;
	let s;
	if (a?.()) s = {
		offsets: Uint16Array.of(0, n - t),
		levels: Float64Array.of(r(t), r(n))
	};
	else {
		let e = Float64Array.from({ length: n - t + 1 }, (e, n) => r(t + n)), a = ft(e, i);
		s = {
			offsets: Uint16Array.from(a),
			levels: Float64Array.from(a, (t) => e[t]),
			...e.some((e) => e < 0 || e > i.max) ? { outside: e } : {}
		};
	}
	if (!e) return s;
	let c = kt(s);
	for (; Tt + c > bt && St.size;) {
		let [e, t] = St.entries().next().value;
		Tt -= kt(t), St.delete(e);
	}
	return St.set(e, s), Tt += c, s;
}
var jt = 1024, Mt = 4096;
function Nt(e) {
	return /* @__PURE__ */ Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`);
}
function Pt(e, t, n) {
	return n ? Math.min(Mt, jt + 256 * Math.max(0, Math.ceil(e / t) - 1)) : jt;
}
function Ft(e) {
	return e.easing !== "linear" && e.easing !== "step";
}
function It(e) {
	return !!(e && Object.values(e).some((e) => e.some((t, n) => n + 1 < e.length && Ft(t))));
}
function Lt(e, t, n) {
	return !!(e && Object.values(e).some((e) => e.some((r, i) => Ft(r) && r.frame < n - 1 && e[i + 1]?.frame > t)));
}
function Rt(e, t) {
	if (!e.automation?.tracks) return;
	let n = e.automation.offsetFrames ?? 0;
	return Object.fromEntries(Object.entries(e.automation.tracks).map(([r, i]) => {
		let a = [];
		for (let r of i) {
			let i = e.inFrame + (r.frame - n);
			if (!Number.isSafeInteger(i)) throw Error("Invalid Instrument automation composition frame.");
			let o = t(i), s = a[a.length - 1];
			if (!Number.isSafeInteger(o) || s && o < s.frame) throw Error("Invalid Instrument automation sample position.");
			s?.frame === o && a.pop(), a.push({
				...r,
				frame: o
			});
		}
		return [r, a];
	}));
}
function zt(e, t, n) {
	if (!t) return;
	let r = J(e), i = Object.entries(t).filter(([e]) => {
		let t = r[e];
		if (!t) return !1;
		if (t.supported) return !0;
		let i = `Instrument parameter "${e}" cannot be animated. ${t.reason}`;
		if (!n) throw Error(i);
		return n(i), !1;
	});
	return i.length === Object.keys(t).length ? t : i.length ? Object.fromEntries(i) : void 0;
}
function Bt(e, t, n, r) {
	for (let i of [n.min, n.max]) {
		if (i === void 0 || i <= Math.min(e.value, t.value) || i >= Math.max(e.value, t.value)) continue;
		let n = Math.max(Math.abs(e.value), Math.abs(t.value)), a = (i / n - e.value / n) / (t.value / n - e.value / n), o = e.frame + a * (t.frame - e.frame);
		r(Math.floor(o)), r(Math.ceil(o));
	}
}
function X(e, n, r, i, a, o, s, c) {
	let l = ut(e).filter((e) => n[e]);
	if (!l.length) return;
	if (l.some((e) => n[e].some((e, t, n) => Ft(e) && e.frame < a - 1 && n[t + 1]?.frame > i))) {
		let t = c.cacheKey === void 0 ? void 0 : `${Ot(n)}:${Ot(e)}:${c.cacheKey}`;
		if (c.unitScale === void 0 || l.length !== 1) return Vt(l, n, r, i, a, o, s, c, t);
		let u = l[0], d = `${Ot(n[u])}:${Ot(r.get(u))}:${c.sampleRate}:${c.max}:${c.frequency}:${c.unitScale}:${i}:${a}`, f = Ct.get(d);
		if (f) {
			if (f.length > s) throw Nt(s);
			return Ct.delete(d), Ct.set(d, f), f;
		}
		let p = Vt(l, n, r, i, a, o, s, c, t);
		for (; Et + p.length > xt && Ct.size;) {
			let [e, t] = Ct.entries().next().value;
			Et -= t.length, Ct.delete(e);
		}
		return p.length <= xt && (Ct.set(d, p), Et += p.length), p;
	}
	let u = /* @__PURE__ */ new Map();
	function d(e, t = "ramp") {
		if (!(e < i || e >= a) && ((t === "set" || !u.has(e)) && u.set(e, t), u.size > s)) throw Error("Instrument automation exceeds the event limit for one voice.");
	}
	d(i, "set"), d(a - 1);
	for (let e of l) {
		let o = n[e];
		for (let n = Math.max(0, t(o, i) - 1); n < o.length; n++) {
			let t = o[n], i = o[n + 1];
			if (t.frame >= a || (d(t.frame), !i)) break;
			t.easing === "step" ? (d(i.frame - 1), d(i.frame, "set")) : Bt(t, i, r.get(e), d);
		}
	}
	return [...u].sort(([e], [t]) => e - t).map(([e, t]) => ({
		sample: e,
		kind: t,
		level: c.validate(o(e))
	}));
}
function Vt(e, n, r, i, a, o, s, c, l) {
	let d = /* @__PURE__ */ new Map();
	function f(e, t = "ramp") {
		(!d.has(e) || t === "set") && d.set(e, t);
	}
	for (let o of e) {
		let e = n[o], s = Math.max(0, t(e, i) - 1);
		for (let t = s; t < e.length; t++) {
			let n = e[t], i = e[t + 1];
			if (f(n.frame, e[t - 1]?.easing === "step" ? "set" : "ramp"), n.frame >= a || !i) break;
			n.easing === "step" ? f(i.frame - 1) : n.easing === "linear" && Bt(n, i, r.get(o), f);
		}
	}
	let p = [...d.keys()].sort((e, t) => e - t), m = /* @__PURE__ */ new Map(), h = c.unitScale === void 0 || e.length !== 1 ? void 0 : {
		track: n[e[0]],
		declaration: r.get(e[0]),
		scale: c.unitScale
	}, g = Math.max(1, Math.min(1024, Math.round(c.sampleRate * 512 / 48e3))), _ = 0;
	function v(e, t, n = "ramp") {
		if (!(e < i || e >= a) && ((!m.get(e) || n === "set") && m.set(e, {
			sample: e,
			level: c.validate(t),
			kind: e === i ? "set" : n
		}), m.size > s)) throw Nt(s);
	}
	i < p[0] && v(i, o(i)), a - 1 > p[p.length - 1] && v(a - 1, o(a - 1));
	for (let r = 0; r < p.length; r++) {
		let s = p[r], f = p[r + 1];
		if (s >= a) break;
		if (v(s, o(s), d.get(s)), f === void 0 || f <= i) continue;
		let m = Math.max(i, s), y = Math.min(a - 1, f);
		if (d.get(f) === "set") {
			v(m, o(m));
			continue;
		}
		if (!e.some((e) => {
			let r = n[e], i = t(r, s);
			return i > 0 && i < r.length && Ft(r[i - 1]);
		})) {
			v(m, o(m)), v(y, o(y));
			continue;
		}
		let b = s + Math.floor((m - s) / g) * g, x = h ? t(h.track, s) : 0;
		for (let e = b; e < f && e <= y; e += g) {
			let t = Math.min(f, e + g);
			if ((_ += t - e + 1) > c.sampleRate * 64) throw Error("Instrument automation exceeds the per-voice sample planning budget.");
			let n;
			if (h && x > 0 && x < h.track.length) {
				let r = h.track[x - 1], i = h.track[x];
				n = At(`unit:${Ot(h.track)}:${Ot(h.declaration)}:${c.sampleRate}:${c.max}:${c.frequency}:${e}:${t}`, e, t, (e) => H(h.declaration, u(h.track, e)), c, () => yt(r, i, e, t, h.declaration, c.max, c.frequency)), n.outside && (n = void 0);
			}
			let { offsets: r, levels: s, outside: d } = n ?? At(l === void 0 ? void 0 : `${l}:${e}:${t}`, e, t, o, c), p = n ? h.scale : 1;
			if (d) for (let n = Math.max(i, e); n <= Math.min(a - 1, t); n++) c.validate(d[n - e]);
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = Math.max(m - e, n), o = Math.min(y - e, i);
				a > o || (v(e + a, pt(s[t - 1] * p, s[t] * p, a - n, i - n)), v(e + o, pt(s[t - 1] * p, s[t] * p, o - n, i - n)));
			}
		}
	}
	return v(i, m.get(i)?.level ?? o(i), "set"), v(a - 1, m.get(a - 1)?.level ?? o(a - 1)), [...m.values()].sort((e, t) => e.sample - t.sample);
}
function Ht(e, t, n, r) {
	return t ? H(e, u(t, n)) : r;
}
//#endregion
//#region src/music/voicePlan.ts
var Z = /* @__PURE__ */ new WeakMap();
function Ut(e) {
	let t = Z.get(e);
	if (t !== void 0) return t;
	let n = 0;
	return e.kind === "note" ? n = 1 : e.kind === "vel" ? n = 2 : e.kind === "midiToHz" ? n = Ut(e.input) : e.kind === "select" ? n = Ut(e.condition) | Ut(e.whenTrue) | Ut(e.whenFalse) : "left" in e && (n = Ut(e.left) | Ut(e.right)), Z.set(e, n), n;
}
function Wt(e, t, n, r) {
	if (!Number.isFinite(e) || e < t || e > n) throw Error(`Instrument ${r} must be between ${t} and ${n}.`);
	return e;
}
function Gt(e) {
	if (!Number.isSafeInteger(e) || e <= 0 || e > (2 ** 53 - 1) / 60) throw Error("Invalid Instrument sample rate.");
}
function Kt(e, t) {
	return L(e), Gt(t), {
		attackSamples: Math.round(e.attack * t),
		decaySamples: Math.round(e.decay * t),
		sustain: e.sustain,
		releaseSamples: Math.round(e.release * t)
	};
}
function qt(e, t) {
	if (e.oneShot !== void 0) return {
		releaseSamples: 0,
		oneShotSamples: Math.max(1, Math.round(e.oneShot * t))
	};
	if (e.releaseFade !== void 0) {
		let n = Math.max(1, Math.round(e.releaseFade * t));
		return {
			releaseSamples: n,
			releaseFadeSamples: n
		};
	}
	let n = 0;
	for (let t of e.nodes) {
		let e = t.kind === "gain" ? t.level : t.kind === "lp" || t.kind === "hp" || t.kind === "bp" ? t.cutoff : void 0;
		e?.kind === "envelope" && (n = Math.max(n, e.adsr.release));
	}
	return { releaseSamples: Math.round(n * t) };
}
function Jt(e, t, n, r) {
	if (r.oneShotSamples !== void 0) {
		let t = e + Math.min(r.oneShotSamples, n - e);
		return {
			offSample: t,
			endSample: t,
			boundaryFade: !0
		};
	}
	let i = Math.min(n, t), a = i + Math.min(n - i, r.releaseSamples);
	return {
		offSample: i,
		endSample: a,
		boundaryFade: a === n
	};
}
function Yt(e, { note: t, velocity: n, sampleRate: r, parameterValues: i, automation: a }) {
	if (!Number.isInteger(t) || !Number.isInteger(n)) throw Error("Instrument note and velocity must be MIDI integers.");
	Wt(t, 0, 127, "note"), Wt(n, 0, 127, "velocity"), Gt(r);
	let o = r / 2, s = n / 127, c = new Map(e.params.map((e) => [e.name, H(e, i?.[e.name])])), l = new Map(a ? e.params.map((e) => [e.name, e]) : []), u = a && Lt(a.tracks, a.start, a.end), d = a ? Pt(a.end - a.start, r, !!u) : 0, f = 0;
	function p(e, n) {
		let r;
		switch (e.kind) {
			case "number":
				r = e.value;
				break;
			case "note":
				r = t;
				break;
			case "vel":
				r = s;
				break;
			case "param": {
				let t = c.get(e.name) ?? NaN;
				r = n === void 0 || !a ? t : Ht(l.get(e.name), a.tracks[e.name], n, t);
				break;
			}
			case "midiToHz":
				r = 440 * 2 ** ((p(e.input, n) - 69) / 12);
				break;
			case "compare":
				r = Number(pe(e.operator, p(e.left, n), p(e.right, n)));
				break;
			case "select":
				r = p(p(e.condition, n) === 0 ? e.whenFalse : e.whenTrue, n);
				break;
			case "add":
				r = p(e.left, n) + p(e.right, n);
				break;
			case "sub":
				r = p(e.left, n) - p(e.right, n);
				break;
			case "mul":
				r = p(e.left, n) * p(e.right, n);
				break;
			case "div": r = p(e.left, n) / p(e.right, n);
		}
		if (!Number.isFinite(r)) throw Error(`Instrument ${e.kind} expression produced a non-finite value.`);
		return r;
	}
	function m(e, i, o) {
		let m = e.kind === "value" ? e.value : e.scale, h = m.kind === "param" ? 1 : o === "gain" && m.kind === "mul" && (m.left.kind === "param" && m.right.kind === "vel" || m.right.kind === "param" && m.left.kind === "vel") ? s : void 0, g = u ? Ut(m) : 0, _ = u && a ? JSON.stringify([
			r,
			i,
			g & 1 ? t : 0,
			g & 2 ? n : 0,
			ut(m).filter((e) => !a.tracks[e]).map((e) => c.get(e))
		]) : void 0, v = a && X(m, a.tracks, l, a.start, a.end, (e) => p(m, e), d - f, {
			sampleRate: r,
			max: i,
			cacheKey: _,
			unitScale: h,
			frequency: o === "filter cutoff",
			validate: (e) => Wt(e, 0, i, o)
		});
		return f += v?.length ?? 0, {
			value: v?.[0].level ?? Wt(p(m), 0, i, o),
			...e.kind === "envelope" ? { envelope: Kt(e.adsr, r) } : {},
			...v ? { automation: v } : {}
		};
	}
	return {
		sampleRate: r,
		nodes: e.nodes.map((e) => {
			switch (e.kind) {
				case "osc": {
					let { id: t, wave: n, frequency: i } = e;
					if (i.kind !== "sweep") return {
						id: t,
						kind: "osc",
						wave: n,
						frequency: Wt(p(i), 0, o, "oscillator frequency")
					};
					let a = Math.min(o, k.portableNyquist), s = Wt(p(i.from), 0, a, "pitch sweep frequency"), c = Wt(p(i.to), 0, a, "pitch sweep frequency");
					if (i.curve === "exponential" && (s < ne || c < ne)) throw Error("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.");
					return {
						id: t,
						kind: "osc",
						wave: n,
						frequency: s,
						sweep: {
							target: c,
							samples: Math.max(1, Math.round(i.seconds * r)),
							curve: i.curve
						}
					};
				}
				case "lp":
				case "hp":
				case "bp": return {
					...e,
					cutoff: m(e.cutoff, o, "filter cutoff"),
					q: Wt(p(e.q), 0, k.filterQ, "filter Q")
				};
				case "gain": return {
					...e,
					level: m(e.level, k.gain, "gain")
				};
				case "softClip": return {
					...e,
					drive: Wt(p(e.drive), 0, k.softClipDrive, "softClip drive")
				};
				case "mix":
				case "noise": return e;
				case "raw": {
					if (e.oneShot === void 0) return e;
					let { id: t, kind: n, program: i } = e;
					return {
						id: t,
						kind: n,
						program: i,
						oneShotSamples: Math.max(1, Math.round(e.oneShot * r))
					};
				}
			}
		}),
		output: e.output,
		connections: e.connections,
		...f ? { automationEvents: f } : {},
		...u ? { nonlinearAutomation: !0 } : {}
	};
}
function Xt(e, t, n) {
	let { attackSamples: r, decaySamples: i, sustain: a, releaseSamples: o } = e;
	if (![
		r,
		i,
		o,
		t,
		n,
		n + o
	].every((e) => Number.isSafeInteger(e) && e >= 0) || t >= n) throw Error("Invalid Instrument envelope sample range.");
	Wt(a, 0, 1, "sustain");
	let s = r > 0 ? 0 : i > 0 ? 1 : a, c = [{
		sample: t,
		level: s,
		kind: "set"
	}], l = n - t;
	if (r > 0 && (s = Math.min(1, l / r), c.push({
		sample: t + Math.min(l, r),
		level: s,
		kind: "ramp"
	})), l >= r && i === 0 && s !== a) s = a, c.push({
		sample: t + r,
		level: s,
		kind: "set"
	});
	else if (l > r && i > 0) {
		let e = Math.min(i, l - r);
		s = 1 + (a - 1) * e / i, c.push({
			sample: t + r + e,
			level: s,
			kind: "ramp"
		});
	}
	return c[c.length - 1].sample < n && c.push({
		sample: n,
		level: s,
		kind: "set"
	}), c.push({
		sample: n + o,
		level: 0,
		kind: o > 0 ? "ramp" : "set"
	}), c;
}
//#endregion
//#region src/music/instrumentNoise.ts
var Zt = /* @__PURE__ */ new WeakMap(), Qt = (e) => 2 ** Math.min(19, Math.ceil(Math.log2(e * 3)));
function $t(e, t) {
	let n = Zt.get(e);
	n || (n = {}, Zt.set(e, n));
	let r = n[t];
	if (!r) {
		r = e.createBuffer(1, Qt(e.sampleRate), e.sampleRate);
		let i = r.getChannelData(0), a = t === "white" ? 569420461 : 1935289751, o = () => (a ^= a << 13, a ^= a >>> 17, a ^= a << 5, (a >>> 0) / 2147483648 - 1);
		if (t === "white") for (let e = 0; e < i.length; e++) i[e] = o() * .7;
		else {
			let t = Array.from({ length: Math.max(1, Math.ceil(Math.log2(e.sampleRate / 20))) }, o), n = t.slice(), r = t.reduce((e, t) => e + t, 0), a = .7 / (t.length + 1);
			for (let e = 0; e < i.length; e++) {
				if (e > 0) {
					let n = 31 - Math.clz32(e & -e);
					if (n < t.length) {
						let e = o();
						r += e - t[n], t[n] = e;
					}
				}
				i[e] = (r + o()) * a;
			}
			for (let e = 0; e < t.length; e++) {
				let r = (t[e] - n[e]) * a, o = 2 ** e;
				for (let e = 0; e < o; e++) i[e] += r;
			}
		}
		n[t] = r;
	}
	return r;
}
function en(e, t) {
	let n = Zt.get(e);
	if (!(n?.white && n.pink)) for (let r of t.nodes) r.kind === "noise" && !n?.[r.color] && $t(e, r.color);
}
function tn(e, t, n) {
	let r = $t(e, t), i = e.createBufferSource();
	return i.buffer = r, i.loop = !0, {
		node: i,
		offset: (Math.imul(n, 2654435761) & r.length - 1) / e.sampleRate
	};
}
//#endregion
//#region src/music/musicTransportClock.ts
var nn = Object.freeze({
	generation: 0,
	anchor: null
});
function rn(e, t, n) {
	return e === "play" && t && n ? .02 : 0;
}
function an(e, t) {
	let n = e / t;
	return n * t > e ? n * (1 - 2 ** -52) : n;
}
function on(e) {
	if (!Number.isSafeInteger(e)) throw Error("Music time exceeds the safe sample range.");
	return e === 0 ? 0 : e;
}
function sn(e) {
	if (!Number.isFinite(e) || e < 0) throw Error("Invalid audio clock time.");
}
function cn(e, t, n) {
	let { frame: r, fps: i, speed: a, playing: o, leadSeconds: s = 0 } = t, c = o && a > 0 && n !== "dispose" ? t.audio : null, l = e.anchor;
	if (n === "tick" && (c === null ? l === null : l?.sampleRate === c.sampleRate && l.fps === i && l.speed === a)) return e;
	let u = e.generation + 1;
	if (!Number.isSafeInteger(u)) throw Error("Music transport generations are exhausted.");
	if (!c) return {
		generation: u,
		anchor: null
	};
	if (!Number.isFinite(r) || r < 0 || !Number.isFinite(i) || i <= 0 || !Number.isFinite(a)) throw Error("Invalid music transport position.");
	if (!Number.isSafeInteger(c.sampleRate) || c.sampleRate <= 0) throw Error("Invalid audio sample rate.");
	return sn(c.currentTime), sn(s), {
		generation: u,
		anchor: {
			frame: r,
			sample: on(Math.round(c.currentTime * c.sampleRate) + Math.ceil(s * c.sampleRate)),
			sampleRate: c.sampleRate,
			fps: i,
			speed: a
		}
	};
}
function ln(e, t) {
	let n = Math.round((t - e.frame / e.fps) * e.sampleRate / e.speed);
	return on(e.sample + n);
}
function un(e, t) {
	let n = e.anchor;
	if (!n) return null;
	sn(t);
	let r = Math.max(0, on(Math.round(t * n.sampleRate)) - n.sample);
	return n.frame + r / n.sampleRate * n.fps * n.speed;
}
//#endregion
//#region src/music/orderedAudioMix.ts
function dn(e, t) {
	let n = [], r = 0;
	return { add(i = r++) {
		let a = n.length && n[n.length - 1].order > i ? n.findIndex((e) => e.order > i) : n.length, o = n[a - 1]?.node, s = n[a]?.node ?? t, c = e.createGain(), l = {
			node: c,
			order: i
		};
		return o && (o.disconnect(s), o.connect(c)), c.connect(s), n.splice(a, 0, l), {
			node: c,
			dispose() {
				let e = n.indexOf(l);
				if (e < 0) return;
				let r = n[e - 1]?.node, i = n[e + 1]?.node ?? t;
				r && (r.disconnect(c), r.connect(i)), c.disconnect(i), n.splice(e, 1);
			}
		};
	} };
}
//#endregion
//#region src/music/buildVoiceGraph.ts
function fn(e) {
	switch (e) {
		case "raw-non-finite": return "Raw processing produced a non-finite sample.";
		case "raw-processor-error": return "Raw audio processor failed.";
		case "soft-clip-non-finite": return "Instrument softClip received a non-finite sample.";
		case "soft-clip-processor-error": return "Instrument softClip audio processor failed.";
	}
}
function pn(e, t) {
	let { identity: n, startSample: r, offSample: i, hardEndSample: a, note: o, velocity: s } = t;
	if (![
		r,
		i,
		a
	].every((e) => Number.isSafeInteger(e) && e >= 0) || r >= i || i > a) throw Error("Invalid Instrument note interval.");
	let c = qt(e, t.sampleRate), l = Jt(r, i, a, c), u = zt(e, t.automationTracks, t.onUnsupportedAutomation), d = Yt(e, {
		...t,
		automation: u && {
			tracks: u,
			start: r,
			end: l.endSample
		}
	}), f = e.nodes.some(ie) ? ae(e.nodes) : void 0, p = re(e), m = p ? f.work : null;
	return {
		identity: n,
		startSample: r,
		...l,
		rawWork: m,
		note: o,
		velocity: s,
		...c,
		plan: d,
		...f && !p ? { worklets: f } : {}
	};
}
function mn(e, t, n, r, i, a) {
	let { plan: o, note: s, velocity: c, startSample: l, offSample: u, endSample: d, boundaryFade: f } = t;
	if (o.sampleRate !== e.sampleRate || n.context !== e) throw Error("Instrument voice context mismatch.");
	let p = (e) => an(e, o.sampleRate), m = e.createGain();
	m.gain.value = 0;
	let h = [m], g = [], _ = [], v = [], y = [], x = (t.automationSampleOffset ?? 0) - (i?.originSample ?? 0), S = !1, C = d, w = t.releaseFadeSamples !== void 0 && u < d ? u : f ? Math.max(l, d - ye(o.sampleRate)) : d, T = 1, E = i !== void 0 || t.worklets !== void 0, ee = E ? R(t) : 0;
	function D(e, t) {
		return e.packedAutomation?.samples[t] ?? e.automation[t].sample;
	}
	function O(e, t, n) {
		let r = p(D(t, n) + x), i = t.packedAutomation?.ramp[n] ?? t.automation[n].kind === "ramp", a = t.packedAutomation?.levels[n] ?? t.automation[n].level;
		i ? e.linearRampToValueAtTime(a, r) : e.setValueAtTime(a, r);
	}
	function k(e) {
		if (S) return;
		let t = Math.min(e, C) - x;
		for (let e of y) for (; e.next < e.count && (e.next === 0 || D(e.control, e.next - 1) <= t);) O(e.parameter, e.control, e.next++);
	}
	function A(e, t) {
		let n = t.packedAutomation?.samples.length ?? t.automation?.length ?? 0;
		if (n) {
			if (e.value = t.value, o.nonlinearAutomation && a !== void 0 && !i) y.push({
				parameter: e,
				control: t,
				count: n,
				next: 0
			});
			else for (let r = 0; r < n; r++) O(e, t, r);
			return;
		}
		if (!t.envelope) {
			e.value = t.value;
			return;
		}
		e.value = 0;
		for (let n of Xt(t.envelope, l, u)) {
			let r = n.level * t.value;
			n.kind === "ramp" ? e.linearRampToValueAtTime(r, p(n.sample)) : e.setValueAtTime(r, p(n.sample));
		}
	}
	function ne() {
		if (!S) {
			S = !0;
			for (let e of _) e.stop();
			for (let { node: t, finish: n } of v) n?.setValueAtTime(1, e.currentTime), t.onprocessorerror = null, t.port.onmessage = null, t.port.onmessageerror = null, t.port.close();
			for (let e of h) e.disconnect();
		}
	}
	function re(e) {
		S || (ne(), r(e));
	}
	function ie(e) {
		let t = i ? Math.min(i.endSample, e) : e, n = p(t);
		for (let e of _) e.stop(n);
		for (let { finish: e, localEnd: n } of v) e.setValueAtTime(1, p(Math.min(t, n)));
	}
	function ae(e, t) {
		if (S || t >= C) return;
		if (!Number.isSafeInteger(e) || !Number.isSafeInteger(t) || e < 0 || t < e) throw Error("Invalid Instrument voice cut.");
		let n = Math.max(l, e), r = n >= w && w < C, i = r && n > w, a = r ? T * (C - n) / (C - w) : 1;
		m.gain.cancelScheduledValues(p(e)), i && m.gain.linearRampToValueAtTime(a, p(n)), e === t || t <= l ? m.gain.setValueAtTime(0, p(e)) : (i || m.gain.setValueAtTime(a, p(n)), m.gain.linearRampToValueAtTime(0, p(t))), ie(t), C = t, w = n, T = a;
	}
	try {
		let t = o.automationEvents ? /* @__PURE__ */ new Map() : void 0, r = o.nodes.map((n) => {
			switch (n.kind) {
				case "osc": {
					let t = e.createOscillator();
					if (h.push(t), g.push({ node: t }), t.type = n.wave === "saw" ? "sawtooth" : n.wave, t.frequency.value = n.frequency, n.sweep) {
						let { target: e, samples: r, curve: i } = n.sweep;
						if (!Number.isSafeInteger(l + r)) throw Error("Invalid Instrument pitch sweep sample range.");
						t.frequency.setValueAtTime(n.frequency, p(l)), i === "linear" ? t.frequency.linearRampToValueAtTime(e, p(l + r)) : t.frequency.exponentialRampToValueAtTime(e, p(l + r));
					}
					return t;
				}
				case "noise": {
					let t = tn(e, n.color, n.seed);
					return h.push(t.node), g.push(t), t.node;
				}
				case "lp":
				case "hp":
				case "bp": {
					let t = e.createBiquadFilter();
					return h.push(t), t.type = n.kind === "lp" ? "lowpass" : n.kind === "hp" ? "highpass" : "bandpass", t.Q.value = n.q, A(t.frequency, n.cutoff), t;
				}
				case "gain":
				case "mix": {
					let r = e.createGain();
					if (h.push(r), n.kind === "gain") {
						let i = n.level;
						if ((i.automation || i.packedAutomation) && i.envelope) {
							let a = e.createGain();
							h.push(a), r.connect(a), A(a.gain, {
								value: 1,
								envelope: i.envelope
							}), t.set(n.id, a);
						}
						A(r.gain, i);
					}
					return r;
				}
				case "raw":
				case "softClip": {
					let t = n.kind === "raw", r = t ? new AudioWorkletNode(e, b, {
						numberOfInputs: 0,
						outputChannelCount: [1],
						processorOptions: {
							program: n.program,
							note: s,
							velocity: c,
							terminalReport: E
						}
					}) : new AudioWorkletNode(e, te, {
						numberOfInputs: 1,
						outputChannelCount: [1],
						channelCount: 1,
						channelCountMode: "explicit",
						channelInterpretation: "discrete",
						processorOptions: {
							drive: n.drive,
							terminalReport: E
						}
					});
					h.push(r);
					let a = r.parameters.get("gate"), u = r.parameters.get("finish"), f = t && n.oneShotSamples !== void 0 ? l + Math.min(d - l, n.oneShotSamples) : d;
					if (v.push({
						node: r,
						finish: u,
						localEnd: f
					}), !a || !u) throw Error("Missing Instrument Worklet gate or finish parameter.");
					let m = !1;
					r.port.onmessage = ({ data: e }) => {
						if (!(S || m)) {
							if (e?.code === (t ? "raw-non-finite" : "soft-clip-non-finite")) re(t ? "raw-non-finite" : "soft-clip-non-finite");
							else if (e?.code === (t ? "raw-finished" : "soft-clip-finished")) {
								if (!E) return;
								m = !0, --ee === 0 && i?.acknowledgeRawEnd();
							}
						}
					};
					let g = () => {
						m || re(t ? "raw-processor-error" : "soft-clip-processor-error");
					};
					if (r.port.onmessageerror = g, r.onprocessorerror = g, a.setValueAtTime(1, p(l)), f < d) {
						let t = e.createGain();
						return h.push(t), t.gain.setValueAtTime(1, p(Math.max(l, f - ye(o.sampleRate)))), t.gain.linearRampToValueAtTime(0, p(f)), r.connect(t), t;
					}
					return r;
				}
			}
		}), u = /* @__PURE__ */ new Map();
		for (let [n, a] of o.connections) {
			let s = r[a];
			if (i && o.nodes[a].kind === "mix") {
				let t = u.get(a);
				t || u.set(a, t = dn(e, s)), s = t.add().node, h.push(s);
			}
			(t?.get(n) ?? r[n]).connect(s);
		}
		(t?.get(o.output) ?? r[o.output]).connect(m), m.connect(n), a !== void 0 && k(a), m.gain.setValueAtTime(1, p(l)), w < d ? (m.gain.setValueAtTime(1, p(w)), m.gain.linearRampToValueAtTime(0, p(d))) : m.gain.setValueAtTime(0, p(d));
		for (let { node: e, offset: t } of g) t === void 0 ? e.start(p(l)) : e.start(p(l), t), _.push(e);
		return ie(d), {
			cut: ae,
			extendAutomation: k,
			hasPendingWorkletTerminals: () => ee > 0,
			dispose: ne
		};
	} catch (e) {
		throw ne(), e;
	}
}
//#endregion
//#region node_modules/@noble/hashes/_u64.js
var hn = (e) => e / 2 ** 32 | 0, gn = (e) => e >>> 0;
function _n(e, t, n, r) {
	let i = hn(n), a = gn(n);
	e.setUint32(t, r ? a : i, r), e.setUint32(t + 4, r ? i : a, r);
}
//#endregion
//#region node_modules/@noble/hashes/utils.js
function vn(e) {
	return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
var yn = (e) => e ? `"${e}" ` : "";
function bn(e, t = "") {
	if (typeof e != "number") throw TypeError(yn(t) + "expected number, got " + typeof e);
	if (!Number.isSafeInteger(e) || e < 0) throw RangeError(yn(t) + "expected integer >= 0, got " + e);
	return e;
}
function xn(e, t, n = "") {
	if (vn(e) && (t === void 0 || e.length === t)) return e;
	t !== void 0 && bn(t, "length");
	let r = vn(e), i = t === void 0 ? "" : ` of length ${t}`, a = r ? `length=${e.length}` : `type=${typeof e}`, o = yn(n) + "expected Uint8Array" + i + ", got " + a;
	throw r ? RangeError(o) : TypeError(o);
}
var Sn = (e, t) => {
	if (typeof e != "object" || !e || Array.isArray(e)) throw TypeError((t === "object" ? "" : `"${t}" `) + "expected object, got type=" + typeof e);
}, Cn = (e, t) => {
	Sn(e, t);
	let n = Object.getPrototypeOf(e);
	if (n !== Object.prototype && n !== null) throw TypeError(`"${t}" expected plain object`);
	if (Object.hasOwn(e, "__proto__")) throw TypeError(`"${t}.__proto__" is not allowed`);
};
function wn(e, t = !0) {
	if (e.destroyed) throw Error("hash was destroyed");
	if (t && e.finished) throw Error("digest() was already called");
}
function Tn(e, t) {
	xn(e, void 0, "output");
	let n = t.outputLen;
	if (!(e.length >= n)) throw RangeError("\"output\" expected length >= " + n);
}
function En(...e) {
	for (let t = 0; t < e.length; t++) e[t].fill(0);
}
function Dn(e) {
	return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function On(e, t) {
	return e << 32 - t | e >>> t;
}
function kn(e, t, n = "opts") {
	return Cn(e, "defaults"), t !== void 0 && Cn(t, n), Object.assign(Object.create(null), e, t);
}
function An(e, t = {}) {
	if (typeof e != "function") throw TypeError("\"hashCons\" expected function, got type=" + typeof e);
	t = kn({}, t, "info");
	let n = (t, n) => e(n).update(t).digest(), r = e(void 0);
	return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (t) => e(t), Object.assign(n, t), Object.freeze(n);
}
var jn = (e) => ({ oid: Uint8Array.from([
	6,
	9,
	96,
	134,
	72,
	1,
	101,
	3,
	4,
	2,
	e
]) });
//#endregion
//#region node_modules/@noble/hashes/_md.js
function Mn(e, t, n) {
	return e & t ^ ~e & n;
}
function Nn(e, t, n) {
	return e & t ^ e & n ^ t & n;
}
var Pn = class {
	blockLen;
	outputLen;
	canXOF = !1;
	padOffset;
	isLE;
	buffer;
	view;
	finished = !1;
	length = 0;
	pos = 0;
	destroyed = !1;
	constructor(e, t, n, r) {
		this.blockLen = e, this.outputLen = t, this.padOffset = n, this.isLE = r, this.buffer = new Uint8Array(e), this.view = Dn(this.buffer);
	}
	update(e) {
		wn(this), xn(e);
		let { view: t, buffer: n, blockLen: r } = this, i = e.length, a = !1;
		for (let o = 0; o < i;) {
			let s = Math.min(r - this.pos, i - o);
			if (s === r) {
				let t = Dn(e);
				for (; r <= i - o; o += r) this.process(t, o);
				a = !0;
				continue;
			}
			n.set(o === 0 && s === i ? e : e.subarray(o, o + s), this.pos), this.pos += s, o += s, this.pos === r && (this.process(t, 0), this.pos = 0, a = !0);
		}
		return this.length += e.length, a && this.roundClean(), this;
	}
	digestInto(e) {
		wn(this), Tn(e, this), this.finished = !0;
		let { buffer: t, view: n, blockLen: r, isLE: i } = this, { pos: a } = this;
		t[a++] = 128, t.fill(0, a), this.padOffset > r - a && (this.process(n, 0), t.fill(0)), _n(n, r - 8, this.length * 8, i), this.process(n, 0), this.roundClean();
		let o = e === t ? n : Dn(e), s = this.outputLen, c = s / 4, l = this.get();
		if (s % 4 || c > l.length) throw Error("invalid outputLen");
		for (let e = 0; e < c; e++) o.setUint32(4 * e, l[e], i);
	}
	digest() {
		let { buffer: e, outputLen: t } = this;
		this.digestInto(e);
		let n = e.slice(0, t);
		return this.destroy(), n;
	}
	_cloneIntoMeta(e) {
		let { buffer: t, length: n, finished: r, destroyed: i, pos: a } = this;
		return e.destroyed = i, e.finished = r, e.length = n, e.pos = a, a && e.buffer.set(t), e;
	}
	clone() {
		return this._cloneInto();
	}
}, Fn = /* @__PURE__ */ Uint32Array.from([
	1779033703,
	3144134277,
	1013904242,
	2773480762,
	1359893119,
	2600822924,
	528734635,
	1541459225
]), In = /* @__PURE__ */ Uint32Array.from([
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
]), Ln = /* @__PURE__ */ new Uint32Array(64), Rn = class extends Pn {
	A = 0;
	B = 0;
	C = 0;
	D = 0;
	E = 0;
	F = 0;
	G = 0;
	H = 0;
	constructor(e, t) {
		super(64, e, 8, !1), this.A = t[0] | 0, this.B = t[1] | 0, this.C = t[2] | 0, this.D = t[3] | 0, this.E = t[4] | 0, this.F = t[5] | 0, this.G = t[6] | 0, this.H = t[7] | 0;
	}
	get() {
		let { A: e, B: t, C: n, D: r, E: i, F: a, G: o, H: s } = this;
		return [
			e,
			t,
			n,
			r,
			i,
			a,
			o,
			s
		];
	}
	set(e, t, n, r, i, a, o, s) {
		this.A = e | 0, this.B = t | 0, this.C = n | 0, this.D = r | 0, this.E = i | 0, this.F = a | 0, this.G = o | 0, this.H = s | 0;
	}
	_cloneInto(e) {
		return (e ||= new this.constructor()).set(...this.get()), this._cloneIntoMeta(e);
	}
	process(e, t) {
		for (let n = 0; n < 16; n++, t += 4) Ln[n] = e.getUint32(t, !1);
		for (let e = 16; e < 64; e++) {
			let t = Ln[e - 15], n = Ln[e - 2], r = On(t, 7) ^ On(t, 18) ^ t >>> 3, i = On(n, 17) ^ On(n, 19) ^ n >>> 10;
			Ln[e] = i + Ln[e - 7] + r + Ln[e - 16] | 0;
		}
		let { A: n, B: r, C: i, D: a, E: o, F: s, G: c, H: l } = this;
		for (let e = 0; e < 64; e++) {
			let t = On(o, 6) ^ On(o, 11) ^ On(o, 25), u = l + t + Mn(o, s, c) + In[e] + Ln[e] | 0, d = (On(n, 2) ^ On(n, 13) ^ On(n, 22)) + Nn(n, r, i) | 0;
			l = c, c = s, s = o, o = a + u | 0, a = i, i = r, r = n, n = u + d | 0;
		}
		n = n + this.A | 0, r = r + this.B | 0, i = i + this.C | 0, a = a + this.D | 0, o = o + this.E | 0, s = s + this.F | 0, c = c + this.G | 0, l = l + this.H | 0, this.set(n, r, i, a, o, s, c, l);
	}
	roundClean() {
		En(Ln);
	}
	destroy() {
		this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), En(this.buffer);
	}
}, zn = class extends Rn {
	constructor() {
		super(32, Fn);
	}
}, Bn = /* @__PURE__ */ An(() => new zn(), /* @__PURE__ */ jn(1)), Vn = O.bytes + 4096, Hn = new TextEncoder(), Un = new TextDecoder("utf-8", { fatal: !0 }), Wn = (e) => typeof e == "number" && Number.isSafeInteger(e) && e >= 0, Gn = (e) => typeof e == "string" && e.length > 0 && e.length <= 256, Kn = Wn, qn = Gn, Jn = (e) => e.length <= 1048576 && Hn.encode(e).byteLength <= 1048576;
function Q(e, t) {
	return {
		ok: !1,
		diagnostic: {
			phase: "worker",
			code: e,
			message: t,
			line: 1,
			column: 1,
			endLine: 1,
			endColumn: 2
		}
	};
}
var Yn = [100, 250];
function Xn(e, t) {
	return e === "worker-timeout" || e === "worker-unavailable" ? Yn[t - 1] : void 0;
}
async function Zn(e) {
	let t = Hn.encode(e), n = globalThis.crypto?.subtle ? new Uint8Array(await crypto.subtle.digest("SHA-256", t)) : Bn(t);
	return Array.from(n, (e) => e.toString(16).padStart(2, "0")).join("");
}
function Qn(e, t) {
	return !e || typeof e != "object" || Array.isArray(e) ? !1 : Object.keys(e).length === t.length && t.every((t) => Object.prototype.hasOwnProperty.call(e, t));
}
var $n = [
	"requestId",
	"projectGeneration",
	"instrumentId",
	"sourceDigest",
	"compilerVersion"
];
function er(e) {
	if (!Qn(e, $n) || !Wn(e.requestId) || !Wn(e.projectGeneration) || !Gn(e.instrumentId) || typeof e.sourceDigest != "string" || !/^[0-9a-f]{64}$/.test(e.sourceDigest) || e.compilerVersion !== 6) throw Error("Invalid Instrument compiler identity.");
	return e;
}
function tr(e, t) {
	if (!(e instanceof ArrayBuffer) || e.byteLength > Vn) throw Error("Invalid Instrument compiler response size or type.");
	let n = JSON.parse(Un.decode(e));
	if (!Qn(n, ["identity", "result"])) throw Error("Invalid Instrument compiler response.");
	let r = er(n.identity);
	if ($n.some((e) => r[e] !== t[e])) throw Error("Stale Instrument compiler response.");
	let i = n.result;
	if ((Qn(i, ["ok", "ir"]) || Qn(i, [
		"ok",
		"ir",
		"warning"
	])) && i.ok === !0) return _e(i.ir), "warning" in i ? {
		ok: !0,
		ir: i.ir,
		warning: nr(i.warning, !0)
	} : {
		ok: !0,
		ir: i.ir
	};
	if (!Qn(i, ["ok", "diagnostic"]) || i.ok !== !1) throw Error("Invalid Instrument compiler status.");
	return {
		ok: !1,
		diagnostic: nr(i.diagnostic, !1)
	};
}
function nr(e, t) {
	if (!Qn(e, [
		"phase",
		"code",
		"message",
		"line",
		"column",
		"endLine",
		"endColumn"
	]) || (t ? e.phase !== "patch" || e.code !== "raw-one-shot-state" : ![
		"syntax",
		"patch",
		"ir",
		"raw",
		"worker"
	].includes(e.phase) || ![
		"syntax-error",
		"unsupported-syntax",
		"invalid-value",
		"source-limit",
		"invalid-ir",
		"invalid-response",
		"raw-budget",
		"worker-timeout"
	].includes(e.code)) || typeof e.message != "string" || e.message.length > 512 || ![
		e.line,
		e.column,
		e.endLine,
		e.endColumn
	].every((e) => Wn(e) && e >= 1)) throw Error("Invalid Instrument compiler diagnostic.");
	return e;
}
//#endregion
//#region src/music/instrumentParameterValidation.ts
var rr = /* @__PURE__ */ new WeakMap();
function ir(e, t) {
	return Number.isFinite(e) && Number.isFinite(t) ? {
		min: e,
		max: t
	} : void 0;
}
function ar(e, t, n) {
	if (e === ">" || e === ">=") return ar(e === ">" ? "<" : "<=", n, t);
	if (e === "===" || e === "!==") {
		let r = t.max < n.min || n.max < t.min, i = t.min === t.max && n.min === n.max && t.min === n.min;
		if (!r && !i) return {
			min: 0,
			max: 1
		};
		let a = Number(e === "===" ? i : r);
		return {
			min: a,
			max: a
		};
	}
	return e === "<" ? {
		min: Number(t.max < n.min),
		max: Number(t.min < n.max)
	} : {
		min: Number(t.max <= n.min),
		max: Number(t.min <= n.max)
	};
}
function or(e, t) {
	switch (e.kind) {
		case "number": return {
			min: e.value,
			max: e.value
		};
		case "note": return {
			min: 0,
			max: 127
		};
		case "vel": return {
			min: 1 / 127,
			max: 1
		};
		case "param": return t.get(e.name);
		case "midiToHz": {
			let n = or(e.input, t);
			return n ? ir(440 * 2 ** ((n.min - 69) / 12), 440 * 2 ** ((n.max - 69) / 12)) : void 0;
		}
		case "compare": {
			let n = or(e.left, t), r = or(e.right, t);
			return n && r ? ar(e.operator, n, r) : void 0;
		}
		case "select": {
			let n = or(e.condition, t);
			if (n?.min === 0 && n.max === 0) return or(e.whenFalse, t);
			if (n && (n.min > 0 || n.max < 0)) return or(e.whenTrue, t);
			let r = or(e.whenTrue, t), i = or(e.whenFalse, t);
			return n && r && i ? {
				min: Math.min(r.min, i.min),
				max: Math.max(r.max, i.max)
			} : void 0;
		}
		default: {
			let n = or(e.left, t), r = or(e.right, t);
			if (!n || !r) return;
			if (e.kind === "add") return ir(n.min + r.min, n.max + r.max);
			if (e.kind === "sub") return ir(n.min - r.max, n.max - r.min);
			if (e.kind === "div" && r.min <= 0 && r.max >= 0) return;
			let i = e.kind === "mul" ? (e, t) => e * t : (e, t) => e / t, a = [
				i(n.min, r.min),
				i(n.min, r.max),
				i(n.max, r.min),
				i(n.max, r.max)
			];
			return ir(Math.min(...a), Math.max(...a));
		}
	}
}
function sr(e) {
	let t = rr.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let { name: t, min: n, max: i } of e.params) n !== void 0 && i !== void 0 && r.set(t, {
		min: n,
		max: i
	});
	let i = (e, t, r, i = 0) => {
		for (let a of ut(e)) {
			let o = {
				expression: e,
				label: t,
				min: i,
				max: r
			}, s = n.get(a);
			s ? s.push(o) : n.set(a, [o]);
		}
	}, a = (e) => e.kind === "value" ? e.value : e.scale;
	for (let t of e.nodes) switch (t.kind) {
		case "gain":
			i(a(t.level), "gain", k.gain);
			break;
		case "softClip":
			i(t.drive, "softClip drive", k.softClipDrive);
			break;
		case "lp":
		case "hp":
		case "bp":
			i(a(t.cutoff), "filter cutoff", 24e3), i(t.q, "filter Q", k.filterQ);
			break;
		case "osc": {
			let e = t.frequency;
			if (e.kind !== "sweep") i(e, "oscillator frequency", 24e3);
			else {
				let t = e.curve === "exponential" ? ne : 0;
				i(e.from, "pitch sweep frequency", k.portableNyquist, t), i(e.to, "pitch sweep frequency", k.portableNyquist, t);
			}
			break;
		}
	}
	let o = (e, t) => {
		let i = n.get(e);
		if (!i) return null;
		let a = new Map(r).set(e, {
			min: t,
			max: t
		}), o = /* @__PURE__ */ new Map();
		for (let { expression: n, label: r, min: s, max: c } of i) {
			let i = or(n, a), l = `${r} must be between ${s} and ${c}`;
			if (i && (i.max < s || i.min > c)) throw Error(`Instrument parameter "${e}" (${t}) is out of range: ${l} for every note.`);
			(!i || i.min < s || i.max > c) && o.set(r, l);
		}
		return o.size ? `Instrument parameter "${e}" (${t}) may be out of range for some notes. ${[...o.values()].join(". ")}.` : null;
	};
	return rr.set(e, o), o;
}
//#endregion
//#region src/music/instrumentPatchStore.ts
var cr = 2, lr = 64, ur = 120;
function dr(e, t, n, r = ur) {
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = 0, s = 0, c = !1, l = !1, u;
	function d() {
		if (clearTimeout(u), c || l || o >= cr) return;
		let e = performance.now(), n = Infinity;
		for (let r of i.values()) if (r.status.phase === "queued") {
			if (r.changedAt > e) {
				n = Math.min(n, r.changedAt);
				continue;
			}
			if (o++, r.attempts++, r.status = {
				...r.status,
				phase: "compiling"
			}, f(r, s).finally(() => {
				o--, d();
			}), t(), o >= cr) break;
		}
		o < cr && Number.isFinite(n) && (u = setTimeout(d, Math.max(0, n - performance.now())));
	}
	async function f(r, o) {
		let { instrumentId: l } = r.status, u = () => !c && s === o && i.get(l) === r && !r.controller.signal.aborted, d = (e, n, i) => {
			if (!u()) return;
			let a = Xn(e, r.attempts);
			a !== void 0 && (r.changedAt = performance.now() + a);
			let s = r.status.requestedDigest, c = i && i.phase !== "worker" && s ? {
				...i,
				documentGeneration: o,
				instrumentId: l,
				sourceDigest: s
			} : null;
			r.status = {
				...r.status,
				phase: a === void 0 ? "error" : "queued",
				error: {
					code: e,
					message: n
				},
				diagnostic: c
			}, t();
		};
		try {
			if (!Jn(r.source)) {
				d("source-limit", "Instrument source is too large.");
				return;
			}
			let i = await Zn(r.source);
			if (!u()) return;
			r.status = {
				...r.status,
				requestedDigest: i
			};
			let s = `6:${i}`, c = a.get(s);
			if (!c) {
				let t = await e.compile({
					instrumentId: l,
					projectGeneration: o,
					source: r.source,
					signal: r.controller.signal
				});
				if (!u() || r.status.requestedDigest !== i) return;
				if (!t.ok) {
					d(t.diagnostic.code, t.diagnostic.message, t.diagnostic);
					return;
				}
				c = {
					digest: i,
					ir: t.ir,
					parameters: V(t.ir),
					warning: t.warning
				};
			}
			a.delete(s), a.set(s, c), a.size > lr && a.delete(a.keys().next().value);
			let f = r.pending[r.pending.length - 1]?.patch ?? r.applied;
			if (f?.digest !== c.digest) {
				let e;
				try {
					e = f ? n(l) : null;
				} catch {
					d("instrument-apply-timing", "The Instrument compiled, but its playback boundary could not be scheduled.");
					return;
				}
				e === null ? (r.applied = c, r.pending = []) : r.pending = [...r.pending.filter((t) => t.boundary.sample < e.sample), {
					patch: c,
					boundary: e
				}];
			}
			r.status = {
				...r.status,
				phase: "ready",
				appliedDigest: r.applied?.digest ?? null,
				requestedParameters: c.parameters,
				appliedParameters: r.applied?.parameters ?? null,
				applyAtFrame: r.pending[0]?.boundary.frame ?? null,
				error: null,
				diagnostic: c.warning ? {
					...c.warning,
					documentGeneration: o,
					instrumentId: l,
					sourceDigest: i
				} : null
			}, t(c.ir);
		} catch {
			d("worker-unavailable", "The Instrument compiler is unavailable.");
		}
	}
	function p(n, a, o = !1) {
		if (c) return;
		if (a !== s) {
			for (let e of i.values()) e.controller.abort();
			i.clear(), s = a, e.reset(s);
		}
		let l = new Map(i);
		i.clear();
		let u = n.filter(y), f = l.size !== u.length;
		for (let { id: e, source: t } of u) {
			let n = l.get(e);
			if (n?.source === t) {
				let t = o && n.status.phase === "compiling";
				i.set(e, t ? h(n) : n), t && (f = !0);
				continue;
			}
			f = !0, n?.controller.abort();
			let a = o ? void 0 : n;
			i.set(e, {
				source: t,
				changedAt: performance.now() + (a ? r : 0),
				controller: new AbortController(),
				applied: a?.applied ?? null,
				pending: a?.pending ?? [],
				attempts: 0,
				status: {
					instrumentId: e,
					phase: "queued",
					error: null,
					diagnostic: null,
					appliedDigest: a?.applied?.digest ?? null,
					requestedDigest: null,
					requestedParameters: null,
					appliedParameters: a?.applied?.parameters ?? null,
					applyAtFrame: a?.pending[0]?.boundary.frame ?? null
				}
			});
		}
		for (let [e, t] of l) i.has(e) || (f = !0, t.controller.abort());
		i.size || e.releaseIdle?.(), f && t(), d();
	}
	function m(e) {
		let n = !1;
		for (let t of i.values()) {
			let r = t.pending.findIndex((t) => e !== null && t.boundary.sample > e), i = r < 0 ? t.pending.length : r;
			i !== 0 && (t.applied = t.pending[i - 1].patch, t.pending = t.pending.slice(i), t.status = {
				...t.status,
				appliedDigest: t.applied.digest,
				appliedParameters: t.applied.parameters,
				applyAtFrame: t.pending[0]?.boundary.frame ?? null
			}, n = !0);
		}
		n && t();
	}
	function h(e) {
		return e.controller.abort(), {
			...e,
			controller: new AbortController(),
			attempts: e.attempts - 1,
			status: {
				...e.status,
				phase: "queued"
			}
		};
	}
	function g(n) {
		if (!(c || l === n)) {
			if (l = n, n) {
				clearTimeout(u);
				for (let [e, t] of i) t.status.phase === "compiling" && i.set(e, h(t));
				e.releaseIdle?.(), t();
			} else d();
		}
	}
	function _(e, t) {
		let n = i.get(e);
		if (!n) return null;
		for (let e = n.pending.length - 1; e >= 0; e--) {
			let { patch: r, boundary: i } = n.pending[e];
			if (t >= i.sample) return r;
		}
		return n.applied;
	}
	return {
		setSources: p,
		advance: m,
		setCompilationPaused: g,
		getScheduledPatch: _,
		getPatch: (e, t) => _(e, t)?.ir ?? null,
		getCompiledInstrumentParameters(e) {
			let t = i.get(e.id);
			if (!t || t.source !== e.source || t.status.phase !== "ready") return null;
			let { requestedDigest: n, requestedParameters: r } = t.status, a = t.pending[t.pending.length - 1]?.patch ?? t.applied;
			return n && r && a?.digest === n ? {
				patchDigest: n,
				definitions: r,
				capabilities: J(a.ir),
				validateValue: sr(a.ir)
			} : null;
		},
		getStatuses: () => [...i.values()].map((e) => e.status),
		getCurrentPatch(e) {
			let t = i.get(e);
			if (!t) return { state: "pending" };
			if (t.status.phase === "error") return { state: "error" };
			let n = t.pending[t.pending.length - 1]?.patch ?? t.applied;
			return t.status.phase !== "ready" || !n || n.digest !== t.status.requestedDigest ? { state: "pending" } : {
				state: "ready",
				ir: n.ir
			};
		},
		dispose() {
			c = !0, clearTimeout(u);
			for (let e of i.values()) e.controller.abort();
			i.clear(), a.clear(), e.dispose();
		}
	};
}
//#endregion
//#region src/music/midiRecordingClicks.ts
function fr(e, t, n) {
	let r = t * 60 / n;
	return [
		4,
		3,
		2,
		1
	].map((t) => e - Math.round(t * r));
}
function pr(e, t, n, r, i) {
	let a = an(n, e.sampleRate), o = e.createOscillator(), s = e.createGain();
	return o.frequency.value = r ? 1320 : 880, s.gain.setValueAtTime(r ? .12 : .08, a), s.gain.linearRampToValueAtTime(0, a + .025), o.connect(s), s.connect(t), o.onended = () => {
		o.disconnect(), s.disconnect(), i();
	}, o.start(a), o.stop(a + .026), () => {
		o.onended = null;
		try {
			o.stop();
		} catch {}
		o.disconnect(), s.disconnect();
	};
}
//#endregion
//#region src/music/midiRecordingClock.ts
function mr(e, t, n, r, i, a) {
	let o = a(), s;
	try {
		s = i.getOutputTimestamp?.();
	} catch {}
	let c = s?.performanceTime ?? 0, l = s?.contextTime ?? -1;
	return Number.isFinite(c) && c > 0 && c <= o && Number.isFinite(l) && l >= 0 && l <= i.currentTime ? {
		generation: e,
		anchor: t,
		endSample: n,
		wraps: r,
		performanceTime: c,
		contextTime: l,
		degraded: !1
	} : {
		generation: e,
		anchor: t,
		endSample: n,
		wraps: r,
		performanceTime: o,
		contextTime: i.currentTime,
		degraded: !0
	};
}
//#endregion
//#region src/music/musicAudition.ts
var hr = 8, gr = 5e3, _r = 10;
function vr(e, t, n) {
	if (!t?.tracks || n === void 0) return t?.values;
	let r = n + (t.offsetFrames ?? 0), i = J(e), a = { ...t.values };
	for (let [e, n] of Object.entries(t.tracks)) {
		if (!i[e]?.supported) continue;
		let t = u(n, r);
		t !== void 0 && (a[e] = t);
	}
	return a;
}
function yr(e) {
	let t = 0, n = /* @__PURE__ */ new Map();
	function r(e, t) {
		let r = n.get(e);
		if (r) {
			n.delete(e), r.resolve({
				ok: !1,
				reason: t
			});
			try {
				r.graph?.graph.dispose();
			} catch {} finally {
				r.resolveEnded();
			}
		}
	}
	function i(t) {
		let r = [...e.timelinePlans()];
		for (let e of n.values()) e.graph && r.push(e.graph.plan);
		t && r.push(t);
		let i = we(r);
		if ((!t || R(t)) && i.count > A.scheduledNodes) return "worklet-reservation-budget";
		if (r.length > ve.active || Te(i)) return "voice-budget";
	}
	function a(t, n, i) {
		i === "worklet-reservation-budget" && e.onReservationBudgetExceeded(n.instrumentId, n.clipId), r(t, i);
	}
	function o() {
		let e = 0;
		for (let t of n.values()) t.graph && (e += R(t.graph.plan));
		return e;
	}
	function s(t) {
		let r = t + o();
		for (let [t, i] of [...n].reverse()) {
			if (r <= A.scheduledNodes) break;
			let n = i.graph ? R(i.graph.plan) : 0;
			n && (a(t, i, "worklet-reservation-budget"), r -= n, e.onChanged());
		}
		return r;
	}
	function c() {
		for (let [t, r] of [...n].reverse()) {
			if (!r.graph) continue;
			let n = i();
			if (!n) break;
			a(t, r, n), e.onChanged();
		}
	}
	function l() {
		let t = e.output(), o = t ? Math.round(t.context.currentTime * t.context.sampleRate) : 0, s = performance.now(), c = !1;
		for (let [l, u] of n) {
			if (u.graph) {
				if (!t || t.context.state !== "running") r(l, "released"), c = !0;
				else if (u.graph.end <= o) {
					let e = u.graph.graph.hasPendingWorkletTerminals();
					(!e || o - u.graph.end >= .25 * t.context.sampleRate) && (r(l, e ? "graph-error" : "released"), c = !0);
				}
				continue;
			}
			let n = e.patch(u.instrumentId);
			if (n.state === "error" || s >= u.deadline) {
				r(l, n.state === "error" ? "compile-error" : "not-ready"), c = !0;
				continue;
			}
			if (!(n.state !== "ready" || !t || t.context.state !== "running")) {
				if (e.worklet() !== "ready" && n.ir.nodes.some(ie)) {
					e.worklet() === "error" && (r(l, "worklet-error"), c = !0);
					continue;
				}
				try {
					let o = t.context.sampleRate;
					en(t.context, n.ir);
					let s = Math.round(t.context.currentTime * o) + 256, { oneShotSamples: c } = qt(n.ir, o), d = s + (c ?? o * _r), f = pn(n.ir, {
						identity: {
							occurrence: 0,
							clipId: "",
							scoreId: "",
							noteId: String(l)
						},
						note: u.pitch,
						velocity: u.velocity,
						parameterValues: vr(n.ir, u.automation, u.automationFrame),
						startSample: s,
						offSample: d,
						hardEndSample: d,
						sampleRate: o
					}), p = i(f);
					p ? a(l, u, p) : (u.graph = {
						plan: f,
						graph: mn(t.context, f, t.destination, () => {
							r(l, "graph-error"), e.onChanged();
						}),
						end: f.endSample
					}, u.resolve(u.reportSchedule ? {
						ok: !0,
						scheduledStartSample: s
					} : { ok: !0 }));
				} catch {
					r(l, "graph-error");
				}
				c = !0;
			}
		}
		c && e.onChanged();
	}
	function u(i) {
		if (n.size >= hr) return {
			ok: !1,
			reason: "voice-budget"
		};
		let a = ++t, o, s = new Promise((e) => {
			o = e;
		}), c, l = new Promise((e) => {
			c = e;
		});
		n.set(a, {
			...i,
			deadline: performance.now() + gr,
			resolve: o,
			resolveEnded: c
		}), e.onChanged();
		function u(t) {
			let i = n.get(a)?.graph, o = e.output()?.context, s = o ? Math.round(o.currentTime * o.sampleRate) : 0;
			if (!i || !o || i.plan.startSample > s) r(a, "released"), e.onChanged();
			else if ((t || i.plan.oneShotSamples === void 0) && i.end > s) {
				let t = i.plan.releaseFadeSamples ?? ye(o.sampleRate), n = Math.min(i.end, s + t);
				try {
					i.graph.cut(s, n), i.end = n;
				} catch {
					r(a, "graph-error"), e.onChanged();
				}
			}
		}
		return {
			ok: !0,
			handle: {
				ready: s,
				ended: l,
				release: () => u(!1),
				cancel: () => u(!0)
			}
		};
	}
	return {
		noteOn: u,
		update: l,
		makeRoomForTimeline: c,
		yieldWorkletsToTimeline: s,
		getInstrumentIds: () => new Set([...n.values()].map((e) => e.instrumentId)),
		getCounts() {
			let e = 0;
			for (let t of n.values()) t.graph && e++;
			return {
				active: e,
				pending: n.size - e
			};
		},
		get busy() {
			return n.size > 0;
		},
		stopMissing(t) {
			let i = !1;
			for (let [e, a] of n) t(a.instrumentId, a.clipId) || (r(e, a.clipId === void 0 ? "instrument-missing" : "scope-changed"), i = !0);
			i && e.onChanged();
		},
		stopAll(t) {
			if (n.size) {
				for (let e of n.keys()) r(e, t);
				e.onChanged();
			}
		}
	};
}
//#endregion
//#region src/music/musicMasterLimiter.ts
function br(e) {
	let t = e.createWaveShaper();
	return t.curve = new Float32Array([-1, 1]), t.oversample = "none", t;
}
//#endregion
//#region src/music/musicStereoMix.ts
function xr(e, t, n) {
	let r = t.add(n);
	return e.connect(r.node), () => {
		try {
			e.disconnect(r.node);
		} finally {
			r.dispose();
		}
	};
}
function Sr(e, t, n) {
	let r = e.createGain();
	r.channelCount = 2, r.channelCountMode = "explicit", r.channelInterpretation = "speakers", r.gain.value = t;
	let i = e.createChannelSplitter(2), a = e.createChannelMerger(2), o = e.createGain(), s = e.createGain();
	o.gain.value = n[0], s.gain.value = n[1], r.connect(i), i.connect(o, 0), i.connect(s, 1), o.connect(a, 0, 0), s.connect(a, 0, 1);
	let c = t, l = n;
	function u(t, n, r) {
		let i = t.value, a = r + .012;
		t.cancelScheduledValues(r), t.setValueAtTime(i, r), t.linearRampToValueAtTime(n, a), t.setValueAtTime(n, a + 1 / e.sampleRate);
	}
	return {
		input: r,
		output: a,
		update(t, n) {
			let i = e.currentTime;
			t !== c && u(r.gain, t, i), n[0] !== l[0] && u(o.gain, n[0], i), n[1] !== l[1] && u(s.gain, n[1], i), c = t, l = n;
		},
		dispose() {
			r.disconnect(), i.disconnect(), o.disconnect(), s.disconnect(), a.disconnect();
		}
	};
}
function Cr(e, t) {
	let n = dn(e, t), r = /* @__PURE__ */ new Map();
	function i(t) {
		let i = r.get(t.id);
		if (i) return i.update(t), i;
		let a = Sr(e, t.gain, t.balance), o = t.order, s = xr(a.output, n, o), c = {
			mix: dn(e, a.input),
			count: 0,
			update(e) {
				e.order !== o && (s(), o = e.order, s = xr(a.output, n, o)), a.update(e.gain, e.balance);
			},
			dispose() {
				r.delete(t.id);
				try {
					s();
				} finally {
					a.dispose();
				}
			}
		};
		return r.set(t.id, c), c;
	}
	return { addClip(t) {
		let n = Sr(e, t.gain, t.balance), r = i(t.layer), a = xr(n.output, r.mix, t.order), o = !0, s = t;
		r.count++;
		function c() {
			try {
				a();
			} finally {
				--r.count === 0 && r.dispose();
			}
		}
		return {
			mix: dn(e, n.input),
			update(e) {
				if (o) {
					if (e.layer.id !== s.layer.id || e.order !== s.order) {
						let t = i(e.layer);
						t.count++, c(), r = t, a = xr(n.output, r.mix, e.order);
					} else r.update(e.layer);
					n.update(e.gain, e.balance), s = e;
				}
			},
			dispose() {
				if (o) {
					o = !1;
					try {
						c();
					} finally {
						n.dispose();
					}
				}
			}
		};
	} };
}
//#endregion
//#region src/music/musicPlaybackComposition.ts
function wr(e, t, n, r, i, o) {
	let s = new Map(r.map((e) => [e.id, e])), c = [], u = /* @__PURE__ */ new Map(), d = a(n.layers).active;
	for (let [e, t] of n.layers.entries()) {
		if (t.kind !== "music") continue;
		let n = !l(t, d), r = t.muted || n ? 0 : t.gain ?? 1, i = {
			id: t.id,
			order: e,
			gain: r,
			balance: f(r === 0 ? 0 : t.pan)
		};
		for (let [e, a] of t.clips.entries()) {
			if (a.kind !== "instrument") continue;
			let t = s.get(a.scoreId), o = s.get(a.instrumentId);
			if (t?.kind !== "score" || o?.kind !== "instrument") continue;
			let l = a.gain ?? 1, p = r * l;
			c.push({
				clip: a,
				score: t,
				gain: p,
				excludedBySolo: n || d && l === 0,
				route: {
					layer: i,
					order: e,
					gain: l,
					balance: f(p === 0 ? 0 : a.pan)
				}
			}), u.set(o.id, o);
		}
	}
	let p = /* @__PURE__ */ new Set();
	for (let e of [i?.assetId, i?.clipInstrumentId]) {
		let t = e ? s.get(e) : void 0;
		t?.kind === "instrument" && (u.set(t.id, t), p.add(t.id));
	}
	let m = /* @__PURE__ */ new Set([e]), h = [{
		document: n,
		path: [e],
		span: o && {
			start: o.startFrame,
			end: o.endFrame + 1
		}
	}], g = !1;
	for (; h.length && !g;) {
		let { document: e, span: t, path: n } = h.pop();
		for (let r of e.layers) if (r.visible !== !1) for (let i of r.clips) {
			if (i.kind !== "composition-ref" || !i.assetId || n.includes(i.assetId)) continue;
			let r = s.get(i.assetId);
			if (r?.kind !== "composition") continue;
			let o;
			if (t) {
				let n = Math.max(t.start, i.inFrame), a = Math.min(t.end, i.outFrame);
				if (n >= a) continue;
				let s = r.composition.fps / e.fps;
				if (o = {
					start: (n - i.inFrame) * s,
					end: Math.min(r.composition.durationFrames, (a - i.inFrame) * s)
				}, o.start >= o.end) continue;
			}
			let c = o ? JSON.stringify([
				r.id,
				o.start,
				o.end
			]) : r.id;
			if (m.has(c)) continue;
			m.add(c);
			let u = a(r.composition.layers).active;
			r.composition.layers.some((e) => e.kind === "music" && l(e, u) && !e.muted && e.gain !== 0 && e.clips.some((e) => e.kind === "instrument" && e.gain !== 0 && (!o || e.inFrame < o.end && e.outFrame > o.start))) ? g = !0 : h.push({
				document: r.composition,
				span: o,
				path: [...n, r.id]
			});
		}
	}
	return {
		id: e,
		generation: t,
		fps: n.fps,
		bpm: n.bpm,
		durationFrames: n.durationFrames,
		cues: n.cues,
		placements: c,
		instruments: [...u.values()],
		availableInstruments: new Map(r.flatMap((e) => e.kind === "instrument" ? [[e.id, e]] : [])),
		selectedInstrumentIds: [...p],
		nestedUnsupported: g,
		soloActive: d
	};
}
function $({ clip: e, gain: t, score: n }, r) {
	return t > 0 && n.notes.length > 0 && e.inFrame < r && e.outFrame > 0;
}
var Tr = /* @__PURE__ */ new WeakMap();
function Er(e, t) {
	if (e === t) return !0;
	let n = Object.entries(c(e)), r = Object.entries(c(t));
	return n.length === r.length && n.every(([e, t], n) => {
		let [i, a] = r[n];
		return e === i && t.frame === a.frame && t.endFrame === a.endFrame && t.mode === a.mode;
	});
}
function Dr(e, t, n) {
	let r = Math.max(1, e.durationFrames), i = n && n.endFrame > t ? n : null, a = Math.min(r, i?.endFrame ?? r), o = {
		endFrame: a,
		wrapFrame: i && a === i.endFrame ? i.startFrame : 0
	};
	if (!e.cues) return o;
	let s = Tr.get(e.cues);
	s || (s = [...new Map(Object.values(c(e.cues)).map((e) => [e.frame, e])).values()].sort((e, t) => e.frame - t.frame), Tr.set(e.cues, s));
	for (let [e, n] of s.entries()) {
		if (n.frame >= a) break;
		let o = s[e + 1]?.frame ?? r, c = Math.max(n.frame + 1, Math.min(r, n.endFrame ?? o));
		if (!(n.mode === "none" || o <= t || c <= t || c > Math.min(o, a) || i?.endFrame === c)) return {
			endFrame: c,
			wrapFrame: n.mode === "loop" && !i ? n.frame : null
		};
	}
	return o;
}
//#endregion
//#region src/music/musicPlaybackStatus.ts
var Or = {
	compositionId: null,
	documentGeneration: null,
	starting: !1,
	startCancellation: null,
	context: "idle",
	worklet: "idle",
	sampleRate: null,
	instruments: [],
	instrumentVoiceRevisions: [],
	voices: {
		active: 0,
		retiring: 0,
		raw: 0,
		skipped: 0
	},
	diagnostics: [],
	audition: {
		pending: 0,
		active: 0
	}
};
//#endregion
//#region src/music/musicScheduler.ts
function kr(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + Math.floor((r - n) / 2);
		e[i].startSample < t ? n = i + 1 : r = i;
	}
	return n;
}
function Ar(e, t, n) {
	return n <= t ? 0 : kr(e, n) - kr(e, t);
}
function* jr(e, t, n, r, i) {
	let a = -1, o = 0;
	for (let s = kr(e, t); s < e.length && e[s].startSample < n; s++) {
		let t = e[s];
		if (r && (a !== t.startSample && (a = t.startSample, o = 0), ++o > 40)) {
			i?.(t), s = kr(e, t.startSample + 1) - 1;
			continue;
		}
		yield t;
	}
}
function Mr(e, t) {
	if (![
		t.start,
		t.end,
		t.hardEndSample
	].every((e) => Number.isSafeInteger(e) && e >= 0) || t.start > t.end) throw Error("Invalid Instrument scheduling window.");
	let n = Math.min(t.end, t.hardEndSample), r = [], i = 0, a = ({ noteId: e, origin: n, sequence: r }) => ({
		...t.identity,
		noteId: e,
		...n === void 0 ? {} : { origin: n },
		...r === void 0 ? {} : { sequence: r }
	}), o = (e) => t.onInvalidNote(a(e), /* @__PURE__ */ Error("Instrument automation exceeds 40 simultaneous candidate attacks for one placement. Spread the note starts or simplify the automation."));
	for (let s of jr(e, t.start, n, It(t.automationTracks), o)) {
		let { pitch: e, velocity: n, startSample: o, offSample: c } = s, l = a(s);
		try {
			let a = t.getPatch(o);
			if (!a) continue;
			let s = {
				identity: l,
				note: e,
				velocity: n,
				sampleRate: t.sampleRate,
				startSample: o,
				offSample: Math.min(c, t.hardEndSample),
				hardEndSample: t.hardEndSample,
				parameterValues: t.parameterValues,
				automationTracks: t.automationTracks,
				onUnsupportedAutomation: t.onUnsupportedAutomation
			}, u = (t.resolveVoice ?? pn)(a, s);
			if (!u) {
				if (!t.onPendingVoice) throw Error("Instrument curve planning did not finish before the reservation deadline.");
				t.onPendingVoice(l);
				continue;
			}
			if (!u.plan.nonlinearAutomation) {
				let e = i + (u.plan.automationEvents ?? 0);
				if (e > 8192) throw Error("Instrument automation exceeds the event limit for this scheduling window.");
				i = e;
			}
			r.push(u);
		} catch (e) {
			try {
				t.onInvalidNote(l, e);
			} catch {}
		}
	}
	return r;
}
//#endregion
//#region src/music/musicVoicePlanningClient.ts
var Nr = 64, Pr = 163840, Fr = 256, Ir = "Instrument curve planning Worker is unavailable.";
function Lr(e, t, n) {
	let r, i = 0, a = 0, o = 0, s = !1, c = !1, l = !0, u = /* @__PURE__ */ new WeakMap(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
	function g(e) {
		if (!e) return 0;
		let t = u.get(e);
		return t === void 0 && u.set(e, t = ++i), t;
	}
	function _(e) {
		let t = p.get(e.id);
		if (!t) return;
		let { key: n, attack: r } = t;
		for (p.delete(e.id), m.delete(n), h.set(n, {
			response: e,
			attack: r,
			consumed: !1
		}), ("voice" in e) && (a += e.voice.plan.automationEvents ?? 0); (a > Pr || h.size > Fr) && h.size > 1;) {
			let e, t = -Infinity;
			for (let [n, r] of h) {
				let i = r.consumed || r.attack < o ? Infinity : r.attack;
				(i > t || i === t && i !== Infinity) && (t = i, e = n);
			}
			let { response: n } = h.get(e);
			h.delete(e), "voice" in n && (a -= n.voice.plan.automationEvents ?? 0);
		}
	}
	function v() {
		r?.terminate(), r = void 0, p.clear(), m.clear(), f.clear(), c = !l, l = !1, n?.(Ir), queueMicrotask(e);
	}
	function y() {
		if (r) return r;
		if (!(c || s)) try {
			let n = t ? t() : new Worker(new URL(
				/* @vite-ignore */
				"" + new URL("assets/musicVoicePlanningWorker-DJaZRSYS.js", import.meta.url).href,
				"" + import.meta.url
			), { type: "module" });
			r = n, n.onmessage = ({ data: t }) => {
				r === n && (_(t), e());
			};
			let i = () => {
				r === n && v();
			};
			return n.onerror = i, n.onmessageerror = i, n;
		} catch {
			v();
			return;
		}
	}
	function b() {
		r?.terminate(), r = void 0, p.clear(), m.clear(), h.clear(), d.clear(), f.clear(), a = 0, o = 0, c = !1, l = !0;
	}
	return {
		warm: y,
		expireBefore(e) {
			o = e;
		},
		plan(e, t, n, r, a = !1) {
			let o = `${g(e)}:${g(t)}`, l = d.get(o);
			l === void 0 && (d.size === 64 && d.delete(d.keys().next().value), d.set(o, l = ++i));
			let u = n.startSample - r, _ = n.offSample - r, b = n.hardEndSample - r, x = `${l}:${g(n.parameterValues)}:${u}:${_}:${b}:${n.sampleRate}:${n.note}:${n.velocity}`, S = h.get(x);
			if (S) {
				let { response: e } = S;
				if (S.attack !== n.startSample && (S.attack = n.startSample, S.consumed = !1), S.consumed ||= a, "error" in e) throw Error(e.error);
				let t = e.voice;
				return {
					...t,
					identity: n.identity,
					startSample: t.startSample + r,
					offSample: t.offSample + r,
					endSample: t.endSample + r,
					automationSampleOffset: r
				};
			}
			let C = y();
			if (!C) {
				if (!c && !s) return;
				throw Error(Ir);
			}
			let w = m.get(x);
			if (w) {
				w.attack = n.startSample;
				return;
			}
			if (p.size >= Nr) return;
			let T = ++i, E = {
				key: x,
				attack: n.startSample
			};
			p.set(T, E), m.set(x, E);
			let ee = f.has(l) ? void 0 : {
				ir: e,
				automationTracks: t
			}, D = {
				id: T,
				programId: l,
				program: ee,
				input: {
					identity: n.identity,
					startSample: u,
					offSample: _,
					hardEndSample: b,
					note: n.note,
					velocity: n.velocity,
					sampleRate: n.sampleRate,
					parameterValues: n.parameterValues
				}
			};
			try {
				C.postMessage(D), ee && (f.size === 32 && f.delete(f.values().next().value), f.add(l));
			} catch {
				if (v(), c) throw Error(Ir);
			}
		},
		dispose() {
			s = !0, b();
		},
		reset: b
	};
}
//#endregion
//#region src/music/audioEngine.ts
var Rr = 25, zr = .4, Br = .08, Vr = .025, Hr = 400, Ur = 5, Wr = 5e3, Gr = 1e3, Kr = 128, qr = [100, 250], Jr = 256, Yr = 64, Xr = /* @__PURE__ */ new Set([
	"click",
	"pointerdown",
	"pointerup",
	"mousedown",
	"touchend",
	"keydown",
	"keyup"
]);
function Zr(e) {
	return e instanceof Event && e.isTrusted && Xr.has(e.type) && (typeof navigator > "u" || !navigator.userActivation || navigator.userActivation.isActive);
}
function Qr(e) {
	let t = null, n = null, r = !1, i = null, a = /* @__PURE__ */ new Map(), c, l = null, u = null, f = null, h = null, y = 1, b = "idle", x = "idle", S = null, C = nn, w = null, T = null, E = null, ee, D = !1, te = !1, O = 0, k = 0, ne, re, ae = 0, j = null, M = !1, N = /* @__PURE__ */ new Set(), P = !1, oe = -1, se = 0, ce = null, F = !1, le = null, ue = null, de = !1, I = Or, fe = /* @__PURE__ */ new Set(), pe = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map(), he = null, ge = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Map(), _e = /* @__PURE__ */ new Set(), xe = /* @__PURE__ */ new Set(), Ee = !1, Oe = 0, Ae = /* @__PURE__ */ new WeakMap(), je = Lr(() => X(), e.createPlanningWorker, (e) => {
		G("instrument-curve-worker", e);
	}), Me = Le(), Ne, Pe, z = rt(() => X()), V = dr(e.compiler, (e) => {
		e && l && Re(l, e), e && wt(), W(), j?.readinessDeadline != null && queueMicrotask(X);
	}, He), H = yr({
		output: () => l && u ? {
			context: l,
			destination: u
		} : null,
		patch: V.getCurrentPatch,
		worklet: () => x,
		timelinePlans: () => L.keys(),
		onReservationBudgetExceeded(e, t) {
			G("worklet-reservation-budget", `Instrument "${J(e)?.name ?? e}" audition could not fit in the AudioWorklet reservation budget.`, t ? {
				clipId: t,
				occurrence: 0,
				scoreId: "",
				noteId: ""
			} : void 0, 1, e);
		},
		onChanged() {
			de = !0, W();
		}
	});
	function Re(e, t) {
		try {
			en(e, t);
		} catch {}
	}
	function U() {
		return l ? Math.round(l.currentTime * l.sampleRate) : 0;
	}
	function W() {
		if (D) return;
		let e = U(), n = V.getStatuses(), r = [...pe.values()], i = t?.id ?? null, a = t?.generation ?? null, o = l?.sampleRate ?? null, s = [], c = 0, u = 0, d = 0;
		for (let t of L.values()) {
			if (t.plan.startSample > e || t.endSample <= e || (t.releaseSample <= e ? u++ : c++, (t.plan.rawWork !== null || (t.plan.worklets?.raw ?? 0) > 0) && d++, t.compositionId !== i || t.documentGeneration !== a)) continue;
			let { revision: n } = t;
			s.some((e) => e.clipId === n.clipId && e.instrumentId === n.instrumentId && e.patchDigest === n.patchDigest) || s.push(n);
		}
		let f = I.instrumentVoiceRevisions, p = f.length === s.length && s.every((e, t) => e.clipId === f[t].clipId && e.instrumentId === f[t].instrumentId && e.patchDigest === f[t].patchDigest), m = z.readReasons(), h = I.sampleReasons ?? {}, g = Object.keys(m), _ = g.length === Object.keys(h).length && g.every((e) => Object.prototype.hasOwnProperty.call(h, e) && m[e] === h[e]), v = z.readStates(), y = I.samplePreparation ?? [], S = v.length === y.length && v.every((e, t) => {
			let n = y[t];
			return e.instrumentId === n.instrumentId && e.assetId === n.assetId && e.zoneId === n.zoneId && e.phase === n.phase && e.error?.code === n.error?.code && e.error?.message === n.error?.message;
		}), C = j !== null, w = H.getCounts();
		if (!(i === I.compositionId && a === I.documentGeneration && C === I.starting && ce === I.startCancellation && o === I.sampleRate && b === I.context && x === I.worklet && w.active === I.audition.active && w.pending === I.audition.pending && c === I.voices.active && u === I.voices.retiring && d === I.voices.raw && O === I.voices.skipped && _ && S && p && n.length === I.instruments.length && n.every((e, t) => e === I.instruments[t]) && r.length === I.diagnostics.length && r.every((e, t) => e === I.diagnostics[t]))) {
			I = {
				compositionId: i,
				documentGeneration: a,
				starting: C,
				startCancellation: ce,
				sampleRate: o,
				context: b,
				worklet: x,
				voices: {
					active: c,
					retiring: u,
					raw: d,
					skipped: O
				},
				instruments: n,
				sampleReasons: _ ? I.sampleReasons : m,
				samplePreparation: S ? I.samplePreparation : v,
				instrumentVoiceRevisions: p ? f : s,
				diagnostics: r,
				audition: w
			};
			for (let e of fe) try {
				e();
			} catch {}
		}
	}
	function G(e, r, i, a = 1, o) {
		let s = i?.clipId ?? null, c = i?.noteId || null, l = JSON.stringify([
			e,
			s,
			c,
			o
		]), u = pe.get(l);
		!u && pe.size >= Yr && pe.delete(pe.keys().next().value), pe.set(l, {
			code: e,
			message: r,
			count: (u?.count ?? 0) + a,
			lastFrame: n?.frame ?? null,
			instrumentId: o ?? t?.placements.find((e) => e.clip.id === s)?.clip.instrumentId ?? null,
			placementId: s,
			noteId: c
		});
	}
	function K(e, t = !1) {
		let n = L.get(e);
		if (n) {
			L.delete(e), _e.delete(e), E?.cancel(e, t);
			try {
				n.graph.dispose();
			} catch {
				G("instrument-graph-dispose", "An Instrument voice could not cleanly disconnect.", e.identity);
			} finally {
				ze(n.releaseInput, e.identity);
			}
		}
	}
	function ze(e, t) {
		try {
			e();
		} catch {
			G("instrument-graph-dispose", "An Instrument mix input could not cleanly disconnect.", t);
		}
	}
	function q(e, t, n) {
		let r = Math.min(n, e.endSample), i = r <= U();
		if (e.plan.startSample >= r || i) {
			let t = i && e.plan.startSample <= r;
			t && E?.trackWorkletEnd(e.plan, r), K(e.plan, t);
			return;
		}
		r >= e.endSample || (e.graph.cut(t, r), e.releaseSample = Math.min(e.releaseSample, t), e.endSample = r, E?.trackWorkletEnd(e.plan, r));
	}
	function Be() {
		let e = U(), t = ye(l?.sampleRate ?? 0);
		k = e;
		let n = 0;
		for (let r of L.values()) q(r, e, r.plan.startSample <= e && n < ve.retiring ? e + t : e), L.has(r.plan) && (r.releaseSample = Math.min(r.releaseSample, e), _e.has(r.plan) || (k = Math.max(k, r.endSample)), n++);
		w = null, T = null, E = l ? ke(t, Se(l.sampleRate)) : null;
		for (let e of L.values()) E?.trackWorkletEnd(e.plan, e.endSample);
	}
	function Ve(e, t) {
		return e.frame + (t - e.sample) / e.sampleRate * e.fps * e.speed;
	}
	function He(e) {
		if (!n?.playing || n.speed <= 0 || !w || !t || !l || !t.placements.some((t) => t.clip.instrumentId === e)) return null;
		let r = Math.max(w.cursor, T?.cursor ?? 0, U()), i = t.fps * 60 / t.bpm, a = w;
		for (let e = 0; e < 3 && a; e++) {
			let t = a.clock.anchor, n = Math.max(r, t.sample), o = Math.ceil((Ve(t, n) + 1e-6) / i) * i, s = ln(t, o / t.fps);
			if (s >= r && s < a.end) return {
				frame: o,
				sample: s
			};
			if (a.wrapFrame === null) return {
				frame: Ve(t, a.end),
				sample: Math.max(r, a.end)
			};
			if (e > 0 && a.end >= r) return {
				frame: a.wrapFrame,
				sample: a.end
			};
			a = Ue({
				generation: a.clock.generation + 1,
				anchor: {
					...t,
					sample: a.end,
					frame: a.wrapFrame
				}
			});
		}
		return null;
	}
	function Ue(e) {
		if (!t || !n || !e.anchor) return null;
		let r = e.anchor, i = Dr(t, r.frame, n.loopRange), a = ln(r, i.endFrame / r.fps);
		return a <= r.sample ? null : {
			clock: e,
			end: a,
			endFrame: i.endFrame,
			cursor: r.sample,
			wrapFrame: i.wrapFrame,
			placements: /* @__PURE__ */ new Map(),
			automation: /* @__PURE__ */ new WeakMap(),
			repairs: /* @__PURE__ */ new Map()
		};
	}
	function We(e) {
		e !== C && (Be(), C = e, w = Ue(C));
	}
	function Ge(e, n) {
		let r = t;
		if (!r || e.speed <= 0) return !1;
		let i = e.frame + Vr * e.fps * e.speed;
		return r.placements.some((t) => {
			let { clip: a } = t;
			if (!$(t, r.durationFrames) || a.outFrame <= e.frame || a.inFrame > i) return !1;
			if (z.hasReady(a.instrumentId)) return !0;
			let s = J(a.instrumentId);
			if (s && o(s) && v(s)) return !0;
			let c = V.getPatch(a.instrumentId, n);
			return !!(c && (x === "ready" || !c.nodes.some(ie)));
		});
	}
	function Ke(e, r = 0) {
		if (!n) return;
		e === "play" ? S = null : e !== "tick" && e !== "dispose" && (S = {
			at: performance.now(),
			reason: e
		});
		let i = l?.state === "running" && (t?.placements.length || xe.size) ? l : null, a = i && !r ? Math.max(256, ye(i.sampleRate) + 1) / i.sampleRate : r, o = i && n.playing && (e !== "tick" || !C.anchor) && Ge(n, U()) ? Vr : 0, s = i && t?.placements.some(({ clip: e }) => It(e.automation?.tracks)) ? Br : 0, c = Math.max(a, o, s);
		try {
			We(cn(C, {
				...n,
				audio: i,
				leadSeconds: c
			}, e));
		} catch {
			C = {
				generation: C.generation,
				anchor: null
			}, Be(), G("invalid-instrument-timing", "Music playback timing is out of range.");
		}
	}
	function qe() {
		for (let e of N) e();
		N.clear(), oe = -1;
	}
	function Je(e, t) {
		if (!(!l || !u)) try {
			let n = pr(l, u, e, t, () => N.delete(n));
			N.add(n);
		} catch {}
	}
	function Xe(e) {
		let n = w?.clock.anchor;
		if (!P || !t || !w || !n || n.speed !== 1) return;
		let r = 60 / t.bpm;
		oe !== w.clock.generation && (oe = w.clock.generation, se = Math.ceil((n.frame / n.fps + Math.max(0, e - n.sample) / n.sampleRate) / r));
		let i = Math.min(w.end, e + Math.ceil(n.sampleRate * .12)), a = n.frame / n.fps + (e + Kr - n.sample) / n.sampleRate;
		se = Math.max(se, Math.ceil(a / r));
		for (let t = 0; t < 16; t++) {
			let t = ln(n, se * r);
			if (t >= i) break;
			t >= e + Kr && Je(t, se % 4 == 0), se++;
		}
	}
	function Ze(e) {
		(j || M) && (ce = e), j?.countIn && qe(), j = null, M = !1;
	}
	function et(e, r) {
		if (!D && !((j || M) && n && (r === "tick" || r === "seek" && e.frame === n.frame && e.fps === n.fps && e.speed === n.speed && e.loopRange?.startFrame === n.loopRange?.startFrame && e.loopRange?.endFrame === n.loopRange?.endFrame))) {
			if (r !== "tick" && r !== "play" && Dt(), r === "play" && (ce = null), n = e, r !== "tick" && wt(), r !== "tick" && r !== "play" && qe(), !l && t?.placements.length && e.playing && b === "idle" && (b = "awaiting-activation"), (!e.playing || e.speed <= 0 || r !== "tick" && r !== "wrap" && r !== "play") && V.advance(null), r === "tick" && e.playing && w && U() >= w.end && e.frame >= w.endFrame) Ke("bounds");
			else if (r === "play" && M && C.anchor?.frame === e.frame) M = !1;
			else if (r === "wrap" && T?.clock.anchor && U() < T.end && e.frame >= T.clock.anchor.frame && e.frame <= Math.floor(Ve(T.clock.anchor, U())) + 1) S = {
				at: performance.now(),
				reason: "wrap"
			}, C = T.clock, w = T, T = null;
			else {
				r !== "tick" && Ze(r);
				let e = C;
				if (Ke(r), r === "tick" && e === C) return;
			}
			X();
		}
	}
	function tt() {
		if (l?.state === "closed") {
			H.stopAll("unavailable"), l.removeEventListener("statechange", ot), l.removeEventListener("sinkchange", at);
			for (let e of L.keys()) K(e);
			me.clear(), he = null, nt(), l = null, Me.stopAll("unavailable", !0), z.clear(), x = "idle", ae = 0, clearTimeout(re), te = !1;
		}
		if (!(l || D)) try {
			l = e.createContext(), h = br(l), e.masterGain && (f = l.createGain(), f.gain.value = y, f.connect(h)), u = f ?? h, h.connect(l.destination), l.addEventListener("statechange", ot), l.addEventListener("sinkchange", at), b = l.state === "running" ? "running" : "awaiting-activation";
		} catch {
			b = "unavailable", G("audio-unavailable", "The audio output could not be opened."), nt(), l && l.close().catch(() => void 0), l = null;
		}
	}
	function nt() {
		f?.disconnect(), h?.disconnect(), f = null, h = null, u = null;
	}
	function at() {
		j?.countIn && n && et({
			...n,
			playing: !1
		}, "output"), qe(), V.advance(null), Ke("output"), X();
	}
	function ot() {
		if (!l || D) return;
		l.state === "running" ? Y() : (Me.stopAll("unavailable", !0), l.state === "closed" && z.clear());
		let e = l.state === "running" ? "running" : l.state === "closed" ? "unavailable" : b === "running" ? "suspended" : b;
		if (e !== b && (b = e, xe.size && Y(), e !== "running" && j?.countIn && n && et({
			...n,
			playing: !1
		}, "output"), e !== "running" && qe(), (e === "suspended" || e === "unavailable") && H.stopAll("unavailable"), V.advance(null), Ke("output"), e !== "running")) for (let e of L.keys()) K(e);
		x === "idle" && st(), X();
	}
	function st() {
		if (!l || x !== "idle") return;
		if (!e.loadWorklet) {
			x = "error";
			return;
		}
		let t = l;
		x = "loading", ae++;
		let n = () => {
			if (D || l !== t) return;
			let e = qr[ae - 1];
			if (e !== void 0) {
				re = setTimeout(() => {
					D || l !== t || t.state === "closed" || (x = "idle", st());
				}, e);
				return;
			}
			x = "error", G("worklet-unavailable", "Instrument AudioWorklet processing is unavailable."), X();
		};
		try {
			e.loadWorklet(t).then(() => {
				D || l !== t || (x = "ready", X());
			}, n);
		} catch {
			n();
		}
	}
	function ct() {
		if (tt(), l) {
			let e = l;
			if (r && e.state === "running" && Y(), (!te || e.state !== "running") && (te = !0, e.resume().then(() => {
				D || l !== e || (te = !1, ot());
			}, () => {
				D || l !== e || (te = !1, X());
			})), st(), t) {
				let { placements: n, durationFrames: r } = t, i = new Set(n.filter((e) => $(e, r)).map(({ clip: e }) => e.instrumentId)), a = U();
				for (let t of i) {
					let n = V.getPatch(t, a);
					n && Re(e, n);
					let r = V.getCurrentPatch(t);
					r.state === "ready" && r.ir !== n && Re(e, r.ir);
				}
			}
		}
	}
	function lt(e, i, a = !1, o = !1) {
		if (D || F || !t || e.speed <= 0) return !1;
		let { placements: s, durationFrames: c } = t, u = s.some((e) => $(e, c));
		if (o ? !s.length : !u && !(xe.size && e.speed === 1)) return !1;
		if (!l && !o && !u && xe.size && (Ee = !0), clearTimeout(ne), ct(), !l) return W(), !1;
		xe.size && !o && Y(), n = {
			...e,
			playing: !1
		}, ce = null;
		let d = performance.now(), f = r ? Wr : Hr;
		return j = {
			onStart: i,
			readinessDeadline: d + f,
			clockDeadline: d + (r ? f : 0) + Gr,
			countIn: a
		}, X(), !0;
	}
	function ut() {
		if (j?.readinessDeadline == null || !n || !t) return;
		let { frame: e, fps: i, speed: a } = n, s = t, c = j.countIn ? 240 / s.bpm : 0, u = l?.state === "running" ? cn(C, {
			...n,
			playing: !0,
			audio: l,
			leadSeconds: Math.max(rn("play", !0, !0), Ge(n, U()) ? Vr : 0) + c
		}, "play") : null, d = u && Ue(u), f = u?.anchor, m = f ? ln(f, e / i + Hr / 1e3 * a) : 0, h = d && d.end < m ? Vt(d) : null;
		if (r && d && f) {
			let e = f.sample + Math.ceil(Ur * f.sampleRate);
			Ft([d, d.end < e ? Vt(d) : null], f.sample, e);
		}
		let _ = (e, { score: t, clip: n }) => {
			if (!e) return !1;
			let r = e.clock.anchor;
			return p(t, n, {
				fps: i,
				bpm: s.bpm,
				sampleRate: r.sampleRate
			}, r.sample, Math.min(e.end, m), (e) => ln(r, e));
		}, v = u && (!r || !z.hasPendingNeededZones()) && !s.placements.some((e) => {
			if (!$(e, s.durationFrames) || !_(d, e) && !_(h, e)) return !1;
			let t = e.clip.instrumentId, n = J(t);
			if (n && o(n)) return z.isPending(t);
			if (g(n)) return !1;
			let r = V.getPatch(t, U());
			return r ? (x === "idle" || x === "loading") && r.nodes.some(ie) ? !0 : [d, h].some((t) => t && Ct(t, e, t.clock.anchor.sample, m) < m) : V.getCurrentPatch(t).state === "pending";
		});
		if (!(!v && (l?.state === "running" || te) && performance.now() < j.readinessDeadline)) {
			if (j.countIn) {
				if (!u?.anchor || !d) {
					Ze("audio-clock-stalled");
					return;
				}
				j.clickSamples = fr(u.anchor.sample, u.anchor.sampleRate, s.bpm);
				for (let [e, t] of j.clickSamples.entries()) Je(t, e === 0);
				j.clockDeadline = performance.now() + c * 1e3 + Gr;
			}
			j.readinessDeadline = null, r && !j.countIn && (j.clockDeadline = performance.now() + Gr), n = {
				...n,
				playing: !0
			}, u && (v || j.countIn) ? We(u) : Ke("play");
		}
	}
	function J(e) {
		return t?.availableInstruments?.get(e) ?? t?.instruments.find((t) => t.id === e);
	}
	function Y(e = !1) {
		if (!t) return;
		de = !1;
		let { placements: n, durationFrames: r, generation: i, selectedInstrumentIds: a } = t, s = /* @__PURE__ */ new Map();
		for (let e of n) {
			let t = e.clip.instrumentId, n = J(t);
			n && (o(n) || $(e, r)) && s.set(t, n);
		}
		let c = H.getInstrumentIds();
		for (let e of a ?? []) c.add(e);
		if (l?.state === "running") for (let e of xe) c.add(e);
		le && c.add(le), ue && c.add(ue);
		for (let e of c) {
			let t = J(e);
			t && s.set(e, t);
		}
		V.setSources([...s.values()], i, e), z.sync([...s.values()], t.sampleSources, l);
		let u = Ne && (Pe ? z.zone(Ne, Pe)?.lease : z.get(Ne));
		Me.reconcile(u || void 0, "scope-changed");
	}
	function dt(e, n = "editor") {
		return D || !t || e !== null && !J(e) ? !1 : (n === "mcp" ? ue = e : le = e, Y(), !0);
	}
	function ft(t) {
		return (e.isTrustedGesture ?? Zr)(t) ? D ? {
			ok: !1,
			reason: "disposed"
		} : F ? {
			ok: !1,
			reason: "exporting"
		} : (ct(), Ee = !1, W(), l ? {
			ok: !0,
			state: l.state === "running" ? "running" : "requested"
		} : {
			ok: !1,
			reason: "unavailable"
		}) : {
			ok: !1,
			reason: "untrusted-gesture"
		};
	}
	function pt(e, t) {
		let n = J(e);
		if (!n || !o(n)) return {
			ok: !1,
			reason: "unavailable"
		};
		let r = ft(t);
		return r.ok ? (dt(e), v(n) && (i = e), X(), r) : r;
	}
	function mt({ instrumentId: n, gesture: r, note: i, velocity: a }) {
		if (!(e.isTrustedGesture ?? Zr)(r)) return B("untrusted-gesture", "Use the Sample audition button to play audio.");
		if (D || !t) return B("unavailable", "Sample audition is unavailable.");
		if (F) return B("exporting", "Sample audition is unavailable during export.");
		let s = J(n);
		if (!s || !o(s)) return B("instrument-missing", "The Sample Instrument is unavailable.");
		if (!t.selectedInstrumentIds?.includes(n)) return B("scope-changed", "The selected Sample Instrument changed.");
		if ((i !== void 0 || a !== void 0) && (i === void 0 || !Number.isInteger(i) || i < 0 || i > 127 || a === void 0 || !Number.isInteger(a) || a < 1 || a > 127)) return B("invalid-settings", "Choose a MIDI note (0–127) and velocity (1–127).");
		if (v(s)) {
			if (i === void 0 || a === void 0) return B("invalid-settings", "Choose an audition note and velocity.");
			let e = _(s.sample, i, a);
			if (!e) return B("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let t = z.zone(n, e.id);
			if (l?.state !== "running" || !u || !t?.lease || !t.sample) return B("not-ready", t?.issue?.message ?? "Use Prepare before auditioning this Zone.");
			let r = Me.play(l, u, s.id, t.sample, t.lease, i, a);
			return r.ok && (Ne = n, Pe = e.id), r;
		}
		let c = z.get(n);
		if (l?.state !== "running" || !u || !c) return B("not-ready", z.reason(n) ?? "Prepare the Sample audio before auditioning.");
		let d = i !== void 0 && a !== void 0 ? Me.play(l, u, s.id, {
			settings: s.sample,
			info: c.info,
			buffer: c.buffer
		}, c, i, a) : Me.start(l, u, s, c);
		return d.ok && (Ne = n, Pe = void 0), d;
	}
	function ht(e) {
		return t?.placements.find((t) => t.clip.id === e)?.clip;
	}
	function gt(t, r) {
		let { instrumentId: i, clipId: a, pitch: o, velocity: s } = t;
		if (r !== "prepared" && !(e.isTrustedGesture ?? Zr)(r.gesture)) return {
			ok: !1,
			reason: "untrusted-gesture"
		};
		if (D) return {
			ok: !1,
			reason: "disposed"
		};
		if (F) return {
			ok: !1,
			reason: "exporting"
		};
		let c = J(i);
		if (!c) return {
			ok: !1,
			reason: "instrument-missing"
		};
		let u = g(c);
		if (u) return G("sample-playback-unavailable", u, void 0, 1, i), {
			ok: !1,
			reason: "not-ready"
		};
		let d = a === void 0 ? void 0 : ht(a);
		if (a !== void 0 && d?.instrumentId !== i) return {
			ok: !1,
			reason: "scope-changed"
		};
		if (!Number.isInteger(o) || o < 0 || o > 127 || !Number.isInteger(s) || s < 1 || s > 127) return {
			ok: !1,
			reason: "invalid-note"
		};
		if (r !== "prepared") {
			let e = ft(r.gesture);
			if (!e.ok) return e;
		} else if (l?.state !== "running") return {
			ok: !1,
			reason: "not-ready"
		};
		let f = H.noteOn({
			instrumentId: i,
			clipId: a,
			pitch: o,
			velocity: s,
			reportSchedule: r === "prepared",
			automation: d?.automation,
			automationFrame: d ? (n?.frame ?? d.inFrame) - d.inFrame : void 0
		});
		return f.ok && (Y(), X()), f;
	}
	function _t(e) {
		D || e === F || (F = e, wt(), V.setCompilationPaused(e), e && (Me.stopAll("scope-changed"), Dt(), n && (j || M) && et({
			...n,
			playing: !1
		}, "export"), H.stopAll("exporting"), Y()));
	}
	function vt(e, s) {
		if (D) return;
		let u = t, f = u?.generation !== e.generation, p = f || u?.id !== e.id;
		if (Ne) {
			let t = J(Ne)?.sample, n = e.availableInstruments?.get(Ne) ?? e.instruments.find((e) => e.id === Ne);
			(p || !e.selectedInstrumentIds?.includes(Ne) || n?.sample !== t) && (Me.stopAll("scope-changed", f), Ne = void 0, Pe = void 0);
		}
		let m = u?.placements.length !== e.placements.length || e.placements.some((e, t) => {
			let n = u?.placements[t];
			return e.clip !== n?.clip || e.score !== n.score || e.gain > 0 != n.gain > 0;
		});
		p || m ? Dt(!0) : e.placements.some((e, t) => e.gain !== u?.placements[t].gain) && Dt(), p && u && Ot([]), e.placements.length && (Ee = !1), (!j || p) && (n = s), p && (H.stopAll("scope-changed"), le = null, i = null, c = void 0, ue = null, pe.clear(), O = 0, Ze(f ? "document" : "composition"), f || V.advance(null));
		let h = /* @__PURE__ */ new Map();
		for (let { clip: t } of e.placements) {
			let e = J(t.instrumentId);
			e && o(e) && h.set(e.id, z.key(e.id));
		}
		if (f) {
			for (let e of L.keys()) "sample" in e && K(e);
			z.clear();
		}
		t = e, r = e.placements.some(({ clip: e }) => {
			let t = J(e.instrumentId);
			return t && o(t) && v(t);
		});
		let g = r && e.placements.some(({ clip: e }) => {
			let t = J(e.instrumentId);
			return t && o(t) && v(t) && t.sample !== (u?.availableInstruments?.get(t.id) ?? u?.instruments.find((e) => e.id === t.id))?.sample;
		});
		if (r && (p || m || g || u?.bpm !== e.bpm || u?.fps !== e.fps || u?.durationFrames !== e.durationFrames)) {
			a = /* @__PURE__ */ new Map();
			for (let t of e.placements) {
				if (!$(t, e.durationFrames)) continue;
				let n = J(t.clip.instrumentId);
				if (!n || !o(n) || !v(n)) continue;
				let { score: r, clip: i } = t, s = Math.min(i.outFrame, e.durationFrames) - i.inFrame, c = i.scoreOffsetTicks + s / e.fps * e.bpm * r.ticksPerBeat / 60, l = a.get(n) ?? /* @__PURE__ */ new Set();
				for (let e of r.notes) {
					if (e.start < i.scoreOffsetTicks || e.start >= c) continue;
					let t = _(n.sample, e.pitch, e.velocity);
					if (t && l.add(t), l.size === n.sample.zones.length) break;
				}
				a.set(n, l);
			}
		} else r || (a.size && z.prepareZones(/* @__PURE__ */ new Map()), a.clear());
		ge = new Map(e.placements.map((e) => [e.clip.id, e.route])), p && je.reset(), wt(), H.stopMissing((e, t) => t === void 0 ? J(e) !== void 0 : ht(t)?.instrumentId === e), Y(p);
		let y = !p && e.placements.some(({ clip: t }) => {
			let n = u?.availableInstruments?.get(t.instrumentId) ?? u?.instruments.find((e) => e.id === t.instrumentId), r = J(t.instrumentId);
			return !r || !o(r) ? !1 : v(r) ? !n || !o(n) || !v(n) || r.sample !== n.sample && JSON.stringify(r.sample) !== JSON.stringify(n.sample) || u?.sampleSources !== e.sampleSources && r.sample.zones.some((t) => {
				let i = Ye(n, t, u?.sampleSources), a = Ye(r, t, e.sampleSources);
				return i.source?.key !== a.source?.key;
			}) : r.sample !== n?.sample || h.get(r.id) !== z.key(r.id);
		});
		if (e.nestedUnsupported) [...pe.values()].some((e) => e.code === "unsupported-nested-instrument") || G("unsupported-nested-instrument", "Instrument Clips in nested compositions are silent.");
		else for (let [e, t] of pe) t.code === "unsupported-nested-instrument" && pe.delete(e);
		s.playing && !l && e.placements.length && (b = "awaiting-activation"), p || y || u?.fps !== e.fps || u?.bpm !== e.bpm || u?.durationFrames !== e.durationFrames || !Er(u?.cues, e.cues) || !!u?.placements.length != !!e.placements.length ? (j && (Ze("bounds"), n = s, Y()), V.advance(null), Ke(p ? "composition" : "bounds")) : u && Nt(u.placements, e.placements), p && (he = null);
		for (let [e, t] of me) {
			let n = ge.get(e);
			p || !n ? me.delete(e) : d(t.route, n) || (t.clip.update(n), t.route = n);
		}
		!e.placements.length && !l && (b = "idle"), X();
	}
	function yt(e, t) {
		let n = me.get(e);
		if (!n) {
			he ??= Cr(l, u);
			let r = ge.get(e) ?? t;
			n = {
				clip: he.addClip(r),
				route: r,
				count: 0
			}, me.set(e, n);
		}
		let r = n, i = r.clip.mix.add();
		return r.count++, {
			node: i.node,
			release() {
				try {
					i.dispose();
				} finally {
					--r.count === 0 && (me.get(e) === r && me.delete(e), r.clip.dispose());
				}
			}
		};
	}
	function bt(e, n) {
		let { clip: r, score: i } = n, a = e.placements.get(r.id);
		if (a) return a;
		let o = e.clock.anchor;
		try {
			let n = s(i, r, {
				fps: o.fps,
				bpm: t.bpm,
				sampleRate: o.sampleRate
			}, (e) => ln(o, e));
			return e.placements.set(r.id, n), n;
		} catch {
			return G("invalid-instrument-timing", "An Instrument Clip has invalid timing."), null;
		}
	}
	function xt(e, t, n) {
		if (!It(t.automation?.tracks)) return;
		let { frame: r, fps: i, sampleRate: a, speed: o } = e.clock.anchor, s = `${r}:${i}:${a}:${o}`, c = Ae.get(t);
		c || Ae.set(t, c = /* @__PURE__ */ new Map());
		let l = c.get(s);
		if (!l) {
			let e = {
				frame: r,
				fps: i,
				sampleRate: a,
				speed: o,
				sample: 0
			}, n = Rt(t, (t) => ln(e, t / i));
			c.size === 4 && c.delete(c.keys().next().value), c.set(s, l = {
				tracks: n,
				patches: /* @__PURE__ */ new WeakMap()
			});
		}
		return l.patches.has(n) || l.patches.set(n, zt(n, l.tracks, () => void 0) ?? null), l.patches.get(n) ?? void 0;
	}
	function St(e, t, n, r) {
		let i = xt(e, t.clip, n), a = e.clock.anchor.sample;
		if (!i) return null;
		let o = Jt(r.startSample, r.offSample, r.hardEndSample, qt(n, r.sampleRate));
		return Lt(i, r.startSample - a, o.endSample - a) ? {
			tracks: i,
			origin: a
		} : null;
	}
	function Ct(e, t, n, r) {
		let { clip: i, score: a } = t;
		if (!It(i.automation?.tracks)) return r;
		let o = bt(e, t);
		if (!o) return r;
		let s = Math.min(e.end, o.endSample), c = e.clock.anchor.sampleRate, l = r;
		for (let u of jr(o.notes, n, Math.min(s, r), !0)) {
			let n = V.getPatch(i.instrumentId, u.startSample);
			if (!n) continue;
			let r = {
				identity: {
					occurrence: e.clock.generation,
					clipId: i.id,
					scoreId: a.id,
					noteId: u.noteId
				},
				note: u.pitch,
				velocity: u.velocity,
				startSample: u.startSample,
				offSample: Math.min(u.offSample, s),
				hardEndSample: s,
				sampleRate: c,
				parameterValues: i.automation?.values
			};
			try {
				let i = St(e, t, n, r);
				i && !je.plan(n, i.tracks, r, i.origin) && (l = Math.min(l, u.startSample));
			} catch {}
		}
		return l;
	}
	function wt() {
		if (clearTimeout(ne), D || F || !t || !n || n.playing || j || n.speed <= 0) return;
		let r = l?.sampleRate ?? e.preferredSampleRate;
		!r || !t.placements.some(({ clip: e }) => It(e.automation?.tracks)) || (ne = setTimeout(() => {
			Z(() => {
				if (D || F || !t || !n || n.playing || j) return;
				let { frame: e, fps: i, speed: a } = n, o = Ue({
					generation: C.generation + 1,
					anchor: {
						frame: e,
						fps: i,
						speed: a,
						sampleRate: r,
						sample: 0
					}
				});
				if (!o) return;
				je.warm();
				let s = Math.ceil(zr * r), c = o.end < s ? Vt(o) : null;
				for (let e of [o, c]) if (e) for (let n of t.placements) $(n, t.durationFrames) && Ct(e, n, e.cursor, s);
			}, void 0);
		}, 0));
	}
	function Tt(n, r, i, a, s, c, l) {
		if (!t || !$(r, t.durationFrames)) return [];
		let { clip: u, score: d } = r, f = {
			occurrence: n.clock.generation,
			clipId: u.id,
			scoreId: d.id
		}, p = J(u.instrumentId);
		if (p && o(p)) {
			let e = z.get(p.id);
			if (!e && !v(p)) return Ar(i, a, s) && G("sample-playback-unavailable", z.reason(p.id) ?? "Sample audio unavailable.", {
				...f,
				noteId: ""
			}, 1, p.id), [];
			let t = [], n = JSON.stringify(p.sample);
			for (let r of jr(i, a, Math.min(s, c), !1)) {
				let i = {
					...f,
					noteId: r.noteId,
					origin: r.origin,
					sequence: r.sequence
				}, a;
				try {
					let o, s;
					if (v(p)) {
						let e = _(p.sample, r.pitch, r.velocity);
						if (!e) {
							G("sample-zone-unassigned", `No Sample Zone covers MIDI note ${r.pitch} at velocity ${r.velocity}.`, i, 1, p.id);
							continue;
						}
						a = $e(p, e);
						let t = z.zone(p.id, e.id);
						if (!t?.sample || !t.lease) {
							G("sample-playback-unavailable", t?.issue?.message ?? `${a} is preparing audio.`, i, 1, p.id);
							continue;
						}
						s = t.sample, o = t.lease;
					} else s = {
						settings: p.sample,
						info: e.info,
						buffer: e.buffer
					};
					let l = Fe(s, i, r, c);
					t.push({
						...l,
						hardEnd: c,
						settingsDigest: n,
						oneShot: p.sample.mode === "one-shot",
						zoneLease: o
					});
				} catch (e) {
					let t = e instanceof Error ? e.message : "Invalid Sample voice.";
					G("sample-voice-plan", a ? `${a}: ${t}` : t, i, 1, p.id);
				}
			}
			return t;
		}
		let m = g(p);
		if (m) return Ar(i, a, s) && G("sample-playback-unavailable", m, {
			...f,
			noteId: ""
		}, 1, u.instrumentId), [];
		if (u.automation?.tracks && !n.automation.has(u)) {
			let e = n.clock.anchor;
			try {
				n.automation.set(u, Rt(u, (t) => ln(e, t / e.fps)));
			} catch (e) {
				return G("invalid-instrument-automation", e instanceof Error ? e.message : "Invalid Instrument automation timing.", {
					...f,
					noteId: ""
				}), [];
			}
		}
		return Mr(i, {
			identity: f,
			start: a,
			end: s,
			hardEndSample: c,
			sampleRate: n.clock.anchor.sampleRate,
			parameterValues: u.automation?.values,
			automationTracks: n.automation.get(u),
			onUnsupportedAutomation: (e) => G("unsupported-instrument-automation", e, {
				...f,
				noteId: ""
			}),
			onPendingVoice: l,
			resolveVoice(e, t) {
				let i = St(n, r, e, t);
				return i ? (zt(e, t.automationTracks, t.onUnsupportedAutomation), je.plan(e, i.tracks, t, i.origin, !0)) : pn(e, t);
			},
			getPatch: (t) => {
				let r = V.getPatch(u.instrumentId, t);
				return !r || x !== "ready" && r.nodes.some(ie) ? (O++, G(r ? e.loadWorklet ? x === "error" ? "instrument-worklet-unavailable" : "instrument-worklet-pending" : "instrument-worklet-unsupported" : "instrument-patch-pending", r ? e.loadWorklet ? x === "error" ? "This Instrument needs AudioWorklet processing, which could not be loaded." : "The Instrument AudioWorklet was not ready in time to play a note." : "This host supports standard Instrument nodes only." : "An Instrument patch was not ready in time to play a note.", {
					occurrence: n.clock.generation,
					clipId: u.id,
					scoreId: d.id,
					noteId: ""
				}), null) : r;
			},
			onInvalidNote: (e, t) => G("invalid-instrument-note", t instanceof Error ? t.message : "The Instrument note is invalid.", e)
		});
	}
	function Et(e, { id: n, instrumentId: r }, i) {
		let a = V.getScheduledPatch(r, e.startSample);
		if (!t || !a && !("sample" in e)) return !1;
		if (e.startSample < U() + Kr) return O++, G("late-note", "An Instrument note arrived too late to schedule.", e.identity), !1;
		if (L.size >= Jr) return O++, G("reservation-budget", "An Instrument note was skipped because too many voices were reserved.", e.identity), !1;
		if (R(e)) {
			let t = [...L.keys(), e], n = we(t).count, r = H.yieldWorkletsToTimeline(n);
			if (r > A.scheduledNodes && (r > n || t.some((e) => e.worklets))) return O++, G("worklet-reservation-invariant", "Instrument AudioWorklet reservation invariant violated: too many processors are still mounted.", e.identity), !1;
		}
		let o, s;
		try {
			"sample" in e && (s = e.zoneLease?.retain()), o = yt(n, i);
			let c = "sample" in e ? {
				...Ie(l, o.node, e.buffer, e.sample, 0, 0),
				extendAutomation() {},
				hasPendingWorkletTerminals: () => !1
			} : mn(l, e, o.node, (t) => {
				K(e), G(t, t.startsWith("raw-") ? "A raw Instrument voice stopped because processing failed." : fn(t), e.identity), W();
			}, void 0, Math.max(e.startSample, U() + Math.ceil(be * l.sampleRate))), u = o.release;
			return L.set(e, {
				plan: e,
				graph: c,
				releaseInput() {
					try {
						u();
					} finally {
						s?.release();
					}
				},
				releaseSample: e.offSample,
				endSample: e.endSample,
				revision: {
					clipId: n,
					instrumentId: r,
					patchDigest: "sample" in e ? e.settingsDigest : a.digest
				},
				compositionId: t.id,
				documentGeneration: t.generation
			}), H.makeRoomForTimeline(), !0;
		} catch {
			return L.has(e) ? K(e) : (s?.release(), o && ze(o.release, e.identity)), G("instrument-graph-error", "An Instrument voice could not be created.", e.identity), !1;
		}
	}
	function Dt(e = !1) {
		if (!_e.size) return;
		let t = U(), n = [...L.values()].filter((e) => e.releaseSample <= t && e.endSample > t).length;
		for (let r of _e) {
			let i = L.get(r);
			if (!i) continue;
			if (e && R(r)) {
				K(r);
				continue;
			}
			let a = r.startSample <= t && (i.releaseSample <= t || n < ve.retiring), o = a ? t + ye(l?.sampleRate ?? 0) : t;
			a && i.releaseSample > t && n++, q(i, t, o);
		}
	}
	function Ot(e) {
		let t = new Set(e);
		if (!(xe.size === t.size && [...t].every((e) => xe.has(e)))) {
			if (Dt(), xe = t, !t.size && Ee && l) {
				Ee = !1, Ze("composition"), Be();
				for (let e of _e) K(e);
				l.removeEventListener("statechange", ot), l.removeEventListener("sinkchange", at), nt();
				let e = l;
				Me.stopAll("unavailable", !0), l = null, he = null, b = "idle", x = "idle", clearTimeout(re), ae = 0, e.close().catch(() => void 0);
			}
			Y(), W();
		}
	}
	function kt(e) {
		let r = w, i = r?.clock.anchor;
		if (D || F || l?.state !== "running" || !E || !t || !n?.playing || n.speed !== 1 || !r || !i || e.frame < i.frame || e.frame >= r.endFrame || !xe.has(e.instrumentId)) return !1;
		let a = U(), o = Math.min(r.end, ln(i, e.outFrame / i.fps)), s = it(e.note, t.bpm, i.sampleRate, ln(i, e.frame / i.fps), a + 256, o);
		if (!s || s.start >= r.end) return !1;
		let c = V.getPatch(e.instrumentId, s.start);
		if (!c || x !== "ready" && c.nodes.some(ie)) return !1;
		let u = pn(c, {
			identity: {
				occurrence: r.clock.generation,
				clipId: "trial:" + e.placementId + ":" + e.route.layer.id,
				noteId: String(++Oe),
				scoreId: ""
			},
			note: e.note.note,
			velocity: e.note.vel,
			startSample: s.start,
			offSample: s.end,
			hardEndSample: o,
			sampleRate: i.sampleRate
		}), d = u.endSample + (R(u) ? Ce(Se(i.sampleRate)) : 0);
		if (d > r.end && r.wrapFrame !== null || t.placements.some((e) => {
			if (!$(e, t.durationFrames)) return !1;
			let n = bt(r, e);
			return !n || Ar(n.notes, Math.max(r.cursor, u.startSample), d) > 0;
		})) return !1;
		let f = [..._e].flatMap((e) => {
			let t = L.get(e);
			return t && e.startSample < u.endSample && t.endSample > u.startSample ? [t] : [];
		});
		return [u.startSample, ...f.map((e) => Math.max(u.startSample, e.plan.startSample))].some((e) => f.filter((t) => t.plan.startSample <= e && e < t.endSample).length >= m.liveVoices) || !At(u.startSample, u.offSample, u.endSample, u) || !E.workletReservationFits(u) || !Et(u, {
			id: u.identity.clipId,
			instrumentId: e.instrumentId
		}, e.route) ? !1 : (_e.add(u), E.trackWorkletEnd(u, u.endSample), s.delayedSamples && (G("live-trigger-delayed", "Live trigger moved to a safe audio sample.", {
			...u.identity,
			noteId: ""
		}), e.onDelay?.(s.delayedSamples)), X(), !0);
	}
	function At(e, t, n, r, i) {
		let a = [...L.values()].filter((t) => t.plan !== i && t.plan.startSample < n && t.endSample > e);
		return [
			e,
			t,
			...a.flatMap((e) => [e.plan.startSample, e.releaseSample])
		].every((i) => {
			if (i < e || i >= n) return !0;
			let o = Number(i < t), s = Number(i >= t), c = [r];
			for (let e of a) i < e.plan.startSample || i >= e.endSample || (i < e.releaseSample ? o++ : s++, c.push(e.plan));
			return o <= ve.active && s <= ve.retiring && !Te(we(c));
		});
	}
	function jt(e, t, n = !1) {
		return e !== void 0 && t !== void 0 && e.startSample === t.startSample && (n || e.offSample === t.offSample) && e.pitch === t.pitch && e.velocity === t.velocity;
	}
	function Mt(e, t) {
		return e.score === t.score && e.clip.inFrame === t.clip.inFrame && e.clip.outFrame === t.clip.outFrame && e.clip.scoreOffsetTicks === t.clip.scoreOffsetTicks;
	}
	function Nt(e, n) {
		if (!w || !E || !l || !t) return;
		let r = t.durationFrames, i = new Map(e.filter((e) => $(e, r)).map((e) => [e.clip.id, e])), a = new Map(n.filter((e) => $(e, r)).map((e) => [e.clip.id, e])), o = [.../* @__PURE__ */ new Set([...i.keys(), ...a.keys()])].filter((e) => {
			let t = i.get(e), n = a.get(e);
			return !t || !n || !Mt(t, n) || t.clip.instrumentId !== n.clip.instrumentId || t.clip.automation !== n.clip.automation;
		});
		if (!o.length) return;
		let s = U(), c = Math.max(s + Kr, k), u = ye(l.sampleRate);
		for (let e of [w, T]) if (e) for (let t of o) {
			let n = e.repairs.get(t);
			e.repairs.delete(t);
			let r = i.get(t), o = a.get(t), l = e.placements.get(t);
			(!r || !o || !Mt(r, o)) && e.placements.delete(t);
			let d = o ? bt(e, o) : null, f = r?.clip.instrumentId === o?.clip.instrumentId && r?.score.id === o?.score.id, p = r?.clip.automation !== o?.clip.automation, m = new Map(l?.notes.map((e) => [e.noteId, e])), h = new Map(d?.notes.map((e) => [e.noteId, e])), g = Math.min(e.end, d?.endSample ?? 0), _ = /* @__PURE__ */ new Set();
			for (let n of L.values()) {
				let r = n.plan, i = r.identity;
				if (i.occurrence !== e.clock.generation || i.clipId !== t) continue;
				let a = h.get(i.noteId);
				if ("sample" in r && a && f && r.hardEnd === g && jt(m.get(i.noteId), a, r.oneShot)) {
					_.add(i.noteId);
					continue;
				}
				if (!("sample" in r) && a && g > r.startSample && f && (!p || r.startSample < c) && jt(m.get(i.noteId), a, r.oneShotSamples !== void 0)) {
					let e = Jt(r.startSample, a.offSample, g, r);
					if (r.offSample === e.offSample && r.endSample === e.endSample && r.boundaryFade === e.boundaryFade) {
						_.add(i.noteId);
						continue;
					}
				}
				n.plan.startSample >= s || !At(s, s, s + u, r, r) ? K(r) : q(n, s, s + u);
			}
			if (!o || !d || c >= e.cursor) continue;
			let v = Math.min(e.cursor, g);
			if (c >= v) continue;
			let y = Math.min(e.end, l?.endSample ?? 0), b = new Set(n?.notes.map((e) => e.noteId)), x = [...jr(d.notes, c, v, It(o.clip.automation?.tracks))].filter((e) => !_.has(e.noteId) && (b.has(e.noteId) || !f || p || y !== g || !jt(m.get(e.noteId), e)));
			x.length && e.repairs.set(t, {
				placement: o,
				notes: x,
				hardEnd: g,
				until: v
			});
		}
		E.restore([...L.values()].filter((e) => !_e.has(e.plan)));
	}
	function Pt(e) {
		if (!E) return;
		let t = [];
		for (let n of [w, T]) if (n) for (let [r, i] of n.repairs) {
			let { placement: a, notes: o, hardEnd: s, until: c } = i, l = Ar(o, 0, e);
			l && (O += l, G("late-note", "Edited Instrument notes could not be replanned before their attack.", {
				occurrence: n.clock.generation,
				clipId: r,
				scoreId: a.score.id,
				noteId: ""
			}, l));
			let u = /* @__PURE__ */ new Set();
			if (e < c) for (let r of Tt(n, a, o, e, c, s, (e) => u.add(e.noteId))) t.push({
				voice: r,
				placement: a
			});
			u.size ? i.notes = o.filter((e) => u.has(e.noteId)) : n.repairs.delete(r);
		}
		for (let { voice: e, placement: n } of t.sort((e, t) => De(e.voice, t.voice))) {
			if (_e.size && (!E.workletReservationFits(e) || !At(e.startSample, e.offSample, e.endSample, e))) for (let e of _e) K(e);
			E.workletReservationFits(e) ? At(e.startSample, e.offSample, e.endSample, e) ? Et(e, n.clip, n.route) && E.trackWorkletEnd(e, e.endSample) : (O++, G("edit-voice-budget", "An edited note could not fit with already scheduled voices.", e.identity)) : (O++, G("worklet-reservation-budget", "An Instrument note was skipped because its AudioWorklet reservation budget was full.", e.identity));
		}
		t.length && E.restore([...L.values()].filter((e) => !_e.has(e.plan)));
	}
	function Ft(e, n, r) {
		if (!t || !l) return;
		let i = /* @__PURE__ */ new Map();
		for (let a of t.placements) {
			if (!$(a, t.durationFrames)) continue;
			let s = J(a.clip.instrumentId);
			if (!(!s || !o(s) || !v(s))) for (let t of e) {
				if (!t) continue;
				let e = Math.max(n, t.clock.anchor.sample), o = Math.min(r, t.end);
				if (e >= o) continue;
				let c = bt(t, a);
				if (c) for (let t of jr(c.notes, e, o, !1)) {
					let e = _(s.sample, t.pitch, t.velocity);
					if (!e) continue;
					let n = i.get(s) ?? /* @__PURE__ */ new Set();
					n.add(e), i.set(s, n);
				}
			}
		}
		z.prepareZones(i, a);
	}
	function Bt(e, n, r) {
		if (!t || !l || !E || e.cursor >= e.end) return;
		let i = Math.min(e.end, r), a = Math.max(n + Kr, e.cursor), o = Math.max(a, k), s = [], c = new Map(t.placements.map((e) => [e.clip.id, e])), u = Math.min(e.end, n + Math.ceil(zr * l.sampleRate));
		for (let n of c.values()) $(n, t.durationFrames) && (i = Math.min(i, Ct(e, n, o, u)));
		if (i <= e.cursor) return;
		for (let n of c.values()) {
			let { clip: r, score: c } = n;
			if (!$(n, t.durationFrames)) continue;
			let l = bt(e, n);
			if (!l) continue;
			let u = Ar(l.notes, e.cursor, Math.min(i, a));
			u > 0 && (O += u, G("late-note", "Instrument notes arrived too late to schedule.", {
				occurrence: e.clock.generation,
				clipId: r.id,
				scoreId: c.id,
				noteId: ""
			}, u));
			let d = Ar(l.notes, a, Math.min(i, o));
			if (d > 0 && (O += d, G("retiring-generation", "Instrument notes were skipped while the previous transport was fading.", {
				occurrence: e.clock.generation,
				clipId: r.id,
				scoreId: c.id,
				noteId: ""
			}, d)), !(o >= i || l.endSample <= o || l.startSample >= i)) for (let t of Tt(e, n, l.notes, o, i, Math.min(l.endSample, e.end))) s.push(t);
		}
		let d = E.schedule(s, i, (e) => {
			let t = c.get(e.identity.clipId);
			return Et(e, t.clip, t.route);
		});
		for (let e of d) if (e.type === "skip") {
			O++;
			let t = e.reason === "worklet-reservation-budget" ? "AudioWorklet reservation" : e.reason === "worklet-budget" ? "AudioWorklet" : "voice";
			G(e.reason, `An Instrument note was skipped because its ${t} budget was full.`, e.voice.identity);
		} else if (e.type === "cut") {
			let t = L.get(e.voice);
			t && q(t, e.startSample, e.endSample);
		}
		e.cursor = i;
	}
	function X() {
		Z(Ht, void 0);
	}
	function Vt(e) {
		if (e.wrapFrame === null) return null;
		let t = e.clock.anchor;
		return Ue({
			generation: e.clock.generation + 1,
			anchor: {
				...t,
				frame: e.wrapFrame,
				sample: e.end
			}
		});
	}
	function Ht() {
		if (clearTimeout(ee), D) return;
		if (ut(), i !== null) {
			let e = J(i);
			(!e || !o(e) || !v(e) || z.prepareInstrument(e)) && (i = null);
		}
		let e = U();
		je.expireBefore(l?.state === "running" && (n?.playing || j) ? e + Kr : 0);
		for (let t of L.values()) {
			if (l?.state === "closed") {
				K(t.plan);
				continue;
			}
			if (!(t.endSample > e)) {
				if (l?.state === "running" && t.graph.hasPendingWorkletTerminals()) {
					if (e - t.endSample < .25 * l.sampleRate) continue;
					G("worklet-terminal-timeout", "An Instrument AudioWorklet did not acknowledge its final sample.", t.plan.identity);
				}
				K(t.plan, !0);
			}
		}
		if (l?.state === "running" && w && n?.playing) {
			let t = e + Math.ceil(be * l.sampleRate);
			if (r) {
				let t = e + Math.ceil(Ur * l.sampleRate);
				!T && w.end >= e && w.end < t && (T = Vt(w)), Ft([w, T], e, t);
			}
			(w.repairs.size || T?.repairs.size) && Pt(Math.max(e + Kr, k));
			for (let e of L.values()) "plan" in e.plan && e.plan.plan.nonlinearAutomation && e.graph.extendAutomation(t);
			!T && w.end >= e && w.end < t && (T = Vt(w)), Bt(w, e, t), T && Bt(T, e, t), V.advance(e);
		} else if (!j && r && t && n && l?.state === "running" && (c?.transport.frame !== n.frame || c.transport.speed !== n.speed || c.transport.loopRange?.startFrame !== n.loopRange?.startFrame || c.transport.loopRange?.endFrame !== n.loopRange?.endFrame || c.composition !== t || c.context !== l)) {
			c = {
				transport: n,
				composition: t,
				context: l
			};
			let e = n.speed > 0 ? cn(C, {
				...n,
				audio: l,
				playing: !0
			}, "play") : null, r = e && Ue(e);
			if (r?.clock.anchor) {
				let e = r.clock.anchor.sample, t = e + Math.ceil(Ur * l.sampleRate);
				Ft([r, r.end < t ? Vt(r) : null], e, t);
			} else z.prepareZones(/* @__PURE__ */ new Map());
		}
		if (Xe(e), H.busy && H.update(), de && Y(), j?.readinessDeadline === null && (!w || !l || l.state !== "running" || e >= w.clock.anchor.sample)) {
			let { onStart: e } = j;
			j = null, M = !!(w && l?.state === "running"), e();
		} else j && performance.now() >= j.clockDeadline && (Ze("audio-clock-stalled"), n &&= {
			...n,
			playing: !1
		}, Ke("pause"), G("audio-clock-stalled", "Play was canceled because the audio clock did not advance."));
		W(), (w || L.size || j || H.busy) && (ee = setTimeout(X, Rr));
	}
	function Z(e, t) {
		try {
			return e();
		} catch {
			clearTimeout(ee);
			let e = j?.countIn ? void 0 : j?.onStart;
			qe(), j = null, M = !1, C = {
				generation: C.generation,
				anchor: null
			}, w = null, T = null, H.stopAll("graph-error");
			for (let e of L.keys()) K(e);
			return G("instrument-playback-error", "Music playback stopped after an audio engine error."), W(), e?.(), t;
		}
	}
	return {
		setMasterGain(e) {
			y = e, f && l && f.gain.setTargetAtTime(e, l.currentTime, .005);
		},
		setTrialInstruments: (e) => Z(() => Ot(e), void 0),
		scheduleTrialNote(e) {
			try {
				return kt(e);
			} catch {
				return !1;
			}
		},
		stopTrialNotes: Dt,
		readTrialClock: () => ({
			generation: C.generation,
			audioRunning: l?.state === "running" && !!w
		}),
		setComposition: (e, t) => Z(() => vt(e, t), void 0),
		setTransport: (e, t) => Z(() => et(e, t), void 0),
		unlockFromGesture: (e, t, n = !1) => Z(() => lt(e, t, n), !1),
		prepareMidiRecordingStart: (e, t, n) => Z(() => lt(e, t, n, !0), !1),
		readMidiCountdown: () => {
			let e = j?.clickSamples;
			if (!e) return;
			let t = U();
			return Math.min(4, 1 + e.filter((e) => e > t).length);
		},
		setMidiMetronome(e) {
			P !== e && (P = e, e ? X() : qe());
		},
		activateAudioFromGesture: (e) => Z(() => ft(e), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareSampleInstrument: (e, t) => Z(() => pt(e, t), {
			ok: !1,
			reason: "unavailable"
		}),
		requestInstrumentDiagnostics: (e, t) => Z(() => dt(e, t), !1),
		getSampleWaveform(e, t) {
			let n = t === void 0 ? z.get(e) : z.zone(e, t, !1)?.sample;
			if (n) return "waveform" in n && n.waveform || Qe(n.buffer, n.info);
		},
		getSampleBuffer(e) {
			let t = z.get(e);
			return t && {
				buffer: t.buffer,
				info: t.info
			};
		},
		getSamplePlaybackUnavailableReason: z.reason,
		auditionSample: (e) => Z(() => mt(e), B("graph-error", "Unable to start the Sample audio graph.")),
		getCompiledInstrumentParameters: V.getCompiledInstrumentParameters,
		noteOnPrepared: (e) => Z(() => gt(e, "prepared"), {
			ok: !1,
			reason: "unavailable"
		}),
		noteOn: (e) => Z(() => gt(e, { gesture: e.gesture }), {
			ok: !1,
			reason: "unavailable"
		}),
		setExporting: (e) => Z(() => _t(e), void 0),
		isWaitingToStart: () => j !== null,
		cancelPreparedStart(e, t = "pause") {
			return !j && !M ? !1 : (Z(() => et({
				...e,
				playing: !1
			}, t), void 0), !j && !M);
		},
		readMidiRecordingDiscontinuity: () => S,
		readMidiRecordingClock: () => {
			let e = w?.clock.anchor;
			return D || F || !n?.playing || !l || l.state !== "running" || !w || !e || e.speed !== 1 ? null : mr(w.clock.generation, e, w.end, w.wrapFrame !== null, l, () => performance.now());
		},
		readFrame: () => Z(() => l?.state === "running" ? un(C, l.currentTime) : null, null),
		getSnapshot: () => I,
		subscribe(e) {
			return fe.add(e), () => {
				fe.delete(e);
			};
		},
		dispose() {
			if (!D) {
				D = !0, clearTimeout(ne), clearTimeout(ee), clearTimeout(re), qe(), j = null, H.stopAll("disposed"), Me.stopAll("unavailable", !0), z.clear(), V.dispose(), je.dispose();
				for (let { plan: e } of L.values()) K(e);
				he = null, l && (l.removeEventListener("statechange", ot), l.removeEventListener("sinkchange", at), nt(), l.close().catch(() => void 0)), fe.clear();
			}
		}
	};
}
//#endregion
//#region src/music/instrumentCompilerClient.ts
function $r(e, { startupMs: t = 3e3, compileMs: n = 200 } = {}) {
	let r = 0, i = 0, a = !1, o = /* @__PURE__ */ new Map();
	function s(e) {
		if (!Kn(e) || e < i) throw Error("Invalid Instrument compiler generation.");
		i = e;
		for (let e of o.values()) e.cancel();
	}
	function c(c) {
		if (a || Kn(c.projectGeneration) && c.projectGeneration < i || c.signal?.aborted) return Promise.resolve(Q("cancelled", "Instrument compilation was cancelled."));
		if (!Kn(c.projectGeneration) || !qn(c.instrumentId)) return Promise.resolve(Q("invalid-value", "Invalid Instrument compiler identity."));
		if (c.projectGeneration > i && s(c.projectGeneration), o.get(c.instrumentId)?.cancel(), typeof c.source != "string" || !Jn(c.source)) return Promise.resolve(Q("source-limit", "Instrument source is too large or invalid."));
		if (r === 2 ** 53 - 1) throw Error("Instrument compile request IDs are exhausted.");
		let l = ++r;
		return new Promise((r) => {
			let a, s, u = !1, d, f = !1, p = { cancel: () => m(Q("cancelled", "Instrument compilation was cancelled.")) };
			function m(e) {
				f || (f = !0, clearTimeout(d), c.signal?.removeEventListener("abort", p.cancel), s?.port1.close(), u || s?.port2.close(), a?.terminate(), o.get(c.instrumentId) === p && o.delete(c.instrumentId), r(e));
			}
			o.set(c.instrumentId, p), c.signal?.addEventListener("abort", p.cancel, { once: !0 });
			function h(e, t) {
				let n = performance.now() + e, r = () => m(Q("worker-timeout", t));
				d = setTimeout(() => {
					performance.now() >= n + 25 ? d = setTimeout(r, 50) : r();
				}, e);
			}
			h(t, "Instrument compiler did not start in time."), Zn(c.source).then((t) => {
				if (f) return;
				let r = {
					requestId: l,
					projectGeneration: c.projectGeneration,
					instrumentId: c.instrumentId,
					sourceDigest: t,
					compilerVersion: 6
				};
				a = e(), s = new MessageChannel(), a.onerror = () => m(Q("worker-unavailable", "Instrument compiler Worker failed.")), a.onmessageerror = () => m(Q("invalid-response", "Instrument compiler could not receive its port.")), s.port1.onmessageerror = () => m(Q("invalid-response", "Instrument compiler reply could not be decoded."));
				let g = !1;
				s.port1.onmessage = ({ data: e }) => {
					if (!f) try {
						if (g) {
							if (o.get(c.instrumentId) !== p || c.projectGeneration !== i) return p.cancel();
							m(tr(e, r));
						} else {
							if (e !== "ready") throw Error("Invalid Instrument compiler handshake.");
							g = !0, clearTimeout(d), h(n + 750, "Instrument compilation exceeded its time budget without replying."), s.port1.postMessage({
								...r,
								source: c.source,
								budgetMs: n
							});
						}
					} catch {
						m(Q("invalid-response", "Instrument compiler returned an invalid reply."));
					}
				}, a.postMessage("connect", [s.port2]), u = !0;
			}).catch(() => m(Q("worker-unavailable", "Instrument compiler Worker is unavailable.")));
		});
	}
	return {
		compile: c,
		reset: s,
		dispose() {
			a = !0, s(i);
		}
	};
}
//#endregion
//#region src/music/musicBrowserDelivery.ts
function ei({ extendBootstrapRetry: e = !1, extendedBootstrap: t = !1, source: n } = {}) {
	let r = null, i = null, a = null, o = !1, s = 0, c, l, u = 0, d = /* @__PURE__ */ new Map();
	function f() {
		if (a) return a;
		let s = ++u === 2 && e || t ? 4200 : 2800, f = r = document.createElement("iframe");
		f.title = "Instrument compiler", f.hidden = !0, f.sandbox.add("allow-scripts"), n && "srcdoc" in n ? f.srcdoc = n.srcdoc : f.src = n?.url ?? new URL("./music-compiler.html", document.baseURI).href;
		let p = l = new AbortController();
		return a = new Promise((e, t) => {
			let n = new MessageChannel(), l = !1, u = () => {
				clearTimeout(m), p.abort(), n.port1.close(), l || n.port2.close(), f.remove(), r === f && (r = null, i = null, a = null, c = void 0), t(/* @__PURE__ */ Error("Instrument compiler bootstrap is unavailable."));
			};
			c = u;
			let m = setTimeout(u, s);
			n.port1.onmessage = ({ data: t }) => {
				if (i !== n.port1) {
					if (t !== "ready" || o) {
						u();
						return;
					}
					i = n.port1, clearTimeout(m), c = void 0, e(i);
				} else t?.error === !0 && d.get(t.id)?.onerror?.(new ErrorEvent("error"));
			}, f.addEventListener("load", () => {
				if (!(r !== f || !f.contentWindow)) try {
					f.contentWindow.postMessage("macroflush-instrument-compiler", "*", [n.port2]), l = !0;
				} catch {
					u();
				}
			}, {
				once: !0,
				signal: p.signal
			}), document.body.append(f);
		}), a;
	}
	let p = $r(() => {
		let e = ++s, t = !1, n = !1, r = {
			onerror: null,
			onmessageerror: null,
			postMessage(i, a) {
				if (i !== "connect" || !Array.isArray(a) || a.length !== 1 || !(a[0] instanceof MessagePort)) throw Error("Invalid compiler Worker connection.");
				let [s] = a;
				f().then((r) => {
					if (o || n) {
						s.close();
						return;
					}
					r.postMessage({
						type: "open",
						id: e
					}, [s]), t = !0;
				}).catch(() => {
					s.close(), n || r.onerror?.(new ErrorEvent("error"));
				});
			},
			terminate() {
				n || (n = !0, d.delete(e), t && i?.postMessage({
					type: "terminate",
					id: e
				}));
			}
		};
		return d.set(e, r), r;
	}, { startupMs: e || t ? 4500 : 3e3 });
	function m() {
		d.size || h();
	}
	function h() {
		c?.(), l?.abort(), l = void 0, i?.postMessage("dispose"), i?.close(), r?.remove(), i = null, r = null, a = null, u = 0;
	}
	return {
		compile: p.compile,
		reset: p.reset,
		releaseIdle: m,
		dispose() {
			o = !0;
			try {
				p.dispose();
			} finally {
				h();
			}
		}
	};
}
//#endregion
//#region src/player/playerMusicTransport.ts
var ti = 500, ni = .1, ri = 1e3, ii = 3;
function ai(e, t, n) {
	let r, i, a = !1, o = !0, s = !1, c, l, u, d = [];
	function f() {
		d = [], s && (s = !1, n(!1));
	}
	function p() {
		clearTimeout(u), i?.playing && (i = {
			...i,
			playing: !1
		}, e.setTransport(i, "pause"));
	}
	function m(e) {
		o = e, o || p();
	}
	return {
		setIntent(e) {
			a !== e && (a = e, f(), e || p());
		},
		setVisible: m,
		setRoot(t) {
			p(), f(), r = t, c = l = void 0, i = {
				frame: 0,
				fps: t.fps,
				playing: !1,
				speed: 1,
				loopRange: null
			}, e.setComposition(t, i);
		},
		boundsChanged() {
			f(), c = void 0, p();
		},
		visit(m) {
			if (!r || !i) return;
			let { speed: h, loopRange: g, cueStopped: _ } = m;
			if (!Number.isFinite(m.frame) || m.frame < 0) {
				p();
				return;
			}
			let v = m.frame % r.durationFrames, y = c;
			c = v;
			let b = l !== void 0 && h !== l;
			l = h;
			let x = m.cause ?? "tick";
			if ((x !== "tick" || b) && f(), !a || !o || _ || h <= 0 || s || !r.placements.length) {
				p();
				return;
			}
			if (b && x === "tick" && (x = "rate"), !i.playing && x === "tick" && (x = "play"), x === "tick" && y !== void 0 && v < y && (x = y >= r.durationFrames / 2 && v < r.durationFrames / 2 ? "wrap" : "seek"), x === "tick" && t === "follower") {
				let t = e.readFrame();
				if (t !== null && Math.abs(t - v) > Math.max(1, r.fps * ni)) {
					let e = performance.now();
					if (d = d.filter((t) => e - t < ri), d.push(e), d.length >= ii) {
						s = !0, p(), n(!0);
						return;
					}
					x = "seek";
				}
			}
			i = {
				frame: v,
				fps: r.fps,
				playing: !0,
				speed: h,
				loopRange: g
			}, e.setTransport(i, x), clearTimeout(u), u = setTimeout(p, ti);
		},
		readTime() {
			let t = i?.playing ? e.readFrame() : null;
			return t === null || !r ? null : t / r.fps;
		},
		dispose() {
			clearTimeout(u);
		}
	};
}
//#endregion
//#region src/player/playerMusicWorklet.ts
var oi = "music-raw-worklet.js", si = 3e3;
function ci(e) {
	return new Promise((t, n) => {
		let r = () => {
			clearTimeout(o), e.removeEventListener("abort", a);
		}, i = (e) => {
			r(), n(e);
		}, a = () => i(e.reason), o = setTimeout(() => i(/* @__PURE__ */ Error("Player AudioWorklet fallback timed out.")), si);
		e.addEventListener("abort", a, { once: !0 }), import("./playerMusicWorkletFallback-CrANI6qz.js").then((e) => {
			r(), t(e.workletDataUrl);
		}, i);
	});
}
async function li(e, t) {
	t.throwIfAborted();
	let n = e.audioWorklet;
	if (!n) throw Error("Player AudioWorklet is unavailable.");
	let r = new URL(oi, import.meta.url);
	if (r.protocol !== "file:") try {
		await n.addModule(r.href);
		return;
	} catch {
		t.throwIfAborted();
	}
	let i = await ci(t);
	if (t.throwIfAborted(), !i) throw Error("Player AudioWorklet fallback is unavailable.");
	await n.addModule(i);
}
//#endregion
//#region src/player/playerMusicPlanningWorkerSource.ts
var ui = "\"use strict\";(()=>{var nn=Object.defineProperty;var tn=(e,n,r)=>n in e?nn(e,n,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[n]=r;var se=(e,n,r)=>tn(e,typeof n!=\"symbol\"?n+\"\":n,r);var rn=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);function Q(e){return typeof e==\"string\"&&/^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(e)&&!rn.has(e)}var on=1;var F=Object.freeze({state:8,locals:16,stack:32,instructions:256,work:64,loopDepth:2,loopProduct:16}),sn=Object.freeze({voices:24,workPerSample:24*F.work});var an=[\"t\",\"note\",\"vel\",\"sampleRate\"],ae=Object.freeze([{name:\"sin\",arity:1,cost:4,evaluate:Math.sin},{name:\"cos\",arity:1,cost:4,evaluate:Math.cos},{name:\"abs\",arity:1,cost:1,evaluate:Math.abs},{name:\"min\",arity:2,cost:1,evaluate:Math.min},{name:\"max\",arity:2,cost:1,evaluate:Math.max},{name:\"floor\",arity:1,cost:1,evaluate:Math.floor},{name:\"ceil\",arity:1,cost:1,evaluate:Math.ceil},{name:\"sqrt\",arity:1,cost:3,evaluate:Math.sqrt},{name:\"midiToHz\",arity:1,cost:5,evaluate:e=>440*2**((e-69)/12)}]);function x(e){throw new Error(`Invalid raw program. ${e}`)}var N=(e,n,r)=>typeof e==\"number\"&&Number.isInteger(e)&&e>=n&&e<=r;function un(e){let n=e;(!n||typeof n!=\"object\"||n.version!==on||Object.keys(n).some(t=>![\"version\",\"state\",\"locals\",\"instructions\"].includes(t))||!Array.isArray(n.state)||n.state.length>F.state||!N(n.locals,0,F.locals)||!Array.isArray(n.instructions)||!N(n.instructions.length,1,F.instructions))&&x(\"Bad version or limits.\");let r=new Set;for(let t of n.state)(!t||typeof t!=\"object\"||!Q(t.name)||r.has(t.name)||!Number.isFinite(t.initial)||Object.is(t.initial,-0)||Object.keys(t).some(o=>o!==\"name\"&&o!==\"initial\"))&&x(\"Invalid state slot.\"),r.add(t.name);return n}function ke(e){let n=un(e),{instructions:r}=n,t=[0],o=[0],i=0,m=0;for(let[u,f]of r.entries()){(!Array.isArray(f)||!N(f[0],0,22))&&x(\"Unknown opcode.\");let[s,a]=f,p=u+1,d=0,l=0,y=1,g=s<=5||s===19||s===20||s===21;switch((f.length!==(g?2:1)||g&&typeof a!=\"number\")&&x(\"Invalid instruction operand.\"),s){case 0:Number.isFinite(a)||x(\"Non-finite literal.\"),Object.is(a,-0)&&x(\"Non-canonical literal.\"),l=1;break;case 1:N(a,0,an.length-1)||x(\"Invalid input slot.\"),l=1;break;case 2:case 4:N(a,0,n.state.length-1)||x(\"Invalid state slot.\"),d=s===4?1:0,l=1-d;break;case 3:case 5:N(a,0,n.locals-1)||x(\"Invalid local slot.\"),d=s===5?1:0,l=1-d;break;case 11:case 12:d=l=1;break;case 21:case 20:N(a,p,r.length-1)||x(\"Jump must target a later instruction.\"),d=s===21?1:0;break;case 19:N(a,0,ae.length-1)||x(\"Unrecognized math operation.\"),d=ae[a].arity,y=ae[a].cost,l=1;break;case 22:d=1;break;default:d=2,l=1}let c=t[u],b=o[u];(c===void 0||b===void 0)&&x(\"Unreachable instruction.\"),(c<d||s===22&&c!==1)&&x(\"Stack underflow or invalid return.\");let h=c-d+l,I=b+y;if(i=Math.max(i,h),m=Math.max(m,I),(i>F.stack||m>F.work)&&x(\"Execution budget exceeded.\"),s===22)continue;let w=k=>{k>=r.length&&x(\"Missing return.\"),t[k]!==void 0&&t[k]!==h&&x(\"Branches have different stack heights.\"),t[k]=h,o[k]=Math.max(o[k]??0,I)};s!==20&&w(p),(s===20||s===21)&&w(a)}return{program:n,maxWork:m,stackSize:i}}var pt=Object.freeze({nodes:64,connections:128,depth:32,expressions:256,params:32,bytes:128*1024}),K=Object.freeze({portableNyquist:44100/2,filterQ:1e3,gain:16,softClipDrive:16}),we=Object.freeze({nodes:4,workPerSample:128,softClipWork:8,activeNodes:80,scheduledNodes:128}),mn=60,ce=2**-126;function H(e){return e.version<4&&e.nodes[0].kind===\"raw\"}function me(e){return e.kind===\"raw\"||e.kind===\"softClip\"}function Se(e){let n=0,r=0,t=0;for(let o of e)o.kind===\"raw\"?(r++,t+=ke(o.program).maxWork):o.kind===\"softClip\"&&(t+=we.softClipWork),me(o)&&n++;return{count:n,raw:r,work:t}}var ue=class extends Error{constructor(r,t){super(r);se(this,\"expression\",t)}};function Y(e,n){let r=`Invalid Instrument IR. ${e}`;throw n?new ue(r,n.expression):new Error(r)}function ln(e,n,r){return(!e||typeof e!=\"object\"||Array.isArray(e)||Object.keys(e).some(t=>!n.includes(t)))&&Y(`Invalid ${r}.`),e}function pn(e,n){return(typeof e!=\"number\"||!Number.isFinite(e))&&Y(`Non-finite ${n}.`),Object.is(e,-0)&&Y(`Non-canonical ${n}.`),e}function xe(e,n,r){switch(e){case\"<\":return n<r;case\"<=\":return n<=r;case\">\":return n>r;case\">=\":return n>=r;case\"===\":return n===r;case\"!==\":return n!==r}}function Me(e){let n=ln(e,[\"attack\",\"decay\",\"sustain\",\"release\"],\"ADSR\");for(let[r,t]of[[\"attack\",60],[\"decay\",60],[\"sustain\",1],[\"release\",mn]]){let o=pn(n[r],`ADSR ${r}`);(o<0||o>t)&&Y(`ADSR ${r} must be between 0 and ${t}.`)}}var ve=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];function dn(e){return e}function fn(e){return e*e}function bn(e){return e*(2-e)}function hn(e){return e<.5?2*e*e:-1+(4-2*e)*e}function yn(e){return e*e*e}function In(e){return 1+--e*e*e}function gn(e){return e<.5?4*e*e*e:(e-1)*(2*e-2)*(2*e-2)+1}function kn(e){return e===1?1:1-Math.cos(e*Math.PI/2)}function wn(e){return Math.sin(e*Math.PI/2)}function Sn(e){return e===0||e===.5||e===1?e:(1-Math.cos(Math.PI*e))/2}function xn(e){return e===0?0:Math.pow(2,10*e-10)}function Mn(e){return e===1?1:1-Math.pow(2,-10*e)}function vn(e){return e===0||e===1?e:e<.5?Math.pow(2,20*e-10)/2:(2-Math.pow(2,-20*e+10))/2}function An(e){return e**4}function Pn(e){return 1-(1-e)**4}function Rn(e){return e<.5?8*e**4:1-(-2*e+2)**4/2}function En(e){return e**5}function On(e){return 1-(1-e)**5}function Nn(e){return e<.5?16*e**5:1-(-2*e+2)**5/2}function Cn(e){return 1-Math.sqrt(Math.max(0,1-e**2))}function Tn(e){return Math.sqrt(Math.max(0,1-(e-1)**2))}function _n(e){return e<.5?(1-Math.sqrt(Math.max(0,1-(2*e)**2)))/2:(Math.sqrt(Math.max(0,1-(-2*e+2)**2))+1)/2}function Fn(e){return e===0||e===1?e:2.70158*e**3-1.70158*e**2}function qn(e){return e===0||e===1?e:1+2.70158*(e-1)**3+1.70158*(e-1)**2}function Vn(e){if(e===0||e===1)return e;let n=1.70158*1.525;return e<.5?(2*e)**2*((n+1)*2*e-n)/2:((2*e-2)**2*((n+1)*(2*e-2)+n)+2)/2}function Ln(e){return e===0||e===1?e:-(2**(10*e-10))*Math.sin((10*e-10.75)*(2*Math.PI/3))}function $n(e){return e===0||e===1?e:2**(-10*e)*Math.sin((10*e-.75)*(2*Math.PI/3))+1}function Un(e){if(e===0||e===1)return e;let n=Math.sin((20*e-11.125)*(2*Math.PI/4.5));return e<.5?-(2**(20*e-10)*n)/2:2**(-20*e+10)*n/2+1}function ee(e){if(e===0||e===1)return e;let n=7.5625,r=2.75;return e<1/r?n*e*e:e<2/r?n*(e-1.5/r)**2+.75:e<2.5/r?n*(e-2.25/r)**2+.9375:n*(e-2.625/r)**2+.984375}function Dn(e){return e===0||e===1?e:1-ee(1-e)}function Wn(e){return e===0||e===1?e:e<.5?(1-ee(1-2*e))/2:(1+ee(2*e-1))/2}function zn(e){return e*e*(3-2*e)}function jn(e){return e**3*(e*(e*6-15)+10)}var Bn={linear:dn,quadIn:fn,quadOut:bn,quadInOut:hn,cubicIn:yn,cubicOut:In,cubicInOut:gn,quartIn:An,quartOut:Pn,quartInOut:Rn,quintIn:En,quintOut:On,quintInOut:Nn,sineIn:kn,sineOut:wn,sineInOut:Sn,expoIn:xn,expoOut:Mn,expoInOut:vn,circIn:Cn,circOut:Tn,circInOut:_n,backIn:Fn,backOut:qn,backInOut:Vn,elasticIn:Ln,elasticOut:$n,elasticInOut:Un,bounceIn:Dn,bounceOut:ee,bounceInOut:Wn,smoothStep:zn,smootherStep:jn};function Kn(e,n){let[r=0,t=0,o=1,i=1]=n,m=pe(e),u=m;for(let a=0;a<8;a+=1){let p=le(u,0,r,o,1)-m,d=Hn(u,0,r,o,1);if(Math.abs(p)<1e-5||Math.abs(d)<1e-5)break;u=pe(u-p/d)}let f=0,s=1;for(let a=0;a<12;a+=1){let p=le(u,0,r,o,1);if(Math.abs(p-m)<1e-5)break;p<m?f=u:s=u,u=(f+s)/2}return le(u,0,t,i,1)}function Ae(e,n,r){let t=pe(n);return e===\"step\"?0:e===\"bezier\"?Kn(t,r??[.25,.1,.25,1]):Bn[e]?.(t)??t}function le(e,n,r,t,o){let i=1-e;return i**3*n+3*i**2*e*r+3*i*e**2*t+e**3*o}function Hn(e,n,r,t,o){let i=1-e;return 3*i**2*(r-n)+6*i*e*(t-r)+3*e**2*(o-t)}function pe(e){return Math.max(0,Math.min(1,e))}var It=2**31-1;var Zn=[...ve,\"bezier\"],gt=new Set(Zn);var Gn=[.25,.1,.25,1];function U(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function ne(e,n,r){if(e!==\"bezier\")return Ae(e,n);if(n<=0)return 0;if(n>=1)return 1;let[t,o,i,m]=r??Gn;if(t===o&&i===m)return n;let u=0,f=1,s=n;for(let a=0;a<8;a++){let p=U(s,t,i);if(p===n)return U(s,o,m);p<n?u=s:f=s;let d=1-s,l=3*(d*d*t+2*d*s*(i-t)+s*s*(1-i));if(l<=1e-4)break;let y=(p-n)/l;if(Math.abs(y)<=1e-13)return U(s-y,o,m);let g=s-y;if(g<=u||g>=f)break;s=g}for(let a=0;a<46;a++){let p=(u+f)*.5,d=U(p,t,i);if(d===n)return U(p,o,m);d<n?u=p:f=p}return U((u+f)*.5,o,m)}function D(e,n){let r=0,t=e.length;for(;r<t;){let o=r+t>>>1;e[o].frame<=n?r=o+1:t=o}return r}function te(e,n){if(!e.length)return;let r=D(e,n);if(!r)return e[0].value;let t=e[r-1],o=e[r];if(!o||t.easing===\"step\"||n===t.frame)return t.value;let i=(n-t.frame)/(o.frame-t.frame),m=t.easing===\"linear\"?i:ne(t.easing,i,t.bezier);return t.value*(1-m)+o.value*m}function Z(e,n){return Math.max(e.min??-1/0,Math.min(e.max??1/0,n??e.default))}var de={names:[],varying:[],nonlinear:[],conditional:[]},Pe=new WeakMap,Re=new WeakMap,G=e=>[...new Set(e.flat())];function W(e){let n=Pe.get(e);if(n)return n;let r;switch(e.kind){case\"number\":case\"note\":case\"vel\":return de;case\"param\":r={...de,names:[e.name],varying:[e.name]};break;case\"midiToHz\":{let t=W(e.input);r={...t,nonlinear:t.varying};break}case\"compare\":case\"select\":{let t=e.kind===\"compare\"?[e.left,e.right]:[e.condition,e.whenTrue,e.whenFalse],o=G(t.map(i=>W(i).names));r={...de,names:o,conditional:o};break}default:{let t=W(e.left),o=W(e.right),i=G([t.names,o.names]),m=G([t.varying,o.varying]),u=e.kind===\"mul\"&&t.varying.length&&o.varying.length||e.kind===\"div\"&&o.varying.length?m:G([t.nonlinear,o.nonlinear]);r={names:i,varying:m,nonlinear:u,conditional:G([t.conditional,o.conditional])}}}return Pe.set(e,r),r}function re(e){return W(e).names}function Ee(e){let n=Re.get(e);if(n)return n;let r=new Set,t=new Map,o=new Set,i=new Set;function m(s,a){let{names:p,nonlinear:d,conditional:l}=W(s);for(let y of p)r.add(y);if(a)for(let y of p)t.set(y,a);for(let y of d)i.add(y);for(let y of l)o.add(y)}function u(s,a){m(s.kind===\"value\"?s.value:s.scale,a)}for(let s of e.nodes)switch(s.kind){case\"osc\":s.frequency.kind===\"sweep\"?(m(s.frequency.from,\"Pitch sweep endpoints cannot be animated.\"),m(s.frequency.to,\"Pitch sweep endpoints cannot be animated.\")):m(s.frequency,\"Oscillator pitch cannot be animated.\");break;case\"gain\":u(s.level);break;case\"softClip\":m(s.drive,\"Instrument softClip drive cannot be keyframed.\");break;case\"lp\":case\"hp\":case\"bp\":u(s.cutoff,s.cutoff.kind===\"envelope\"?\"A filter cutoff with ADSR cannot be animated.\":void 0),m(s.q,\"Filter Q cannot be animated.\");break}let f=Object.fromEntries(e.params.map(({name:s})=>{let a=H(e)?\"Raw patches cannot read declared parameters.\":t.get(s)??(o.has(s)?\"Parameters used in select() or a comparison cannot be keyframed.\":i.has(s)?\"An automated control requires a linear expression of its parameters.\":r.has(s)?void 0:\"This parameter does not control the patch.\");return[s,a?{supported:!1,reason:a}:{supported:!0}]}));return Re.set(e,f),f}function fe(e,n){return .8*(n?Math.min(1,.002*Math.max(20,e)):2e-4)}function Oe(e,n){return e>=0&&e<=n}function Ne(e,n){let r=[0],t=[[0,e.length-1]];for(;t.length;){let[o,i]=t.pop(),m=e[o],u=e[i],f=1,s=0;for(let a=o+1;a<i;a++){let p=e[a],d=oe(m,u,a-o,i-o);if(Oe(p,n.max)&&!Oe(d,n.max)){s=a;break}let l=Math.abs(d-p)/fe(p,n.frequency);l>f&&(s=a,f=l)}s?t.push([s,i],[o,s]):r.push(i)}return r}function oe(e,n,r,t){if(e===n||r===0)return e;if(r===t)return n;let o=r/t;return e*(1-o)+n*o}function Xn(e,n,r){if(e===\"sineInOut\")return Math.PI**2/2;if(e===\"sineIn\"||e===\"sineOut\")return(Math.PI/2)**2;if(e===\"smoothStep\")return 6;if(e===\"smootherStep\")return 15;if(e===\"backInOut\")return 80;if(e===\"backIn\"||e===\"backOut\")return 20;if(e===\"elasticInOut\"&&n>0&&r<1&&(r<=.5||n>=.5)){let t=20*Math.LN2,o=40*Math.PI/4.5;return(t*t+o*o)*2**(r<=.5?20*r-11:9-20*n)}if(e===\"bounceOut\"&&[1/2.75,2/2.75,2.5/2.75].every(t=>r<=t||n>=t))return 15.125}function be(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function Ce(e,n,r){let t=1-e;return 3*(t*t*n+2*t*e*(r-n)+e*e*(1-r))}function Te(e,n,r,t){if(e===0||e===1)return e;let o=e+(t?1e-14:-1e-14),i=0,m=1;for(let u=0;u<44;u++){let f=(i+m)*.5;be(f,n,r)<o?i=f:m=f}return t?m:i}function _e(e,n,r,t){let o=(n-e)/3,i=be(e,r,t),m=be(n,r,t);return[i,i+o*Ce(e,r,t),m-o*Ce(n,r,t),m]}function Fe(e,n,r,t,o,i,m){let u=n.frame-e.frame,f=(r-e.frame)/u,s=(t-e.frame)/u;if(s-f<1e-8)return!1;let a=n.value-e.value,p=ne(e.easing,f,e.bezier),d=ne(e.easing,s,e.bezier),l,y,g;if(e.easing===\"bezier\"){let[k,P,E,M]=e.bezier??[.25,.1,.25,1],S=Te(f,k,E,!1),v=Te(s,k,E,!0),R=_e(S,v,k,E),C=_e(S,v,P,M),T=(d-p)/(s-f);g=Math.max(...C.map((J,$)=>Math.abs(J-(p+(R[$]-f)*T))))+1e-13*(1+Math.abs(T)),l=Math.min(...C),y=Math.max(...C)}else{let k=Xn(e.easing,f,s);if(k===void 0)return!1;g=k*(s-f)**2/8,l=Math.min(p,d)-g,y=Math.max(p,d)+g}let c=e.value+a*l,b=e.value+a*y,h=Math.min(c,b),I=Math.max(c,b),w=(1+Math.abs(e.value)+Math.abs(n.value))*1e-10;return h-w>=Math.max(0,o.min??-1/0)&&I+w<=Math.min(i,o.max??1/0)&&g*Math.abs(a)+w<=fe(h,m)}var Qn=4*1024*1024,qe=16384,q=new Map,V=new Map,Ve=new WeakMap,he=0,ye=0,Yn=0;function z(e){let n=Ve.get(e);return n===void 0&&Ve.set(e,n=++Yn),n}function Le(e){return e.offsets.byteLength+e.levels.byteLength+(e.outside?.byteLength??0)+128}function $e(e,n,r,t,o,i){let m=e&&q.get(e);if(m)return q.delete(e),q.set(e,m),m;let u;if(i?.())u={offsets:Uint16Array.of(0,r-n),levels:Float64Array.of(t(n),t(r))};else{let s=Float64Array.from({length:r-n+1},(p,d)=>t(n+d)),a=Ne(s,o);u={offsets:Uint16Array.from(a),levels:Float64Array.from(a,p=>s[p]),...s.some(p=>p<0||p>o.max)?{outside:s}:{}}}if(!e)return u;let f=Le(u);for(;he+f>Qn&&q.size;){let[s,a]=q.entries().next().value;he-=Le(a),q.delete(s)}return q.set(e,u),he+=f,u}var Ue=1024;var et=4096;function We(e){return new Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`)}function ze(e,n,r){return r?Math.min(et,Ue+256*Math.max(0,Math.ceil(e/n)-1)):Ue}function Ie(e){return e.easing!==\"linear\"&&e.easing!==\"step\"}function je(e,n,r){return!!(e&&Object.values(e).some(t=>t.some((o,i)=>Ie(o)&&o.frame<r-1&&t[i+1]?.frame>n)))}function Be(e,n,r){if(!n)return;let t=Ee(e),o=Object.entries(n).filter(([i])=>{let m=t[i];if(!m)return!1;if(m.supported)return!0;let u=`Instrument parameter \"${i}\" cannot be animated. ${m.reason}`;if(!r)throw new Error(u);return r(u),!1});return o.length===Object.keys(n).length?n:o.length?Object.fromEntries(o):void 0}function Ke(e,n,r,t){for(let o of[r.min,r.max]){if(o===void 0||o<=Math.min(e.value,n.value)||o>=Math.max(e.value,n.value))continue;let i=Math.max(Math.abs(e.value),Math.abs(n.value)),m=(o/i-e.value/i)/(n.value/i-e.value/i),u=e.frame+m*(n.frame-e.frame);t(Math.floor(u)),t(Math.ceil(u))}}function He(e,n,r,t,o,i,m,u){let f=re(e).filter(p=>n[p]);if(!f.length)return;if(f.some(p=>n[p].some((d,l,y)=>Ie(d)&&d.frame<o-1&&y[l+1]?.frame>t))){let p=u.cacheKey===void 0?void 0:`${z(n)}:${z(e)}:${u.cacheKey}`;if(u.unitScale===void 0||f.length!==1)return De(f,n,r,t,o,i,m,u,p);let d=f[0],l=`${z(n[d])}:${z(r.get(d))}:${u.sampleRate}:${u.max}:${u.frequency}:${u.unitScale}:${t}:${o}`,y=V.get(l);if(y){if(y.length>m)throw We(m);return V.delete(l),V.set(l,y),y}let g=De(f,n,r,t,o,i,m,u,p);for(;ye+g.length>qe&&V.size;){let[c,b]=V.entries().next().value;ye-=b.length,V.delete(c)}return g.length<=qe&&(V.set(l,g),ye+=g.length),g}let s=new Map;function a(p,d=\"ramp\"){if(!(p<t||p>=o)&&((d===\"set\"||!s.has(p))&&s.set(p,d),s.size>m))throw new Error(\"Instrument automation exceeds the event limit for one voice.\")}a(t,\"set\"),a(o-1);for(let p of f){let d=n[p];for(let l=Math.max(0,D(d,t)-1);l<d.length;l++){let y=d[l],g=d[l+1];if(y.frame>=o||(a(y.frame),!g))break;y.easing===\"step\"?(a(g.frame-1),a(g.frame,\"set\")):Ke(y,g,r.get(p),a)}}return[...s].sort(([p],[d])=>p-d).map(([p,d])=>({sample:p,kind:d,level:u.validate(i(p))}))}function De(e,n,r,t,o,i,m,u,f){let s=new Map;function a(b,h=\"ramp\"){(!s.has(b)||h===\"set\")&&s.set(b,h)}for(let b of e){let h=n[b],I=Math.max(0,D(h,t)-1);for(let w=I;w<h.length;w++){let k=h[w],P=h[w+1];if(a(k.frame,h[w-1]?.easing===\"step\"?\"set\":\"ramp\"),k.frame>=o||!P)break;k.easing===\"step\"?a(P.frame-1):k.easing===\"linear\"&&Ke(k,P,r.get(b),a)}}let p=[...s.keys()].sort((b,h)=>b-h),d=new Map,l=u.unitScale===void 0||e.length!==1?void 0:{track:n[e[0]],declaration:r.get(e[0]),scale:u.unitScale},y=Math.max(1,Math.min(1024,Math.round(u.sampleRate*512/48e3))),g=0;function c(b,h,I=\"ramp\"){if(b<t||b>=o)return;if((!d.get(b)||I===\"set\")&&d.set(b,{sample:b,level:u.validate(h),kind:b===t?\"set\":I}),d.size>m)throw We(m)}t<p[0]&&c(t,i(t)),o-1>p[p.length-1]&&c(o-1,i(o-1));for(let b=0;b<p.length;b++){let h=p[b],I=p[b+1];if(h>=o)break;if(c(h,i(h),s.get(h)),I===void 0||I<=t)continue;let w=Math.max(t,h),k=Math.min(o-1,I);if(s.get(I)===\"set\"){c(w,i(w));continue}if(!e.some(S=>{let v=n[S],R=D(v,h);return R>0&&R<v.length&&Ie(v[R-1])})){c(w,i(w)),c(k,i(k));continue}let E=h+Math.floor((w-h)/y)*y,M=l?D(l.track,h):0;for(let S=E;S<I&&S<=k;S+=y){let v=Math.min(I,S+y);if((g+=v-S+1)>u.sampleRate*64)throw new Error(\"Instrument automation exceeds the per-voice sample planning budget.\");let R;if(l&&M>0&&M<l.track.length){let A=l.track[M-1],_=l.track[M],j=`unit:${z(l.track)}:${z(l.declaration)}:${u.sampleRate}:${u.max}:${u.frequency}:${S}:${v}`;R=$e(j,S,v,B=>Z(l.declaration,te(l.track,B)),u,()=>Fe(A,_,S,v,l.declaration,u.max,u.frequency)),R.outside&&(R=void 0)}let{offsets:C,levels:T,outside:J}=R??$e(f===void 0?void 0:`${f}:${S}:${v}`,S,v,i,u),$=R?l.scale:1;if(J)for(let A=Math.max(t,S);A<=Math.min(o-1,v);A++)u.validate(J[A-S]);for(let A=1;A<C.length;A++){let _=C[A-1],j=C[A],B=Math.max(w-S,_),ie=Math.min(k-S,j);B>ie||(c(S+B,oe(T[A-1]*$,T[A]*$,B-_,j-_)),c(S+ie,oe(T[A-1]*$,T[A]*$,ie-_,j-_)))}}}return c(t,d.get(t)?.level??i(t),\"set\"),c(o-1,d.get(o-1)?.level??i(o-1)),[...d.values()].sort((b,h)=>b.sample-h.sample)}function Ze(e,n,r,t){return n?Z(e,te(n,r)):t}var Ge=new WeakMap;function L(e){let n=Ge.get(e);if(n!==void 0)return n;let r=0;return e.kind===\"note\"?r=1:e.kind===\"vel\"?r=2:e.kind===\"midiToHz\"?r=L(e.input):e.kind===\"select\"?r=L(e.condition)|L(e.whenTrue)|L(e.whenFalse):\"left\"in e&&(r=L(e.left)|L(e.right)),Ge.set(e,r),r}function O(e,n,r,t){if(!Number.isFinite(e)||e<n||e>r)throw new Error(`Instrument ${t} must be between ${n} and ${r}.`);return e}function Xe(e){if(!Number.isSafeInteger(e)||e<=0||e>Number.MAX_SAFE_INTEGER/60)throw new Error(\"Invalid Instrument sample rate.\")}function nt(e,n){return Me(e),Xe(n),{attackSamples:Math.round(e.attack*n),decaySamples:Math.round(e.decay*n),sustain:e.sustain,releaseSamples:Math.round(e.release*n)}}function Je(e,n){if(e.oneShot!==void 0)return{releaseSamples:0,oneShotSamples:Math.max(1,Math.round(e.oneShot*n))};if(e.releaseFade!==void 0){let t=Math.max(1,Math.round(e.releaseFade*n));return{releaseSamples:t,releaseFadeSamples:t}}let r=0;for(let t of e.nodes){let o=t.kind===\"gain\"?t.level:t.kind===\"lp\"||t.kind===\"hp\"||t.kind===\"bp\"?t.cutoff:void 0;o?.kind===\"envelope\"&&(r=Math.max(r,o.adsr.release))}return{releaseSamples:Math.round(r*n)}}function Qe(e,n,r,t){if(t.oneShotSamples!==void 0){let m=e+Math.min(t.oneShotSamples,r-e);return{offSample:m,endSample:m,boundaryFade:!0}}let o=Math.min(r,n),i=o+Math.min(r-o,t.releaseSamples);return{offSample:o,endSample:i,boundaryFade:i===r}}function Ye(e,{note:n,velocity:r,sampleRate:t,parameterValues:o,automation:i}){if(!Number.isInteger(n)||!Number.isInteger(r))throw new Error(\"Instrument note and velocity must be MIDI integers.\");O(n,0,127,\"note\"),O(r,0,127,\"velocity\"),Xe(t);let m=t/2,u=r/127,f=new Map(e.params.map(c=>[c.name,Z(c,o?.[c.name])])),s=new Map(i?e.params.map(c=>[c.name,c]):[]),a=i&&je(i.tracks,i.start,i.end),p=i?ze(i.end-i.start,t,!!a):0,d=0;function l(c,b){let h;switch(c.kind){case\"number\":h=c.value;break;case\"note\":h=n;break;case\"vel\":h=u;break;case\"param\":{let I=f.get(c.name)??NaN;h=b===void 0||!i?I:Ze(s.get(c.name),i.tracks[c.name],b,I);break}case\"midiToHz\":h=440*2**((l(c.input,b)-69)/12);break;case\"compare\":h=Number(xe(c.operator,l(c.left,b),l(c.right,b)));break;case\"select\":h=l(l(c.condition,b)===0?c.whenFalse:c.whenTrue,b);break;case\"add\":h=l(c.left,b)+l(c.right,b);break;case\"sub\":h=l(c.left,b)-l(c.right,b);break;case\"mul\":h=l(c.left,b)*l(c.right,b);break;case\"div\":h=l(c.left,b)/l(c.right,b);break}if(!Number.isFinite(h))throw new Error(`Instrument ${c.kind} expression produced a non-finite value.`);return h}function y(c,b,h){let I=c.kind===\"value\"?c.value:c.scale,w=I.kind===\"param\"?1:h===\"gain\"&&I.kind===\"mul\"&&(I.left.kind===\"param\"&&I.right.kind===\"vel\"||I.right.kind===\"param\"&&I.left.kind===\"vel\")?u:void 0,k=a?L(I):0,P=a&&i?JSON.stringify([t,b,k&1?n:0,k&2?r:0,re(I).filter(M=>!i.tracks[M]).map(M=>f.get(M))]):void 0,E=i&&He(I,i.tracks,s,i.start,i.end,M=>l(I,M),p-d,{sampleRate:t,max:b,cacheKey:P,unitScale:w,frequency:h===\"filter cutoff\",validate:M=>O(M,0,b,h)});return d+=E?.length??0,{value:E?.[0].level??O(l(I),0,b,h),...c.kind===\"envelope\"?{envelope:nt(c.adsr,t)}:{},...E?{automation:E}:{}}}let g=e.nodes.map(c=>{switch(c.kind){case\"osc\":{let{id:b,wave:h,frequency:I}=c;if(I.kind!==\"sweep\")return{id:b,kind:\"osc\",wave:h,frequency:O(l(I),0,m,\"oscillator frequency\")};let w=Math.min(m,K.portableNyquist),k=O(l(I.from),0,w,\"pitch sweep frequency\"),P=O(l(I.to),0,w,\"pitch sweep frequency\");if(I.curve===\"exponential\"&&(k<ce||P<ce))throw new Error(\"Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.\");return{id:b,kind:\"osc\",wave:h,frequency:k,sweep:{target:P,samples:Math.max(1,Math.round(I.seconds*t)),curve:I.curve}}}case\"lp\":case\"hp\":case\"bp\":return{...c,cutoff:y(c.cutoff,m,\"filter cutoff\"),q:O(l(c.q),0,K.filterQ,\"filter Q\")};case\"gain\":return{...c,level:y(c.level,K.gain,\"gain\")};case\"softClip\":return{...c,drive:O(l(c.drive),0,K.softClipDrive,\"softClip drive\")};case\"mix\":case\"noise\":return c;case\"raw\":{if(c.oneShot===void 0)return c;let{id:b,kind:h,program:I}=c;return{id:b,kind:h,program:I,oneShotSamples:Math.max(1,Math.round(c.oneShot*t))}}}});return{sampleRate:t,nodes:g,output:e.output,connections:e.connections,...d?{automationEvents:d}:{},...a?{nonlinearAutomation:!0}:{}}}var tt=Object.freeze({eventsPerVisit:32,bytesPerVisit:4096,eventsPerSecond:240,pendingPerPlacement:8,pendingMilliseconds:150,liveVoices:8});var Bt=2**31-1;var Kt=1024*1024;var Yt=Object.freeze({active:32,retiring:8});var tr=Object.freeze({generation:0,anchor:null});function en(e,n){let{identity:r,startSample:t,offSample:o,hardEndSample:i,note:m,velocity:u}=n;if(![t,o,i].every(g=>Number.isSafeInteger(g)&&g>=0)||t>=o||o>i)throw new Error(\"Invalid Instrument note interval.\");let f=Je(e,n.sampleRate),s=Qe(t,o,i,f),a=Be(e,n.automationTracks,n.onUnsupportedAutomation),p=Ye(e,{...n,automation:a&&{tracks:a,start:t,end:s.endSample}}),d=e.nodes.some(me)?Se(e.nodes):void 0,l=H(e),y=l?d.work:null;return{identity:r,startSample:t,...s,rawWork:y,note:m,velocity:u,...f,plan:p,...d&&!l?{worklets:d}:{}}}var X=new Map,ge=globalThis;ge.onmessage=({data:{id:e,programId:n,program:r,input:t}})=>{r&&(X.size===32&&X.delete(X.keys().next().value),X.set(n,r));try{let f=function(a){let{automation:p,...d}=a;if(!p)return a;let l=Float64Array.from(p,c=>c.sample),y=Float64Array.from(p,c=>c.level),g=Uint8Array.from(p,c=>+(c.kind===\"ramp\"));return u.push(l.buffer,y.buffer,g.buffer),{...d,packedAutomation:{samples:l,levels:y,ramp:g}}};var o=f;let i=X.get(n);if(!i)throw new Error(\"Instrument curve program is unavailable.\");let m=en(i.ir,{...t,automationTracks:i.automationTracks}),u=[],s=m.plan.nodes.map(a=>a.kind===\"gain\"?{...a,level:f(a.level)}:a.kind===\"lp\"||a.kind===\"hp\"||a.kind===\"bp\"?{...a,cutoff:f(a.cutoff)}:a);ge.postMessage({id:e,voice:{...m,plan:{...m.plan,nodes:s}}},u)}catch(i){ge.postMessage({id:e,error:i instanceof Error?i.message:\"Invalid Instrument automation.\"})}};})();\n", di = 3, fi = 3e3;
function pi(e) {
	return e.aborted ? Promise.resolve(void 0) : new Promise((t) => {
		let n = (n) => {
			clearTimeout(i), e.removeEventListener("abort", r), t(n);
		}, r = () => n(), i = setTimeout(r, fi);
		e.addEventListener("abort", r, { once: !0 }), import("./playerMusicFallbackAssets-T_nmGPt_.js").then((e) => n(e.compilerHtml), r);
	});
}
function mi(e) {
	return new URL(e, import.meta.url).href;
}
function hi(e, t) {
	let n = mi(t);
	return e && e !== n ? [e, n] : [n];
}
function gi(e) {
	let t = new AbortController(), n = 0, r = 0, i, a, o;
	async function s(e) {
		if (t.signal.aborted) return;
		let o = i = ei({
			...e,
			extendedBootstrap: r > 1
		});
		try {
			return (await o.compile({
				instrumentId: "macroflush-compiler-probe",
				projectGeneration: 0,
				source: "return voice(() => osc('sine', 440));"
			})).ok && !t.signal.aborted ? (o.reset(n), a = o, o) : void 0;
		} finally {
			a !== o && o.dispose(), i = void 0;
		}
	}
	async function c() {
		for (let n of hi(e, "music-compiler.html")) {
			let e = await s({ source: { url: n } });
			if (e || t.signal.aborted) return e;
		}
		let n = await pi(t.signal);
		return n ? s({ source: { srcdoc: n } }) : void 0;
	}
	async function l() {
		return a || (!o && r < di && (r++, o = c().catch(() => void 0).finally(() => {
			o = void 0;
		})), o);
	}
	return {
		async compile(e) {
			if (t.signal.aborted || e.signal?.aborted || e.projectGeneration < n) return Q("cancelled", "Instrument compilation was cancelled.");
			let r = await l();
			return t.signal.aborted || e.signal?.aborted || e.projectGeneration < n ? Q("cancelled", "Instrument compilation was cancelled.") : r?.compile(e) ?? Q("worker-unavailable", "Player Instrument compiler is unavailable.");
		},
		reset(e) {
			a?.reset(e), n = e;
		},
		releaseIdle() {
			a?.releaseIdle();
		},
		dispose() {
			t.signal.aborted || (t.abort(), i?.dispose(), a?.dispose());
		}
	};
}
function _i({ compilerUrl: e, clock: t = "follower", onClockMismatch: n = () => {} }) {
	let r = 48e3, i = gi(e), a = new AbortController(), o = new URL(import.meta.url).origin === location.origin ? void 0 : ui, s = Qr({
		compiler: i,
		preferredSampleRate: r,
		masterGain: !0,
		loadWorklet: (e) => li(e, a.signal),
		...o && { createPlanningWorker() {
			let e = URL.createObjectURL(new Blob([o], { type: "text/javascript" }));
			try {
				return new Worker(e);
			} finally {
				URL.revokeObjectURL(e);
			}
		} },
		createContext() {
			try {
				return new AudioContext({ sampleRate: r });
			} catch (e) {
				if (!(e instanceof DOMException) || e.name !== "NotSupportedError") throw e;
				return new AudioContext();
			}
		}
	}), c = ai(s, t, n), l = () => c.setVisible(document.visibilityState !== "hidden");
	return document.addEventListener("visibilitychange", l), l(), {
		...c,
		setRoot(e, t, n, r, i) {
			c.setRoot({
				...wr(e, t, n, r, null),
				sampleSources: i
			});
		},
		activate: s.activateAudioFromGesture,
		setMasterGain: s.setMasterGain,
		getSnapshot: s.getSnapshot,
		subscribe: s.subscribe,
		dispose() {
			a.abort(), document.removeEventListener("visibilitychange", l), c.dispose(), s.dispose();
		}
	};
}
//#endregion
export { _i as createPlayerMusicEngine };
