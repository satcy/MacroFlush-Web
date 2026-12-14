import { A as e, C as t, J as n, K as r, O as i, S as a, T as o, X as s, a as c, b as l, c as u, f as d, i as f, j as p, k as m, l as h, m as g, o as _, q as v, r as y, s as b, t as x, u as S } from "./musicOutputContracts-C5PZUc0e.js";
var C = "macroflush-raw-v1", w = Object.freeze({
	state: 8,
	locals: 16,
	stack: 32,
	instructions: 256,
	work: 64,
	loopDepth: 2,
	loopProduct: 16
}), T = Object.freeze({
	voices: 24,
	workPerSample: 24 * w.work
}), E = [
	"t",
	"note",
	"vel",
	"sampleRate"
], D = Object.freeze([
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
function O(e) {
	throw Error(`Invalid raw program. ${e}`);
}
var k = (e, t, n) => typeof e == "number" && Number.isInteger(e) && e >= t && e <= n;
function A(e) {
	let t = e;
	(!t || typeof t != "object" || t.version !== 1 || Object.keys(t).some((e) => ![
		"version",
		"state",
		"locals",
		"instructions"
	].includes(e)) || !Array.isArray(t.state) || t.state.length > w.state || !k(t.locals, 0, w.locals) || !Array.isArray(t.instructions) || !k(t.instructions.length, 1, w.instructions)) && O("Bad version or limits.");
	let n = /* @__PURE__ */ new Set();
	for (let e of t.state) (!e || typeof e != "object" || !s(e.name) || n.has(e.name) || !Number.isFinite(e.initial) || Object.is(e.initial, -0) || Object.keys(e).some((e) => e !== "name" && e !== "initial")) && O("Invalid state slot."), n.add(e.name);
	return t;
}
function j(e) {
	let t = A(e), { instructions: n } = t, r = [0], i = [0], a = 0, o = 0;
	for (let [e, s] of n.entries()) {
		(!Array.isArray(s) || !k(s[0], 0, 22)) && O("Unknown opcode.");
		let [c, l] = s, u = e + 1, d = 0, f = 0, p = 1, m = c <= 5 || c === 19 || c === 20 || c === 21;
		switch ((s.length !== (m ? 2 : 1) || m && typeof l != "number") && O("Invalid instruction operand."), c) {
			case 0:
				Number.isFinite(l) || O("Non-finite literal."), Object.is(l, -0) && O("Non-canonical literal."), f = 1;
				break;
			case 1:
				k(l, 0, E.length - 1) || O("Invalid input slot."), f = 1;
				break;
			case 2:
			case 4:
				k(l, 0, t.state.length - 1) || O("Invalid state slot."), d = +(c === 4), f = 1 - d;
				break;
			case 3:
			case 5:
				k(l, 0, t.locals - 1) || O("Invalid local slot."), d = +(c === 5), f = 1 - d;
				break;
			case 11:
			case 12:
				d = f = 1;
				break;
			case 21:
			case 20:
				k(l, u, n.length - 1) || O("Jump must target a later instruction."), d = +(c === 21);
				break;
			case 19:
				k(l, 0, D.length - 1) || O("Unrecognized math operation."), d = D[l].arity, p = D[l].cost, f = 1;
				break;
			case 22:
				d = 1;
				break;
			default: d = 2, f = 1;
		}
		let h = r[e], g = i[e];
		(h === void 0 || g === void 0) && O("Unreachable instruction."), (h < d || c === 22 && h !== 1) && O("Stack underflow or invalid return.");
		let _ = h - d + f, v = g + p;
		if (a = Math.max(a, _), o = Math.max(o, v), (a > w.stack || o > w.work) && O("Execution budget exceeded."), c === 22) continue;
		let y = (e) => {
			e >= n.length && O("Missing return."), r[e] !== void 0 && r[e] !== _ && O("Branches have different stack heights."), r[e] = _, i[e] = Math.max(i[e] ?? 0, v);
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
var M = "macroflush-softclip-v1", N = Object.freeze({
	nodes: 64,
	connections: 128,
	depth: 32,
	expressions: 256,
	params: 32,
	bytes: 131072
}), P = Object.freeze({
	portableNyquist: 22050,
	filterQ: 1e3,
	gain: 16,
	softClipDrive: 16
}), ee = Object.freeze({
	nodes: 4,
	workPerSample: 128,
	softClipWork: 8,
	activeNodes: 80,
	scheduledNodes: 128
}), F = 2 ** -126;
function te(e) {
	return e.version < 4 && e.nodes[0].kind === "raw";
}
function ne(e) {
	return e.kind === "raw" || e.kind === "softClip";
}
function re(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e) i.kind === "raw" ? (n++, r += j(i.program).maxWork) : i.kind === "softClip" && (r += ee.softClipWork), ne(i) && t++;
	return {
		count: t,
		raw: n,
		work: r
	};
}
var ie = class extends Error {
	expression;
	constructor(e, t) {
		super(e), this.expression = t;
	}
};
function I(e, t) {
	let n = `Invalid Instrument IR. ${e}`;
	throw t ? new ie(n, t.expression) : Error(n);
}
function L(e, t, n) {
	return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((e) => !t.includes(e))) && I(`Invalid ${n}.`), e;
}
function ae(e, t) {
	return (typeof e != "number" || !Number.isFinite(e)) && I(`Non-finite ${t}.`), Object.is(e, -0) && I(`Non-canonical ${t}.`), e;
}
function oe(e, t, n) {
	return (typeof e != "number" || !Number.isInteger(e) || Object.is(e, -0) || e < 0 || e >= t) && I(`Invalid ${n}.`), e;
}
function se(e, t, n) {
	(!Array.isArray(e) || e.length > t.max || e.length < (t.min ?? 0)) && I(`${n} limit.`);
	for (let t = 0; t < e.length; t++) Object.prototype.hasOwnProperty.call(e, t) || I(`Sparse ${n.toLowerCase()} array.`);
	return e;
}
function R(e, t, n) {
	e && (e.value < 0 || e.value > t) && I(`Constant ${n} must be between 0 and ${t}.`, e);
}
function ce(e, t) {
	let n = ae(e, t);
	(n <= 0 || n > 60) && I(`${t} must be greater than 0 and at most 60 seconds.`);
}
function le(e) {
	let t = ae(e, "releaseFade duration");
	(t <= 0 || t > .05) && I("releaseFade must be greater than 0 and at most 0.05 seconds.");
}
function ue(e) {
	return e === "white" || e === "pink";
}
function de(e) {
	return typeof e == "number" && Number.isInteger(e) && !Object.is(e, -0) && e >= 0 && e <= 4294967295;
}
function fe(e) {
	return e === "linear" || e === "exponential";
}
function pe(e) {
	return e === "<" || e === "<=" || e === ">" || e === ">=" || e === "===" || e === "!==";
}
function me(e, t, n) {
	switch (e) {
		case "<": return t < n;
		case "<=": return t <= n;
		case ">": return t > n;
		case ">=": return t >= n;
		case "===": return t === n;
		case "!==": return t !== n;
	}
}
function he(e, t, n) {
	e === "div" && n === 0 && I("Constant division by zero.");
	let r = e === "add" ? t + n : e === "sub" ? t - n : e === "mul" ? t * n : t / n;
	return ae(r === 0 ? 0 : r, "constant expression");
}
function ge(e) {
	return e === "sine" || e === "triangle" || e === "saw" || e === "square";
}
function _e(e) {
	let t = L(e, [
		"name",
		"default",
		"min",
		"max",
		"step"
	], "parameter");
	s(t.name) || I("Invalid parameter name.");
	let n = ae(t.default, "parameter default");
	t.min !== void 0 && ae(t.min, "parameter minimum") > n && I(`Default is below minimum for ${t.name}.`), t.max !== void 0 && ae(t.max, "parameter maximum") < n && I(`Default exceeds maximum for ${t.name}.`), t.step !== void 0 && ae(t.step, "parameter step") <= 0 && I(`Step must be positive for ${t.name}.`);
}
function z(e) {
	let t = L(e, [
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
		let r = ae(t[e], `ADSR ${e}`);
		(r < 0 || r > n) && I(`ADSR ${e} must be between 0 and ${n}.`);
	}
}
function ve(e) {
	let t = L(e, [
		"version",
		"oneShot",
		"releaseFade",
		"params",
		"nodes",
		"output",
		"connections"
	], "patch"), n = t.version === 4, r = t.version === 3 || n, i = t.version === 2 || r;
	!i && t.version !== 1 && I("Unsupported version."), Object.prototype.hasOwnProperty.call(t, "oneShot") && (i || I("One-shot requires IR v2."), ce(t.oneShot, "One-shot duration")), Object.prototype.hasOwnProperty.call(t, "releaseFade") && (r || I("releaseFade requires IR v3."), t.oneShot !== void 0 && I("releaseFade and oneShot cannot be combined."), le(t.releaseFade));
	let a = se(t.params, { max: N.params }, "Parameter"), o = se(t.nodes, {
		min: 1,
		max: N.nodes
	}, "Node"), c = se(t.connections, { max: N.connections }, "Connection"), l = /* @__PURE__ */ new Set();
	for (let e of a) _e(e), l.has(e.name) && I(`Duplicate parameter ${e.name}.`), l.add(e.name);
	let u = 0;
	function d(e, t = 0) {
		try {
			return f(e, t);
		} catch (t) {
			throw t instanceof Error && !(t instanceof ie) ? new ie(t.message, e) : t;
		}
	}
	function f(e, t) {
		(t > N.depth || ++u > N.expressions) && I("Expression limit.");
		let n = e?.kind, i = (t) => ({
			value: t,
			expression: e
		});
		switch (n) {
			case "number": return i(ae(L(e, ["kind", "value"], "literal").value, "literal"));
			case "note":
			case "vel":
				L(e, ["kind"], "voice input");
				return;
			case "param": {
				let t = L(e, ["kind", "name"], "parameter reference").name;
				(!s(t) || !l.has(t)) && I("Unknown parameter reference.");
				return;
			}
			case "midiToHz": {
				let n = d(L(e, ["kind", "input"], "midiToHz").input, t + 1);
				return n && i(ae(440 * 2 ** ((n.value - 69) / 12), "constant MIDI frequency"));
			}
			case "compare": {
				r || I("Comparisons require IR v3.");
				let { operator: n, left: a, right: o } = L(e, [
					"kind",
					"operator",
					"left",
					"right"
				], "comparison");
				pe(n) || I("Unknown comparison operator.");
				let s = d(a, t + 1), c = d(o, t + 1);
				return s && c ? i(Number(me(n, s.value, c.value))) : void 0;
			}
			case "select": {
				r || I("Select requires IR v3.");
				let { condition: n, whenTrue: i, whenFalse: a } = L(e, [
					"kind",
					"condition",
					"whenTrue",
					"whenFalse"
				], "selection"), o = d(n, t + 1), s = d(i, t + 1), c = d(a, t + 1);
				return o === void 0 ? void 0 : o.value === 0 ? c : s;
			}
			case "add":
			case "sub":
			case "mul":
			case "div": {
				let { left: r, right: a } = L(e, [
					"kind",
					"left",
					"right"
				], "arithmetic expression"), o = d(r, t + 1), s = d(a, t + 1);
				return o && s ? i(he(n, o.value, s.value)) : void 0;
			}
			default: I("Unknown expression kind.");
		}
	}
	let p = (e) => {
		let t = e?.kind;
		if (t === "value") return d(L(e, ["kind", "value"], "control").value);
		if (t === "envelope") {
			let t = L(e, [
				"kind",
				"scale",
				"adsr"
			], "envelope control");
			return z(t.adsr), d(t.scale);
		}
		return I("Unknown control kind.");
	}, m = o.map((e, r) => {
		let a = e?.kind, s;
		switch (a) {
			case "osc":
				if (s = L(e, [
					"kind",
					"id",
					"wave",
					"frequency"
				], "oscillator"), ge(s.wave) || I("Unknown oscillator waveform."), s.frequency?.kind === "sweep") {
					i || I("Pitch sweeps require IR v2.");
					let e = L(s.frequency, [
						"kind",
						"from",
						"to",
						"seconds",
						"curve"
					], "pitch sweep");
					ce(e.seconds, "Pitch sweep duration"), fe(e.curve) || I("Unknown pitch sweep curve.");
					for (let t of [e.from, e.to]) {
						let n = d(t);
						R(n, P.portableNyquist, "pitch sweep frequency"), e.curve === "exponential" && n && n.value < F && I("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.", n);
					}
				} else R(d(s.frequency), P.portableNyquist, "oscillator frequency");
				break;
			case "noise":
				i || I("Noise requires IR v2."), s = L(e, [
					"kind",
					"id",
					"color",
					"seed"
				], "noise source"), (!ue(s.color) || !de(s.seed)) && I("Invalid noise color or seed.");
				break;
			case "lp":
			case "hp":
			case "bp":
				s = L(e, [
					"kind",
					"id",
					"cutoff",
					"q"
				], "filter"), R(p(s.cutoff), P.portableNyquist, "filter cutoff"), R(d(s.q), P.filterQ, "filter Q");
				break;
			case "gain":
				s = L(e, [
					"kind",
					"id",
					"level"
				], "gain node"), R(p(s.level), P.gain, "gain"), t.releaseFade !== void 0 && s.level.kind === "envelope" && I("releaseFade cannot be combined with a gain ADSR.");
				break;
			case "mix":
				s = L(e, ["kind", "id"], "mixer");
				break;
			case "raw":
				s = L(e, n ? [
					"kind",
					"id",
					"program",
					"oneShot"
				] : [
					"kind",
					"id",
					"program"
				], "raw processor"), !n && o.length !== 1 && I("A mixed raw processor requires IR v4."), !n && t.releaseFade !== void 0 && I("releaseFade is only available for voice()."), Object.prototype.hasOwnProperty.call(s, "oneShot") && ce(s.oneShot, "Raw source one-shot duration");
				break;
			case "softClip":
				n || I("softClip requires IR v4."), s = L(e, [
					"kind",
					"id",
					"drive"
				], "softClip processor"), R(d(s.drive), P.softClipDrive, "softClip drive");
				break;
			default: return I("Unknown node kind.");
		}
		return Object.is(s.id, r) || I("Node IDs must match node order."), a;
	}), h = re(o);
	n && h.count === 0 && I("IR v4 requires a Worklet node."), (h.count > ee.nodes || h.work > ee.workPerSample) && I("Instrument Worklet budget exceeded.");
	let g = oe(t.output, m.length, "output node"), _ = Array.from(m, () => /* @__PURE__ */ new Set());
	for (let e of c) {
		let [t, n] = se(e, {
			min: 2,
			max: 2
		}, "Connection indices"), r = oe(t, m.length, "connection source"), i = oe(n, m.length, "connection destination");
		_[i].has(r) && I("Duplicate connection."), _[i].add(r);
	}
	for (let [e, t] of m.entries()) {
		let n = _[e].size;
		(t === "osc" || t === "raw" || t === "noise" ? n !== 0 : t === "mix" ? n < 2 : n !== 1) && I(`Wrong input count for node ${e}.`);
	}
	let v = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), b = (e) => {
		v.has(e) && I("Signal graph contains a cycle.");
		let t = y.get(e);
		if (t !== void 0) return t;
		v.add(e);
		let n = 1 + Math.max(0, ...[..._[e]].map(b));
		return v.delete(e), n > N.depth && I("Signal graph depth limit."), y.set(e, n), n;
	};
	b(g), y.size !== m.length && I("Disconnected nodes."), new TextEncoder().encode(JSON.stringify(e)).byteLength > N.bytes && I("Byte limit.");
}
//#endregion
//#region src/music/musicVoiceAllocator.ts
var ye = Object.freeze({
	active: 32,
	retiring: 8
}), be = (e) => Math.round(.005 * e), xe = .15, Se = .25;
function Ce(e) {
	return {
		workletLookaheadSamples: Math.ceil(xe * e),
		workletRetirementSamples: Math.ceil(Se * e)
	};
}
function we(e) {
	return e.workletLookaheadSamples + e.workletRetirementSamples;
}
function Te(e) {
	return e.worklets?.count ?? Number(e.rawWork !== null);
}
function Ee(e) {
	let t = 0, n = 0, r = 0, i = 0;
	for (let a of e) t += Te(a), r += Number(a.rawWork !== null), n += a.worklets ? Number(a.worklets.raw > 0) : Number(a.rawWork !== null), i += a.worklets?.work ?? a.rawWork ?? 0;
	return {
		count: t,
		raw: n,
		standalone: r,
		work: i
	};
}
function De(e) {
	if (e.standalone > T.voices) return "raw-budget";
	if (e.work > T.workPerSample || e.count > ee.activeNodes) return e.count === e.standalone ? "raw-budget" : "worklet-budget";
}
var Oe = class extends Error {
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
function ke(e, t) {
	let n = e.identity, r = t.identity;
	return e.startSample - t.startSample || (n.origin === "script" ? r.origin === "script" ? n.sequence - r.sequence || (B(e, t) ? e.layerMember.index - t.layerMember.index : 0) : 1 : r.origin === "script" ? -1 : n.occurrence - r.occurrence || a(n.clipId, r.clipId) || a(n.scoreId, r.scoreId) || a(n.noteId, r.noteId) || (e.layerMember?.index ?? 0) - (t.layerMember?.index ?? 0));
}
var Ae = (e) => Number.isSafeInteger(e) && e >= 0;
function B(e, t) {
	let n = e.identity, r = t.identity;
	return e.layerMember && t.layerMember && e.startSample === t.startSample && n.occurrence === r.occurrence && n.clipId === r.clipId && n.scoreId === r.scoreId && n.noteId === r.noteId && (n.origin !== "script" && r.origin !== "script" || n.origin === r.origin && n.sequence === r.sequence);
}
var je = class extends Error {};
function Me(e, t, n) {
	for (let { identity: t } of e) if (t.origin === "script" && !Ae(t.sequence ?? -1)) throw new je(`Invalid scripted Instrument sequence for Clip "${t.clipId}".`);
	let r = [...e].sort(ke);
	for (let [e, i] of r.entries()) {
		let { startSample: a, offSample: o, endSample: s, rawWork: c, worklets: l } = i;
		if (!Ae(a) || !Ae(o) || !Ae(s) || a < t || a >= n || o <= a || s < o || !Ae(i.identity.occurrence) || c !== null && (!Ae(c) || c > w.work) || l && (c !== null || !Ae(l.count) || l.count < 1 || l.count > ee.nodes || !Ae(l.raw) || l.raw > l.count || !Ae(l.work) || l.work > ee.workPerSample)) throw new je("Invalid Instrument voice reservation.");
		if (e > 0 && ke(r[e - 1], i) === 0) throw new je("Duplicate Instrument voice reservation.");
	}
	let i = /* @__PURE__ */ new Map();
	for (let e = 0; e < r.length;) {
		let t = r[e], n = t.layerMember?.count ?? 1;
		if (!t.layerMember) {
			e++;
			continue;
		}
		if (!Number.isInteger(n) || n < 2 || n > 4) throw new je("Invalid Sample layer reservation size.");
		let a = r.slice(e, e + n);
		if (a.length !== n || a.some((e, r) => !B(t, e) || e.layerMember.index !== r || e.layerMember.count !== n || Te(e))) throw new je("Incomplete or invalid Sample layer reservation.");
		i.set(t, a), e += n;
	}
	return {
		attacks: r,
		layers: i
	};
}
function Ne(e, t) {
	if (!Ae(e)) throw Error("Invalid Instrument steal fade.");
	let n = 0, r = 0, i = [], a = [], o = [], s = /* @__PURE__ */ new Map(), c = t ? we(t) : 0;
	function l(e) {
		for (let [t, n] of s) n + c <= e && s.delete(t);
	}
	function u(e, n) {
		t && Te(e) && s.set(e, n);
	}
	function d(e) {
		if (!t || !Te(e)) return;
		let n = e.startSample, r = e.endSample + c, i = /* @__PURE__ */ new Set([n]);
		for (let t of s.keys()) t !== e && t.startSample > n && t.startSample < r && i.add(t.startSample);
		let a;
		for (let t of i) {
			let n = Te(e), r = e.worklets !== void 0, i = e.identity.origin === "script", o = i ? 0 : n, l = !i && r, u = i ? [e.identity] : [];
			for (let [i, a] of s) i === e || i.startSample > t || a + c <= t || (n += Te(i), r ||= i.worklets !== void 0, i.identity.origin === "script" ? u.push(i.identity) : (o += Te(i), l ||= i.worklets !== void 0));
			if (r && n > ee.scheduledNodes) {
				let e = !i && l && o > ee.scheduledNodes;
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
		throw new Oe(e.identity, t, n, r, i, o);
	}
	function m(s, c, f, m) {
		if (!Ae(c) || c < n) throw Error("Invalid Instrument allocation window.");
		let { attacks: h, layers: g } = Me(s, n, c), _ = [];
		function v(e) {
			for (let t of [a, o]) for (let n = t.length - 1; n >= 0; n--) t[n].endSample <= e && t.splice(n, 1);
		}
		function y(t, n) {
			let r = n + Math.min(e, t.endSample - n);
			return r !== t.endSample && (n < r && o.push({
				voice: t,
				endSample: r
			}), u(t, r), _.push({
				type: "cut",
				voice: t,
				startSample: n,
				endSample: r,
				reason: "script-tail-shortened"
			}), !0);
		}
		function b(e) {
			let t = a.findIndex((e) => e.voice.identity.origin === "script");
			if (t < 0) return !1;
			let [{ voice: n, endSample: r }] = a.splice(t, 1);
			return y(n, e) || o.push({
				voice: n,
				endSample: r
			}), !0;
		}
		function S(t, n) {
			let r = (e) => e === t || B(e, t), s = (t, r) => {
				let i = Math.min(r, n + e);
				i > n && o.push({
					voice: t,
					endSample: i
				}), _.push({
					type: "cut",
					voice: t,
					startSample: n,
					endSample: Math.max(n, i)
				});
			};
			for (let e = i.length - 1; e >= 0; e--) {
				let t = i[e];
				r(t) && (i.splice(e, 1), s(t, t.endSample));
			}
			for (let e = a.length - 1; e >= 0; e--) {
				let t = a[e];
				r(t.voice) && (a.splice(e, 1), s(t.voice, t.endSample));
			}
		}
		function C(e) {
			return i.reduce((t, n, r) => n.offSample <= e && (t < 0 || n.offSample < i[t].offSample) ? r : t, -1);
		}
		function w(t) {
			let n = C(t);
			for (; n >= 0;) {
				let [r] = i.splice(n, 1);
				if (v(r.offSample), r.endSample > r.offSample) {
					if (r.seekCarry === void 0) for (; a.length >= ye.retiring;) {
						let e = a.find((e) => e.voice.seekCarry !== void 0);
						if (!e) break;
						S(e.voice, r.offSample);
					}
					if (a.length < ye.retiring || r.seekCarry === void 0 && r.identity.origin !== "script" && b(r.offSample)) a.push({
						voice: r,
						endSample: r.endSample
					});
					else if (r.seekCarry !== void 0) {
						S(r, r.offSample);
						let t = Math.min(r.endSample, r.offSample + e);
						t > r.offSample && o.push({
							voice: r,
							endSample: t
						}), _.push({
							type: "cut",
							voice: r,
							startSample: r.offSample,
							endSample: t
						});
					} else r.identity.origin === "script" ? y(r, r.offSample) || o.push({
						voice: r,
						endSample: r.endSample
					}) : (u(r, r.offSample), _.push({
						type: "cut",
						voice: r,
						startSample: r.offSample,
						endSample: r.offSample
					}));
				}
				n = C(t);
			}
			v(t);
		}
		for (let n = 0; n < h.length;) {
			let s = h[n], c = g.get(s), v = c?.length ?? 1;
			n += v;
			let y = s.startSample;
			w(y), l(y - (t?.workletLookaheadSamples ?? 0));
			let C = s.identity.origin === "script", E = Te(s), D = C || E ? [
				...i,
				...a.map((e) => e.voice),
				...o.map((e) => e.voice)
			] : [];
			if (C) {
				let e = D.filter((e) => e.identity.origin === "script").length + v;
				e > x.liveVoices && p(s, y, "script-voice-budget", e, x.liveVoices);
			}
			let O = E ? Ee([...D, s]) : void 0, k = O && De(O);
			if (k && O) {
				let e = D.filter((e) => e.identity.origin === "script" && Te(e)), t = !C && e.length > 0 && De(Ee([...D.filter((e) => e.identity.origin !== "script"), s]));
				t ? k = t : (C || e.length) && (O.standalone > T.voices && p(s, y, "raw-voice-budget", O.standalone, T.voices, e), O.work > T.workPerSample && p(s, y, k + "-work", O.work, T.workPerSample, e), p(s, y, k + "-nodes", O.count, ee.activeNodes, e));
			}
			let A = Math.max(0, i.length + v - ye.active), j = [];
			for (let e of i) {
				if (j.length >= A) break;
				e.seekCarry === void 0 || j.includes(e) || (e.layerMember ? j.push(...i.filter((t) => B(e, t))) : j.push(e));
			}
			let M = [];
			for (let e of i) {
				if (M.length + j.length >= A) break;
				j.includes(e) || M.includes(e) || (e.layerMember ? M.push(...i.filter((t) => B(e, t))) : M.push(e));
			}
			let N = j.length ? a.filter(({ voice: e }) => j.some((t) => B(t, e))) : [];
			if (a.length + M.length > ye.retiring) for (let e of a) {
				if (a.length - N.length + M.length <= ye.retiring) break;
				e.voice.seekCarry === void 0 || N.includes(e) || (e.voice.layerMember ? N.push(...a.filter((t) => !N.includes(t) && B(e.voice, t.voice))) : N.push(e));
			}
			let P = a.length - N.length + M.length, F = Math.max(0, P - ye.retiring);
			if (!k && F && (C || a.filter((e) => e.voice.identity.origin === "script").length < F) && (k = "retiring-budget", (C || i.some((e) => e.identity.origin === "script")) && p(s, y, k, P, ye.retiring, [...i, ...a.map((e) => e.voice)])), !k) {
				let e = d(s);
				if (e && (k = "worklet-reservation-budget", e.scripts.length)) throw new Oe(s.identity, y, k, e.count, ee.scheduledNodes, e.scripts);
			}
			if (k) {
				r++, _.push({
					type: "skip",
					voice: s,
					reason: k
				});
				continue;
			}
			if (A > j.length && (C || i.some((e) => e.identity.origin === "script")) && p(s, y, "active-voice-budget", i.length + v, ye.active, i), !(c ? m ? m(c) : !f : f?.(s) !== !1)) {
				C && p(s, y, "graph-admission", 1, 0);
				continue;
			}
			for (let e of j) S(e, y);
			for (let { voice: e } of N) S(e, y);
			for (let e = 0; e < F; e++) b(y);
			if (M.some((e) => e.layerMember)) for (let t of a) {
				if (!M.some((e) => B(e, t.voice))) continue;
				let n = Math.min(t.endSample, y + e);
				n !== t.endSample && (t.endSample = n, _.push({
					type: "cut",
					voice: t.voice,
					startSample: y,
					endSample: n
				}));
			}
			for (let t of M) {
				i.splice(i.indexOf(t), 1);
				let n = Math.min(t.endSample, y + e);
				y < n && a.push({
					voice: t,
					endSample: n
				}), u(t, n), _.push({
					type: "cut",
					voice: t,
					startSample: y,
					endSample: n
				});
			}
			if (c) for (let e of c) i.push(e), _.push({
				type: "start",
				voice: e
			});
			else i.push(s), u(s, s.endSample), _.push({
				type: "start",
				voice: s
			});
		}
		return c > n && (w(c - 1), l(c - (t?.workletLookaheadSamples ?? 0))), n = c, _;
	}
	function h(e, t = !1) {
		t || s.delete(e);
		let n = i.indexOf(e);
		n >= 0 && i.splice(n, 1);
		for (let t of [a, o]) {
			let n = t.findIndex((t) => t.voice === e);
			n >= 0 && t.splice(n, 1);
		}
	}
	return {
		schedule: m,
		trackWorkletEnd: u,
		readWorkletEnds: () => [...s],
		workletReservationFits: f,
		restore(e, r = !1) {
			r || (i.length = 0, a.length = 0, o.length = 0);
			for (let { plan: r, releaseSample: o, endSample: s } of e) s + c > n - (t?.workletLookaheadSamples ?? 0) && u(r, s), !(r.startSample >= n || s < n) && (o < n ? a.push({
				voice: r,
				endSample: s
			}) : i.push(r));
			i.sort((e, t) => (e.seekCarry ?? e.startSample) - (t.seekCarry ?? t.startSample) || ke(e, t));
		},
		cancel: h,
		fadeSeekCarry(e, t) {
			h(e), o.push({
				voice: e,
				endSample: t
			});
		},
		getCounts: () => ({
			active: i.length,
			retiring: a.length,
			raw: Ee([
				...i,
				...a.map((e) => e.voice),
				...o.map((e) => e.voice)
			]).raw,
			skipped: r
		})
	};
}
//#endregion
//#region src/music/sampleWav.ts
var V = Object.freeze({
	inputBytes: 32 * 1024 ** 2,
	workingBytes: 132 * 1024 ** 2,
	seconds: 30,
	concurrentDecodes: 2,
	minRate: 8e3,
	maxRate: 96e3
}), H = class extends Error {
	code;
	reason;
	constructor(e, t, n, r) {
		super(t), this.code = e, this.reason = r, this.name = "SampleAudioError", n && (this.transient = n);
	}
}, U = class extends H {
	durationSeconds;
	constructor(e) {
		super("duration-limit", "Sample WAV: sample exceeds 30 seconds."), this.durationSeconds = e;
	}
}, Pe = class extends H {
	sourceFailure;
	constructor(e, t) {
		super("source-unavailable", t), this.sourceFailure = e;
	}
}, Fe = 4096, Ie = [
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
], Le = (e) => Number.isSafeInteger(e) && e >= V.minRate && e <= V.maxRate;
function Re(e) {
	throw new H("wav-format", `Sample WAV: ${e}.`);
}
function ze(e) {
	if (!Number.isSafeInteger(e) || e < 0 || e > V.inputBytes) throw new H("input-limit", `Sample input has ${e} bytes; maximum is ${V.inputBytes}.`);
}
function Be(e, t) {
	ze(e.byteLength), Le(t) || Re("unsupported output sample rate");
	let n = new DataView(e), r = (e, t) => [...t].every((t, r) => n.getUint8(e + r) === t.charCodeAt(0));
	(e.byteLength < 44 || !r(0, "RIFF") || !r(8, "WAVE") || n.getUint32(4, !0) + 8 !== e.byteLength) && Re("invalid RIFF length or type");
	let i, a, o = 0;
	for (let t = 12; t < e.byteLength;) {
		(++o > Fe || t + 8 > e.byteLength) && Re("too many or truncated chunks");
		let s = n.getUint32(t + 4, !0), c = t + 8, l = c + s, u = l + (s & 1 && (l !== e.byteLength || r(t, "data")) ? 1 : 0);
		if (u > e.byteLength && Re("chunk length exceeds file"), r(t, "fmt ")) {
			(i || a || ![
				16,
				18,
				40
			].includes(s)) && Re("invalid or duplicate format chunk");
			let e = n.getUint16(c, !0), t = n.getUint16(c + 2, !0), r = n.getUint32(c + 4, !0), o = n.getUint16(c + 14, !0), l = t * o / 8;
			e === 65534 && s === 40 ? (n.getUint16(c + 16, !0) !== 22 || n.getUint16(c + 18, !0) !== o || !Ie.every((e, t) => n.getUint8(c + 24 + t) === e)) && Re("unsupported extensible PCM format") : (e !== 1 || s === 40 || s === 18 && n.getUint16(c + 16, !0) !== 0) && Re("unsupported PCM format; use 16/24-bit PCM WAV, mono or stereo"), (t !== 1 && t !== 2 || o !== 16 && o !== 24 || !Le(r) || n.getUint16(c + 12, !0) !== l || n.getUint32(c + 8, !0) !== r * l) && Re("unsupported channels, sample rate, bit depth or PCM alignment"), i = {
				channels: t,
				sourceRate: r,
				bits: o,
				align: l
			};
		}
		r(t, "data") && ((!i || !s || s % i.align) && Re("missing format or invalid PCM data length"), a ??= {
			dataOffset: c,
			dataBytes: s
		}), t = u;
	}
	(!i || !a) && Re("missing format or data");
	let { channels: s, sourceRate: c, bits: l, align: u } = i, d = a.dataBytes / u;
	if (d > V.seconds * c) throw new U(d / c);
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
function Ve(e, t) {
	let { dataOffset: n, dataBytes: r, channels: i, sourceRate: a, bits: o } = t, s = Be(e, a);
	(s.dataOffset !== n || s.dataBytes !== r || s.channels !== i || s.bits !== o || s.sourceRate !== a) && Re("WAV input changed after inspection");
	let c = new ArrayBuffer(44 + r + (r & 1)), l = new DataView(c), u = (e, t) => [...t].forEach((t, n) => l.setUint8(e + n, t.charCodeAt(0)));
	u(0, "RIFF"), u(8, "WAVE"), u(12, "fmt "), u(36, "data");
	let d = i * o / 8;
	return l.setUint32(4, c.byteLength - 8, !0), l.setUint32(16, 16, !0), l.setUint16(20, 1, !0), l.setUint16(22, i, !0), l.setUint32(24, a, !0), l.setUint32(28, a * d, !0), l.setUint16(32, d, !0), l.setUint16(34, o, !0), l.setUint32(40, r, !0), new Uint8Array(c, 44, r).set(new Uint8Array(e, n, r)), c;
}
//#endregion
//#region src/music/sampleBandlimited.ts
var He = "bandlimited-v1", Ue = 32, We = Ue / 2, Ge = 1025 * Ue, Ke = .6931471805599453, qe = Object.freeze({
	retainedBytes: 64 * 1024 ** 2,
	entryBytes: 24 * 1024 ** 2,
	concurrentJobs: 2,
	pitchCents: l
});
function Je(e) {
	return Number.isInteger(e) && e >= 0 && e <= 127;
}
function Ye({ rootNote: e, cents: t }) {
	if (!Je(e) || !Number.isInteger(t) || Math.abs(t) > qe.pitchCents) throw RangeError("Invalid Sample tuning.");
}
function Xe(e, t) {
	if (Ye(e), !Je(t)) return;
	let n = 100 * (t - e.rootNote) + e.cents;
	if (Math.abs(n) > qe.pitchCents) return;
	let r = n / 100 / 12, i = Math.floor(r), a = (r - i) * Ke, o = 1, s = 1;
	for (let e = 1; e <= 18; e++) s *= a / e, o += s;
	return i === -1 && (o *= .5), i === 1 && (o *= 2), Math.fround(o);
}
function Ze(e) {
	let t = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(4));
	return t.setFloat32(0, e), t.getUint32(0);
}
function W(e, t) {
	if (typeof e.revision != "string" || !e.revision || !Number.isSafeInteger(e.sampleRate) || e.sampleRate < V.minRate || e.sampleRate > V.maxRate || e.channels !== 1 && e.channels !== 2 || !Number.isSafeInteger(e.frames) || e.frames < 1 || e.frames > V.seconds * e.sampleRate) throw RangeError("Invalid decoded Sample shape.");
	if (t.order !== "forward-decoded" || !Number.isSafeInteger(t.startFrame) || !Number.isSafeInteger(t.endFrame) || t.startFrame < 0 || t.endFrame <= t.startFrame || t.endFrame > e.frames) throw RangeError("Invalid Sample trim on the decoded frame grid.");
}
function Qe(e, t, n) {
	let { trimStartUs: r, trimEndUs: i } = e;
	if (!Number.isSafeInteger(r) || r < 0 || i !== "eof" && (!Number.isSafeInteger(i) || i <= r)) throw RangeError("Invalid authored Sample trim.");
	let a = (e) => Math.round(e * t.sourceRate / 1e6), o = a(r), s = i === "eof" ? t.frames : a(i), c = (e) => Math.round(e * n.sampleRate / t.sourceRate), l = c(o), u = c(s), d = s === t.frames ? Math.min(u, n.frames) : u;
	if (o >= s || s > t.frames || !Number.isSafeInteger(l) || !Number.isSafeInteger(d) || l < 0 || l >= d || d > n.frames) throw RangeError("Invalid Sample trim on the decoded frame grid.");
	return {
		order: "forward-decoded",
		startFrame: l,
		endFrame: d
	};
}
function $e(e, t, n) {
	return {
		startFrame: Math.floor(t * e) - We + 1,
		endFrame: Math.floor((n - 1) * e) + We + 1
	};
}
function et(e, t, n, r) {
	let i = Math.max(0, t + e.startFrame), a = Math.min(n, t + e.endFrame);
	return r ? {
		startFrame: n - a,
		endFrame: n - i
	} : {
		startFrame: i,
		endFrame: a
	};
}
function tt(e, t, n, r, i) {
	if (W(e, t), n !== "forward" && n !== "reverse") throw RangeError("Invalid Sample direction.");
	let a = Xe(r, i);
	if (a === void 0) return;
	let o = n === "forward" ? {
		startInPlaybackOrder: t.startFrame,
		endInPlaybackOrder: t.endFrame
	} : {
		startInPlaybackOrder: e.frames - t.endFrame,
		endInPlaybackOrder: e.frames - t.startFrame
	}, s = Math.ceil((t.endFrame - t.startFrame) / a), c = Float32Array.BYTES_PER_ELEMENT * e.channels * s, l = $e(a, 0, s), u = et(l, o.startInPlaybackOrder, e.frames, n === "reverse"), d = Float32Array.BYTES_PER_ELEMENT * (u.endFrame - u.startFrame) * e.channels, f = Float32Array.BYTES_PER_ELEMENT * (l.endFrame - l.startFrame), p = Float64Array.BYTES_PER_ELEMENT * Ge;
	return {
		key: JSON.stringify([
			He,
			e.revision,
			e.sampleRate,
			e.channels,
			e.frames,
			o.startInPlaybackOrder,
			o.endInPlaybackOrder,
			n,
			Ze(a)
		]),
		recipe: {
			source: { ...e },
			forwardTrim: { ...t },
			direction: n,
			tuning: { ...r },
			note: i
		},
		playbackTrim: o,
		inputWindow: u,
		step: a,
		outputFrames: s,
		outputBytes: c,
		workingBytes: d + f + p + 2 * c
	};
}
function G(e, t) {
	if (!e?.source || !e.forwardTrim || !e.tuning) throw RangeError("Missing bandlimited Sample recipe.");
	let { source: n, forwardTrim: r, direction: i, tuning: a, note: o } = e, s = tt(n, r, i, a, o);
	if (s === void 0 || s.key !== t) throw RangeError("Invalid bandlimited Sample plan key.");
	return s;
}
//#endregion
//#region src/music/sampleVoicePlan.ts
function K(e, t) {
	let n = e[0];
	if (t < n.sample) return 0;
	for (let r of e.slice(1)) {
		if (t < r.sample) return n.gain + (r.gain - n.gain) * (t - n.sample) / (r.sample - n.sample);
		n = r;
	}
	return n.gain;
}
function nt(e, { startFrame: t, endFrame: n }) {
	if (!Number.isSafeInteger(e) || !Number.isSafeInteger(t) || !Number.isSafeInteger(n) || t < 0 || t >= n || n > e) throw RangeError("Invalid decoded Sample frame range.");
	return {
		startFrame: e - n,
		endFrame: e - t
	};
}
function rt(e, t, n, r) {
	if (e.derivedSource) return null;
	let i = e.loop;
	if (!i || t <= e.startSample || t >= e.endSample) return null;
	let a = t - e.startSample, o = e.offsetSeconds * r + a * e.rate * r / n, s = i.endFrame - i.startFrame;
	return {
		offsetSeconds: (o < i.endFrame ? o : i.startFrame + (o - i.startFrame) % s) / r,
		envelope: [{
			sample: t,
			gain: K(e.envelope, t)
		}, ...e.envelope.filter((e) => e.sample > t)]
	};
}
var it = 1 / 16, q = 16, at = class extends Error {
	detail;
	constructor(e) {
		super(`${e} Edit this note in the Score.`), this.detail = e;
	}
};
function J(e, t) {
	let n = (e) => Math.round(e * t.sourceRate / 1e6);
	return {
		startFrame: n(e.trimStartUs),
		endFrame: e.trimEndUs === "eof" ? t.frames : n(e.trimEndUs)
	};
}
function ot(e, t, n) {
	let { startFrame: r, endFrame: i } = J(e, t), a = (e) => Math.round(e * n.sampleRate / t.sourceRate), o = a(r), s = i === t.frames ? Math.min(a(i), n.length) : a(i);
	if (r < 0 || r >= i || i > t.frames || o >= s || s > n.length) throw new H("trim-range", `Reverse Sample trim frames [${o}, ${s}) must select at least one frame within the decoded buffer (${n.length} frames).`);
	return nt(n.length, {
		startFrame: o,
		endFrame: s
	});
}
function st(e, t, n, r) {
	if (r) return {
		valid: !0,
		...r
	};
	let { startFrame: i, endFrame: a } = J(e, t), o = i / t.sourceRate, s = Math.min(a / t.sourceRate, n.length / n.sampleRate) - o;
	return {
		valid: i < a && a <= t.frames,
		offsetSeconds: o,
		durationSeconds: s
	};
}
function Y(e, t) {
	return Math.fround(2 ** ((t - e.rootNote + e.cents / 100) / 12));
}
function X(e, t) {
	let n = Y(e, t);
	if (!Number.isFinite(n) || n < it || n > q) throw new at(`Sample playback rate ${n} is outside the supported range 1/16–16.`);
	return n;
}
function Z({ recipe: { forwardTrim: e } }) {
	return e.endFrame - e.startFrame;
}
function ct(e, t, n, r) {
	if (r?.bandlimited) {
		let i = Xe(e, t) ?? .5;
		return Math.round(Z(r.bandlimited) * n / r.bandlimited.recipe.source.sampleRate / i);
	}
	let i = Math.max(it, Y(e, t)), a = r ? st(r.settings, r.info, r.buffer, r.trim).durationSeconds : Math.min(V.seconds, e.trimEndUs === "eof" ? V.seconds : (e.trimEndUs - e.trimStartUs) / 1e6 + 1 / V.minRate) + 1 / n;
	return Math.ceil(Math.max(0, a) * n / i);
}
function lt(e, t, n, { startSample: r, offSample: i, clipEndSample: a, note: o }, s, c, l) {
	let { sampleRate: u } = n;
	if (l && (s || u !== 48e3 || u !== l.recipe.source.sampleRate || n.length !== l.outputFrames || o !== l.recipe.note || e.rootNote !== l.recipe.tuning.rootNote || e.cents !== l.recipe.tuning.cents)) throw Error("The prepared Sample interpolation does not match this voice.");
	let d = l?.step ?? X(e, o), f = l ? Z(l) : void 0, { valid: p, offsetSeconds: m, durationSeconds: h } = l && f !== void 0 ? {
		valid: !0,
		offsetSeconds: l.playbackTrim.startInPlaybackOrder / u,
		durationSeconds: f / u
	} : st(e, t, n, c);
	if (!p) throw Error("Sample trim is outside the supported range.");
	if (s) {
		let e = (s.endFrame - s.startFrame) / d;
		if (e < 2) throw Error(`Sample loop period is ${e} output samples; the minimum is 2.`);
	}
	let g = f ?? h * u, _ = s ? a : Math.min(a, r + Math.round(g / d)), v = e.mode === "gate", y = v ? Math.min(i, _) : _, b = v ? Math.min(_, y + Math.round(e.adsr.release * u)) : _;
	if (b - r < 2 || y <= r) throw Error("Sample playback needs at least two output samples.");
	return l ? {
		startSample: r,
		hardEnd: _,
		offSample: y,
		endSample: b,
		gate: v,
		derivedSource: {
			sampleRate: u,
			frames: l.outputFrames
		}
	} : {
		startSample: r,
		hardEnd: _,
		offSample: y,
		endSample: b,
		rate: d,
		offsetSeconds: m,
		durationSeconds: h,
		gate: v
	};
}
function ut(e, t, n, r, i, a, o) {
	let { sampleRate: s } = n, { velocity: c } = r, l = lt(e, t, n, r, i, a, o), { startSample: u, hardEnd: d, offSample: f, endSample: p, gate: m } = l, h = Math.floor((p - u) / 2), g = Math.min(be(s), h), _ = p === d ? p - g : p, v = Math.min(f, _), y = m ? Math.round(e.adsr.attack * s) : g, b = Math.min(v, u + (m && p - u > be(s) ? y : Math.min(y, h))), x = e.gain * c / 127, S = m && y ? x * (b - u) / y : x, C = [{
		sample: u,
		gain: 0
	}, {
		sample: b,
		gain: S
	}];
	if (m && b - u === y) {
		let t = Math.round(e.adsr.decay * s), n = Math.min(v, b + t), r = t ? (n - b) / t : 1;
		C.push({
			sample: n,
			gain: x * (1 - (1 - e.adsr.sustain) * r)
		});
	}
	if (m && f < _) {
		let t = K(C, f);
		C.push({
			sample: f,
			gain: t
		});
		let n = Math.round(e.adsr.release * s), r = n ? (_ - f) / n : 1;
		C.push({
			sample: _,
			gain: t * Math.max(0, 1 - r)
		});
	} else C.push({
		sample: _,
		gain: K(C, _)
	});
	C.push({
		sample: p,
		gain: 0
	});
	let w = {
		startSample: u,
		offSample: f,
		endSample: p,
		envelope: C
	};
	return "derivedSource" in l ? {
		...w,
		derivedSource: l.derivedSource
	} : {
		startSample: u,
		offSample: f,
		endSample: p,
		rate: l.rate,
		offsetSeconds: l.offsetSeconds,
		durationSeconds: l.durationSeconds,
		envelope: C,
		...i ? { loop: i } : {}
	};
}
function dt(e, t, n, r) {
	let i = ut(e.settings, e.info, e.buffer, {
		...n,
		note: n.pitch,
		clipEndSample: r
	}, e.loop, e.trim, e.bandlimited);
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
function ft(e, t, n, r, i, a = 0) {
	let o = e.createBufferSource(), s, c;
	try {
		return s = e.createGain(), s.gain.value = 0, i && (o.onended = i), o.buffer = n, o.playbackRate.value = r, o.connect(s), a ? (c = e.createGain(), c.gain.value = 0, s.connect(c), c.connect(t)) : s.connect(t), {
			source: o,
			gain: s,
			fade: c
		};
	} catch (e) {
		try {
			o.disconnect();
		} finally {
			try {
				s?.disconnect();
			} finally {
				c?.disconnect();
			}
		}
		throw e;
	}
}
function pt(e, t, n) {
	e.loop = !0, e.loopStart = n.startFrame / t.sampleRate, e.loopEnd = n.endFrame / t.sampleRate;
}
function mt(e, { source: t, gain: n, fade: r }, i, a, o, s, c, l, u, d = 0) {
	let f = (t) => s + (t - o) / e.sampleRate, p = a.endSample + c, m = !1, h, g = f(a.startSample + c);
	n.gain.setValueAtTime(r ? a.envelope[0].gain : 0, g), r && (r.gain.setValueAtTime(0, g), r.gain.linearRampToValueAtTime(1, f(a.startSample + c + d)));
	for (let e = 1; e < a.envelope.length; e++) {
		let t = a.envelope[e];
		n.gain.linearRampToValueAtTime(t.gain, f(t.sample + c));
	}
	if (a.derivedSource) {
		let { frames: n, sampleRate: r } = a.derivedSource;
		if (e.sampleRate !== r || i.sampleRate !== r || i.length !== n || "loop" in a && a.loop || a.endSample - a.startSample > n || t.playbackRate.value !== 1) throw Error("Invalid Sample interpolation source coordinates.");
		t.start(g, 0, (a.endSample - a.startSample) / r);
	} else a.loop ? (l || pt(t, i, a.loop), t.start(g, a.offsetSeconds)) : t.start(g, a.offsetSeconds, a.durationSeconds);
	return t.stop(f(p)), {
		cut(e, r) {
			if (m || e >= p) return;
			let i = Math.min(p, r), o = f(e), s = h && e >= h.start ? h.level * (h.end - e) / (h.end - h.start) : K(a.envelope, e - c);
			n.gain.cancelScheduledValues(o), n.gain.linearRampToValueAtTime(s, o), n.gain.linearRampToValueAtTime(0, f(i)), t.stop(f(i)), p = i, h = {
				start: e,
				end: i,
				level: s
			};
		},
		dispose() {
			if (!m) {
				m = !0, u && (t.onended = null);
				try {
					t.stop();
				} finally {
					try {
						t.disconnect();
					} finally {
						try {
							n.disconnect();
						} finally {
							r?.disconnect();
						}
					}
				}
			}
		}
	};
}
function ht(e, t, n, r, i, a, o, s = 0) {
	let c = ft(e, t, n, r.derivedSource ? 1 : r.rate, o, s);
	try {
		return mt(e, c, n, r, i, a, 0, !1, o, s);
	} catch (e) {
		try {
			c.source.disconnect();
		} finally {
			try {
				c.gain.disconnect();
			} finally {
				c.fade?.disconnect();
			}
		}
		throw e;
	}
}
function gt(e, t, n, r, i, a) {
	let o, s, c, l = !1;
	function u() {
		if (!l) {
			l = !0;
			try {
				if (c) c.dispose();
				else if (s) {
					s.source.onended = null;
					try {
						s.source.stop();
					} catch {}
					try {
						s.source.disconnect();
					} finally {
						s.gain.disconnect();
					}
				}
			} finally {
				try {
					o?.release();
				} finally {
					i.release();
				}
			}
		}
	}
	try {
		let i = n.bandlimited ? 1 : X(n.settings, r);
		o = t.acquire(), s = ft(e, o.node, n.buffer, i, a), n.loop && pt(s.source, n.buffer, n.loop);
	} catch (e) {
		throw u(), e;
	}
	let d = s;
	return {
		start(t, r = 0) {
			return c = mt(e, d, n.buffer, t, 0, 0, r, !0, a), {
				cut: c.cut,
				dispose: u,
				hasPendingWorkletTerminals: () => !1
			};
		},
		dispose: u
	};
}
function _t(e, t) {
	let n = e.createGain(), r = 0, i;
	return {
		acquire() {
			r++;
			let e = !1;
			return {
				node: n,
				release() {
					if (e || (e = !0, --r !== 0 || !i)) return;
					let t = i;
					i = void 0;
					try {
						n.disconnect();
					} finally {
						t.release();
					}
				}
			};
		},
		prepareOutput() {
			i ??= t();
		},
		connectAt(r) {
			if (Math.ceil(e.currentTime * e.sampleRate) >= r) throw Error("The Sample layer could not be reserved before its attack.");
			let a = i ?? t();
			try {
				n.connect(a.node), i = a;
			} catch (e) {
				throw i = void 0, a.release(), e;
			}
		}
	};
}
//#endregion
//#region src/music/musicOutputTiming.ts
function vt(e, t, n, r, i, a) {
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
//#region src/music/sampleAudition.ts
var yt = (e, t) => ({
	ok: !1,
	reason: e,
	message: t
});
function bt() {
	let e = /* @__PURE__ */ new Set(), t = [], n = (e) => Math.ceil(e.currentTime * e.sampleRate);
	function r(n, r) {
		if (e.delete(n)) {
			t = t.filter((e) => e !== n);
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
		t.reason = i, t.releasing = o !== void 0, t.end = Math.min(t.end, s + (o ?? be(t.context.sampleRate)));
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
	function o(e, t, n, r, i, a, o) {
		return l(e, t, n, [{
			prepared: r,
			lease: i
		}], a, o);
	}
	function s(e, n) {
		t = e.map(({ voice: e }) => e);
		for (let e of n) i(e, "replaced");
		return {
			ok: !0,
			handle: {
				stop: () => {
					for (let { voice: t } of e) i(t, "stopped");
				},
				release: () => {
					for (let { voice: t, prepared: n } of e) n.settings.mode === "gate" && i(t, "stopped", !1, Math.round(n.settings.adsr.release * t.context.sampleRate));
				},
				ended: Promise.all(e.map((e) => e.ended)).then((e) => e.find((e) => e !== "ended") ?? "ended")
			}
		};
	}
	function c(i, a, o, c, l, u) {
		let d = t, f = {
			occurrence: 0,
			clipId: o,
			scoreId: "",
			noteId: ""
		}, p = [], m = [], h = !1;
		try {
			let t = _t(i, () => ({
				node: a,
				release() {}
			}));
			for (let { prepared: e, lease: n } of c) {
				let a;
				try {
					a = dt(e, f, {
						pitch: l,
						velocity: u,
						startSample: 0,
						offSample: e.loop ? 60 * i.sampleRate : 2 ** 53 - 1
					}, 2 ** 53 - 1).sample;
				} catch (e) {
					return yt("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings.");
				}
				let o, s = new Promise((e) => {
					o = e;
				}), c, d;
				try {
					d = n.retain();
				} catch {
					return yt("not-ready", "The Sample buffer is no longer ready.");
				}
				let m = gt(i, t, e, l, d, () => r(c, "ended"));
				p.push({
					graph: m,
					start(t) {
						return c = {
							graph: m.start(a, t),
							context: i,
							token: n,
							release() {},
							start: t,
							end: t + a.endSample,
							complete: o
						}, {
							voice: c,
							ended: s,
							prepared: e
						};
					}
				});
			}
			t.prepareOutput();
			let o = n(i), g = be(i.sampleRate), _ = o + 128;
			for (let t of e) t.context !== i || t.start >= o || (_ = Math.max(_, t.reason ? t.end : Math.min(t.end, o + g)));
			for (let e of p) m.push(e.start(_));
			try {
				t.connectAt(_);
			} catch {
				return yt("graph-error", "Unable to connect the Sample layer before its attack.");
			}
			for (let { voice: t } of m) e.add(t);
			return h = !0, s(m, d);
		} catch {
			return yt("graph-error", "Unable to start the Sample audio graph.");
		} finally {
			if (!h) for (let { graph: e } of p) try {
				e.dispose();
			} catch {}
		}
	}
	function l(i, a, o, l, u, d) {
		if (l.length > 1) return c(i, a, o, l, u, d);
		let f = t, p = n(i), m = be(i.sampleRate), h = Math.max(p, ...Array.from(e, (e) => e.context !== i || e.start >= p ? p : e.reason ? e.end : Math.min(e.end, p + m))), g = Math.max(p + 128, h), _ = [];
		function v(e) {
			for (let { voice: e } of _) r(e, "unavailable");
			return e;
		}
		for (let { prepared: t, lease: n } of l) {
			let s;
			try {
				let e = t.loop ? g + 60 * i.sampleRate : 2 ** 53 - 1;
				s = dt(t, {
					occurrence: 0,
					clipId: o,
					scoreId: "",
					noteId: ""
				}, {
					pitch: u,
					velocity: d,
					startSample: g,
					offSample: e
				}, 2 ** 53 - 1).sample;
			} catch (e) {
				return v(yt("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings."));
			}
			let c;
			try {
				c = n.retain();
			} catch {
				return v(yt("not-ready", "The Sample buffer is no longer ready."));
			}
			let l, f = new Promise((e) => {
				l = e;
			}), p;
			try {
				p = {
					graph: ht(i, a, n.buffer, s, 0, 0, () => r(p, "ended")),
					context: i,
					token: n,
					release: () => c.release(),
					start: g,
					end: s.endSample,
					complete: l
				};
			} catch {
				return c.release(), v(yt("graph-error", "Unable to start the Sample audio graph."));
			}
			e.add(p), _.push({
				voice: p,
				ended: f,
				prepared: t
			});
		}
		return s(_, f);
	}
	return {
		start: a,
		play: o,
		playMany: l,
		reconcile(e, n) {
			let r = Array.isArray(e) ? e : [e];
			if (t.some((e) => !r.includes(e.token))) for (let e of t) i(e, n);
		},
		stopAll(t, n = !1) {
			for (let r of e) i(r, t, n);
		}
	};
}
//#endregion
//#region src/music/sampleWaveform.ts
var xt = 320, St = /* @__PURE__ */ new WeakMap();
function Ct(e, t) {
	let n = St.get(e);
	if (n) return n;
	let r = Math.floor(t.frames * 1e6 / t.sourceRate), i = new Float32Array(xt * 2), a = Array.from({ length: e.numberOfChannels }, (t, n) => e.getChannelData(n));
	for (let t = 0; t < xt; t++) {
		let n = Math.floor(t * e.length / xt), r = Math.min(e.length, Math.max(n + 1, Math.floor((t + 1) * e.length / xt))), o = 0, s = 0;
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
	return St.set(e, o), o;
}
//#endregion
//#region src/music/prepareSampleZone.ts
function wt(e, t) {
	return `Instrument ${p(e.name)}, Zone ${p(t.id)}`;
}
function Tt(e, t, n) {
	if (!e.loop) return;
	let r = (e) => Math.round(e * t.sourceRate / 1e6), i = (e) => Math.round(e * n.sampleRate / t.sourceRate), a = r(e.loop.startUs), o = r(e.loop.endUs), s = r(e.trimStartUs), c = e.trimEndUs === "eof" ? t.frames : r(e.trimEndUs), l = i(a), u = i(o), d = o === t.frames && u === n.length + 1 && Math.floor(o * n.sampleRate / t.sourceRate) === n.length ? n.length : u;
	if (s > a || a >= o || o > c || c > t.frames || l >= d || d > n.length) throw new H("loop-range", `Sample loop frames ${l}–${d} must fit the trim and the decoded buffer (${n.length} frames).`);
	let f = i(r(e.loop.crossfadeUs ?? 0));
	if (f > Math.floor((d - l) / 4)) throw new H("loop-range", `Sample loop crossfade has ${f} decoded frames; maximum is ${Math.floor((d - l) / 4)}.`);
	return {
		first: l,
		last: d,
		fade: f
	};
}
async function Et(e, t, n, r, i, a, o) {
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
		let e = n.buffer, c = t.direction === "reverse", l = Tt(t, n.info, e), u = l && c ? nt(e.length, {
			startFrame: l.first,
			endFrame: l.last
		}) : l && {
			startFrame: l.first,
			endFrame: l.last
		}, d = l?.fade ?? 0, f = u && {
			startFrame: u.startFrame + d,
			endFrame: u.endFrame
		};
		if (!c && !d) return {
			sample: {
				settings: s,
				info: n.info,
				buffer: e,
				...f && { loop: f }
			},
			lease: n
		};
		let p = e.sampleRate, m = c ? ot(s, n.info, e) : void 0, h = d && u ? u.endFrame : e.length, g = e.numberOfChannels, _ = Ct(n.buffer, n.info), v = c ? "reverse" : "forward", y = JSON.stringify(d && u ? [
			v,
			u.startFrame,
			u.endFrame,
			d
		] : [v]), b = await r.derive(n, y, g * h * 4, () => {
			let t = a(g, h, p);
			for (let n = 0; n < g; n++) {
				let r = e.getChannelData(n), i = t.getChannelData(n);
				if (c) for (let t = 0; t < h; t++) i[t] = r[e.length - 1 - t];
				else i.set(r.subarray(0, h));
				d && u && Dt(i, u.startFrame, u.endFrame, d);
			}
			return t;
		}, i, o);
		n.release();
		let x = m && {
			offsetSeconds: m.startFrame / p,
			durationSeconds: (m.endFrame - m.startFrame) / p
		};
		return {
			sample: {
				settings: s,
				info: n.info,
				buffer: b.buffer,
				waveform: _,
				...f && { loop: f },
				...x && { trim: x }
			},
			lease: b
		};
	} catch (r) {
		throw n.release(), i.throwIfAborted(), new H(r instanceof H ? r.code : "decode-failed", `${wt(e, t)}: ${r instanceof Error ? r.message : String(r)}`);
	}
}
function Dt(e, t, n, r) {
	for (let i = 0; i < r; i++) {
		let a = r > 1 ? i / (r - 1) : 1, o = n - r + i;
		e[o] = e[o] * (1 - a) + e[t + i] * a;
	}
}
function Ot(e, t, n, r, i) {
	let a = r.bandlimitedSource(n);
	if (a.sampleRate !== 48e3 || t?.loop) throw new H("sample-interpolation-prepare-failed", t?.loop ? "Sample interpolation requires a non-looping Sample." : "Sample interpolation requires 48000 Hz audio.");
	let o = t ?? e;
	return tt(a, Qe(o, n.info, a), t?.direction ?? "forward", o, i);
}
//#endregion
//#region src/music/instrumentParameters.ts
function kt(e) {
	let t = te(e);
	return e.params.map(({ name: e, ...n }) => ({
		...n,
		key: e,
		type: "number",
		group: "custom",
		...t ? { writable: !1 } : {}
	}));
}
function At(e, t) {
	return Math.max(e.min ?? -Infinity, Math.min(e.max ?? Infinity, t ?? e.default));
}
//#endregion
//#region src/core/sampleInstrumentCommands.ts
function jt(e, t, n = []) {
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
	} : d(r)?.source;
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
//#region src/music/sampleBandlimitedCache.ts
function Mt(e = V.workingBytes) {
	let t = qe, n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = 0, o = 0, s = 0, c = 0, l = 0, u = 0;
	function d(e) {
		let t = o, r = [];
		for (let [i, a] of n) {
			if (t <= e) break;
			a.pins > 0 || (t -= a.bytes, r.push(i));
		}
		return t <= e ? r : void 0;
	}
	function f(e, t) {
		if (n.delete(e), t.retired = !0, !(t.pins > 0)) return o -= t.bytes, t.value;
	}
	function p(e) {
		return e.map((e) => f(e, n.get(e)));
	}
	function m(o, { key: f, outputBytes: m, workingBytes: h }, g) {
		if (o !== l) return { status: "stale" };
		if (typeof f != "string" || !f || !Number.isSafeInteger(m) || m < 1 || !Number.isSafeInteger(h) || h < 2 * m) throw RangeError("Invalid bandlimited Sample reservation.");
		if (n.has(f)) return { status: "ready" };
		let _ = r.get(f);
		if (_) return {
			status: "pending",
			job: _
		};
		if (m > t.entryBytes || h > e) return { status: "budget" };
		if (i.size >= t.concurrentJobs) return { status: "busy" };
		let v = d(Math.min(t.retainedBytes - c - m, e - a - s - h));
		if (!v) return { status: "busy" };
		if (u >= 2 ** 53 - 1) throw RangeError("Bandlimited Sample job IDs exhausted.");
		let y = p(v), b = Object.freeze({
			id: ++u,
			key: f,
			generation: l,
			...g !== void 0 && { revision: g }
		});
		return r.set(f, b), i.set(b.id, {
			job: b,
			outputBytes: m,
			workingBytes: h
		}), s += h, c += m, {
			status: "started",
			job: b,
			evicted: y
		};
	}
	function h(e, t) {
		if (!Number.isSafeInteger(e) || e < 1 || e > u) return "unknown";
		let a = i.get(e);
		if (!a) return "already-settled";
		if (t !== void 0 && (typeof t != "object" || !t)) throw TypeError("Invalid bandlimited Sample result.");
		let { job: d } = a;
		i.delete(e);
		let f = r.get(d.key)?.id === e;
		return f && r.delete(d.key), s -= a.workingBytes, c -= a.outputBytes, !f || d.generation !== l ? "stale" : t === void 0 ? "released" : (n.set(d.key, {
			value: t,
			bytes: a.outputBytes,
			pins: 0,
			retired: !1,
			revision: d.revision
		}), o += a.outputBytes, "published");
	}
	function g(e, t) {
		if (e !== l) return;
		let r = n.get(t);
		if (!r) return;
		n.delete(t), n.set(t, r), r.pins++;
		let i = !1;
		return {
			value: r.value,
			release() {
				if (!i && (i = !0, r.pins--, !(r.pins > 0 || !r.retired))) return o -= r.bytes, r.value;
			}
		};
	}
	function _(e) {
		let t = [];
		for (let [n, i] of r) (e === void 0 || i.revision === e) && (r.delete(n), t.push(i));
		let i = [];
		for (let [t, r] of n) {
			if (e !== void 0 && r.revision !== e) continue;
			let n = f(t, r);
			n !== void 0 && i.push(n);
		}
		return {
			invalidated: t,
			evicted: i
		};
	}
	return {
		request: m,
		settle: h,
		acquire: g,
		setBaseBytes(t) {
			if (!Number.isSafeInteger(t) || t < 0) throw RangeError("Invalid Sample base reservation.");
			let n = d(e - t - s);
			return n ? (a = t, {
				ok: !0,
				evicted: p(n)
			}) : { ok: !1 };
		},
		invalidateRevision(e) {
			return _(e);
		},
		advanceGeneration() {
			return l++, {
				generation: l,
				..._()
			};
		},
		pinnedBytes() {
			let e = o;
			for (let t of n.values()) t.pins === 0 && (e -= t.bytes);
			return e;
		},
		stats: () => ({
			generation: l,
			baseBytes: a,
			retainedBytes: o,
			reservedBytes: s,
			pendingOutputBytes: c,
			activeJobs: i.size
		})
	};
}
//#endregion
//#region src/music/sampleBandlimitedWorkerClient.ts
var Nt = () => new Worker(new URL(
	/* @vite-ignore */
	"" + new URL("assets/sampleBandlimitedWorker-B-4zjI-9.js", import.meta.url).href,
	"" + import.meta.url
), { type: "module" }), Pt = (e = "The Sample interpolation Worker is unavailable.") => new H("sample-interpolation-prepare-failed", e, void 0, "worker-unavailable");
function Ft(e, t, n) {
	if (!e || typeof e != "object" || !("id" in e) || e.id !== t || !("key" in e) || e.key !== n.key || !("kind" in e)) throw Error("Invalid Sample Worker response.");
	if (e.kind === "failed") throw Error("Sample Worker could not derive PCM.");
	if (e.kind !== "ready" || !("pcm" in e) || !Array.isArray(e.pcm) || e.pcm.length !== n.recipe.source.channels) throw Error("Invalid Sample Worker response.");
	let r = /* @__PURE__ */ new Set();
	for (let t of e.pcm) {
		if (!(t instanceof Float32Array) || !(t.buffer instanceof ArrayBuffer) || t.length !== n.outputFrames || t.byteOffset !== 0 || t.byteOffset + t.byteLength !== t.buffer.byteLength || r.has(t.buffer)) throw Error("Invalid Sample Worker PCM.");
		r.add(t.buffer);
	}
	return e.pcm;
}
async function It(e, t, n, r, i = Nt, a = 1e4) {
	r.throwIfAborted();
	let o;
	try {
		o = i();
	} catch {
		throw Pt();
	}
	let s, c = () => {};
	try {
		return await new Promise((i, l) => {
			if (c = () => l(r.reason), r.addEventListener("abort", c, { once: !0 }), r.aborted) {
				c();
				return;
			}
			o.onmessage = (n) => {
				try {
					i(Ft(n.data, e, t));
				} catch (e) {
					l(e);
				}
			}, o.onerror = (e) => {
				e.preventDefault?.(), l(Pt("Sample Worker stopped unexpectedly."));
			}, o.onmessageerror = () => l(/* @__PURE__ */ Error("Sample Worker returned an unreadable message.")), s = setTimeout(() => l(/* @__PURE__ */ Error("Sample Worker did not respond.")), a);
			let u = {
				kind: "derive",
				id: e,
				key: t.key,
				recipe: t.recipe,
				pcm: n
			};
			o.postMessage(u, n.map((e) => e.buffer));
		});
	} finally {
		clearTimeout(s), r.removeEventListener("abort", c), o.onmessage = o.onerror = o.onmessageerror = null, o.terminate();
	}
}
//#endregion
//#region src/music/sampleBandlimitedPreparation.ts
var Lt = (e) => new H("sample-interpolation-prepare-failed", e), Rt = (e) => new H("sample-interpolation-budget", "The Sample interpolation working budget is unavailable.", e);
function zt({ workingBytes: e = V.workingBytes, spawn: t, timeoutMs: n } = {}) {
	if (!Number.isSafeInteger(e) || e < 1 || e > V.workingBytes) throw RangeError("Invalid shared Sample working budget.");
	let r = Mt(e), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = 0, c = 0, l = new AbortController(), u = () => l.signal.aborted;
	function d() {
		for (let e of o) e();
	}
	function f(e) {
		return e.throwIfAborted(), new Promise((t, n) => {
			let r = () => {
				o.delete(i), e.removeEventListener("abort", a);
			}, i = () => {
				r(), t();
			}, a = () => {
				r(), n(e.reason);
			};
			o.add(i), e.addEventListener("abort", a, { once: !0 });
		});
	}
	function p(e, t) {
		let n = s + e, i = c + t;
		if (n < 0 || i < 0) throw Error("Unbalanced Sample working reservation.");
		return r.setBaseBytes(n + i).ok ? (s = n, c = i, d(), !0) : !1;
	}
	function m(e = 0) {
		return c > e || r.stats().activeJobs > 0;
	}
	async function h(e, a, o, s, c, l, f) {
		let p, m = o.controller.signal;
		try {
			if (m.throwIfAborted(), u()) throw Lt("Sample interpolation preparation is closed.");
			let { startFrame: r, endFrame: i } = l.inputWindow, a = await It(e, l, Array.from({ length: s.buffer.numberOfChannels }, (e, t) => s.buffer.getChannelData(t).slice(r, i)), m, t, n);
			m.throwIfAborted();
			let { sampleRate: o } = l.recipe.source, c = f(a.length, l.outputFrames, o);
			if (c.numberOfChannels !== a.length || c.length !== l.outputFrames || c.sampleRate !== o) throw Error("Sample AudioBuffer dimensions do not match the interpolation plan.");
			for (let [e, t] of a.entries()) c.copyToChannel(t, e);
			m.throwIfAborted(), p = c;
		} catch (e) {
			throw m.aborted && m.reason instanceof H ? m.reason : e instanceof H && e.reason === "worker-unavailable" ? e : Lt(e instanceof Error ? e.message : "Sample interpolation preparation failed.");
		} finally {
			r.settle(e, p) === "published" && (o.pin = r.acquire(a, l.key)), c.release(), i.delete(e), d();
		}
	}
	function g(e, t, n, i, a = !0) {
		i.throwIfAborted();
		let o = r.acquire(e, t);
		if (!o) {
			if (!a) return;
			throw Lt("The prepared Sample interpolation is no longer available.");
		}
		let s = !1;
		return {
			buffer: o.value,
			info: n,
			retain() {
				if (s || u()) throw Lt("The prepared Sample interpolation lease is unavailable.");
				return g(e, t, n, i);
			},
			release() {
				s || (s = !0, o.release(), d());
			}
		};
	}
	function _(e, t, n) {
		return e.clients++, new Promise((r, i) => {
			let a = () => {
				t.removeEventListener("abort", s), --e.clients === 0 && (e.controller.abort(Lt("Sample interpolation preparation was canceled.")), e.pin?.release(), e.pin = void 0, d());
			}, o = !1, s = () => {
				o || (o = !0, a(), i(t.reason));
			};
			t.addEventListener("abort", s, { once: !0 }), t.aborted && s(), e.result.then(() => {
				if (!o) {
					o = !0;
					try {
						r(n());
					} catch (e) {
						i(e);
					} finally {
						a();
					}
				}
			}, (e) => {
				o || (o = !0, a(), i(e));
			});
		});
	}
	async function v(t, n, o, s, c) {
		c.throwIfAborted();
		let l;
		try {
			l = G(n, o);
		} catch {
			throw Lt("Sample interpolation plan does not match its reservation key.");
		}
		let { source: p } = l.recipe;
		if (t.buffer.sampleRate !== p.sampleRate || t.buffer.length !== p.frames || t.buffer.numberOfChannels !== p.channels) throw Lt("Decoded Sample does not match the interpolation plan.");
		if (l.workingBytes + p.frames * p.channels * 4 > e) throw Rt();
		let v = a.get(p.revision);
		v || (v = new AbortController(), a.set(p.revision, v));
		let y = v.signal, b = AbortSignal.any([c, y]), { generation: x } = r.stats();
		for (;;) {
			if (b.throwIfAborted(), u()) throw Lt("Sample interpolation preparation is closed.");
			let e = r.request(x, l, p.revision);
			if (e.status === "ready") return g(x, o, t.info, y);
			if (e.status === "stale") throw Lt("Sample interpolation preparation was invalidated.");
			if (e.status === "budget") throw Rt();
			if (e.status === "busy") {
				if (!m()) throw Rt(!0);
				await f(b);
				continue;
			}
			if (e.status !== "started" && e.status !== "pending") throw Lt("Invalid Sample interpolation admission.");
			let { id: n } = e.job;
			if (e.status === "pending") {
				let e = i.get(n);
				if (e.controller.signal.aborted) {
					try {
						await e.result;
					} catch {}
					continue;
				}
				return _(e, c, () => g(x, o, t.info, y));
			}
			let a;
			try {
				a = t.retain();
			} catch {
				throw r.settle(n), d(), Lt("Sample interpolation input lease is unavailable.");
			}
			let v = {
				controller: new AbortController(),
				result: Promise.resolve().then(() => h(n, x, v, t, a, l, s)),
				clients: 0
			};
			return i.set(n, v), _(v, c, () => g(x, o, t.info, y));
		}
	}
	function y(e) {
		let t = Lt("Sample interpolation preparation was invalidated."), { invalidated: n } = e === void 0 ? r.advanceGeneration() : r.invalidateRevision(e);
		if (e === void 0) {
			for (let e of a.values()) e.abort(t);
			a.clear();
		} else {
			let n = a.get(e);
			a.delete(e), n?.abort(t);
		}
		for (let { id: e } of n) i.get(e)?.controller.abort(t);
		d();
	}
	return {
		signal: l.signal,
		prepare: v,
		wait: f,
		tryAcquire(e, t, n) {
			let i = a.get(e)?.signal, { generation: o } = r.stats();
			if (!(!i || i.aborted || u())) return g(o, t, n, i, !1);
		},
		updateNative: p,
		canProgress: m,
		invalidate: y,
		pinnedBytes: r.pinnedBytes,
		stats: () => ({
			...r.stats(),
			nativeRetained: s,
			nativeReserved: c
		}),
		dispose() {
			u() || (l.abort(new H("source-unavailable", "Sample preparation scope was disposed.")), y());
		},
		drain: () => Promise.allSettled([...i.values()].map((e) => e.result))
	};
}
//#endregion
//#region src/music/sampleDecodeCache.ts
function Bt(e) {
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
function Vt(e) {
	let t = zt(e), n = /* @__PURE__ */ new WeakMap(), r = 0;
	return {
		...t,
		decodeSlot: Bt(V.concurrentDecodes),
		inputAdmission: Bt(1),
		revision(e) {
			if (typeof e == "string") return JSON.stringify(["source", e]);
			let t = n.get(e);
			return t === void 0 && (t = ++r, n.set(e, t)), JSON.stringify(["snapshot", t]);
		}
	};
}
var Ht = /* @__PURE__ */ new WeakMap();
function Ut(e) {
	let t = Vt(e), n = /* @__PURE__ */ new Map(), r = {
		workingBytes: e?.workingBytes ?? V.workingBytes,
		invalidate: t.invalidate,
		invalidateSource(e) {
			let r = t.revision(e), i = n.get(r);
			i ? i.retire = !0 : t.invalidate(r);
		},
		keepLiveRevision(e) {
			if (!n.size) return;
			let r = n.get(t.revision(e));
			r && (r.retire = !1);
		},
		retainExportRevisions(e) {
			t.signal.throwIfAborted();
			let r = new Set(Array.from(e, (e) => t.revision(e)));
			for (let e of r) {
				let t = n.get(e) ?? {
					count: 0,
					retire: !1
				};
				t.count++, n.set(e, t);
			}
			let i = !1;
			return { release() {
				if (!i) {
					i = !0;
					for (let e of r) {
						let r = n.get(e);
						--r.count === 0 && (n.delete(e), r.retire && !t.signal.aborted && t.invalidate(e));
					}
				}
			} };
		},
		dispose: t.dispose,
		drain: t.drain,
		stats: t.stats,
		waitForPressureChange(e) {
			return t.wait(AbortSignal.any([e, t.signal]));
		},
		pressureKey() {
			let { nativeRetained: e, nativeReserved: n, activeJobs: r } = t.stats();
			return JSON.stringify([
				e,
				n,
				r,
				t.pinnedBytes()
			]);
		}
	};
	return Ht.set(r, t), r;
}
function Wt({ decode: e, scope: t, workingBytes: n = t?.workingBytes ?? V.workingBytes, inputBytes: r = V.inputBytes }) {
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	if (t && n !== t.workingBytes) throw RangeError("Sample scope and decode cache must share one working limit.");
	let o = t && Ht.get(t);
	if (t && !o) throw RangeError("Invalid Sample preparation scope.");
	let s = /* @__PURE__ */ new WeakMap(), c = o?.decodeSlot ?? Bt(V.concurrentDecodes), l = o?.inputAdmission ?? Bt(1), u = new AbortController(), d = o ? AbortSignal.any([u.signal, o.signal]) : u.signal, f = () => d.aborted, p = 0, m = 0, h = /* @__PURE__ */ new Set(), g = () => {
		for (let e of h) e();
	};
	function _(e, t) {
		return !(o ? !o.updateNative(e, t) : p + m + e + t > n) && (p += e, m += t, g(), !0);
	}
	let v = () => o?.stats().nativeRetained ?? p, y = (e) => o?.canProgress(e) ?? m > e;
	function b(e) {
		return o ? o.wait(e) : (e.throwIfAborted(), new Promise((t, n) => {
			let r = () => {
				h.delete(i), e.removeEventListener("abort", a);
			}, i = () => {
				r(), t();
			}, a = () => {
				r(), n(e.reason);
			};
			h.add(i), e.addEventListener("abort", a, { once: !0 });
		}));
	}
	async function x(t, i, a, s, u, f, h) {
		let x = o ? AbortSignal.any([a.controller.signal, d]) : a.controller.signal, S, C, w = 0, T = () => n - (f?.() ?? 0), E = () => new H("decode-budget", "Required Sample audio and retained native PCM exceed the working budget."), D = Math.min(r, h ?? r), O = (e) => o && e < D && (!f || e < Math.floor(T() / 2));
		async function k(e) {
			for (;;) {
				if (x.throwIfAborted(), f && e > T()) throw E();
				let t = v() + e;
				if (t <= n && _(0, e - w)) {
					w = e;
					return;
				}
				if (t <= n && y(w)) {
					await b(x);
					continue;
				}
				if (!u?.()) throw new H("decode-budget", t > n ? `Sample decoding would use ${t} bytes; maximum is ${n}.` : "The shared Sample working budget is unavailable.", o && e <= n ? !0 : void 0);
			}
		}
		try {
			S = await c(x), C = await l(x), x.throwIfAborted();
			let s, d;
			for (;;) {
				x.throwIfAborted();
				let e = o?.pinnedBytes() ?? 0;
				if (s = Math.min(D, Math.floor((n - v() - e) / 2)), s < 44) {
					if (f && T() < 88) throw E();
					if (u?.()) continue;
					throw new H("decode-budget", "Sample decode budget has no room for another WAV.", o ? !0 : void 0);
				}
				if (o) {
					if (!_(0, s * 2 - w)) {
						if (y(w)) {
							await b(x);
							continue;
						}
						if (u?.()) continue;
						throw new H("decode-budget", "The shared Sample input budget is unavailable.", !0);
					}
					w = s * 2;
				} else {
					if (p + m + s * 2 > n) {
						await b(x);
						continue;
					}
					await k(s * 2);
				}
				try {
					if (d = await t.load(x, s), (d instanceof Blob ? d.size : d.byteLength) > s && s < r) {
						if (s === D) throw new H("decode-budget", "Sample input exceeds its earlier byte length.");
						if (u?.()) {
							await k(0);
							continue;
						}
					}
				} catch (e) {
					if (x.throwIfAborted(), e instanceof H) {
						if (e.code === "decode-budget" && s === D && D < r) {
							D = r, await k(0);
							continue;
						}
						if (e.code === "decode-budget" && s < r && u?.()) {
							await k(0);
							continue;
						}
						throw o && e.code === "decode-budget" && s < r ? new H("decode-budget", e.message, O(s) ? !0 : void 0) : e;
					}
					throw new H("source-unavailable", "Unable to read Sample audio.");
				}
				break;
			}
			x.throwIfAborted();
			let h = d instanceof Blob ? d.size : d.byteLength;
			if (ze(h), h > s) throw new H(s === r ? "input-limit" : "decode-budget", `Sample input has ${h} bytes; available capacity is ${s}.`, O(s) ? !0 : void 0);
			await k(h * 2);
			let g = d instanceof Blob ? await d.arrayBuffer() : d;
			x.throwIfAborted();
			let A = Be(g, i);
			await k(A.workingBytes);
			let j = Ve(g, A);
			C(), C = void 0;
			let M;
			try {
				M = await e(j, i);
			} catch {
				throw x.throwIfAborted(), new H("decode-failed", "The browser could not decode the Sample WAV.");
			}
			if (x.throwIfAborted(), M.sampleRate !== i || M.numberOfChannels !== A.channels || !Number.isSafeInteger(M.length) || M.length < 1 || M.length > A.outputFrames || M.length < Math.max(1, Math.floor(A.frames * i / A.sourceRate) - 1)) throw new H("decode-shape", "Decoded Sample dimensions differ from the validated WAV.");
			let N = M.length * M.numberOfChannels * 4;
			if (!_(N, -w)) throw new H("decode-budget", "Cannot retain the decoded Sample buffer.");
			return a.retainedBytes = N, w = 0, {
				buffer: M,
				info: A
			};
		} finally {
			w ? _(0, -w) : g(), C?.();
			try {
				s?.release();
			} finally {
				S?.();
			}
		}
	}
	async function S(e, t, n, r, c, l) {
		if (n.throwIfAborted(), f()) throw new H("source-unavailable", "Sample decode cache is closed.");
		let u = i.get(e.key) ?? /* @__PURE__ */ new Map(), d = u.get(t);
		if (!d) {
			let n = new AbortController(), o;
			try {
				o = e.retain?.();
			} catch {
				throw new H("source-unavailable", "The Sample source snapshot is no longer available.");
			}
			let s = Promise.resolve().then(() => x(e, t, p, o, r, c, l));
			a.add(s);
			let f = () => {
				a.delete(s);
			};
			s.then(f, f);
			let p = {
				controller: n,
				pending: s,
				owners: 0,
				retainedBytes: 0
			};
			d = p, u.set(t, d), i.set(e.key, u);
		}
		let p = d;
		function m() {
			p.owners++;
			let n = !1;
			return {
				released: () => n,
				retain() {
					if (n || f()) throw new H("source-unavailable", "The Sample buffer lease is unavailable.");
					return m();
				},
				release() {
					n || (n = !0, !--p.owners && (u.get(t) === p && (u.delete(t), u.size || i.delete(e.key)), _(-p.retainedBytes, 0), p.controller.abort()));
				}
			};
		}
		let { retain: h, release: g, released: v } = m(), y = () => {};
		try {
			let t = new Promise((e, t) => {
				y = () => {
					g(), t(n.reason);
				}, n.addEventListener("abort", y, { once: !0 });
			}), r = await Promise.race([p.pending, t]);
			n.throwIfAborted();
			let i = {
				...r,
				retain: h,
				release: g
			};
			return o && s.set(i, {
				key: e.key,
				released: v
			}), i;
		} catch (e) {
			throw g(), n.throwIfAborted(), e;
		} finally {
			n.removeEventListener("abort", y);
		}
	}
	let C = /* @__PURE__ */ new WeakMap();
	async function w(e, t, r, i, a, o) {
		let s = C.get(e.buffer) ?? /* @__PURE__ */ new Map();
		C.set(e.buffer, s);
		let c;
		for (;;) {
			if (a.throwIfAborted(), f()) throw new H("source-unavailable", "Sample decode cache is closed.");
			if (c = s.get(t), c) break;
			let l = v() + r;
			if (l > n) {
				if (o?.()) continue;
				throw new H("decode-budget", `Prepared Sample buffers would use ${l} bytes; maximum is ${n}.`);
			}
			if (!_(0, r)) {
				if (y(0)) {
					await b(a);
					continue;
				}
				if (o?.()) continue;
				throw new H("decode-budget", "The Sample working budget is unavailable.");
			}
			let u = !1;
			try {
				c = {
					buffer: i(),
					owners: 0,
					parent: e.retain(),
					bytes: r
				}, s.set(t, c), _(r, -r), u = !0;
			} finally {
				u || _(0, -r);
			}
			break;
		}
		let l = c;
		function u() {
			l.owners++;
			let n = !1;
			return {
				buffer: l.buffer,
				info: e.info,
				retain() {
					if (n || f()) throw new H("source-unavailable", "The prepared Sample buffer lease is unavailable.");
					return u();
				},
				release() {
					n || (n = !0, --l.owners === 0 && (s.delete(t), _(-l.bytes, 0), l.parent.release()));
				}
			};
		}
		return u();
	}
	function T(e) {
		return {
			...e,
			retain() {
				if (f()) throw new H("sample-interpolation-prepare-failed", "Sample interpolation cache was disposed.");
				return T(e.retain());
			}
		};
	}
	return {
		acquire: S,
		derive: w,
		bandlimitedSource(e) {
			let t = s.get(e);
			if (f() || !o || !t || t.released()) throw new H("sample-interpolation-prepare-failed", "A decoded Sample lease from this cache is required.");
			return {
				revision: o.revision(t.key),
				frames: e.buffer.length,
				sampleRate: e.buffer.sampleRate,
				channels: e.buffer.numberOfChannels
			};
		},
		async prepareBandlimited(e, t, n, r, i) {
			let a = s.get(e);
			if (!o || f() || !a || a.released() || o.revision(a.key) !== t?.source?.revision) throw new H("sample-interpolation-prepare-failed", "The Sample interpolation source lease or revision is unavailable.");
			try {
				let a = await o.prepare(e, t, n, r, AbortSignal.any([i, d]));
				return (i.aborted || f()) && (a.release(), i.throwIfAborted(), d.throwIfAborted()), T(a);
			} catch (e) {
				throw i.throwIfAborted(), f() ? new H("sample-interpolation-prepare-failed", "Sample interpolation cache was disposed.") : e;
			}
		},
		tryAcquireBandlimited(e, t) {
			if (f()) return;
			let n = o?.tryAcquire(e.recipe.source.revision, e.key, t);
			return n && T(n);
		},
		stats: () => ({
			retained: p,
			reserved: m
		}),
		drain: () => Promise.allSettled(a),
		dispose() {
			u.abort(new H("source-unavailable", "Sample decode cache was disposed.")), g();
			for (let e of i.values()) for (let t of e.values()) t.controller.abort(new H("source-unavailable", "Sample decode cache was disposed."));
		}
	};
}
async function Gt(e, t, n = V.inputBytes, r) {
	let i = AbortSignal.timeout(3e4), a = AbortSignal.any([t, i]), o = await fetch(e, {
		signal: a,
		redirect: r
	}).catch((e) => {
		throw t.throwIfAborted(), i.aborted ? new Pe("timeout", "Reading the Sample audio timed out.") : e;
	});
	if (!o.ok || !o.body) throw new H("source-unavailable", "Unable to read Sample audio.");
	let s = o.body.getReader(), c = [], l = 0;
	function u(e) {
		if (ze(e), e > n) throw new H("decode-budget", `Sample input exceeds its ${n}-byte reservation.`);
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
				if (l > r.byteLength) throw new H("source-unavailable", "Sample input length changed while reading.");
				r.set(e, n);
			} else c.push(e);
		}
		if (r) {
			if (r.byteLength !== l) throw new H("source-unavailable", "Sample input ended before its declared length.");
			return r.buffer;
		}
		let i = new Uint8Array(l), a = 0;
		for (let e of c) i.set(e, a), a += e.byteLength;
		return i.buffer;
	} catch (e) {
		throw t.throwIfAborted(), i.aborted ? new Pe("timeout", "Reading the Sample audio timed out.") : e;
	} finally {
		try {
			await s.cancel();
		} catch {}
		s.releaseLock();
	}
}
//#endregion
//#region src/music/sampleAudioSource.ts
var Kt = /* @__PURE__ */ new WeakMap();
function qt(e, t, n, r) {
	let i = e.revision?.(t);
	if (e.cacheScope || r) return JSON.stringify([
		e.cacheScope,
		t,
		i ? ["revision", i] : ["url", n]
	]);
	let a = Kt.get(e);
	a || Kt.set(e, a = /* @__PURE__ */ new Map());
	let o = a.get(t);
	return o || a.set(t, o = {}), o;
}
function Jt(t, n, r) {
	let i = r?.audioAssetId ?? (e(t) ? void 0 : t.sample.audioAssetId);
	if (!i) throw new Pe("zone-required", `Instrument "${t.name}" requires a Sample Zone.`);
	let a = `Instrument "${t.name}"${r ? `, Zone ${JSON.stringify(r.id)}` : ""}`;
	if (n.sourcesReady === !1) throw new Pe("resolving", `${a} audio asset "${i}": audio is still resolving; try again when it is ready.`);
	let o = n.assets.find((e) => e.id === i), s = n.deferredLinkedAudio?.get(i) ?? (o?.kind === "audio" ? o.sourceUrl : void 0), c = jt(i, n.assets, n.states);
	if (o?.kind !== "audio" || !s || c.status !== "ready") {
		let e = c.status === "unresolved-source" ? `${c.code}: ${c.message ?? "resolver failed"}` : c.status === "pending" ? "audio is still resolving; try again when it is ready" : c.status;
		throw new Pe(c.status === "unresolved-source" ? c.code : c.status === "pending" ? "resolving" : c.status === "ready" ? "no-url" : c.status, `${a} audio asset "${i}": ${e === "ready" ? "no resolved URL" : e}.`);
	}
	return {
		key: qt(n, i, s, r),
		load: (e, t) => Gt(s, e, t, n.rejectRedirects ? "error" : void 0),
		...n.retain ? { retain: () => n.retain() } : {}
	};
}
function Yt(e, t, n) {
	if (!n) return {};
	try {
		return { source: Jt(e, n, t) };
	} catch (e) {
		return { issue: {
			code: "source-unavailable",
			message: e.message
		} };
	}
}
//#endregion
//#region src/music/sampleInterpolationDiagnostics.ts
var Xt = {
	"source-unavailable": "The Sample audio source is unavailable.",
	"input-limit": `The Sample WAV exceeds the ${V.inputBytes / 1024 ** 2} MiB input limit.`,
	"duration-limit": `The Sample WAV exceeds the ${V.seconds}-second limit.`,
	"wav-format": "The Sample must use a valid mono or stereo 16/24-bit PCM WAV at a supported sample rate.",
	"decode-budget": "The Sample interpolation working budget is unavailable.",
	"decode-failed": "The browser could not decode the Sample WAV.",
	"decode-shape": "Decoded audio does not match the Sample WAV dimensions.",
	"loop-range": "The Sample loop is outside the decoded audio range.",
	"trim-range": "The Sample trim is outside the decoded audio range.",
	"sample-interpolation-budget": "The Sample interpolation working budget is unavailable.",
	"sample-interpolation-prepare-failed": "Unable to prepare Sample interpolation."
}, Zt = {
	"missing-asset": "missing-asset. Restore the audio asset or choose another one.",
	"wrong-asset-kind": "wrong-asset-kind. Choose an audio asset.",
	"missing-source": "missing-source. Attach audio media to the asset.",
	missing: "missing: the audio source could not be found.",
	denied: "denied: access to the audio source was refused.",
	unsupported: "unsupported: this audio source cannot be opened here.",
	invalid: "invalid: the audio source reference is invalid.",
	aborted: "aborted: audio source resolution was canceled. Try again.",
	resolving: "audio is still resolving; try again when it is ready.",
	"no-url": "no resolved URL. Reopen or relink the audio asset.",
	"zone-required": "The Instrument requires a Sample Zone.",
	timeout: "Reading the Sample audio timed out. Try again."
};
function Qt(t, n, r, i, a) {
	let o = t instanceof H ? t : void 0, s = o && Object.prototype.hasOwnProperty.call(Xt, o.code) ? o.code : "sample-interpolation-prepare-failed", c = s === "decode-budget" || s === "sample-interpolation-budget", l = o?.reason === "worker-unavailable", u = t instanceof U ? `The Sample WAV is ${Number(t.durationSeconds.toFixed(6))} seconds long and exceeds the ${V.seconds}-second limit.` : t instanceof Pe && Object.prototype.hasOwnProperty.call(Zt, t.sourceFailure) ? Zt[t.sourceFailure] : l ? "The Sample interpolation Worker is unavailable." : Xt[s], d = r?.audioAssetId ?? (n && !e(n) ? n.sample.audioAssetId : void 0), f = d === void 0 ? void 0 : a?.find((e) => e.id === d && e.kind === "audio"), m = [
		n && `Instrument ${p(n.name)}`,
		r && `Zone ${p(r.id)}`,
		i === void 0 ? void 0 : `MIDI note ${i}`,
		f?.name && `audio asset ${p(f.name)}`
	].filter(Boolean).join(", ");
	return {
		code: c ? "sample-interpolation-budget" : "sample-interpolation-prepare-failed",
		reason: c ? "working-budget" : l ? "worker-unavailable" : s === "sample-interpolation-prepare-failed" ? "sample-preparation" : s,
		message: m ? `${m}: ${u}` : u,
		...n && {
			instrumentId: n.id,
			assetId: d,
			zoneId: r?.id
		},
		...o?.transient && { transient: !0 }
	};
}
//#endregion
//#region src/core/sampleZoneSelection.ts
var $t = /* @__PURE__ */ new WeakMap(), en = /* @__PURE__ */ new WeakMap(), Q = /* @__PURE__ */ new WeakMap(), tn = Object.freeze([]);
function nn(e) {
	let t = $t.get(e);
	if (t) return t;
	let n = new Map(e.zones.map((e) => [e.id, e])), r = [];
	for (let t of e.zoneGroups ?? []) {
		let e = t.zoneIds.map((e) => n.get(e));
		for (let e of t.zoneIds) n.delete(e);
		r.push({
			groupId: t.id,
			mode: t.mode,
			members: e
		});
	}
	for (let e of n.values()) r.push({
		mode: "single",
		members: [e]
	});
	return $t.set(e, r), r;
}
function rn(e, t, n) {
	if (!(!Number.isInteger(t) || !Number.isInteger(n))) return e.find(({ members: [e] }) => t >= e.noteLow && t <= e.noteHigh && n >= (e.velocityLow ?? 1) && n <= (e.velocityHigh ?? 127));
}
function an(e, t, n) {
	return rn(nn(e), t, n);
}
function on(e, t) {
	return e ? e.mode === "round-robin" ? !Number.isSafeInteger(t) || t === void 0 || t < 0 ? tn : [e.members[t % e.members.length]] : e.members : tn;
}
function sn(e, n) {
	let r = en.get(e.notes);
	r || (r = /* @__PURE__ */ new WeakMap(), en.set(e.notes, r));
	let i = r.get(n);
	if (i) return i;
	let a = /* @__PURE__ */ new Map(), o = nn(n);
	if (o.some((e) => e.mode === "round-robin")) {
		let n = /* @__PURE__ */ new Map(), r = e.notes.every((e, n, r) => n === 0 || t(r[n - 1], e) <= 0) ? e.notes : [...e.notes].sort(t);
		for (let e of r) {
			let t = rn(o, e.pitch, e.velocity);
			if (t?.mode !== "round-robin") continue;
			let r = n.get(t.groupId) ?? 0;
			a.set(e.id, r), n.set(t.groupId, r + 1);
		}
	}
	return r.set(n, a), a;
}
function cn(e, t, n) {
	let r = an(e, n.pitch, n.velocity);
	return on(r, r?.mode === "round-robin" ? sn(t, e).get(n.id) : void 0);
}
function ln(e, t, n) {
	let r = Q.get(t.notes);
	r || (r = new Map(t.notes.map((e) => [e.id, e])), Q.set(t.notes, r));
	let i = r.get(n);
	return i ? cn(e, t, i) : tn;
}
function un() {
	let e = /* @__PURE__ */ new WeakMap();
	return {
		reset() {
			e = /* @__PURE__ */ new WeakMap();
		},
		select(t, n, r, i, a) {
			let o = an(r, i, a);
			if (o?.mode !== "round-robin") return { zones: on(o, void 0) };
			let s = e.get(t);
			s || (s = /* @__PURE__ */ new Map(), e.set(t, s));
			let c = s.get(n);
			c?.settings !== r && (c = {
				settings: r,
				groups: /* @__PURE__ */ new Map()
			}, s.set(n, c));
			let { groupId: l, members: u } = o, { groups: d } = c, f = d.get(l) ?? 0, p = !1;
			return {
				zones: on(o, f % u.length),
				commit() {
					p || e.get(t) !== s || s.get(n)?.groups !== d || (p = !0, d.set(l, ((d.get(l) ?? 0) + 1) % u.length));
				}
			};
		}
	};
}
//#endregion
//#region src/music/musicPlaybackComposition.ts
function dn(e, t, n, r, i, a) {
	let o = new Map(r.map((e) => [e.id, e])), s = [], l = /* @__PURE__ */ new Map(), u = [], d = /* @__PURE__ */ new Map(), p = c(n.layers).active;
	for (let [e, t] of n.layers.entries()) {
		if (t.kind !== "music") continue;
		let n = !f(t, p), r = t.muted || n ? 0 : t.gain ?? 1, i = {
			id: t.id,
			order: e,
			gain: r,
			balance: y(r === 0 ? 0 : t.pan)
		};
		if (t.inserts?.length) {
			u.push({
				route: i,
				name: t.name,
				inserts: t.inserts
			});
			for (let e of t.inserts) {
				let t = o.get(e.effectId);
				t?.kind === "effect" && d.set(t.id, t);
			}
		}
		for (let [e, a] of t.clips.entries()) {
			if (a.kind !== "instrument") continue;
			let t = o.get(a.scoreId), c = o.get(a.instrumentId);
			if (t?.kind !== "score" || c?.kind !== "instrument") continue;
			let u = a.gain ?? 1, d = r * u;
			s.push({
				clip: a,
				score: t,
				gain: d,
				excludedBySolo: n || p && u === 0,
				route: {
					layer: i,
					order: e,
					gain: u,
					balance: y(d === 0 ? 0 : a.pan)
				}
			}), l.set(c.id, c);
		}
	}
	let m = /* @__PURE__ */ new Set();
	for (let e of [i?.assetId, i?.clipInstrumentId]) {
		let t = e ? o.get(e) : void 0;
		t?.kind === "instrument" && (l.set(t.id, t), m.add(t.id));
	}
	let h = /* @__PURE__ */ new Set([e]), g = [{
		document: n,
		path: [e],
		span: a && {
			start: a.startFrame,
			end: a.endFrame + 1
		}
	}], _ = !1;
	for (; g.length && !_;) {
		let { document: e, span: t, path: n } = g.pop();
		for (let r of e.layers) if (r.visible !== !1) for (let i of r.clips) {
			if (i.kind !== "composition-ref" || !i.assetId || n.includes(i.assetId)) continue;
			let r = o.get(i.assetId);
			if (r?.kind !== "composition") continue;
			let a;
			if (t) {
				let n = Math.max(t.start, i.inFrame), o = Math.min(t.end, i.outFrame);
				if (n >= o) continue;
				let s = r.composition.fps / e.fps;
				if (a = {
					start: (n - i.inFrame) * s,
					end: Math.min(r.composition.durationFrames, (o - i.inFrame) * s)
				}, a.start >= a.end) continue;
			}
			let s = a ? JSON.stringify([
				r.id,
				a.start,
				a.end
			]) : r.id;
			if (h.has(s)) continue;
			h.add(s);
			let l = c(r.composition.layers).active;
			r.composition.layers.some((e) => e.kind === "music" && f(e, l) && !e.muted && e.gain !== 0 && e.clips.some((e) => e.kind === "instrument" && e.gain !== 0 && (!a || e.inFrame < a.end && e.outFrame > a.start))) ? _ = !0 : g.push({
				document: r.composition,
				span: a,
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
		...(n.musicMasterGain ?? 1) !== 1 && { musicMasterGain: n.musicMasterGain },
		...n.sampleSeekMode ? { sampleSeekMode: n.sampleSeekMode } : {},
		placements: s,
		instruments: [...l.values()],
		availableInstruments: new Map(r.flatMap((e) => e.kind === "instrument" ? [[e.id, e]] : [])),
		selectedInstrumentIds: [...m],
		...u.length && {
			effectLayers: u,
			effects: d
		},
		nestedUnsupported: _,
		soloActive: p
	};
}
function fn({ clip: e, gain: t, score: n }, r) {
	return t > 0 && n.notes.length > 0 && e.inFrame < r && e.outFrame > 0;
}
var pn = /* @__PURE__ */ new WeakMap();
function mn(e, t) {
	if (e === t) return !0;
	let n = Object.entries(g(e)), r = Object.entries(g(t));
	return n.length === r.length && n.every(([e, t], n) => {
		let [i, a] = r[n];
		return e === i && t.frame === a.frame && t.endFrame === a.endFrame && t.mode === a.mode;
	});
}
function hn(e, t, n) {
	let r = Math.max(1, e.durationFrames), i = n && n.endFrame > t ? n : null, a = Math.min(r, i?.endFrame ?? r), o = {
		endFrame: a,
		wrapFrame: i && a === i.endFrame ? i.startFrame : 0
	};
	if (!e.cues) return o;
	let s = pn.get(e.cues);
	s || (s = [...new Map(Object.values(g(e.cues)).map((e) => [e.frame, e])).values()].sort((e, t) => e.frame - t.frame), pn.set(e.cues, s));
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
//#region src/music/musicTransportClock.ts
var gn = Object.freeze({
	generation: 0,
	anchor: null
});
function _n(e, t, n) {
	return e === "play" && t && n ? .02 : 0;
}
function vn(e, t) {
	let n = e / t;
	return n * t > e ? n * (1 - 2 ** -52) : n;
}
function yn(e) {
	if (!Number.isSafeInteger(e)) throw Error("Music time exceeds the safe sample range.");
	return e === 0 ? 0 : e;
}
function bn(e) {
	if (!Number.isFinite(e) || e < 0) throw Error("Invalid audio clock time.");
}
function xn(e, t, n) {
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
	return bn(c.currentTime), bn(s), {
		generation: u,
		anchor: {
			frame: r,
			sample: yn(Math.round(c.currentTime * c.sampleRate) + Math.ceil(s * c.sampleRate)),
			sampleRate: c.sampleRate,
			fps: i,
			speed: a
		}
	};
}
function Sn(e, t) {
	let n = Math.round((t - e.frame / e.fps) * e.sampleRate / e.speed);
	return yn(e.sample + n);
}
function Cn(e, t) {
	let n = e.anchor;
	if (!n) return null;
	bn(t);
	let r = Math.max(0, yn(Math.round(t * n.sampleRate)) - n.sample);
	return n.frame + r / n.sampleRate * n.fps * n.speed;
}
//#endregion
//#region src/music/sampleVariantRequirements.ts
function wn(e, t) {
	let n = [], r = /* @__PURE__ */ new Set(), i = t.frame;
	for (; i >= 0 && i < e.durationFrames && !r.has(i);) {
		r.add(i);
		let { endFrame: a, wrapFrame: o } = hn(e, i, t.loopRange);
		if (a <= i || (n.push({
			startFrame: i,
			endFrame: a
		}), o === null)) break;
		i = o;
	}
	return n;
}
function Tn(t, n, r, i, a, o) {
	let s = `Instrument ${p(t.name)}`;
	if (!n.length) {
		let n = e(t) ? t.sample.zones : void 0, a = n ? Math.min(...n.map((e) => e.noteLow)) : 0, c = n ? Math.max(...n.map((e) => e.noteHigh)) : 127, l = i.pitch < a || i.pitch > c;
		return o({
			code: l ? "sample-interpolation-range" : "sample-zone-unassigned",
			reason: l ? "key-range" : "zone-unassigned",
			instrumentId: t.id,
			attack: i,
			message: `${s}, MIDI note ${i.pitch} at velocity ${r}: no Sample Zone covers this note.`
		}), [];
	}
	let c = [];
	for (let e of n) {
		let n = e ?? t.sample;
		if (!("rootNote" in n)) continue;
		let r = 100 * (i.pitch - n.rootNote) + n.cents, l = {
			instrumentId: t.id,
			assetId: n.audioAssetId,
			zoneId: e?.id,
			attack: i,
			effectiveCents: r
		}, u = e ? `${s}, Zone ${p(e.id)}` : s;
		if (Math.abs(r) > qe.pitchCents) {
			o({
				...l,
				code: "sample-interpolation-range",
				reason: "pitch-range",
				message: `${u}, MIDI note ${i.pitch}: ${r} cents exceeds the supported ±1200 cents.`
			});
			continue;
		}
		if (e?.loop || a !== 48e3) {
			o({
				...l,
				code: e?.loop ? "sample-interpolation-loop" : "sample-interpolation-prepare-failed",
				reason: e?.loop ? "loop" : "sample-rate",
				message: e?.loop ? `${u}: interpolation requires a non-looping Sample.` : `${u}: interpolation requires 48000 Hz audio (received ${a} Hz).`
			});
			continue;
		}
		c.push({
			instrumentId: t.id,
			assetId: n.audioAssetId,
			zoneId: e?.id,
			pitch: i.pitch,
			effectiveCents: r,
			direction: e?.direction ?? "forward",
			trim: {
				trimStartUs: n.trimStartUs,
				trimEndUs: n.trimEndUs
			}
		});
	}
	return c.length === n.length ? c : [];
}
function En({ composition: t, sections: n, speed: r, sampleRate: i, enabledInstrumentIds: a, reportDiagnostic: o }) {
	let s = [], c = o ?? ((e) => {
		s.push(e);
	}), l = /* @__PURE__ */ new Map();
	if (!Number.isFinite(r) || r <= 0) return {
		requests: [],
		diagnostics: s
	};
	let u = t.availableInstruments ?? new Map(t.instruments.map((e) => [e.id, e])), { fps: d, bpm: f } = t;
	for (let o of t.placements) {
		if (!a.has(o.clip.instrumentId) || !fn(o, t.durationFrames)) continue;
		let { clip: s, score: p } = o, h = u.get(s.instrumentId);
		if (!h || !m(h)) continue;
		let g = e(h);
		for (let [e, { startFrame: a, endFrame: o }] of n.entries()) {
			if (a >= s.outFrame || o <= s.inFrame) continue;
			let n = {
				frame: a,
				sample: 0,
				sampleRate: i,
				fps: d,
				speed: r
			}, u = (e) => Sn(n, e), m = u(Math.min(o, t.durationFrames) / d), { notes: _ } = S(p, s, {
				fps: d,
				bpm: f,
				sampleRate: i
			}, u);
			for (let t of _) {
				if (t.startSample < 0 || t.startSample >= m) continue;
				let n = {
					placementId: s.id,
					scoreId: p.id,
					noteId: t.noteId,
					pitch: t.pitch,
					sectionIndex: e,
					startSample: t.startSample
				}, r = Tn(h, g ? ln(h.sample, p, t.noteId) : [void 0], t.velocity, n, i, c);
				for (let e of r) {
					let t = JSON.stringify(e), r = l.get(t);
					r || (r = {
						...e,
						occurrences: []
					}, l.set(t, r)), r.occurrences.push(n);
				}
			}
		}
	}
	return {
		requests: [...l.values()],
		diagnostics: s
	};
}
function Dn(e, t = V.workingBytes, { nativeBytes: n = 0, preparedBytes: r = 0 } = {}) {
	let { entryBytes: i, retainedBytes: a } = qe, o = [...new Map(e.map(({ plan: e }) => [e.key, e])).values()].sort((e, t) => t.workingBytes - t.outputBytes - (e.workingBytes - e.outputBytes)), s = [...new Set(e.map(({ raw: e }) => e))].reduce((e, t) => e + t.length * t.numberOfChannels * 4, 0), c = r, l = 0, u = n + s + r;
	for (let e of o) l = Math.max(l, e.outputBytes), u = Math.max(u, n + s + c + e.workingBytes), c += e.outputBytes;
	let d = {
		maximumEntry: l,
		outputBytes: c,
		rawBytes: s,
		peakBytes: u
	};
	return l > i || c > a || u > t ? {
		ok: !1,
		...d,
		diagnostic: {
			code: "sample-interpolation-budget",
			reason: "required-set",
			message: `Required Sample interpolation exceeds its budget (largest entry ${l}/${i}, retained ${c}/${a}, peak ${u}/${t} bytes).`
		}
	} : {
		ok: !0,
		...d,
		plans: o
	};
}
//#endregion
//#region src/music/editorSampleInterpolation.ts
function On() {
	return {
		groups: /* @__PURE__ */ new Map(),
		order: [],
		attemptedOrders: /* @__PURE__ */ new Set()
	};
}
var kn = 256, An = 64;
function jn({ asset: t, zone: n }) {
	if (n) return {
		...n,
		mode: t.sample.mode,
		adsr: {
			...t.sample.adsr,
			...n.adsr
		}
	};
	if (e(t)) throw Error("A Sample Zone is required.");
	return t.sample;
}
var Mn = ({ asset: e, zone: t, pitch: n }) => JSON.stringify([
	e.id,
	t?.id ?? null,
	n
]);
function Nn({ asset: e, zone: t, pitch: n }, r, i, a) {
	return {
		code: r,
		reason: i,
		message: `${`Instrument ${p(e.name)}${t ? `, Zone ${p(t.id)}` : ""}`}, MIDI note ${n}: ${a}`,
		instrumentId: e.id,
		assetId: t?.audioAssetId ?? ("audioAssetId" in e.sample ? e.sample.audioAssetId : void 0),
		zoneId: t?.id
	};
}
function Pn(t, n) {
	let r = null, i, a, o = new AbortController(), s = new AbortController(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new WeakMap(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m;
	function h(e = !1) {
		s.abort(), s = new AbortController(), x("score"), e && c.clear();
	}
	function g() {
		o.abort(), o = new AbortController(), h(!0), u.clear(), f.clear();
	}
	function _(e, n) {
		let o = !1;
		if (i !== n) {
			if (n?.sourcesReady !== !1) for (let [e, { member: r, key: i }] of d) {
				let a;
				try {
					n && (a = Jt(r.asset, n, r.zone).key);
				} catch {}
				a !== i && (o = !0, t.invalidateSource(i), d.delete(e), p.delete(i));
			}
			i = n;
		}
		return r !== e && (r && g(), a?.dispose(), a = void 0, r = e), o;
	}
	function v(e, n = "score") {
		if (!i) throw new H("source-unavailable", "Sample source snapshot is unavailable.");
		let r = Jt(e.asset, i, e.zone);
		return n !== "export" && t.keepLiveRevision(r.key), d.set(JSON.stringify([e.asset.id, e.zone?.id ?? null]), {
			member: e,
			key: r.key
		}), {
			...r,
			async load(e, t) {
				let n = await r.load(e, t);
				return e.throwIfAborted(), p.set(r.key, n instanceof Blob ? n.size : n.byteLength), n;
			}
		};
	}
	function y() {
		if (!r || r.state !== "running" || r.sampleRate !== 48e3) return;
		let e = r;
		return a ??= Wt({
			decode: (t) => e.decodeAudioData(t),
			scope: t
		}), {
			cache: a,
			allocate: (t, n, r) => e.createBuffer(t, n, r)
		};
	}
	function b(e, t) {
		let n = Mn(e), r = f.get(n);
		if (!r) {
			if (f.size >= An) {
				let e = f.keys();
				e.next();
				let t = e.next().value;
				f.get(t)?.controller.abort(), f.delete(t);
			}
			r = {
				member: e,
				interests: /* @__PURE__ */ new Map(),
				controller: new AbortController()
			}, f.set(n, r);
		}
		r.interests.set(JSON.stringify([t.consumer, t.placementId]), t), S();
	}
	function x(e, t, n) {
		for (let [r, i] of f) if (n === void 0 || i.member.asset.id === n) {
			for (let [n, r] of i.interests) r.consumer === e && (t === void 0 || r.placementId === t) && i.interests.delete(n);
			i.interests.size || (f.delete(r), i.controller.abort());
		}
	}
	function S() {
		if (r?.state !== "running" || r.sampleRate !== 48e3 || !f.size) return;
		let e = o.signal;
		m !== e && (m = e, queueMicrotask(async () => {
			try {
				let t = y();
				if (!t) return;
				for (; !e.aborted && r?.state === "running" && f.size;) {
					let [r, a] = f.entries().next().value, { member: o } = a, s = AbortSignal.any([e, a.controller.signal]), c;
					try {
						s.throwIfAborted();
						let e = v(o);
						c = await t.cache.acquire(e, 48e3, s, void 0, void 0, p.get(e.key));
						let n = Ot(jn(o), o.zone, c, t.cache, o.pitch);
						if (!n) continue;
						let i = await t.cache.prepareBandlimited(c, n.recipe, n.key, t.allocate, s);
						try {
							s.throwIfAborted(), u.size >= kn && u.delete(u.keys().next().value), u.set(r, {
								plan: n,
								info: c.info
							});
						} finally {
							i.release();
						}
					} catch (e) {
						if (!s.aborted) {
							let t = Qt(e, o.asset, o.zone, o.pitch, i?.assets);
							for (let e of a.interests.values()) n(t, e, o.pitch);
						}
					} finally {
						c?.release(), f.get(r) === a && f.delete(r);
					}
				}
			} finally {
				m === e && (m = void 0);
			}
		}));
	}
	function C(t, n, i, s, d) {
		let f = [], p = !1, m = !1;
		for (let h of n) {
			let n = {
				asset: t,
				zone: h,
				pitch: i
			}, g = e(t) ? void 0 : t.sample, _ = h ?? g;
			if (!_) {
				m = !0;
				continue;
			}
			let v = Xe(_, i) !== void 0;
			if (h?.loop || !v || r && r.sampleRate !== 48e3) {
				m = !0, h?.loop ? d(Nn(n, "sample-interpolation-loop", "loop", "Interpolation requires a non-looping Sample.")) : d(v ? Nn(n, "sample-interpolation-prepare-failed", "sample-rate", "Interpolation requires 48000 Hz audio.") : Nn(n, "sample-interpolation-range", "pitch-range", "Pitch is outside the supported ±1200 cents."));
				continue;
			}
			let y = Mn(n), x = c.get(y) ?? u.get(y), S = a, C = r?.state === "running" && x && S?.tryAcquireBandlimited(x.plan, x.info);
			if (!x || !C || !S) {
				p = !0, b(n, s), d(Nn(n, "sample-interpolation-preparing", "variant", "Preparing Sample interpolation. This note was skipped."));
				continue;
			}
			let w = {
				buffer: C.buffer,
				info: C.info,
				retain() {
					let e = S.tryAcquireBandlimited(x.plan, x.info);
					if (!e || e.buffer !== C.buffer) throw e?.release(), new H("sample-interpolation-prepare-failed", "Prepared Sample interpolation is no longer available.");
					return e;
				},
				release() {}
			};
			l.set(w, o.signal), C.release();
			let T = jn(n);
			f.push({
				prepared: {
					settings: T,
					buffer: w.buffer,
					info: w.info,
					bandlimited: x.plan
				},
				lease: w,
				zoneId: h?.id,
				settings: t.sample
			});
		}
		return m ? { state: "blocked" } : p ? { state: "pending" } : {
			state: "ready",
			members: f
		};
	}
	function w(e) {
		return e.every((e) => {
			let t = c.get(JSON.stringify([
				e.instrumentId,
				e.zoneId ?? null,
				e.pitch
			])), n = t && a?.tryAcquireBandlimited(t.plan, t.info);
			return n?.release(), n !== void 0;
		});
	}
	function T(e) {
		let t = /* @__PURE__ */ new Map(), n = () => {
			for (let e of t.values()) e.release();
		};
		for (let r of e) {
			let e = c.get(JSON.stringify([
				r.instrumentId,
				r.zoneId ?? null,
				r.pitch
			]));
			if (e && t.has(e.plan.key)) continue;
			let i = e && a?.tryAcquireBandlimited(e.plan, e.info);
			if (!e || !i) {
				n();
				return;
			}
			t.set(e.plan.key, i);
		}
		return n;
	}
	async function E(n, r, a, o, l, u = On(), d = "score") {
		let f = y();
		if (!f) return {
			ok: !1,
			diagnostic: {
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Sample interpolation requires a running 48000 Hz audio output."
			}
		};
		let m = AbortSignal.any([s.signal, a]), h = [], g = /* @__PURE__ */ new Set(), _ = 0, b = /* @__PURE__ */ new Map(), x, S, C = 0, w = !1, T = /* @__PURE__ */ new Map();
		function E(e) {
			return d === "export" && x ? {
				...e,
				instrumentId: x.asset.id,
				zoneId: x.zone?.id,
				attack: x.request.occurrences[0]
			} : e;
		}
		function D() {
			if (!C || S === void 0) return !1;
			let e = [...T.keys()], t = new Map(e.map((e, t) => [e, t])), n = (e) => JSON.stringify(e.map((e) => t.get(e)));
			u.attemptedOrders.add(n(u.order.length ? u.order : e));
			function r(t) {
				let n = (e) => t.get(e) ?? (e === S ? Infinity : -Infinity);
				return [...e].sort((e, t) => {
					let r = n(e), i = n(t);
					return r === i ? 0 : i - r;
				});
			}
			let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
			for (let [e, t] of u.groups) {
				i.set(e, t.slack);
				let n = [...t.bindings.values()].every(({ plan: e, info: t }) => {
					let n = f.cache.tryAcquireBandlimited(e, t);
					return n?.release(), !!n;
				});
				a.set(e, n ? 0 : t.slack);
			}
			let o = [
				r(a),
				r(i),
				[S, ...e.filter((e) => e !== S)]
			].find((e) => !u.attemptedOrders.has(n(e)));
			return o ? (u.order = o, !0) : !1;
		}
		function O(e, t) {
			h.push(t), g.add(e.key), _ += e.outputBytes;
		}
		function k(e) {
			let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set();
			for (let { plan: r, info: i } of e.bindings.values()) {
				if (g.has(r.key) || n.has(r.key)) continue;
				let e = f.cache.tryAcquireBandlimited(r, i);
				if (!e) {
					for (let e of t.values()) e.release();
					return !1;
				}
				n.add(r.key), t.set(r, e);
			}
			for (let [t, n] of e.bindings) b.set(t, n);
			for (let [e, n] of t) O(e, n);
			return !0;
		}
		try {
			for (let t of n) {
				m.throwIfAborted();
				let n = r(t.instrumentId), i = t.zoneId && n && e(n) ? n.sample.zones.find((e) => e.id === t.zoneId) : void 0;
				if (!n || t.zoneId !== void 0 && !i) throw Error("Instrument changed during preparation.");
				x = {
					asset: n,
					zone: i,
					pitch: t.pitch,
					request: t
				};
				let a = v(x, d), o = T.get(a.key);
				o ? o.members.push(x) : T.set(a.key, {
					source: a,
					members: [x]
				});
			}
			let i = n.length, a = u.order.length ? u.order : [...T.keys()];
			for (let e of a) {
				let { source: n, members: r } = T.get(e);
				S = e, C = _, i -= r.length;
				let a = u.groups.get(e);
				if (a && k(a)) {
					o(g.size, g.size + i);
					continue;
				}
				m.throwIfAborted(), x = r[0];
				let s = await f.cache.acquire(n, 48e3, m, l.relieve, () => l.nativeBytes() + _, p.get(n.key));
				try {
					let n = [], a = [], c = h.length, d = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set();
					for (let e of r) {
						x = e;
						let t = Ot(jn(e), e.zone, s, f.cache, e.pitch);
						if (!t) throw Error("Pitch changed during preparation.");
						let r = {
							plan: t,
							info: s.info
						};
						if (d.set(Mn(e), r), b.set(Mn(e), r), g.has(t.key) || p.has(t.key)) continue;
						p.add(t.key), a.push({
							plan: t,
							raw: s.buffer
						});
						let i = f.cache.tryAcquireBandlimited(t, s.info);
						i ? O(t, i) : n.push({
							plan: t,
							raw: s.buffer
						});
					}
					let v = Dn(a, t.workingBytes);
					u.groups.set(e, {
						bindings: d,
						slack: Math.max(s.info.workingBytes, v.peakBytes) - v.outputBytes
					});
					let y = l.nativeBytes(), S = Dn(n, t.workingBytes, {
						nativeBytes: y,
						preparedBytes: _
					});
					if (!S.ok && _ > C) {
						let e = Dn(a, t.workingBytes, {
							nativeBytes: y,
							preparedBytes: C
						});
						if (e.ok) {
							for (let e of h.splice(c)) e.release();
							for (let { plan: e } of a) g.delete(e.key);
							_ = C, S = e;
						}
					}
					if (!S.ok) return S.outputBytes <= qe.retainedBytes && S.maximumEntry <= qe.entryBytes && D() ? {
						ok: !1,
						reorder: !0,
						diagnostic: S.diagnostic
					} : {
						ok: !1,
						diagnostic: E(S.diagnostic)
					};
					let w = g.size + S.plans.length + i;
					o(g.size, w);
					for (let e of S.plans) {
						let t;
						for (;;) try {
							t = await f.cache.prepareBandlimited(s, e.recipe, e.key, f.allocate, m);
							break;
						} catch (e) {
							if (!(e instanceof H) || !e.transient || !l.relieve()) throw e;
						}
						O(e, t), m.throwIfAborted(), o(g.size, w);
					}
				} finally {
					s.release();
				}
			}
			return m.throwIfAborted(), c = b, w = !0, {
				ok: !0,
				release() {
					for (let e of h.splice(0)) e.release();
				},
				readSample(e) {
					let t = b.get(Mn(e)), n = t && f.cache.tryAcquireBandlimited(t.plan, t.info);
					if (!(!t || !n)) try {
						return {
							settings: jn(e),
							info: t.info,
							buffer: n.buffer,
							bandlimited: t.plan
						};
					} finally {
						n.release();
					}
				}
			};
		} catch (e) {
			let t = Qt(e, x?.asset, x?.zone, x?.pitch, i?.assets);
			return {
				ok: !1,
				...!m.aborted && t.code === "sample-interpolation-budget" && !t.transient && D() && { reorder: !0 },
				diagnostic: E(t)
			};
		} finally {
			if (!w) for (let e of h) e.release();
		}
	}
	return {
		reset: g,
		resetScore: h,
		update: _,
		resolve: C,
		prepareScore: E,
		hasScoreVariants: w,
		pinScoreVariants: T,
		warm: S,
		cancelTrialRequests: (e, t) => x("trial", e, t),
		isCurrentLease: (e) => l.get(e) === o.signal,
		dispose() {
			g(), a?.dispose(), d.clear(), p.clear(), r = null, i = void 0;
		}
	};
}
//#endregion
//#region src/music/samplePlaybackAssets.ts
var Fn = (e, t) => JSON.stringify([
	e.sample.mode,
	e.sample.adsr,
	t
]);
function In(t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new WeakMap();
	function o(e) {
		let t = a.get(e);
		return t || (t = { bytes: e.length * e.numberOfChannels * Float32Array.BYTES_PER_ELEMENT }, a.set(e, t)), t;
	}
	let s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d, f, p = 0, h, g = (e, t) => JSON.stringify([e, t]), _ = /* @__PURE__ */ new Map(), v = [], y = null, b;
	function x(e, t) {
		r.delete(e), t.controller.abort(), t.lease?.release();
	}
	function S() {
		for (let [e, t] of r) x(e, t);
		for (let [e, t] of i) w(e, t);
		s.clear(), c.clear(), l.clear(), u.clear(), d = void 0, f = void 0, _.clear(), v = [], b?.dispose(), b = void 0, y = null;
	}
	function C(a, o, s) {
		y !== s && (S(), y = s), h = o;
		let d = /* @__PURE__ */ new Map();
		_.clear(), v = a.filter(m);
		let f = new Map(v.map((e) => [e.id, e]));
		for (let [t, n] of i) {
			let r = f.get(n.instrumentId), i = r && e(r) ? r.sample.zones.find((e) => e.id === n.zone.id) : void 0, a = r && i ? Yt(r, i, o) : void 0;
			(!r || !e(r) || !i || n.key !== (a?.source?.key ?? a?.issue?.message) || n.settings !== Fn(r, i)) && (u.delete(t), c.delete(t), l.delete(t), w(t, n));
		}
		if (o) {
			for (let t of v) if (!e(t)) try {
				d.set(t.id, {
					instrument: t,
					source: Jt(t, o)
				});
			} catch (e) {
				_.set(t.id, {
					code: e instanceof H ? e.code : "source-unavailable",
					message: e instanceof Error ? e.message : "Sample source unavailable."
				});
			}
		}
		for (let [e, t] of r) d.get(e)?.source.key !== t.key && x(e, t);
		if (s?.state === "running") {
			b ??= Wt({
				decode: (e) => s.decodeAudioData(e),
				scope: n
			});
			for (let [e, { instrument: n, source: i }] of d) {
				if (r.has(e)) continue;
				let a = {
					key: i.key,
					controller: new AbortController()
				};
				r.set(e, a), b.acquire(i, s.sampleRate, a.controller.signal).then((n) => {
					if (r.get(e) !== a) {
						n.release();
						return;
					}
					a.lease = n, t();
				}, (i) => {
					r.get(e) === a && (a.issue = {
						code: i instanceof H ? i.code : "decode-failed",
						message: `Instrument "${n.name}": ${i instanceof Error ? i.message : "Sample could not be decoded."}`
					}, t());
				});
			}
		}
	}
	function w(e, t) {
		i.delete(e), t.controller.abort(), t.lease?.release(), f === t && (f = void 0);
	}
	function T(e) {
		let t = /* @__PURE__ */ new Map();
		for (let [n, r] of i) {
			if (!r.lease) continue;
			let i = r.lease.buffer, a = t.get(i) ?? {
				entries: [],
				lastUsed: 0,
				protected: !1
			};
			a.entries.push([n, r]), a.lastUsed = Math.max(a.lastUsed, r.lastUsed), a.protected ||= r.pins > 0 || s.has(n) || c.has(n) || r.instrumentId === e, t.set(i, a);
		}
		let n;
		for (let e of t.values()) !e.protected && (!n || e.lastUsed < n.lastUsed) && (n = e);
		if (!n) return !1;
		for (let e of n.entries) w(...e);
		return !0;
	}
	function E() {
		c.size && [...c].every((e) => {
			let t = i.get(e);
			return t?.lease || t?.issue;
		}) && c.clear();
	}
	function D(e, r, a, u = !1) {
		let d = y, m = h, g = b;
		if (d?.state !== "running" || !m || !g) return;
		let _ = i.get(a);
		if (_) {
			if (_.issue?.code !== "decode-budget" || !u) return;
			w(a, _);
		}
		let { source: v, issue: x } = Yt(e, r, m), S = new AbortController(), C = {
			key: v?.key ?? x.message,
			controller: S,
			instrumentId: e.id,
			zone: r,
			settings: Fn(e, r),
			pins: 0,
			lastUsed: ++p,
			issue: x
		};
		if (i.set(a, C), !v) return;
		let D = () => s.has(a) || c.has(a) ? T() : l.has(a) && T(e.id);
		g.acquire(v, d.sampleRate, S.signal, D).then(async (t) => {
			if (i.get(a) !== C) {
				t.release();
				return;
			}
			let s = n && o(t.buffer), c = await Et(e, r, t, g, S.signal, (e, t, n) => d.createBuffer(e, t, n), D);
			if (i.get(a) !== C) {
				c.lease.release();
				return;
			}
			C.sample = c.sample, C.rawAllocation = s;
			let l = c.lease;
			C.lease = {
				...l,
				retain() {
					let e = l.retain();
					C.pins++;
					let t = !0;
					return { release() {
						t && (t = !1, C.pins--, e.release());
					} };
				}
			};
		}).catch((t) => {
			if (i.get(a) !== C) return;
			let n = t instanceof Error ? t.message : "Sample Zone could not be decoded.";
			C.issue = {
				code: t instanceof H ? t.code : "decode-failed",
				message: n.startsWith("Instrument ") ? n : `${wt(e, r)}: ${n}`
			};
		}).finally(() => {
			i.get(a) === C && (l.delete(a), f === C && (f = void 0), E(), A(), t());
		});
	}
	function O(e, t) {
		let n = s;
		s = new Set(Array.from(e, ([e, t]) => Array.from(t, (t) => g(e.id, t.id))).flat());
		for (let [t, r] of e) for (let e of r) {
			let r = g(t.id, e.id);
			D(t, e, r, !n.has(r));
			let a = i.get(r);
			a && !n.has(r) && (a.lastUsed = ++p);
		}
		d = t, A();
	}
	function k() {
		return [...s].some((e) => {
			let t = i.get(e);
			return t && !t.issue && !t.lease;
		});
	}
	function A() {
		if (!(f || c.size || l.size || !d || y?.state !== "running" || !h || k())) for (let [e, t] of d) for (let n of t) {
			let t = g(e.id, n.id);
			if (u.has(t) || (u.add(t), s.has(t) || i.has(t))) continue;
			D(e, n, t);
			let r = i.get(t);
			if (r && !r.issue) {
				f = r;
				return;
			}
		}
	}
	function j(e, t = !1) {
		if (y?.state !== "running" || !h || !b) return !1;
		t || (c = new Set(e.sample.zones.map((t) => g(e.id, t.id))));
		for (let n of e.sample.zones) {
			let r = g(e.id, n.id);
			D(e, n, r, !0);
			let a = i.get(r);
			t && a && !a.lease && !a.issue && l.add(r);
		}
		return E(), !0;
	}
	return {
		sync: C,
		relievePressure: T,
		retainedRequiredBytes() {
			let e = /* @__PURE__ */ new Set();
			for (let t of r.values()) t.lease && e.add(o(t.lease.buffer));
			for (let t of s) {
				let n = i.get(t);
				n?.lease && (e.add(o(n.lease.buffer)), n.rawAllocation && e.add(n.rawAllocation));
			}
			let t = 0;
			for (let n of e) t += n.bytes;
			return t;
		},
		clear: S,
		prepareZones: O,
		prepareInstrument: j,
		cancelLivePreparation(e) {
			for (let t of l) {
				let n = i.get(t);
				n?.instrumentId === e && (l.delete(t), !n.lease && !s.has(t) && !c.has(t) && !u.has(t) && w(t, n));
			}
			A();
		},
		zone(e, t, n = !0) {
			let r = i.get(g(e, t));
			return n && r?.lease && (r.lastUsed = ++p), r;
		},
		get: (e) => r.get(e)?.lease,
		issue: (e) => _.get(e) ?? r.get(e)?.issue,
		retrySingle(e) {
			let t = r.get(e);
			t?.issue && x(e, t);
		},
		hasReady(e) {
			return !!(r.get(e)?.lease || [...i.values()].some((t) => t.instrumentId === e && t.lease));
		},
		key: (e) => r.get(e)?.key,
		isPending(e) {
			let t = (e) => !e.issue && !e.lease, n = r.get(e);
			return !!(n && t(n));
		},
		hasPendingNeededZones: k,
		readDurationFailure(t, n) {
			if (e(t)) {
				for (let e of t.sample.zones) {
					let r = i.get(g(t.id, e.id));
					if (r?.issue?.code === "duration-limit" && Yt(t, e, n).source?.key === r.key) return { zoneId: e.id };
				}
				return;
			}
			let a = r.get(t.id);
			if (a?.issue?.code === "duration-limit") try {
				if (Jt(t, n).key === a.key) return { zoneId: void 0 };
			} catch {}
		},
		readStates: () => v.flatMap((t) => {
			if (e(t)) return t.sample.zones.map((e) => {
				let n = i.get(g(t.id, e.id)), r = n?.issue;
				return {
					instrumentId: t.id,
					assetId: e.audioAssetId,
					zoneId: e.id,
					phase: r ? "error" : n?.lease ? "ready" : n ? "decoding" : "idle",
					...r && { error: r }
				};
			});
			let n = r.get(t.id), a = _.get(t.id) ?? n?.issue;
			return {
				instrumentId: t.id,
				assetId: t.sample.audioAssetId,
				phase: a ? "error" : n?.lease ? "ready" : n ? "decoding" : "idle",
				...a && { error: a }
			};
		}),
		readReasons: () => {
			let e = Object.create(null);
			for (let [t, n] of r) e[t] = n.issue?.message ?? (n.lease ? null : "Sample audio is still decoding.");
			for (let [t, n] of _) e[t] = n.message;
			for (let t of i.values()) {
				let { instrumentId: n } = t;
				t.lease ? e[n] = null : n in e || (e[n] = t.issue?.message ?? "Sample Zone audio is still decoding.");
			}
			return e;
		},
		reason: (e) => _.get(e)?.message ?? r.get(e)?.issue?.message ?? (r.get(e)?.lease ? void 0 : "Sample playback is not available yet.")
	};
}
//#endregion
//#region src/music/instrumentAutomationControls.ts
var Ln = {
	names: [],
	varying: [],
	nonlinear: [],
	conditional: []
}, Rn = /* @__PURE__ */ new WeakMap(), zn = /* @__PURE__ */ new WeakMap(), Bn = (e) => [...new Set(e.flat())];
function Vn(e) {
	let t = Rn.get(e);
	if (t) return t;
	let n;
	switch (e.kind) {
		case "number":
		case "note":
		case "vel": return Ln;
		case "param":
			n = {
				...Ln,
				names: [e.name],
				varying: [e.name]
			};
			break;
		case "midiToHz": {
			let t = Vn(e.input);
			n = {
				...t,
				nonlinear: t.varying
			};
			break;
		}
		case "compare":
		case "select": {
			let t = Bn((e.kind === "compare" ? [e.left, e.right] : [
				e.condition,
				e.whenTrue,
				e.whenFalse
			]).map((e) => Vn(e).names));
			n = {
				...Ln,
				names: t,
				conditional: t
			};
			break;
		}
		default: {
			let t = Vn(e.left), r = Vn(e.right), i = Bn([t.names, r.names]), a = Bn([t.varying, r.varying]);
			n = {
				names: i,
				varying: a,
				nonlinear: e.kind === "mul" && t.varying.length && r.varying.length || e.kind === "div" && r.varying.length ? a : Bn([t.nonlinear, r.nonlinear]),
				conditional: Bn([t.conditional, r.conditional])
			};
		}
	}
	return Rn.set(e, n), n;
}
function Hn(e) {
	return Vn(e).names;
}
function Un(e) {
	let t = zn.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
	function o(e, t) {
		let { names: o, nonlinear: s, conditional: c } = Vn(e);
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
		let o = te(e) ? "Raw patches cannot read declared parameters." : r.get(t) ?? (i.has(t) ? "Parameters used in select() or a comparison cannot be keyframed." : a.has(t) ? "An automated control requires a linear expression of its parameters." : n.has(t) ? void 0 : "This parameter does not control the patch.");
		return [t, o ? {
			supported: !1,
			reason: o
		} : { supported: !0 }];
	}));
	return zn.set(e, c), c;
}
//#endregion
//#region src/music/instrumentAdaptiveRamp.ts
function Wn(e, t) {
	return .8 * (t ? Math.min(1, .002 * Math.max(20, e)) : 2e-4);
}
function Gn(e, t) {
	return e >= 0 && e <= t;
}
function Kn(e, t) {
	let n = [0], r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = e[i], s = e[a], c = 1, l = 0;
		for (let n = i + 1; n < a; n++) {
			let r = e[n], u = qn(o, s, n - i, a - i);
			if (Gn(r, t.max) && !Gn(u, t.max)) {
				l = n;
				break;
			}
			let d = Math.abs(u - r) / Wn(r, t.frequency);
			d > c && (l = n, c = d);
		}
		l ? r.push([l, a], [i, l]) : n.push(a);
	}
	return n;
}
function qn(e, t, n, r) {
	if (e === t || n === 0) return e;
	if (n === r) return t;
	let i = n / r;
	return e * (1 - i) + t * i;
}
//#endregion
//#region src/music/instrumentRampCertificate.ts
function Jn(e, t, n) {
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
function Yn(e, t, n) {
	let r = 1 - e;
	return 3 * r * r * e * t + 3 * r * e * e * n + e * e * e;
}
function Xn(e, t, n) {
	let r = 1 - e;
	return 3 * (r * r * t + 2 * r * e * (n - t) + e * e * (1 - n));
}
function Zn(e, t, n, r) {
	if (e === 0 || e === 1) return e;
	let i = e + (r ? 1e-14 : -1e-14), a = 0, o = 1;
	for (let e = 0; e < 44; e++) {
		let e = (a + o) * .5;
		Yn(e, t, n) < i ? a = e : o = e;
	}
	return r ? o : a;
}
function Qn(e, t, n, r) {
	let i = (t - e) / 3, a = Yn(e, n, r), o = Yn(t, n, r);
	return [
		a,
		a + i * Xn(e, n, r),
		o - i * Xn(t, n, r),
		o
	];
}
function $(e, t, n, i, a, o, s) {
	let c = t.frame - e.frame, l = (n - e.frame) / c, u = (i - e.frame) / c;
	if (u - l < 1e-8) return !1;
	let d = t.value - e.value, f = r(e.easing, l, e.bezier), p = r(e.easing, u, e.bezier), m, h, g;
	if (e.easing === "bezier") {
		let [t, n, r, i] = e.bezier ?? [
			.25,
			.1,
			.25,
			1
		], a = Zn(l, t, r, !1), o = Zn(u, t, r, !0), s = Qn(a, o, t, r), c = Qn(a, o, n, i), d = (p - f) / (u - l);
		g = Math.max(...c.map((e, t) => Math.abs(e - (f + (s[t] - l) * d)))) + 1e-13 * (1 + Math.abs(d)), m = Math.min(...c), h = Math.max(...c);
	} else {
		let t = Jn(e.easing, l, u);
		if (t === void 0) return !1;
		g = t * (u - l) ** 2 / 8, m = Math.min(f, p) - g, h = Math.max(f, p) + g;
	}
	let _ = e.value + d * m, v = e.value + d * h, y = Math.min(_, v), b = Math.max(_, v), x = (1 + Math.abs(e.value) + Math.abs(t.value)) * 1e-10;
	return y - x >= Math.max(0, a.min ?? -Infinity) && b + x <= Math.min(o, a.max ?? Infinity) && g * Math.abs(d) + x <= Wn(y, s);
}
//#endregion
//#region src/music/instrumentAutomationSchedule.ts
var $n = 4194304, er = 16384, tr = /* @__PURE__ */ new Map(), nr = /* @__PURE__ */ new Map(), rr = /* @__PURE__ */ new WeakMap(), ir = 0, ar = 0, or = 0;
function sr(e) {
	let t = rr.get(e);
	return t === void 0 && rr.set(e, t = ++or), t;
}
function cr(e) {
	return e.offsets.byteLength + e.levels.byteLength + (e.outside?.byteLength ?? 0) + 128;
}
function lr(e, t, n, r, i, a) {
	let o = e && tr.get(e);
	if (o) return tr.delete(e), tr.set(e, o), o;
	let s;
	if (a?.()) s = {
		offsets: Uint16Array.of(0, n - t),
		levels: Float64Array.of(r(t), r(n))
	};
	else {
		let e = Float64Array.from({ length: n - t + 1 }, (e, n) => r(t + n)), a = Kn(e, i);
		s = {
			offsets: Uint16Array.from(a),
			levels: Float64Array.from(a, (t) => e[t]),
			...e.some((e) => e < 0 || e > i.max) ? { outside: e } : {}
		};
	}
	if (!e) return s;
	let c = cr(s);
	for (; ir + c > $n && tr.size;) {
		let [e, t] = tr.entries().next().value;
		ir -= cr(t), tr.delete(e);
	}
	return tr.set(e, s), ir += c, s;
}
var ur = 1024, dr = 4096;
function fr(e) {
	return /* @__PURE__ */ Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`);
}
function pr(e, t, n) {
	return n ? Math.min(dr, ur + 256 * Math.max(0, Math.ceil(e / t) - 1)) : ur;
}
function mr(e) {
	return e.easing !== "linear" && e.easing !== "step";
}
function hr(e) {
	return !!(e && Object.values(e).some((e) => e.some((t, n) => n + 1 < e.length && mr(t))));
}
function gr(e, t, n) {
	return !!(e && Object.values(e).some((e) => e.some((r, i) => mr(r) && r.frame < n - 1 && e[i + 1]?.frame > t)));
}
function _r(e, t) {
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
function vr(e, t, n) {
	if (!t) return;
	let r = Un(e), i = Object.entries(t).filter(([e]) => {
		let t = r[e];
		if (!t) return !1;
		if (t.supported) return !0;
		let i = `Instrument parameter "${e}" cannot be animated. ${t.reason}`;
		if (!n) throw Error(i);
		return n(i), !1;
	});
	return i.length === Object.keys(t).length ? t : i.length ? Object.fromEntries(i) : void 0;
}
function yr(e, t, n, r) {
	for (let i of [n.min, n.max]) {
		if (i === void 0 || i <= Math.min(e.value, t.value) || i >= Math.max(e.value, t.value)) continue;
		let n = Math.max(Math.abs(e.value), Math.abs(t.value)), a = (i / n - e.value / n) / (t.value / n - e.value / n), o = e.frame + a * (t.frame - e.frame);
		r(Math.floor(o)), r(Math.ceil(o));
	}
}
function br(e, t, r, i, a, o, s, c) {
	let l = Hn(e).filter((e) => t[e]);
	if (!l.length) return;
	if (l.some((e) => t[e].some((e, t, n) => mr(e) && e.frame < a - 1 && n[t + 1]?.frame > i))) {
		let n = c.cacheKey === void 0 ? void 0 : `${sr(t)}:${sr(e)}:${c.cacheKey}`;
		if (c.unitScale === void 0 || l.length !== 1) return xr(l, t, r, i, a, o, s, c, n);
		let u = l[0], d = `${sr(t[u])}:${sr(r.get(u))}:${c.sampleRate}:${c.max}:${c.frequency}:${c.unitScale}:${i}:${a}`, f = nr.get(d);
		if (f) {
			if (f.length > s) throw fr(s);
			return nr.delete(d), nr.set(d, f), f;
		}
		let p = xr(l, t, r, i, a, o, s, c, n);
		for (; ar + p.length > er && nr.size;) {
			let [e, t] = nr.entries().next().value;
			ar -= t.length, nr.delete(e);
		}
		return p.length <= er && (nr.set(d, p), ar += p.length), p;
	}
	let u = /* @__PURE__ */ new Map();
	function d(e, t = "ramp") {
		if (!(e < i || e >= a) && ((t === "set" || !u.has(e)) && u.set(e, t), u.size > s)) throw Error("Instrument automation exceeds the event limit for one voice.");
	}
	d(i, "set"), d(a - 1);
	for (let e of l) {
		let o = t[e];
		for (let t = Math.max(0, n(o, i) - 1); t < o.length; t++) {
			let n = o[t], i = o[t + 1];
			if (n.frame >= a || (d(n.frame), !i)) break;
			n.easing === "step" ? (d(i.frame - 1), d(i.frame, "set")) : yr(n, i, r.get(e), d);
		}
	}
	return [...u].sort(([e], [t]) => e - t).map(([e, t]) => ({
		sample: e,
		kind: t,
		level: c.validate(o(e))
	}));
}
function xr(e, t, r, i, a, o, s, c, l) {
	let u = /* @__PURE__ */ new Map();
	function d(e, t = "ramp") {
		(!u.has(e) || t === "set") && u.set(e, t);
	}
	for (let o of e) {
		let e = t[o], s = Math.max(0, n(e, i) - 1);
		for (let t = s; t < e.length; t++) {
			let n = e[t], i = e[t + 1];
			if (d(n.frame, e[t - 1]?.easing === "step" ? "set" : "ramp"), n.frame >= a || !i) break;
			n.easing === "step" ? d(i.frame - 1) : n.easing === "linear" && yr(n, i, r.get(o), d);
		}
	}
	let f = [...u.keys()].sort((e, t) => e - t), p = /* @__PURE__ */ new Map(), m = c.unitScale === void 0 || e.length !== 1 ? void 0 : {
		track: t[e[0]],
		declaration: r.get(e[0]),
		scale: c.unitScale
	}, h = Math.max(1, Math.min(1024, Math.round(c.sampleRate * 512 / 48e3))), g = 0;
	function _(e, t, n = "ramp") {
		if (!(e < i || e >= a) && ((!p.get(e) || n === "set") && p.set(e, {
			sample: e,
			level: c.validate(t),
			kind: e === i ? "set" : n
		}), p.size > s)) throw fr(s);
	}
	i < f[0] && _(i, o(i)), a - 1 > f[f.length - 1] && _(a - 1, o(a - 1));
	for (let r = 0; r < f.length; r++) {
		let s = f[r], d = f[r + 1];
		if (s >= a) break;
		if (_(s, o(s), u.get(s)), d === void 0 || d <= i) continue;
		let p = Math.max(i, s), y = Math.min(a - 1, d);
		if (u.get(d) === "set") {
			_(p, o(p));
			continue;
		}
		if (!e.some((e) => {
			let r = t[e], i = n(r, s);
			return i > 0 && i < r.length && mr(r[i - 1]);
		})) {
			_(p, o(p)), _(y, o(y));
			continue;
		}
		let b = s + Math.floor((p - s) / h) * h, x = m ? n(m.track, s) : 0;
		for (let e = b; e < d && e <= y; e += h) {
			let t = Math.min(d, e + h);
			if ((g += t - e + 1) > c.sampleRate * 64) throw Error("Instrument automation exceeds the per-voice sample planning budget.");
			let n;
			if (m && x > 0 && x < m.track.length) {
				let r = m.track[x - 1], i = m.track[x];
				n = lr(`unit:${sr(m.track)}:${sr(m.declaration)}:${c.sampleRate}:${c.max}:${c.frequency}:${e}:${t}`, e, t, (e) => At(m.declaration, v(m.track, e)), c, () => $(r, i, e, t, m.declaration, c.max, c.frequency)), n.outside && (n = void 0);
			}
			let { offsets: r, levels: s, outside: u } = n ?? lr(l === void 0 ? void 0 : `${l}:${e}:${t}`, e, t, o, c), f = n ? m.scale : 1;
			if (u) for (let n = Math.max(i, e); n <= Math.min(a - 1, t); n++) c.validate(u[n - e]);
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = Math.max(p - e, n), o = Math.min(y - e, i);
				a > o || (_(e + a, qn(s[t - 1] * f, s[t] * f, a - n, i - n)), _(e + o, qn(s[t - 1] * f, s[t] * f, o - n, i - n)));
			}
		}
	}
	return _(i, p.get(i)?.level ?? o(i), "set"), _(a - 1, p.get(a - 1)?.level ?? o(a - 1)), [...p.values()].sort((e, t) => e.sample - t.sample);
}
function Sr(e, t, n, r) {
	return t ? At(e, v(t, n)) : r;
}
//#endregion
//#region src/music/voicePlan.ts
var Cr = /* @__PURE__ */ new WeakMap();
function wr(e) {
	let t = Cr.get(e);
	if (t !== void 0) return t;
	let n = 0;
	return e.kind === "note" ? n = 1 : e.kind === "vel" ? n = 2 : e.kind === "midiToHz" ? n = wr(e.input) : e.kind === "select" ? n = wr(e.condition) | wr(e.whenTrue) | wr(e.whenFalse) : "left" in e && (n = wr(e.left) | wr(e.right)), Cr.set(e, n), n;
}
function Tr(e, t, n, r) {
	if (!Number.isFinite(e) || e < t || e > n) throw Error(`Instrument ${r} must be between ${t} and ${n}.`);
	return e;
}
function Er(e) {
	if (!Number.isSafeInteger(e) || e <= 0 || e > (2 ** 53 - 1) / 60) throw Error("Invalid Instrument sample rate.");
}
function Dr(e, t) {
	return z(e), Er(t), {
		attackSamples: Math.round(e.attack * t),
		decaySamples: Math.round(e.decay * t),
		sustain: e.sustain,
		releaseSamples: Math.round(e.release * t)
	};
}
function Or(e, t) {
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
function kr(e, t, n, r) {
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
function Ar(e, { note: t, velocity: n, sampleRate: r, parameterValues: i, automation: a }) {
	if (!Number.isInteger(t) || !Number.isInteger(n)) throw Error("Instrument note and velocity must be MIDI integers.");
	Tr(t, 0, 127, "note"), Tr(n, 0, 127, "velocity"), Er(r);
	let o = r / 2, s = n / 127, c = new Map(e.params.map((e) => [e.name, At(e, i?.[e.name])])), l = new Map(a ? e.params.map((e) => [e.name, e]) : []), u = a && gr(a.tracks, a.start, a.end), d = a ? pr(a.end - a.start, r, !!u) : 0, f = 0;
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
				r = n === void 0 || !a ? t : Sr(l.get(e.name), a.tracks[e.name], n, t);
				break;
			}
			case "midiToHz":
				r = 440 * 2 ** ((p(e.input, n) - 69) / 12);
				break;
			case "compare":
				r = Number(me(e.operator, p(e.left, n), p(e.right, n)));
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
		let m = e.kind === "value" ? e.value : e.scale, h = m.kind === "param" ? 1 : o === "gain" && m.kind === "mul" && (m.left.kind === "param" && m.right.kind === "vel" || m.right.kind === "param" && m.left.kind === "vel") ? s : void 0, g = u ? wr(m) : 0, _ = u && a ? JSON.stringify([
			r,
			i,
			g & 1 ? t : 0,
			g & 2 ? n : 0,
			Hn(m).filter((e) => !a.tracks[e]).map((e) => c.get(e))
		]) : void 0, v = a && br(m, a.tracks, l, a.start, a.end, (e) => p(m, e), d - f, {
			sampleRate: r,
			max: i,
			cacheKey: _,
			unitScale: h,
			frequency: o === "filter cutoff",
			validate: (e) => Tr(e, 0, i, o)
		});
		return f += v?.length ?? 0, {
			value: v?.[0].level ?? Tr(p(m), 0, i, o),
			...e.kind === "envelope" ? { envelope: Dr(e.adsr, r) } : {},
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
						frequency: Tr(p(i), 0, o, "oscillator frequency")
					};
					let a = Math.min(o, P.portableNyquist), s = Tr(p(i.from), 0, a, "pitch sweep frequency"), c = Tr(p(i.to), 0, a, "pitch sweep frequency");
					if (i.curve === "exponential" && (s < F || c < F)) throw Error("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.");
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
					q: Tr(p(e.q), 0, P.filterQ, "filter Q")
				};
				case "gain": return {
					...e,
					level: m(e.level, P.gain, "gain")
				};
				case "softClip": return {
					...e,
					drive: Tr(p(e.drive), 0, P.softClipDrive, "softClip drive")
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
function jr(e, t, n) {
	let { attackSamples: r, decaySamples: i, sustain: a, releaseSamples: o } = e;
	if (![
		r,
		i,
		o,
		t,
		n,
		n + o
	].every((e) => Number.isSafeInteger(e) && e >= 0) || t >= n) throw Error("Invalid Instrument envelope sample range.");
	Tr(a, 0, 1, "sustain");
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
var Mr = /* @__PURE__ */ new WeakMap(), Nr = (e) => 2 ** Math.min(19, Math.ceil(Math.log2(e * 3)));
function Pr(e, t) {
	let n = Mr.get(e);
	n || (n = {}, Mr.set(e, n));
	let r = n[t];
	if (!r) {
		r = e.createBuffer(1, Nr(e.sampleRate), e.sampleRate);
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
function Fr(e, t) {
	let n = Mr.get(e);
	if (!(n?.white && n.pink)) for (let r of t.nodes) r.kind === "noise" && !n?.[r.color] && Pr(e, r.color);
}
function Ir(e, t, n) {
	let r = Pr(e, t), i = e.createBufferSource();
	return i.buffer = r, i.loop = !0, {
		node: i,
		offset: (Math.imul(n, 2654435761) & r.length - 1) / e.sampleRate
	};
}
//#endregion
//#region src/music/orderedAudioMix.ts
function Lr(e, t) {
	let n = [], r = 0;
	return {
		setDestination(e) {
			if (t === e) return;
			let r = n[n.length - 1]?.node;
			r && (r.disconnect(t), r.connect(e)), t = e;
		},
		add(i = r++) {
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
		}
	};
}
//#endregion
//#region src/music/buildVoiceGraph.ts
function Rr(e) {
	switch (e) {
		case "raw-non-finite": return "Raw processing produced a non-finite sample.";
		case "raw-processor-error": return "Raw audio processor failed.";
		case "soft-clip-non-finite": return "Instrument softClip received a non-finite sample.";
		case "soft-clip-processor-error": return "Instrument softClip audio processor failed.";
	}
}
function zr(e, t) {
	let { identity: n, startSample: r, offSample: i, hardEndSample: a, note: o, velocity: s } = t;
	if (![
		r,
		i,
		a
	].every((e) => Number.isSafeInteger(e) && e >= 0) || r >= i || i > a) throw Error("Invalid Instrument note interval.");
	let c = Or(e, t.sampleRate), l = kr(r, i, a, c), u = vr(e, t.automationTracks, t.onUnsupportedAutomation), d = Ar(e, {
		...t,
		automation: u && {
			tracks: u,
			start: r,
			end: l.endSample
		}
	}), f = e.nodes.some(ne) ? re(e.nodes) : void 0, p = te(e), m = p ? f.work : null;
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
function Br(e, t, n, r, i, a) {
	let { plan: o, note: s, velocity: c, startSample: l, offSample: u, endSample: d, boundaryFade: f } = t;
	if (o.sampleRate !== e.sampleRate || n.context !== e) throw Error("Instrument voice context mismatch.");
	let p = (e) => vn(e, o.sampleRate), m = e.createGain();
	m.gain.value = 0;
	let h = [m], g = [], _ = [], v = [], y = [], b = (t.automationSampleOffset ?? 0) - (i?.originSample ?? 0), x = !1, S = d, w = t.releaseFadeSamples !== void 0 && u < d ? u : f ? Math.max(l, d - be(o.sampleRate)) : d, T = 1, E = i !== void 0 || t.worklets !== void 0, D = E ? Te(t) : 0;
	function O(e, t) {
		return e.packedAutomation?.samples[t] ?? e.automation[t].sample;
	}
	function k(e, t, n) {
		let r = p(O(t, n) + b), i = t.packedAutomation?.ramp[n] ?? t.automation[n].kind === "ramp", a = t.packedAutomation?.levels[n] ?? t.automation[n].level;
		i ? e.linearRampToValueAtTime(a, r) : e.setValueAtTime(a, r);
	}
	function A(e) {
		if (x) return;
		let t = Math.min(e, S) - b;
		for (let e of y) for (; e.next < e.count && (e.next === 0 || O(e.control, e.next - 1) <= t);) k(e.parameter, e.control, e.next++);
	}
	function j(e, t) {
		let n = t.packedAutomation?.samples.length ?? t.automation?.length ?? 0;
		if (n) {
			if (e.value = t.value, o.nonlinearAutomation && a !== void 0 && !i) y.push({
				parameter: e,
				control: t,
				count: n,
				next: 0
			});
			else for (let r = 0; r < n; r++) k(e, t, r);
			return;
		}
		if (!t.envelope) {
			e.value = t.value;
			return;
		}
		e.value = 0;
		for (let n of jr(t.envelope, l, u)) {
			let r = n.level * t.value;
			n.kind === "ramp" ? e.linearRampToValueAtTime(r, p(n.sample)) : e.setValueAtTime(r, p(n.sample));
		}
	}
	function N() {
		if (!x) {
			x = !0;
			for (let e of _) e.stop();
			for (let { node: t, finish: n } of v) n?.setValueAtTime(1, e.currentTime), t.onprocessorerror = null, t.port.onmessage = null, t.port.onmessageerror = null, t.port.close();
			for (let e of h) e.disconnect();
		}
	}
	function P(e) {
		x || (N(), r(e));
	}
	function ee(e) {
		let t = i ? Math.min(i.endSample, e) : e, n = p(t);
		for (let e of _) e.stop(n);
		for (let { finish: e, localEnd: n } of v) e.setValueAtTime(1, p(Math.min(t, n)));
	}
	function F(e, t) {
		if (x || t >= S) return;
		if (!Number.isSafeInteger(e) || !Number.isSafeInteger(t) || e < 0 || t < e) throw Error("Invalid Instrument voice cut.");
		let n = Math.max(l, e), r = n >= w && w < S, i = r && n > w, a = r ? T * (S - n) / (S - w) : 1;
		m.gain.cancelScheduledValues(p(e)), i && m.gain.linearRampToValueAtTime(a, p(n)), e === t || t <= l ? m.gain.setValueAtTime(0, p(e)) : (i || m.gain.setValueAtTime(a, p(n)), m.gain.linearRampToValueAtTime(0, p(t))), ee(t), S = t, w = n, T = a;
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
					let t = Ir(e, n.color, n.seed);
					return h.push(t.node), g.push(t), t.node;
				}
				case "lp":
				case "hp":
				case "bp": {
					let t = e.createBiquadFilter();
					return h.push(t), t.type = n.kind === "lp" ? "lowpass" : n.kind === "hp" ? "highpass" : "bandpass", t.Q.value = n.q, j(t.frequency, n.cutoff), t;
				}
				case "gain":
				case "mix": {
					let r = e.createGain();
					if (h.push(r), n.kind === "gain") {
						let i = n.level;
						if ((i.automation || i.packedAutomation) && i.envelope) {
							let a = e.createGain();
							h.push(a), r.connect(a), j(a.gain, {
								value: 1,
								envelope: i.envelope
							}), t.set(n.id, a);
						}
						j(r.gain, i);
					}
					return r;
				}
				case "raw":
				case "softClip": {
					let t = n.kind === "raw", r = t ? new AudioWorkletNode(e, C, {
						numberOfInputs: 0,
						outputChannelCount: [1],
						processorOptions: {
							program: n.program,
							note: s,
							velocity: c,
							terminalReport: E
						}
					}) : new AudioWorkletNode(e, M, {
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
						if (!(x || m)) {
							if (e?.code === (t ? "raw-non-finite" : "soft-clip-non-finite")) P(t ? "raw-non-finite" : "soft-clip-non-finite");
							else if (e?.code === (t ? "raw-finished" : "soft-clip-finished")) {
								if (!E) return;
								m = !0, --D === 0 && i?.acknowledgeRawEnd();
							}
						}
					};
					let g = () => {
						m || P(t ? "raw-processor-error" : "soft-clip-processor-error");
					};
					if (r.port.onmessageerror = g, r.onprocessorerror = g, a.setValueAtTime(1, p(l)), f < d) {
						let t = e.createGain();
						return h.push(t), t.gain.setValueAtTime(1, p(Math.max(l, f - be(o.sampleRate)))), t.gain.linearRampToValueAtTime(0, p(f)), r.connect(t), t;
					}
					return r;
				}
			}
		}), u = /* @__PURE__ */ new Map();
		for (let [n, a] of o.connections) {
			let s = r[a];
			if (i && o.nodes[a].kind === "mix") {
				let t = u.get(a);
				t || u.set(a, t = Lr(e, s)), s = t.add().node, h.push(s);
			}
			(t?.get(n) ?? r[n]).connect(s);
		}
		(t?.get(o.output) ?? r[o.output]).connect(m), m.connect(n), a !== void 0 && A(a), m.gain.setValueAtTime(1, p(l)), w < d ? (m.gain.setValueAtTime(1, p(w)), m.gain.linearRampToValueAtTime(0, p(d))) : m.gain.setValueAtTime(0, p(d));
		for (let { node: e, offset: t } of g) t === void 0 ? e.start(p(l)) : e.start(p(l), t), _.push(e);
		return ee(d), {
			cut: F,
			extendAutomation: A,
			hasPendingWorkletTerminals: () => D > 0,
			dispose: N
		};
	} catch (e) {
		throw N(), e;
	}
}
//#endregion
//#region node_modules/@noble/hashes/_u64.js
var Vr = (e) => e / 2 ** 32 | 0, Hr = (e) => e >>> 0;
function Ur(e, t, n, r) {
	let i = Vr(n), a = Hr(n);
	e.setUint32(t, r ? a : i, r), e.setUint32(t + 4, r ? i : a, r);
}
//#endregion
//#region node_modules/@noble/hashes/utils.js
function Wr(e) {
	return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
var Gr = (e) => e ? `"${e}" ` : "";
function Kr(e, t = "") {
	if (typeof e != "number") throw TypeError(Gr(t) + "expected number, got " + typeof e);
	if (!Number.isSafeInteger(e) || e < 0) throw RangeError(Gr(t) + "expected integer >= 0, got " + e);
	return e;
}
function qr(e, t, n = "") {
	if (Wr(e) && (t === void 0 || e.length === t)) return e;
	t !== void 0 && Kr(t, "length");
	let r = Wr(e), i = t === void 0 ? "" : ` of length ${t}`, a = r ? `length=${e.length}` : `type=${typeof e}`, o = Gr(n) + "expected Uint8Array" + i + ", got " + a;
	throw r ? RangeError(o) : TypeError(o);
}
var Jr = (e, t) => {
	if (typeof e != "object" || !e || Array.isArray(e)) throw TypeError((t === "object" ? "" : `"${t}" `) + "expected object, got type=" + typeof e);
}, Yr = (e, t) => {
	Jr(e, t);
	let n = Object.getPrototypeOf(e);
	if (n !== Object.prototype && n !== null) throw TypeError(`"${t}" expected plain object`);
	if (Object.hasOwn(e, "__proto__")) throw TypeError(`"${t}.__proto__" is not allowed`);
};
function Xr(e, t = !0) {
	if (e.destroyed) throw Error("hash was destroyed");
	if (t && e.finished) throw Error("digest() was already called");
}
function Zr(e, t) {
	qr(e, void 0, "output");
	let n = t.outputLen;
	if (!(e.length >= n)) throw RangeError("\"output\" expected length >= " + n);
}
function Qr(...e) {
	for (let t = 0; t < e.length; t++) e[t].fill(0);
}
function $r(e) {
	return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function ei(e, t) {
	return e << 32 - t | e >>> t;
}
function ti(e, t, n = "opts") {
	return Yr(e, "defaults"), t !== void 0 && Yr(t, n), Object.assign(Object.create(null), e, t);
}
function ni(e, t = {}) {
	if (typeof e != "function") throw TypeError("\"hashCons\" expected function, got type=" + typeof e);
	t = ti({}, t, "info");
	let n = (t, n) => e(n).update(t).digest(), r = e(void 0);
	return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (t) => e(t), Object.assign(n, t), Object.freeze(n);
}
var ri = (e) => ({ oid: Uint8Array.from([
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
function ii(e, t, n) {
	return e & t ^ ~e & n;
}
function ai(e, t, n) {
	return e & t ^ e & n ^ t & n;
}
var oi = class {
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
		this.blockLen = e, this.outputLen = t, this.padOffset = n, this.isLE = r, this.buffer = new Uint8Array(e), this.view = $r(this.buffer);
	}
	update(e) {
		Xr(this), qr(e);
		let { view: t, buffer: n, blockLen: r } = this, i = e.length, a = !1;
		for (let o = 0; o < i;) {
			let s = Math.min(r - this.pos, i - o);
			if (s === r) {
				let t = $r(e);
				for (; r <= i - o; o += r) this.process(t, o);
				a = !0;
				continue;
			}
			n.set(o === 0 && s === i ? e : e.subarray(o, o + s), this.pos), this.pos += s, o += s, this.pos === r && (this.process(t, 0), this.pos = 0, a = !0);
		}
		return this.length += e.length, a && this.roundClean(), this;
	}
	digestInto(e) {
		Xr(this), Zr(e, this), this.finished = !0;
		let { buffer: t, view: n, blockLen: r, isLE: i } = this, { pos: a } = this;
		t[a++] = 128, t.fill(0, a), this.padOffset > r - a && (this.process(n, 0), t.fill(0)), Ur(n, r - 8, this.length * 8, i), this.process(n, 0), this.roundClean();
		let o = e === t ? n : $r(e), s = this.outputLen, c = s / 4, l = this.get();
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
}, si = /* @__PURE__ */ Uint32Array.from([
	1779033703,
	3144134277,
	1013904242,
	2773480762,
	1359893119,
	2600822924,
	528734635,
	1541459225
]), ci = /* @__PURE__ */ Uint32Array.from([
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
]), li = /* @__PURE__ */ new Uint32Array(64), ui = class extends oi {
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
		for (let n = 0; n < 16; n++, t += 4) li[n] = e.getUint32(t, !1);
		for (let e = 16; e < 64; e++) {
			let t = li[e - 15], n = li[e - 2], r = ei(t, 7) ^ ei(t, 18) ^ t >>> 3, i = ei(n, 17) ^ ei(n, 19) ^ n >>> 10;
			li[e] = i + li[e - 7] + r + li[e - 16] | 0;
		}
		let { A: n, B: r, C: i, D: a, E: o, F: s, G: c, H: l } = this;
		for (let e = 0; e < 64; e++) {
			let t = ei(o, 6) ^ ei(o, 11) ^ ei(o, 25), u = l + t + ii(o, s, c) + ci[e] + li[e] | 0, d = (ei(n, 2) ^ ei(n, 13) ^ ei(n, 22)) + ai(n, r, i) | 0;
			l = c, c = s, s = o, o = a + u | 0, a = i, i = r, r = n, n = u + d | 0;
		}
		n = n + this.A | 0, r = r + this.B | 0, i = i + this.C | 0, a = a + this.D | 0, o = o + this.E | 0, s = s + this.F | 0, c = c + this.G | 0, l = l + this.H | 0, this.set(n, r, i, a, o, s, c, l);
	}
	roundClean() {
		Qr(li);
	}
	destroy() {
		this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Qr(this.buffer);
	}
}, di = class extends ui {
	constructor() {
		super(32, si);
	}
}, fi = /* @__PURE__ */ ni(() => new di(), /* @__PURE__ */ ri(1)), pi = {
	tokens: 12e3,
	nesting: 64,
	tokenLength: 256
}, mi = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:([eE])([+-]?)(\d+))?$/, hi = /^([+-]?)(0[xX][\da-fA-F]+|0[bB][01]+|0[oO][0-7]+)$/, gi = /^([+-]?)0([0-7]+)$/;
function _i(e) {
	let t = gi.exec(e), n = hi.exec(e), r = t ? (t[1] === "-" ? -1 : 1) * Number(`0o${t[2]}`) : n ? (n[1] === "-" ? -1 : 1) * Number(n[2]) : mi.test(e) ? Number(e) : NaN;
	return Number.isFinite(r) ? r === 0 ? 0 : r : void 0;
}
function vi(e, t) {
	if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0 || e > t.length) return !1;
	let n = t.charCodeAt(e - 1), r = t.charCodeAt(e);
	return !(n >= 55296 && n <= 56319 && r >= 56320 && r <= 57343);
}
function yi(e) {
	return !!e && typeof e == "object" && !Array.isArray(e);
}
function bi(e, t) {
	return yi(e) && Object.keys(e).length === 2 && vi(e.start, t) && vi(e.end, t) && e.start < e.end;
}
//#endregion
//#region src/music/patchSourceMap.ts
var xi = {
	frequency: P.portableNyquist,
	seed: 4294967295,
	cutoff: P.portableNyquist,
	q: P.filterQ,
	level: P.gain,
	drive: P.softClipDrive
}, Si = {
	osc: [["frequency", 1]],
	noise: [["seed", 1]],
	gain: [["level", 0]],
	softClip: [["drive", 0]],
	lp: [["cutoff", 0], ["q", 1]],
	hp: [["cutoff", 0], ["q", 1]],
	bp: [["cutoff", 0], ["q", 1]],
	mix: [],
	raw: []
}, Ci = [
	"shared",
	"compound",
	"generated",
	"raw",
	"identifier",
	"parameter",
	"expression",
	"default"
], wi = [
	"shared",
	"compound",
	"generated",
	"raw"
];
function Ti(e) {
	return !!e && typeof e == "object" && !Array.isArray(e);
}
function Ei(e) {
	return Ci.includes(e);
}
function Di(e, t, n) {
	return e.kind === "raw" ? t === "raw" && n !== null : t === "generated" ? e.kind === "gain" ? n === null : e.kind === "mix" && n !== null : n === null ? !1 : t === "compound" ? e.kind === "gain" : t === void 0 || t === "shared";
}
function Oi(e, t) {
	return e === "seed" ? de(t) : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= xi[e];
}
function ki(e, t) {
	if (e.kind === "noise") return t === "seed" ? e.seed : void 0;
	let n = e.kind === "osc" ? e.frequency : e.kind === "softClip" ? e.drive : e.kind === "gain" ? e.level.kind === "value" ? e.level.value : void 0 : e.kind === "lp" || e.kind === "hp" || e.kind === "bp" ? t === "q" ? e.q : e.cutoff.kind === "value" ? e.cutoff.value : void 0 : void 0;
	return n?.kind === "number" ? n.value : void 0;
}
function Ai(e, t, n) {
	let r = () => {
		throw Error("Invalid Instrument patch source map.");
	};
	if (!Array.isArray(e) || e.length !== n.nodes.length) return r();
	let i = [];
	for (let [a, o] of e.entries()) {
		let e = n.nodes[a], s = Si[e.kind];
		if (!Ti(o) || Object.keys(o).length !== (o.readOnly === void 0 ? 3 : 4) || o.nodeId !== a || o.range !== null && !bi(o.range, t) || !Di(e, o.readOnly, o.range) || !Ti(o.arguments) || Object.keys(o.arguments).length !== s.length) return r();
		let c = 0;
		for (let [n] of s) {
			let a = o.arguments[n];
			if (!Ti(a)) return r();
			if (Ei(a.readOnly)) {
				if (Object.keys(a).length !== 1 || (o.readOnly === void 0 ? wi.some((e) => e === a.readOnly) || a.readOnly === "default" && n !== "seed" && n !== "q" : a.readOnly !== o.readOnly)) return r();
				continue;
			}
			if (o.readOnly !== void 0 || !bi(o.range, t) || Object.keys(a).length !== 2 || !bi(a.range, t) || a.range.start < Math.max(o.range.start, c) || a.range.end > o.range.end || !Oi(n, a.value) || ki(e, n) !== a.value || _i(t.slice(a.range.start, a.range.end)) !== a.value) return r();
			c = a.range.end, i.push(a.range);
		}
	}
	i.sort((e, t) => e.start - t.start), i.some((e, t) => t > 0 && i[t - 1].end > e.start) && r();
}
//#endregion
//#region src/music/instrumentCompilerProtocol.ts
var ji = N.bytes + 4096, Mi = N.nodes * 512, Ni = new TextEncoder(), Pi = new TextDecoder("utf-8", { fatal: !0 }), Fi = (e) => typeof e == "number" && Number.isSafeInteger(e) && e >= 0, Ii = (e) => typeof e == "string" && e.length > 0 && e.length <= 256, Li = Fi, Ri = Ii, zi = (e) => e.length <= 1048576 && Ni.encode(e).byteLength <= 1048576;
function Bi(e, t) {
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
var Vi = [100, 250];
function Hi(e, t) {
	return e === "worker-timeout" || e === "worker-unavailable" ? Vi[t - 1] : void 0;
}
async function Ui(e) {
	let t = Ni.encode(e), n = globalThis.crypto?.subtle ? new Uint8Array(await crypto.subtle.digest("SHA-256", t)) : fi(t);
	return Array.from(n, (e) => e.toString(16).padStart(2, "0")).join("");
}
function Wi(e, t) {
	return !e || typeof e != "object" || Array.isArray(e) ? !1 : Object.keys(e).length === t.length && t.every((t) => Object.prototype.hasOwnProperty.call(e, t));
}
var Gi = [
	"requestId",
	"projectGeneration",
	"instrumentId",
	"sourceDigest",
	"compilerVersion"
];
function Ki(e) {
	if (!Wi(e, Gi) || !Fi(e.requestId) || !Fi(e.projectGeneration) || !Ii(e.instrumentId) || typeof e.sourceDigest != "string" || !/^[0-9a-f]{64}$/.test(e.sourceDigest) || e.compilerVersion !== 6) throw Error("Invalid Instrument compiler identity.");
	return e;
}
function qi(e, t) {
	return Yi(e, t).result;
}
function Ji(e, t, n) {
	return Yi(e, t, n);
}
function Yi(e, t, n) {
	if (!(e instanceof ArrayBuffer) || e.byteLength > ji + (n === void 0 ? 0 : Mi)) throw Error("Invalid Instrument compiler response size or type.");
	let r = JSON.parse(Pi.decode(e));
	if (!Wi(r, ["identity", "result"]) && (n === void 0 || !Wi(r, [
		"identity",
		"result",
		"sourceMap"
	]))) throw Error("Invalid Instrument compiler response.");
	let i = Ki(r.identity);
	if (Gi.some((e) => i[e] !== t[e])) throw Error("Stale Instrument compiler response.");
	let a = r.result;
	if ((Wi(a, ["ok", "ir"]) || Wi(a, [
		"ok",
		"ir",
		"warning"
	])) && a.ok === !0) {
		ve(a.ir);
		let e = {
			ok: !0,
			ir: a.ir,
			..."warning" in a ? { warning: Zi(a.warning, !0) } : {}
		};
		return n === void 0 ? { result: e } : (Ai(r.sourceMap, n, a.ir), {
			result: e,
			sourceMap: Xi(i, n, r.sourceMap)
		});
	}
	if (!Wi(a, ["ok", "diagnostic"]) || a.ok !== !1 || "sourceMap" in r) throw Error("Invalid Instrument compiler status.");
	return { result: {
		ok: !1,
		diagnostic: Zi(a.diagnostic, !1)
	} };
}
function Xi(e, t, n) {
	for (let e of n) {
		Object.freeze(e.range);
		for (let t of Object.values(e.arguments)) t && "range" in t && Object.freeze(t.range), Object.freeze(t);
		Object.freeze(e.arguments), Object.freeze(e);
	}
	return Object.freeze({
		identity: Object.freeze(e),
		source: t,
		nodes: Object.freeze(n)
	});
}
function Zi(e, t) {
	if (!Wi(e, [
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
	].every((e) => Fi(e) && e >= 1)) throw Error("Invalid Instrument compiler diagnostic.");
	return e;
}
//#endregion
//#region src/music/instrumentParameterValidation.ts
var Qi = /* @__PURE__ */ new WeakMap();
function $i(e, t) {
	return Number.isFinite(e) && Number.isFinite(t) ? {
		min: e,
		max: t
	} : void 0;
}
function ea(e, t, n) {
	if (e === ">" || e === ">=") return ea(e === ">" ? "<" : "<=", n, t);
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
function ta(e, t) {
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
			let n = ta(e.input, t);
			return n ? $i(440 * 2 ** ((n.min - 69) / 12), 440 * 2 ** ((n.max - 69) / 12)) : void 0;
		}
		case "compare": {
			let n = ta(e.left, t), r = ta(e.right, t);
			return n && r ? ea(e.operator, n, r) : void 0;
		}
		case "select": {
			let n = ta(e.condition, t);
			if (n?.min === 0 && n.max === 0) return ta(e.whenFalse, t);
			if (n && (n.min > 0 || n.max < 0)) return ta(e.whenTrue, t);
			let r = ta(e.whenTrue, t), i = ta(e.whenFalse, t);
			return n && r && i ? {
				min: Math.min(r.min, i.min),
				max: Math.max(r.max, i.max)
			} : void 0;
		}
		default: {
			let n = ta(e.left, t), r = ta(e.right, t);
			if (!n || !r) return;
			if (e.kind === "add") return $i(n.min + r.min, n.max + r.max);
			if (e.kind === "sub") return $i(n.min - r.max, n.max - r.min);
			if (e.kind === "div" && r.min <= 0 && r.max >= 0) return;
			let i = e.kind === "mul" ? (e, t) => e * t : (e, t) => e / t, a = [
				i(n.min, r.min),
				i(n.min, r.max),
				i(n.max, r.min),
				i(n.max, r.max)
			];
			return $i(Math.min(...a), Math.max(...a));
		}
	}
}
function na(e) {
	let t = Qi.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let { name: t, min: n, max: i } of e.params) n !== void 0 && i !== void 0 && r.set(t, {
		min: n,
		max: i
	});
	let i = (e, t, r, i = 0) => {
		for (let a of Hn(e)) {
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
			i(a(t.level), "gain", P.gain);
			break;
		case "softClip":
			i(t.drive, "softClip drive", P.softClipDrive);
			break;
		case "lp":
		case "hp":
		case "bp":
			i(a(t.cutoff), "filter cutoff", 24e3), i(t.q, "filter Q", P.filterQ);
			break;
		case "osc": {
			let e = t.frequency;
			if (e.kind !== "sweep") i(e, "oscillator frequency", 24e3);
			else {
				let t = e.curve === "exponential" ? F : 0;
				i(e.from, "pitch sweep frequency", P.portableNyquist, t), i(e.to, "pitch sweep frequency", P.portableNyquist, t);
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
			let i = ta(n, a), l = `${r} must be between ${s} and ${c}`;
			if (i && (i.max < s || i.min > c)) throw Error(`Instrument parameter "${e}" (${t}) is out of range: ${l} for every note.`);
			(!i || i.min < s || i.max > c) && o.set(r, l);
		}
		return o.size ? `Instrument parameter "${e}" (${t}) may be out of range for some notes. ${[...o.values()].join(". ")}.` : null;
	};
	return Qi.set(e, o), o;
}
//#endregion
//#region src/music/instrumentPatchStore.ts
var ra = 2, ia = 64, aa = 120;
function oa(e, t, n, r = aa) {
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = 0, c = 0, l = !1, u = !1, d;
	function f() {
		if (clearTimeout(d), l || u || s >= ra) return;
		let e = performance.now(), n = Infinity;
		for (let r of a.values()) if (r.status.phase === "queued") {
			if (r.changedAt > e) {
				n = Math.min(n, r.changedAt);
				continue;
			}
			if (s++, r.attempts++, r.status = {
				...r.status,
				phase: "compiling"
			}, p(r, c).finally(() => {
				s--, f();
			}), t(), s >= ra) break;
		}
		s < ra && Number.isFinite(n) && (d = setTimeout(f, Math.max(0, n - performance.now())));
	}
	async function p(r, i) {
		let { instrumentId: s } = r.status, u = () => !l && c === i && a.get(s) === r && !r.controller.signal.aborted, d = (e, n, a) => {
			if (!u()) return;
			let o = Hi(e, r.attempts);
			o !== void 0 && (r.changedAt = performance.now() + o);
			let c = r.status.requestedDigest, l = a && a.phase !== "worker" && c ? {
				...a,
				documentGeneration: i,
				instrumentId: s,
				sourceDigest: c
			} : null;
			r.status = {
				...r.status,
				phase: o === void 0 ? "error" : "queued",
				error: {
					code: e,
					message: n
				},
				diagnostic: l
			}, t();
		};
		try {
			if (!zi(r.source)) {
				d("source-limit", "Instrument source is too large.");
				return;
			}
			let a = await Ui(r.source);
			if (!u()) return;
			r.status = {
				...r.status,
				requestedDigest: a
			};
			let c = `6:${a}`, l = o.get(c);
			if (!l) {
				let t = await e.compile({
					instrumentId: s,
					projectGeneration: i,
					source: r.source,
					signal: r.controller.signal
				});
				if (!u() || r.status.requestedDigest !== a) return;
				if (!t.ok) {
					d(t.diagnostic.code, t.diagnostic.message, t.diagnostic);
					return;
				}
				l = {
					digest: a,
					ir: t.ir,
					parameters: kt(t.ir),
					warning: t.warning
				};
			}
			o.delete(c), o.set(c, l), o.size > ia && o.delete(o.keys().next().value);
			let f = r.pending[r.pending.length - 1]?.patch ?? r.applied;
			if (f?.digest !== l.digest) {
				let e;
				try {
					e = f ? n(s) : null;
				} catch {
					d("instrument-apply-timing", "The Instrument compiled, but its playback boundary could not be scheduled.");
					return;
				}
				e === null ? (r.applied = l, r.pending = []) : r.pending = [...r.pending.filter((t) => t.boundary.sample < e.sample), {
					patch: l,
					boundary: e
				}];
			}
			r.status = {
				...r.status,
				phase: "ready",
				appliedDigest: r.applied?.digest ?? null,
				requestedParameters: l.parameters,
				appliedParameters: r.applied?.parameters ?? null,
				applyAtFrame: r.pending[0]?.boundary.frame ?? null,
				error: null,
				diagnostic: l.warning ? {
					...l.warning,
					documentGeneration: i,
					instrumentId: s,
					sourceDigest: a
				} : null
			}, t(l.ir);
		} catch {
			d("worker-unavailable", "The Instrument compiler is unavailable.");
		}
	}
	function m(n, o, s = !1) {
		if (l) return;
		if (o !== c) {
			for (let e of a.values()) e.controller.abort();
			a.clear(), c = o, e.reset(c);
		}
		let u = new Map(a);
		a.clear();
		let d = n.filter(i), p = u.size !== d.length;
		for (let { id: e, source: t } of d) {
			let n = u.get(e);
			if (n?.source === t) {
				let t = s && n.status.phase === "compiling";
				a.set(e, t ? g(n) : n), t && (p = !0);
				continue;
			}
			p = !0, n?.controller.abort();
			let i = s ? void 0 : n;
			a.set(e, {
				source: t,
				changedAt: performance.now() + (i ? r : 0),
				controller: new AbortController(),
				applied: i?.applied ?? null,
				pending: i?.pending ?? [],
				attempts: 0,
				status: {
					instrumentId: e,
					phase: "queued",
					error: null,
					diagnostic: null,
					appliedDigest: i?.applied?.digest ?? null,
					requestedDigest: null,
					requestedParameters: null,
					appliedParameters: i?.applied?.parameters ?? null,
					applyAtFrame: i?.pending[0]?.boundary.frame ?? null
				}
			});
		}
		for (let [e, t] of u) a.has(e) || (p = !0, t.controller.abort());
		a.size || e.releaseIdle?.(), p && t(), f();
	}
	function h(e) {
		let n = !1;
		for (let t of a.values()) {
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
	function g(e) {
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
	function _(n) {
		if (!(l || u === n)) {
			if (u = n, n) {
				clearTimeout(d);
				for (let [e, t] of a) t.status.phase === "compiling" && a.set(e, g(t));
				e.releaseIdle?.(), t();
			} else f();
		}
	}
	function v(e, t) {
		let n = a.get(e);
		if (!n) return null;
		for (let e = n.pending.length - 1; e >= 0; e--) {
			let { patch: r, boundary: i } = n.pending[e];
			if (t >= i.sample) return r;
		}
		return n.applied;
	}
	return {
		setSources: m,
		advance: h,
		setCompilationPaused: _,
		getScheduledPatch: v,
		getPatch: (e, t) => v(e, t)?.ir ?? null,
		getCompiledInstrumentParameters(e) {
			let t = a.get(e.id);
			if (!t || t.source !== e.source || t.status.phase !== "ready") return null;
			let { requestedDigest: n, requestedParameters: r } = t.status, i = t.pending[t.pending.length - 1]?.patch ?? t.applied;
			return n && r && i?.digest === n ? {
				patchDigest: n,
				definitions: r,
				capabilities: Un(i.ir),
				validateValue: na(i.ir)
			} : null;
		},
		getStatuses: () => [...a.values()].map((e) => e.status),
		readInstrumentDiagram(e, t) {
			if (t !== c) return;
			let n = a.get(e);
			return n && (n.pending[n.pending.length - 1]?.patch ?? n.applied)?.ir;
		},
		getCurrentPatch(e) {
			let t = a.get(e);
			if (!t) return { state: "pending" };
			if (t.status.phase === "error") return { state: "error" };
			let n = t.pending[t.pending.length - 1]?.patch ?? t.applied;
			return t.status.phase !== "ready" || !n || n.digest !== t.status.requestedDigest ? { state: "pending" } : {
				state: "ready",
				ir: n.ir
			};
		},
		dispose() {
			l = !0, clearTimeout(d);
			for (let e of a.values()) e.controller.abort();
			a.clear(), o.clear(), e.dispose();
		}
	};
}
//#endregion
//#region src/music/midiRecordingClicks.ts
function sa(e, t, n) {
	let r = t * 60 / n;
	return [
		4,
		3,
		2,
		1
	].map((t) => e - Math.round(t * r));
}
function ca(e, t, n, r, i) {
	let a = vn(n, e.sampleRate), o = e.createOscillator(), s = e.createGain();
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
function la(e, t, n, r, i, a) {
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
var ua = 8, da = 5e3, fa = 10, pa = 60;
function ma(e, t, n) {
	if (!t?.tracks || n === void 0) return t?.values;
	let r = n + (t.offsetFrames ?? 0), i = Un(e), a = { ...t.values };
	for (let [e, n] of Object.entries(t.tracks)) {
		if (!i[e]?.supported) continue;
		let t = v(n, r);
		t !== void 0 && (a[e] = t);
	}
	return a;
}
function ha(e) {
	let t = 0, n = /* @__PURE__ */ new Map();
	function r(e, t) {
		let r = n.get(e);
		if (r) {
			n.delete(e), r.resolve({
				ok: !1,
				reason: t
			});
			for (let e of r.graphs ?? []) i(e);
			r.resolveEnded();
		}
	}
	function i(e) {
		try {
			e.graph.dispose();
		} catch {}
	}
	function a() {
		let e = 0;
		for (let t of n.values()) e += t.graphs?.length ?? 1;
		return e;
	}
	function o(t, r = 0) {
		let i = [...e.timelinePlans()];
		for (let e of n.values()) for (let t of e.graphs ?? []) i.push(t.plan);
		t && i.push(t);
		let a = Ee(i);
		if ((t ? Te(t) : !r) && a.count > ee.scheduledNodes) return "worklet-reservation-budget";
		if (i.length + r > ye.active || De(a)) return "voice-budget";
	}
	function s(t, n, i) {
		i === "worklet-reservation-budget" && e.onReservationBudgetExceeded(n.instrumentId, n.clipId), r(t, i);
	}
	function c() {
		let e = 0;
		for (let t of n.values()) for (let n of t.graphs ?? []) e += Te(n.plan);
		return e;
	}
	function l(t) {
		let r = t + c();
		for (let [t, i] of [...n].reverse()) {
			if (r <= ee.scheduledNodes) break;
			let n = (i.graphs ?? []).reduce((e, t) => e + Te(t.plan), 0);
			n && (s(t, i, "worklet-reservation-budget"), r -= n, e.onChanged());
		}
		return r;
	}
	function u() {
		for (let [t, r] of [...n].reverse()) {
			if (!r.graphs) continue;
			let n = o();
			if (!n) break;
			s(t, r, n), e.onChanged();
		}
	}
	function d() {
		let t = e.output(), i = t ? Math.round(t.context.currentTime * t.context.sampleRate) : 0, a = performance.now(), c = !1;
		for (let [l, u] of n) {
			if (u.graphs) {
				if (!t || t.context.state !== "running") {
					r(l, "released"), c = !0;
					continue;
				}
				for (let e of [...u.graphs]) {
					if (f(e, i), e.end > i) continue;
					let n = e.graph.hasPendingWorkletTerminals();
					n && i - e.end < .25 * t.context.sampleRate || (p(l, e, n ? "graph-error" : "released"), c = !0);
				}
				continue;
			}
			let n = e.patch(u.instrumentId);
			if (n.state === "error" || a >= u.deadline) {
				r(l, n.state === "error" ? "compile-error" : "not-ready"), c = !0;
				continue;
			}
			if (!(n.state !== "ready" || !t || t.context.state !== "running")) {
				if (e.worklet() !== "ready" && n.ir.nodes.some(ne)) {
					e.worklet() === "error" && (r(l, "worklet-error"), c = !0);
					continue;
				}
				try {
					let i = t.context.sampleRate;
					Fr(t.context, n.ir);
					let a = Math.round(t.context.currentTime * i) + 256, { oneShotSamples: c } = Or(n.ir, i), d = a + (c ?? i * fa), f = zr(n.ir, {
						identity: {
							occurrence: 0,
							clipId: "",
							scoreId: "",
							noteId: String(l)
						},
						note: u.pitch,
						velocity: u.velocity,
						parameterValues: ma(n.ir, u.automation, u.automationFrame),
						startSample: a,
						offSample: d,
						hardEndSample: d,
						sampleRate: i
					}), p = o(f);
					p ? s(l, u, p) : (u.graphs = [{
						plan: f,
						graph: Br(t.context, f, t.destination, () => {
							r(l, "graph-error"), e.onChanged();
						}),
						end: f.endSample,
						oneShot: f.oneShotSamples !== void 0,
						releaseSamples: f.releaseFadeSamples
					}], u.resolve(u.reportSchedule ? {
						ok: !0,
						scheduledStartSample: a
					} : { ok: !0 }));
				} catch {
					r(l, "graph-error");
				}
				c = !0;
			}
		}
		c && e.onChanged();
	}
	function f(e, t) {
		let n = e?.holdLimit;
		!e || !n || t < n.sample || (e.holdLimit = void 0, e.releasing = !0, n.report());
	}
	function p(e, t, a) {
		let o = n.get(e)?.graphs, s = o?.indexOf(t) ?? -1;
		!o || s < 0 || (o.splice(s, 1), i(t), o.length || r(e, a));
	}
	function m(t, i, a) {
		let o, s = new Promise((e) => {
			o = e;
		}), c, l = new Promise((e) => {
			c = e;
		}), u = {
			...t,
			...a,
			deadline: performance.now() + da,
			resolve: o,
			resolveEnded: c
		};
		n.set(i, u);
		let d = u.graphs?.[0];
		d && o(t.reportSchedule ? {
			ok: !0,
			scheduledStartSample: d.plan.startSample
		} : { ok: !0 }), e.onChanged();
		function m(t) {
			if (!n.has(i)) {
				e.onChanged();
				return;
			}
			let a = e.output()?.context, o = a ? Math.round(a.currentTime * a.sampleRate) : 0;
			if (!u.graphs || !a) {
				r(i, "released"), e.onChanged();
				return;
			}
			for (let n of [...u.graphs]) if (!(!t && u.sources && (n.oneShot || n.releasing)) && (f(n, o), n.holdLimit = void 0, !(!t && n.releasing))) {
				if (n.plan.startSample > o) p(i, n, "released"), e.onChanged();
				else if ((t || !n.oneShot) && n.end > o) {
					let s = t && u.sources ? be(a.sampleRate) : n.releaseSamples ?? be(a.sampleRate), c = Math.min(n.end, o + s);
					try {
						n.graph.cut(o, c), n.end = c, u.sources && (n.releasing = !0);
					} catch {
						r(i, "graph-error"), e.onChanged();
						break;
					}
				}
			}
		}
		return {
			ok: !0,
			handle: {
				ready: s,
				ended: l,
				release: () => m(!1),
				cancel: () => m(!0)
			}
		};
	}
	function h(e) {
		return a() >= ua ? {
			ok: !1,
			reason: "voice-budget"
		} : m(e, ++t);
	}
	function g(n, r, i, { context: a, destination: o }, s) {
		let c = ++t, l = {
			occurrence: 0,
			clipId: "",
			scoreId: "",
			noteId: String(c)
		}, u = [], d = r[0], h = !1, g, _ = !1;
		try {
			let t = _t(a, s ?? (() => ({
				node: o,
				release() {}
			})));
			for (let o of r) {
				d = o;
				let { prepared: r, lease: s } = o, m = r.settings.mode === "one-shot", g = !m && r.loop ? pa * a.sampleRate : void 0, _ = Math.round(r.settings.adsr.release * a.sampleRate), v = dt(r, l, {
					startSample: 0,
					offSample: g ?? 2 ** 53 - 1,
					pitch: n.pitch,
					velocity: n.velocity
				}, 2 ** 53 - 1), y, b = gt(a, t, r, n.pitch, s.retain(), () => {
					f(y, Math.round(a.currentTime * a.sampleRate)), p(c, y, "released"), e.onChanged();
				});
				u.push({
					source: o,
					voice: b,
					start(e) {
						let t = b.start(v.sample, e), n = e + v.offSample, r = e + v.endSample;
						return y = {
							graph: t,
							oneShot: m,
							releaseSamples: _,
							end: r,
							plan: {
								identity: l,
								startSample: e,
								offSample: n,
								endSample: r,
								rawWork: null
							},
							holdLimit: g === void 0 ? void 0 : {
								sample: e + g,
								report() {
									h || (h = !0, i.holdLimit(pa));
								}
							}
						}, y;
					}
				});
			}
			d = r[0], t.prepareOutput();
			let m = Math.round(a.currentTime * a.sampleRate) + 128;
			g = u.map((e) => (d = e.source, e.start(m))), d = r[0], t.connectAt(m), _ = !0;
		} catch (e) {
			return i.unavailable(e, d), {
				ok: !1,
				reason: "graph-error"
			};
		} finally {
			if (!_) for (let { voice: e } of u) try {
				e.dispose();
			} catch {}
		}
		return m(n, c, {
			sources: r,
			graphs: g
		});
	}
	function _(n, r, s, c) {
		if (!r.length) return {
			ok: !1,
			reason: "not-ready"
		};
		if (a() + r.length > ua) return {
			ok: !1,
			reason: "voice-budget"
		};
		let l = e.output();
		if (!l || l.context.state !== "running") return {
			ok: !1,
			reason: "not-ready"
		};
		let u = o(void 0, r.length);
		if (u) return {
			ok: !1,
			reason: u
		};
		if (r.length > 1) return g(n, r, s, l, c);
		let { context: d, destination: h } = l, _ = ++t, v = {
			occurrence: 0,
			clipId: "",
			scoreId: "",
			noteId: String(_)
		}, y, b = [], x = !1;
		for (let t of r) {
			let { prepared: r } = t, a = r.settings.mode === "one-shot", o = Math.round(r.settings.adsr.release * d.sampleRate), l, u;
			try {
				u = t.lease.retain(), l = c?.(), y ??= Math.round(d.currentTime * d.sampleRate) + 128;
				let i = !a && r.loop ? y + pa * d.sampleRate : 2 ** 53 - 1, m = dt(r, v, {
					startSample: y,
					offSample: i,
					pitch: n.pitch,
					velocity: n.velocity
				}, 2 ** 53 - 1), g = ht(d, l?.node ?? h, r.buffer, m.sample, 0, 0, () => {
					f(S, Math.round(d.currentTime * d.sampleRate)), p(_, S, "released"), e.onChanged();
				}), S = {
					plan: m,
					end: m.endSample,
					oneShot: a,
					releaseSamples: o,
					holdLimit: i === 2 ** 53 - 1 ? void 0 : {
						sample: i,
						report() {
							x || (x = !0, s.holdLimit(pa));
						}
					},
					graph: {
						cut: g.cut,
						hasPendingWorkletTerminals: () => !1,
						dispose() {
							try {
								g.dispose();
							} finally {
								try {
									l?.release();
								} finally {
									u?.release();
								}
							}
						}
					}
				};
				b.push(S);
			} catch (e) {
				try {
					l?.release();
				} finally {
					try {
						u?.release();
					} finally {
						for (let e of b) i(e);
					}
				}
				return s.unavailable(e, t), {
					ok: !1,
					reason: "graph-error"
				};
			}
		}
		return m(n, _, {
			sources: r,
			graphs: b
		});
	}
	return {
		noteOn: h,
		noteOnSample: _,
		update: d,
		makeRoomForTimeline: u,
		yieldWorkletsToTimeline: l,
		stopStaleSamples(t) {
			let i = !1;
			for (let [e, a] of n) a.sources?.some((e) => !t(a, e)) && (r(e, "scope-changed"), i = !0);
			i && e.onChanged();
		},
		getInstrumentIds: () => new Set([...n.values()].map((e) => e.instrumentId)),
		getCounts() {
			let e = 0, t = 0;
			for (let r of n.values()) r.graphs ? e += r.graphs.length : t++;
			return {
				active: e,
				pending: t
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
function ga(e) {
	let t = e.createWaveShaper();
	return t.curve = new Float32Array([-1, 1]), t.oversample = "none", t;
}
//#endregion
//#region src/music/musicStereoMix.ts
function _a(e, t, n) {
	let r = t.add(n);
	return e.connect(r.node), () => {
		try {
			e.disconnect(r.node);
		} finally {
			r.dispose();
		}
	};
}
function va(e, t, n) {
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
function ya(e, t) {
	let n = Lr(e, t), r = /* @__PURE__ */ new Map();
	function i(t) {
		let i = r.get(t.id);
		if (i) return i.update(t), i;
		let a = va(e, t.gain, t.balance), o = t.order, s = _a(a.output, n, o), c = {
			mix: Lr(e, a.input),
			count: 0,
			retained: !1,
			destination: a.input,
			update(e) {
				e.order !== o && (s(), o = e.order, s = _a(a.output, n, o)), a.update(e.gain, e.balance);
			},
			releaseIfUnused() {
				if (!(c.retained || c.count || r.get(t.id) !== c)) {
					r.delete(t.id);
					try {
						s();
					} finally {
						a.dispose();
					}
				}
			}
		};
		return r.set(t.id, c), c;
	}
	return {
		retainLayer(t) {
			let n = i(t);
			if (n.retained) throw Error("The Music Layer already has an insert owner.");
			let r = e.createGain();
			r.channelCount = 2, r.channelCountMode = "explicit", r.channelInterpretation = "discrete", n.mix.setDestination(r), n.retained = !0;
			let a = !1;
			return {
				input: r,
				output: n.destination,
				update: n.update,
				dispose() {
					a || (a = !0, n.mix.setDestination(n.destination), r.disconnect(), n.retained = !1, n.releaseIfUnused());
				}
			};
		},
		addClip(t) {
			let n = va(e, t.gain, t.balance), r = i(t.layer), a = _a(n.output, r.mix, t.order), o = !0, s = t;
			r.count++;
			function c() {
				try {
					a();
				} finally {
					r.count--, r.releaseIfUnused();
				}
			}
			return {
				mix: Lr(e, n.input),
				update(e) {
					if (o) {
						if (e.layer.id !== s.layer.id || e.order !== s.order) {
							let t = i(e.layer);
							t.count++, c(), r = t, a = _a(n.output, r.mix, e.order);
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
		}
	};
}
//#endregion
//#region src/music/musicPlaybackStatus.ts
var ba = {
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
function xa(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + Math.floor((r - n) / 2);
		e[i].startSample < t ? n = i + 1 : r = i;
	}
	return n;
}
function Sa(e, t, n) {
	return n <= t ? 0 : xa(e, n) - xa(e, t);
}
function* Ca(e, t, n, r, i) {
	let a = -1, o = 0;
	for (let s = xa(e, t); s < e.length && e[s].startSample < n; s++) {
		let t = e[s];
		if (r && (a !== t.startSample && (a = t.startSample, o = 0), ++o > 40)) {
			i?.(t), s = xa(e, t.startSample + 1) - 1;
			continue;
		}
		yield t;
	}
}
function wa(e, t) {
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
	for (let s of Ca(e, t.start, n, hr(t.automationTracks), o)) {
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
			}, u = (t.resolveVoice ?? zr)(a, s);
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
//#region src/music/sampleSeekRecovery.ts
var Ta = Object.freeze({
	seconds: 8,
	voices: 512,
	inventory: 8192
});
function Ea(e, t, n, r) {
	let i = e.filter((e) => e.endSample + (Te(e) ? r : 0) > t), a = Ee(i);
	if (a.count > ee.scheduledNodes || De(a) || i.filter((e) => e.identity.origin === "script").length > x.liveVoices) return !1;
	let o = /* @__PURE__ */ new Map();
	function s(e, r, i) {
		if (e > n) return;
		let a = Math.max(t, e), s = o.get(a) ?? {
			active: 0,
			retiring: 0
		};
		s.active += r, s.retiring += i, o.set(a, s);
	}
	for (let { startSample: e, offSample: n, endSample: r } of i) {
		if (r <= t) continue;
		let i = Number(r > n);
		s(e, 1, 0), s(n, -1, i), i && s(r, 0, -1);
	}
	let c = 0, l = 0;
	for (let [, e] of [...o].sort(([e], [t]) => e - t)) if (c += e.active, l += e.retiring, c > ye.active || l > ye.retiring) return !1;
	return !0;
}
function Da(e, t, n, r) {
	let i = {
		ok: !1,
		code: "sample-seek-history-unavailable"
	};
	if (!Number.isSafeInteger(e) || e < 0 || e === 2 ** 53 - 1 || !Number.isSafeInteger(t) || t <= 0 || !Number.isSafeInteger(t * Ta.seconds)) throw RangeError("Invalid Sample seek position or rate.");
	let a = Ce(t), o = we(a), s = Math.max(0, e - t * Ta.seconds), c = 0;
	function l(t) {
		let r = n({
			fromSample: t,
			endExclusive: e
		});
		if (r === null) return i;
		let a = [];
		for (let t of r) {
			if (++c > Ta.inventory) return {
				ok: !1,
				code: "sample-seek-history-voices"
			};
			t.startSample >= e || a.push(t);
		}
		try {
			return {
				ok: !0,
				...Me(a, 0, e)
			};
		} catch (e) {
			if (e instanceof je) return i;
			throw e;
		}
	}
	function u(t, n) {
		let i = [];
		for (let a of t) {
			let t = a.filter((t) => !n.has(t) && t.endSample > e);
			t.length && t.every((e) => r(e)) && i.push(t.map((t) => ({
				plan: t,
				phase: t.offSample <= e ? "retiring" : "active",
				releaseSample: t.offSample,
				endSample: t.endSample
			})));
		}
		return {
			groups: i,
			fading: [...n].filter(([, t]) => t.endSample > e).map(([e, t]) => ({
				plan: e,
				phase: "fading",
				releaseSample: t.startSample,
				endSample: t.endSample
			}))
		};
	}
	let d = l(s);
	if (!d.ok) return d;
	let { attacks: f } = d, p = e;
	for (let e = f.length - 1; e >= 0; e--) {
		let t = f[e], n = t.endSample + (Te(t) ? o : 0);
		t.startSample < p && n > p && (p = t.startSample);
	}
	let m = f.filter((e) => e.startSample >= p);
	if (p >= s && m.length <= Ta.voices) {
		let n = Ne(be(t), a), r = [], o = /* @__PURE__ */ new Map(), s;
		try {
			s = n.schedule(m, e + 1);
		} catch (e) {
			if (e instanceof je || e instanceof Oe) return i;
			throw e;
		}
		for (let e of s) e.type === "cut" && o.set(e.voice, e), e.type === "start" && (e.voice.layerMember?.index ? r[r.length - 1].push(e.voice) : r.push([e.voice]));
		return {
			ok: !0,
			replayFrom: p,
			...u(r, o)
		};
	}
	let h = f.find((t) => t.endSample > e);
	if (!h) return {
		ok: !0,
		replayFrom: e,
		groups: [],
		fading: []
	};
	let g = h.startSample, _ = g < s ? l(g) : d;
	return _.ok ? _ !== d && _.attacks.find((t) => t.endSample > e)?.startSample !== g ? i : Ea(_.attacks, g, e, o) ? {
		ok: !0,
		replayFrom: null,
		...u(_.attacks.filter((e) => !e.layerMember?.index).map((e) => _.layers.get(e) ?? [e]), /* @__PURE__ */ new Map())
	} : {
		ok: !1,
		code: p < s ? "sample-seek-replay-horizon" : "sample-seek-replay-voices"
	} : _;
}
//#endregion
//#region src/music/musicVoicePlanningClient.ts
var Oa = 64, ka = 163840, Aa = 256, ja = "Instrument curve planning Worker is unavailable.";
function Ma(e, t, n) {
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
		}), ("voice" in e) && (a += e.voice.plan.automationEvents ?? 0); (a > ka || h.size > Aa) && h.size > 1;) {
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
		r?.terminate(), r = void 0, p.clear(), m.clear(), f.clear(), c = !l, l = !1, n?.(ja), queueMicrotask(e);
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
				throw Error(ja);
			}
			let w = m.get(x);
			if (w) {
				w.attack = n.startSample;
				return;
			}
			if (p.size >= Oa) return;
			let T = ++i, E = {
				key: x,
				attack: n.startSample
			};
			p.set(T, E), m.set(x, E);
			let D = f.has(l) ? void 0 : {
				ir: e,
				automationTracks: t
			}, O = {
				id: T,
				programId: l,
				program: D,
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
				C.postMessage(O), D && (f.size === 32 && f.delete(f.values().next().value), f.add(l));
			} catch {
				if (v(), c) throw Error(ja);
			}
		},
		dispose() {
			s = !0, b();
		},
		reset: b
	};
}
var Na = .005, Pa = 5e-4, Fa = .003, Ia = .012;
function La(e, t) {
	return .006 + e * t;
}
function Ra(e, t, n, r) {
	return {
		size: e,
		pitchDistance: n,
		grains: Math.min(24, Math.ceil((e + .5 / r) * t))
	};
}
function za({ size: e, pitchDistance: t, grains: n }, r) {
	let i = Math.round(e * r), a = Math.round(Na * r), o = Math.round(Pa * r), s = a + 2 * o + Math.ceil((i - 1) * t), c = 2 ** Math.ceil(Math.log2(s + 3)), l = Math.round(Ia * r), u = Math.round(Fa * r) + l;
	return {
		frames: i,
		look: a,
		jitter: o,
		ring: c,
		baseline: l,
		detector: u,
		bytes: c * 12 + u * 4 + i * 4 + n * 36
	};
}
var Ba = {
	nodes: 32,
	connections: 64,
	params: 16,
	stateful: 4,
	depth: 32,
	expressions: 256,
	minSampleRate: 8e3,
	maxSampleRate: 192e3,
	bytes: 65536
}, Va = (e, t, n, r = !1) => ({
	min: e,
	max: t,
	fallback: n,
	integer: r
}), Ha = Va(10, 24e3, 1e3), Ua = Va(.1, 18, Math.SQRT1_2), Wa = Va(-24, 24, 0), Ga = [
	"size",
	"density",
	"pitch",
	"spread",
	"protect",
	"seed",
	"mix"
], Ka = [
	"time",
	"depth",
	"rate",
	"feedback",
	"stereo"
], qa = {
	input: [],
	mix: [],
	gain: [Va(0, 16, 1)],
	softClip: [Va(0, 16, 1)],
	lp: [Ha, Ua],
	hp: [Ha, Ua],
	bp: [Ha, Ua],
	peaking: [
		Ha,
		Ua,
		Wa
	],
	lowShelf: [Ha, Wa],
	highShelf: [Ha, Wa],
	delay: [Va(.001, 1.5, .18), Va(0, .9, .35)],
	modDelay: [
		Va(.001, .05, .012),
		Va(0, .05, .004),
		Va(.05, 10, .6),
		Va(-.9, .9, 0),
		Va(0, 1, .25)
	],
	tremolo: [Va(0, 30, 4), Va(0, 1, .5)],
	bitcrush: [Va(2, 24, 8, !0), Va(1, 4096, 1, !0)],
	granular: [
		Va(.02, .2, .064),
		Va(5, 120, 62.5),
		Va(.5, 2, 1),
		Va(0, 1, 0),
		Va(0, 1, 1, !0),
		Va(0, 4294967295, 305419896, !0),
		Va(0, 1, 1)
	]
};
function Ja(e) {
	throw Error(e);
}
var Ya = (e) => !!e && typeof e == "object" && !Array.isArray(e), Xa = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function Za(e, t, n = t) {
	(!Ya(e) || Object.keys(e).some((e) => !t.includes(e)) || n.some((t) => !Xa(e, t))) && Ja("Unexpected or missing Effect fields.");
}
var Qa = (e) => typeof e == "number" && Number.isFinite(e), $a = (e, t) => Qa(e) && Number.isSafeInteger(e) && e >= 0 && e < t;
function eo(e) {
	return typeof e == "string" && Xa(qa, e);
}
function to(e) {
	return e === "add" || e === "sub" || e === "mul" || e === "div";
}
function no(e, t, n) {
	switch (e) {
		case "add": return t + n;
		case "sub": return t - n;
		case "mul": return t * n;
		case "div": return t / n;
	}
}
function ro(e) {
	Za(e, [
		"name",
		"default",
		"min",
		"max",
		"step"
	], ["name", "default"]), (!s(e.name) || !Qa(e.default) || Xa(e, "min") && (!Qa(e.min) || e.min > e.default) || Xa(e, "max") && (!Qa(e.max) || e.max < e.default) || Xa(e, "step") && (!Qa(e.step) || e.step <= 0)) && Ja("Invalid Effect parameter declaration.");
}
function io(e) {
	let t = e.min ?? e.default, n = e.max ?? e.default;
	return {
		min: t,
		max: n,
		integer: Number.isInteger(t) && Number.isInteger(n) && Number.isInteger(e.default) && (t === n || e.step !== void 0 && Number.isInteger(e.step))
	};
}
var ao = class extends Error {
	limit;
	constructor(e) {
		super(e === "depth" ? "Effect expression depth limit reached." : "Effect expression limit reached."), this.limit = e;
	}
}, oo = class extends Error {
	nodeId;
	constructor(e) {
		super("Effect graph contains a node outside its output chain."), this.nodeId = e;
	}
};
function so(e, t, n, r = { expressions: 0 }) {
	let i = a(e, 0);
	return (i.min < t.min || i.max > t.max || t.integer && !i.integer) && Ja(`Effect control must stay within ${t.min}–${t.max}${t.integer ? " (integers)" : ""}.`), i;
	function a(e, t) {
		if (t > Ba.depth) throw new ao("depth");
		if (++r.expressions > Ba.expressions) throw new ao("count");
		if (Qa(e)) return {
			min: e,
			max: e,
			integer: Number.isInteger(e)
		};
		if (Ya(e) && Xa(e, "param")) {
			Za(e, ["param"]);
			let t = typeof e.param == "string" ? n.get(e.param) : void 0;
			return t || Ja("Unknown Effect parameter."), io(t);
		}
		Za(e, [
			"operator",
			"left",
			"right"
		]), to(e.operator) || Ja("Unknown Effect arithmetic operator.");
		let i = a(e.left, t + 1), o = a(e.right, t + 1), s = e.operator;
		s === "div" && o.min <= 0 && o.max >= 0 && Ja("Effect division can reach zero.");
		let c = [
			no(s, i.min, o.min),
			no(s, i.min, o.max),
			no(s, i.max, o.min),
			no(s, i.max, o.max)
		];
		c.every(Qa) || Ja("Effect arithmetic must stay finite.");
		let l = Math.min(...c), u = Math.max(...c);
		return {
			min: l,
			max: u,
			integer: l === u ? Number.isInteger(l) : i.integer && o.integer && (s !== "div" || o.min === o.max && Math.abs(o.min) === 1)
		};
	}
}
function co(e, t) {
	let n = t === 0 ? 0 : Math.ceil(Math.log(.001) / Math.log(t));
	return {
		tailSeconds: e * (1 + n),
		delayDecaySeconds: e * n
	};
}
function lo(e, t) {
	t >= e && Ja("modDelay depth must be less than time for the entire declared range.");
}
function uo(e, t) {
	return Math.ceil(e * t) + 1;
}
var fo = (e) => e === "delay" || e === "modDelay" || e === "tremolo" || e === "bitcrush" || e === "granular", po = {
	input: 2,
	mix: 2,
	gain: 2,
	softClip: 12,
	lp: 18,
	hp: 18,
	bp: 18,
	peaking: 18,
	lowShelf: 18,
	highShelf: 18,
	delay: 12,
	modDelay: 48,
	tremolo: 8,
	bitcrush: 10,
	granular: 24
};
function mo(e) {
	Za(e, [
		"version",
		"params",
		"nodes",
		"output",
		"tailSeconds",
		"delayDecaySeconds",
		"budget"
	], [
		"version",
		"params",
		"nodes",
		"output"
	]), (e.version !== 3 || !Array.isArray(e.params) || e.params.length > Ba.params || !Array.isArray(e.nodes) || !e.nodes.length || e.nodes.length > Ba.nodes || !$a(e.output, e.nodes.length)) && Ja("Invalid Effect IR version, graph bounds or output.");
	let t = /* @__PURE__ */ new Map();
	for (let n of e.params) ro(n), t.has(n.name) && Ja("Duplicate Effect parameter."), t.set(n.name, n);
	let n = { expressions: 0 }, r = 0, i = 0, a = 0, o = 0, s = [], c = [], l = [], u = [], d = [], f = [], p = [];
	for (let [m, h] of e.nodes.entries()) {
		Za(h, [
			"kind",
			"inputs",
			"controls"
		]), (!eo(h.kind) || !Array.isArray(h.inputs) || !Array.isArray(h.controls)) && Ja("Invalid Effect node.");
		let { kind: e, inputs: g, controls: _ } = h, v = e === "input" ? 0 : e === "mix" ? 2 : 1, y = e === "mix" ? Ba.nodes : v;
		(m === 0 != (e === "input") || g.length < v || g.length > y || !Array.from(g).every((e) => $a(e, m))) && Ja("Invalid Effect connections or cyclic graph."), r += g.length, r > Ba.connections && Ja("Effect connection limit reached.");
		let b = qa[e];
		_.length !== b.length && Ja("Incorrect Effect control count.");
		let x = b.map((e, r) => so(_[r], e, t, n)), S = new Set(g);
		for (let e of g) for (let t of f[e]) S.add(t);
		let C = g.length ? l[g[0]] : 0;
		if (e === "mix" && g.some((e) => l[e] !== C) && Ja("Effect mix() inputs have different Granular latency. Use the granular mix option or arrange the parts in series."), l.push(C + Number(e === "granular")), fo(e)) {
			++i > Ba.stateful && Ja("Effect stateful part limit reached.");
			let e = p.find((e) => !S.has(e));
			e !== void 0 && Ja("Effect stateful parts must be in series." + (l[m] > 0 || l[e] > 0 ? " Use the granular mix option to blend with its aligned dry input." : "")), p.push(m);
		}
		let w;
		if (e === "delay" && (a += x[0].max, w = co(x[0].max, x[1].max)), e === "modDelay") {
			let [e, t, , n] = x;
			lo(e.min, t.max);
			let r = e.max + t.max;
			d.push(r), w = co(r, Math.max(Math.abs(n.min), Math.abs(n.max)));
		}
		let T = 0;
		if (e === "granular") {
			_[4] !== 0 && _[4] !== 1 && Ja("Granular protect must be a literal boolean.");
			let [e, t, n] = x, r = Math.max(1 - n.min, n.max - 1), i = Ra(e.max, t.max, r, Ba.minSampleRate);
			u.push(i), T = e.max + La(e.max, r) + .032, o += i.grains * 16;
		}
		let E = e === "bitcrush" ? (x[1].max - 1) / Ba.minSampleRate : 0;
		s.push((w?.tailSeconds ?? E + T) + Math.max(0, ...g.map((e) => s[e]))), c.push((w?.delayDecaySeconds ?? 0) + Math.max(0, ...g.map((e) => c[e]))), o += po[e] + (e === "mix" ? 2 * g.length : 0), f.push(S);
	}
	for (let t = 0; t < e.nodes.length; t++) if (t !== e.output && !f[e.output].has(t)) throw new oo(t);
	return {
		tailSeconds: s[e.output],
		delayDecaySeconds: c[e.output],
		budget: {
			statefulParts: i,
			delaySeconds: a,
			workPerSample: o,
			...u.length && { granular: u },
			...d.length && { modDelaySeconds: d }
		}
	};
}
function ho(e) {
	Za(e, [
		"version",
		"params",
		"nodes",
		"output",
		"tailSeconds",
		"delayDecaySeconds",
		"budget"
	]);
	let t = mo(e), n = [
		"statefulParts",
		"delaySeconds",
		"workPerSample"
	];
	Za(e.budget, [
		...n,
		"granular",
		"modDelaySeconds"
	], n), (e.tailSeconds !== t.tailSeconds || e.delayDecaySeconds !== t.delayDecaySeconds || e.budget.statefulParts !== t.budget.statefulParts || e.budget.delaySeconds !== t.budget.delaySeconds || e.budget.workPerSample !== t.budget.workPerSample) && Ja("Effect IR budgets do not match the graph.");
	let r = t.budget.modDelaySeconds;
	if (r || Xa(e.budget, "modDelaySeconds")) {
		let t = e.budget.modDelaySeconds;
		(!r || !Array.isArray(t) || t.length !== r.length || Array.from(t).some((e, t) => e !== r[t])) && Ja("modDelay reservation does not match the graph.");
	}
	let i = t.budget.granular;
	if (!i && !Xa(e.budget, "granular")) return;
	let a = e.budget.granular;
	(!i || !Array.isArray(a) || a.length !== i.length) && Ja("Invalid granular reservation.");
	for (let [e, t] of a.entries()) {
		Za(t, [
			"size",
			"pitchDistance",
			"grains"
		]);
		let n = i[e];
		(t.size !== n.size || t.pitchDistance !== n.pitchDistance || t.grains !== n.grains) && Ja("Granular reservation does not match the graph.");
	}
}
function go(e, t = {}, n = !1) {
	let r = Ya(t) ? t : {};
	!n && (!Ya(t) || Object.keys(r).some((t) => !e.some((e) => e.name === t))) && Ja("Unknown Effect parameter override.");
	let i = /* @__PURE__ */ new Map();
	for (let t of e) {
		let { min: e, max: a, integer: o } = io(t), s = Xa(r, t.name) ? r[t.name] : t.default;
		!Qa(s) || s < e || s > a || o && !Number.isInteger(s) ? (n || Ja(`Effect parameter "${t.name}" is outside its declared range.`), i.set(t.name, t.default)) : i.set(t.name, s);
	}
	return i;
}
//#endregion
//#region src/music/effectAutomation.ts
function _o(e, t, n) {
	if (!Number.isFinite(t) || t <= 0) throw Error("Invalid Effect automation fps.");
	let r = [], i = 0;
	for (let [a, o] of Object.entries(e)) {
		if (!o.length) continue;
		if (i += o.length, o.length > 4096 || i > 8192 || r.length >= 16) throw Error("Effect automation key limit exceeded.");
		let e = [], s = [], c = [], l = -1;
		for (let r of o) {
			let i = Math.round(r.frame / t * n);
			if (!Number.isSafeInteger(r.frame) || r.frame <= l || !Number.isSafeInteger(i) || !Number.isFinite(r.value) || r.easing !== "step" && r.easing !== "linear") throw Error("Invalid Effect key.");
			l = r.frame;
			let a = e.length - Number(i === e[e.length - 1]);
			e[a] = i, s[a] = r.value, c[a] = Number(r.easing === "step");
		}
		r.push({
			name: a,
			samples: Float64Array.from(e),
			values: Float64Array.from(s),
			step: Uint8Array.from(c)
		});
	}
	return {
		sampleRate: n,
		tracks: r
	};
}
//#endregion
//#region src/music/effectAutomationPlan.ts
function vo(e, t) {
	return Object.entries(e.tracks ?? {}).flatMap(([e, n]) => {
		let r = t.find((t) => t.name === e);
		if (!r) return [`Effect parameter "${e}" is no longer declared. Its automation keys are retained.`];
		let { min: i, max: a, integer: o } = io(r);
		return o && n.some((e) => !Number.isInteger(e.value)) ? [`Effect automation for "${e}" requires integer key values.`] : n.some((e) => e.value < i || e.value > a) ? [`Effect automation for "${e}" contains values outside ${i}–${a}.`] : [];
	});
}
function yo(e, t, n) {
	let r = 0, i = /* @__PURE__ */ new Set();
	for (let a of e.nodes) a.controls.forEach((e, o) => {
		let s = !1, c = 0;
		function l(e) {
			if (typeof e != "number" && !("param" in e)) {
				l(e.left), l(e.right);
				return;
			}
			c++, !(typeof e == "number" || !t.has(e.param)) && (s = !0, i.add(e.param), a.kind !== "gain" && a.kind !== "softClip" && (a.kind !== "tremolo" || o !== 1) && n?.(e.param, "controls " + a.kind + "[" + o + "]"));
		}
		l(e), s && (r += c);
	});
	for (let e of t) i.has(e) || n?.(e, "is unused");
	return r;
}
function bo(e, t, n, r, i) {
	if (!e.tracks) return;
	let a = new Set(Object.keys(e.tracks)), o = (e, t) => {
		a.delete(e) && i(t + " The track is ignored.");
	};
	for (let [n, r] of Object.entries(e.tracks)) {
		if (!r.length) {
			a.delete(n);
			continue;
		}
		let [i] = vo({
			...e,
			tracks: { [n]: r }
		}, t.params);
		i && o(n, i);
	}
	if (yo(t, a, (e, t) => o(e, `Effect parameter "${e}" ${t}.`)), a.size) return _o(Object.fromEntries([...a].map((t) => [t, e.tracks[t]])), n, r);
}
var xo = /* @__PURE__ */ new WeakMap();
function So(e, t) {
	let n = xo.get(t);
	if (n) return n;
	let r = {
		leaves: yo(e, new Set(t.tracks.map((e) => e.name))),
		bytes: t.tracks.reduce((e, t) => e + t.samples.length * 25, 0)
	};
	return xo.set(t, r), r;
}
function Co(e, t) {
	return e === t ? !0 : !e || !t || e.sampleRate !== t.sampleRate || e.tracks.length !== t.tracks.length ? !1 : e.tracks.every((e, n) => {
		let r = t.tracks[n];
		return e.name === r.name && e.samples.length === r.samples.length && e.samples.every((t, n) => t === r.samples[n] && e.values[n] === r.values[n] && e.step[n] === r.step[n]);
	});
}
//#endregion
//#region src/music/musicEffectPlan.ts
var wo = Object.freeze({
	steady: {
		worklets: 16,
		stateful: 64,
		bytes: 8 * 1024 ** 2,
		grains: 192,
		work: 4096
	},
	overlap: {
		worklets: 24,
		stateful: 96,
		bytes: 12 * 1024 ** 2,
		grains: 256,
		work: 6144
	}
});
function To(e, t) {
	let n = {
		worklets: 0,
		stateful: 0,
		bytes: 0,
		grains: 0,
		work: 0
	};
	for (let { inserts: r } of e) for (let { ir: e } of r) {
		let { statefulParts: r, delaySeconds: i, workPerSample: a } = e.budget;
		n.worklets++, n.stateful += r, n.bytes += i ? 8 * (Math.ceil(i * t) + r) : 0;
		for (let r of e.budget.modDelaySeconds ?? []) n.bytes += uo(r, t) * 8;
		for (let r of e.budget.granular ?? []) n.grains += r.grains, n.bytes += za(r, t).bytes;
		n.work += a;
	}
	return n;
}
function Eo(e, t, n) {
	let r = 0, i = 0, a = 0;
	for (let t of e) for (let { ir: e, automation: n } of t.inserts) {
		if (!n) continue;
		let t = So(e, n);
		r += n.tracks.length, i += t.leaves, a += t.bytes;
	}
	if (!r) return;
	let o = Math.min(128, Math.floor(6144e3 / t)), s = (n === "steady" ? 16 : 24) * 8192 * 25;
	if (r > o || i > o || a > s) return `Effect automation ${n} budget exceeded: tracks ${r}/${o}, leaves ${i}/${o}, bytes ${a}/${s}. Reduce tracks, expression inputs or keys.`;
}
function Do(e, t, n) {
	let r = Array.isArray(e) ? e : [...e], i = To(r, t), a = wo[n];
	for (let e of Object.keys(a)) if (i[e] > a[e]) return `Music Effect ${n === "overlap" ? "Apply overlap" : "playback"} budget exceeded for ${e} (${i[e]} / ${a[e]}).`;
	return Eo(r, t, n);
}
var Oo = /* @__PURE__ */ new WeakMap();
function ko(e) {
	let t = Oo.get(e);
	return t === void 0 && (t = JSON.stringify(e, (e, t) => {
		if (!t || typeof t != "object" || Array.isArray(t)) return t;
		let n = t;
		return Object.fromEntries(Object.keys(n).sort().map((e) => [e, n[e]]));
	}), Oo.set(e, t)), t;
}
function Ao(e, t) {
	return e.length === t.length && e.every((e, n) => e.id === t[n].id && e.effectId === t[n].effectId && (e.ir === t[n].ir || ko(e.ir) === ko(t[n].ir)));
}
function jo(e, t, n = 48e3) {
	let r = [];
	return {
		layers: (e?.effectLayers ?? []).map(({ name: i, route: a, inserts: o }) => ({
			name: i,
			route: a,
			inserts: o.flatMap((a) => {
				let o = e?.effects?.get(a.effectId), s = o && t(o.id), c = `Music Layer ${p(i)}, Effect ${p(o?.name ?? a.effectId)}`;
				(!o || s?.error) && r.push({
					key: a.id,
					code: "effect-compile",
					...s?.applied && { previousActive: !0 },
					message: `${c}. ${s?.error ?? "Effect asset is missing."} ${s?.applied ? "The previous version remains active." : "The insert passes audio through."}`
				});
				let l = s?.applied;
				if (!l) return [];
				let { ir: u } = l, d;
				try {
					d = Object.fromEntries(go(u.params, a.values));
				} catch (e) {
					d = Object.fromEntries(go(u.params, a.values, !0)), r.push({
						key: a.id,
						code: "effect-values",
						message: `${c}. ${e.message} Invalid values use defaults.`
					});
				}
				let f = bo(a, u, e.fps, n, (e) => r.push({
					key: a.id,
					code: "effect-automation",
					message: `${c}. ${e}`
				}));
				return [{
					id: a.id,
					effectId: a.effectId,
					...l,
					...f && { automation: f },
					bypass: a.bypass === !0,
					values: d
				}];
			})
		})),
		issues: r
	};
}
function Mo(e, t) {
	let n, r = 0, i = null, a = /* @__PURE__ */ new Map(), o = 0, s, c = !1, l = () => {
		s = void 0, t();
	}, u = (e) => !e.candidate && (!e.error || e.retry !== void 0) && e.applied?.source !== e.asset.source;
	function d(e) {
		e.pending?.abort(), e.pending = void 0, e.retry !== void 0 && (clearTimeout(e.retry), e.retry = void 0, e.error = void 0);
	}
	function f() {
		let t = [...a.values()].filter((e) => e.pending).length;
		if (!c) for (let e of a.values()) {
			if (t >= 2) break;
			e.pending || e.retry !== void 0 || !u(e) || (m(e), t++);
		}
		t || e.releaseIdle?.();
	}
	function p(e, t, n) {
		if (!(t.signal.aborted || a.get(e.asset.id) !== e)) {
			if (e.pending = void 0, n.ok) e.candidate = {
				ir: n.ir,
				source: e.asset.source
			};
			else {
				let t = n.diagnostic;
				e.error = t.phase === "worker" ? t.message : `Line ${t.line}, column ${t.column}. ${t.message}`;
				let r = t.phase === "worker" ? Hi(t.code, ++e.failures) : void 0;
				r === void 0 ? t.phase === "worker" && Hi(t.code, 1) !== void 0 && (e.error = `Temporary Effect compiler errors persisted after retries. ${t.message}`) : e.retry = setTimeout(() => {
					a.get(e.asset.id) === e && e.retry !== void 0 && (e.retry = void 0, e.error = void 0, f(), l());
				}, r);
			}
			f(), l();
		}
	}
	function m(t) {
		let n = t.pending = new AbortController(), { id: i, source: a } = t.asset;
		e.compile({
			projectGeneration: r,
			effectId: i,
			source: a,
			signal: n.signal
		}).then((e) => p(t, n, e), () => p(t, n, {
			ok: !1,
			diagnostic: {
				phase: "worker",
				code: "worker-unavailable",
				message: "Effect compilation failed.",
				line: 1,
				column: 1,
				endLine: 1,
				endColumn: 2
			}
		}));
	}
	function h(t) {
		let o = JSON.stringify([t.generation, t.id]);
		if (o !== n) {
			for (let e of a.values()) d(e);
			e.reset(++r), e.releaseIdle?.(), a.clear(), n = o;
		}
		i = t;
		let c = t.effects;
		for (let [e, t] of a) c?.has(e) || (d(t), a.delete(e));
		for (let [e, t] of c ?? []) {
			let n = a.get(e);
			if (n?.asset.source === t.source) continue;
			n && d(n);
			let r = {
				asset: t,
				applied: n?.applied,
				failures: 0
			};
			a.set(e, r);
		}
		f(), s = void 0;
	}
	return {
		update: h,
		prepare() {
			return ![...a.values()].some((e) => !e.applied && u(e));
		},
		read(e = 48e3) {
			return e !== o && (o = e, s = void 0), s ??= jo(i, (e) => {
				let t = a.get(e);
				return t && {
					applied: t.candidate ?? t.applied,
					error: t.error
				};
			}, e);
		},
		markApplied(e) {
			for (let { inserts: t } of e) for (let e of t) {
				let t = a.get(e.effectId);
				!t || t.applied?.ir === e.ir || (t.applied = {
					ir: e.ir,
					source: e.source
				}, s = void 0);
			}
		},
		setPaused(e) {
			if (c !== e) {
				if (c = e, e) for (let e of a.values()) d(e);
				s = void 0, f();
			}
		},
		dispose() {
			for (let e of a.values()) d(e);
			e.dispose(), a.clear(), i = null, s = void 0;
		}
	};
}
2 * Math.PI, 2 * Math.PI;
var No = .012, Po = .03, Fo = "macroflush-effect-v1";
//#endregion
//#region src/music/liveMusicEffects.ts
function Io(e, t) {
	let n = Math.round(e.frame / e.fps * e.sampleRate) + Math.floor((t - e.sample) * e.speed);
	if (!Number.isSafeInteger(n) || n < 0) throw Error("Music Effect time exceeds the safe sample range.");
	return n;
}
function Lo(e, t, n, r, i, a) {
	let o = vn(r, a);
	e.cancelScheduledValues(o), e.setValueAtTime(t, o), i > r ? e.linearRampToValueAtTime(n, vn(i, a)) : e.setValueAtTime(n, o);
}
function Ro(e, t) {
	return Object.keys(e).length === Object.keys(t).length && Object.keys(e).every((n) => e[n] === t[n]);
}
var zo = 256;
function Bo(e, t, n, r, i, a, o, s) {
	let { sampleRate: c } = t, l = (e) => vn(e, c), u = [], d = [], f = /* @__PURE__ */ new Set(), p = [], m = e.input, h = !1, g = -1, _ = (e) => (u.push(e), e), v = _(t.createGain()), y = () => {
		if (!h) {
			h = !0;
			for (let e of f) o.clearIssue?.(e);
			for (let e of d) try {
				e();
			} catch {}
			for (let e of u) e.disconnect();
		}
	};
	function b(t, n) {
		t.connect(n), t === e.input && d.push(() => t.disconnect(n));
	}
	try {
		for (let e of n.inserts) {
			let u, g = `Music Layer "${n.name}", Effect insert "${e.id}"`, v = (t, n) => {
				let r = `branch-${o.branch}:${e.id}`;
				f.add(r), o.issue({
					key: r,
					code: t,
					message: `${g}. ${n}`
				});
			};
			try {
				u = s(t, Fo, {
					numberOfInputs: 1,
					numberOfOutputs: 1,
					outputChannelCount: [2],
					channelCount: 2,
					channelCountMode: "explicit",
					channelInterpretation: "discrete",
					processorOptions: {
						ir: e.ir,
						...e.automation && { automation: e.automation },
						startFrame: i,
						startSample: Io(r, i),
						...r.speed !== 1 && { automationOffset: i - r.sample },
						compositionStep: r.speed,
						values: e.values,
						live: !0,
						fadeDelayIn: a > 0
					}
				});
				let n = u.parameters.get("gate"), o = u.parameters.get("finish");
				if (!n || !o) throw Error("Effect gate parameters unavailable.");
				n.setValueAtTime(1, l(i));
				let f = _(t.createGain()), g = _(t.createGain()), y = _(t.createGain());
				_(u), f.gain.value = Number(e.bypass), g.gain.value = 1 - f.gain.value;
				let x = e.automation, S = 0, C = e.bypass, w = e.values, T = !1, E = {
					from: Number(C),
					to: Number(C),
					start: i,
					end: i
				};
				function D(e, t) {
					if (e === C) return;
					let { from: n, to: r, start: i, end: a } = E, o = t >= a ? r : t <= i ? n : n + (r - n) * (t - i) / (a - i), s = t + Math.max(1, Math.round(c * No));
					E = {
						from: o,
						to: Number(e),
						start: t,
						end: s
					};
					for (let [n, r, u] of [[
						f.gain,
						o,
						Number(e)
					], [
						g.gain,
						1 - o,
						Number(!e)
					]]) typeof n.cancelAndHoldAtTime == "function" && i !== a ? (n.cancelAndHoldAtTime(l(t)), n.setValueAtTime(r, l(t)), n.linearRampToValueAtTime(u, l(s))) : Lo(n, r, u, t, s, c);
					C = e;
				}
				let O = u, k = (e) => {
					h || T || (T = !0, D(!0, Math.ceil(t.currentTime * c) + zo), v(e, "AudioWorklet processing failed. This insert now passes audio through."));
				};
				O.onprocessorerror = () => k("effect-processor-error"), O.port.onmessage = ({ data: e }) => {
					h || typeof e?.code != "string" || (e.code === "effect-invalid-automation" ? v(e.code, "The automation update was rejected.") : e.code === "effect-invalid-values" ? v(e.code, "The parameter update was rejected.") : [
						"effect-invalid-output",
						"effect-invalid-options",
						"effect-non-finite"
					].includes(e.code) && k(e.code));
				}, d.push(() => {
					O.onprocessorerror = null, O.port.onmessage = null;
					try {
						O.port.postMessage({ type: "dispose" });
					} finally {
						O.port.close();
					}
				}), b(m, f), b(m, O), f.connect(y), O.connect(g), g.connect(y), m = y, p.push({
					update(e, t) {
						T || (D(e.bypass, t), Co(x, e.automation) || O.port.postMessage({
							type: "automation",
							generation: ++S,
							plan: e.automation
						}), x = e.automation, Ro(w, e.values) || (O.port.postMessage({
							type: "values",
							values: e.values
						}), w = e.values));
					},
					reset(e) {
						T || O.port.postMessage({
							type: "reset",
							at: e.sample,
							startSample: Io(e, e.sample)
						});
					},
					finish(e) {
						o.setValueAtTime(1, l(e));
					}
				});
			} catch {
				u?.port.close(), u?.disconnect(), v("effect-worklet-unavailable", "AudioWorklet could not be created. This insert passes audio through."), p.push({
					update() {},
					reset() {},
					finish() {}
				});
			}
		}
		v.gain.value = 0, Lo(v.gain, +!a, 1, i, i + a, c), b(m, v), v.connect(e.output);
	} catch (e) {
		throw y(), e;
	}
	let x;
	return {
		layer: n,
		start: i,
		update(e, t) {
			this.layer = e;
			for (let [n, r] of e.inserts.entries()) p[n].update(r, t + zo);
		},
		reset(e) {
			if (!(g === e.sample || i >= e.sample || x !== void 0 && x <= e.sample)) {
				g = e.sample;
				for (let t of p) t.reset(e);
			}
		},
		finish(e, t = 0) {
			if (!(x !== void 0 && x <= e + t)) {
				x = e + t, Lo(v.gain, +!!t, 0, e, x, c);
				for (let e of p) e.finish(x);
			}
		},
		dispose: y
	};
}
function Vo(e) {
	let t = /* @__PURE__ */ new Map(), n = !1, r = 0, i = null, a, o, s, c = 0, l = e.makeWorklet ?? ((e, t, n) => new AudioWorkletNode(e, t, n));
	function u() {
		for (let e of t.values()) e.old?.chain.dispose(), e.current.dispose(), e.owner.dispose();
		t.clear(), n = !1, r = 0, i = null, a = void 0, o = s = void 0;
	}
	function d(t) {
		a && t >= a.at && (e.applied(a.layers), a = void 0);
	}
	function f(u) {
		let { context: f, section: p, now: m, successor: h, mixer: g, worklet: _ } = u, v = f.sampleRate;
		if (!t.size && !u.layers.length) {
			o && e.clearIssue?.("steady-budget"), s && e.clearIssue?.("overlap-budget"), o = s = void 0, n = !0;
			return;
		}
		d(m);
		for (let [e, n] of t) n.old && m >= n.old.until && (n.old.chain.dispose(), n.old = void 0), n.remove !== void 0 && m >= n.remove && (n.current.dispose(), n.owner.dispose(), t.delete(e));
		let y = _ === "ready" ? u.layers.filter((e) => e.inserts.length) : [], b = new Map(y.map((e) => [e.route.id, e])), x = [...t.values()].flatMap((e) => e.old ? [e.old.chain.layer] : []), S = [...t].map(([e, t]) => {
			let n = b.get(e);
			return n && Ao(t.current.layer.inserts, n.inserts) ? n : t.current.layer;
		}), C = Do(u.layers, v, "steady") ?? Eo([...S, ...x], v, x.length ? "overlap" : "steady"), w = C && `${C} ${t.size ? "The applied inserts remain active. Value and bypass changes are deferred until the configuration is within budget." : "The inserts pass audio through."}`;
		w !== o && (e.clearIssue?.("steady-budget"), w && e.issue({
			key: "steady-budget",
			code: "effect-budget",
			message: w
		}), o = w), _ === "error" && u.layers.some((e) => e.inserts.length) && e.issue({
			key: "worklet-load",
			code: "effect-worklet-unavailable",
			message: "Music Effect AudioWorklets are unavailable. Inserts pass audio through."
		});
		for (let [e, n] of t) {
			let t = b.get(e);
			t && (n.owner.update(t.route), !C && Ao(n.current.layer.inserts, t.inserts) && n.current.update(t, m));
		}
		let T = !C && (y.some((e) => !t.has(e.route.id) || !Ao(e.inserts, t.get(e.route.id).current.layer.inserts)) || [...t].some(([e, t]) => !b.has(e) && t.remove === void 0));
		if (T || (i = null, s && e.clearIssue?.("overlap-budget"), s = void 0), T && !n && m < p.end) {
			let e = Math.max(p.anchor.sample, m + zo);
			e < p.end ? D(y, e, 0) : h && D(y, h.sample, 0);
		} else if (T && m >= r) {
			if (i ??= u.boundary(), i && i.sample < m + 128 && (i = u.boundary()), i && i.sample <= m + Math.ceil(v * .12) && (i.sample < p.end || i.sample === h?.sample)) {
				let n = Math.max(1, Math.round(v * Po)), r = Do([...y, ...[...t].flatMap(([e, t]) => {
					let n = b.get(e);
					return n && Ao(n.inserts, t.current.layer.inserts) ? [] : [t.current.layer];
				})], v, "overlap");
				r ? (s !== r && e.issue({
					key: "overlap-budget",
					code: "effect-budget",
					message: r
				}), s = r) : (s && e.clearIssue?.("overlap-budget"), s = void 0, D(y, i.sample, n)), i = null;
			} else i && i.sample >= p.end && p.wrapFrame === null && (i = null);
		}
		for (let e of t.values()) h ? (e.old?.chain.reset(h), e.current.reset(h)) : p.wrapFrame === null && (e.old?.chain.finish(p.end), e.current.finish(p.end));
		n = !0;
		function E(t, n, r, i, a) {
			return Bo(t, f, n, r, i, a, {
				...e,
				branch: ++c
			}, l);
		}
		function D(e, n, i) {
			let o = h && n >= h.sample ? h : p.anchor;
			for (let r of e) {
				let e = r.route.id, a = t.get(e);
				if (a && Ao(r.inserts, a.current.layer.inserts)) continue;
				let s = a?.owner ?? g().retainLayer(r.route), c;
				try {
					!a && i && (c = E(s, {
						...r,
						inserts: []
					}, o, m, 0));
					let l = a?.current ?? c, u = E(s, r, o, n, i);
					l?.finish(n, i), t.set(e, {
						owner: s,
						current: u,
						...l && { old: {
							chain: l,
							until: n + i
						} }
					});
				} catch (e) {
					throw c?.dispose(), a || s.dispose(), e;
				}
			}
			for (let [e, r] of t) if (!b.has(e) && r.remove === void 0) {
				let a = E(r.owner, {
					...r.current.layer,
					inserts: []
				}, o, n, i);
				r.current.finish(n, i), t.set(e, {
					owner: r.owner,
					current: a,
					old: {
						chain: r.current,
						until: n + i
					},
					remove: n + i
				});
			}
			a = {
				at: n,
				layers: e
			}, r = n + i;
		}
	}
	return {
		advance: d,
		sync: f,
		reset: u
	};
}
//#endregion
//#region src/music/audioEngine.ts
var Ho = 25, Uo = .4, Wo = .08, Go = .025, Ko = 400, qo = 5, Jo = 5e3, Yo = 1e3, Xo = 128, Zo = [100, 250], Qo = 256, $o = ye.active + ye.retiring, es = 64, ts = /* @__PURE__ */ new Set([
	"click",
	"pointerdown",
	"pointerup",
	"mousedown",
	"touchend",
	"keydown",
	"keyup"
]);
function ns(e) {
	return e instanceof Event && e.isTrusted && ts.has(e.type) && (typeof navigator > "u" || !navigator.userActivation || navigator.userActivation.isActive);
}
function rs(t) {
	let n = null, r = null, i = !1, a = !1, s, c = null, l = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), g, v = null, y = null, C = null, w = null, T = null, E = 1, D = "idle", O = "idle", k = null, A = gn, j = null, M = null, N = null, P, F = !1, ie = !1, I = 0, L = 0, ae, oe, se = 0, R = null, ce = !1, le = /* @__PURE__ */ new Set(), ue = !1, de = -1, fe = 0, pe = null, me = !1, he = null, ge = null, _e = !1, z = ba, ve = /* @__PURE__ */ new Set(), Se = /* @__PURE__ */ new Map(), Oe = /* @__PURE__ */ new Map(), Ae = [], B = t.effectCompiler && Mo(t.effectCompiler, () => queueMicrotask($)), je = B && Vo({
		issue(e) {
			!Oe.has(e.key) && Oe.size >= es && Oe.delete(Oe.keys().next().value), Oe.set(e.key, e);
		},
		clearIssue(e) {
			Oe.delete(e);
		},
		applied: B.markApplied
	}), Me = /* @__PURE__ */ new Map(), V = null, H = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map(), Pe = /* @__PURE__ */ new Set(), Fe = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new Set(), Le = !1, Re = 0, ze = /* @__PURE__ */ new WeakMap(), Be = Ma(() => $(), t.createPlanningWorker, (e) => {
		Z("instrument-curve-worker", e);
	}), Ve = bt(), He = un(), Ue = {}, We = /* @__PURE__ */ new Map(), Ge = /* @__PURE__ */ new Map();
	function Ke(e, t) {
		let n = e.get(t);
		return n || e.set(t, n = {}), n;
	}
	let qe, Je = [], Ye = t.editorSampleInterpolation, Xe = Ye && !t.samplePreparationScope ? Ut() : void 0, Ze = t.samplePreparationScope ?? Xe, W = Ye && Ze ? Pn(Ze, (e, { consumer: t, placementId: n }, r) => {
		lt(e, t, n, r), X();
	}) : void 0, Qe = (e) => Ye?.enabledInstrumentIds.has(e) === !0, $e = Ye?.now ?? (() => performance.now()), et = 0, tt = /* @__PURE__ */ new Map(), G, K, nt, it = !1, q = In(() => $(), Ze), J = oa(t.compiler, (e) => {
		e && v && st(v, e), e && Nn(), X(), R?.readinessDeadline != null && queueMicrotask($);
	}, Dt), ot = ha({
		output: () => v && y ? {
			context: v,
			destination: y
		} : null,
		patch: J.getCurrentPatch,
		worklet: () => O,
		timelinePlans: () => U.keys(),
		onReservationBudgetExceeded(e, t) {
			Z("worklet-reservation-budget", `Instrument "${Q(e)?.name ?? e}" audition could not fit in the AudioWorklet reservation budget.`, t ? {
				clipId: t,
				occurrence: 0,
				scoreId: "",
				noteId: ""
			} : void 0, 1, e);
		},
		onChanged() {
			_e = !0, X();
		}
	});
	function st(e, t) {
		try {
			Fr(e, t);
		} catch {}
	}
	function Y() {
		return v ? Math.round(v.currentTime * v.sampleRate) : 0;
	}
	function X() {
		if (F) return;
		Ae = [...B?.read(v?.sampleRate).issues ?? [], ...Oe.values()].slice(-64).map(({ key: e, code: t, message: n, previousActive: i }) => {
			let a = JSON.stringify(t === "effect-automation" ? [
				e,
				t,
				n
			] : [e, t]);
			return Ae.find((e) => e.key === a && e.message === n && e.previousActive === i) ?? {
				key: a,
				code: t,
				message: n,
				...i && { previousActive: i },
				count: 1,
				lastFrame: r?.frame ?? null,
				instrumentId: null,
				placementId: null,
				noteId: null
			};
		});
		let e = Y(), t = J.getStatuses(), i = [
			...Se.values(),
			...tt.values(),
			...Ae
		], a = n?.id ?? null, o = n?.generation ?? null, s = v?.sampleRate ?? null, c = [], l = 0, u = 0, d = 0;
		for (let t of U.values()) {
			if (t.plan.startSample > e || t.endSample <= e || (t.releaseSample <= e ? u++ : l++, (t.plan.rawWork !== null || (t.plan.worklets?.raw ?? 0) > 0) && d++, t.compositionId !== a || t.documentGeneration !== o)) continue;
			let { revision: n } = t;
			c.some((e) => e.clipId === n.clipId && e.instrumentId === n.instrumentId && e.patchDigest === n.patchDigest) || c.push(n);
		}
		let f = z.instrumentVoiceRevisions, p = f.length === c.length && c.every((e, t) => e.clipId === f[t].clipId && e.instrumentId === f[t].instrumentId && e.patchDigest === f[t].patchDigest), m = q.readReasons(), h = z.sampleReasons ?? {}, g = Object.keys(m), _ = g.length === Object.keys(h).length && g.every((e) => Object.prototype.hasOwnProperty.call(h, e) && m[e] === h[e]), y = q.readStates(), b = z.samplePreparation ?? [], x = y.length === b.length && y.every((e, t) => {
			let n = b[t];
			return e.instrumentId === n.instrumentId && e.assetId === n.assetId && e.zoneId === n.zoneId && e.phase === n.phase && e.error?.code === n.error?.code && e.error?.message === n.error?.message;
		}), S = R !== null || G !== void 0, C = ot.getCounts();
		if (!(a === z.compositionId && o === z.documentGeneration && S === z.starting && nt === z.sampleInterpolationProgress && pe === z.startCancellation && s === z.sampleRate && D === z.context && O === z.worklet && C.active === z.audition.active && C.pending === z.audition.pending && l === z.voices.active && u === z.voices.retiring && d === z.voices.raw && I === z.voices.skipped && _ && x && p && t.length === z.instruments.length && t.every((e, t) => e === z.instruments[t]) && i.length === z.diagnostics.length && i.every((e, t) => e === z.diagnostics[t]))) {
			z = {
				compositionId: a,
				documentGeneration: o,
				starting: S,
				startCancellation: pe,
				sampleRate: s,
				context: D,
				worklet: O,
				voices: {
					active: l,
					retiring: u,
					raw: d,
					skipped: I
				},
				instruments: t,
				sampleReasons: _ ? z.sampleReasons : m,
				samplePreparation: x ? z.samplePreparation : y,
				instrumentVoiceRevisions: p ? f : c,
				diagnostics: i,
				audition: C,
				...nt && { sampleInterpolationProgress: nt }
			};
			for (let e of ve) try {
				e();
			} catch {}
		}
	}
	function Z(e, t, i, a = 1, o) {
		let s = i?.clipId ?? null, c = i?.noteId || null, l = JSON.stringify([
			e,
			s,
			c,
			o
		]), u = Se.get(l);
		!u && Se.size >= es && Se.delete(Se.keys().next().value), Se.set(l, {
			code: e,
			message: t,
			count: (u?.count ?? 0) + a,
			lastFrame: r?.frame ?? null,
			instrumentId: o ?? n?.placements.find((e) => e.clip.id === s)?.clip.instrumentId ?? null,
			placementId: s,
			noteId: c
		});
	}
	function lt(e, t, n, i) {
		let a = JSON.stringify([
			et,
			t,
			e.code,
			e.reason,
			e.instrumentId,
			e.assetId,
			e.zoneId,
			e.attack?.placementId ?? n,
			e.attack?.pitch ?? i
		]), o = tt.get(a);
		!o && tt.size >= es && tt.delete(tt.keys().next().value), tt.set(a, {
			key: a,
			code: e.code,
			message: o?.message ?? e.message,
			count: (o?.count ?? 0) + 1,
			lastFrame: r?.frame ?? null,
			instrumentId: e.instrumentId ?? null,
			placementId: e.attack?.placementId ?? n ?? null,
			noteId: o?.noteId ?? e.attack?.noteId ?? null
		});
	}
	function ut(e, t, n, r, i) {
		return W.resolve(e, t, n, {
			consumer: r,
			placementId: i
		}, (e) => lt(e, r, i, n));
	}
	function ft(t, n, r, i, a) {
		let o = e(t) ? t.sample.zones : [], s = o.length > 0 && (n < Math.min(...o.map((e) => e.noteLow)) || n > Math.max(...o.map((e) => e.noteHigh)));
		lt({
			code: s ? "sample-interpolation-range" : "sample-zone-unassigned",
			reason: s ? "key-range" : "zone-unassigned",
			instrumentId: t.id,
			message: `Instrument ${p(t.name)}: no Sample Zone covers MIDI note ${n} at velocity ${r}.`
		}, i, a, n);
	}
	function pt(e, t = !1) {
		let n = U.get(e);
		if (n) {
			U.delete(e), Pe.delete(e), Fe.delete(e), N?.cancel(e, t);
			try {
				n.graph.dispose();
			} catch {
				Z("instrument-graph-dispose", "An Instrument voice could not cleanly disconnect.", e.identity);
			} finally {
				mt(n.releaseInput, e.identity);
			}
		}
	}
	function mt(e, t) {
		try {
			e();
		} catch {
			Z("instrument-graph-dispose", "An Instrument mix input could not cleanly disconnect.", t);
		}
	}
	function xt(e, t, n) {
		let r = Math.min(n, e.endSample), i = r <= Y();
		if (e.plan.startSample >= r || i) {
			let t = i && e.plan.startSample <= r;
			t && N?.trackWorkletEnd(e.plan, r), pt(e.plan, t);
			return;
		}
		r >= e.endSample || (e.graph.cut(t, r), e.releaseSample = Math.min(e.releaseSample, t), e.endSample = r, N?.trackWorkletEnd(e.plan, r));
	}
	function St() {
		let e = [...U.keys()].find((e) => e.seekCarry !== void 0 && !Pe.has(e));
		if (!e || !v) return;
		let t = [...U.values()].filter(({ plan: t }) => t.identity === e.identity && !Pe.has(t));
		if (Pe.size + t.length > $o) return;
		let n = Math.ceil(v.currentTime * v.sampleRate) + Xo;
		for (let e of t) {
			if (e.plan.startSample >= n) {
				pt(e.plan);
				continue;
			}
			xt(e, n, n + be(v.sampleRate)), U.has(e.plan) && (N?.fadeSeekCarry(e.plan, e.endSample), Pe.add(e.plan));
		}
	}
	function Tt() {
		tr();
		let e = Y(), t = be(v?.sampleRate ?? 0);
		L = e;
		let n = 0;
		for (let r of U.values()) xt(r, e, r.plan.startSample <= e && n < ye.retiring ? e + t : e), U.has(r.plan) && (r.releaseSample = Math.min(r.releaseSample, e), Fe.has(r.plan) || (L = Math.max(L, r.endSample)), n++);
		j = null, M = null, N = v ? Ne(t, Ce(v.sampleRate)) : null;
		for (let e of U.values()) N?.trackWorkletEnd(e.plan, e.endSample);
	}
	function Et(e, t) {
		return e.frame + (t - e.sample) / e.sampleRate * e.fps * e.speed;
	}
	function Dt(e) {
		return !r?.playing || r.speed <= 0 || !j || !n || !v || !n.placements.some((t) => t.clip.instrumentId === e) ? null : Ot(Math.max(j.cursor, M?.cursor ?? 0, Y()));
	}
	function Ot(e) {
		if (!j || !n) return null;
		let t = n.fps * 60 / n.bpm, r = j;
		for (let n = 0; n < 3 && r; n++) {
			let i = r.clock.anchor, a = Math.max(e, i.sample), o = Math.ceil((Et(i, a) + 1e-6) / t) * t, s = Sn(i, o / i.fps);
			if (s >= e && s < r.end) return {
				frame: o,
				sample: s
			};
			if (r.wrapFrame === null) return {
				frame: Et(i, r.end),
				sample: Math.max(e, r.end)
			};
			if (n > 0 && r.end >= e) return {
				frame: r.wrapFrame,
				sample: r.end
			};
			r = kt({
				generation: r.clock.generation + 1,
				anchor: {
					...i,
					sample: r.end,
					frame: r.wrapFrame
				}
			});
		}
		return null;
	}
	function kt(e) {
		if (!n || !r || !e.anchor) return null;
		let t = e.anchor, i = hn(n, t.frame, r.loopRange), a = Sn(t, i.endFrame / t.fps);
		return a <= t.sample ? null : {
			clock: e,
			end: a,
			endFrame: i.endFrame,
			cursor: t.sample,
			wrapFrame: i.wrapFrame,
			placements: /* @__PURE__ */ new Map(),
			automation: /* @__PURE__ */ new WeakMap(),
			repairs: /* @__PURE__ */ new Map()
		};
	}
	function At(e, t = !1) {
		if (e === A) return;
		let n = t ? N?.readWorkletEnds() : void 0;
		if (Tt(), A = e, j = kt(A), j && t) {
			j.recoverSeek = !0;
			for (let [e, t] of n ?? []) U.has(e) || N?.trackWorkletEnd(e, t);
		}
	}
	function jt(t, r) {
		let i = n;
		if (!i || t.speed <= 0) return !1;
		let a = t.frame + Go * t.fps * t.speed;
		return i.placements.some((n) => {
			let { clip: o } = n;
			if (!fn(n, i.durationFrames) || o.outFrame <= t.frame || o.inFrame > a) return !1;
			if (q.hasReady(o.instrumentId)) return !0;
			let s = Q(o.instrumentId);
			if (s && m(s) && e(s)) return !0;
			let c = J.getPatch(o.instrumentId, r);
			return !!(c && (O === "ready" || !c.nodes.some(ne)));
		});
	}
	function Mt(e, t = 0, i = !1) {
		if (!r) return;
		e === "play" ? k = null : e !== "tick" && e !== "dispose" && (k = {
			at: performance.now(),
			reason: e
		});
		let a = v?.state === "running" && (!me || !B || !n?.effectLayers?.length) && (n?.placements.length || B && n?.effectLayers?.length || Ie.size) ? v : null, o = a && !t ? Math.max(256, be(a.sampleRate) + 1) / a.sampleRate : t, s = a && r.playing && (e !== "tick" || !A.anchor) && jt(r, Y()) ? Go : 0, c = a && n?.placements.some(({ clip: e }) => hr(e.automation?.tracks)) ? Wo : 0, l = Math.max(o, s, c);
		try {
			At(xn(A, {
				...r,
				audio: a,
				leadSeconds: l
			}, e), i);
		} catch {
			A = {
				generation: A.generation,
				anchor: null
			}, Tt(), Z("invalid-instrument-timing", "Music playback timing is out of range.");
		}
	}
	function Nt() {
		for (let e of le) e();
		le.clear(), de = -1;
	}
	function Pt(e, t) {
		if (!(!v || !y)) try {
			let n = ca(v, y, e, t, () => le.delete(n));
			le.add(n);
		} catch {}
	}
	function Ft(e) {
		let t = j?.clock.anchor;
		if (!ue || !n || !j || !t || t.speed !== 1) return;
		let r = 60 / n.bpm;
		de !== j.clock.generation && (de = j.clock.generation, fe = Math.ceil((t.frame / t.fps + Math.max(0, e - t.sample) / t.sampleRate) / r));
		let i = Math.min(j.end, e + Math.ceil(t.sampleRate * .12)), a = t.frame / t.fps + (e + Xo - t.sample) / t.sampleRate;
		fe = Math.max(fe, Math.ceil(a / r));
		for (let n = 0; n < 16; n++) {
			let n = Sn(t, fe * r);
			if (n >= i) break;
			n >= e + Xo && Pt(n, fe % 4 == 0), fe++;
		}
	}
	function It(e, t = "failed") {
		if ((R || ce || G) && (pe = e), G) {
			let e = G;
			G = void 0, e.controller.abort(), e.result?.release(), nt = void 0, t && e.playerVisit?.(t);
		}
		R?.countIn && Nt(), R = null, ce = !1;
	}
	function Lt(e, t, i = !1, o = !0) {
		if (F) return;
		if (G && (t === "tick" || G.revisit && t === "pause" && e.frame === r?.frame && e.fps === r.fps && e.speed === r.speed && e.loopRange?.startFrame === r.loopRange?.startFrame && e.loopRange?.endFrame === r.loopRange?.endFrame)) {
			$();
			return;
		}
		if (G && t !== "tick" && (It(t), e = {
			...e,
			playing: !1
		}), !e.playing && K && t !== "tick" && (K(), K = void 0), (R || ce) && r && (t === "tick" || t === "seek" && e.frame === r.frame && e.fps === r.fps && e.speed === r.speed && e.loopRange?.startFrame === r.loopRange?.startFrame && e.loopRange?.endFrame === r.loopRange?.endFrame)) return;
		let c = i && t === "seek" && n?.sampleSeekMode === "resume-loop" && !me && !R && !ce && !!A.anchor && r?.playing && e.playing && r.speed === 1 && e.speed === 1 && e.fps === r.fps && e.loopRange?.startFrame === r.loopRange?.startFrame && e.loopRange?.endFrame === r.loopRange?.endFrame;
		if (t !== "tick" && t !== "play" && (W?.cancelTrialRequests(), zn()), t === "play" && (pe = null), t !== "tick" && (s = t === "play" && e.playing && !r?.playing && a ? performance.now() + Ko : void 0), r = e, t !== "tick" && Nn(), t !== "tick" && t !== "play" && Nt(), !v && n?.placements.length && e.playing && D === "idle" && (D = "awaiting-activation"), (!e.playing || e.speed <= 0 || t !== "tick" && t !== "wrap" && t !== "play") && J.advance(null), t === "tick" && e.playing && j && Y() >= j.end && e.frame >= j.endFrame) Mt("bounds");
		else if (t === "play" && ce && A.anchor?.frame === e.frame) ce = !1;
		else if (t === "wrap" && M?.clock.anchor && Y() < M.end && e.frame >= M.clock.anchor.frame && e.frame <= Math.floor(Et(M.clock.anchor, Y())) + 1) k = {
			at: performance.now(),
			reason: "wrap"
		}, A = M.clock, j = M, M = null;
		else {
			t !== "tick" && It(t);
			let e = A;
			if (Mt(t, 0, c), t === "tick" && e === A) return;
		}
		o && $();
	}
	function Rt() {
		if (v?.state === "closed") {
			tr(), W?.update(null, n?.sampleSources), ot.stopAll("unavailable"), v.removeEventListener("statechange", Vt), v.removeEventListener("sinkchange", Bt);
			for (let e of U.keys()) pt(e);
			Me.clear(), V = null, zt(), v = null, Ve.stopAll("unavailable", !0), q.clear(), O = "idle", se = 0, clearTimeout(oe), ie = !1;
		}
		if (!(v || F)) try {
			v = t.createContext(), W?.update(v, n?.sampleSources), T = ga(v), t.masterGain && (w = v.createGain(), w.gain.value = E);
			let e = n?.musicMasterGain ?? 1;
			(!w || e !== 1) && (C = v.createGain(), C.gain.value = e, C.connect(T)), w?.connect(C ?? T), y = w ?? C ?? T, T.connect(v.destination), v.addEventListener("statechange", Vt), v.addEventListener("sinkchange", Bt), D = v.state === "running" ? "running" : "awaiting-activation";
		} catch {
			D = "unavailable", Z("audio-unavailable", "The audio output could not be opened."), zt(), v && v.close().catch(() => void 0), v = null, W?.update(null, n?.sampleSources);
		}
	}
	function zt() {
		w?.disconnect(), C?.disconnect(), C = null, T?.disconnect(), w = null, T = null, y = null;
	}
	function Bt() {
		G && It("output", "retry"), R?.countIn && r && Lt({
			...r,
			playing: !1
		}, "output"), Nt(), J.advance(null), Mt("output"), $();
	}
	function Vt() {
		if (!v || F) return;
		v.state === "running" ? tn() : (Ve.stopAll("unavailable", !0), v.state === "closed" && q.clear());
		let e = v.state === "running" ? "running" : v.state === "closed" ? "unavailable" : D === "running" ? "suspended" : D;
		if (e !== D && (D = e, Ie.size && tn(), e !== "running" && R?.countIn && r && Lt({
			...r,
			playing: !1
		}, "output"), e !== "running" && Nt(), (e === "suspended" || e === "unavailable") && ot.stopAll("unavailable"), J.advance(null), Mt("output"), e !== "running")) for (let e of U.keys()) pt(e);
		O === "idle" && Ht(), $();
	}
	function Ht() {
		if (!v || O !== "idle") return;
		if (!t.loadWorklet) {
			O = "error";
			return;
		}
		let e = v;
		O = "loading", se++;
		let n = () => {
			if (F || v !== e) return;
			let t = Zo[se - 1];
			if (t !== void 0) {
				oe = setTimeout(() => {
					F || v !== e || e.state === "closed" || (O = "idle", Ht());
				}, t);
				return;
			}
			O = "error", Z("worklet-unavailable", "Instrument AudioWorklet processing is unavailable."), $();
		};
		try {
			t.loadWorklet(e).then(() => {
				F || v !== e || (O = "ready", $());
			}, n);
		} catch {
			n();
		}
	}
	function Wt() {
		if (Rt(), v) {
			let e = v;
			if (i && e.state === "running" && tn(), (!ie || e.state !== "running") && (ie = !0, e.resume().then(() => {
				F || v !== e || (ie = !1, Vt());
			}, () => {
				F || v !== e || (ie = !1, $());
			})), Ht(), n) {
				let { placements: t, durationFrames: r } = n, i = new Set(t.filter((e) => fn(e, r)).map(({ clip: e }) => e.instrumentId)), a = Y();
				for (let t of i) {
					let n = J.getPatch(t, a);
					n && st(e, n);
					let r = J.getCurrentPatch(t);
					r.state === "ready" && r.ir !== n && st(e, r.ir);
				}
			}
		}
	}
	function Gt(e, t, r = !1, i = !1) {
		if (F || me || !n || e.speed <= 0) return !1;
		let { placements: a, durationFrames: o } = n, s = a.some((e) => fn(e, o)), c = !!(B && n.effectLayers?.length);
		return !(i ? !a.length : !s && !c && !(Ie.size && e.speed === 1)) && (!v && !i && !s && !c && Ie.size && (Le = !0), clearTimeout(ae), Wt(), v ? (Ie.size && !i && tn(), Kt(e, t, r), !0) : (X(), !1));
	}
	function Kt(e, t, n, a) {
		s = void 0, r = {
			...e,
			playing: !1
		}, pe = null;
		let o = performance.now(), c = i ? Jo : Ko;
		R = {
			onStart: t,
			readinessDeadline: o + c,
			clockDeadline: o + (i ? c : 0) + Yo,
			countIn: n,
			...a && { bandlimited: a }
		}, a || $();
	}
	function qt(e, t) {
		return En({
			composition: e,
			sections: wn(e, t),
			speed: t.speed,
			sampleRate: 48e3,
			enabledInstrumentIds: Ye.enabledInstrumentIds,
			reportDiagnostic: (e) => lt(e, "score")
		});
	}
	function Jt(e, t, n, i, a, o) {
		r = {
			...e,
			playing: !1
		}, K?.(), K = void 0, a && (W.cancelTrialRequests(), zn()), At({
			generation: A.generation + 1,
			anchor: null
		}), Nt(), pe = null, G = {
			controller: new AbortController(),
			startedAt: $e(),
			onStart: n,
			countIn: i,
			revisit: a,
			playerVisit: o,
			requests: t,
			memo: On(),
			ready: 0,
			total: t.length,
			trying: !1,
			retryAt: 0,
			retryDelay: 250
		}, $();
	}
	function Xt(e) {
		for (let t of new Set(e.map((e) => e.instrumentId))) {
			let e = Q(t);
			lt({
				code: "sample-interpolation-prepare-failed",
				reason: "sample-rate",
				instrumentId: t,
				message: `Instrument ${p(e?.name ?? t)} requires 48000 Hz audio for Sample interpolation${v ? ` (received ${v.sampleRate} Hz)` : ""}.`
			}, "score");
		}
	}
	function Zt(e, t) {
		if (!W || !n || F) return "pass-through";
		let { requests: r } = qt(n, e);
		if (!r.length || v && v.sampleRate !== 48e3) return r.length && Xt(r), K?.(), K = void 0, X(), "pass-through";
		if (v?.state === "running") {
			let e = W.pinScoreVariants(r);
			if (e) return K?.(), K = e, X(), "pass-through";
		}
		return Jt(e, r, () => {}, !1, !0, t), "pending";
	}
	function Qt(e, t, r, i = !1, a = !1, o = !1) {
		if (F || me || !n) return "pass-through";
		if (G || R?.bandlimited) return "pending";
		if (W && Ye) {
			o || (pe = null);
			let { requests: a } = qt(n, e);
			if (a.length) return o && W.hasScoreVariants(a) ? "pass-through" : !r && !o ? (lt({
				code: "sample-interpolation-prepare-failed",
				reason: "untrusted-gesture",
				message: "Use Play to activate Sample interpolation."
			}, "score"), X(), "blocked") : (o || Wt(), !v || v.sampleRate !== 48e3 || o && v.state !== "running" ? (o && Lt({
				...e,
				playing: !1
			}, "output"), v && v.sampleRate !== 48e3 ? Xt(a) : lt({
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Sample interpolation requires a running 48000 Hz audio output."
			}, "score"), X(), "blocked") : (W?.update(v, n.sampleSources), Jt(e, a, t, i, o), "pending"));
			X();
		}
		return !o && r && Gt(e, t, i, a) ? "pending" : "pass-through";
	}
	function $t() {
		let e = G;
		if (!e || !r || !W) return;
		if (e.playerVisit && v?.sampleRate !== void 0 && v.sampleRate !== 48e3) {
			Xt(e.requests), It("output", null);
			let t = e.playerVisit("ready");
			t && Lt(t, "play", !1, !1);
			return;
		}
		if (v?.state === "running" && e.result) {
			if (G = void 0, nt = void 0, e.playerVisit) {
				let t = e.playerVisit("ready");
				if (!t) {
					e.result.release();
					return;
				}
				K = e.result.release, Lt(t, "play", !1, !1);
				return;
			}
			K?.(), K = e.result.release, Kt(r, e.onStart, e.countIn, !0);
			return;
		}
		let t = $e(), n = t - e.startedAt;
		if (n >= 500) {
			let t = n >= 2e3;
			(nt?.ready !== e.ready || nt.total !== e.total || nt.canContinue !== t || nt.waitReason !== e.waitReason) && (nt = {
				ready: e.ready,
				total: e.total,
				canContinue: t,
				...e.waitReason && { waitReason: e.waitReason }
			});
		}
		if (e.trying || e.result || t < e.retryAt) return;
		let i = `${Ze.pressureKey()}:${q.retainedRequiredBytes()}`;
		if (e.waitPressure === i && e.retryProbeAt !== void 0 && t < e.retryProbeAt) return;
		if (v?.state !== "running") {
			if (e.playerVisit && D !== "unavailable") return;
			ie || (It("output"), lt({
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Audio is unavailable. Use Play to retry Sample interpolation."
			}, "score"));
			return;
		}
		e.trying = !0;
		let a = e.controller.signal;
		W.prepareScore(e.requests, (e) => {
			let t = Q(e);
			return t && m(t) ? t : void 0;
		}, a, (t, n) => {
			e.ready = t, e.total = n, e.waitReason = void 0;
		}, {
			nativeBytes: q.retainedRequiredBytes,
			relieve: q.relievePressure
		}, e.memo).then((t) => {
			if (G !== e || a.aborted) {
				t.ok && t.release();
				return;
			}
			e.trying = !1, t.ok ? e.result = t : "reorder" in t && t.reorder ? (e.retryAt = 0, e.waitPressure = void 0, e.ready = 0) : "transient" in t.diagnostic && t.diagnostic.transient ? (e.retryAt = $e() + e.retryDelay, e.retryDelay = Math.min(2e3, 2 * e.retryDelay), e.waitPressure = i, e.retryProbeAt = $e() + 4e3, e.ready = 0, e.waitReason = "Waiting for other Sample buffers to release memory.") : (lt(t.diagnostic, "score"), It("bounds"), pe = null), $();
		});
	}
	function en() {
		if (R?.readinessDeadline == null || !r || !n) return;
		let { frame: e, fps: t, speed: s } = r, c = n, l = R.countIn ? 240 / c.bpm : 0, u = v?.state === "running" ? xn(A, {
			...r,
			playing: !0,
			audio: v,
			leadSeconds: Math.max(_n("play", !0, !0), jt(r, Y()) ? Go : 0) + l
		}, "play") : null, d = u && kt(u), f = u?.anchor, p = f ? Sn(f, e / t + Ko / 1e3 * s) : 0, h = d && d.end < p ? er(d) : null;
		if (i && d && f) {
			let e = f.sample + Math.ceil(qo * f.sampleRate);
			Xn([d, d.end < e ? er(d) : null], f.sample, e);
		}
		let g = (e, { score: n, clip: r }) => {
			if (!e) return !1;
			let i = e.clock.anchor;
			return b(n, r, {
				fps: t,
				bpm: c.bpm,
				sampleRate: i.sampleRate
			}, i.sample, Math.min(e.end, p), (e) => Sn(i, e));
		}, _ = u && (!B || !c.effectLayers?.length || B.prepare() && O !== "loading" && O !== "idle") && (!i || !q.hasPendingNeededZones()) && !c.placements.some((e) => {
			if (!fn(e, c.durationFrames) || !g(d, e) && !g(h, e)) return !1;
			let t = e.clip.instrumentId, n = Q(t);
			if (n && m(n)) return !Qe(t) && q.isPending(t);
			if (o(n)) return !1;
			let r = J.getPatch(t, Y());
			return r ? (O === "idle" || O === "loading") && r.nodes.some(ne) ? !0 : [d, h].some((t) => t && Mn(t, e, t.clock.anchor.sample, p) < p) : J.getCurrentPatch(t).state === "pending";
		});
		if (!(!_ && (v?.state === "running" || ie) && performance.now() < R.readinessDeadline)) {
			if (a && B && v && O !== "error") {
				let e = Eo(B.read(v.sampleRate).layers, v.sampleRate, "steady");
				if (e) {
					Oe.set("automation-start", {
						key: "automation-start",
						code: "effect-budget",
						message: e
					}), R.bandlimited && (K?.(), K = void 0), It("bounds");
					return;
				}
			}
			if (R.countIn) {
				if (!u?.anchor || !d) {
					It("audio-clock-stalled");
					return;
				}
				R.clickSamples = sa(u.anchor.sample, u.anchor.sampleRate, c.bpm);
				for (let [e, t] of R.clickSamples.entries()) Pt(t, e === 0);
				R.clockDeadline = performance.now() + l * 1e3 + Yo;
			}
			R.readinessDeadline = null, i && !R.countIn && (R.clockDeadline = performance.now() + Yo), r = {
				...r,
				playing: !0
			}, u && (_ || R.countIn) ? At(u) : Mt("play");
		}
	}
	function Q(e) {
		return n?.availableInstruments?.get(e) ?? n?.instruments.find((t) => t.id === e);
	}
	function tn(e = !1) {
		if (!n) return;
		W?.update(v, n.sampleSources), W?.warm(), _e = !1;
		let { placements: t, durationFrames: r, generation: i, selectedInstrumentIds: a } = n, o = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = e.clip.instrumentId, n = Q(t);
			n && !Qe(t) && (m(n) || fn(e, r)) && o.set(t, n);
		}
		let s = ot.getInstrumentIds();
		for (let e of a ?? []) s.add(e);
		if (v?.state === "running") for (let e of Ie) s.add(e);
		he && s.add(he), ge && s.add(ge);
		for (let e of l.values()) s.add(e);
		for (let e of s) {
			let t = Q(e);
			t && (!Qe(e) || a?.includes(e)) && o.set(e, t);
		}
		J.setSources([...o.values()], i, e), q.sync([...o.values()], n.sampleSources, v);
		let c = qe ? Je.length ? Je.map((e) => q.zone(qe, e, !1)?.lease) : [q.get(qe)] : [];
		it || Ve.reconcile(c, "scope-changed"), ot.stopStaleSamples(({ instrumentId: e }, t) => {
			let n = Q(e), r = t.zoneId ? q.zone(e, t.zoneId, !1)?.lease : q.get(e);
			return n?.sample === t.settings && (Qe(e) ? W?.isCurrentLease(t.lease) === !0 : r === t.lease);
		});
		for (let [e, { instrumentId: t, sample: n, fading: r }] of Fe) {
			if (!n || r) continue;
			let i = n.zoneId ? q.zone(t, n.zoneId, !1)?.lease : q.get(t);
			if (!(Q(t)?.sample === n.settings && (Qe(t) ? W?.isCurrentLease(n.lease) : i === n.lease))) {
				if (!e.layerMember) pt(e);
				else for (let t of Fe.keys()) t.identity === e.identity && pt(t);
			}
		}
	}
	function nn(e, t = "editor") {
		return F || !n || e !== null && !Q(e) ? !1 : (t === "mcp" ? ge = e : he = e, tn(), !0);
	}
	function rn(e) {
		return (t.isTrustedGesture ?? ns)(e) ? F ? {
			ok: !1,
			reason: "disposed"
		} : me ? {
			ok: !1,
			reason: "exporting"
		} : (Wt(), Le = !1, X(), v ? {
			ok: !0,
			state: v.state === "running" ? "running" : "requested"
		} : {
			ok: !1,
			reason: "unavailable"
		}) : {
			ok: !1,
			reason: "untrusted-gesture"
		};
	}
	function an(t, n) {
		let r = Q(t);
		if (!r || !m(r)) return {
			ok: !1,
			reason: "unavailable"
		};
		let i = rn(n);
		return i.ok ? (nn(t), e(r) && (c = t), $(), i) : i;
	}
	function on(e) {
		let t = l.get(e);
		t && (l.delete(e), sn(t) && (tn(), $()));
	}
	function sn(e) {
		return Ie.has(e) || [...l.values()].includes(e) ? !1 : (d.delete(e), q.cancelLivePreparation(e), !0);
	}
	function cn(t, n, r) {
		let i = Q(t);
		if (!i || !m(i)) return {
			ok: !1,
			reason: "unavailable"
		};
		let a = rn(n);
		return a.ok ? (l.get(r) !== t && on(r), l.set(r, t), !Qe(t) && e(i) && d.add(t), tn(), $(), a) : a;
	}
	function dn({ instrumentId: r, gesture: i, note: a, velocity: o }) {
		if (!(t.isTrustedGesture ?? ns)(i)) return yt("untrusted-gesture", "Use the Sample audition button to play audio.");
		if (F || !n) return yt("unavailable", "Sample audition is unavailable.");
		if (me) return yt("exporting", "Sample audition is unavailable during export.");
		let s = Q(r);
		if (!s || !m(s)) return yt("instrument-missing", "The Sample Instrument is unavailable.");
		if (!n.selectedInstrumentIds?.includes(r)) return yt("scope-changed", "The selected Sample Instrument changed.");
		if ((a !== void 0 || o !== void 0) && (a === void 0 || !Number.isInteger(a) || a < 0 || a > 127 || o === void 0 || !Number.isInteger(o) || o < 1 || o > 127)) return yt("invalid-settings", "Choose a MIDI note (0–127) and velocity (1–127).");
		if (Qe(r) && a !== void 0 && o !== void 0) {
			let t = e(s) ? He.select(Ue, r, s.sample, a, o) : void 0;
			if (t && !t.zones.length) return ft(s, a, o, "audition"), X(), yt("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let n = ut(s, t?.zones ?? [void 0], a, "audition");
			if (n.state !== "ready") return X(), yt("not-ready", n.state === "pending" ? "Preparing Sample interpolation. Play the note again when ready." : "Sample interpolation is unavailable for this note.");
			if (v?.state !== "running" || !y) return yt("not-ready", "Prepare the Sample audio before auditioning.");
			let i = Ve.playMany(v, y, s.id, n.members, a, o);
			return i.ok && (it = !0, qe = r, Je = t?.zones.map((e) => e.id) ?? [], t?.commit?.()), i;
		}
		if (e(s)) {
			if (a === void 0 || o === void 0) return yt("invalid-settings", "Choose an audition note and velocity.");
			let e = He.select(Ue, r, s.sample, a, o);
			if (!e.zones.length) return yt("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let t = [];
			for (let n of e.zones) {
				let i = q.zone(r, n.id);
				if (v?.state !== "running" || !y || !i?.lease || !i.sample) {
					let t = e.zones.length === 1 ? "Use Prepare before auditioning this Zone." : `${wt(s, n)} is not prepared. Use Prepare before auditioning.`;
					return yt("not-ready", i?.issue?.message ?? t);
				}
				t.push({
					prepared: i.sample,
					lease: i.lease
				});
			}
			if (!y || v?.state !== "running") return yt("not-ready", "Prepare the Sample audio before auditioning.");
			let n = Ve.playMany(v, y, s.id, t, a, o);
			return n.ok && (it = !1, qe = r, Je = e.zones.map((e) => e.id), e.commit?.()), n;
		}
		let c = q.get(r);
		if (v?.state !== "running" || !y || !c) return yt("not-ready", q.reason(r) ?? "Prepare the Sample audio before auditioning.");
		let l = a !== void 0 && o !== void 0 ? Ve.play(v, y, s.id, {
			settings: s.sample,
			info: c.info,
			buffer: c.buffer
		}, c, a, o) : Ve.start(v, y, s, c);
		return l.ok && (it = !1, qe = r, Je = []), l;
	}
	function pn(e) {
		return n?.placements.find((t) => t.clip.id === e)?.clip;
	}
	function vn(i, a, o) {
		let { instrumentId: s, clipId: c, pitch: l, velocity: u } = i;
		if (a !== "prepared" && !(t.isTrustedGesture ?? ns)(a.gesture)) return {
			ok: !1,
			reason: "untrusted-gesture"
		};
		if (F) return {
			ok: !1,
			reason: "disposed"
		};
		if (me) return {
			ok: !1,
			reason: "exporting"
		};
		let d = Q(s);
		if (!d) return {
			ok: !1,
			reason: "instrument-missing"
		};
		let f = c === void 0 ? void 0 : pn(c);
		if (c !== void 0 && f?.instrumentId !== s) return {
			ok: !1,
			reason: "scope-changed"
		};
		if (!Number.isInteger(l) || l < 0 || l > 127 || !Number.isInteger(u) || u < 1 || u > 127) return {
			ok: !1,
			reason: "invalid-note"
		};
		if (m(d)) {
			let t = e(d), r = t && He.select(o ?? Ke(We, c), s, d.sample, l, u);
			if (r && !r.zones.length) return Qe(s) ? ft(d, l, u, "keyboard", c) : Z("sample-zone-unassigned", `No Sample Zone covers MIDI note ${l} at velocity ${u}.`, void 0, 1, s), X(), {
				ok: !1,
				reason: "zone-unassigned"
			};
			let f = [];
			if (Qe(s)) {
				let e = ut(d, r ? r.zones : [void 0], l, "keyboard", c);
				if (e.state !== "ready") return X(), {
					ok: !1,
					reason: "not-ready"
				};
				f.push(...e.members);
			} else for (let e of r ? r.zones : [void 0]) {
				let n = e ? q.zone(s, e.id) : void 0, r = e ? n?.lease : q.get(s), i = !t && r ? {
					settings: d.sample,
					info: r.info,
					buffer: r.buffer
				} : n?.sample;
				if (!r || !i || v?.state !== "running") {
					let t = e ? `Sample Zone ${p(e.id)}` : "Sample";
					return Z("sample-playback-unavailable", n?.issue?.message ?? `${t} is not prepared. Use Prepare before playing.`, void 0, 1, s), X(), {
						ok: !1,
						reason: "not-ready"
					};
				}
				f.push({
					prepared: i,
					lease: r,
					zoneId: e?.id,
					settings: d.sample
				});
			}
			let m = n?.placements.find((e) => e.clip.id === c), h = `Instrument ${p(d.name)}`, g = (e) => {
				let n = r && r.zones.find((t) => t.id === e);
				return n && t ? wt(d, n) : h;
			}, _ = ot.noteOnSample({
				...i,
				reportSchedule: a === "prepared"
			}, f, {
				unavailable(e, t) {
					let n = e instanceof at ? e.detail : e instanceof Error ? e.message : "Invalid Sample voice.";
					Z("sample-playback-unavailable", `${g(t.zoneId)}, MIDI note ${l}: ${n}`, void 0, 1, s), X();
				},
				holdLimit(e) {
					Z("sample-hold-limit", `${f.length === 1 ? g(f[0].zoneId) : `${h}, Zones ${f.map((e) => p(e.zoneId)).join(", ")}`}, MIDI note ${l}: released after ${e} seconds without Note Off.`, void 0, 1, s);
				}
			}, m ? () => Dn(m.clip.id, m.route) : void 0);
			return _.ok && (r && r.commit?.(), $()), _;
		}
		if (a !== "prepared") {
			let e = rn(a.gesture);
			if (!e.ok) return e;
		} else if (v?.state !== "running") return {
			ok: !1,
			reason: "not-ready"
		};
		let h = ot.noteOn({
			instrumentId: s,
			clipId: c,
			pitch: l,
			velocity: u,
			reportSchedule: a === "prepared",
			automation: f?.automation,
			automationFrame: f ? (r?.frame ?? f.inFrame) - f.inFrame : void 0
		});
		return h.ok && (tn(), $()), h;
	}
	function yn(e) {
		F || e === me || (me = e, Nn(), J.setCompilationPaused(e), B?.setPaused(e), e && (tr(), Ve.stopAll("scope-changed"), zn(), r && (R || ce || G || K || n?.effectLayers?.length) && Lt({
			...r,
			playing: !1
		}, "export"), ot.stopAll("exporting"), W?.reset(), tn()));
	}
	function bn(e, t) {
		if (!v || !T || (w && e !== 1 != !!C && (w.disconnect(C ?? T), C?.disconnect(), C = e === 1 ? null : v.createGain(), C?.connect(T), w.connect(C ?? T)), !C)) return;
		let n = C.gain, r = v.currentTime;
		if (t || w) n.cancelScheduledValues(r), n.setValueAtTime(e, r);
		else {
			if (typeof n.cancelAndHoldAtTime == "function") n.cancelAndHoldAtTime(r);
			else {
				let e = n.value;
				n.cancelScheduledValues(r), n.linearRampToValueAtTime(e, r);
			}
			n.setValueAtTime(n.value, r), n.linearRampToValueAtTime(e, r + Math.round(v.sampleRate * .012) / v.sampleRate);
		}
	}
	function Tn(t, o) {
		if (F) return;
		je?.advance(Y());
		let p = n, h = p?.generation !== t.generation, y = h || p?.id !== t.id;
		if (qe) {
			let e = Q(qe)?.sample, n = t.availableInstruments?.get(qe) ?? t.instruments.find((e) => e.id === qe);
			(y || !t.selectedInstrumentIds?.includes(qe) || n?.sample !== e) && (Ve.stopAll("scope-changed", h), qe = void 0, Je = []);
		}
		let b = p?.placements.length !== t.placements.length || t.placements.some((e, t) => {
			let n = p?.placements[t];
			return e.clip !== n?.clip || e.score !== n.score || e.gain > 0 != n.gain > 0;
		}), x = !1;
		if (W) {
			let e = W.update(v, t.sampleSources), n = p && (p.availableInstruments !== t.availableInstruments || p.instruments !== t.instruments) && [...Ye.enabledInstrumentIds].some((e) => (p.availableInstruments?.get(e) ?? p.instruments.find((t) => t.id === e))?.sample !== (t.availableInstruments?.get(e) ?? t.instruments.find((t) => t.id === e))?.sample), r = p?.fps !== t.fps || p?.bpm !== t.bpm || p?.durationFrames !== t.durationFrames || !mn(p?.cues, t.cues);
			if (y || b || n || e || r || G && p?.sampleSources !== t.sampleSources) {
				(G || R?.bandlimited) && It(y ? h ? "document" : "composition" : "bounds");
				let t = h || n || e;
				(y || t || !o.playing) && (K?.(), K = void 0), et++, tt.clear(), x = !y && o.playing, t ? (W.reset(), it && Ve.stopAll("scope-changed", h)) : W.resetScore(y), h && Xe && p && (W.dispose(), Xe.invalidate());
			}
		}
		if (y || b ? zn(!0) : t.placements.some((e, t) => e.gain !== p?.placements[t].gain) && zn(), y && p && Bn([]), (t.placements.length || B && t.effectLayers?.length) && (Le = !1), (!R || y) && (r = o), y) {
			Oe.clear(), ot.stopAll("scope-changed"), He.reset(), We.clear(), Ge.clear(), he = null, c = null;
			for (let e of l.values()) q.cancelLivePreparation(e);
			l.clear(), d.clear(), g = void 0, ge = null, Se.clear(), I = 0, It(h ? "document" : "composition"), h || J.advance(null);
		}
		let S = /* @__PURE__ */ new Map();
		for (let { clip: e } of t.placements) {
			let t = Q(e.instrumentId);
			t && m(t) && S.set(t.id, q.key(t.id));
		}
		if (h) {
			for (let e of U.keys()) "sample" in e && pt(e);
			q.clear();
		}
		let C = t.musicMasterGain ?? 1;
		if ((y || C !== (p?.musicMasterGain ?? 1)) && bn(C, y), n = t, Oe.delete("automation-start"), a = !!t.effectLayers?.some((e) => e.inserts.some((e) => e.tracks)), (y || !a) && (s = void 0), B?.update(t), x && qt(t, o), t.sampleSeekMode === "resume-loop") for (let { score: e } of t.placements) u(e);
		i = t.placements.some(({ clip: t }) => {
			let n = Q(t.instrumentId);
			return n && !Qe(t.instrumentId) && m(n) && e(n);
		});
		let w = i && t.placements.some(({ clip: t }) => {
			let n = Q(t.instrumentId);
			return n && m(n) && e(n) && n.sample !== (p?.availableInstruments?.get(n.id) ?? p?.instruments.find((e) => e.id === n.id))?.sample;
		});
		if (i && (y || b || w || p?.bpm !== t.bpm || p?.fps !== t.fps || p?.durationFrames !== t.durationFrames)) {
			f = /* @__PURE__ */ new Map();
			for (let n of t.placements) {
				if (!fn(n, t.durationFrames)) continue;
				let r = Q(n.clip.instrumentId);
				if (!r || Qe(n.clip.instrumentId) || !m(r) || !e(r)) continue;
				let { score: i, clip: a } = n, o = Math.min(a.outFrame, t.durationFrames) - a.inFrame, s = a.scoreOffsetTicks + o / t.fps * t.bpm * i.ticksPerBeat / 60, c = f.get(r) ?? /* @__PURE__ */ new Set();
				for (let e of i.notes) if (!(e.start < a.scoreOffsetTicks || e.start >= s)) {
					for (let t of ln(r.sample, i, e.id)) c.add(t);
					if (c.size === r.sample.zones.length) break;
				}
				f.set(r, c);
			}
		} else i || (f.size && q.prepareZones(/* @__PURE__ */ new Map()), f.clear());
		H = new Map(t.placements.map((e) => [e.clip.id, e.route])), y && Be.reset(), Nn(), ot.stopMissing((e, t) => t === void 0 ? Q(e) !== void 0 : pn(t)?.instrumentId === e), tn(y);
		let T = !y && t.placements.some(({ clip: n }) => {
			let r = p?.availableInstruments?.get(n.instrumentId) ?? p?.instruments.find((e) => e.id === n.instrumentId), i = Q(n.instrumentId);
			return !i || !m(i) ? !1 : e(i) ? !r || !m(r) || !e(r) || i.sample !== r.sample && JSON.stringify(i.sample) !== JSON.stringify(r.sample) || p?.sampleSources !== t.sampleSources && i.sample.zones.some((e) => {
				let n = Yt(r, e, p?.sampleSources), a = Yt(i, e, t.sampleSources);
				return n.source?.key !== a.source?.key;
			}) : i.sample !== r?.sample || S.get(i.id) !== q.key(i.id);
		});
		if (t.nestedUnsupported) [...Se.values()].some((e) => e.code === "unsupported-nested-instrument") || Z("unsupported-nested-instrument", "Instrument Clips in nested compositions are silent.");
		else for (let [e, t] of Se) t.code === "unsupported-nested-instrument" && Se.delete(e);
		o.playing && !v && (t.placements.length || B && t.effectLayers?.length) && (D = "awaiting-activation"), y || T || p?.fps !== t.fps || p?.bpm !== t.bpm || p?.durationFrames !== t.durationFrames || !mn(p?.cues, t.cues) || !!p?.placements.length != !!t.placements.length ? (R && (It("bounds"), r = o, tn()), J.advance(null), Mt(y ? "composition" : "bounds")) : p && Jn(p.placements, t.placements), y && (V = null);
		for (let [e, t] of Me) {
			let n = H.get(e);
			y || !n ? Me.delete(e) : _(t.route, n) || (t.clip.update(n), t.route = n);
		}
		!t.placements.length && !t.effectLayers?.length && !v && (D = "idle"), $();
	}
	function Dn(e, t) {
		let n = Me.get(e);
		if (!n) {
			V ??= ya(v, y);
			let r = H.get(e) ?? t;
			n = {
				clip: V.addClip(r),
				route: r,
				count: 0
			}, Me.set(e, n);
		}
		let r = n, i = r.clip.mix.add();
		return r.count++, {
			node: i.node,
			release() {
				try {
					i.dispose();
				} finally {
					--r.count === 0 && (Me.get(e) === r && Me.delete(e), r.clip.dispose());
				}
			}
		};
	}
	function kn(e, t) {
		let { clip: r, score: i } = t, a = e.placements.get(r.id);
		if (a) return a;
		let o = e.clock.anchor;
		try {
			let t = S(i, r, {
				fps: o.fps,
				bpm: n.bpm,
				sampleRate: o.sampleRate
			}, (e) => Sn(o, e));
			return e.placements.set(r.id, t), t;
		} catch {
			return Z("invalid-instrument-timing", "An Instrument Clip has invalid timing."), null;
		}
	}
	function An(e, t, n) {
		if (!hr(t.automation?.tracks)) return;
		let { frame: r, fps: i, sampleRate: a, speed: o } = e.clock.anchor, s = `${r}:${i}:${a}:${o}`, c = ze.get(t);
		c || ze.set(t, c = /* @__PURE__ */ new Map());
		let l = c.get(s);
		if (!l) {
			let e = {
				frame: r,
				fps: i,
				sampleRate: a,
				speed: o,
				sample: 0
			}, n = _r(t, (t) => Sn(e, t / i));
			c.size === 4 && c.delete(c.keys().next().value), c.set(s, l = {
				tracks: n,
				patches: /* @__PURE__ */ new WeakMap()
			});
		}
		return l.patches.has(n) || l.patches.set(n, vr(n, l.tracks, () => void 0) ?? null), l.patches.get(n) ?? void 0;
	}
	function jn(e, t, n, r) {
		let i = An(e, t.clip, n), a = e.clock.anchor.sample;
		if (!i) return null;
		let o = kr(r.startSample, r.offSample, r.hardEndSample, Or(n, r.sampleRate));
		return gr(i, r.startSample - a, o.endSample - a) ? {
			tracks: i,
			origin: a
		} : null;
	}
	function Mn(e, t, n, r) {
		let { clip: i, score: a } = t;
		if (!hr(i.automation?.tracks)) return r;
		let o = kn(e, t);
		if (!o) return r;
		let s = Math.min(e.end, o.endSample), c = e.clock.anchor.sampleRate, l = r;
		for (let u of Ca(o.notes, n, Math.min(s, r), !0)) {
			let n = J.getPatch(i.instrumentId, u.startSample);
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
				let i = jn(e, t, n, r);
				i && !Be.plan(n, i.tracks, r, i.origin) && (l = Math.min(l, u.startSample));
			} catch {}
		}
		return l;
	}
	function Nn() {
		if (clearTimeout(ae), F || me || !n || !r || r.playing || R || r.speed <= 0) return;
		let e = v?.sampleRate ?? t.preferredSampleRate;
		!e || !n.placements.some(({ clip: e }) => hr(e.automation?.tracks)) || (ae = setTimeout(() => {
			rr(() => {
				if (F || me || !n || !r || r.playing || R) return;
				let { frame: t, fps: i, speed: a } = r, o = kt({
					generation: A.generation + 1,
					anchor: {
						frame: t,
						fps: i,
						speed: a,
						sampleRate: e,
						sample: 0
					}
				});
				if (!o) return;
				Be.warm();
				let s = Math.ceil(Uo * e), c = o.end < s ? er(o) : null;
				for (let e of [o, c]) if (e) for (let t of n.placements) fn(t, n.durationFrames) && Mn(e, t, e.cursor, s);
			}, void 0);
		}, 0));
	}
	function Fn(r, i, a, s, c, l, u) {
		if (!n || !fn(i, n.durationFrames)) return [];
		let { clip: d, score: f } = i, p = {
			occurrence: r.clock.generation,
			clipId: d.id,
			scoreId: f.id
		}, h = Q(d.instrumentId);
		if (h && m(h)) {
			if (Qe(h.id)) {
				let t = [], n = JSON.stringify(h.sample), r = h.sample.mode === "one-shot";
				for (let i of Ca(a, s, Math.min(c, l), !1)) {
					let a = e(h) ? ln(h.sample, f, i.noteId) : [void 0];
					if (!a.length) {
						ft(h, i.pitch, i.velocity, "score", d.id);
						continue;
					}
					let o = ut(h, a, i.pitch, "score", d.id);
					if (o.state !== "ready") continue;
					let s = {
						...p,
						noteId: i.noteId,
						origin: i.origin,
						sequence: i.sequence
					};
					try {
						let e = o.members.map(({ prepared: e, lease: t }, a) => ({
							...dt(e, s, i, l),
							hardEnd: l,
							settingsDigest: n,
							oneShot: r,
							zoneLease: t,
							...o.members.length > 1 && { layerMember: {
								index: a,
								count: o.members.length
							} }
						}));
						t.push(...e);
					} catch (e) {
						Z("sample-voice-plan", e instanceof Error ? e.message : "Invalid Sample voice.", s, 1, h.id);
					}
				}
				return t;
			}
			let t = q.get(h.id);
			if (!t && !e(h)) return Sa(a, s, c) && Z("sample-playback-unavailable", q.reason(h.id) ?? "Sample audio unavailable.", {
				...p,
				noteId: ""
			}, 1, h.id), [];
			let n = [], r = JSON.stringify(h.sample);
			for (let i of Ca(a, s, Math.min(c, l), !1)) {
				let a = {
					...p,
					noteId: i.noteId,
					origin: i.origin,
					sequence: i.sequence
				}, o = h.sample.mode === "one-shot";
				if (!e(h)) {
					try {
						let e = dt({
							settings: h.sample,
							info: t.info,
							buffer: t.buffer
						}, a, i, l);
						n.push({
							...e,
							hardEnd: l,
							settingsDigest: r,
							oneShot: o
						});
					} catch (e) {
						Z("sample-voice-plan", e instanceof Error ? e.message : "Invalid Sample voice.", a, 1, h.id);
					}
					continue;
				}
				let s = ln(h.sample, f, i.noteId);
				if (!s.length) {
					Z("sample-zone-unassigned", `No Sample Zone covers MIDI note ${i.pitch} at velocity ${i.velocity}.`, a, 1, h.id);
					continue;
				}
				let c = [];
				for (let [e, t] of s.entries()) {
					let n = wt(h, t), d = q.zone(h.id, t.id);
					if (!d?.sample || !d.lease) {
						Z("sample-playback-unavailable", d?.issue?.message ?? `${n} is preparing audio.`, a, 1, h.id), h.sample.zoneGroups?.length && !d?.issue && u?.(a);
						break;
					}
					try {
						let t = dt(d.sample, a, i, l), n = s.length > 1 ? {
							index: e,
							count: s.length
						} : void 0;
						c.push({
							...t,
							hardEnd: l,
							settingsDigest: r,
							oneShot: o,
							zoneLease: d.lease,
							layerMember: n
						});
					} catch (e) {
						Z("sample-voice-plan", `${n}: ${e instanceof Error ? e.message : "Invalid Sample voice."}`, a, 1, h.id);
						break;
					}
				}
				c.length === s.length && n.push(...c);
			}
			return n;
		}
		let g = o(h);
		if (g) return Sa(a, s, c) && Z("sample-playback-unavailable", g, {
			...p,
			noteId: ""
		}, 1, d.instrumentId), [];
		if (d.automation?.tracks && !r.automation.has(d)) {
			let e = r.clock.anchor;
			try {
				r.automation.set(d, _r(d, (t) => Sn(e, t / e.fps)));
			} catch (e) {
				return Z("invalid-instrument-automation", e instanceof Error ? e.message : "Invalid Instrument automation timing.", {
					...p,
					noteId: ""
				}), [];
			}
		}
		return wa(a, {
			identity: p,
			start: s,
			end: c,
			hardEndSample: l,
			sampleRate: r.clock.anchor.sampleRate,
			parameterValues: d.automation?.values,
			automationTracks: r.automation.get(d),
			onUnsupportedAutomation: (e) => Z("unsupported-instrument-automation", e, {
				...p,
				noteId: ""
			}),
			onPendingVoice: u,
			resolveVoice(e, t) {
				let n = jn(r, i, e, t);
				return n ? (vr(e, t.automationTracks, t.onUnsupportedAutomation), Be.plan(e, n.tracks, t, n.origin, !0)) : zr(e, t);
			},
			getPatch: (e) => {
				let n = J.getPatch(d.instrumentId, e);
				return !n || O !== "ready" && n.nodes.some(ne) ? (I++, Z(n ? t.loadWorklet ? O === "error" ? "instrument-worklet-unavailable" : "instrument-worklet-pending" : "instrument-worklet-unsupported" : "instrument-patch-pending", n ? t.loadWorklet ? O === "error" ? "This Instrument needs AudioWorklet processing, which could not be loaded." : "The Instrument AudioWorklet was not ready in time to play a note." : "This host supports standard Instrument nodes only." : "An Instrument patch was not ready in time to play a note.", {
					occurrence: r.clock.generation,
					clipId: d.id,
					scoreId: f.id,
					noteId: ""
				}), null) : n;
			},
			onInvalidNote: (e, t) => Z("invalid-instrument-note", t instanceof Error ? t.message : "The Instrument note is invalid.", e)
		});
	}
	function Ln(e, { id: t, instrumentId: r }, i, a, o = () => Dn(t, i)) {
		let s = J.getScheduledPatch(r, e.startSample);
		if (!n || !s && !("sample" in e)) return !1;
		if (e.startSample < Y() + Xo) return a ? (a("too-late"), !1) : (I++, Z("late-note", "An Instrument note arrived too late to schedule.", e.identity), !1);
		if (U.size - Pe.size >= Qo && e.seekCarry === void 0 && H.has(t) && St(), U.size - Pe.size >= Qo) return a ? (a("over-limit"), !1) : (I++, Z("reservation-budget", "An Instrument note was skipped because too many voices were reserved.", e.identity), !1);
		if (Te(e)) {
			let t = [...U.keys(), e], n = Ee(t).count, r = ot.yieldWorkletsToTimeline(n);
			if (r > ee.scheduledNodes && (r > n || t.some((e) => e.worklets))) return a ? (a("over-limit"), !1) : (I++, Z("worklet-reservation-invariant", "Instrument AudioWorklet reservation invariant violated: too many processors are still mounted.", e.identity), !1);
		}
		let c, l;
		try {
			"sample" in e && (l = e.zoneLease?.retain()), c = o();
			let i = "sample" in e ? {
				...ht(v, c.node, e.buffer, e.sample, 0, 0, void 0, e.seekCarry === void 0 ? 0 : be(v.sampleRate)),
				extendAutomation() {},
				hasPendingWorkletTerminals: () => !1
			} : Br(v, e, c.node, (t) => {
				pt(e), Z(t, t.startsWith("raw-") ? "A raw Instrument voice stopped because processing failed." : Rr(t), e.identity), X();
			}, void 0, Math.max(e.startSample, Y() + Math.ceil(xe * v.sampleRate))), a = c.release;
			return U.set(e, {
				plan: e,
				graph: i,
				releaseInput() {
					try {
						a();
					} finally {
						l?.release();
					}
				},
				releaseSample: e.offSample,
				endSample: e.endSample,
				revision: {
					clipId: t,
					instrumentId: r,
					patchDigest: "sample" in e ? e.settingsDigest : s.digest
				},
				compositionId: n.id,
				documentGeneration: n.generation
			}), !e.layerMember && !("seekCarry" in e) && ot.makeRoomForTimeline(), !0;
		} catch {
			return U.has(e) ? pt(e) : (l?.release(), c && mt(c.release, e.identity)), a ? a("unavailable") : Z("instrument-graph-error", "An Instrument voice could not be created.", e.identity), !1;
		}
	}
	function Rn(e, t, n, r) {
		let i = 0, a = !1, o = _t(v, () => Dn(t.clip.id, t.route));
		try {
			for (let a of e) {
				if (n && !n(a)) return r ? (r("over-limit"), !1) : (I++, Z("edit-voice-budget", "An edited Sample layer could not fit with already scheduled voices.", a.identity), !1);
				if (!Ln(a, t.clip, t.route, r, o.acquire)) return !1;
				i++;
			}
			o.connectAt(e[0].startSample), a = !0;
		} catch (t) {
			return r ? r("unavailable") : Z("instrument-graph-error", t instanceof Error ? t.message : "A Sample layer could not be connected.", e[0].identity), !1;
		} finally {
			if (!a) for (let t = 0; t < i; t++) pt(e[t]);
		}
		return r || ot.makeRoomForTimeline(), !0;
	}
	function zn(e = !1, t) {
		if (!Fe.size) return;
		let n = Y(), r = [...U.values()].filter((e) => e.releaseSample <= n && e.endSample > n).length, i = /* @__PURE__ */ new Set();
		for (let [a, o] of Fe) {
			if (t && !t(o)) continue;
			if (a.layerMember) {
				if (i.has(a.identity)) continue;
				i.add(a.identity);
				let e = [...Fe].flatMap(([e, t]) => {
					let n = e.identity === a.identity && U.get(e);
					return n ? [{
						entry: n,
						owner: t
					}] : [];
				}), t = e.filter(({ entry: e }) => e.releaseSample > n).length, o = r + t <= ye.retiring && e.every(({ entry: e }) => e.plan.startSample <= n);
				o && (r += t);
				for (let { entry: t, owner: r } of e) o && (r.fading = !0), xt(t, n, o ? n + be(v?.sampleRate ?? 0) : n);
				continue;
			}
			let s = U.get(a);
			if (!s) continue;
			if (e && Te(a)) {
				pt(a);
				continue;
			}
			let c = a.startSample <= n && (s.releaseSample <= n || r < ye.retiring), l = c ? n + be(v?.sampleRate ?? 0) : n;
			c && s.releaseSample > n && r++, c && (o.fading = !0), xt(s, n, l);
		}
	}
	function Bn(e) {
		let t = new Set(e);
		if (Ie.size === t.size && [...t].every((e) => Ie.has(e))) return;
		let n = Ie;
		zn(!1, (e) => !t.has(e.instrumentId)), Ie = t;
		for (let e of n) t.has(e) || (W?.cancelTrialRequests(void 0, e), sn(e));
		for (let e of t) n.has(e) || Hn(e);
		Vn(), tn(), $n(), X();
	}
	function Vn() {
		if (Ie.size || !Le || !v || v.state === "running" && [...Fe.values()].some((e) => e.sample && e.fading)) return !1;
		Le = !1, It("composition"), Tt();
		for (let e of Fe.keys()) pt(e);
		v.removeEventListener("statechange", Vt), v.removeEventListener("sinkchange", Bt), zt();
		let e = v;
		return Ve.stopAll("unavailable", !0), v = null, W?.update(null, n?.sampleSources), V = null, D = "idle", O = "idle", clearTimeout(oe), se = 0, e.close().catch(() => void 0), !0;
	}
	function Hn(t) {
		if (Qe(t)) return;
		let n = Q(t);
		n && m(n) && e(n) && d.add(t);
	}
	function Un(e) {
		if (!(F || me)) {
			for (let t of e) Ie.has(t) && (Hn(t), q.retrySingle(t));
			tn(), $n(), X();
		}
	}
	function Wn(t) {
		let i = j, a = i?.clock.anchor;
		if (F || me || v?.state !== "running" || !N || !n || !r?.playing || r.speed !== 1 || !i || !a || t.frame < a.frame || t.frame >= i.endFrame || !Ie.has(t.instrumentId)) return !1;
		let o = Q(t.instrumentId), s = o && m(o), c = s && e(o), l = c && He.select(Ke(Ge, t.placementId), t.instrumentId, o.sample, t.note.note, t.note.vel), u = (e, n, r = l ? l.zones[0]?.id : void 0) => (t.onReject?.(e, r, n), !1);
		if (l && !l.zones.length) return Qe(t.instrumentId) && (ft(o, t.note.note, t.note.vel, "trial", t.placementId), X()), u("unassigned");
		let d = [];
		if (s && Qe(t.instrumentId)) {
			let e = ut(o, l ? l.zones : [void 0], t.note.note, "trial", t.placementId);
			if (e.state !== "ready") return X(), u(e.state === "pending" ? "preparing" : "sample-failed");
			d.push(...e.members);
		} else if (s) for (let e of l ? l.zones : [void 0]) {
			let n = e ? q.zone(t.instrumentId, e.id, !1) : void 0, r = e ? n?.lease : q.get(t.instrumentId), i = !c && r ? {
				settings: o.sample,
				info: r.info,
				buffer: r.buffer
			} : n?.sample;
			if (!r || !i) {
				let r = e ? n?.issue : q.issue(t.instrumentId);
				return r ? u(r.code === "decode-budget" ? "over-limit" : "sample-failed", r.message, e?.id) : u("preparing", void 0, e?.id);
			}
			d.push({
				prepared: i,
				lease: r,
				zoneId: e?.id
			});
		}
		let f = Math.min(i.end, Sn(a, t.outFrame / a.fps)), p = n, h, g, _ = (e) => {
			let n = vt(t.note, p.bpm, a.sampleRate, Sn(a, t.frame / a.fps), e, f);
			if (!n || n.start >= i.end) return u("too-late");
			h ??= {
				occurrence: i.clock.generation,
				clipId: "trial:" + t.placementId + ":" + t.route.layer.id,
				noteId: String(++Re),
				scoreId: ""
			};
			let r = [];
			if (s) {
				let e = d.length, i = g ?? JSON.stringify(o.sample);
				for (let [a, { prepared: s, lease: c, zoneId: l }] of d.entries()) try {
					r.push({
						...dt(s, h, {
							pitch: t.note.note,
							velocity: t.note.vel,
							startSample: n.start,
							offSample: n.end
						}, f),
						hardEnd: f,
						settingsDigest: i,
						oneShot: o.sample.mode === "one-shot",
						zoneLease: c,
						layerMember: e > 1 ? {
							index: a,
							count: e
						} : void 0
					});
				} catch (e) {
					return u("sample-failed", e instanceof at ? e.detail : e instanceof Error ? e.message : void 0, l);
				}
			} else {
				let e = J.getPatch(t.instrumentId, n.start);
				if (!e || O !== "ready" && e.nodes.some(ne)) return u("unavailable");
				r.push(zr(e, {
					identity: h,
					note: t.note.note,
					velocity: t.note.vel,
					startSample: n.start,
					offSample: n.end,
					hardEndSample: f,
					sampleRate: a.sampleRate
				}));
			}
			let c = Math.max(...r.map((e) => e.endSample)), l = c + (Te(r[0]) ? we(Ce(a.sampleRate)) : 0);
			if (l > i.end && i.wrapFrame !== null || p.placements.some((e) => {
				if (!fn(e, p.durationFrames)) return !1;
				let t = kn(i, e);
				return !t || Sa(t.notes, Math.max(i.cursor, n.start), l) > 0;
			})) return u("over-limit");
			let m = [...Fe.keys()].flatMap((e) => {
				let t = U.get(e);
				return t && e.startSample < c && t.endSample > n.start ? [t] : [];
			});
			return [n.start, ...m.map((e) => Math.max(n.start, e.plan.startSample))].some((e) => m.filter((t) => t.plan.startSample <= e && e < t.endSample).length + r.filter((t) => e < t.endSample).length > x.liveVoices) ? u("over-limit") : {
				timing: n,
				voices: r,
				identity: h
			};
		}, y;
		if (s && d.length > 1) {
			let e = [], n = !1, r;
			try {
				let i = "trial:" + t.placementId + ":" + t.route.layer.id, a = _t(v, () => Dn(i, t.route));
				for (let n of d) r = n.zoneId, e.push(gt(v, a, n.prepared, t.note.note, n.lease.retain()));
				r = void 0, a.prepareOutput(), g = JSON.stringify(o.sample);
				let s = Y() + 128;
				for (let o = 0; o < 2; o++) {
					if (y = _(s), !y) return !1;
					let { timing: o, voices: c } = y;
					for (let [e, t] of c.entries()) if (r = d[e].zoneId, !Gn(t.startSample, t.offSample, t.endSample, t, void 0, c.slice(0, e)) || !N.workletReservationFits(t) || U.size + e >= Qo) return u("over-limit", void 0, r);
					if (s = Y() + 128, o.start < s) continue;
					let l = e.map((e, t) => (r = d[t].zoneId, e.start(c[t].sample)));
					r = void 0, a.connectAt(o.start);
					for (let [e, n] of l.entries()) {
						let r = c[e];
						U.set(r, {
							plan: r,
							graph: {
								...n,
								extendAutomation() {}
							},
							releaseInput() {},
							releaseSample: r.offSample,
							endSample: r.endSample,
							revision: {
								clipId: i,
								instrumentId: t.instrumentId,
								patchDigest: g
							},
							compositionId: p.id,
							documentGeneration: p.generation
						});
					}
					n = !0;
					break;
				}
				if (!n) return u("too-late");
			} catch (e) {
				return u("sample-failed", e instanceof at ? e.detail : r === void 0 && e instanceof Error ? e.message : void 0, r);
			} finally {
				if (!n) for (let t of e) try {
					t.dispose();
				} catch {}
			}
			ot.makeRoomForTimeline();
		} else {
			if (y = _(Y() + (s ? 128 : 256)), !y) return !1;
			let { voices: e, identity: n } = y, r = e[0], i = d[0]?.zoneId;
			try {
				if (!Gn(r.startSample, r.offSample, r.endSample, r) || !N.workletReservationFits(r)) return u("over-limit", void 0, i);
				if (!Ln(r, {
					id: n.clipId,
					instrumentId: t.instrumentId
				}, t.route, s ? (e) => u(e === "unavailable" ? "sample-failed" : e, void 0, i) : void 0)) return !1;
			} catch (e) {
				return u("sample-failed", e instanceof Error ? e.message : void 0);
			}
		}
		if (!y) return !1;
		let { timing: b, voices: S, identity: C } = y;
		for (let [e, n] of S.entries()) {
			let r = d[e];
			Fe.set(n, {
				placementId: t.placementId,
				instrumentId: t.instrumentId,
				sample: s && r ? {
					zoneId: r.zoneId,
					lease: r.lease,
					settings: o.sample
				} : void 0
			}), N.trackWorkletEnd(n, n.endSample);
		}
		return l && l.commit?.(), b.delayedSamples && (Z("live-trigger-delayed", "Live trigger moved to a safe audio sample.", {
			...C,
			noteId: ""
		}), t.onDelay?.(b.delayedSamples)), $(), !0;
	}
	function Gn(e, t, n, r, i, a) {
		let o = [...U.values()].filter((t) => t.plan !== i && t.plan.startSample < n && t.endSample > e);
		if (a) for (let t of a) t.startSample < n && t.endSample > e && o.push({
			plan: t,
			releaseSample: t.offSample,
			endSample: t.endSample
		});
		let s = /* @__PURE__ */ new Set([
			e,
			t,
			...o.flatMap((e) => [e.plan.startSample, e.releaseSample])
		]);
		for (let i of s) {
			if (i < e || i >= n) continue;
			let a = Number(i < t), s = Number(i >= t), c = [r];
			for (let e of o) i < e.plan.startSample || i >= e.endSample || (i < e.releaseSample ? a++ : s++, c.push(e.plan));
			if (a > ye.active || s > ye.retiring || De(Ee(c))) return !1;
		}
		return !0;
	}
	function Kn(e, t, n = !1) {
		return e !== void 0 && t !== void 0 && e.startSample === t.startSample && (n || e.offSample === t.offSample) && e.pitch === t.pitch && e.velocity === t.velocity;
	}
	function qn(e, t) {
		return e.score === t.score && e.clip.inFrame === t.clip.inFrame && e.clip.outFrame === t.clip.outFrame && e.clip.scoreOffsetTicks === t.clip.scoreOffsetTicks;
	}
	function Jn(t, r) {
		if (!j || !N || !v || !n) return;
		let i = n.durationFrames, a = new Map(t.filter((e) => fn(e, i)).map((e) => [e.clip.id, e])), o = new Map(r.filter((e) => fn(e, i)).map((e) => [e.clip.id, e])), s = [.../* @__PURE__ */ new Set([...a.keys(), ...o.keys()])].filter((e) => {
			let t = a.get(e), n = o.get(e);
			return !t || !n || !qn(t, n) || t.clip.instrumentId !== n.clip.instrumentId || t.clip.automation !== n.clip.automation;
		});
		if (!s.length) return;
		let c = Y(), l = Math.max(c + Xo, L), u = be(v.sampleRate);
		for (let t of [j, M]) if (t) for (let n of s) {
			let r = t.repairs.get(n);
			t.repairs.delete(n);
			let i = a.get(n), s = o.get(n), d = t.placements.get(n);
			(!i || !s || !qn(i, s)) && t.placements.delete(n);
			let f = s ? kn(t, s) : null, p = i?.clip.instrumentId === s?.clip.instrumentId && i?.score.id === s?.score.id, h = i?.clip.automation !== s?.clip.automation, g = new Map(d?.notes.map((e) => [e.noteId, e])), _ = new Map(f?.notes.map((e) => [e.noteId, e])), v = Math.min(t.end, f?.endSample ?? 0), y = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set(), x = s && Q(s.clip.instrumentId);
			if (i && s && i.score !== s.score && x && m(x) && e(x) && x.sample.zoneGroups?.length) for (let e of f?.notes ?? []) {
				if (e.startSample < l || e.startSample >= t.cursor || !g.has(e.noteId)) continue;
				let n = ln(x.sample, i.score, e.noteId), r = ln(x.sample, s.score, e.noteId);
				(n.length !== r.length || n.some((e, t) => e.id !== r[t].id)) && b.add(e.noteId);
			}
			for (let e of U.values()) {
				let r = e.plan, i = r.identity;
				if (i.occurrence !== t.clock.generation || i.clipId !== n) continue;
				let a = _.get(i.noteId);
				if ("sample" in r && a && p && r.hardEnd === v && !b.has(i.noteId) && Kn(g.get(i.noteId), a, r.oneShot)) {
					y.add(i.noteId);
					continue;
				}
				if (!("sample" in r) && a && v > r.startSample && p && (!h || r.startSample < l) && Kn(g.get(i.noteId), a, r.oneShotSamples !== void 0)) {
					let e = kr(r.startSample, a.offSample, v, r);
					if (r.offSample === e.offSample && r.endSample === e.endSample && r.boundaryFade === e.boundaryFade) {
						y.add(i.noteId);
						continue;
					}
				}
				e.plan.startSample >= c || !Gn(c, c, c + u, r, r) ? pt(r) : xt(e, c, c + u);
			}
			if (!s || !f || l >= t.cursor) continue;
			let S = Math.min(t.cursor, v);
			if (l >= S) continue;
			let C = Math.min(t.end, d?.endSample ?? 0), w = new Set(r?.notes.map((e) => e.noteId)), T = [...Ca(f.notes, l, S, hr(s.clip.automation?.tracks))].filter((e) => !y.has(e.noteId) && (w.has(e.noteId) || !p || b.has(e.noteId) || h || C !== v || !Kn(g.get(e.noteId), e)));
			T.length && t.repairs.set(n, {
				placement: s,
				notes: T,
				hardEnd: v,
				until: S
			});
		}
		N.restore([...U.values()].filter(({ plan: e }) => !Fe.has(e) && !Pe.has(e)));
	}
	function Yn(e) {
		if (!N) return;
		let t = [];
		for (let n of [j, M]) if (n) for (let [r, i] of n.repairs) {
			let { placement: a, notes: o, hardEnd: s, until: c } = i, l = Sa(o, 0, e);
			l && (I += l, Z("late-note", "Edited Instrument notes could not be replanned before their attack.", {
				occurrence: n.clock.generation,
				clipId: r,
				scoreId: a.score.id,
				noteId: ""
			}, l));
			let u = /* @__PURE__ */ new Set();
			if (e < c) for (let r of Fn(n, a, o, e, c, s, (e) => u.add(e.noteId))) t.push({
				voice: r,
				placement: a
			});
			u.size ? i.notes = o.filter((e) => u.has(e.noteId)) : n.repairs.delete(r);
		}
		t.sort((e, t) => ke(e.voice, t.voice));
		for (let e = 0; e < t.length;) {
			let { voice: n, placement: r } = t[e], i = n.layerMember?.count ?? 1;
			if (n.layerMember) {
				let n = t.slice(e, e + i).map((e) => e.voice);
				if (Fe.size && n.some((e) => [...Fe.keys()].some((t) => t.startSample < e.endSample && (U.get(t)?.endSample ?? 0) > e.startSample))) for (let e of Fe.keys()) pt(e);
				Rn(n, r, (e) => Gn(e.startSample, e.offSample, e.endSample, e)), e += i;
				continue;
			}
			if (e++, Fe.size && (!N.workletReservationFits(n) || !Gn(n.startSample, n.offSample, n.endSample, n))) for (let e of Fe.keys()) pt(e);
			N.workletReservationFits(n) ? Gn(n.startSample, n.offSample, n.endSample, n) ? Ln(n, r.clip, r.route) && N.trackWorkletEnd(n, n.endSample) : (I++, Z("edit-voice-budget", "An edited note could not fit with already scheduled voices.", n.identity)) : (I++, Z("worklet-reservation-budget", "An Instrument note was skipped because its AudioWorklet reservation budget was full.", n.identity));
		}
		t.length && N.restore([...U.values()].filter(({ plan: e }) => !Fe.has(e) && !Pe.has(e)));
	}
	function Xn(t, r, i) {
		if (!n || !v) return;
		let a = /* @__PURE__ */ new Map();
		for (let o of n.placements) {
			if (!fn(o, n.durationFrames)) continue;
			let s = Q(o.clip.instrumentId);
			if (!(!s || Qe(s.id) || !m(s) || !e(s))) for (let e of t) {
				if (!e) continue;
				let t = Math.max(r, e.clock.anchor.sample), n = Math.min(i, e.end);
				if (t >= n) continue;
				let c = kn(e, o);
				if (c) for (let e of Ca(c.notes, t, n, !1)) {
					let t = ln(s.sample, o.score, e.noteId);
					if (!t.length) continue;
					let n = a.get(s) ?? /* @__PURE__ */ new Set();
					for (let e of t) n.add(e);
					a.set(s, n);
				}
			}
		}
		q.prepareZones(a, f);
	}
	function Zn(e, t, r) {
		if (!n || !v || !N || e.cursor >= e.end) return;
		let i = Math.min(e.end, r), a = Math.max(t + Xo, e.cursor), o = Math.max(a, L), s = [], c = new Map(n.placements.map((e) => [e.clip.id, e])), l = Math.min(e.end, t + Math.ceil(Uo * v.sampleRate));
		for (let t of c.values()) fn(t, n.durationFrames) && (i = Math.min(i, Mn(e, t, o, l)));
		if (i <= e.cursor) return;
		for (let t of c.values()) {
			let { clip: r, score: c } = t;
			if (!fn(t, n.durationFrames)) continue;
			let l = kn(e, t);
			if (!l) continue;
			let u = Sa(l.notes, e.cursor, Math.min(i, a));
			u > 0 && (I += u, Z("late-note", "Instrument notes arrived too late to schedule.", {
				occurrence: e.clock.generation,
				clipId: r.id,
				scoreId: c.id,
				noteId: ""
			}, u));
			let d = Sa(l.notes, a, Math.min(i, o));
			if (d > 0 && (I += d, Z("retiring-generation", "Instrument notes were skipped while the previous transport was fading.", {
				occurrence: e.clock.generation,
				clipId: r.id,
				scoreId: c.id,
				noteId: ""
			}, d)), !(o >= i || l.endSample <= o || l.startSample >= i)) for (let n of Fn(e, t, l.notes, o, i, Math.min(l.endSample, e.end))) s.push(n);
		}
		let u = N.schedule(s, i, (e) => {
			let t = c.get(e.identity.clipId);
			return Ln(e, t.clip, t.route);
		}, (e) => Rn(e, c.get(e[0].identity.clipId)));
		for (let e of u) if (e.type === "skip") {
			I++;
			let t = e.reason === "worklet-reservation-budget" ? "AudioWorklet reservation" : e.reason === "worklet-budget" ? "AudioWorklet" : "voice";
			Z(e.reason, `An Instrument note was skipped because its ${t} budget was full.`, e.voice.identity);
		} else if (e.type === "cut") {
			let t = U.get(e.voice);
			t && xt(t, e.startSample, e.endSample);
		}
		e.cursor = i;
	}
	function Qn(t) {
		if (!t.recoverSeek || !n || !v || !N || !r) return;
		t.recoverSeek = !1;
		let i = n, a = N, o = r;
		if (j !== t || t.clock !== A || !t.clock.anchor) return;
		let s = t.clock.anchor, c = s.sampleRate, l = s.sample, d = s.frame / s.fps, f = Math.ceil(d * c), p = (e) => f + Math.round((e - d) * c), g = {
			fps: s.fps,
			bpm: i.bpm,
			sampleRate: c
		}, _ = we(Ce(c)), y = new Map(i.placements.filter((e) => fn(e, i.durationFrames)).map((e) => [e.clip.id, e]));
		if (![...y.values()].some(({ clip: t }) => {
			let n = Q(t.instrumentId);
			return n && !Qe(n.id) && m(n) && e(n) && n.sample.mode === "gate" && n.sample.zones.some((e) => e.loop);
		})) return;
		let b = (e, t, n) => Z(e, `Sample seek recovery: ${t}`, n);
		if (t.cursor <= l || l < Math.max(L, Y() + Xo)) {
			b("sample-seek-deadline", "the normal note scheduling window was not ready before the seek.");
			return;
		}
		let x = 0, S = [];
		class C extends Error {
			code;
			identity;
			constructor(e, t, n) {
				super(t), this.code = e, this.identity = n;
			}
		}
		function* w({ fromSample: n, endExclusive: r }) {
			for (let { clip: a, score: v } of y.values()) {
				let y = Q(a.instrumentId);
				if (!y || Qe(y.id)) continue;
				let b = m(y) ? null : J.getPatch(a.instrumentId, l), S = b && Or(b, c), w = b?.nodes.some(ne) ? re(b.nodes) : void 0, T = !!(b && te(b)), E = m(y) ? JSON.stringify(y.sample) : "", D = S?.releaseSamples ?? Infinity, k = S?.oneShotSamples;
				if (m(y)) {
					let { sample: t } = y, n = e(y) ? y : void 0;
					if (D = Math.round(Math.max(t.adsr.release, ...n?.sample.zones.map((e) => e.adsr?.release ?? 0) ?? []) * c), t.mode === "one-shot") {
						let { lowestPitch: t, highestPitch: r } = u(v);
						if (n) {
							k = 0;
							for (let e of n.sample.zones) {
								if (e.noteHigh < t || e.noteLow > r) continue;
								let n = q.zone(y.id, e.id, !1)?.sample;
								k = Math.max(k, ct(e, Math.max(t, e.noteLow), c, n));
							}
						} else if (!e(y)) {
							let e = q.get(y.id), n = e && {
								settings: y.sample,
								buffer: e.buffer,
								info: e.info
							};
							k = ct(y.sample, t, c, n);
						}
					}
				}
				for (let u of h(v, a, g, n - (w ? _ : 0), r, D, k, p)) {
					if (++x > Ta.inventory) throw new C("sample-seek-history-voices", "the Score history limit was exceeded.");
					if (x % 32 == 0 && l < Y() + Xo) throw new C("sample-seek-deadline", "the Score history exceeded the current audio scheduling window.");
					if (!u) continue;
					let r = {
						occurrence: t.clock.generation,
						clipId: a.id,
						scoreId: v.id,
						noteId: u.noteId
					}, h = o.loopRange;
					if (h && s.frame >= h.startFrame && s.frame < h.endFrame && u.startSample < p(h.startFrame / s.fps)) continue;
					let g = d * s.fps + (u.startSample - f) * s.fps / c, { endFrame: b } = hn(i, g, h), D = p(Math.min(a.outFrame, b) / s.fps);
					if (D <= u.startSample || D + (w ? _ : 0) <= n) continue;
					if (!m(y)) {
						if (!S || w && O !== "ready") throw new C("sample-seek-history-unavailable", "a competing Instrument was unavailable.", r);
						let e = kr(u.startSample, Math.min(u.offSample, D), D, S);
						e.endSample + (w ? _ : 0) > n && (yield {
							identity: r,
							startSample: u.startSample,
							...e,
							rawWork: T ? w.work : null,
							...w && !T ? { worklets: w } : {}
						});
						continue;
					}
					let k = e(y) ? ln(y.sample, v, u.noteId) : null, A = k === null ? q.get(y.id) : null, j = [];
					for (let [t, n] of (k ?? [null]).entries()) {
						let i = n && q.zone(y.id, n.id), a = i?.lease ? i.sample : A && !n && !e(y) ? {
							buffer: A.buffer,
							info: A.info,
							settings: y.sample
						} : null;
						if (!a) throw new C("sample-seek-not-prepared", "a required Sample Zone is not ready.", r);
						let o = dt(a, r, u, D);
						j.push({
							...o,
							hardEnd: D,
							settingsDigest: E,
							oneShot: y.sample.mode === "one-shot",
							...i && i.lease ? { zoneLease: i.lease } : {},
							...k && k.length > 1 ? { layerMember: {
								index: t,
								count: k.length
							} } : {}
						});
					}
					j.some((e) => e.endSample > n) && (yield* j);
				}
			}
		}
		try {
			let e = Da(f, c, w, (e) => !("sample" in e) || e.oneShot || e.sample.derivedSource ? !1 : (e.layerMember && !e.sample.loop && b("sample-seek-layer-nonloop", "a Layer still contains a non-looping member.", e.identity), !!e.sample.loop));
			if (!e.ok) {
				b(e.code, "the competing Score history could not be resolved within the seek budget.");
				return;
			}
			let r = l - f;
			for (let o of e.groups) {
				if (j !== t || A !== t.clock || N !== a || n !== i || me) return;
				let e = y.get(o[0].plan.identity.clipId), s = o.flatMap(({ plan: e }) => {
					if (!("sample" in e) || e.sample.derivedSource) return [];
					let n = rt(e.sample, f, c, e.buffer.sampleRate);
					if (!n || e.endSample + r > t.end) return [];
					let i = Math.max(l, e.offSample + r), a = e.endSample + r;
					return [{
						...e,
						startSample: l,
						offSample: i,
						endSample: a,
						hardEnd: e.hardEnd + r,
						seekCarry: e.startSample + r,
						sample: {
							...e.sample,
							startSample: l,
							offSample: i,
							endSample: a,
							offsetSeconds: n.offsetSeconds,
							envelope: n.envelope.map((e) => ({
								...e,
								sample: e.sample + r
							}))
						}
					}];
				}), u = (e) => Gn(l, e.offSample, e.endSample, e);
				if (s.length !== o.length || U.size - Pe.size + s.length > Qo || l < Y() + Xo || !s.every(u)) {
					b("sample-seek-reservation-budget", "a loop could not fit beside ordinary notes.", o[0].plan.identity);
					continue;
				}
				let d = (e) => {
					let [t, n] = e === "unavailable" ? ["sample-seek-graph-error", "a Sample graph could not be connected."] : e === "too-late" ? ["sample-seek-deadline", "a loop missed its audio scheduling window."] : ["sample-seek-reservation-budget", "all members of a loop could not be reserved."];
					b(t, n, o[0].plan.identity);
				};
				if (s[0].layerMember ? Rn(s, e, (e) => u(e), d) : Ln(s[0], e.clip, e.route, d)) for (let e of s) S.push(U.get(e));
			}
		} catch (e) {
			e instanceof C ? b(e.code, e.message, e.identity) : b("sample-seek-history-unavailable", "the Sample history could not be planned.");
		} finally {
			j === t && N === a && S.length && (a.restore(S.filter(({ plan: e }) => U.has(e)), !0), ot.makeRoomForTimeline());
		}
	}
	function $() {
		rr(nr, void 0);
	}
	function $n() {
		for (let t of d) {
			let n = Q(t);
			(!n || !m(n) || !e(n) || q.prepareInstrument(n, !0)) && d.delete(t);
		}
	}
	function er(e) {
		if (e.wrapFrame === null) return null;
		let t = e.clock.anchor;
		return kt({
			generation: e.clock.generation + 1,
			anchor: {
				...t,
				frame: e.wrapFrame,
				sample: e.end
			}
		});
	}
	function tr() {
		je?.advance(Y()), je?.reset(), Oe.clear();
	}
	function nr() {
		if (clearTimeout(P), F) return;
		if ($t(), en(), c !== null) {
			let t = Q(c);
			(!t || !m(t) || !e(t) || q.prepareInstrument(t)) && (c = null);
		}
		$n();
		let t = Y();
		Be.expireBefore(v?.state === "running" && (r?.playing || R) ? t + Xo : 0);
		for (let e of U.values()) {
			if (v?.state === "closed") {
				pt(e.plan);
				continue;
			}
			if (!(e.endSample > t)) {
				if (v?.state === "running" && e.graph.hasPendingWorkletTerminals()) {
					if (t - e.endSample < .25 * v.sampleRate) continue;
					Z("worklet-terminal-timeout", "An Instrument AudioWorklet did not acknowledge its final sample.", e.plan.identity);
				}
				pt(e.plan, !0);
			}
		}
		if (Vn() && tn(), s !== void 0 && v?.state === "running" && j && r?.playing) {
			if (B && O !== "error" && !me) {
				if (!B.prepare() && performance.now() < s) {
					X(), P = setTimeout($, Ho);
					return;
				}
				let e = Eo(B.read(v.sampleRate).layers, v.sampleRate, "steady");
				e && (s = void 0, r = {
					...r,
					playing: !1
				}, Mt("pause"), Oe.set("automation-start", {
					key: "automation-start",
					code: "effect-budget",
					message: e
				}));
			}
			r.playing && t >= j.clock.anchor.sample && Mt("play"), s = void 0;
		}
		if (v?.state === "running" && j && r?.playing) {
			let e = t + Math.ceil(xe * v.sampleRate);
			if (i) {
				let e = t + Math.ceil(qo * v.sampleRate);
				!M && j.end >= t && j.end < e && (M = er(j)), Xn([j, M], t, e);
			}
			(j.repairs.size || M?.repairs.size) && Yn(Math.max(t + Xo, L));
			for (let t of U.values()) "plan" in t.plan && t.plan.plan.nonlinearAutomation && t.graph.extendAutomation(e);
			!M && j.end >= t && j.end < e && (M = er(j)), !me && je && B && je.sync({
				context: v,
				mixer: () => V ??= ya(v, y),
				layers: B.read(v.sampleRate).layers,
				section: {
					anchor: j.clock.anchor,
					end: j.end,
					wrapFrame: j.wrapFrame
				},
				successor: M?.clock.anchor ?? void 0,
				now: t,
				worklet: O === "error" ? "error" : O === "ready" ? "ready" : "pending",
				boundary: () => Ot(t + 256)
			}), Zn(j, t, e), M && Zn(M, t, e), Qn(j), J.advance(t);
		} else if (!R && i && n && r && v?.state === "running" && (g?.transport.frame !== r.frame || g.transport.speed !== r.speed || g.transport.loopRange?.startFrame !== r.loopRange?.startFrame || g.transport.loopRange?.endFrame !== r.loopRange?.endFrame || g.composition !== n || g.context !== v)) {
			g = {
				transport: r,
				composition: n,
				context: v
			};
			let e = r.speed > 0 ? xn(A, {
				...r,
				audio: v,
				playing: !0
			}, "play") : null, t = e && kt(e);
			if (t?.clock.anchor) {
				let e = t.clock.anchor.sample, n = e + Math.ceil(qo * v.sampleRate);
				Xn([t, t.end < n ? er(t) : null], e, n);
			} else q.prepareZones(/* @__PURE__ */ new Map());
		}
		if (Ft(t), ot.busy && ot.update(), _e && tn(), R?.bandlimited && R.readinessDeadline === null && (!j || v?.state !== "running")) It("output"), K?.(), K = void 0, r &&= {
			...r,
			playing: !1
		}, Mt("pause");
		else if (R?.readinessDeadline === null && (!j || !v || v.state !== "running" || t >= j.clock.anchor.sample)) {
			let { onStart: e } = R;
			R = null, ce = !!(j && v?.state === "running"), e();
		} else R && performance.now() >= R.clockDeadline && (R.bandlimited && (K?.(), K = void 0), It("audio-clock-stalled"), r &&= {
			...r,
			playing: !1
		}, Mt("pause"), Z("audio-clock-stalled", "Play was canceled because the audio clock did not advance."));
		X(), (j || U.size || R || G || ot.busy) && (P = setTimeout($, Ho));
	}
	function rr(e, t) {
		try {
			return e();
		} catch {
			clearTimeout(P);
			let e = R?.countIn || R?.bandlimited ? void 0 : R?.onStart;
			(G || R?.bandlimited) && It("output"), K?.(), K = void 0, Nt(), R = null, ce = !1, A = {
				generation: A.generation,
				anchor: null
			}, j = null, M = null, tr(), ot.stopAll("graph-error");
			for (let e of U.keys()) pt(e);
			return Z("instrument-playback-error", "Music playback stopped after an audio engine error."), X(), e?.(), t;
		}
	}
	return {
		getSampleInterpolationOwner: () => Ye && Ze && {
			scope: Ze,
			enabledInstrumentIds: Ye.enabledInstrumentIds
		},
		setMasterGain(e) {
			E = e, w && v && w.gain.setTargetAtTime(e, v.currentTime, .005);
		},
		setTrialInstruments: (e) => rr(() => Bn(e), void 0),
		prepareTrialSamples: (e) => rr(() => Un(e), void 0),
		scheduleTrialNote(e) {
			try {
				return Wn(e);
			} catch {
				return !1;
			}
		},
		stopTrialNotes(e) {
			W?.cancelTrialRequests(e), e === void 0 ? Ge.clear() : Ge.delete(e), zn(!1, e === void 0 ? void 0 : (t) => t.placementId === e);
		},
		readTrialClock: () => ({
			generation: A.generation,
			audioRunning: v?.state === "running" && !!j
		}),
		setComposition: (e, t) => rr(() => Tn(e, t), void 0),
		setTransport: (e, t, n = !1) => rr(() => Lt(e, t, n), void 0),
		unlockFromGesture: (e, t, n = !1) => rr(() => Gt(e, t, n), !1),
		requestEditorStart: (e, t, n) => rr(() => Qt(e, t, n), W ? "blocked" : "pass-through"),
		requestPlayerStart: (e, t) => rr(() => Zt(e, t), "blocked"),
		requestEditorRevisit: (e, t) => rr(() => Qt(e, t, !1, !1, !1, !0), W ? "blocked" : "pass-through"),
		prepareMidiRecordingStart: (e, t, n) => rr(() => Qt(e, t, !0, n, !0) === "pending", !1),
		readMidiCountdown: () => {
			let e = R?.clickSamples;
			if (!e) return;
			let t = Y();
			return Math.min(4, 1 + e.filter((e) => e > t).length);
		},
		setMidiMetronome(e) {
			ue !== e && (ue = e, e ? $() : Nt());
		},
		activateAudioFromGesture: (e) => rr(() => rn(e), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareSampleInstrument: (e, t) => rr(() => an(e, t), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareLiveSampleInstrument: (e, t, n) => rr(() => cn(e, t, n), {
			ok: !1,
			reason: "unavailable"
		}),
		releaseLiveSamplePreparation: (e) => rr(() => on(e), void 0),
		requestInstrumentDiagnostics: (e, t) => rr(() => nn(e, t), !1),
		getSampleAuditionZoneIds(t, n, r) {
			let i = Q(t);
			return i && m(i) && e(i) ? He.select(Ue, t, i.sample, n, r).zones.map((e) => e.id) : [];
		},
		getCurrentSampleDurationFailure(e, t) {
			if (Q(e.id)?.sample === e.sample) return q.readDurationFailure(e, t);
		},
		getSampleWaveform(e, t) {
			let n = t === void 0 ? q.get(e) : q.zone(e, t, !1)?.sample;
			if (n) return "waveform" in n && n.waveform || Ct(n.buffer, n.info);
		},
		getSampleBuffer(e) {
			let t = q.get(e);
			return t && {
				buffer: t.buffer,
				info: t.info
			};
		},
		getSamplePlaybackUnavailableReason: q.reason,
		auditionSample: (e) => rr(() => dn(e), yt("graph-error", "Unable to start the Sample audio graph.")),
		getCompiledInstrumentParameters: J.getCompiledInstrumentParameters,
		readInstrumentDiagram: J.readInstrumentDiagram,
		noteOnPrepared: (e, t) => rr(() => vn(e, "prepared", t), {
			ok: !1,
			reason: "unavailable"
		}),
		noteOn: (e) => rr(() => vn(e, { gesture: e.gesture }), {
			ok: !1,
			reason: "unavailable"
		}),
		setExporting: (e) => rr(() => yn(e), void 0),
		isWaitingToStart: () => R !== null || G !== void 0,
		isPreparingInterpolationStart: () => G !== void 0,
		cancelPreparedStart(e, t = "pause") {
			return !R && !ce && !G ? !1 : ((G || R?.bandlimited) && It(t), rr(() => Lt({
				...e,
				playing: !1
			}, t), void 0), !R && !ce && !G);
		},
		readMidiRecordingDiscontinuity: () => k,
		readMidiRecordingClock: () => {
			let e = j?.clock.anchor;
			return F || me || !r?.playing || !v || v.state !== "running" || !j || !e || e.speed !== 1 ? null : la(j.clock.generation, e, j.end, j.wrapFrame !== null, v, () => performance.now());
		},
		readFrame: () => rr(() => v?.state === "running" ? s === void 0 ? Cn(A, v.currentTime) : A.anchor?.frame ?? null : null, null),
		getSnapshot: () => z,
		subscribe(e) {
			return ve.add(e), () => {
				ve.delete(e);
			};
		},
		dispose() {
			if (!F) {
				F = !0, clearTimeout(ae), clearTimeout(P), clearTimeout(oe), Nt(), It("document"), K?.(), W?.dispose(), Xe?.dispose(), ot.stopAll("disposed"), Ve.stopAll("unavailable", !0), q.clear(), J.dispose(), tr(), B?.dispose(), Be.dispose();
				for (let { plan: e } of U.values()) pt(e);
				V = null, v && (v.removeEventListener("statechange", Vt), v.removeEventListener("sinkchange", Bt), zt(), v.close().catch(() => void 0)), ve.clear();
			}
		}
	};
}
//#endregion
//#region src/music/instrumentCompilerClient.ts
function is(e, { startupMs: t = 3e3, compileMs: n = 200 } = {}) {
	let r = 0, i = 0, a = !1, o = /* @__PURE__ */ new Map();
	function s(e) {
		if (!Li(e) || e < i) throw Error("Invalid Instrument compiler generation.");
		i = e;
		for (let e of o.values()) e.cancel();
	}
	function c(c, l, u) {
		if (a || Li(c.projectGeneration) && c.projectGeneration < i || c.signal?.aborted) return Promise.resolve(u(Bi("cancelled", "Instrument compilation was cancelled.")));
		if (!Li(c.projectGeneration) || !Ri(c.instrumentId)) return Promise.resolve(u(Bi("invalid-value", "Invalid Instrument compiler identity.")));
		c.projectGeneration > i && s(c.projectGeneration);
		let d = (l ? "source:" : "patch:") + c.instrumentId;
		o.get(d)?.cancel();
		let f = c.source;
		if (typeof f != "string" || !zi(f)) return Promise.resolve(u(Bi("source-limit", "Instrument source is too large or invalid.")));
		if (r === 2 ** 53 - 1) throw Error("Instrument compile request IDs are exhausted.");
		let p = ++r;
		return new Promise((r) => {
			let a, s, m = !1, h, g = !1, _ = { cancel: () => v(Bi("cancelled", "Instrument compilation was cancelled.")) };
			function v(e, t) {
				g || (g = !0, clearTimeout(h), c.signal?.removeEventListener("abort", _.cancel), s?.port1.close(), m || s?.port2.close(), a?.terminate(), o.get(d) === _ && o.delete(d), r(u(e, t)));
			}
			o.set(d, _), c.signal?.addEventListener("abort", _.cancel, { once: !0 });
			function y(e, t) {
				let n = performance.now() + e, r = () => v(Bi("worker-timeout", t));
				h = setTimeout(() => {
					performance.now() >= n + 25 ? h = setTimeout(r, 50) : r();
				}, e);
			}
			y(t, "Instrument compiler did not start in time."), Ui(f).then((t) => {
				if (g) return;
				let r = {
					requestId: p,
					projectGeneration: c.projectGeneration,
					instrumentId: c.instrumentId,
					sourceDigest: t,
					compilerVersion: 6
				};
				a = e(), s = new MessageChannel(), a.onerror = () => v(Bi("worker-unavailable", "Instrument compiler Worker failed.")), a.onmessageerror = () => v(Bi("invalid-response", "Instrument compiler could not receive its port.")), s.port1.onmessageerror = () => v(Bi("invalid-response", "Instrument compiler reply could not be decoded."));
				let u = !1;
				s.port1.onmessage = ({ data: e }) => {
					if (!g) try {
						if (u) {
							if (o.get(d) !== _ || c.projectGeneration !== i) return _.cancel();
							if (l) {
								let { result: t, sourceMap: n } = Ji(e, r, f);
								v(t, n);
							} else v(qi(e, r));
						} else {
							if (e !== "ready") throw Error("Invalid Instrument compiler handshake.");
							u = !0, clearTimeout(h), y(n + 750, "Instrument compilation exceeded its time budget without replying."), s.port1.postMessage({
								...r,
								source: f,
								budgetMs: n,
								...l ? { includeSourceMap: !0 } : {}
							});
						}
					} catch {
						v(Bi("invalid-response", "Instrument compiler returned an invalid reply."));
					}
				}, a.postMessage("connect", [s.port2]), m = !0;
			}).catch(() => v(Bi("worker-unavailable", "Instrument compiler Worker is unavailable.")));
		});
	}
	return {
		compile: (e) => c(e, !1, (e) => e),
		compileWithSourceMap: (e) => c(e, !0, (e, t) => t ? {
			result: e,
			sourceMap: t
		} : { result: e }),
		reset: s,
		dispose() {
			a = !0, s(i);
		}
	};
}
//#endregion
//#region src/music/effectSourceOptions.ts
function as(e, t, n) {
	let r = /(?<trivia>\s+|\/\/[^\r\n\u2028\u2029]*|\/\*[^]*?\*\/)|"(?:\\(?:\r\n|[^])|[^"\\])*"|'(?:\\(?:\r\n|[^])|[^'\\])*'|\\u\{[\da-fA-F]+\}|[^\s(){},:'"\/\\]+|./gsuy;
	r.lastIndex = t;
	function i() {
		for (; r.lastIndex < n;) {
			let t = r.exec(e);
			if (!t || r.lastIndex > n) return;
			if (!t.groups?.trivia) return {
				text: t[0],
				start: t.index,
				end: r.lastIndex
			};
		}
	}
	let a = i();
	if (a?.text !== "(") return;
	do
		a = i();
	while (a?.text === "(");
	if (a?.text !== "{") return;
	let o = [];
	for (a = i(); a && a.text !== "}";) {
		let t = a.start, n = a.end;
		for (a = i(); a && a.text !== ":" && a.start === n; a = i()) n = a.end;
		if (a?.text !== ":") return;
		let r = e.slice(t, n);
		if (a = i(), !a) return;
		let s = a.start, c = s, l = 0;
		for (; a && (l || a.text !== "," && a.text !== "}"); a = i()) {
			if (a.text === "(" && l++, a.text === ")" && --l < 0) return;
			c = a.end;
		}
		if (!a || c === s) return;
		o.push({
			key: r,
			value: {
				start: s,
				end: c
			}
		}), a.text === "," && (a = i());
	}
	return a ? o : void 0;
}
function os(e) {
	let t = e[0] === "\"" || e[0] === "'";
	return (t ? e.slice(1, -1) : e).replace(/\\(u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|[0-3][0-7]{0,2}|[4-7][0-7]?|\r\n|[^])/g, (e, n) => {
		if (n.startsWith("u") || n.startsWith("x")) {
			let t = n[1] === "{" ? n.slice(2, -1) : n.slice(1), r = Number.parseInt(t, 16);
			return r <= 1114111 ? String.fromCodePoint(r) : e;
		}
		return t ? /^[0-7]/.test(n) ? String.fromCharCode(Number.parseInt(n, 8)) : /^[\r\n\u2028\u2029]/.test(n) ? "" : /^[bfnrtv]$/.test(n) ? e : n : e;
	});
}
//#endregion
//#region src/music/effectSourceMap.ts
var ss = {
	input: [],
	mix: [],
	lp: ["cutoff", "q"],
	hp: ["cutoff", "q"],
	bp: ["cutoff", "q"],
	peaking: [
		"frequency",
		"q",
		"gain"
	],
	lowShelf: ["frequency", "gain"],
	highShelf: ["frequency", "gain"],
	gain: ["level"],
	softClip: ["drive"],
	delay: ["time", "feedback"],
	tremolo: ["rate", "depth"],
	bitcrush: ["bits", "hold"],
	granular: Ga,
	modDelay: Ka
};
function cs(e) {
	let t = e.nodes.map(() => 0);
	for (let n of e.nodes) for (let e of n.inputs) t[e]++;
	let n = /* @__PURE__ */ new Set();
	for (let r = t.length - 1; r >= 0; r--) if (!(t[r] < 2 && !n.has(r))) {
		n.add(r);
		for (let t of e.nodes[r].inputs) n.add(t);
	}
	return n;
}
function ls(e, t, n) {
	return e === "granular" && t === "protect" ? "boolean" : e === "peaking" || e === "lowShelf" || e === "highShelf" ? "unsupported" : n ? "shared" : void 0;
}
function us(e) {
	let t = e.replace(/\\u(?:\{([\da-fA-F]+)\}|([\da-fA-F]{4}))/g, (e, t, n) => {
		let r = Number.parseInt(t ?? n, 16);
		return r <= 1114111 ? String.fromCodePoint(r) : e;
	});
	return /^[$_\p{ID_Start}][$_\u200c\u200d\p{ID_Continue}]*$/u.test(t) ? t : void 0;
}
function ds(e, t, n) {
	let r = /[.\p{ID_Continue}]/u;
	return !r.test(e[t.start - 1] ?? "") && !r.test(e[t.end] ?? "") && _i(e.slice(t.start, t.end)) === n;
}
function fs(e, t, n) {
	let r = () => {
		throw Error("Invalid Effect patch source map.");
	};
	if (!Array.isArray(e) || e.length !== n.nodes.length) return r();
	let i = cs(n), a = [], o = 0;
	for (let [s, c] of n.nodes.entries()) {
		let n = e[s], l = ss[c.kind];
		if (!Wi(n, [
			"nodeId",
			"range",
			"call",
			"references",
			"arguments"
		]) || n.nodeId !== s || !bi(n.range, t) || !bi(n.call, t) || !Wi(n.arguments, l) || !Array.isArray(n.references)) return r();
		let { range: u, call: d } = n;
		if (d.start < u.start || d.end > u.end || d.end - d.start > pi.tokenLength || us(t.slice(d.start, d.end)) !== c.kind || (c.kind === "input" ? d.start !== u.start || d.end !== u.end : t[u.end - 1] !== ")") || (o += n.references.length, o > Ba.expressions)) return r();
		a.push(d);
		for (let e of n.references) {
			if (!bi(e, t) || e.end - e.start > pi.tokenLength || !us(t.slice(e.start, e.end))) return r();
			a.push(e);
		}
		let f = c.kind === "granular" || c.kind === "modDelay", p = f ? as(t, d.end, u.end) : void 0;
		if (f && !p) return r();
		let m = p && new Map(p.map(({ key: e, value: t }) => [os(e), t])), h = d.end;
		for (let [e, o] of l.entries()) {
			let l = n.arguments[o], d = ls(c.kind, o, i.has(s)), p = c.controls[e];
			if (Wi(l, ["readOnly"])) {
				if (d ? l.readOnly !== d : l.readOnly !== "identifier" && l.readOnly !== "expression" && !(l.readOnly === "parameter" && typeof p != "number" && "param" in p) && (l.readOnly !== "default" || (c.kind !== "granular" || o !== "mix") && (c.kind !== "lp" && c.kind !== "hp" && c.kind !== "bp" || o !== "q") || p !== qa[c.kind][e].fallback)) return r();
			} else {
				if (d || !Wi(l, ["range", "value"]) || !bi(l.range, t) || l.range.start < h || l.range.end >= u.end || l.range.end - l.range.start > pi.tokenLength + 1 || typeof l.value != "number" || l.value !== p || !ds(t, l.range, l.value)) return r();
				if (f) {
					let e = m?.get(o);
					if (!e || l.range.start < e.start || l.range.end > e.end) return r();
				} else h = l.range.end;
				a.push(l.range);
			}
		}
	}
	a.sort((e, t) => e.start - t.start), a.some((e, t) => t > 0 && a[t - 1].end > e.start) && r();
}
function ps(e, t, n) {
	for (let e of n) {
		Object.freeze(e.range), Object.freeze(e.call);
		for (let t of e.references) Object.freeze(t);
		for (let t of Object.values(e.arguments)) "range" in t && Object.freeze(t.range), Object.freeze(t);
		Object.freeze(e.references), Object.freeze(e.arguments), Object.freeze(e);
	}
	return Object.freeze({
		identity: Object.freeze(e),
		source: t,
		nodes: Object.freeze(n)
	});
}
//#endregion
//#region src/music/effectCompilerProtocol.ts
var ms = [
	"kind",
	"projectGeneration",
	"requestId",
	"effectId",
	"sourceDigest",
	"compilerVersion"
], hs = (e) => e.length <= 1048576 && new TextEncoder().encode(e).byteLength <= 1048576, gs = Ui, _s = (e) => `effect:3:${e}`, vs = ["identity", "result"], ys = [
	"phase",
	"code",
	"message",
	"line",
	"column",
	"endLine",
	"endColumn"
], bs = {
	syntax: [
		"syntax-error",
		"source-limit",
		"unsupported-syntax"
	],
	patch: [
		"unsupported-syntax",
		"invalid-value",
		"invalid-ir",
		"source-limit"
	],
	ir: ["invalid-ir"],
	worker: [
		"cancelled",
		"invalid-response",
		"source-limit",
		"worker-timeout",
		"worker-unavailable"
	]
}, xs = () => {
	throw Error("Invalid Effect compiler message.");
}, Ss = (e) => Li(e) && e > 0, Cs = Ba.bytes + 4096, ws = Cs + 49152;
function Ts(e) {
	return !Wi(e, ms) || e.kind !== "effect" || !Ss(e.requestId) || !Li(e.projectGeneration) || !Ri(e.effectId) || e.compilerVersion !== 3 || typeof e.sourceDigest != "string" || !/^[0-9a-f]{64}$/.test(e.sourceDigest) ? xs() : e;
}
function Es(e, t) {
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
function Ds(e, t) {
	return ks(e, t).result;
}
function Os(e, t, n) {
	return ks(e, t, n);
}
function ks(e, t, n) {
	if (!(e instanceof ArrayBuffer) || e.byteLength > (n === void 0 ? Cs : ws)) return xs();
	let r = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(e));
	if (!Wi(r, vs) && (n === void 0 || !Wi(r, [...vs, "sourceMap"])) || !("sourceMap" in r) && e.byteLength > Cs) return xs();
	let i = Ts(r.identity);
	if (ms.some((e) => i[e] !== t[e])) return xs();
	let a = r.result;
	if (Wi(a, ["ok", "ir"]) && a.ok === !0) {
		ho(a.ir);
		let e = {
			ok: !0,
			ir: a.ir
		};
		return "sourceMap" in r ? (fs(r.sourceMap, n, a.ir), {
			result: e,
			sourceMap: ps(i, n, r.sourceMap)
		}) : { result: e };
	}
	if ("sourceMap" in r || !Wi(a, ["ok", "diagnostic"]) || a.ok !== !1) return xs();
	let o = a.diagnostic;
	return !Wi(o, ys) || typeof o.phase != "string" || !Object.prototype.hasOwnProperty.call(bs, o.phase) || !bs[o.phase].includes(o.code) || typeof o.message != "string" || !o.message.length || o.message.length > 512 || !Ss(o.line) || !Ss(o.column) || !Ss(o.endLine) || !Ss(o.endColumn) || o.endLine < o.line || o.endLine === o.line && o.endColumn < o.column ? xs() : { result: {
		ok: !1,
		diagnostic: o
	} };
}
//#endregion
//#region src/music/effectCompilerClient.ts
var As = 16, js = () => Es("cancelled", "Effect compilation was cancelled.");
function Ms(e, t) {
	let { compile: n, reset: r, dispose: i } = Ns(e, t);
	return {
		compile: n,
		reset: r,
		dispose: i
	};
}
function Ns(e, t = 3e3) {
	let n = 0, r = 0, i = !1, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	function s(e) {
		if (!Li(e) || e < r) throw Error("Invalid Effect compiler generation.");
		r = e;
		for (let e of a.values()) e();
		o.clear();
	}
	function c(e) {
		return u(e, !1).then(({ result: e }) => e);
	}
	function l(e) {
		return u(e, !0);
	}
	function u({ effectId: c, projectGeneration: l, source: u, signal: d }, f) {
		if (i || d?.aborted || l < r) return Promise.resolve({ result: js() });
		if (!Li(l) || !Ri(c)) return Promise.resolve({ result: Es("invalid-response", "Invalid Effect compiler identity.") });
		if (l > r && s(l), a.get(c)?.(), typeof u != "string" || !hs(u)) return Promise.resolve({ result: Es("source-limit", "Effect source exceeds 1 MiB or is invalid.") });
		if (n === 2 ** 53 - 1) throw Error("Effect compile request IDs are exhausted.");
		let p = ++n;
		return new Promise((n) => {
			let r, i, s = !1, m = !1, h, g = () => _(js());
			function _(e, t) {
				m || (m = !0, clearTimeout(h), d?.removeEventListener("abort", g), a.get(c) === g && a.delete(c), i?.port1.close(), s || i?.port2.close(), r?.terminate(), n(t ? {
					result: e,
					sourceMap: t
				} : { result: e }));
			}
			let v = (e, t) => setTimeout(() => _(Es("worker-timeout", t)), e);
			a.set(c, g), d?.addEventListener("abort", g, { once: !0 }), h = v(t, "Effect compiler did not start in time."), gs(u).then((t) => {
				if (m) return;
				let n = _s(t), a = f ? void 0 : o.get(n);
				if (a) {
					o.delete(n), o.set(n, a), _(structuredClone(a));
					return;
				}
				let d = {
					kind: "effect",
					projectGeneration: l,
					requestId: p,
					effectId: c,
					sourceDigest: t,
					compilerVersion: 3
				}, g = i = new MessageChannel();
				r = e(), r.onerror = () => _(Es("worker-unavailable", "Effect compiler Worker failed."));
				let y = () => _(Es("invalid-response", "Effect compiler returned an invalid reply."));
				r.onmessageerror = g.port1.onmessageerror = y;
				let b = !1;
				g.port1.onmessage = ({ data: e }) => {
					if (!m) try {
						if (!b) {
							if (e !== "ready") return y();
							b = !0, clearTimeout(h), h = v(1500, "Effect compilation exceeded its time budget without replying.");
							let t = {
								...d,
								source: u,
								budgetMs: 750
							};
							g.port1.postMessage(f ? {
								...t,
								includeSourceMap: !0
							} : t);
							return;
						}
						let { result: t, sourceMap: r } = f ? Os(e, d, u) : {
							result: Ds(e, d),
							sourceMap: void 0
						};
						!f && t.ok && (o.set(n, structuredClone(t)), o.size > As && o.delete(o.keys().next().value)), _(t, r);
					} catch {
						y();
					}
				}, r.postMessage("connect", [g.port2]), s = !0;
			}).catch(() => _(Es("worker-unavailable", "Effect compiler Worker is unavailable.")));
		});
	}
	return {
		compile: c,
		compileWithSourceMap: l,
		reset: s,
		dispose() {
			i = !0, s(r);
		}
	};
}
//#endregion
//#region src/music/musicBrowserDelivery.ts
function Ps(e) {
	let { compile: t, reset: n, releaseIdle: r, dispose: i } = Fs(e);
	return {
		compile: t,
		reset: n,
		releaseIdle: r,
		dispose: i
	};
}
function Fs(e) {
	let t = Ls("open", e), n = is(t.createWorker, { startupMs: t.startupMs });
	return {
		...n,
		releaseIdle: t.releaseIdle,
		dispose: () => t.dispose(n.dispose)
	};
}
function Is(e) {
	let t = Ls("open-effect", e), n = Ms(t.createWorker, t.startupMs);
	return {
		...n,
		releaseIdle: t.releaseIdle,
		dispose: () => t.dispose(n.dispose)
	};
}
function Ls(e, { extendBootstrapRetry: t = !1, extendedBootstrap: n = !1, source: r } = {}) {
	let i = null, a = null, o = null, s = !1, c = 0, l, u, d = 0, f = /* @__PURE__ */ new Map();
	function p() {
		if (o) return o;
		let c = ++d === 2 && t || n ? 4200 : 2800, p = i = document.createElement("iframe");
		p.title = e === "open" ? "Instrument compiler" : "Effect compiler", p.hidden = !0, p.sandbox.add("allow-scripts"), r && "srcdoc" in r ? p.srcdoc = r.srcdoc : p.src = r?.url ?? new URL("./music-compiler.html", document.baseURI).href;
		let m = u = new AbortController();
		return o = new Promise((e, t) => {
			let n = new MessageChannel(), r = !1, u = () => {
				clearTimeout(d), m.abort(), n.port1.close(), r || n.port2.close(), p.remove(), i === p && (i = null, a = null, o = null, l = void 0), t(/* @__PURE__ */ Error("Music compiler bootstrap is unavailable."));
			};
			l = u;
			let d = setTimeout(u, c);
			n.port1.onmessage = ({ data: t }) => {
				if (a !== n.port1) {
					if (t !== "ready" || s) {
						u();
						return;
					}
					a = n.port1, clearTimeout(d), l = void 0, e(a);
				} else t?.error === !0 && f.get(t.id)?.onerror?.(new ErrorEvent("error"));
			}, p.addEventListener("load", () => {
				if (!(i !== p || !p.contentWindow)) try {
					p.contentWindow.postMessage("macroflush-instrument-compiler", "*", [n.port2]), r = !0;
				} catch {
					u();
				}
			}, {
				once: !0,
				signal: m.signal
			}), document.body.append(p);
		}), o;
	}
	function m() {
		let t = ++c, n = !1, r = !1, i = {
			onerror: null,
			onmessageerror: null,
			postMessage(a, o) {
				if (a !== "connect" || !Array.isArray(o) || o.length !== 1 || !(o[0] instanceof MessagePort)) throw Error("Invalid compiler Worker connection.");
				let [c] = o;
				p().then((i) => {
					if (s || r) {
						c.close();
						return;
					}
					i.postMessage({
						type: e,
						id: t
					}, [c]), n = !0;
				}).catch(() => {
					c.close(), r || i.onerror?.(new ErrorEvent("error"));
				});
			},
			terminate() {
				r || (r = !0, f.delete(t), n && a?.postMessage({
					type: "terminate",
					id: t
				}));
			}
		};
		return f.set(t, i), i;
	}
	function h() {
		f.size || g();
	}
	function g() {
		l?.(), u?.abort(), u = void 0, a?.postMessage("dispose"), a?.close(), i?.remove(), a = null, i = null, o = null, d = 0;
	}
	return {
		createWorker: m,
		startupMs: t || n ? 4500 : 3e3,
		releaseIdle: h,
		dispose(e) {
			s = !0;
			try {
				e();
			} finally {
				g();
			}
		}
	};
}
//#endregion
//#region src/player/playerMusicTransport.ts
var Rs = 500, zs = .1, Bs = 1e3, Vs = 3;
function Hs(e, t, n, r) {
	let i, a, o = !1, s = !0, c = !1, l, u, d, f = [], p, m = !1, h = 0;
	function g() {
		f = [], c && (c = !1, n(!1));
	}
	function _() {
		clearTimeout(d), m = !1, a?.playing && (a = {
			...a,
			playing: !1
		}, !(p && (p = void 0, r?.cancelPreparedStart(a))) && e.setTransport(a, "pause"));
	}
	function v(e) {
		s = e, s || _();
	}
	return {
		setIntent(e) {
			o !== e && (o = e, g(), e || _());
		},
		setVisible: v,
		setRoot(t) {
			_(), g(), i = t, l = u = void 0, a = {
				frame: 0,
				fps: t.fps,
				playing: !1,
				speed: 1,
				loopRange: null
			}, e.setComposition(t, a);
		},
		boundsChanged() {
			g(), l = void 0, _();
		},
		visit(v) {
			if (!i || !a) return;
			p && performance.now() >= h && _();
			let { speed: y, loopRange: b, cueStopped: x } = v;
			if (!Number.isFinite(v.frame) || v.frame < 0) {
				_();
				return;
			}
			let S = v.frame % i.durationFrames, C = l;
			l = S;
			let w = u !== void 0 && y !== u;
			u = y;
			let T = v.cause ?? "tick";
			if ((T !== "tick" || w) && g(), !o || !s || x || y <= 0 || c || !i.placements.length) {
				_();
				return;
			}
			if (w && T === "tick" && (T = "rate"), !a.playing && T === "tick" && (T = "play"), T === "tick" && C !== void 0 && S < C && (T = C >= i.durationFrames / 2 && S < i.durationFrames / 2 ? "wrap" : "seek"), T === "tick" && p && S >= p.endFrame && (T = "bounds"), T === "tick" && t === "follower" && !p && !m) {
				let t = e.readFrame();
				if (t !== null && Math.abs(t - S) > Math.max(1, i.fps * zs)) {
					let e = performance.now();
					if (f = f.filter((t) => e - t < Bs), f.push(e), f.length >= Vs) {
						c = !0, _(), n(!0);
						return;
					}
					T = "seek";
				}
			}
			if (a = {
				frame: S,
				fps: i.fps,
				playing: !0,
				speed: y,
				loopRange: b
			}, r) {
				if (h = performance.now() + Rs, clearTimeout(d), d = setTimeout(_, Rs), T === "tick" && (p || m)) return;
				if (T !== "tick") {
					p && (p = void 0, r.cancelPreparedStart(a, "bounds"));
					let e = p = { endFrame: hn(i, S, b).endFrame };
					m = !1;
					let t = r.requestPlayerStart(a, (t) => {
						if (p === e) {
							if (p = void 0, a && (t === "retry" || performance.now() >= h)) {
								clearTimeout(d), a = {
									...a,
									playing: !1
								};
								return;
							}
							return m = t === "failed", t === "ready" ? a : void 0;
						}
					});
					if (t === "pending" || (p = void 0, m = t === "blocked", m)) return;
				}
			}
			v.cause === "seek" && !w && i.sampleSeekMode === "resume-loop" ? e.setTransport(a, T, !0) : e.setTransport(a, T), r || (clearTimeout(d), d = setTimeout(_, Rs));
		},
		readTime() {
			let t = a?.playing && !p && !m ? e.readFrame() : null;
			return t === null || !i ? null : t / i.fps;
		},
		dispose() {
			r ? _() : clearTimeout(d);
		}
	};
}
//#endregion
//#region src/player/playerMusicWorklet.ts
var Us = "music-raw-worklet.js", Ws = 3e3;
function Gs(e) {
	return new Promise((t, n) => {
		let r = () => {
			clearTimeout(o), e.removeEventListener("abort", a);
		}, i = (e) => {
			r(), n(e);
		}, a = () => i(e.reason), o = setTimeout(() => i(/* @__PURE__ */ Error("Player AudioWorklet fallback timed out.")), Ws);
		e.addEventListener("abort", a, { once: !0 }), import("./playerMusicWorkletFallback-DxqXGONg.js").then((e) => {
			r(), t(e.workletDataUrl);
		}, i);
	});
}
async function Ks(e, t) {
	t.throwIfAborted();
	let n = e.audioWorklet;
	if (!n) throw Error("Player AudioWorklet is unavailable.");
	let r = new URL(Us, import.meta.url);
	if (r.protocol !== "file:") try {
		await n.addModule(r.href);
		return;
	} catch {
		t.throwIfAborted();
	}
	let i = await Gs(t);
	if (t.throwIfAborted(), !i) throw Error("Player AudioWorklet fallback is unavailable.");
	await n.addModule(i);
}
//#endregion
//#region src/player/playerMusicPlanningWorkerSource.ts
var qs = "\"use strict\";(()=>{var nn=Object.defineProperty;var tn=(e,n,r)=>n in e?nn(e,n,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[n]=r;var Y=(e,n,r)=>tn(e,typeof n!=\"symbol\"?n+\"\":n,r);var rn=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);function Z(e){return typeof e==\"string\"&&/^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(e)&&!rn.has(e)}var on=1;var F=Object.freeze({state:8,locals:16,stack:32,instructions:256,work:64,loopDepth:2,loopProduct:16}),sn=Object.freeze({voices:24,workPerSample:24*F.work});var an=[\"t\",\"note\",\"vel\",\"sampleRate\"],ae=Object.freeze([{name:\"sin\",arity:1,cost:4,evaluate:Math.sin},{name:\"cos\",arity:1,cost:4,evaluate:Math.cos},{name:\"abs\",arity:1,cost:1,evaluate:Math.abs},{name:\"min\",arity:2,cost:1,evaluate:Math.min},{name:\"max\",arity:2,cost:1,evaluate:Math.max},{name:\"floor\",arity:1,cost:1,evaluate:Math.floor},{name:\"ceil\",arity:1,cost:1,evaluate:Math.ceil},{name:\"sqrt\",arity:1,cost:3,evaluate:Math.sqrt},{name:\"midiToHz\",arity:1,cost:5,evaluate:e=>440*2**((e-69)/12)}]);function M(e){throw new Error(`Invalid raw program. ${e}`)}var T=(e,n,r)=>typeof e==\"number\"&&Number.isInteger(e)&&e>=n&&e<=r;function un(e){let n=e;(!n||typeof n!=\"object\"||n.version!==on||Object.keys(n).some(t=>![\"version\",\"state\",\"locals\",\"instructions\"].includes(t))||!Array.isArray(n.state)||n.state.length>F.state||!T(n.locals,0,F.locals)||!Array.isArray(n.instructions)||!T(n.instructions.length,1,F.instructions))&&M(\"Bad version or limits.\");let r=new Set;for(let t of n.state)(!t||typeof t!=\"object\"||!Z(t.name)||r.has(t.name)||!Number.isFinite(t.initial)||Object.is(t.initial,-0)||Object.keys(t).some(o=>o!==\"name\"&&o!==\"initial\"))&&M(\"Invalid state slot.\"),r.add(t.name);return n}function ke(e){let n=un(e),{instructions:r}=n,t=[0],o=[0],i=0,m=0;for(let[u,f]of r.entries()){(!Array.isArray(f)||!T(f[0],0,22))&&M(\"Unknown opcode.\");let[s,a]=f,p=u+1,d=0,l=0,y=1,I=s<=5||s===19||s===20||s===21;switch((f.length!==(I?2:1)||I&&typeof a!=\"number\")&&M(\"Invalid instruction operand.\"),s){case 0:Number.isFinite(a)||M(\"Non-finite literal.\"),Object.is(a,-0)&&M(\"Non-canonical literal.\"),l=1;break;case 1:T(a,0,an.length-1)||M(\"Invalid input slot.\"),l=1;break;case 2:case 4:T(a,0,n.state.length-1)||M(\"Invalid state slot.\"),d=s===4?1:0,l=1-d;break;case 3:case 5:T(a,0,n.locals-1)||M(\"Invalid local slot.\"),d=s===5?1:0,l=1-d;break;case 11:case 12:d=l=1;break;case 21:case 20:T(a,p,r.length-1)||M(\"Jump must target a later instruction.\"),d=s===21?1:0;break;case 19:T(a,0,ae.length-1)||M(\"Unrecognized math operation.\"),d=ae[a].arity,y=ae[a].cost,l=1;break;case 22:d=1;break;default:d=2,l=1}let c=t[u],b=o[u];(c===void 0||b===void 0)&&M(\"Unreachable instruction.\"),(c<d||s===22&&c!==1)&&M(\"Stack underflow or invalid return.\");let h=c-d+l,g=b+y;if(i=Math.max(i,h),m=Math.max(m,g),(i>F.stack||m>F.work)&&M(\"Execution budget exceeded.\"),s===22)continue;let w=k=>{k>=r.length&&M(\"Missing return.\"),t[k]!==void 0&&t[k]!==h&&M(\"Branches have different stack heights.\"),t[k]=h,o[k]=Math.max(o[k]??0,g)};s!==20&&w(p),(s===20||s===21)&&w(a)}return{program:n,maxWork:m,stackSize:i}}var pt=Object.freeze({nodes:64,connections:128,depth:32,expressions:256,params:32,bytes:128*1024}),K=Object.freeze({portableNyquist:44100/2,filterQ:1e3,gain:16,softClipDrive:16}),we=Object.freeze({nodes:4,workPerSample:128,softClipWork:8,activeNodes:80,scheduledNodes:128}),mn=60,ce=2**-126;function H(e){return e.version<4&&e.nodes[0].kind===\"raw\"}function me(e){return e.kind===\"raw\"||e.kind===\"softClip\"}function Se(e){let n=0,r=0,t=0;for(let o of e)o.kind===\"raw\"?(r++,t+=ke(o.program).maxWork):o.kind===\"softClip\"&&(t+=we.softClipWork),me(o)&&n++;return{count:n,raw:r,work:t}}var ue=class extends Error{constructor(r,t){super(r);Y(this,\"expression\",t)}};function ee(e,n){let r=`Invalid Instrument IR. ${e}`;throw n?new ue(r,n.expression):new Error(r)}function ln(e,n,r){return(!e||typeof e!=\"object\"||Array.isArray(e)||Object.keys(e).some(t=>!n.includes(t)))&&ee(`Invalid ${r}.`),e}function pn(e,n){return(typeof e!=\"number\"||!Number.isFinite(e))&&ee(`Non-finite ${n}.`),Object.is(e,-0)&&ee(`Non-canonical ${n}.`),e}function Me(e,n,r){switch(e){case\"<\":return n<r;case\"<=\":return n<=r;case\">\":return n>r;case\">=\":return n>=r;case\"===\":return n===r;case\"!==\":return n!==r}}function xe(e){let n=ln(e,[\"attack\",\"decay\",\"sustain\",\"release\"],\"ADSR\");for(let[r,t]of[[\"attack\",60],[\"decay\",60],[\"sustain\",1],[\"release\",mn]]){let o=pn(n[r],`ADSR ${r}`);(o<0||o>t)&&ee(`ADSR ${r} must be between 0 and ${t}.`)}}var ve=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];function dn(e){return e}function fn(e){return e*e}function bn(e){return e*(2-e)}function hn(e){return e<.5?2*e*e:-1+(4-2*e)*e}function yn(e){return e*e*e}function gn(e){return 1+--e*e*e}function In(e){return e<.5?4*e*e*e:(e-1)*(2*e-2)*(2*e-2)+1}function kn(e){return e===1?1:1-Math.cos(e*Math.PI/2)}function wn(e){return Math.sin(e*Math.PI/2)}function Sn(e){return e===0||e===.5||e===1?e:(1-Math.cos(Math.PI*e))/2}function Mn(e){return e===0?0:Math.pow(2,10*e-10)}function xn(e){return e===1?1:1-Math.pow(2,-10*e)}function vn(e){return e===0||e===1?e:e<.5?Math.pow(2,20*e-10)/2:(2-Math.pow(2,-20*e+10))/2}function En(e){return e**4}function An(e){return 1-(1-e)**4}function Pn(e){return e<.5?8*e**4:1-(-2*e+2)**4/2}function Rn(e){return e**5}function On(e){return 1-(1-e)**5}function Tn(e){return e<.5?16*e**5:1-(-2*e+2)**5/2}function Nn(e){return 1-Math.sqrt(Math.max(0,1-e**2))}function Cn(e){return Math.sqrt(Math.max(0,1-(e-1)**2))}function _n(e){return e<.5?(1-Math.sqrt(Math.max(0,1-(2*e)**2)))/2:(Math.sqrt(Math.max(0,1-(-2*e+2)**2))+1)/2}function Fn(e){return e===0||e===1?e:2.70158*e**3-1.70158*e**2}function $n(e){return e===0||e===1?e:1+2.70158*(e-1)**3+1.70158*(e-1)**2}function Vn(e){if(e===0||e===1)return e;let n=1.70158*1.525;return e<.5?(2*e)**2*((n+1)*2*e-n)/2:((2*e-2)**2*((n+1)*(2*e-2)+n)+2)/2}function qn(e){return e===0||e===1?e:-(2**(10*e-10))*Math.sin((10*e-10.75)*(2*Math.PI/3))}function Ln(e){return e===0||e===1?e:2**(-10*e)*Math.sin((10*e-.75)*(2*Math.PI/3))+1}function Dn(e){if(e===0||e===1)return e;let n=Math.sin((20*e-11.125)*(2*Math.PI/4.5));return e<.5?-(2**(20*e-10)*n)/2:2**(-20*e+10)*n/2+1}function ne(e){if(e===0||e===1)return e;let n=7.5625,r=2.75;return e<1/r?n*e*e:e<2/r?n*(e-1.5/r)**2+.75:e<2.5/r?n*(e-2.25/r)**2+.9375:n*(e-2.625/r)**2+.984375}function Un(e){return e===0||e===1?e:1-ne(1-e)}function zn(e){return e===0||e===1?e:e<.5?(1-ne(1-2*e))/2:(1+ne(2*e-1))/2}function jn(e){return e*e*(3-2*e)}function Wn(e){return e**3*(e*(e*6-15)+10)}var Bn={linear:dn,quadIn:fn,quadOut:bn,quadInOut:hn,cubicIn:yn,cubicOut:gn,cubicInOut:In,quartIn:En,quartOut:An,quartInOut:Pn,quintIn:Rn,quintOut:On,quintInOut:Tn,sineIn:kn,sineOut:wn,sineInOut:Sn,expoIn:Mn,expoOut:xn,expoInOut:vn,circIn:Nn,circOut:Cn,circInOut:_n,backIn:Fn,backOut:$n,backInOut:Vn,elasticIn:qn,elasticOut:Ln,elasticInOut:Dn,bounceIn:Un,bounceOut:ne,bounceInOut:zn,smoothStep:jn,smootherStep:Wn};function Zn(e,n){let[r=0,t=0,o=1,i=1]=n,m=pe(e),u=m;for(let a=0;a<8;a+=1){let p=le(u,0,r,o,1)-m,d=Kn(u,0,r,o,1);if(Math.abs(p)<1e-5||Math.abs(d)<1e-5)break;u=pe(u-p/d)}let f=0,s=1;for(let a=0;a<12;a+=1){let p=le(u,0,r,o,1);if(Math.abs(p-m)<1e-5)break;p<m?f=u:s=u,u=(f+s)/2}return le(u,0,t,i,1)}function Ee(e,n,r){let t=pe(n);return e===\"step\"?0:e===\"bezier\"?Zn(t,r??[.25,.1,.25,1]):Bn[e]?.(t)??t}function le(e,n,r,t,o){let i=1-e;return i**3*n+3*i**2*e*r+3*i*e**2*t+e**3*o}function Kn(e,n,r,t,o){let i=1-e;return 3*i**2*(r-n)+6*i*e*(t-r)+3*e**2*(o-t)}function pe(e){return Math.max(0,Math.min(1,e))}var gt=2**31-1;var Hn=[...ve,\"bezier\"],It=new Set(Hn);var Gn=[.25,.1,.25,1];function D(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function te(e,n,r){if(e!==\"bezier\")return Ee(e,n);if(n<=0)return 0;if(n>=1)return 1;let[t,o,i,m]=r??Gn;if(t===o&&i===m)return n;let u=0,f=1,s=n;for(let a=0;a<8;a++){let p=D(s,t,i);if(p===n)return D(s,o,m);p<n?u=s:f=s;let d=1-s,l=3*(d*d*t+2*d*s*(i-t)+s*s*(1-i));if(l<=1e-4)break;let y=(p-n)/l;if(Math.abs(y)<=1e-13)return D(s-y,o,m);let I=s-y;if(I<=u||I>=f)break;s=I}for(let a=0;a<46;a++){let p=(u+f)*.5,d=D(p,t,i);if(d===n)return D(p,o,m);d<n?u=p:f=p}return D((u+f)*.5,o,m)}function U(e,n){let r=0,t=e.length;for(;r<t;){let o=r+t>>>1;e[o].frame<=n?r=o+1:t=o}return r}function re(e,n){if(!e.length)return;let r=U(e,n);if(!r)return e[0].value;let t=e[r-1],o=e[r];if(!o||t.easing===\"step\"||n===t.frame)return t.value;let i=(n-t.frame)/(o.frame-t.frame),m=t.easing===\"linear\"?i:te(t.easing,i,t.bezier);return t.value*(1-m)+o.value*m}function G(e,n){return Math.max(e.min??-1/0,Math.min(e.max??1/0,n??e.default))}var de={names:[],varying:[],nonlinear:[],conditional:[]},Ae=new WeakMap,Pe=new WeakMap,X=e=>[...new Set(e.flat())];function z(e){let n=Ae.get(e);if(n)return n;let r;switch(e.kind){case\"number\":case\"note\":case\"vel\":return de;case\"param\":r={...de,names:[e.name],varying:[e.name]};break;case\"midiToHz\":{let t=z(e.input);r={...t,nonlinear:t.varying};break}case\"compare\":case\"select\":{let t=e.kind===\"compare\"?[e.left,e.right]:[e.condition,e.whenTrue,e.whenFalse],o=X(t.map(i=>z(i).names));r={...de,names:o,conditional:o};break}default:{let t=z(e.left),o=z(e.right),i=X([t.names,o.names]),m=X([t.varying,o.varying]),u=e.kind===\"mul\"&&t.varying.length&&o.varying.length||e.kind===\"div\"&&o.varying.length?m:X([t.nonlinear,o.nonlinear]);r={names:i,varying:m,nonlinear:u,conditional:X([t.conditional,o.conditional])}}}return Ae.set(e,r),r}function oe(e){return z(e).names}function Re(e){let n=Pe.get(e);if(n)return n;let r=new Set,t=new Map,o=new Set,i=new Set;function m(s,a){let{names:p,nonlinear:d,conditional:l}=z(s);for(let y of p)r.add(y);if(a)for(let y of p)t.set(y,a);for(let y of d)i.add(y);for(let y of l)o.add(y)}function u(s,a){m(s.kind===\"value\"?s.value:s.scale,a)}for(let s of e.nodes)switch(s.kind){case\"osc\":s.frequency.kind===\"sweep\"?(m(s.frequency.from,\"Pitch sweep endpoints cannot be animated.\"),m(s.frequency.to,\"Pitch sweep endpoints cannot be animated.\")):m(s.frequency,\"Oscillator pitch cannot be animated.\");break;case\"gain\":u(s.level);break;case\"softClip\":m(s.drive,\"Instrument softClip drive cannot be keyframed.\");break;case\"lp\":case\"hp\":case\"bp\":u(s.cutoff,s.cutoff.kind===\"envelope\"?\"A filter cutoff with ADSR cannot be animated.\":void 0),m(s.q,\"Filter Q cannot be animated.\");break}let f=Object.fromEntries(e.params.map(({name:s})=>{let a=H(e)?\"Raw patches cannot read declared parameters.\":t.get(s)??(o.has(s)?\"Parameters used in select() or a comparison cannot be keyframed.\":i.has(s)?\"An automated control requires a linear expression of its parameters.\":r.has(s)?void 0:\"This parameter does not control the patch.\");return[s,a?{supported:!1,reason:a}:{supported:!0}]}));return Pe.set(e,f),f}function fe(e,n){return .8*(n?Math.min(1,.002*Math.max(20,e)):2e-4)}function Oe(e,n){return e>=0&&e<=n}function Te(e,n){let r=[0],t=[[0,e.length-1]];for(;t.length;){let[o,i]=t.pop(),m=e[o],u=e[i],f=1,s=0;for(let a=o+1;a<i;a++){let p=e[a],d=ie(m,u,a-o,i-o);if(Oe(p,n.max)&&!Oe(d,n.max)){s=a;break}let l=Math.abs(d-p)/fe(p,n.frequency);l>f&&(s=a,f=l)}s?t.push([s,i],[o,s]):r.push(i)}return r}function ie(e,n,r,t){if(e===n||r===0)return e;if(r===t)return n;let o=r/t;return e*(1-o)+n*o}function Xn(e,n,r){if(e===\"sineInOut\")return Math.PI**2/2;if(e===\"sineIn\"||e===\"sineOut\")return(Math.PI/2)**2;if(e===\"smoothStep\")return 6;if(e===\"smootherStep\")return 15;if(e===\"backInOut\")return 80;if(e===\"backIn\"||e===\"backOut\")return 20;if(e===\"elasticInOut\"&&n>0&&r<1&&(r<=.5||n>=.5)){let t=20*Math.LN2,o=40*Math.PI/4.5;return(t*t+o*o)*2**(r<=.5?20*r-11:9-20*n)}if(e===\"bounceOut\"&&[1/2.75,2/2.75,2.5/2.75].every(t=>r<=t||n>=t))return 15.125}function be(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function Ne(e,n,r){let t=1-e;return 3*(t*t*n+2*t*e*(r-n)+e*e*(1-r))}function Ce(e,n,r,t){if(e===0||e===1)return e;let o=e+(t?1e-14:-1e-14),i=0,m=1;for(let u=0;u<44;u++){let f=(i+m)*.5;be(f,n,r)<o?i=f:m=f}return t?m:i}function _e(e,n,r,t){let o=(n-e)/3,i=be(e,r,t),m=be(n,r,t);return[i,i+o*Ne(e,r,t),m-o*Ne(n,r,t),m]}function Fe(e,n,r,t,o,i,m){let u=n.frame-e.frame,f=(r-e.frame)/u,s=(t-e.frame)/u;if(s-f<1e-8)return!1;let a=n.value-e.value,p=te(e.easing,f,e.bezier),d=te(e.easing,s,e.bezier),l,y,I;if(e.easing===\"bezier\"){let[k,A,R,x]=e.bezier??[.25,.1,.25,1],S=Ce(f,k,R,!1),v=Ce(s,k,R,!0),P=_e(S,v,k,R),N=_e(S,v,A,x),C=(d-p)/(s-f);I=Math.max(...N.map((Q,L)=>Math.abs(Q-(p+(P[L]-f)*C))))+1e-13*(1+Math.abs(C)),l=Math.min(...N),y=Math.max(...N)}else{let k=Xn(e.easing,f,s);if(k===void 0)return!1;I=k*(s-f)**2/8,l=Math.min(p,d)-I,y=Math.max(p,d)+I}let c=e.value+a*l,b=e.value+a*y,h=Math.min(c,b),g=Math.max(c,b),w=(1+Math.abs(e.value)+Math.abs(n.value))*1e-10;return h-w>=Math.max(0,o.min??-1/0)&&g+w<=Math.min(i,o.max??1/0)&&I*Math.abs(a)+w<=fe(h,m)}var Qn=4*1024*1024,$e=16384,$=new Map,V=new Map,Ve=new WeakMap,he=0,ye=0,Yn=0;function j(e){let n=Ve.get(e);return n===void 0&&Ve.set(e,n=++Yn),n}function qe(e){return e.offsets.byteLength+e.levels.byteLength+(e.outside?.byteLength??0)+128}function Le(e,n,r,t,o,i){let m=e&&$.get(e);if(m)return $.delete(e),$.set(e,m),m;let u;if(i?.())u={offsets:Uint16Array.of(0,r-n),levels:Float64Array.of(t(n),t(r))};else{let s=Float64Array.from({length:r-n+1},(p,d)=>t(n+d)),a=Te(s,o);u={offsets:Uint16Array.from(a),levels:Float64Array.from(a,p=>s[p]),...s.some(p=>p<0||p>o.max)?{outside:s}:{}}}if(!e)return u;let f=qe(u);for(;he+f>Qn&&$.size;){let[s,a]=$.entries().next().value;he-=qe(a),$.delete(s)}return $.set(e,u),he+=f,u}var De=1024;var et=4096;function ze(e){return new Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`)}function je(e,n,r){return r?Math.min(et,De+256*Math.max(0,Math.ceil(e/n)-1)):De}function ge(e){return e.easing!==\"linear\"&&e.easing!==\"step\"}function We(e,n,r){return!!(e&&Object.values(e).some(t=>t.some((o,i)=>ge(o)&&o.frame<r-1&&t[i+1]?.frame>n)))}function Be(e,n,r){if(!n)return;let t=Re(e),o=Object.entries(n).filter(([i])=>{let m=t[i];if(!m)return!1;if(m.supported)return!0;let u=`Instrument parameter \"${i}\" cannot be animated. ${m.reason}`;if(!r)throw new Error(u);return r(u),!1});return o.length===Object.keys(n).length?n:o.length?Object.fromEntries(o):void 0}function Ze(e,n,r,t){for(let o of[r.min,r.max]){if(o===void 0||o<=Math.min(e.value,n.value)||o>=Math.max(e.value,n.value))continue;let i=Math.max(Math.abs(e.value),Math.abs(n.value)),m=(o/i-e.value/i)/(n.value/i-e.value/i),u=e.frame+m*(n.frame-e.frame);t(Math.floor(u)),t(Math.ceil(u))}}function Ke(e,n,r,t,o,i,m,u){let f=oe(e).filter(p=>n[p]);if(!f.length)return;if(f.some(p=>n[p].some((d,l,y)=>ge(d)&&d.frame<o-1&&y[l+1]?.frame>t))){let p=u.cacheKey===void 0?void 0:`${j(n)}:${j(e)}:${u.cacheKey}`;if(u.unitScale===void 0||f.length!==1)return Ue(f,n,r,t,o,i,m,u,p);let d=f[0],l=`${j(n[d])}:${j(r.get(d))}:${u.sampleRate}:${u.max}:${u.frequency}:${u.unitScale}:${t}:${o}`,y=V.get(l);if(y){if(y.length>m)throw ze(m);return V.delete(l),V.set(l,y),y}let I=Ue(f,n,r,t,o,i,m,u,p);for(;ye+I.length>$e&&V.size;){let[c,b]=V.entries().next().value;ye-=b.length,V.delete(c)}return I.length<=$e&&(V.set(l,I),ye+=I.length),I}let s=new Map;function a(p,d=\"ramp\"){if(!(p<t||p>=o)&&((d===\"set\"||!s.has(p))&&s.set(p,d),s.size>m))throw new Error(\"Instrument automation exceeds the event limit for one voice.\")}a(t,\"set\"),a(o-1);for(let p of f){let d=n[p];for(let l=Math.max(0,U(d,t)-1);l<d.length;l++){let y=d[l],I=d[l+1];if(y.frame>=o||(a(y.frame),!I))break;y.easing===\"step\"?(a(I.frame-1),a(I.frame,\"set\")):Ze(y,I,r.get(p),a)}}return[...s].sort(([p],[d])=>p-d).map(([p,d])=>({sample:p,kind:d,level:u.validate(i(p))}))}function Ue(e,n,r,t,o,i,m,u,f){let s=new Map;function a(b,h=\"ramp\"){(!s.has(b)||h===\"set\")&&s.set(b,h)}for(let b of e){let h=n[b],g=Math.max(0,U(h,t)-1);for(let w=g;w<h.length;w++){let k=h[w],A=h[w+1];if(a(k.frame,h[w-1]?.easing===\"step\"?\"set\":\"ramp\"),k.frame>=o||!A)break;k.easing===\"step\"?a(A.frame-1):k.easing===\"linear\"&&Ze(k,A,r.get(b),a)}}let p=[...s.keys()].sort((b,h)=>b-h),d=new Map,l=u.unitScale===void 0||e.length!==1?void 0:{track:n[e[0]],declaration:r.get(e[0]),scale:u.unitScale},y=Math.max(1,Math.min(1024,Math.round(u.sampleRate*512/48e3))),I=0;function c(b,h,g=\"ramp\"){if(b<t||b>=o)return;if((!d.get(b)||g===\"set\")&&d.set(b,{sample:b,level:u.validate(h),kind:b===t?\"set\":g}),d.size>m)throw ze(m)}t<p[0]&&c(t,i(t)),o-1>p[p.length-1]&&c(o-1,i(o-1));for(let b=0;b<p.length;b++){let h=p[b],g=p[b+1];if(h>=o)break;if(c(h,i(h),s.get(h)),g===void 0||g<=t)continue;let w=Math.max(t,h),k=Math.min(o-1,g);if(s.get(g)===\"set\"){c(w,i(w));continue}if(!e.some(S=>{let v=n[S],P=U(v,h);return P>0&&P<v.length&&ge(v[P-1])})){c(w,i(w)),c(k,i(k));continue}let R=h+Math.floor((w-h)/y)*y,x=l?U(l.track,h):0;for(let S=R;S<g&&S<=k;S+=y){let v=Math.min(g,S+y);if((I+=v-S+1)>u.sampleRate*64)throw new Error(\"Instrument automation exceeds the per-voice sample planning budget.\");let P;if(l&&x>0&&x<l.track.length){let E=l.track[x-1],_=l.track[x],W=`unit:${j(l.track)}:${j(l.declaration)}:${u.sampleRate}:${u.max}:${u.frequency}:${S}:${v}`;P=Le(W,S,v,B=>G(l.declaration,re(l.track,B)),u,()=>Fe(E,_,S,v,l.declaration,u.max,u.frequency)),P.outside&&(P=void 0)}let{offsets:N,levels:C,outside:Q}=P??Le(f===void 0?void 0:`${f}:${S}:${v}`,S,v,i,u),L=P?l.scale:1;if(Q)for(let E=Math.max(t,S);E<=Math.min(o-1,v);E++)u.validate(Q[E-S]);for(let E=1;E<N.length;E++){let _=N[E-1],W=N[E],B=Math.max(w-S,_),se=Math.min(k-S,W);B>se||(c(S+B,ie(C[E-1]*L,C[E]*L,B-_,W-_)),c(S+se,ie(C[E-1]*L,C[E]*L,se-_,W-_)))}}}return c(t,d.get(t)?.level??i(t),\"set\"),c(o-1,d.get(o-1)?.level??i(o-1)),[...d.values()].sort((b,h)=>b.sample-h.sample)}function He(e,n,r,t){return n?G(e,re(n,r)):t}var Ge=new WeakMap;function q(e){let n=Ge.get(e);if(n!==void 0)return n;let r=0;return e.kind===\"note\"?r=1:e.kind===\"vel\"?r=2:e.kind===\"midiToHz\"?r=q(e.input):e.kind===\"select\"?r=q(e.condition)|q(e.whenTrue)|q(e.whenFalse):\"left\"in e&&(r=q(e.left)|q(e.right)),Ge.set(e,r),r}function O(e,n,r,t){if(!Number.isFinite(e)||e<n||e>r)throw new Error(`Instrument ${t} must be between ${n} and ${r}.`);return e}function Xe(e){if(!Number.isSafeInteger(e)||e<=0||e>Number.MAX_SAFE_INTEGER/60)throw new Error(\"Invalid Instrument sample rate.\")}function nt(e,n){return xe(e),Xe(n),{attackSamples:Math.round(e.attack*n),decaySamples:Math.round(e.decay*n),sustain:e.sustain,releaseSamples:Math.round(e.release*n)}}function Je(e,n){if(e.oneShot!==void 0)return{releaseSamples:0,oneShotSamples:Math.max(1,Math.round(e.oneShot*n))};if(e.releaseFade!==void 0){let t=Math.max(1,Math.round(e.releaseFade*n));return{releaseSamples:t,releaseFadeSamples:t}}let r=0;for(let t of e.nodes){let o=t.kind===\"gain\"?t.level:t.kind===\"lp\"||t.kind===\"hp\"||t.kind===\"bp\"?t.cutoff:void 0;o?.kind===\"envelope\"&&(r=Math.max(r,o.adsr.release))}return{releaseSamples:Math.round(r*n)}}function Qe(e,n,r,t){if(t.oneShotSamples!==void 0){let m=e+Math.min(t.oneShotSamples,r-e);return{offSample:m,endSample:m,boundaryFade:!0}}let o=Math.min(r,n),i=o+Math.min(r-o,t.releaseSamples);return{offSample:o,endSample:i,boundaryFade:i===r}}function Ye(e,{note:n,velocity:r,sampleRate:t,parameterValues:o,automation:i}){if(!Number.isInteger(n)||!Number.isInteger(r))throw new Error(\"Instrument note and velocity must be MIDI integers.\");O(n,0,127,\"note\"),O(r,0,127,\"velocity\"),Xe(t);let m=t/2,u=r/127,f=new Map(e.params.map(c=>[c.name,G(c,o?.[c.name])])),s=new Map(i?e.params.map(c=>[c.name,c]):[]),a=i&&We(i.tracks,i.start,i.end),p=i?je(i.end-i.start,t,!!a):0,d=0;function l(c,b){let h;switch(c.kind){case\"number\":h=c.value;break;case\"note\":h=n;break;case\"vel\":h=u;break;case\"param\":{let g=f.get(c.name)??NaN;h=b===void 0||!i?g:He(s.get(c.name),i.tracks[c.name],b,g);break}case\"midiToHz\":h=440*2**((l(c.input,b)-69)/12);break;case\"compare\":h=Number(Me(c.operator,l(c.left,b),l(c.right,b)));break;case\"select\":h=l(l(c.condition,b)===0?c.whenFalse:c.whenTrue,b);break;case\"add\":h=l(c.left,b)+l(c.right,b);break;case\"sub\":h=l(c.left,b)-l(c.right,b);break;case\"mul\":h=l(c.left,b)*l(c.right,b);break;case\"div\":h=l(c.left,b)/l(c.right,b);break}if(!Number.isFinite(h))throw new Error(`Instrument ${c.kind} expression produced a non-finite value.`);return h}function y(c,b,h){let g=c.kind===\"value\"?c.value:c.scale,w=g.kind===\"param\"?1:h===\"gain\"&&g.kind===\"mul\"&&(g.left.kind===\"param\"&&g.right.kind===\"vel\"||g.right.kind===\"param\"&&g.left.kind===\"vel\")?u:void 0,k=a?q(g):0,A=a&&i?JSON.stringify([t,b,k&1?n:0,k&2?r:0,oe(g).filter(x=>!i.tracks[x]).map(x=>f.get(x))]):void 0,R=i&&Ke(g,i.tracks,s,i.start,i.end,x=>l(g,x),p-d,{sampleRate:t,max:b,cacheKey:A,unitScale:w,frequency:h===\"filter cutoff\",validate:x=>O(x,0,b,h)});return d+=R?.length??0,{value:R?.[0].level??O(l(g),0,b,h),...c.kind===\"envelope\"?{envelope:nt(c.adsr,t)}:{},...R?{automation:R}:{}}}let I=e.nodes.map(c=>{switch(c.kind){case\"osc\":{let{id:b,wave:h,frequency:g}=c;if(g.kind!==\"sweep\")return{id:b,kind:\"osc\",wave:h,frequency:O(l(g),0,m,\"oscillator frequency\")};let w=Math.min(m,K.portableNyquist),k=O(l(g.from),0,w,\"pitch sweep frequency\"),A=O(l(g.to),0,w,\"pitch sweep frequency\");if(g.curve===\"exponential\"&&(k<ce||A<ce))throw new Error(\"Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.\");return{id:b,kind:\"osc\",wave:h,frequency:k,sweep:{target:A,samples:Math.max(1,Math.round(g.seconds*t)),curve:g.curve}}}case\"lp\":case\"hp\":case\"bp\":return{...c,cutoff:y(c.cutoff,m,\"filter cutoff\"),q:O(l(c.q),0,K.filterQ,\"filter Q\")};case\"gain\":return{...c,level:y(c.level,K.gain,\"gain\")};case\"softClip\":return{...c,drive:O(l(c.drive),0,K.softClipDrive,\"softClip drive\")};case\"mix\":case\"noise\":return c;case\"raw\":{if(c.oneShot===void 0)return c;let{id:b,kind:h,program:g}=c;return{id:b,kind:h,program:g,oneShotSamples:Math.max(1,Math.round(c.oneShot*t))}}}});return{sampleRate:t,nodes:I,output:e.output,connections:e.connections,...d?{automationEvents:d}:{},...a?{nonlinearAutomation:!0}:{}}}var tt=Object.freeze({eventsPerVisit:32,bytesPerVisit:4096,eventsPerSecond:240,pendingPerPlacement:8,pendingMilliseconds:150,liveVoices:8});var Kt=2**31-1;var Ht=1024*1024;var Gt=1024*1024;var rr=Object.freeze({active:32,retiring:8});var sr=Object.freeze({generation:0,anchor:null});function en(e,n){let{identity:r,startSample:t,offSample:o,hardEndSample:i,note:m,velocity:u}=n;if(![t,o,i].every(I=>Number.isSafeInteger(I)&&I>=0)||t>=o||o>i)throw new Error(\"Invalid Instrument note interval.\");let f=Je(e,n.sampleRate),s=Qe(t,o,i,f),a=Be(e,n.automationTracks,n.onUnsupportedAutomation),p=Ye(e,{...n,automation:a&&{tracks:a,start:t,end:s.endSample}}),d=e.nodes.some(me)?Se(e.nodes):void 0,l=H(e),y=l?d.work:null;return{identity:r,startSample:t,...s,rawWork:y,note:m,velocity:u,...f,plan:p,...d&&!l?{worklets:d}:{}}}var J=new Map,Ie=globalThis;Ie.onmessage=({data:{id:e,programId:n,program:r,input:t}})=>{r&&(J.size===32&&J.delete(J.keys().next().value),J.set(n,r));try{let f=function(a){let{automation:p,...d}=a;if(!p)return a;let l=Float64Array.from(p,c=>c.sample),y=Float64Array.from(p,c=>c.level),I=Uint8Array.from(p,c=>+(c.kind===\"ramp\"));return u.push(l.buffer,y.buffer,I.buffer),{...d,packedAutomation:{samples:l,levels:y,ramp:I}}};var o=f;let i=J.get(n);if(!i)throw new Error(\"Instrument curve program is unavailable.\");let m=en(i.ir,{...t,automationTracks:i.automationTracks}),u=[],s=m.plan.nodes.map(a=>a.kind===\"gain\"?{...a,level:f(a.level)}:a.kind===\"lp\"||a.kind===\"hp\"||a.kind===\"bp\"?{...a,cutoff:f(a.cutoff)}:a);Ie.postMessage({id:e,voice:{...m,plan:{...m.plan,nodes:s}}},u)}catch(i){Ie.postMessage({id:e,error:i instanceof Error?i.message:\"Invalid Instrument automation.\"})}};})();\n", Js = "\"use strict\";(()=>{var h=Object.freeze({inputBytes:33554432,workingBytes:138412032,seconds:30,concurrentDecodes:2,minRate:8e3,maxRate:96e3});var ae=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);var B=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];var le=2**31-1;var W=[...B,\"bezier\"],pe=new Set(W);var he=2**31-1;var Se=1024*1024;var Ee=1024*1024;var U=1200;var G=\"bandlimited-v1\",l=32,p=l/2,S=1024,L=(S+1)*l,m=3.141592653589793,V=.6931471805599453,$=Object.freeze({retainedBytes:64*1024**2,entryBytes:24*1024**2,concurrentJobs:2,pitchCents:U});function v(e){return Number.isInteger(e)&&e>=0&&e<=127}function X({rootNote:e,cents:n}){if(!v(e)||!Number.isInteger(n)||Math.abs(n)>$.pitchCents)throw new RangeError(\"Invalid Sample tuning.\")}function Y(e,n){if(X(e),!v(n))return;let t=100*(n-e.rootNote)+e.cents;if(Math.abs(t)>$.pitchCents)return;let a=t/100/12,i=Math.floor(a),o=(a-i)*V,r=1,s=1;for(let u=1;u<=18;u++)s*=o/u,r+=s;return i===-1&&(r*=.5),i===1&&(r*=2),Math.fround(r)}function J(e){let n=new DataView(new ArrayBuffer(4));return n.setFloat32(0,e),n.getUint32(0)}function Q(e,n){if(typeof e.revision!=\"string\"||!e.revision||!Number.isSafeInteger(e.sampleRate)||e.sampleRate<h.minRate||e.sampleRate>h.maxRate||e.channels!==1&&e.channels!==2||!Number.isSafeInteger(e.frames)||e.frames<1||e.frames>h.seconds*e.sampleRate)throw new RangeError(\"Invalid decoded Sample shape.\");if(n.order!==\"forward-decoded\"||!Number.isSafeInteger(n.startFrame)||!Number.isSafeInteger(n.endFrame)||n.startFrame<0||n.endFrame<=n.startFrame||n.endFrame>e.frames)throw new RangeError(\"Invalid Sample trim on the decoded frame grid.\")}function Z(e,n,t){return{startFrame:Math.floor(n*e)-p+1,endFrame:Math.floor((t-1)*e)+p+1}}function ee(e,n,t,a){let i=Math.max(0,n+e.startFrame),o=Math.min(t,n+e.endFrame);return a?{startFrame:t-o,endFrame:t-i}:{startFrame:i,endFrame:o}}function ne(e,n,t,a,i){if(Q(e,n),t!==\"forward\"&&t!==\"reverse\")throw new RangeError(\"Invalid Sample direction.\");let o=Y(a,i);if(o===void 0)return;let r=t===\"forward\"?{startInPlaybackOrder:n.startFrame,endInPlaybackOrder:n.endFrame}:{startInPlaybackOrder:e.frames-n.endFrame,endInPlaybackOrder:e.frames-n.startFrame},s=Math.ceil((n.endFrame-n.startFrame)/o),u=Float32Array.BYTES_PER_ELEMENT*e.channels*s,f=Z(o,0,s),c=ee(f,r.startInPlaybackOrder,e.frames,t===\"reverse\"),E=Float32Array.BYTES_PER_ELEMENT*(c.endFrame-c.startFrame)*e.channels,y=Float32Array.BYTES_PER_ELEMENT*(f.endFrame-f.startFrame),g=Float64Array.BYTES_PER_ELEMENT*L;return{key:JSON.stringify([G,e.revision,e.sampleRate,e.channels,e.frames,r.startInPlaybackOrder,r.endInPlaybackOrder,t,J(o)]),recipe:{source:{...e},forwardTrim:{...n},direction:t,tuning:{...a},note:i},playbackTrim:r,inputWindow:c,step:o,outputFrames:s,outputBytes:u,workingBytes:E+y+g+2*u}}function O(e){let n=e-Math.round(e/(2*m))*2*m;n>m/2&&(n=m-n),n<-m/2&&(n=-m-n);let t=n,a=n;for(let i=1;i<=12;i++)a*=-n*n/(2*i*(2*i+1)),t+=a;return t}var _,C;function te(e){if(e<.5||e>2||Math.fround(e)!==e)throw new RangeError(\"Invalid bandlimited Sample step.\");let n=.92*Math.min(1,1/e),t=_??(_=new Float64Array(L));if(C===n)return t;for(let a=0;a<=S;a++){let i=a*l,o=0;for(let r=0;r<l;r++){let s=r-p+1-a/S,u=m*(n*s),f=.42+.5*O(m*(s/p)+m/2)+.08*O(2*m*(s/p)+m/2),c=n*(u===0?1:O(u)/u)*f;t[i+r]=c,o+=c}for(let r=0;r<l;r++)t[i+r]/=o}return C=n,t}function A(e,n){if(!e?.source||!e.forwardTrim||!e.tuning)throw new RangeError(\"Missing bandlimited Sample recipe.\");let{source:t,forwardTrim:a,direction:i,tuning:o,note:r}=e,s=ne(t,a,i,o,r);if(s===void 0||s.key!==n)throw new RangeError(\"Invalid bandlimited Sample plan key.\");return s}function D(e,n,t){return re(e,n,t,void 0,!0)}function re(e,n,t,a,i){let o=A(n?.recipe,t);if(n.key!==t)throw new RangeError(\"Invalid bandlimited Sample plan key.\");if(n.outputFrames!==o.outputFrames||n.outputBytes!==o.outputBytes||n.workingBytes!==o.workingBytes||n.step!==o.step||n.playbackTrim.startInPlaybackOrder!==o.playbackTrim.startInPlaybackOrder||n.playbackTrim.endInPlaybackOrder!==o.playbackTrim.endInPlaybackOrder||n.inputWindow.startFrame!==o.inputWindow.startFrame||n.inputWindow.endFrame!==o.inputWindow.endFrame)throw new RangeError(\"Inconsistent bandlimited Sample plan.\");let{startFrame:r,endFrame:s}=a??{startFrame:0,endFrame:o.outputFrames};if(!Number.isSafeInteger(r)||!Number.isSafeInteger(s)||r<0||s<r||s>n.outputFrames)throw new RangeError(\"Invalid bandlimited output frame range.\");let{source:u,direction:f}=o.recipe,c=i?o.inputWindow.startFrame:0,E=i?o.inputWindow.endFrame:u.frames;if(!Array.isArray(e)||e.length!==u.channels||e.some(I=>!(I instanceof Float32Array)||I.length!==E-c))throw new RangeError(\"Sample PCM does not match the planned decoded shape.\");if(r===s)return e.map(()=>new Float32Array(0));let{step:y,playbackTrim:g}=o,z=te(y),b=Z(y,r,s),k=new Float32Array(b.endFrame-b.startFrame),x=g.startInPlaybackOrder+b.startFrame,M=Math.max(0,x),F=Math.min(u.frames,g.startInPlaybackOrder+b.endFrame);return e.map(I=>{if(f===\"forward\")k.set(I.subarray(M-c,F-c),M-x);else for(let d=M;d<F;d++)k[d-x]=I[u.frames-1-d-c];let R=new Float32Array(s-r);for(let d=r;d<s;d++){let P=d*y,T=Math.floor(P),q=Math.round((P-T)*S)*l,j=T-p+1-b.startFrame,N=0;for(let w=0;w<l;w++)N+=k[j+w]*z[q+w];R[d-r]=N}return R})}self.onmessage=({data:e})=>{let n=e?.id,t=e?.key,a,i=[];try{if(e.kind!==\"derive\"||!Number.isSafeInteger(n)||n<1||typeof t!=\"string\")throw new Error(\"Invalid Sample Worker request.\");let o=A(e.recipe,t),r=D(e.pcm,o,t);for(let s of r)for(let u=0;u<s.length;u++)if(!Number.isFinite(s[u]))throw new Error(\"Invalid Sample Worker PCM.\");i=r.map(s=>s.buffer),a={kind:\"ready\",id:n,key:t,pcm:r}}catch{a={kind:\"failed\",id:n,key:t}}self.postMessage(a,{transfer:i})};})();\n", Ys = 3, Xs = 3e3;
function Zs(e) {
	return e.aborted ? Promise.resolve(void 0) : new Promise((t) => {
		let n = (n) => {
			clearTimeout(i), e.removeEventListener("abort", r), t(n);
		}, r = () => n(), i = setTimeout(r, Xs);
		e.addEventListener("abort", r, { once: !0 }), import("./playerMusicFallbackAssets-B6ud9Xlc.js").then((e) => n(e.compilerHtml), r);
	});
}
function Qs(e) {
	return new URL(e, import.meta.url).href;
}
function $s(e, t) {
	let n = Qs(t);
	return e && e !== n ? [e, n] : [n];
}
function ec(e, t, n, r) {
	let i = new AbortController(), a = 0, o = 0, s, c, l;
	async function u(n) {
		if (i.signal.aborted) return;
		let r = s = e({
			...n,
			extendedBootstrap: o > 1
		});
		try {
			return (await r.compile(t)).ok && !i.signal.aborted ? (r.reset(a), c = r, r) : void 0;
		} finally {
			c !== r && r.dispose(), s = void 0;
		}
	}
	async function d() {
		for (let e of $s(r, "music-compiler.html")) {
			let t = await u({ source: { url: e } });
			if (t || i.signal.aborted) return t;
		}
		let e = await Zs(i.signal);
		return e ? u({ source: { srcdoc: e } }) : void 0;
	}
	async function f() {
		return c || (!l && o < Ys && (o++, l = d().catch(() => void 0).finally(() => {
			l = void 0;
		})), l);
	}
	return {
		async compile(e) {
			if (i.signal.aborted || e.signal?.aborted || e.projectGeneration < a) return n("cancelled");
			let t = await f();
			return i.signal.aborted || e.signal?.aborted || e.projectGeneration < a ? n("cancelled") : t?.compile(e) ?? n("worker-unavailable");
		},
		reset(e) {
			c?.reset(e), a = e;
		},
		releaseIdle() {
			c?.releaseIdle();
		},
		dispose() {
			i.signal.aborted || (i.abort(), s?.dispose(), c?.dispose());
		}
	};
}
function tc(e) {
	return ec(Ps, {
		instrumentId: "macroflush-compiler-probe",
		projectGeneration: 0,
		source: "return voice(() => osc('sine', 440));"
	}, (e) => Bi(e, e === "cancelled" ? "Instrument compilation was cancelled." : "Player Instrument compiler is unavailable."), e);
}
function nc(e) {
	return ec(Is, {
		effectId: "macroflush-effect-probe",
		projectGeneration: 0,
		source: "return effect(({ input }) => input);"
	}, (e) => Es(e, e === "cancelled" ? "Effect compilation was cancelled." : "Player Effect compiler is unavailable."), e);
}
function rc() {
	let e = new URL(import.meta.url).origin;
	if (e !== "null" && e === location.origin) return Nt();
	let t = URL.createObjectURL(new Blob([Js], { type: "text/javascript" }));
	try {
		return new Worker(t);
	} finally {
		URL.revokeObjectURL(t);
	}
}
function ic({ compilerUrl: e, clock: t = "follower", onClockMismatch: n = () => {}, interpolationIds: r, effects: i = !1 }) {
	let a = 48e3, o = tc(e), s = new AbortController(), c = r?.size ? Ut({ spawn: rc }) : void 0, l = new URL(import.meta.url).origin === location.origin ? void 0 : qs, u = rs({
		compiler: o,
		...i && { effectCompiler: nc(e) },
		preferredSampleRate: a,
		masterGain: !0,
		...c && r && {
			samplePreparationScope: c,
			editorSampleInterpolation: { enabledInstrumentIds: r }
		},
		loadWorklet: (e) => Ks(e, s.signal),
		...l && { createPlanningWorker() {
			let e = URL.createObjectURL(new Blob([l], { type: "text/javascript" }));
			try {
				return new Worker(e);
			} finally {
				URL.revokeObjectURL(e);
			}
		} },
		createContext() {
			try {
				return new AudioContext({ sampleRate: a });
			} catch (e) {
				if (!(e instanceof DOMException) || e.name !== "NotSupportedError") throw e;
				return new AudioContext();
			}
		}
	}), d = Hs(u, t, n, c ? u : void 0), f = () => d.setVisible(document.visibilityState !== "hidden");
	return document.addEventListener("visibilitychange", f), f(), {
		...d,
		setRoot(e, t, n, r, i) {
			d.setRoot({
				...dn(e, t, n, r, null),
				sampleSources: c && i ? {
					...i,
					cacheScope: String(t)
				} : i
			});
		},
		activate: u.activateAudioFromGesture,
		setMasterGain: u.setMasterGain,
		getSnapshot: u.getSnapshot,
		subscribe: u.subscribe,
		isPreparingInterpolationStart: u.isPreparingInterpolationStart,
		dispose() {
			if (!s.signal.aborted) {
				s.abort(), document.removeEventListener("visibilitychange", f);
				try {
					d.dispose();
				} finally {
					try {
						u.dispose();
					} finally {
						c?.dispose();
					}
				}
			}
		}
	};
}
//#endregion
export { ic as createPlayerMusicEngine };
