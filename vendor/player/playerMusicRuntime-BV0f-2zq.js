import { A as e, C as t, D as n, G as r, O as i, S as a, T as o, U as s, W as c, a as l, b as u, c as d, f, i as p, k as m, l as h, m as g, o as _, q as v, r as y, s as b, t as x, u as S } from "./musicOutputContracts-Cp6rue7u.js";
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
	for (let e of t.state) (!e || typeof e != "object" || !v(e.name) || n.has(e.name) || !Number.isFinite(e.initial) || Object.is(e.initial, -0) || Object.keys(e).some((e) => e !== "name" && e !== "initial")) && O("Invalid state slot."), n.add(e.name);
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
}), te = 2 ** -126;
function ne(e) {
	return e.version < 4 && e.nodes[0].kind === "raw";
}
function re(e) {
	return e.kind === "raw" || e.kind === "softClip";
}
function ie(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e) i.kind === "raw" ? (n++, r += j(i.program).maxWork) : i.kind === "softClip" && (r += ee.softClipWork), re(i) && t++;
	return {
		count: t,
		raw: n,
		work: r
	};
}
var ae = class extends Error {
	expression;
	constructor(e, t) {
		super(e), this.expression = t;
	}
};
function F(e, t) {
	let n = `Invalid Instrument IR. ${e}`;
	throw t ? new ae(n, t.expression) : Error(n);
}
function I(e, t, n) {
	return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((e) => !t.includes(e))) && F(`Invalid ${n}.`), e;
}
function L(e, t) {
	return (typeof e != "number" || !Number.isFinite(e)) && F(`Non-finite ${t}.`), Object.is(e, -0) && F(`Non-canonical ${t}.`), e;
}
function oe(e, t, n) {
	return (typeof e != "number" || !Number.isInteger(e) || Object.is(e, -0) || e < 0 || e >= t) && F(`Invalid ${n}.`), e;
}
function se(e, t, n) {
	(!Array.isArray(e) || e.length > t.max || e.length < (t.min ?? 0)) && F(`${n} limit.`);
	for (let t = 0; t < e.length; t++) Object.prototype.hasOwnProperty.call(e, t) || F(`Sparse ${n.toLowerCase()} array.`);
	return e;
}
function ce(e, t, n) {
	e && (e.value < 0 || e.value > t) && F(`Constant ${n} must be between 0 and ${t}.`, e);
}
function le(e, t) {
	let n = L(e, t);
	(n <= 0 || n > 60) && F(`${t} must be greater than 0 and at most 60 seconds.`);
}
function ue(e) {
	let t = L(e, "releaseFade duration");
	(t <= 0 || t > .05) && F("releaseFade must be greater than 0 and at most 0.05 seconds.");
}
function de(e) {
	return e === "white" || e === "pink";
}
function fe(e) {
	return typeof e == "number" && Number.isInteger(e) && !Object.is(e, -0) && e >= 0 && e <= 4294967295;
}
function pe(e) {
	return e === "linear" || e === "exponential";
}
function me(e) {
	return e === "<" || e === "<=" || e === ">" || e === ">=" || e === "===" || e === "!==";
}
function he(e, t, n) {
	switch (e) {
		case "<": return t < n;
		case "<=": return t <= n;
		case ">": return t > n;
		case ">=": return t >= n;
		case "===": return t === n;
		case "!==": return t !== n;
	}
}
function R(e, t, n) {
	e === "div" && n === 0 && F("Constant division by zero.");
	let r = e === "add" ? t + n : e === "sub" ? t - n : e === "mul" ? t * n : t / n;
	return L(r === 0 ? 0 : r, "constant expression");
}
function ge(e) {
	return e === "sine" || e === "triangle" || e === "saw" || e === "square";
}
function _e(e) {
	let t = I(e, [
		"name",
		"default",
		"min",
		"max",
		"step"
	], "parameter");
	v(t.name) || F("Invalid parameter name.");
	let n = L(t.default, "parameter default");
	t.min !== void 0 && L(t.min, "parameter minimum") > n && F(`Default is below minimum for ${t.name}.`), t.max !== void 0 && L(t.max, "parameter maximum") < n && F(`Default exceeds maximum for ${t.name}.`), t.step !== void 0 && L(t.step, "parameter step") <= 0 && F(`Step must be positive for ${t.name}.`);
}
function ve(e) {
	let t = I(e, [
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
		let r = L(t[e], `ADSR ${e}`);
		(r < 0 || r > n) && F(`ADSR ${e} must be between 0 and ${n}.`);
	}
}
function ye(e) {
	let t = I(e, [
		"version",
		"oneShot",
		"releaseFade",
		"params",
		"nodes",
		"output",
		"connections"
	], "patch"), n = t.version === 4, r = t.version === 3 || n, i = t.version === 2 || r;
	!i && t.version !== 1 && F("Unsupported version."), Object.prototype.hasOwnProperty.call(t, "oneShot") && (i || F("One-shot requires IR v2."), le(t.oneShot, "One-shot duration")), Object.prototype.hasOwnProperty.call(t, "releaseFade") && (r || F("releaseFade requires IR v3."), t.oneShot !== void 0 && F("releaseFade and oneShot cannot be combined."), ue(t.releaseFade));
	let a = se(t.params, { max: N.params }, "Parameter"), o = se(t.nodes, {
		min: 1,
		max: N.nodes
	}, "Node"), s = se(t.connections, { max: N.connections }, "Connection"), c = /* @__PURE__ */ new Set();
	for (let e of a) _e(e), c.has(e.name) && F(`Duplicate parameter ${e.name}.`), c.add(e.name);
	let l = 0;
	function u(e, t = 0) {
		try {
			return d(e, t);
		} catch (t) {
			throw t instanceof Error && !(t instanceof ae) ? new ae(t.message, e) : t;
		}
	}
	function d(e, t) {
		(t > N.depth || ++l > N.expressions) && F("Expression limit.");
		let n = e?.kind, i = (t) => ({
			value: t,
			expression: e
		});
		switch (n) {
			case "number": return i(L(I(e, ["kind", "value"], "literal").value, "literal"));
			case "note":
			case "vel":
				I(e, ["kind"], "voice input");
				return;
			case "param": {
				let t = I(e, ["kind", "name"], "parameter reference").name;
				(!v(t) || !c.has(t)) && F("Unknown parameter reference.");
				return;
			}
			case "midiToHz": {
				let n = u(I(e, ["kind", "input"], "midiToHz").input, t + 1);
				return n && i(L(440 * 2 ** ((n.value - 69) / 12), "constant MIDI frequency"));
			}
			case "compare": {
				r || F("Comparisons require IR v3.");
				let { operator: n, left: a, right: o } = I(e, [
					"kind",
					"operator",
					"left",
					"right"
				], "comparison");
				me(n) || F("Unknown comparison operator.");
				let s = u(a, t + 1), c = u(o, t + 1);
				return s && c ? i(Number(he(n, s.value, c.value))) : void 0;
			}
			case "select": {
				r || F("Select requires IR v3.");
				let { condition: n, whenTrue: i, whenFalse: a } = I(e, [
					"kind",
					"condition",
					"whenTrue",
					"whenFalse"
				], "selection"), o = u(n, t + 1), s = u(i, t + 1), c = u(a, t + 1);
				return o === void 0 ? void 0 : o.value === 0 ? c : s;
			}
			case "add":
			case "sub":
			case "mul":
			case "div": {
				let { left: r, right: a } = I(e, [
					"kind",
					"left",
					"right"
				], "arithmetic expression"), o = u(r, t + 1), s = u(a, t + 1);
				return o && s ? i(R(n, o.value, s.value)) : void 0;
			}
			default: F("Unknown expression kind.");
		}
	}
	let f = (e) => {
		let t = e?.kind;
		if (t === "value") return u(I(e, ["kind", "value"], "control").value);
		if (t === "envelope") {
			let t = I(e, [
				"kind",
				"scale",
				"adsr"
			], "envelope control");
			return ve(t.adsr), u(t.scale);
		}
		return F("Unknown control kind.");
	}, p = o.map((e, r) => {
		let a = e?.kind, s;
		switch (a) {
			case "osc":
				if (s = I(e, [
					"kind",
					"id",
					"wave",
					"frequency"
				], "oscillator"), ge(s.wave) || F("Unknown oscillator waveform."), s.frequency?.kind === "sweep") {
					i || F("Pitch sweeps require IR v2.");
					let e = I(s.frequency, [
						"kind",
						"from",
						"to",
						"seconds",
						"curve"
					], "pitch sweep");
					le(e.seconds, "Pitch sweep duration"), pe(e.curve) || F("Unknown pitch sweep curve.");
					for (let t of [e.from, e.to]) {
						let n = u(t);
						ce(n, P.portableNyquist, "pitch sweep frequency"), e.curve === "exponential" && n && n.value < te && F("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.", n);
					}
				} else ce(u(s.frequency), P.portableNyquist, "oscillator frequency");
				break;
			case "noise":
				i || F("Noise requires IR v2."), s = I(e, [
					"kind",
					"id",
					"color",
					"seed"
				], "noise source"), (!de(s.color) || !fe(s.seed)) && F("Invalid noise color or seed.");
				break;
			case "lp":
			case "hp":
			case "bp":
				s = I(e, [
					"kind",
					"id",
					"cutoff",
					"q"
				], "filter"), ce(f(s.cutoff), P.portableNyquist, "filter cutoff"), ce(u(s.q), P.filterQ, "filter Q");
				break;
			case "gain":
				s = I(e, [
					"kind",
					"id",
					"level"
				], "gain node"), ce(f(s.level), P.gain, "gain"), t.releaseFade !== void 0 && s.level.kind === "envelope" && F("releaseFade cannot be combined with a gain ADSR.");
				break;
			case "mix":
				s = I(e, ["kind", "id"], "mixer");
				break;
			case "raw":
				s = I(e, n ? [
					"kind",
					"id",
					"program",
					"oneShot"
				] : [
					"kind",
					"id",
					"program"
				], "raw processor"), !n && o.length !== 1 && F("A mixed raw processor requires IR v4."), !n && t.releaseFade !== void 0 && F("releaseFade is only available for voice()."), Object.prototype.hasOwnProperty.call(s, "oneShot") && le(s.oneShot, "Raw source one-shot duration");
				break;
			case "softClip":
				n || F("softClip requires IR v4."), s = I(e, [
					"kind",
					"id",
					"drive"
				], "softClip processor"), ce(u(s.drive), P.softClipDrive, "softClip drive");
				break;
			default: return F("Unknown node kind.");
		}
		return Object.is(s.id, r) || F("Node IDs must match node order."), a;
	}), m = ie(o);
	n && m.count === 0 && F("IR v4 requires a Worklet node."), (m.count > ee.nodes || m.work > ee.workPerSample) && F("Instrument Worklet budget exceeded.");
	let h = oe(t.output, p.length, "output node"), g = Array.from(p, () => /* @__PURE__ */ new Set());
	for (let e of s) {
		let [t, n] = se(e, {
			min: 2,
			max: 2
		}, "Connection indices"), r = oe(t, p.length, "connection source"), i = oe(n, p.length, "connection destination");
		g[i].has(r) && F("Duplicate connection."), g[i].add(r);
	}
	for (let [e, t] of p.entries()) {
		let n = g[e].size;
		(t === "osc" || t === "raw" || t === "noise" ? n !== 0 : t === "mix" ? n < 2 : n !== 1) && F(`Wrong input count for node ${e}.`);
	}
	let _ = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), b = (e) => {
		_.has(e) && F("Signal graph contains a cycle.");
		let t = y.get(e);
		if (t !== void 0) return t;
		_.add(e);
		let n = 1 + Math.max(0, ...[...g[e]].map(b));
		return _.delete(e), n > N.depth && F("Signal graph depth limit."), y.set(e, n), n;
	};
	b(h), y.size !== p.length && F("Disconnected nodes."), new TextEncoder().encode(JSON.stringify(e)).byteLength > N.bytes && F("Byte limit.");
}
//#endregion
//#region src/music/musicVoiceAllocator.ts
var be = Object.freeze({
	active: 32,
	retiring: 8
}), xe = (e) => Math.round(.005 * e), Se = .15, Ce = .25;
function we(e) {
	return {
		workletLookaheadSamples: Math.ceil(Se * e),
		workletRetirementSamples: Math.ceil(Ce * e)
	};
}
function Te(e) {
	return e.workletLookaheadSamples + e.workletRetirementSamples;
}
function Ee(e) {
	return e.worklets?.count ?? Number(e.rawWork !== null);
}
function De(e) {
	let t = 0, n = 0, r = 0, i = 0;
	for (let a of e) t += Ee(a), r += Number(a.rawWork !== null), n += a.worklets ? Number(a.worklets.raw > 0) : Number(a.rawWork !== null), i += a.worklets?.work ?? a.rawWork ?? 0;
	return {
		count: t,
		raw: n,
		standalone: r,
		work: i
	};
}
function Oe(e) {
	if (e.standalone > T.voices) return "raw-budget";
	if (e.work > T.workPerSample || e.count > ee.activeNodes) return e.count === e.standalone ? "raw-budget" : "worklet-budget";
}
var ke = class extends Error {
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
function Ae(e, t) {
	let n = e.identity, r = t.identity;
	return e.startSample - t.startSample || (n.origin === "script" ? r.origin === "script" ? n.sequence - r.sequence || (Me(e, t) ? e.layerMember.index - t.layerMember.index : 0) : 1 : r.origin === "script" ? -1 : n.occurrence - r.occurrence || a(n.clipId, r.clipId) || a(n.scoreId, r.scoreId) || a(n.noteId, r.noteId) || (e.layerMember?.index ?? 0) - (t.layerMember?.index ?? 0));
}
var je = (e) => Number.isSafeInteger(e) && e >= 0;
function Me(e, t) {
	let n = e.identity, r = t.identity;
	return e.layerMember && t.layerMember && e.startSample === t.startSample && n.occurrence === r.occurrence && n.clipId === r.clipId && n.scoreId === r.scoreId && n.noteId === r.noteId && (n.origin !== "script" && r.origin !== "script" || n.origin === r.origin && n.sequence === r.sequence);
}
var Ne = class extends Error {};
function z(e, t, n) {
	for (let { identity: t } of e) if (t.origin === "script" && !je(t.sequence ?? -1)) throw new Ne(`Invalid scripted Instrument sequence for Clip "${t.clipId}".`);
	let r = [...e].sort(Ae);
	for (let [e, i] of r.entries()) {
		let { startSample: a, offSample: o, endSample: s, rawWork: c, worklets: l } = i;
		if (!je(a) || !je(o) || !je(s) || a < t || a >= n || o <= a || s < o || !je(i.identity.occurrence) || c !== null && (!je(c) || c > w.work) || l && (c !== null || !je(l.count) || l.count < 1 || l.count > ee.nodes || !je(l.raw) || l.raw > l.count || !je(l.work) || l.work > ee.workPerSample)) throw new Ne("Invalid Instrument voice reservation.");
		if (e > 0 && Ae(r[e - 1], i) === 0) throw new Ne("Duplicate Instrument voice reservation.");
	}
	let i = /* @__PURE__ */ new Map();
	for (let e = 0; e < r.length;) {
		let t = r[e], n = t.layerMember?.count ?? 1;
		if (!t.layerMember) {
			e++;
			continue;
		}
		if (!Number.isInteger(n) || n < 2 || n > 4) throw new Ne("Invalid Sample layer reservation size.");
		let a = r.slice(e, e + n);
		if (a.length !== n || a.some((e, r) => !Me(t, e) || e.layerMember.index !== r || e.layerMember.count !== n || Ee(e))) throw new Ne("Incomplete or invalid Sample layer reservation.");
		i.set(t, a), e += n;
	}
	return {
		attacks: r,
		layers: i
	};
}
function Pe(e, t) {
	if (!je(e)) throw Error("Invalid Instrument steal fade.");
	let n = 0, r = 0, i = [], a = [], o = [], s = /* @__PURE__ */ new Map(), c = t ? Te(t) : 0;
	function l(e) {
		for (let [t, n] of s) n + c <= e && s.delete(t);
	}
	function u(e, n) {
		t && Ee(e) && s.set(e, n);
	}
	function d(e) {
		if (!t || !Ee(e)) return;
		let n = e.startSample, r = e.endSample + c, i = /* @__PURE__ */ new Set([n]);
		for (let t of s.keys()) t !== e && t.startSample > n && t.startSample < r && i.add(t.startSample);
		let a;
		for (let t of i) {
			let n = Ee(e), r = e.worklets !== void 0, i = e.identity.origin === "script", o = i ? 0 : n, l = !i && r, u = i ? [e.identity] : [];
			for (let [i, a] of s) i === e || i.startSample > t || a + c <= t || (n += Ee(i), r ||= i.worklets !== void 0, i.identity.origin === "script" ? u.push(i.identity) : (o += Ee(i), l ||= i.worklets !== void 0));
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
		throw new ke(e.identity, t, n, r, i, o);
	}
	function m(s, c, f, m) {
		if (!je(c) || c < n) throw Error("Invalid Instrument allocation window.");
		let { attacks: h, layers: g } = z(s, n, c), _ = [];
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
			let r = (e) => e === t || Me(e, t), s = (t, r) => {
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
					if (r.seekCarry === void 0) for (; a.length >= be.retiring;) {
						let e = a.find((e) => e.voice.seekCarry !== void 0);
						if (!e) break;
						S(e.voice, r.offSample);
					}
					if (a.length < be.retiring || r.seekCarry === void 0 && r.identity.origin !== "script" && b(r.offSample)) a.push({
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
			let C = s.identity.origin === "script", E = Ee(s), D = C || E ? [
				...i,
				...a.map((e) => e.voice),
				...o.map((e) => e.voice)
			] : [];
			if (C) {
				let e = D.filter((e) => e.identity.origin === "script").length + v;
				e > x.liveVoices && p(s, y, "script-voice-budget", e, x.liveVoices);
			}
			let O = E ? De([...D, s]) : void 0, k = O && Oe(O);
			if (k && O) {
				let e = D.filter((e) => e.identity.origin === "script" && Ee(e)), t = !C && e.length > 0 && Oe(De([...D.filter((e) => e.identity.origin !== "script"), s]));
				t ? k = t : (C || e.length) && (O.standalone > T.voices && p(s, y, "raw-voice-budget", O.standalone, T.voices, e), O.work > T.workPerSample && p(s, y, k + "-work", O.work, T.workPerSample, e), p(s, y, k + "-nodes", O.count, ee.activeNodes, e));
			}
			let A = Math.max(0, i.length + v - be.active), j = [];
			for (let e of i) {
				if (j.length >= A) break;
				e.seekCarry === void 0 || j.includes(e) || (e.layerMember ? j.push(...i.filter((t) => Me(e, t))) : j.push(e));
			}
			let M = [];
			for (let e of i) {
				if (M.length + j.length >= A) break;
				j.includes(e) || M.includes(e) || (e.layerMember ? M.push(...i.filter((t) => Me(e, t))) : M.push(e));
			}
			let N = j.length ? a.filter(({ voice: e }) => j.some((t) => Me(t, e))) : [];
			if (a.length + M.length > be.retiring) for (let e of a) {
				if (a.length - N.length + M.length <= be.retiring) break;
				e.voice.seekCarry === void 0 || N.includes(e) || (e.voice.layerMember ? N.push(...a.filter((t) => !N.includes(t) && Me(e.voice, t.voice))) : N.push(e));
			}
			let P = a.length - N.length + M.length, te = Math.max(0, P - be.retiring);
			if (!k && te && (C || a.filter((e) => e.voice.identity.origin === "script").length < te) && (k = "retiring-budget", (C || i.some((e) => e.identity.origin === "script")) && p(s, y, k, P, be.retiring, [...i, ...a.map((e) => e.voice)])), !k) {
				let e = d(s);
				if (e && (k = "worklet-reservation-budget", e.scripts.length)) throw new ke(s.identity, y, k, e.count, ee.scheduledNodes, e.scripts);
			}
			if (k) {
				r++, _.push({
					type: "skip",
					voice: s,
					reason: k
				});
				continue;
			}
			if (A > j.length && (C || i.some((e) => e.identity.origin === "script")) && p(s, y, "active-voice-budget", i.length + v, be.active, i), !(c ? m ? m(c) : !f : f?.(s) !== !1)) {
				C && p(s, y, "graph-admission", 1, 0);
				continue;
			}
			for (let e of j) S(e, y);
			for (let { voice: e } of N) S(e, y);
			for (let e = 0; e < te; e++) b(y);
			if (M.some((e) => e.layerMember)) for (let t of a) {
				if (!M.some((e) => Me(e, t.voice))) continue;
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
			i.sort((e, t) => (e.seekCarry ?? e.startSample) - (t.seekCarry ?? t.startSample) || Ae(e, t));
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
			raw: De([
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
var B = Object.freeze({
	inputBytes: 32 * 1024 ** 2,
	workingBytes: 132 * 1024 ** 2,
	seconds: 30,
	concurrentDecodes: 2,
	minRate: 8e3,
	maxRate: 96e3
}), V = class extends Error {
	code;
	reason;
	constructor(e, t, n, r) {
		super(t), this.code = e, this.reason = r, this.name = "SampleAudioError", n && (this.transient = n);
	}
}, Fe = class extends V {
	durationSeconds;
	constructor(e) {
		super("duration-limit", "Sample WAV: sample exceeds 30 seconds."), this.durationSeconds = e;
	}
}, Ie = class extends V {
	sourceFailure;
	constructor(e, t) {
		super("source-unavailable", t), this.sourceFailure = e;
	}
}, Le = 4096, Re = [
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
], ze = (e) => Number.isSafeInteger(e) && e >= B.minRate && e <= B.maxRate;
function H(e) {
	throw new V("wav-format", `Sample WAV: ${e}.`);
}
function Be(e) {
	if (!Number.isSafeInteger(e) || e < 0 || e > B.inputBytes) throw new V("input-limit", `Sample input has ${e} bytes; maximum is ${B.inputBytes}.`);
}
function Ve(e, t) {
	Be(e.byteLength), ze(t) || H("unsupported output sample rate");
	let n = new DataView(e), r = (e, t) => [...t].every((t, r) => n.getUint8(e + r) === t.charCodeAt(0));
	(e.byteLength < 44 || !r(0, "RIFF") || !r(8, "WAVE") || n.getUint32(4, !0) + 8 !== e.byteLength) && H("invalid RIFF length or type");
	let i, a, o = 0;
	for (let t = 12; t < e.byteLength;) {
		(++o > Le || t + 8 > e.byteLength) && H("too many or truncated chunks");
		let s = n.getUint32(t + 4, !0), c = t + 8, l = c + s, u = l + (s & 1 && (l !== e.byteLength || r(t, "data")) ? 1 : 0);
		if (u > e.byteLength && H("chunk length exceeds file"), r(t, "fmt ")) {
			(i || a || ![
				16,
				18,
				40
			].includes(s)) && H("invalid or duplicate format chunk");
			let e = n.getUint16(c, !0), t = n.getUint16(c + 2, !0), r = n.getUint32(c + 4, !0), o = n.getUint16(c + 14, !0), l = t * o / 8;
			e === 65534 && s === 40 ? (n.getUint16(c + 16, !0) !== 22 || n.getUint16(c + 18, !0) !== o || !Re.every((e, t) => n.getUint8(c + 24 + t) === e)) && H("unsupported extensible PCM format") : (e !== 1 || s === 40 || s === 18 && n.getUint16(c + 16, !0) !== 0) && H("unsupported PCM format; use 16/24-bit PCM WAV, mono or stereo"), (t !== 1 && t !== 2 || o !== 16 && o !== 24 || !ze(r) || n.getUint16(c + 12, !0) !== l || n.getUint32(c + 8, !0) !== r * l) && H("unsupported channels, sample rate, bit depth or PCM alignment"), i = {
				channels: t,
				sourceRate: r,
				bits: o,
				align: l
			};
		}
		r(t, "data") && ((!i || !s || s % i.align) && H("missing format or invalid PCM data length"), a ??= {
			dataOffset: c,
			dataBytes: s
		}), t = u;
	}
	(!i || !a) && H("missing format or data");
	let { channels: s, sourceRate: c, bits: l, align: u } = i, d = a.dataBytes / u;
	if (d > B.seconds * c) throw new Fe(d / c);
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
	(s.dataOffset !== n || s.dataBytes !== r || s.channels !== i || s.bits !== o || s.sourceRate !== a) && H("WAV input changed after inspection");
	let c = new ArrayBuffer(44 + r + (r & 1)), l = new DataView(c), u = (e, t) => [...t].forEach((t, n) => l.setUint8(e + n, t.charCodeAt(0)));
	u(0, "RIFF"), u(8, "WAVE"), u(12, "fmt "), u(36, "data");
	let d = i * o / 8;
	return l.setUint32(4, c.byteLength - 8, !0), l.setUint32(16, 16, !0), l.setUint16(20, 1, !0), l.setUint16(22, i, !0), l.setUint32(24, a, !0), l.setUint32(28, a * d, !0), l.setUint16(32, d, !0), l.setUint16(34, o, !0), l.setUint32(40, r, !0), new Uint8Array(c, 44, r).set(new Uint8Array(e, n, r)), c;
}
//#endregion
//#region src/music/sampleBandlimited.ts
var Ue = "bandlimited-v1", We = 32, Ge = We / 2, Ke = 1025 * We, qe = .6931471805599453, Je = Object.freeze({
	retainedBytes: 64 * 1024 ** 2,
	entryBytes: 24 * 1024 ** 2,
	concurrentJobs: 2,
	pitchCents: u
});
function Ye(e) {
	return Number.isInteger(e) && e >= 0 && e <= 127;
}
function U({ rootNote: e, cents: t }) {
	if (!Ye(e) || !Number.isInteger(t) || Math.abs(t) > Je.pitchCents) throw RangeError("Invalid Sample tuning.");
}
function Xe(e, t) {
	if (U(e), !Ye(t)) return;
	let n = 100 * (t - e.rootNote) + e.cents;
	if (Math.abs(n) > Je.pitchCents) return;
	let r = n / 100 / 12, i = Math.floor(r), a = (r - i) * qe, o = 1, s = 1;
	for (let e = 1; e <= 18; e++) s *= a / e, o += s;
	return i === -1 && (o *= .5), i === 1 && (o *= 2), Math.fround(o);
}
function Ze(e) {
	let t = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(4));
	return t.setFloat32(0, e), t.getUint32(0);
}
function Qe(e, t) {
	if (typeof e.revision != "string" || !e.revision || !Number.isSafeInteger(e.sampleRate) || e.sampleRate < B.minRate || e.sampleRate > B.maxRate || e.channels !== 1 && e.channels !== 2 || !Number.isSafeInteger(e.frames) || e.frames < 1 || e.frames > B.seconds * e.sampleRate) throw RangeError("Invalid decoded Sample shape.");
	if (t.order !== "forward-decoded" || !Number.isSafeInteger(t.startFrame) || !Number.isSafeInteger(t.endFrame) || t.startFrame < 0 || t.endFrame <= t.startFrame || t.endFrame > e.frames) throw RangeError("Invalid Sample trim on the decoded frame grid.");
}
function $e(e, t, n) {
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
function W(e, t, n) {
	return {
		startFrame: Math.floor(t * e) - Ge + 1,
		endFrame: Math.floor((n - 1) * e) + Ge + 1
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
	if (Qe(e, t), n !== "forward" && n !== "reverse") throw RangeError("Invalid Sample direction.");
	let a = Xe(r, i);
	if (a === void 0) return;
	let o = n === "forward" ? {
		startInPlaybackOrder: t.startFrame,
		endInPlaybackOrder: t.endFrame
	} : {
		startInPlaybackOrder: e.frames - t.endFrame,
		endInPlaybackOrder: e.frames - t.startFrame
	}, s = Math.ceil((t.endFrame - t.startFrame) / a), c = Float32Array.BYTES_PER_ELEMENT * e.channels * s, l = W(a, 0, s), u = et(l, o.startInPlaybackOrder, e.frames, n === "reverse"), d = Float32Array.BYTES_PER_ELEMENT * (u.endFrame - u.startFrame) * e.channels, f = Float32Array.BYTES_PER_ELEMENT * (l.endFrame - l.startFrame), p = Float64Array.BYTES_PER_ELEMENT * Ke;
	return {
		key: JSON.stringify([
			Ue,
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
function nt(e, t) {
	if (!e?.source || !e.forwardTrim || !e.tuning) throw RangeError("Missing bandlimited Sample recipe.");
	let { source: n, forwardTrim: r, direction: i, tuning: a, note: o } = e, s = tt(n, r, i, a, o);
	if (s === void 0 || s.key !== t) throw RangeError("Invalid bandlimited Sample plan key.");
	return s;
}
//#endregion
//#region src/music/sampleVoicePlan.ts
function G(e, t) {
	let n = e[0];
	if (t < n.sample) return 0;
	for (let r of e.slice(1)) {
		if (t < r.sample) return n.gain + (r.gain - n.gain) * (t - n.sample) / (r.sample - n.sample);
		n = r;
	}
	return n.gain;
}
function K(e, { startFrame: t, endFrame: n }) {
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
			gain: G(e.envelope, t)
		}, ...e.envelope.filter((e) => e.sample > t)]
	};
}
var it = 1 / 16, at = 16, ot = class extends Error {
	detail;
	constructor(e) {
		super(`${e} Edit this note in the Score.`), this.detail = e;
	}
};
function q(e, t) {
	let n = (e) => Math.round(e * t.sourceRate / 1e6);
	return {
		startFrame: n(e.trimStartUs),
		endFrame: e.trimEndUs === "eof" ? t.frames : n(e.trimEndUs)
	};
}
function J(e, t, n) {
	let { startFrame: r, endFrame: i } = q(e, t), a = (e) => Math.round(e * n.sampleRate / t.sourceRate), o = a(r), s = i === t.frames ? Math.min(a(i), n.length) : a(i);
	if (r < 0 || r >= i || i > t.frames || o >= s || s > n.length) throw new V("trim-range", `Reverse Sample trim frames [${o}, ${s}) must select at least one frame within the decoded buffer (${n.length} frames).`);
	return K(n.length, {
		startFrame: o,
		endFrame: s
	});
}
function Y(e, t, n, r) {
	if (r) return {
		valid: !0,
		...r
	};
	let { startFrame: i, endFrame: a } = q(e, t), o = i / t.sourceRate, s = Math.min(a / t.sourceRate, n.length / n.sampleRate) - o;
	return {
		valid: i < a && a <= t.frames,
		offsetSeconds: o,
		durationSeconds: s
	};
}
function st(e, t) {
	return Math.fround(2 ** ((t - e.rootNote + e.cents / 100) / 12));
}
function ct(e, t) {
	let n = st(e, t);
	if (!Number.isFinite(n) || n < it || n > at) throw new ot(`Sample playback rate ${n} is outside the supported range 1/16–16.`);
	return n;
}
function lt({ recipe: { forwardTrim: e } }) {
	return e.endFrame - e.startFrame;
}
function ut(e, t, n, r) {
	if (r?.bandlimited) {
		let i = Xe(e, t) ?? .5;
		return Math.round(lt(r.bandlimited) * n / r.bandlimited.recipe.source.sampleRate / i);
	}
	let i = Math.max(it, st(e, t)), a = r ? Y(r.settings, r.info, r.buffer, r.trim).durationSeconds : Math.min(B.seconds, e.trimEndUs === "eof" ? B.seconds : (e.trimEndUs - e.trimStartUs) / 1e6 + 1 / B.minRate) + 1 / n;
	return Math.ceil(Math.max(0, a) * n / i);
}
function dt(e, t, n, { startSample: r, offSample: i, clipEndSample: a, note: o }, s, c, l) {
	let { sampleRate: u } = n;
	if (l && (s || u !== 48e3 || u !== l.recipe.source.sampleRate || n.length !== l.outputFrames || o !== l.recipe.note || e.rootNote !== l.recipe.tuning.rootNote || e.cents !== l.recipe.tuning.cents)) throw Error("The prepared Sample interpolation does not match this voice.");
	let d = l?.step ?? ct(e, o), f = l ? lt(l) : void 0, { valid: p, offsetSeconds: m, durationSeconds: h } = l && f !== void 0 ? {
		valid: !0,
		offsetSeconds: l.playbackTrim.startInPlaybackOrder / u,
		durationSeconds: f / u
	} : Y(e, t, n, c);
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
function ft(e, t, n, r, i, a, o) {
	let { sampleRate: s } = n, { velocity: c } = r, l = dt(e, t, n, r, i, a, o), { startSample: u, hardEnd: d, offSample: f, endSample: p, gate: m } = l, h = Math.floor((p - u) / 2), g = Math.min(xe(s), h), _ = p === d ? p - g : p, v = Math.min(f, _), y = m ? Math.round(e.adsr.attack * s) : g, b = Math.min(v, u + (m && p - u > xe(s) ? y : Math.min(y, h))), x = e.gain * c / 127, S = m && y ? x * (b - u) / y : x, C = [{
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
		let t = G(C, f);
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
		gain: G(C, _)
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
function pt(e, t, n, r) {
	let i = ft(e.settings, e.info, e.buffer, {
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
function mt(e, t, n, r, i, a = 0) {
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
function ht(e, t, n) {
	e.loop = !0, e.loopStart = n.startFrame / t.sampleRate, e.loopEnd = n.endFrame / t.sampleRate;
}
function gt(e, { source: t, gain: n, fade: r }, i, a, o, s, c, l, u, d = 0) {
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
	} else a.loop ? (l || ht(t, i, a.loop), t.start(g, a.offsetSeconds)) : t.start(g, a.offsetSeconds, a.durationSeconds);
	return t.stop(f(p)), {
		cut(e, r) {
			if (m || e >= p) return;
			let i = Math.min(p, r), o = f(e), s = h && e >= h.start ? h.level * (h.end - e) / (h.end - h.start) : G(a.envelope, e - c);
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
function _t(e, t, n, r, i, a, o, s = 0) {
	let c = mt(e, t, n, r.derivedSource ? 1 : r.rate, o, s);
	try {
		return gt(e, c, n, r, i, a, 0, !1, o, s);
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
function vt(e, t, n, r, i, a) {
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
		let i = n.bandlimited ? 1 : ct(n.settings, r);
		o = t.acquire(), s = mt(e, o.node, n.buffer, i, a), n.loop && ht(s.source, n.buffer, n.loop);
	} catch (e) {
		throw u(), e;
	}
	let d = s;
	return {
		start(t, r = 0) {
			return c = gt(e, d, n.buffer, t, 0, 0, r, !0, a), {
				cut: c.cut,
				dispose: u,
				hasPendingWorkletTerminals: () => !1
			};
		},
		dispose: u
	};
}
function yt(e, t) {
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
function bt(e, t, n, r, i, a) {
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
var xt = (e, t) => ({
	ok: !1,
	reason: e,
	message: t
});
function St() {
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
		t.reason = i, t.releasing = o !== void 0, t.end = Math.min(t.end, s + (o ?? xe(t.context.sampleRate)));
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
			let t = yt(i, () => ({
				node: a,
				release() {}
			}));
			for (let { prepared: e, lease: n } of c) {
				let a;
				try {
					a = pt(e, f, {
						pitch: l,
						velocity: u,
						startSample: 0,
						offSample: e.loop ? 60 * i.sampleRate : 2 ** 53 - 1
					}, 2 ** 53 - 1).sample;
				} catch (e) {
					return xt("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings.");
				}
				let o, s = new Promise((e) => {
					o = e;
				}), c, d;
				try {
					d = n.retain();
				} catch {
					return xt("not-ready", "The Sample buffer is no longer ready.");
				}
				let m = vt(i, t, e, l, d, () => r(c, "ended"));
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
			let o = n(i), g = xe(i.sampleRate), _ = o + 128;
			for (let t of e) t.context !== i || t.start >= o || (_ = Math.max(_, t.reason ? t.end : Math.min(t.end, o + g)));
			for (let e of p) m.push(e.start(_));
			try {
				t.connectAt(_);
			} catch {
				return xt("graph-error", "Unable to connect the Sample layer before its attack.");
			}
			for (let { voice: t } of m) e.add(t);
			return h = !0, s(m, d);
		} catch {
			return xt("graph-error", "Unable to start the Sample audio graph.");
		} finally {
			if (!h) for (let { graph: e } of p) try {
				e.dispose();
			} catch {}
		}
	}
	function l(i, a, o, l, u, d) {
		if (l.length > 1) return c(i, a, o, l, u, d);
		let f = t, p = n(i), m = xe(i.sampleRate), h = Math.max(p, ...Array.from(e, (e) => e.context !== i || e.start >= p ? p : e.reason ? e.end : Math.min(e.end, p + m))), g = Math.max(p + 128, h), _ = [];
		function v(e) {
			for (let { voice: e } of _) r(e, "unavailable");
			return e;
		}
		for (let { prepared: t, lease: n } of l) {
			let s;
			try {
				let e = t.loop ? g + 60 * i.sampleRate : 2 ** 53 - 1;
				s = pt(t, {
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
				return v(xt("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings."));
			}
			let c;
			try {
				c = n.retain();
			} catch {
				return v(xt("not-ready", "The Sample buffer is no longer ready."));
			}
			let l, f = new Promise((e) => {
				l = e;
			}), p;
			try {
				p = {
					graph: _t(i, a, n.buffer, s, 0, 0, () => r(p, "ended")),
					context: i,
					token: n,
					release: () => c.release(),
					start: g,
					end: s.endSample,
					complete: l
				};
			} catch {
				return c.release(), v(xt("graph-error", "Unable to start the Sample audio graph."));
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
var Ct = 320, wt = /* @__PURE__ */ new WeakMap();
function Tt(e, t) {
	let n = wt.get(e);
	if (n) return n;
	let r = Math.floor(t.frames * 1e6 / t.sourceRate), i = new Float32Array(Ct * 2), a = Array.from({ length: e.numberOfChannels }, (t, n) => e.getChannelData(n));
	for (let t = 0; t < Ct; t++) {
		let n = Math.floor(t * e.length / Ct), r = Math.min(e.length, Math.max(n + 1, Math.floor((t + 1) * e.length / Ct))), o = 0, s = 0;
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
	return wt.set(e, o), o;
}
//#endregion
//#region src/music/prepareSampleZone.ts
function Et(t, n) {
	return `Instrument ${e(t.name)}, Zone ${e(n.id)}`;
}
function Dt(e, t, n) {
	if (!e.loop) return;
	let r = (e) => Math.round(e * t.sourceRate / 1e6), i = (e) => Math.round(e * n.sampleRate / t.sourceRate), a = r(e.loop.startUs), o = r(e.loop.endUs), s = r(e.trimStartUs), c = e.trimEndUs === "eof" ? t.frames : r(e.trimEndUs), l = i(a), u = i(o), d = o === t.frames && u === n.length + 1 && Math.floor(o * n.sampleRate / t.sourceRate) === n.length ? n.length : u;
	if (s > a || a >= o || o > c || c > t.frames || l >= d || d > n.length) throw new V("loop-range", `Sample loop frames ${l}–${d} must fit the trim and the decoded buffer (${n.length} frames).`);
	let f = i(r(e.loop.crossfadeUs ?? 0));
	if (f > Math.floor((d - l) / 4)) throw new V("loop-range", `Sample loop crossfade has ${f} decoded frames; maximum is ${Math.floor((d - l) / 4)}.`);
	return {
		first: l,
		last: d,
		fade: f
	};
}
async function Ot(e, t, n, r, i, a, o) {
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
		let e = n.buffer, c = t.direction === "reverse", l = Dt(t, n.info, e), u = l && c ? K(e.length, {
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
		let p = e.sampleRate, m = c ? J(s, n.info, e) : void 0, h = d && u ? u.endFrame : e.length, g = e.numberOfChannels, _ = Tt(n.buffer, n.info), v = c ? "reverse" : "forward", y = JSON.stringify(d && u ? [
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
				d && u && kt(i, u.startFrame, u.endFrame, d);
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
		throw n.release(), i.throwIfAborted(), new V(r instanceof V ? r.code : "decode-failed", `${Et(e, t)}: ${r instanceof Error ? r.message : String(r)}`);
	}
}
function kt(e, t, n, r) {
	for (let i = 0; i < r; i++) {
		let a = r > 1 ? i / (r - 1) : 1, o = n - r + i;
		e[o] = e[o] * (1 - a) + e[t + i] * a;
	}
}
function At(e, t, n, r, i) {
	let a = r.bandlimitedSource(n);
	if (a.sampleRate !== 48e3 || t?.loop) throw new V("sample-interpolation-prepare-failed", t?.loop ? "Sample interpolation requires a non-looping Sample." : "Sample interpolation requires 48000 Hz audio.");
	let o = t ?? e;
	return tt(a, $e(o, n.info, a), t?.direction ?? "forward", o, i);
}
//#endregion
//#region src/music/instrumentParameters.ts
function jt(e) {
	let t = ne(e);
	return e.params.map(({ name: e, ...n }) => ({
		...n,
		key: e,
		type: "number",
		group: "custom",
		...t ? { writable: !1 } : {}
	}));
}
function Mt(e, t) {
	return Math.max(e.min ?? -Infinity, Math.min(e.max ?? Infinity, t ?? e.default));
}
//#endregion
//#region src/core/sampleInstrumentCommands.ts
function Nt(e, t, n = []) {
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
	} : f(r)?.source;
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
function Pt(e = B.workingBytes) {
	let t = Je, n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = 0, o = 0, s = 0, c = 0, l = 0, u = 0;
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
var Ft = () => new Worker(new URL(
	/* @vite-ignore */
	"" + new URL("assets/sampleBandlimitedWorker-B-4zjI-9.js", import.meta.url).href,
	"" + import.meta.url
), { type: "module" }), It = (e = "The Sample interpolation Worker is unavailable.") => new V("sample-interpolation-prepare-failed", e, void 0, "worker-unavailable");
function Lt(e, t, n) {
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
async function Rt(e, t, n, r, i = Ft, a = 1e4) {
	r.throwIfAborted();
	let o;
	try {
		o = i();
	} catch {
		throw It();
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
					i(Lt(n.data, e, t));
				} catch (e) {
					l(e);
				}
			}, o.onerror = (e) => {
				e.preventDefault?.(), l(It("Sample Worker stopped unexpectedly."));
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
var zt = (e) => new V("sample-interpolation-prepare-failed", e), Bt = (e) => new V("sample-interpolation-budget", "The Sample interpolation working budget is unavailable.", e);
function Vt({ workingBytes: e = B.workingBytes, spawn: t, timeoutMs: n } = {}) {
	if (!Number.isSafeInteger(e) || e < 1 || e > B.workingBytes) throw RangeError("Invalid shared Sample working budget.");
	let r = Pt(e), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = 0, c = 0, l = new AbortController(), u = () => l.signal.aborted;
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
			if (m.throwIfAborted(), u()) throw zt("Sample interpolation preparation is closed.");
			let { startFrame: r, endFrame: i } = l.inputWindow, a = await Rt(e, l, Array.from({ length: s.buffer.numberOfChannels }, (e, t) => s.buffer.getChannelData(t).slice(r, i)), m, t, n);
			m.throwIfAborted();
			let { sampleRate: o } = l.recipe.source, c = f(a.length, l.outputFrames, o);
			if (c.numberOfChannels !== a.length || c.length !== l.outputFrames || c.sampleRate !== o) throw Error("Sample AudioBuffer dimensions do not match the interpolation plan.");
			for (let [e, t] of a.entries()) c.copyToChannel(t, e);
			m.throwIfAborted(), p = c;
		} catch (e) {
			throw m.aborted && m.reason instanceof V ? m.reason : e instanceof V && e.reason === "worker-unavailable" ? e : zt(e instanceof Error ? e.message : "Sample interpolation preparation failed.");
		} finally {
			r.settle(e, p) === "published" && (o.pin = r.acquire(a, l.key)), c.release(), i.delete(e), d();
		}
	}
	function g(e, t, n, i, a = !0) {
		i.throwIfAborted();
		let o = r.acquire(e, t);
		if (!o) {
			if (!a) return;
			throw zt("The prepared Sample interpolation is no longer available.");
		}
		let s = !1;
		return {
			buffer: o.value,
			info: n,
			retain() {
				if (s || u()) throw zt("The prepared Sample interpolation lease is unavailable.");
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
				t.removeEventListener("abort", s), --e.clients === 0 && (e.controller.abort(zt("Sample interpolation preparation was canceled.")), e.pin?.release(), e.pin = void 0, d());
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
			l = nt(n, o);
		} catch {
			throw zt("Sample interpolation plan does not match its reservation key.");
		}
		let { source: p } = l.recipe;
		if (t.buffer.sampleRate !== p.sampleRate || t.buffer.length !== p.frames || t.buffer.numberOfChannels !== p.channels) throw zt("Decoded Sample does not match the interpolation plan.");
		if (l.workingBytes + p.frames * p.channels * 4 > e) throw Bt();
		let v = a.get(p.revision);
		v || (v = new AbortController(), a.set(p.revision, v));
		let y = v.signal, b = AbortSignal.any([c, y]), { generation: x } = r.stats();
		for (;;) {
			if (b.throwIfAborted(), u()) throw zt("Sample interpolation preparation is closed.");
			let e = r.request(x, l, p.revision);
			if (e.status === "ready") return g(x, o, t.info, y);
			if (e.status === "stale") throw zt("Sample interpolation preparation was invalidated.");
			if (e.status === "budget") throw Bt();
			if (e.status === "busy") {
				if (!m()) throw Bt(!0);
				await f(b);
				continue;
			}
			if (e.status !== "started" && e.status !== "pending") throw zt("Invalid Sample interpolation admission.");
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
				throw r.settle(n), d(), zt("Sample interpolation input lease is unavailable.");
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
		let t = zt("Sample interpolation preparation was invalidated."), { invalidated: n } = e === void 0 ? r.advanceGeneration() : r.invalidateRevision(e);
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
			u() || (l.abort(new V("source-unavailable", "Sample preparation scope was disposed.")), y());
		},
		drain: () => Promise.allSettled([...i.values()].map((e) => e.result))
	};
}
//#endregion
//#region src/music/sampleDecodeCache.ts
function Ht(e) {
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
function Ut(e) {
	let t = Vt(e), n = /* @__PURE__ */ new WeakMap(), r = 0;
	return {
		...t,
		decodeSlot: Ht(B.concurrentDecodes),
		inputAdmission: Ht(1),
		revision(e) {
			if (typeof e == "string") return JSON.stringify(["source", e]);
			let t = n.get(e);
			return t === void 0 && (t = ++r, n.set(e, t)), JSON.stringify(["snapshot", t]);
		}
	};
}
var Wt = /* @__PURE__ */ new WeakMap();
function Gt(e) {
	let t = Ut(e), n = /* @__PURE__ */ new Map(), r = {
		workingBytes: e?.workingBytes ?? B.workingBytes,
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
	return Wt.set(r, t), r;
}
function Kt({ decode: e, scope: t, workingBytes: n = t?.workingBytes ?? B.workingBytes, inputBytes: r = B.inputBytes }) {
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	if (t && n !== t.workingBytes) throw RangeError("Sample scope and decode cache must share one working limit.");
	let o = t && Wt.get(t);
	if (t && !o) throw RangeError("Invalid Sample preparation scope.");
	let s = /* @__PURE__ */ new WeakMap(), c = o?.decodeSlot ?? Ht(B.concurrentDecodes), l = o?.inputAdmission ?? Ht(1), u = new AbortController(), d = o ? AbortSignal.any([u.signal, o.signal]) : u.signal, f = () => d.aborted, p = 0, m = 0, h = /* @__PURE__ */ new Set(), g = () => {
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
		let x = o ? AbortSignal.any([a.controller.signal, d]) : a.controller.signal, S, C, w = 0, T = () => n - (f?.() ?? 0), E = () => new V("decode-budget", "Required Sample audio and retained native PCM exceed the working budget."), D = Math.min(r, h ?? r), O = (e) => o && e < D && (!f || e < Math.floor(T() / 2));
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
				if (!u?.()) throw new V("decode-budget", t > n ? `Sample decoding would use ${t} bytes; maximum is ${n}.` : "The shared Sample working budget is unavailable.", o && e <= n ? !0 : void 0);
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
					throw new V("decode-budget", "Sample decode budget has no room for another WAV.", o ? !0 : void 0);
				}
				if (o) {
					if (!_(0, s * 2 - w)) {
						if (y(w)) {
							await b(x);
							continue;
						}
						if (u?.()) continue;
						throw new V("decode-budget", "The shared Sample input budget is unavailable.", !0);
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
						if (s === D) throw new V("decode-budget", "Sample input exceeds its earlier byte length.");
						if (u?.()) {
							await k(0);
							continue;
						}
					}
				} catch (e) {
					if (x.throwIfAborted(), e instanceof V) {
						if (e.code === "decode-budget" && s === D && D < r) {
							D = r, await k(0);
							continue;
						}
						if (e.code === "decode-budget" && s < r && u?.()) {
							await k(0);
							continue;
						}
						throw o && e.code === "decode-budget" && s < r ? new V("decode-budget", e.message, O(s) ? !0 : void 0) : e;
					}
					throw new V("source-unavailable", "Unable to read Sample audio.");
				}
				break;
			}
			x.throwIfAborted();
			let h = d instanceof Blob ? d.size : d.byteLength;
			if (Be(h), h > s) throw new V(s === r ? "input-limit" : "decode-budget", `Sample input has ${h} bytes; available capacity is ${s}.`, O(s) ? !0 : void 0);
			await k(h * 2);
			let g = d instanceof Blob ? await d.arrayBuffer() : d;
			x.throwIfAborted();
			let A = Ve(g, i);
			await k(A.workingBytes);
			let j = He(g, A);
			C(), C = void 0;
			let M;
			try {
				M = await e(j, i);
			} catch {
				throw x.throwIfAborted(), new V("decode-failed", "The browser could not decode the Sample WAV.");
			}
			if (x.throwIfAborted(), M.sampleRate !== i || M.numberOfChannels !== A.channels || !Number.isSafeInteger(M.length) || M.length < 1 || M.length > A.outputFrames || M.length < Math.max(1, Math.floor(A.frames * i / A.sourceRate) - 1)) throw new V("decode-shape", "Decoded Sample dimensions differ from the validated WAV.");
			let N = M.length * M.numberOfChannels * 4;
			if (!_(N, -w)) throw new V("decode-budget", "Cannot retain the decoded Sample buffer.");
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
		if (n.throwIfAborted(), f()) throw new V("source-unavailable", "Sample decode cache is closed.");
		let u = i.get(e.key) ?? /* @__PURE__ */ new Map(), d = u.get(t);
		if (!d) {
			let n = new AbortController(), o;
			try {
				o = e.retain?.();
			} catch {
				throw new V("source-unavailable", "The Sample source snapshot is no longer available.");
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
					if (n || f()) throw new V("source-unavailable", "The Sample buffer lease is unavailable.");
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
			if (a.throwIfAborted(), f()) throw new V("source-unavailable", "Sample decode cache is closed.");
			if (c = s.get(t), c) break;
			let l = v() + r;
			if (l > n) {
				if (o?.()) continue;
				throw new V("decode-budget", `Prepared Sample buffers would use ${l} bytes; maximum is ${n}.`);
			}
			if (!_(0, r)) {
				if (y(0)) {
					await b(a);
					continue;
				}
				if (o?.()) continue;
				throw new V("decode-budget", "The Sample working budget is unavailable.");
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
					if (n || f()) throw new V("source-unavailable", "The prepared Sample buffer lease is unavailable.");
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
				if (f()) throw new V("sample-interpolation-prepare-failed", "Sample interpolation cache was disposed.");
				return T(e.retain());
			}
		};
	}
	return {
		acquire: S,
		derive: w,
		bandlimitedSource(e) {
			let t = s.get(e);
			if (f() || !o || !t || t.released()) throw new V("sample-interpolation-prepare-failed", "A decoded Sample lease from this cache is required.");
			return {
				revision: o.revision(t.key),
				frames: e.buffer.length,
				sampleRate: e.buffer.sampleRate,
				channels: e.buffer.numberOfChannels
			};
		},
		async prepareBandlimited(e, t, n, r, i) {
			let a = s.get(e);
			if (!o || f() || !a || a.released() || o.revision(a.key) !== t?.source?.revision) throw new V("sample-interpolation-prepare-failed", "The Sample interpolation source lease or revision is unavailable.");
			try {
				let a = await o.prepare(e, t, n, r, AbortSignal.any([i, d]));
				return (i.aborted || f()) && (a.release(), i.throwIfAborted(), d.throwIfAborted()), T(a);
			} catch (e) {
				throw i.throwIfAborted(), f() ? new V("sample-interpolation-prepare-failed", "Sample interpolation cache was disposed.") : e;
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
			u.abort(new V("source-unavailable", "Sample decode cache was disposed.")), g();
			for (let e of i.values()) for (let t of e.values()) t.controller.abort(new V("source-unavailable", "Sample decode cache was disposed."));
		}
	};
}
async function qt(e, t, n = B.inputBytes, r) {
	let i = AbortSignal.timeout(3e4), a = AbortSignal.any([t, i]), o = await fetch(e, {
		signal: a,
		redirect: r
	}).catch((e) => {
		throw t.throwIfAborted(), i.aborted ? new Ie("timeout", "Reading the Sample audio timed out.") : e;
	});
	if (!o.ok || !o.body) throw new V("source-unavailable", "Unable to read Sample audio.");
	let s = o.body.getReader(), c = [], l = 0;
	function u(e) {
		if (Be(e), e > n) throw new V("decode-budget", `Sample input exceeds its ${n}-byte reservation.`);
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
				if (l > r.byteLength) throw new V("source-unavailable", "Sample input length changed while reading.");
				r.set(e, n);
			} else c.push(e);
		}
		if (r) {
			if (r.byteLength !== l) throw new V("source-unavailable", "Sample input ended before its declared length.");
			return r.buffer;
		}
		let i = new Uint8Array(l), a = 0;
		for (let e of c) i.set(e, a), a += e.byteLength;
		return i.buffer;
	} catch (e) {
		throw t.throwIfAborted(), i.aborted ? new Ie("timeout", "Reading the Sample audio timed out.") : e;
	} finally {
		try {
			await s.cancel();
		} catch {}
		s.releaseLock();
	}
}
//#endregion
//#region src/music/sampleAudioSource.ts
var Jt = /* @__PURE__ */ new WeakMap();
function Yt(e, t, n, r) {
	let i = e.revision?.(t);
	if (e.cacheScope || r) return JSON.stringify([
		e.cacheScope,
		t,
		i ? ["revision", i] : ["url", n]
	]);
	let a = Jt.get(e);
	a || Jt.set(e, a = /* @__PURE__ */ new Map());
	let o = a.get(t);
	return o || a.set(t, o = {}), o;
}
function Xt(e, t, n) {
	let r = n?.audioAssetId ?? (m(e) ? void 0 : e.sample.audioAssetId);
	if (!r) throw new Ie("zone-required", `Instrument "${e.name}" requires a Sample Zone.`);
	let i = `Instrument "${e.name}"${n ? `, Zone ${JSON.stringify(n.id)}` : ""}`;
	if (t.sourcesReady === !1) throw new Ie("resolving", `${i} audio asset "${r}": audio is still resolving; try again when it is ready.`);
	let a = t.assets.find((e) => e.id === r), o = t.deferredLinkedAudio?.get(r) ?? (a?.kind === "audio" ? a.sourceUrl : void 0), s = Nt(r, t.assets, t.states);
	if (a?.kind !== "audio" || !o || s.status !== "ready") {
		let e = s.status === "unresolved-source" ? `${s.code}: ${s.message ?? "resolver failed"}` : s.status === "pending" ? "audio is still resolving; try again when it is ready" : s.status;
		throw new Ie(s.status === "unresolved-source" ? s.code : s.status === "pending" ? "resolving" : s.status === "ready" ? "no-url" : s.status, `${i} audio asset "${r}": ${e === "ready" ? "no resolved URL" : e}.`);
	}
	return {
		key: Yt(t, r, o, n),
		load: (e, n) => qt(o, e, n, t.rejectRedirects ? "error" : void 0),
		...t.retain ? { retain: () => t.retain() } : {}
	};
}
function Zt(e, t, n) {
	if (!n) return {};
	try {
		return { source: Xt(e, n, t) };
	} catch (e) {
		return { issue: {
			code: "source-unavailable",
			message: e.message
		} };
	}
}
//#endregion
//#region src/music/sampleInterpolationDiagnostics.ts
var Qt = {
	"source-unavailable": "The Sample audio source is unavailable.",
	"input-limit": `The Sample WAV exceeds the ${B.inputBytes / 1024 ** 2} MiB input limit.`,
	"duration-limit": `The Sample WAV exceeds the ${B.seconds}-second limit.`,
	"wav-format": "The Sample must use a valid mono or stereo 16/24-bit PCM WAV at a supported sample rate.",
	"decode-budget": "The Sample interpolation working budget is unavailable.",
	"decode-failed": "The browser could not decode the Sample WAV.",
	"decode-shape": "Decoded audio does not match the Sample WAV dimensions.",
	"loop-range": "The Sample loop is outside the decoded audio range.",
	"trim-range": "The Sample trim is outside the decoded audio range.",
	"sample-interpolation-budget": "The Sample interpolation working budget is unavailable.",
	"sample-interpolation-prepare-failed": "Unable to prepare Sample interpolation."
}, $t = {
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
function X(t, n, r, i, a) {
	let o = t instanceof V ? t : void 0, s = o && Object.prototype.hasOwnProperty.call(Qt, o.code) ? o.code : "sample-interpolation-prepare-failed", c = s === "decode-budget" || s === "sample-interpolation-budget", l = o?.reason === "worker-unavailable", u = t instanceof Fe ? `The Sample WAV is ${Number(t.durationSeconds.toFixed(6))} seconds long and exceeds the ${B.seconds}-second limit.` : t instanceof Ie && Object.prototype.hasOwnProperty.call($t, t.sourceFailure) ? $t[t.sourceFailure] : l ? "The Sample interpolation Worker is unavailable." : Qt[s], d = r?.audioAssetId ?? (n && !m(n) ? n.sample.audioAssetId : void 0), f = d === void 0 ? void 0 : a?.find((e) => e.id === d && e.kind === "audio"), p = [
		n && `Instrument ${e(n.name)}`,
		r && `Zone ${e(r.id)}`,
		i === void 0 ? void 0 : `MIDI note ${i}`,
		f?.name && `audio asset ${e(f.name)}`
	].filter(Boolean).join(", ");
	return {
		code: c ? "sample-interpolation-budget" : "sample-interpolation-prepare-failed",
		reason: c ? "working-budget" : l ? "worker-unavailable" : s === "sample-interpolation-prepare-failed" ? "sample-preparation" : s,
		message: p ? `${p}: ${u}` : u,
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
var en = /* @__PURE__ */ new WeakMap(), tn = /* @__PURE__ */ new WeakMap(), nn = /* @__PURE__ */ new WeakMap(), rn = Object.freeze([]);
function an(e) {
	let t = en.get(e);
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
	return en.set(e, r), r;
}
function on(e, t, n) {
	if (!(!Number.isInteger(t) || !Number.isInteger(n))) return e.find(({ members: [e] }) => t >= e.noteLow && t <= e.noteHigh && n >= (e.velocityLow ?? 1) && n <= (e.velocityHigh ?? 127));
}
function sn(e, t, n) {
	return on(an(e), t, n);
}
function cn(e, t) {
	return e ? e.mode === "round-robin" ? !Number.isSafeInteger(t) || t === void 0 || t < 0 ? rn : [e.members[t % e.members.length]] : e.members : rn;
}
function ln(e, n) {
	let r = tn.get(e.notes);
	r || (r = /* @__PURE__ */ new WeakMap(), tn.set(e.notes, r));
	let i = r.get(n);
	if (i) return i;
	let a = /* @__PURE__ */ new Map(), o = an(n);
	if (o.some((e) => e.mode === "round-robin")) {
		let n = /* @__PURE__ */ new Map(), r = e.notes.every((e, n, r) => n === 0 || t(r[n - 1], e) <= 0) ? e.notes : [...e.notes].sort(t);
		for (let e of r) {
			let t = on(o, e.pitch, e.velocity);
			if (t?.mode !== "round-robin") continue;
			let r = n.get(t.groupId) ?? 0;
			a.set(e.id, r), n.set(t.groupId, r + 1);
		}
	}
	return r.set(n, a), a;
}
function un(e, t, n) {
	let r = sn(e, n.pitch, n.velocity);
	return cn(r, r?.mode === "round-robin" ? ln(t, e).get(n.id) : void 0);
}
function dn(e, t, n) {
	let r = nn.get(t.notes);
	r || (r = new Map(t.notes.map((e) => [e.id, e])), nn.set(t.notes, r));
	let i = r.get(n);
	return i ? un(e, t, i) : rn;
}
function fn() {
	let e = /* @__PURE__ */ new WeakMap();
	return {
		reset() {
			e = /* @__PURE__ */ new WeakMap();
		},
		select(t, n, r, i, a) {
			let o = sn(r, i, a);
			if (o?.mode !== "round-robin") return { zones: cn(o, void 0) };
			let s = e.get(t);
			s || (s = /* @__PURE__ */ new Map(), e.set(t, s));
			let c = s.get(n);
			c?.settings !== r && (c = {
				settings: r,
				groups: /* @__PURE__ */ new Map()
			}, s.set(n, c));
			let { groupId: l, members: u } = o, { groups: d } = c, f = d.get(l) ?? 0, p = !1;
			return {
				zones: cn(o, f % u.length),
				commit() {
					p || e.get(t) !== s || s.get(n)?.groups !== d || (p = !0, d.set(l, ((d.get(l) ?? 0) + 1) % u.length));
				}
			};
		}
	};
}
//#endregion
//#region src/music/musicPlaybackComposition.ts
function pn(e, t, n, r, i, a) {
	let o = new Map(r.map((e) => [e.id, e])), s = [], c = /* @__PURE__ */ new Map(), u = [], d = /* @__PURE__ */ new Map(), f = l(n.layers).active;
	for (let [e, t] of n.layers.entries()) {
		if (t.kind !== "music") continue;
		let n = !p(t, f), r = t.muted || n ? 0 : t.gain ?? 1, i = {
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
			let t = o.get(a.scoreId), l = o.get(a.instrumentId);
			if (t?.kind !== "score" || l?.kind !== "instrument") continue;
			let u = a.gain ?? 1, d = r * u;
			s.push({
				clip: a,
				score: t,
				gain: d,
				excludedBySolo: n || f && u === 0,
				route: {
					layer: i,
					order: e,
					gain: u,
					balance: y(d === 0 ? 0 : a.pan)
				}
			}), c.set(l.id, l);
		}
	}
	let m = /* @__PURE__ */ new Set();
	for (let e of [i?.assetId, i?.clipInstrumentId]) {
		let t = e ? o.get(e) : void 0;
		t?.kind === "instrument" && (c.set(t.id, t), m.add(t.id));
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
			let c = l(r.composition.layers).active;
			r.composition.layers.some((e) => e.kind === "music" && p(e, c) && !e.muted && e.gain !== 0 && e.clips.some((e) => e.kind === "instrument" && e.gain !== 0 && (!a || e.inFrame < a.end && e.outFrame > a.start))) ? _ = !0 : g.push({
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
		...n.sampleSeekMode ? { sampleSeekMode: n.sampleSeekMode } : {},
		placements: s,
		instruments: [...c.values()],
		availableInstruments: new Map(r.flatMap((e) => e.kind === "instrument" ? [[e.id, e]] : [])),
		selectedInstrumentIds: [...m],
		...u.length && {
			effectLayers: u,
			effects: d
		},
		nestedUnsupported: _,
		soloActive: f
	};
}
function mn({ clip: e, gain: t, score: n }, r) {
	return t > 0 && n.notes.length > 0 && e.inFrame < r && e.outFrame > 0;
}
var hn = /* @__PURE__ */ new WeakMap();
function gn(e, t) {
	if (e === t) return !0;
	let n = Object.entries(g(e)), r = Object.entries(g(t));
	return n.length === r.length && n.every(([e, t], n) => {
		let [i, a] = r[n];
		return e === i && t.frame === a.frame && t.endFrame === a.endFrame && t.mode === a.mode;
	});
}
function _n(e, t, n) {
	let r = Math.max(1, e.durationFrames), i = n && n.endFrame > t ? n : null, a = Math.min(r, i?.endFrame ?? r), o = {
		endFrame: a,
		wrapFrame: i && a === i.endFrame ? i.startFrame : 0
	};
	if (!e.cues) return o;
	let s = hn.get(e.cues);
	s || (s = [...new Map(Object.values(g(e.cues)).map((e) => [e.frame, e])).values()].sort((e, t) => e.frame - t.frame), hn.set(e.cues, s));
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
var vn = Object.freeze({
	generation: 0,
	anchor: null
});
function yn(e, t, n) {
	return e === "play" && t && n ? .02 : 0;
}
function bn(e, t) {
	let n = e / t;
	return n * t > e ? n * (1 - 2 ** -52) : n;
}
function xn(e) {
	if (!Number.isSafeInteger(e)) throw Error("Music time exceeds the safe sample range.");
	return e === 0 ? 0 : e;
}
function Sn(e) {
	if (!Number.isFinite(e) || e < 0) throw Error("Invalid audio clock time.");
}
function Cn(e, t, n) {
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
	return Sn(c.currentTime), Sn(s), {
		generation: u,
		anchor: {
			frame: r,
			sample: xn(Math.round(c.currentTime * c.sampleRate) + Math.ceil(s * c.sampleRate)),
			sampleRate: c.sampleRate,
			fps: i,
			speed: a
		}
	};
}
function wn(e, t) {
	let n = Math.round((t - e.frame / e.fps) * e.sampleRate / e.speed);
	return xn(e.sample + n);
}
function Tn(e, t) {
	let n = e.anchor;
	if (!n) return null;
	Sn(t);
	let r = Math.max(0, xn(Math.round(t * n.sampleRate)) - n.sample);
	return n.frame + r / n.sampleRate * n.fps * n.speed;
}
//#endregion
//#region src/music/sampleVariantRequirements.ts
function En(e, t) {
	let n = [], r = /* @__PURE__ */ new Set(), i = t.frame;
	for (; i >= 0 && i < e.durationFrames && !r.has(i);) {
		r.add(i);
		let { endFrame: a, wrapFrame: o } = _n(e, i, t.loopRange);
		if (a <= i || (n.push({
			startFrame: i,
			endFrame: a
		}), o === null)) break;
		i = o;
	}
	return n;
}
function Dn(t, n, r, i, a, o) {
	let s = `Instrument ${e(t.name)}`;
	if (!n.length) {
		let e = m(t) ? t.sample.zones : void 0, n = e ? Math.min(...e.map((e) => e.noteLow)) : 0, a = e ? Math.max(...e.map((e) => e.noteHigh)) : 127, c = i.pitch < n || i.pitch > a;
		return o({
			code: c ? "sample-interpolation-range" : "sample-zone-unassigned",
			reason: c ? "key-range" : "zone-unassigned",
			instrumentId: t.id,
			attack: i,
			message: `${s}, MIDI note ${i.pitch} at velocity ${r}: no Sample Zone covers this note.`
		}), [];
	}
	let c = [];
	for (let r of n) {
		let n = r ?? t.sample;
		if (!("rootNote" in n)) continue;
		let l = 100 * (i.pitch - n.rootNote) + n.cents, u = {
			instrumentId: t.id,
			assetId: n.audioAssetId,
			zoneId: r?.id,
			attack: i,
			effectiveCents: l
		}, d = r ? `${s}, Zone ${e(r.id)}` : s;
		if (Math.abs(l) > Je.pitchCents) {
			o({
				...u,
				code: "sample-interpolation-range",
				reason: "pitch-range",
				message: `${d}, MIDI note ${i.pitch}: ${l} cents exceeds the supported ±1200 cents.`
			});
			continue;
		}
		if (r?.loop || a !== 48e3) {
			o({
				...u,
				code: r?.loop ? "sample-interpolation-loop" : "sample-interpolation-prepare-failed",
				reason: r?.loop ? "loop" : "sample-rate",
				message: r?.loop ? `${d}: interpolation requires a non-looping Sample.` : `${d}: interpolation requires 48000 Hz audio (received ${a} Hz).`
			});
			continue;
		}
		c.push({
			instrumentId: t.id,
			assetId: n.audioAssetId,
			zoneId: r?.id,
			pitch: i.pitch,
			effectiveCents: l,
			direction: r?.direction ?? "forward",
			trim: {
				trimStartUs: n.trimStartUs,
				trimEndUs: n.trimEndUs
			}
		});
	}
	return c.length === n.length ? c : [];
}
function On({ composition: e, sections: t, speed: n, sampleRate: r, enabledInstrumentIds: a, reportDiagnostic: o }) {
	let s = [], c = o ?? ((e) => {
		s.push(e);
	}), l = /* @__PURE__ */ new Map();
	if (!Number.isFinite(n) || n <= 0) return {
		requests: [],
		diagnostics: s
	};
	let u = e.availableInstruments ?? new Map(e.instruments.map((e) => [e.id, e])), { fps: d, bpm: f } = e;
	for (let o of e.placements) {
		if (!a.has(o.clip.instrumentId) || !mn(o, e.durationFrames)) continue;
		let { clip: s, score: p } = o, h = u.get(s.instrumentId);
		if (!h || !i(h)) continue;
		let g = m(h);
		for (let [i, { startFrame: a, endFrame: o }] of t.entries()) {
			if (a >= s.outFrame || o <= s.inFrame) continue;
			let t = {
				frame: a,
				sample: 0,
				sampleRate: r,
				fps: d,
				speed: n
			}, u = (e) => wn(t, e), m = u(Math.min(o, e.durationFrames) / d), { notes: _ } = S(p, s, {
				fps: d,
				bpm: f,
				sampleRate: r
			}, u);
			for (let e of _) {
				if (e.startSample < 0 || e.startSample >= m) continue;
				let t = {
					placementId: s.id,
					scoreId: p.id,
					noteId: e.noteId,
					pitch: e.pitch,
					sectionIndex: i,
					startSample: e.startSample
				}, n = Dn(h, g ? dn(h.sample, p, e.noteId) : [void 0], e.velocity, t, r, c);
				for (let e of n) {
					let n = JSON.stringify(e), r = l.get(n);
					r || (r = {
						...e,
						occurrences: []
					}, l.set(n, r)), r.occurrences.push(t);
				}
			}
		}
	}
	return {
		requests: [...l.values()],
		diagnostics: s
	};
}
function kn(e, t = B.workingBytes, { nativeBytes: n = 0, preparedBytes: r = 0 } = {}) {
	let { entryBytes: i, retainedBytes: a } = Je, o = [...new Map(e.map(({ plan: e }) => [e.key, e])).values()].sort((e, t) => t.workingBytes - t.outputBytes - (e.workingBytes - e.outputBytes)), s = [...new Set(e.map(({ raw: e }) => e))].reduce((e, t) => e + t.length * t.numberOfChannels * 4, 0), c = r, l = 0, u = n + s + r;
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
function An() {
	return {
		groups: /* @__PURE__ */ new Map(),
		order: [],
		attemptedOrders: /* @__PURE__ */ new Set()
	};
}
var jn = 256, Mn = 64;
function Nn({ asset: e, zone: t }) {
	if (t) return {
		...t,
		mode: e.sample.mode,
		adsr: {
			...e.sample.adsr,
			...t.adsr
		}
	};
	if (m(e)) throw Error("A Sample Zone is required.");
	return e.sample;
}
var Pn = ({ asset: e, zone: t, pitch: n }) => JSON.stringify([
	e.id,
	t?.id ?? null,
	n
]);
function Fn({ asset: t, zone: n, pitch: r }, i, a, o) {
	return {
		code: i,
		reason: a,
		message: `${`Instrument ${e(t.name)}${n ? `, Zone ${e(n.id)}` : ""}`}, MIDI note ${r}: ${o}`,
		instrumentId: t.id,
		assetId: n?.audioAssetId ?? ("audioAssetId" in t.sample ? t.sample.audioAssetId : void 0),
		zoneId: n?.id
	};
}
function In(e, t) {
	let n = null, r, i, a = new AbortController(), o = new AbortController(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new WeakMap(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p;
	function h(e = !1) {
		o.abort(), o = new AbortController(), x("score"), e && s.clear();
	}
	function g() {
		a.abort(), a = new AbortController(), h(!0), l.clear(), d.clear();
	}
	function _(t, a) {
		let o = !1;
		if (r !== a) {
			if (a?.sourcesReady !== !1) for (let [t, { member: n, key: r }] of u) {
				let i;
				try {
					a && (i = Xt(n.asset, a, n.zone).key);
				} catch {}
				i !== r && (o = !0, e.invalidateSource(r), u.delete(t), f.delete(r));
			}
			r = a;
		}
		return n !== t && (n && g(), i?.dispose(), i = void 0, n = t), o;
	}
	function v(t, n = "score") {
		if (!r) throw new V("source-unavailable", "Sample source snapshot is unavailable.");
		let i = Xt(t.asset, r, t.zone);
		return n !== "export" && e.keepLiveRevision(i.key), u.set(JSON.stringify([t.asset.id, t.zone?.id ?? null]), {
			member: t,
			key: i.key
		}), {
			...i,
			async load(e, t) {
				let n = await i.load(e, t);
				return e.throwIfAborted(), f.set(i.key, n instanceof Blob ? n.size : n.byteLength), n;
			}
		};
	}
	function y() {
		if (!n || n.state !== "running" || n.sampleRate !== 48e3) return;
		let t = n;
		return i ??= Kt({
			decode: (e) => t.decodeAudioData(e),
			scope: e
		}), {
			cache: i,
			allocate: (e, n, r) => t.createBuffer(e, n, r)
		};
	}
	function b(e, t) {
		let n = Pn(e), r = d.get(n);
		if (!r) {
			if (d.size >= Mn) {
				let e = d.keys();
				e.next();
				let t = e.next().value;
				d.get(t)?.controller.abort(), d.delete(t);
			}
			r = {
				member: e,
				interests: /* @__PURE__ */ new Map(),
				controller: new AbortController()
			}, d.set(n, r);
		}
		r.interests.set(JSON.stringify([t.consumer, t.placementId]), t), S();
	}
	function x(e, t, n) {
		for (let [r, i] of d) if (n === void 0 || i.member.asset.id === n) {
			for (let [n, r] of i.interests) r.consumer === e && (t === void 0 || r.placementId === t) && i.interests.delete(n);
			i.interests.size || (d.delete(r), i.controller.abort());
		}
	}
	function S() {
		if (n?.state !== "running" || n.sampleRate !== 48e3 || !d.size) return;
		let e = a.signal;
		p !== e && (p = e, queueMicrotask(async () => {
			try {
				let i = y();
				if (!i) return;
				for (; !e.aborted && n?.state === "running" && d.size;) {
					let [n, a] = d.entries().next().value, { member: o } = a, s = AbortSignal.any([e, a.controller.signal]), c;
					try {
						s.throwIfAborted();
						let e = v(o);
						c = await i.cache.acquire(e, 48e3, s, void 0, void 0, f.get(e.key));
						let t = At(Nn(o), o.zone, c, i.cache, o.pitch);
						if (!t) continue;
						let r = await i.cache.prepareBandlimited(c, t.recipe, t.key, i.allocate, s);
						try {
							s.throwIfAborted(), l.size >= jn && l.delete(l.keys().next().value), l.set(n, {
								plan: t,
								info: c.info
							});
						} finally {
							r.release();
						}
					} catch (e) {
						if (!s.aborted) {
							let n = X(e, o.asset, o.zone, o.pitch, r?.assets);
							for (let e of a.interests.values()) t(n, e, o.pitch);
						}
					} finally {
						c?.release(), d.get(n) === a && d.delete(n);
					}
				}
			} finally {
				p === e && (p = void 0);
			}
		}));
	}
	function C(e, t, r, o, u) {
		let d = [], f = !1, p = !1;
		for (let h of t) {
			let t = {
				asset: e,
				zone: h,
				pitch: r
			}, g = m(e) ? void 0 : e.sample, _ = h ?? g;
			if (!_) {
				p = !0;
				continue;
			}
			let v = Xe(_, r) !== void 0;
			if (h?.loop || !v || n && n.sampleRate !== 48e3) {
				p = !0, h?.loop ? u(Fn(t, "sample-interpolation-loop", "loop", "Interpolation requires a non-looping Sample.")) : u(v ? Fn(t, "sample-interpolation-prepare-failed", "sample-rate", "Interpolation requires 48000 Hz audio.") : Fn(t, "sample-interpolation-range", "pitch-range", "Pitch is outside the supported ±1200 cents."));
				continue;
			}
			let y = Pn(t), x = s.get(y) ?? l.get(y), S = i, C = n?.state === "running" && x && S?.tryAcquireBandlimited(x.plan, x.info);
			if (!x || !C || !S) {
				f = !0, b(t, o), u(Fn(t, "sample-interpolation-preparing", "variant", "Preparing Sample interpolation. This note was skipped."));
				continue;
			}
			let w = {
				buffer: C.buffer,
				info: C.info,
				retain() {
					let e = S.tryAcquireBandlimited(x.plan, x.info);
					if (!e || e.buffer !== C.buffer) throw e?.release(), new V("sample-interpolation-prepare-failed", "Prepared Sample interpolation is no longer available.");
					return e;
				},
				release() {}
			};
			c.set(w, a.signal), C.release();
			let T = Nn(t);
			d.push({
				prepared: {
					settings: T,
					buffer: w.buffer,
					info: w.info,
					bandlimited: x.plan
				},
				lease: w,
				zoneId: h?.id,
				settings: e.sample
			});
		}
		return p ? { state: "blocked" } : f ? { state: "pending" } : {
			state: "ready",
			members: d
		};
	}
	function w(e) {
		return e.every((e) => {
			let t = s.get(JSON.stringify([
				e.instrumentId,
				e.zoneId ?? null,
				e.pitch
			])), n = t && i?.tryAcquireBandlimited(t.plan, t.info);
			return n?.release(), n !== void 0;
		});
	}
	function T(e) {
		let t = /* @__PURE__ */ new Map(), n = () => {
			for (let e of t.values()) e.release();
		};
		for (let r of e) {
			let e = s.get(JSON.stringify([
				r.instrumentId,
				r.zoneId ?? null,
				r.pitch
			]));
			if (e && t.has(e.plan.key)) continue;
			let a = e && i?.tryAcquireBandlimited(e.plan, e.info);
			if (!e || !a) {
				n();
				return;
			}
			t.set(e.plan.key, a);
		}
		return n;
	}
	async function E(t, n, i, a, c, l = An(), u = "score") {
		let d = y();
		if (!d) return {
			ok: !1,
			diagnostic: {
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Sample interpolation requires a running 48000 Hz audio output."
			}
		};
		let p = AbortSignal.any([o.signal, i]), h = [], g = /* @__PURE__ */ new Set(), _ = 0, b = /* @__PURE__ */ new Map(), x, S, C = 0, w = !1, T = /* @__PURE__ */ new Map();
		function E(e) {
			return u === "export" && x ? {
				...e,
				instrumentId: x.asset.id,
				zoneId: x.zone?.id,
				attack: x.request.occurrences[0]
			} : e;
		}
		function D() {
			if (!C || S === void 0) return !1;
			let e = [...T.keys()], t = new Map(e.map((e, t) => [e, t])), n = (e) => JSON.stringify(e.map((e) => t.get(e)));
			l.attemptedOrders.add(n(l.order.length ? l.order : e));
			function r(t) {
				let n = (e) => t.get(e) ?? (e === S ? Infinity : -Infinity);
				return [...e].sort((e, t) => {
					let r = n(e), i = n(t);
					return r === i ? 0 : i - r;
				});
			}
			let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
			for (let [e, t] of l.groups) {
				i.set(e, t.slack);
				let n = [...t.bindings.values()].every(({ plan: e, info: t }) => {
					let n = d.cache.tryAcquireBandlimited(e, t);
					return n?.release(), !!n;
				});
				a.set(e, n ? 0 : t.slack);
			}
			let o = [
				r(a),
				r(i),
				[S, ...e.filter((e) => e !== S)]
			].find((e) => !l.attemptedOrders.has(n(e)));
			return o ? (l.order = o, !0) : !1;
		}
		function O(e, t) {
			h.push(t), g.add(e.key), _ += e.outputBytes;
		}
		function k(e) {
			let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set();
			for (let { plan: r, info: i } of e.bindings.values()) {
				if (g.has(r.key) || n.has(r.key)) continue;
				let e = d.cache.tryAcquireBandlimited(r, i);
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
			for (let e of t) {
				p.throwIfAborted();
				let t = n(e.instrumentId), r = e.zoneId && t && m(t) ? t.sample.zones.find((t) => t.id === e.zoneId) : void 0;
				if (!t || e.zoneId !== void 0 && !r) throw Error("Instrument changed during preparation.");
				x = {
					asset: t,
					zone: r,
					pitch: e.pitch,
					request: e
				};
				let i = v(x, u), a = T.get(i.key);
				a ? a.members.push(x) : T.set(i.key, {
					source: i,
					members: [x]
				});
			}
			let r = t.length, i = l.order.length ? l.order : [...T.keys()];
			for (let t of i) {
				let { source: n, members: i } = T.get(t);
				S = t, C = _, r -= i.length;
				let o = l.groups.get(t);
				if (o && k(o)) {
					a(g.size, g.size + r);
					continue;
				}
				p.throwIfAborted(), x = i[0];
				let s = await d.cache.acquire(n, 48e3, p, c.relieve, () => c.nativeBytes() + _, f.get(n.key));
				try {
					let n = [], o = [], u = h.length, f = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Set();
					for (let e of i) {
						x = e;
						let t = At(Nn(e), e.zone, s, d.cache, e.pitch);
						if (!t) throw Error("Pitch changed during preparation.");
						let r = {
							plan: t,
							info: s.info
						};
						if (f.set(Pn(e), r), b.set(Pn(e), r), g.has(t.key) || m.has(t.key)) continue;
						m.add(t.key), o.push({
							plan: t,
							raw: s.buffer
						});
						let i = d.cache.tryAcquireBandlimited(t, s.info);
						i ? O(t, i) : n.push({
							plan: t,
							raw: s.buffer
						});
					}
					let v = kn(o, e.workingBytes);
					l.groups.set(t, {
						bindings: f,
						slack: Math.max(s.info.workingBytes, v.peakBytes) - v.outputBytes
					});
					let y = c.nativeBytes(), S = kn(n, e.workingBytes, {
						nativeBytes: y,
						preparedBytes: _
					});
					if (!S.ok && _ > C) {
						let t = kn(o, e.workingBytes, {
							nativeBytes: y,
							preparedBytes: C
						});
						if (t.ok) {
							for (let e of h.splice(u)) e.release();
							for (let { plan: e } of o) g.delete(e.key);
							_ = C, S = t;
						}
					}
					if (!S.ok) return S.outputBytes <= Je.retainedBytes && S.maximumEntry <= Je.entryBytes && D() ? {
						ok: !1,
						reorder: !0,
						diagnostic: S.diagnostic
					} : {
						ok: !1,
						diagnostic: E(S.diagnostic)
					};
					let w = g.size + S.plans.length + r;
					a(g.size, w);
					for (let e of S.plans) {
						let t;
						for (;;) try {
							t = await d.cache.prepareBandlimited(s, e.recipe, e.key, d.allocate, p);
							break;
						} catch (e) {
							if (!(e instanceof V) || !e.transient || !c.relieve()) throw e;
						}
						O(e, t), p.throwIfAborted(), a(g.size, w);
					}
				} finally {
					s.release();
				}
			}
			return p.throwIfAborted(), s = b, w = !0, {
				ok: !0,
				release() {
					for (let e of h.splice(0)) e.release();
				},
				readSample(e) {
					let t = b.get(Pn(e)), n = t && d.cache.tryAcquireBandlimited(t.plan, t.info);
					if (!(!t || !n)) try {
						return {
							settings: Nn(e),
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
			let t = X(e, x?.asset, x?.zone, x?.pitch, r?.assets);
			return {
				ok: !1,
				...!p.aborted && t.code === "sample-interpolation-budget" && !t.transient && D() && { reorder: !0 },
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
		isCurrentLease: (e) => c.get(e) === a.signal,
		dispose() {
			g(), i?.dispose(), u.clear(), f.clear(), n = null, r = void 0;
		}
	};
}
//#endregion
//#region src/music/samplePlaybackAssets.ts
var Ln = (e, t) => JSON.stringify([
	e.sample.mode,
	e.sample.adsr,
	t
]);
function Rn(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new WeakMap();
	function o(e) {
		let t = a.get(e);
		return t || (t = { bytes: e.length * e.numberOfChannels * Float32Array.BYTES_PER_ELEMENT }, a.set(e, t)), t;
	}
	let s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d, f, p = 0, h, g = (e, t) => JSON.stringify([e, t]), _ = /* @__PURE__ */ new Map(), v = [], y = null, b;
	function x(e, t) {
		n.delete(e), t.controller.abort(), t.lease?.release();
	}
	function S() {
		for (let [e, t] of n) x(e, t);
		for (let [e, t] of r) w(e, t);
		s.clear(), c.clear(), l.clear(), u.clear(), d = void 0, f = void 0, _.clear(), v = [], b?.dispose(), b = void 0, y = null;
	}
	function C(a, o, s) {
		y !== s && (S(), y = s), h = o;
		let d = /* @__PURE__ */ new Map();
		_.clear(), v = a.filter(i);
		let f = new Map(v.map((e) => [e.id, e]));
		for (let [e, t] of r) {
			let n = f.get(t.instrumentId), r = n && m(n) ? n.sample.zones.find((e) => e.id === t.zone.id) : void 0, i = n && r ? Zt(n, r, o) : void 0;
			(!n || !m(n) || !r || t.key !== (i?.source?.key ?? i?.issue?.message) || t.settings !== Ln(n, r)) && (u.delete(e), c.delete(e), l.delete(e), w(e, t));
		}
		if (o) {
			for (let e of v) if (!m(e)) try {
				d.set(e.id, {
					instrument: e,
					source: Xt(e, o)
				});
			} catch (t) {
				_.set(e.id, {
					code: t instanceof V ? t.code : "source-unavailable",
					message: t instanceof Error ? t.message : "Sample source unavailable."
				});
			}
		}
		for (let [e, t] of n) d.get(e)?.source.key !== t.key && x(e, t);
		if (s?.state === "running") {
			b ??= Kt({
				decode: (e) => s.decodeAudioData(e),
				scope: t
			});
			for (let [t, { instrument: r, source: i }] of d) {
				if (n.has(t)) continue;
				let a = {
					key: i.key,
					controller: new AbortController()
				};
				n.set(t, a), b.acquire(i, s.sampleRate, a.controller.signal).then((r) => {
					if (n.get(t) !== a) {
						r.release();
						return;
					}
					a.lease = r, e();
				}, (i) => {
					n.get(t) === a && (a.issue = {
						code: i instanceof V ? i.code : "decode-failed",
						message: `Instrument "${r.name}": ${i instanceof Error ? i.message : "Sample could not be decoded."}`
					}, e());
				});
			}
		}
	}
	function w(e, t) {
		r.delete(e), t.controller.abort(), t.lease?.release(), f === t && (f = void 0);
	}
	function T(e) {
		let t = /* @__PURE__ */ new Map();
		for (let [n, i] of r) {
			if (!i.lease) continue;
			let r = i.lease.buffer, a = t.get(r) ?? {
				entries: [],
				lastUsed: 0,
				protected: !1
			};
			a.entries.push([n, i]), a.lastUsed = Math.max(a.lastUsed, i.lastUsed), a.protected ||= i.pins > 0 || s.has(n) || c.has(n) || i.instrumentId === e, t.set(r, a);
		}
		let n;
		for (let e of t.values()) !e.protected && (!n || e.lastUsed < n.lastUsed) && (n = e);
		if (!n) return !1;
		for (let e of n.entries) w(...e);
		return !0;
	}
	function E() {
		c.size && [...c].every((e) => {
			let t = r.get(e);
			return t?.lease || t?.issue;
		}) && c.clear();
	}
	function D(n, i, a, u = !1) {
		let d = y, m = h, g = b;
		if (d?.state !== "running" || !m || !g) return;
		let _ = r.get(a);
		if (_) {
			if (_.issue?.code !== "decode-budget" || !u) return;
			w(a, _);
		}
		let { source: v, issue: x } = Zt(n, i, m), S = new AbortController(), C = {
			key: v?.key ?? x.message,
			controller: S,
			instrumentId: n.id,
			zone: i,
			settings: Ln(n, i),
			pins: 0,
			lastUsed: ++p,
			issue: x
		};
		if (r.set(a, C), !v) return;
		let D = () => s.has(a) || c.has(a) ? T() : l.has(a) && T(n.id);
		g.acquire(v, d.sampleRate, S.signal, D).then(async (e) => {
			if (r.get(a) !== C) {
				e.release();
				return;
			}
			let s = t && o(e.buffer), c = await Ot(n, i, e, g, S.signal, (e, t, n) => d.createBuffer(e, t, n), D);
			if (r.get(a) !== C) {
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
		}).catch((e) => {
			if (r.get(a) !== C) return;
			let t = e instanceof Error ? e.message : "Sample Zone could not be decoded.";
			C.issue = {
				code: e instanceof V ? e.code : "decode-failed",
				message: t.startsWith("Instrument ") ? t : `${Et(n, i)}: ${t}`
			};
		}).finally(() => {
			r.get(a) === C && (l.delete(a), f === C && (f = void 0), E(), A(), e());
		});
	}
	function O(e, t) {
		let n = s;
		s = new Set(Array.from(e, ([e, t]) => Array.from(t, (t) => g(e.id, t.id))).flat());
		for (let [t, i] of e) for (let e of i) {
			let i = g(t.id, e.id);
			D(t, e, i, !n.has(i));
			let a = r.get(i);
			a && !n.has(i) && (a.lastUsed = ++p);
		}
		d = t, A();
	}
	function k() {
		return [...s].some((e) => {
			let t = r.get(e);
			return t && !t.issue && !t.lease;
		});
	}
	function A() {
		if (!(f || c.size || l.size || !d || y?.state !== "running" || !h || k())) for (let [e, t] of d) for (let n of t) {
			let t = g(e.id, n.id);
			if (u.has(t) || (u.add(t), s.has(t) || r.has(t))) continue;
			D(e, n, t);
			let i = r.get(t);
			if (i && !i.issue) {
				f = i;
				return;
			}
		}
	}
	function j(e, t = !1) {
		if (y?.state !== "running" || !h || !b) return !1;
		t || (c = new Set(e.sample.zones.map((t) => g(e.id, t.id))));
		for (let n of e.sample.zones) {
			let i = g(e.id, n.id);
			D(e, n, i, !0);
			let a = r.get(i);
			t && a && !a.lease && !a.issue && l.add(i);
		}
		return E(), !0;
	}
	return {
		sync: C,
		relievePressure: T,
		retainedRequiredBytes() {
			let e = /* @__PURE__ */ new Set();
			for (let t of n.values()) t.lease && e.add(o(t.lease.buffer));
			for (let t of s) {
				let n = r.get(t);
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
				let n = r.get(t);
				n?.instrumentId === e && (l.delete(t), !n.lease && !s.has(t) && !c.has(t) && !u.has(t) && w(t, n));
			}
			A();
		},
		zone(e, t, n = !0) {
			let i = r.get(g(e, t));
			return n && i?.lease && (i.lastUsed = ++p), i;
		},
		get: (e) => n.get(e)?.lease,
		issue: (e) => _.get(e) ?? n.get(e)?.issue,
		retrySingle(e) {
			let t = n.get(e);
			t?.issue && x(e, t);
		},
		hasReady(e) {
			return !!(n.get(e)?.lease || [...r.values()].some((t) => t.instrumentId === e && t.lease));
		},
		key: (e) => n.get(e)?.key,
		isPending(e) {
			let t = (e) => !e.issue && !e.lease, r = n.get(e);
			return !!(r && t(r));
		},
		hasPendingNeededZones: k,
		readDurationFailure(e, t) {
			if (m(e)) {
				for (let n of e.sample.zones) {
					let i = r.get(g(e.id, n.id));
					if (i?.issue?.code === "duration-limit" && Zt(e, n, t).source?.key === i.key) return { zoneId: n.id };
				}
				return;
			}
			let i = n.get(e.id);
			if (i?.issue?.code === "duration-limit") try {
				if (Xt(e, t).key === i.key) return { zoneId: void 0 };
			} catch {}
		},
		readStates: () => v.flatMap((e) => {
			if (m(e)) return e.sample.zones.map((t) => {
				let n = r.get(g(e.id, t.id)), i = n?.issue;
				return {
					instrumentId: e.id,
					assetId: t.audioAssetId,
					zoneId: t.id,
					phase: i ? "error" : n?.lease ? "ready" : n ? "decoding" : "idle",
					...i && { error: i }
				};
			});
			let t = n.get(e.id), i = _.get(e.id) ?? t?.issue;
			return {
				instrumentId: e.id,
				assetId: e.sample.audioAssetId,
				phase: i ? "error" : t?.lease ? "ready" : t ? "decoding" : "idle",
				...i && { error: i }
			};
		}),
		readReasons: () => {
			let e = Object.create(null);
			for (let [t, r] of n) e[t] = r.issue?.message ?? (r.lease ? null : "Sample audio is still decoding.");
			for (let [t, n] of _) e[t] = n.message;
			for (let t of r.values()) {
				let { instrumentId: n } = t;
				t.lease ? e[n] = null : n in e || (e[n] = t.issue?.message ?? "Sample Zone audio is still decoding.");
			}
			return e;
		},
		reason: (e) => _.get(e)?.message ?? n.get(e)?.issue?.message ?? (n.get(e)?.lease ? void 0 : "Sample playback is not available yet.")
	};
}
//#endregion
//#region src/music/instrumentAutomationControls.ts
var zn = {
	names: [],
	varying: [],
	nonlinear: [],
	conditional: []
}, Bn = /* @__PURE__ */ new WeakMap(), Vn = /* @__PURE__ */ new WeakMap(), Hn = (e) => [...new Set(e.flat())];
function Un(e) {
	let t = Bn.get(e);
	if (t) return t;
	let n;
	switch (e.kind) {
		case "number":
		case "note":
		case "vel": return zn;
		case "param":
			n = {
				...zn,
				names: [e.name],
				varying: [e.name]
			};
			break;
		case "midiToHz": {
			let t = Un(e.input);
			n = {
				...t,
				nonlinear: t.varying
			};
			break;
		}
		case "compare":
		case "select": {
			let t = Hn((e.kind === "compare" ? [e.left, e.right] : [
				e.condition,
				e.whenTrue,
				e.whenFalse
			]).map((e) => Un(e).names));
			n = {
				...zn,
				names: t,
				conditional: t
			};
			break;
		}
		default: {
			let t = Un(e.left), r = Un(e.right), i = Hn([t.names, r.names]), a = Hn([t.varying, r.varying]);
			n = {
				names: i,
				varying: a,
				nonlinear: e.kind === "mul" && t.varying.length && r.varying.length || e.kind === "div" && r.varying.length ? a : Hn([t.nonlinear, r.nonlinear]),
				conditional: Hn([t.conditional, r.conditional])
			};
		}
	}
	return Bn.set(e, n), n;
}
function Wn(e) {
	return Un(e).names;
}
function Gn(e) {
	let t = Vn.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
	function o(e, t) {
		let { names: o, nonlinear: s, conditional: c } = Un(e);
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
		let o = ne(e) ? "Raw patches cannot read declared parameters." : r.get(t) ?? (i.has(t) ? "Parameters used in select() or a comparison cannot be keyframed." : a.has(t) ? "An automated control requires a linear expression of its parameters." : n.has(t) ? void 0 : "This parameter does not control the patch.");
		return [t, o ? {
			supported: !1,
			reason: o
		} : { supported: !0 }];
	}));
	return Vn.set(e, c), c;
}
//#endregion
//#region src/music/instrumentAdaptiveRamp.ts
function Kn(e, t) {
	return .8 * (t ? Math.min(1, .002 * Math.max(20, e)) : 2e-4);
}
function qn(e, t) {
	return e >= 0 && e <= t;
}
function Jn(e, t) {
	let n = [0], r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = e[i], s = e[a], c = 1, l = 0;
		for (let n = i + 1; n < a; n++) {
			let r = e[n], u = Yn(o, s, n - i, a - i);
			if (qn(r, t.max) && !qn(u, t.max)) {
				l = n;
				break;
			}
			let d = Math.abs(u - r) / Kn(r, t.frequency);
			d > c && (l = n, c = d);
		}
		l ? r.push([l, a], [i, l]) : n.push(a);
	}
	return n;
}
function Yn(e, t, n, r) {
	if (e === t || n === 0) return e;
	if (n === r) return t;
	let i = n / r;
	return e * (1 - i) + t * i;
}
//#endregion
//#region src/music/instrumentRampCertificate.ts
function Xn(e, t, n) {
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
function Z(e, t, n) {
	let r = 1 - e;
	return 3 * r * r * e * t + 3 * r * e * e * n + e * e * e;
}
function Zn(e, t, n) {
	let r = 1 - e;
	return 3 * (r * r * t + 2 * r * e * (n - t) + e * e * (1 - n));
}
function Qn(e, t, n, r) {
	if (e === 0 || e === 1) return e;
	let i = e + (r ? 1e-14 : -1e-14), a = 0, o = 1;
	for (let e = 0; e < 44; e++) {
		let e = (a + o) * .5;
		Z(e, t, n) < i ? a = e : o = e;
	}
	return r ? o : a;
}
function $n(e, t, n, r) {
	let i = (t - e) / 3, a = Z(e, n, r), o = Z(t, n, r);
	return [
		a,
		a + i * Zn(e, n, r),
		o - i * Zn(t, n, r),
		o
	];
}
function er(e, t, n, r, i, a, o) {
	let c = t.frame - e.frame, l = (n - e.frame) / c, u = (r - e.frame) / c;
	if (u - l < 1e-8) return !1;
	let d = t.value - e.value, f = s(e.easing, l, e.bezier), p = s(e.easing, u, e.bezier), m, h, g;
	if (e.easing === "bezier") {
		let [t, n, r, i] = e.bezier ?? [
			.25,
			.1,
			.25,
			1
		], a = Qn(l, t, r, !1), o = Qn(u, t, r, !0), s = $n(a, o, t, r), c = $n(a, o, n, i), d = (p - f) / (u - l);
		g = Math.max(...c.map((e, t) => Math.abs(e - (f + (s[t] - l) * d)))) + 1e-13 * (1 + Math.abs(d)), m = Math.min(...c), h = Math.max(...c);
	} else {
		let t = Xn(e.easing, l, u);
		if (t === void 0) return !1;
		g = t * (u - l) ** 2 / 8, m = Math.min(f, p) - g, h = Math.max(f, p) + g;
	}
	let _ = e.value + d * m, v = e.value + d * h, y = Math.min(_, v), b = Math.max(_, v), x = (1 + Math.abs(e.value) + Math.abs(t.value)) * 1e-10;
	return y - x >= Math.max(0, i.min ?? -Infinity) && b + x <= Math.min(a, i.max ?? Infinity) && g * Math.abs(d) + x <= Kn(y, o);
}
//#endregion
//#region src/music/instrumentAutomationSchedule.ts
var Q = 4194304, tr = 16384, nr = /* @__PURE__ */ new Map(), rr = /* @__PURE__ */ new Map(), ir = /* @__PURE__ */ new WeakMap(), ar = 0, or = 0, sr = 0;
function cr(e) {
	let t = ir.get(e);
	return t === void 0 && ir.set(e, t = ++sr), t;
}
function lr(e) {
	return e.offsets.byteLength + e.levels.byteLength + (e.outside?.byteLength ?? 0) + 128;
}
function ur(e, t, n, r, i, a) {
	let o = e && nr.get(e);
	if (o) return nr.delete(e), nr.set(e, o), o;
	let s;
	if (a?.()) s = {
		offsets: Uint16Array.of(0, n - t),
		levels: Float64Array.of(r(t), r(n))
	};
	else {
		let e = Float64Array.from({ length: n - t + 1 }, (e, n) => r(t + n)), a = Jn(e, i);
		s = {
			offsets: Uint16Array.from(a),
			levels: Float64Array.from(a, (t) => e[t]),
			...e.some((e) => e < 0 || e > i.max) ? { outside: e } : {}
		};
	}
	if (!e) return s;
	let c = lr(s);
	for (; ar + c > Q && nr.size;) {
		let [e, t] = nr.entries().next().value;
		ar -= lr(t), nr.delete(e);
	}
	return nr.set(e, s), ar += c, s;
}
var dr = 1024, fr = 4096;
function pr(e) {
	return /* @__PURE__ */ Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`);
}
function mr(e, t, n) {
	return n ? Math.min(fr, dr + 256 * Math.max(0, Math.ceil(e / t) - 1)) : dr;
}
function hr(e) {
	return e.easing !== "linear" && e.easing !== "step";
}
function gr(e) {
	return !!(e && Object.values(e).some((e) => e.some((t, n) => n + 1 < e.length && hr(t))));
}
function _r(e, t, n) {
	return !!(e && Object.values(e).some((e) => e.some((r, i) => hr(r) && r.frame < n - 1 && e[i + 1]?.frame > t)));
}
function vr(e, t) {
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
function yr(e, t, n) {
	if (!t) return;
	let r = Gn(e), i = Object.entries(t).filter(([e]) => {
		let t = r[e];
		if (!t) return !1;
		if (t.supported) return !0;
		let i = `Instrument parameter "${e}" cannot be animated. ${t.reason}`;
		if (!n) throw Error(i);
		return n(i), !1;
	});
	return i.length === Object.keys(t).length ? t : i.length ? Object.fromEntries(i) : void 0;
}
function br(e, t, n, r) {
	for (let i of [n.min, n.max]) {
		if (i === void 0 || i <= Math.min(e.value, t.value) || i >= Math.max(e.value, t.value)) continue;
		let n = Math.max(Math.abs(e.value), Math.abs(t.value)), a = (i / n - e.value / n) / (t.value / n - e.value / n), o = e.frame + a * (t.frame - e.frame);
		r(Math.floor(o)), r(Math.ceil(o));
	}
}
function xr(e, t, n, i, a, o, s, c) {
	let l = Wn(e).filter((e) => t[e]);
	if (!l.length) return;
	if (l.some((e) => t[e].some((e, t, n) => hr(e) && e.frame < a - 1 && n[t + 1]?.frame > i))) {
		let r = c.cacheKey === void 0 ? void 0 : `${cr(t)}:${cr(e)}:${c.cacheKey}`;
		if (c.unitScale === void 0 || l.length !== 1) return Sr(l, t, n, i, a, o, s, c, r);
		let u = l[0], d = `${cr(t[u])}:${cr(n.get(u))}:${c.sampleRate}:${c.max}:${c.frequency}:${c.unitScale}:${i}:${a}`, f = rr.get(d);
		if (f) {
			if (f.length > s) throw pr(s);
			return rr.delete(d), rr.set(d, f), f;
		}
		let p = Sr(l, t, n, i, a, o, s, c, r);
		for (; or + p.length > tr && rr.size;) {
			let [e, t] = rr.entries().next().value;
			or -= t.length, rr.delete(e);
		}
		return p.length <= tr && (rr.set(d, p), or += p.length), p;
	}
	let u = /* @__PURE__ */ new Map();
	function d(e, t = "ramp") {
		if (!(e < i || e >= a) && ((t === "set" || !u.has(e)) && u.set(e, t), u.size > s)) throw Error("Instrument automation exceeds the event limit for one voice.");
	}
	d(i, "set"), d(a - 1);
	for (let e of l) {
		let o = t[e];
		for (let t = Math.max(0, r(o, i) - 1); t < o.length; t++) {
			let r = o[t], i = o[t + 1];
			if (r.frame >= a || (d(r.frame), !i)) break;
			r.easing === "step" ? (d(i.frame - 1), d(i.frame, "set")) : br(r, i, n.get(e), d);
		}
	}
	return [...u].sort(([e], [t]) => e - t).map(([e, t]) => ({
		sample: e,
		kind: t,
		level: c.validate(o(e))
	}));
}
function Sr(e, t, n, i, a, o, s, l, u) {
	let d = /* @__PURE__ */ new Map();
	function f(e, t = "ramp") {
		(!d.has(e) || t === "set") && d.set(e, t);
	}
	for (let o of e) {
		let e = t[o], s = Math.max(0, r(e, i) - 1);
		for (let t = s; t < e.length; t++) {
			let r = e[t], i = e[t + 1];
			if (f(r.frame, e[t - 1]?.easing === "step" ? "set" : "ramp"), r.frame >= a || !i) break;
			r.easing === "step" ? f(i.frame - 1) : r.easing === "linear" && br(r, i, n.get(o), f);
		}
	}
	let p = [...d.keys()].sort((e, t) => e - t), m = /* @__PURE__ */ new Map(), h = l.unitScale === void 0 || e.length !== 1 ? void 0 : {
		track: t[e[0]],
		declaration: n.get(e[0]),
		scale: l.unitScale
	}, g = Math.max(1, Math.min(1024, Math.round(l.sampleRate * 512 / 48e3))), _ = 0;
	function v(e, t, n = "ramp") {
		if (!(e < i || e >= a) && ((!m.get(e) || n === "set") && m.set(e, {
			sample: e,
			level: l.validate(t),
			kind: e === i ? "set" : n
		}), m.size > s)) throw pr(s);
	}
	i < p[0] && v(i, o(i)), a - 1 > p[p.length - 1] && v(a - 1, o(a - 1));
	for (let n = 0; n < p.length; n++) {
		let s = p[n], f = p[n + 1];
		if (s >= a) break;
		if (v(s, o(s), d.get(s)), f === void 0 || f <= i) continue;
		let m = Math.max(i, s), y = Math.min(a - 1, f);
		if (d.get(f) === "set") {
			v(m, o(m));
			continue;
		}
		if (!e.some((e) => {
			let n = t[e], i = r(n, s);
			return i > 0 && i < n.length && hr(n[i - 1]);
		})) {
			v(m, o(m)), v(y, o(y));
			continue;
		}
		let b = s + Math.floor((m - s) / g) * g, x = h ? r(h.track, s) : 0;
		for (let e = b; e < f && e <= y; e += g) {
			let t = Math.min(f, e + g);
			if ((_ += t - e + 1) > l.sampleRate * 64) throw Error("Instrument automation exceeds the per-voice sample planning budget.");
			let n;
			if (h && x > 0 && x < h.track.length) {
				let r = h.track[x - 1], i = h.track[x];
				n = ur(`unit:${cr(h.track)}:${cr(h.declaration)}:${l.sampleRate}:${l.max}:${l.frequency}:${e}:${t}`, e, t, (e) => Mt(h.declaration, c(h.track, e)), l, () => er(r, i, e, t, h.declaration, l.max, l.frequency)), n.outside && (n = void 0);
			}
			let { offsets: r, levels: s, outside: d } = n ?? ur(u === void 0 ? void 0 : `${u}:${e}:${t}`, e, t, o, l), p = n ? h.scale : 1;
			if (d) for (let n = Math.max(i, e); n <= Math.min(a - 1, t); n++) l.validate(d[n - e]);
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = Math.max(m - e, n), o = Math.min(y - e, i);
				a > o || (v(e + a, Yn(s[t - 1] * p, s[t] * p, a - n, i - n)), v(e + o, Yn(s[t - 1] * p, s[t] * p, o - n, i - n)));
			}
		}
	}
	return v(i, m.get(i)?.level ?? o(i), "set"), v(a - 1, m.get(a - 1)?.level ?? o(a - 1)), [...m.values()].sort((e, t) => e.sample - t.sample);
}
function Cr(e, t, n, r) {
	return t ? Mt(e, c(t, n)) : r;
}
//#endregion
//#region src/music/voicePlan.ts
var wr = /* @__PURE__ */ new WeakMap();
function Tr(e) {
	let t = wr.get(e);
	if (t !== void 0) return t;
	let n = 0;
	return e.kind === "note" ? n = 1 : e.kind === "vel" ? n = 2 : e.kind === "midiToHz" ? n = Tr(e.input) : e.kind === "select" ? n = Tr(e.condition) | Tr(e.whenTrue) | Tr(e.whenFalse) : "left" in e && (n = Tr(e.left) | Tr(e.right)), wr.set(e, n), n;
}
function Er(e, t, n, r) {
	if (!Number.isFinite(e) || e < t || e > n) throw Error(`Instrument ${r} must be between ${t} and ${n}.`);
	return e;
}
function Dr(e) {
	if (!Number.isSafeInteger(e) || e <= 0 || e > (2 ** 53 - 1) / 60) throw Error("Invalid Instrument sample rate.");
}
function Or(e, t) {
	return ve(e), Dr(t), {
		attackSamples: Math.round(e.attack * t),
		decaySamples: Math.round(e.decay * t),
		sustain: e.sustain,
		releaseSamples: Math.round(e.release * t)
	};
}
function kr(e, t) {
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
function Ar(e, t, n, r) {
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
function jr(e, { note: t, velocity: n, sampleRate: r, parameterValues: i, automation: a }) {
	if (!Number.isInteger(t) || !Number.isInteger(n)) throw Error("Instrument note and velocity must be MIDI integers.");
	Er(t, 0, 127, "note"), Er(n, 0, 127, "velocity"), Dr(r);
	let o = r / 2, s = n / 127, c = new Map(e.params.map((e) => [e.name, Mt(e, i?.[e.name])])), l = new Map(a ? e.params.map((e) => [e.name, e]) : []), u = a && _r(a.tracks, a.start, a.end), d = a ? mr(a.end - a.start, r, !!u) : 0, f = 0;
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
				r = n === void 0 || !a ? t : Cr(l.get(e.name), a.tracks[e.name], n, t);
				break;
			}
			case "midiToHz":
				r = 440 * 2 ** ((p(e.input, n) - 69) / 12);
				break;
			case "compare":
				r = Number(he(e.operator, p(e.left, n), p(e.right, n)));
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
		let m = e.kind === "value" ? e.value : e.scale, h = m.kind === "param" ? 1 : o === "gain" && m.kind === "mul" && (m.left.kind === "param" && m.right.kind === "vel" || m.right.kind === "param" && m.left.kind === "vel") ? s : void 0, g = u ? Tr(m) : 0, _ = u && a ? JSON.stringify([
			r,
			i,
			g & 1 ? t : 0,
			g & 2 ? n : 0,
			Wn(m).filter((e) => !a.tracks[e]).map((e) => c.get(e))
		]) : void 0, v = a && xr(m, a.tracks, l, a.start, a.end, (e) => p(m, e), d - f, {
			sampleRate: r,
			max: i,
			cacheKey: _,
			unitScale: h,
			frequency: o === "filter cutoff",
			validate: (e) => Er(e, 0, i, o)
		});
		return f += v?.length ?? 0, {
			value: v?.[0].level ?? Er(p(m), 0, i, o),
			...e.kind === "envelope" ? { envelope: Or(e.adsr, r) } : {},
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
						frequency: Er(p(i), 0, o, "oscillator frequency")
					};
					let a = Math.min(o, P.portableNyquist), s = Er(p(i.from), 0, a, "pitch sweep frequency"), c = Er(p(i.to), 0, a, "pitch sweep frequency");
					if (i.curve === "exponential" && (s < te || c < te)) throw Error("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.");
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
					q: Er(p(e.q), 0, P.filterQ, "filter Q")
				};
				case "gain": return {
					...e,
					level: m(e.level, P.gain, "gain")
				};
				case "softClip": return {
					...e,
					drive: Er(p(e.drive), 0, P.softClipDrive, "softClip drive")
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
function Mr(e, t, n) {
	let { attackSamples: r, decaySamples: i, sustain: a, releaseSamples: o } = e;
	if (![
		r,
		i,
		o,
		t,
		n,
		n + o
	].every((e) => Number.isSafeInteger(e) && e >= 0) || t >= n) throw Error("Invalid Instrument envelope sample range.");
	Er(a, 0, 1, "sustain");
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
var Nr = /* @__PURE__ */ new WeakMap(), Pr = (e) => 2 ** Math.min(19, Math.ceil(Math.log2(e * 3)));
function Fr(e, t) {
	let n = Nr.get(e);
	n || (n = {}, Nr.set(e, n));
	let r = n[t];
	if (!r) {
		r = e.createBuffer(1, Pr(e.sampleRate), e.sampleRate);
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
function Ir(e, t) {
	let n = Nr.get(e);
	if (!(n?.white && n.pink)) for (let r of t.nodes) r.kind === "noise" && !n?.[r.color] && Fr(e, r.color);
}
function Lr(e, t, n) {
	let r = Fr(e, t), i = e.createBufferSource();
	return i.buffer = r, i.loop = !0, {
		node: i,
		offset: (Math.imul(n, 2654435761) & r.length - 1) / e.sampleRate
	};
}
//#endregion
//#region src/music/orderedAudioMix.ts
function Rr(e, t) {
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
function zr(e) {
	switch (e) {
		case "raw-non-finite": return "Raw processing produced a non-finite sample.";
		case "raw-processor-error": return "Raw audio processor failed.";
		case "soft-clip-non-finite": return "Instrument softClip received a non-finite sample.";
		case "soft-clip-processor-error": return "Instrument softClip audio processor failed.";
	}
}
function Br(e, t) {
	let { identity: n, startSample: r, offSample: i, hardEndSample: a, note: o, velocity: s } = t;
	if (![
		r,
		i,
		a
	].every((e) => Number.isSafeInteger(e) && e >= 0) || r >= i || i > a) throw Error("Invalid Instrument note interval.");
	let c = kr(e, t.sampleRate), l = Ar(r, i, a, c), u = yr(e, t.automationTracks, t.onUnsupportedAutomation), d = jr(e, {
		...t,
		automation: u && {
			tracks: u,
			start: r,
			end: l.endSample
		}
	}), f = e.nodes.some(re) ? ie(e.nodes) : void 0, p = ne(e), m = p ? f.work : null;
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
function Vr(e, t, n, r, i, a) {
	let { plan: o, note: s, velocity: c, startSample: l, offSample: u, endSample: d, boundaryFade: f } = t;
	if (o.sampleRate !== e.sampleRate || n.context !== e) throw Error("Instrument voice context mismatch.");
	let p = (e) => bn(e, o.sampleRate), m = e.createGain();
	m.gain.value = 0;
	let h = [m], g = [], _ = [], v = [], y = [], b = (t.automationSampleOffset ?? 0) - (i?.originSample ?? 0), x = !1, S = d, w = t.releaseFadeSamples !== void 0 && u < d ? u : f ? Math.max(l, d - xe(o.sampleRate)) : d, T = 1, E = i !== void 0 || t.worklets !== void 0, D = E ? Ee(t) : 0;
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
		for (let n of Mr(t.envelope, l, u)) {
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
	function te(e, t) {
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
					let t = Lr(e, n.color, n.seed);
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
						return h.push(t), t.gain.setValueAtTime(1, p(Math.max(l, f - xe(o.sampleRate)))), t.gain.linearRampToValueAtTime(0, p(f)), r.connect(t), t;
					}
					return r;
				}
			}
		}), u = /* @__PURE__ */ new Map();
		for (let [n, a] of o.connections) {
			let s = r[a];
			if (i && o.nodes[a].kind === "mix") {
				let t = u.get(a);
				t || u.set(a, t = Rr(e, s)), s = t.add().node, h.push(s);
			}
			(t?.get(n) ?? r[n]).connect(s);
		}
		(t?.get(o.output) ?? r[o.output]).connect(m), m.connect(n), a !== void 0 && A(a), m.gain.setValueAtTime(1, p(l)), w < d ? (m.gain.setValueAtTime(1, p(w)), m.gain.linearRampToValueAtTime(0, p(d))) : m.gain.setValueAtTime(0, p(d));
		for (let { node: e, offset: t } of g) t === void 0 ? e.start(p(l)) : e.start(p(l), t), _.push(e);
		return ee(d), {
			cut: te,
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
var Hr = (e) => e / 2 ** 32 | 0, Ur = (e) => e >>> 0;
function Wr(e, t, n, r) {
	let i = Hr(n), a = Ur(n);
	e.setUint32(t, r ? a : i, r), e.setUint32(t + 4, r ? i : a, r);
}
//#endregion
//#region node_modules/@noble/hashes/utils.js
function Gr(e) {
	return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
var Kr = (e) => e ? `"${e}" ` : "";
function qr(e, t = "") {
	if (typeof e != "number") throw TypeError(Kr(t) + "expected number, got " + typeof e);
	if (!Number.isSafeInteger(e) || e < 0) throw RangeError(Kr(t) + "expected integer >= 0, got " + e);
	return e;
}
function Jr(e, t, n = "") {
	if (Gr(e) && (t === void 0 || e.length === t)) return e;
	t !== void 0 && qr(t, "length");
	let r = Gr(e), i = t === void 0 ? "" : ` of length ${t}`, a = r ? `length=${e.length}` : `type=${typeof e}`, o = Kr(n) + "expected Uint8Array" + i + ", got " + a;
	throw r ? RangeError(o) : TypeError(o);
}
var Yr = (e, t) => {
	if (typeof e != "object" || !e || Array.isArray(e)) throw TypeError((t === "object" ? "" : `"${t}" `) + "expected object, got type=" + typeof e);
}, Xr = (e, t) => {
	Yr(e, t);
	let n = Object.getPrototypeOf(e);
	if (n !== Object.prototype && n !== null) throw TypeError(`"${t}" expected plain object`);
	if (Object.hasOwn(e, "__proto__")) throw TypeError(`"${t}.__proto__" is not allowed`);
};
function Zr(e, t = !0) {
	if (e.destroyed) throw Error("hash was destroyed");
	if (t && e.finished) throw Error("digest() was already called");
}
function Qr(e, t) {
	Jr(e, void 0, "output");
	let n = t.outputLen;
	if (!(e.length >= n)) throw RangeError("\"output\" expected length >= " + n);
}
function $r(...e) {
	for (let t = 0; t < e.length; t++) e[t].fill(0);
}
function ei(e) {
	return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function ti(e, t) {
	return e << 32 - t | e >>> t;
}
function ni(e, t, n = "opts") {
	return Xr(e, "defaults"), t !== void 0 && Xr(t, n), Object.assign(Object.create(null), e, t);
}
function ri(e, t = {}) {
	if (typeof e != "function") throw TypeError("\"hashCons\" expected function, got type=" + typeof e);
	t = ni({}, t, "info");
	let n = (t, n) => e(n).update(t).digest(), r = e(void 0);
	return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (t) => e(t), Object.assign(n, t), Object.freeze(n);
}
var ii = (e) => ({ oid: Uint8Array.from([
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
function ai(e, t, n) {
	return e & t ^ ~e & n;
}
function oi(e, t, n) {
	return e & t ^ e & n ^ t & n;
}
var si = class {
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
		this.blockLen = e, this.outputLen = t, this.padOffset = n, this.isLE = r, this.buffer = new Uint8Array(e), this.view = ei(this.buffer);
	}
	update(e) {
		Zr(this), Jr(e);
		let { view: t, buffer: n, blockLen: r } = this, i = e.length, a = !1;
		for (let o = 0; o < i;) {
			let s = Math.min(r - this.pos, i - o);
			if (s === r) {
				let t = ei(e);
				for (; r <= i - o; o += r) this.process(t, o);
				a = !0;
				continue;
			}
			n.set(o === 0 && s === i ? e : e.subarray(o, o + s), this.pos), this.pos += s, o += s, this.pos === r && (this.process(t, 0), this.pos = 0, a = !0);
		}
		return this.length += e.length, a && this.roundClean(), this;
	}
	digestInto(e) {
		Zr(this), Qr(e, this), this.finished = !0;
		let { buffer: t, view: n, blockLen: r, isLE: i } = this, { pos: a } = this;
		t[a++] = 128, t.fill(0, a), this.padOffset > r - a && (this.process(n, 0), t.fill(0)), Wr(n, r - 8, this.length * 8, i), this.process(n, 0), this.roundClean();
		let o = e === t ? n : ei(e), s = this.outputLen, c = s / 4, l = this.get();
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
}, ci = /* @__PURE__ */ Uint32Array.from([
	1779033703,
	3144134277,
	1013904242,
	2773480762,
	1359893119,
	2600822924,
	528734635,
	1541459225
]), li = /* @__PURE__ */ Uint32Array.from([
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
]), ui = /* @__PURE__ */ new Uint32Array(64), di = class extends si {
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
		for (let n = 0; n < 16; n++, t += 4) ui[n] = e.getUint32(t, !1);
		for (let e = 16; e < 64; e++) {
			let t = ui[e - 15], n = ui[e - 2], r = ti(t, 7) ^ ti(t, 18) ^ t >>> 3, i = ti(n, 17) ^ ti(n, 19) ^ n >>> 10;
			ui[e] = i + ui[e - 7] + r + ui[e - 16] | 0;
		}
		let { A: n, B: r, C: i, D: a, E: o, F: s, G: c, H: l } = this;
		for (let e = 0; e < 64; e++) {
			let t = ti(o, 6) ^ ti(o, 11) ^ ti(o, 25), u = l + t + ai(o, s, c) + li[e] + ui[e] | 0, d = (ti(n, 2) ^ ti(n, 13) ^ ti(n, 22)) + oi(n, r, i) | 0;
			l = c, c = s, s = o, o = a + u | 0, a = i, i = r, r = n, n = u + d | 0;
		}
		n = n + this.A | 0, r = r + this.B | 0, i = i + this.C | 0, a = a + this.D | 0, o = o + this.E | 0, s = s + this.F | 0, c = c + this.G | 0, l = l + this.H | 0, this.set(n, r, i, a, o, s, c, l);
	}
	roundClean() {
		$r(ui);
	}
	destroy() {
		this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), $r(this.buffer);
	}
}, fi = class extends di {
	constructor() {
		super(32, ci);
	}
}, pi = /* @__PURE__ */ ri(() => new fi(), /* @__PURE__ */ ii(1)), mi = {
	tokens: 12e3,
	nesting: 64,
	tokenLength: 256
}, hi = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:([eE])([+-]?)(\d+))?$/, gi = /^([+-]?)(0[xX][\da-fA-F]+|0[bB][01]+|0[oO][0-7]+)$/, _i = /^([+-]?)0([0-7]+)$/;
function vi(e) {
	let t = _i.exec(e), n = gi.exec(e), r = t ? (t[1] === "-" ? -1 : 1) * Number(`0o${t[2]}`) : n ? (n[1] === "-" ? -1 : 1) * Number(n[2]) : hi.test(e) ? Number(e) : NaN;
	return Number.isFinite(r) ? r === 0 ? 0 : r : void 0;
}
function yi(e, t) {
	if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0 || e > t.length) return !1;
	let n = t.charCodeAt(e - 1), r = t.charCodeAt(e);
	return !(n >= 55296 && n <= 56319 && r >= 56320 && r <= 57343);
}
function bi(e) {
	return !!e && typeof e == "object" && !Array.isArray(e);
}
function xi(e, t) {
	return bi(e) && Object.keys(e).length === 2 && yi(e.start, t) && yi(e.end, t) && e.start < e.end;
}
//#endregion
//#region src/music/patchSourceMap.ts
var Si = {
	frequency: P.portableNyquist,
	seed: 4294967295,
	cutoff: P.portableNyquist,
	q: P.filterQ,
	level: P.gain,
	drive: P.softClipDrive
}, Ci = {
	osc: [["frequency", 1]],
	noise: [["seed", 1]],
	gain: [["level", 0]],
	softClip: [["drive", 0]],
	lp: [["cutoff", 0], ["q", 1]],
	hp: [["cutoff", 0], ["q", 1]],
	bp: [["cutoff", 0], ["q", 1]],
	mix: [],
	raw: []
}, wi = [
	"shared",
	"compound",
	"generated",
	"raw",
	"identifier",
	"parameter",
	"expression",
	"default"
], Ti = [
	"shared",
	"compound",
	"generated",
	"raw"
];
function Ei(e) {
	return !!e && typeof e == "object" && !Array.isArray(e);
}
function Di(e) {
	return wi.includes(e);
}
function Oi(e, t, n) {
	return e.kind === "raw" ? t === "raw" && n !== null : t === "generated" ? e.kind === "gain" ? n === null : e.kind === "mix" && n !== null : n === null ? !1 : t === "compound" ? e.kind === "gain" : t === void 0 || t === "shared";
}
function ki(e, t) {
	return e === "seed" ? fe(t) : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= Si[e];
}
function Ai(e, t) {
	if (e.kind === "noise") return t === "seed" ? e.seed : void 0;
	let n = e.kind === "osc" ? e.frequency : e.kind === "softClip" ? e.drive : e.kind === "gain" ? e.level.kind === "value" ? e.level.value : void 0 : e.kind === "lp" || e.kind === "hp" || e.kind === "bp" ? t === "q" ? e.q : e.cutoff.kind === "value" ? e.cutoff.value : void 0 : void 0;
	return n?.kind === "number" ? n.value : void 0;
}
function ji(e, t, n) {
	let r = () => {
		throw Error("Invalid Instrument patch source map.");
	};
	if (!Array.isArray(e) || e.length !== n.nodes.length) return r();
	let i = [];
	for (let [a, o] of e.entries()) {
		let e = n.nodes[a], s = Ci[e.kind];
		if (!Ei(o) || Object.keys(o).length !== (o.readOnly === void 0 ? 3 : 4) || o.nodeId !== a || o.range !== null && !xi(o.range, t) || !Oi(e, o.readOnly, o.range) || !Ei(o.arguments) || Object.keys(o.arguments).length !== s.length) return r();
		let c = 0;
		for (let [n] of s) {
			let a = o.arguments[n];
			if (!Ei(a)) return r();
			if (Di(a.readOnly)) {
				if (Object.keys(a).length !== 1 || (o.readOnly === void 0 ? Ti.some((e) => e === a.readOnly) || a.readOnly === "default" && n !== "seed" && n !== "q" : a.readOnly !== o.readOnly)) return r();
				continue;
			}
			if (o.readOnly !== void 0 || !xi(o.range, t) || Object.keys(a).length !== 2 || !xi(a.range, t) || a.range.start < Math.max(o.range.start, c) || a.range.end > o.range.end || !ki(n, a.value) || Ai(e, n) !== a.value || vi(t.slice(a.range.start, a.range.end)) !== a.value) return r();
			c = a.range.end, i.push(a.range);
		}
	}
	i.sort((e, t) => e.start - t.start), i.some((e, t) => t > 0 && i[t - 1].end > e.start) && r();
}
//#endregion
//#region src/music/instrumentCompilerProtocol.ts
var Mi = N.bytes + 4096, Ni = N.nodes * 512, Pi = new TextEncoder(), Fi = new TextDecoder("utf-8", { fatal: !0 }), Ii = (e) => typeof e == "number" && Number.isSafeInteger(e) && e >= 0, Li = (e) => typeof e == "string" && e.length > 0 && e.length <= 256, Ri = Ii, zi = Li, Bi = (e) => e.length <= 1048576 && Pi.encode(e).byteLength <= 1048576;
function Vi(e, t) {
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
var Hi = [100, 250];
function Ui(e, t) {
	return e === "worker-timeout" || e === "worker-unavailable" ? Hi[t - 1] : void 0;
}
async function Wi(e) {
	let t = Pi.encode(e), n = globalThis.crypto?.subtle ? new Uint8Array(await crypto.subtle.digest("SHA-256", t)) : pi(t);
	return Array.from(n, (e) => e.toString(16).padStart(2, "0")).join("");
}
function Gi(e, t) {
	return !e || typeof e != "object" || Array.isArray(e) ? !1 : Object.keys(e).length === t.length && t.every((t) => Object.prototype.hasOwnProperty.call(e, t));
}
var Ki = [
	"requestId",
	"projectGeneration",
	"instrumentId",
	"sourceDigest",
	"compilerVersion"
];
function qi(e) {
	if (!Gi(e, Ki) || !Ii(e.requestId) || !Ii(e.projectGeneration) || !Li(e.instrumentId) || typeof e.sourceDigest != "string" || !/^[0-9a-f]{64}$/.test(e.sourceDigest) || e.compilerVersion !== 6) throw Error("Invalid Instrument compiler identity.");
	return e;
}
function Ji(e, t) {
	return Xi(e, t).result;
}
function Yi(e, t, n) {
	return Xi(e, t, n);
}
function Xi(e, t, n) {
	if (!(e instanceof ArrayBuffer) || e.byteLength > Mi + (n === void 0 ? 0 : Ni)) throw Error("Invalid Instrument compiler response size or type.");
	let r = JSON.parse(Fi.decode(e));
	if (!Gi(r, ["identity", "result"]) && (n === void 0 || !Gi(r, [
		"identity",
		"result",
		"sourceMap"
	]))) throw Error("Invalid Instrument compiler response.");
	let i = qi(r.identity);
	if (Ki.some((e) => i[e] !== t[e])) throw Error("Stale Instrument compiler response.");
	let a = r.result;
	if ((Gi(a, ["ok", "ir"]) || Gi(a, [
		"ok",
		"ir",
		"warning"
	])) && a.ok === !0) {
		ye(a.ir);
		let e = {
			ok: !0,
			ir: a.ir,
			..."warning" in a ? { warning: Qi(a.warning, !0) } : {}
		};
		return n === void 0 ? { result: e } : (ji(r.sourceMap, n, a.ir), {
			result: e,
			sourceMap: Zi(i, n, r.sourceMap)
		});
	}
	if (!Gi(a, ["ok", "diagnostic"]) || a.ok !== !1 || "sourceMap" in r) throw Error("Invalid Instrument compiler status.");
	return { result: {
		ok: !1,
		diagnostic: Qi(a.diagnostic, !1)
	} };
}
function Zi(e, t, n) {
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
function Qi(e, t) {
	if (!Gi(e, [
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
	].every((e) => Ii(e) && e >= 1)) throw Error("Invalid Instrument compiler diagnostic.");
	return e;
}
//#endregion
//#region src/music/instrumentParameterValidation.ts
var $i = /* @__PURE__ */ new WeakMap();
function ea(e, t) {
	return Number.isFinite(e) && Number.isFinite(t) ? {
		min: e,
		max: t
	} : void 0;
}
function ta(e, t, n) {
	if (e === ">" || e === ">=") return ta(e === ">" ? "<" : "<=", n, t);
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
function na(e, t) {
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
			let n = na(e.input, t);
			return n ? ea(440 * 2 ** ((n.min - 69) / 12), 440 * 2 ** ((n.max - 69) / 12)) : void 0;
		}
		case "compare": {
			let n = na(e.left, t), r = na(e.right, t);
			return n && r ? ta(e.operator, n, r) : void 0;
		}
		case "select": {
			let n = na(e.condition, t);
			if (n?.min === 0 && n.max === 0) return na(e.whenFalse, t);
			if (n && (n.min > 0 || n.max < 0)) return na(e.whenTrue, t);
			let r = na(e.whenTrue, t), i = na(e.whenFalse, t);
			return n && r && i ? {
				min: Math.min(r.min, i.min),
				max: Math.max(r.max, i.max)
			} : void 0;
		}
		default: {
			let n = na(e.left, t), r = na(e.right, t);
			if (!n || !r) return;
			if (e.kind === "add") return ea(n.min + r.min, n.max + r.max);
			if (e.kind === "sub") return ea(n.min - r.max, n.max - r.min);
			if (e.kind === "div" && r.min <= 0 && r.max >= 0) return;
			let i = e.kind === "mul" ? (e, t) => e * t : (e, t) => e / t, a = [
				i(n.min, r.min),
				i(n.min, r.max),
				i(n.max, r.min),
				i(n.max, r.max)
			];
			return ea(Math.min(...a), Math.max(...a));
		}
	}
}
function ra(e) {
	let t = $i.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let { name: t, min: n, max: i } of e.params) n !== void 0 && i !== void 0 && r.set(t, {
		min: n,
		max: i
	});
	let i = (e, t, r, i = 0) => {
		for (let a of Wn(e)) {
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
				let t = e.curve === "exponential" ? te : 0;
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
			let i = na(n, a), l = `${r} must be between ${s} and ${c}`;
			if (i && (i.max < s || i.min > c)) throw Error(`Instrument parameter "${e}" (${t}) is out of range: ${l} for every note.`);
			(!i || i.min < s || i.max > c) && o.set(r, l);
		}
		return o.size ? `Instrument parameter "${e}" (${t}) may be out of range for some notes. ${[...o.values()].join(". ")}.` : null;
	};
	return $i.set(e, o), o;
}
//#endregion
//#region src/music/instrumentPatchStore.ts
var ia = 2, aa = 64, oa = 120;
function sa(e, t, r, i = oa) {
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = 0, c = 0, l = !1, u = !1, d;
	function f() {
		if (clearTimeout(d), l || u || s >= ia) return;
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
			}), t(), s >= ia) break;
		}
		s < ia && Number.isFinite(n) && (d = setTimeout(f, Math.max(0, n - performance.now())));
	}
	async function p(n, i) {
		let { instrumentId: s } = n.status, u = () => !l && c === i && a.get(s) === n && !n.controller.signal.aborted, d = (e, r, a) => {
			if (!u()) return;
			let o = Ui(e, n.attempts);
			o !== void 0 && (n.changedAt = performance.now() + o);
			let c = n.status.requestedDigest, l = a && a.phase !== "worker" && c ? {
				...a,
				documentGeneration: i,
				instrumentId: s,
				sourceDigest: c
			} : null;
			n.status = {
				...n.status,
				phase: o === void 0 ? "error" : "queued",
				error: {
					code: e,
					message: r
				},
				diagnostic: l
			}, t();
		};
		try {
			if (!Bi(n.source)) {
				d("source-limit", "Instrument source is too large.");
				return;
			}
			let a = await Wi(n.source);
			if (!u()) return;
			n.status = {
				...n.status,
				requestedDigest: a
			};
			let c = `6:${a}`, l = o.get(c);
			if (!l) {
				let t = await e.compile({
					instrumentId: s,
					projectGeneration: i,
					source: n.source,
					signal: n.controller.signal
				});
				if (!u() || n.status.requestedDigest !== a) return;
				if (!t.ok) {
					d(t.diagnostic.code, t.diagnostic.message, t.diagnostic);
					return;
				}
				l = {
					digest: a,
					ir: t.ir,
					parameters: jt(t.ir),
					warning: t.warning
				};
			}
			o.delete(c), o.set(c, l), o.size > aa && o.delete(o.keys().next().value);
			let f = n.pending[n.pending.length - 1]?.patch ?? n.applied;
			if (f?.digest !== l.digest) {
				let e;
				try {
					e = f ? r(s) : null;
				} catch {
					d("instrument-apply-timing", "The Instrument compiled, but its playback boundary could not be scheduled.");
					return;
				}
				e === null ? (n.applied = l, n.pending = []) : n.pending = [...n.pending.filter((t) => t.boundary.sample < e.sample), {
					patch: l,
					boundary: e
				}];
			}
			n.status = {
				...n.status,
				phase: "ready",
				appliedDigest: n.applied?.digest ?? null,
				requestedParameters: l.parameters,
				appliedParameters: n.applied?.parameters ?? null,
				applyAtFrame: n.pending[0]?.boundary.frame ?? null,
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
	function m(r, o, s = !1) {
		if (l) return;
		if (o !== c) {
			for (let e of a.values()) e.controller.abort();
			a.clear(), c = o, e.reset(c);
		}
		let u = new Map(a);
		a.clear();
		let d = r.filter(n), p = u.size !== d.length;
		for (let { id: e, source: t } of d) {
			let n = u.get(e);
			if (n?.source === t) {
				let t = s && n.status.phase === "compiling";
				a.set(e, t ? g(n) : n), t && (p = !0);
				continue;
			}
			p = !0, n?.controller.abort();
			let r = s ? void 0 : n;
			a.set(e, {
				source: t,
				changedAt: performance.now() + (r ? i : 0),
				controller: new AbortController(),
				applied: r?.applied ?? null,
				pending: r?.pending ?? [],
				attempts: 0,
				status: {
					instrumentId: e,
					phase: "queued",
					error: null,
					diagnostic: null,
					appliedDigest: r?.applied?.digest ?? null,
					requestedDigest: null,
					requestedParameters: null,
					appliedParameters: r?.applied?.parameters ?? null,
					applyAtFrame: r?.pending[0]?.boundary.frame ?? null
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
				capabilities: Gn(i.ir),
				validateValue: ra(i.ir)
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
function ca(e, t, n) {
	let r = t * 60 / n;
	return [
		4,
		3,
		2,
		1
	].map((t) => e - Math.round(t * r));
}
function la(e, t, n, r, i) {
	let a = bn(n, e.sampleRate), o = e.createOscillator(), s = e.createGain();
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
function ua(e, t, n, r, i, a) {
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
var da = 8, fa = 5e3, pa = 10, ma = 60;
function ha(e, t, n) {
	if (!t?.tracks || n === void 0) return t?.values;
	let r = n + (t.offsetFrames ?? 0), i = Gn(e), a = { ...t.values };
	for (let [e, n] of Object.entries(t.tracks)) {
		if (!i[e]?.supported) continue;
		let t = c(n, r);
		t !== void 0 && (a[e] = t);
	}
	return a;
}
function ga(e) {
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
		let a = De(i);
		if ((t ? Ee(t) : !r) && a.count > ee.scheduledNodes) return "worklet-reservation-budget";
		if (i.length + r > be.active || Oe(a)) return "voice-budget";
	}
	function s(t, n, i) {
		i === "worklet-reservation-budget" && e.onReservationBudgetExceeded(n.instrumentId, n.clipId), r(t, i);
	}
	function c() {
		let e = 0;
		for (let t of n.values()) for (let n of t.graphs ?? []) e += Ee(n.plan);
		return e;
	}
	function l(t) {
		let r = t + c();
		for (let [t, i] of [...n].reverse()) {
			if (r <= ee.scheduledNodes) break;
			let n = (i.graphs ?? []).reduce((e, t) => e + Ee(t.plan), 0);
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
				if (e.worklet() !== "ready" && n.ir.nodes.some(re)) {
					e.worklet() === "error" && (r(l, "worklet-error"), c = !0);
					continue;
				}
				try {
					let i = t.context.sampleRate;
					Ir(t.context, n.ir);
					let a = Math.round(t.context.currentTime * i) + 256, { oneShotSamples: c } = kr(n.ir, i), d = a + (c ?? i * pa), f = Br(n.ir, {
						identity: {
							occurrence: 0,
							clipId: "",
							scoreId: "",
							noteId: String(l)
						},
						note: u.pitch,
						velocity: u.velocity,
						parameterValues: ha(n.ir, u.automation, u.automationFrame),
						startSample: a,
						offSample: d,
						hardEndSample: d,
						sampleRate: i
					}), p = o(f);
					p ? s(l, u, p) : (u.graphs = [{
						plan: f,
						graph: Vr(t.context, f, t.destination, () => {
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
			deadline: performance.now() + fa,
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
					let s = t && u.sources ? xe(a.sampleRate) : n.releaseSamples ?? xe(a.sampleRate), c = Math.min(n.end, o + s);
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
		return a() >= da ? {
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
			let t = yt(a, s ?? (() => ({
				node: o,
				release() {}
			})));
			for (let o of r) {
				d = o;
				let { prepared: r, lease: s } = o, m = r.settings.mode === "one-shot", g = !m && r.loop ? ma * a.sampleRate : void 0, _ = Math.round(r.settings.adsr.release * a.sampleRate), v = pt(r, l, {
					startSample: 0,
					offSample: g ?? 2 ** 53 - 1,
					pitch: n.pitch,
					velocity: n.velocity
				}, 2 ** 53 - 1), y, b = vt(a, t, r, n.pitch, s.retain(), () => {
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
									h || (h = !0, i.holdLimit(ma));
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
		if (a() + r.length > da) return {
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
				let i = !a && r.loop ? y + ma * d.sampleRate : 2 ** 53 - 1, m = pt(r, v, {
					startSample: y,
					offSample: i,
					pitch: n.pitch,
					velocity: n.velocity
				}, 2 ** 53 - 1), g = _t(d, l?.node ?? h, r.buffer, m.sample, 0, 0, () => {
					f(S, Math.round(d.currentTime * d.sampleRate)), p(_, S, "released"), e.onChanged();
				}), S = {
					plan: m,
					end: m.endSample,
					oneShot: a,
					releaseSamples: o,
					holdLimit: i === 2 ** 53 - 1 ? void 0 : {
						sample: i,
						report() {
							x || (x = !0, s.holdLimit(ma));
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
function _a(e) {
	let t = e.createWaveShaper();
	return t.curve = new Float32Array([-1, 1]), t.oversample = "none", t;
}
//#endregion
//#region src/music/musicStereoMix.ts
function va(e, t, n) {
	let r = t.add(n);
	return e.connect(r.node), () => {
		try {
			e.disconnect(r.node);
		} finally {
			r.dispose();
		}
	};
}
function ya(e, t, n) {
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
function ba(e, t) {
	let n = Rr(e, t), r = /* @__PURE__ */ new Map();
	function i(t) {
		let i = r.get(t.id);
		if (i) return i.update(t), i;
		let a = ya(e, t.gain, t.balance), o = t.order, s = va(a.output, n, o), c = {
			mix: Rr(e, a.input),
			count: 0,
			retained: !1,
			destination: a.input,
			update(e) {
				e.order !== o && (s(), o = e.order, s = va(a.output, n, o)), a.update(e.gain, e.balance);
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
			let n = ya(e, t.gain, t.balance), r = i(t.layer), a = va(n.output, r.mix, t.order), o = !0, s = t;
			r.count++;
			function c() {
				try {
					a();
				} finally {
					r.count--, r.releaseIfUnused();
				}
			}
			return {
				mix: Rr(e, n.input),
				update(e) {
					if (o) {
						if (e.layer.id !== s.layer.id || e.order !== s.order) {
							let t = i(e.layer);
							t.count++, c(), r = t, a = va(n.output, r.mix, e.order);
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
var xa = {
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
function Sa(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + Math.floor((r - n) / 2);
		e[i].startSample < t ? n = i + 1 : r = i;
	}
	return n;
}
function Ca(e, t, n) {
	return n <= t ? 0 : Sa(e, n) - Sa(e, t);
}
function* wa(e, t, n, r, i) {
	let a = -1, o = 0;
	for (let s = Sa(e, t); s < e.length && e[s].startSample < n; s++) {
		let t = e[s];
		if (r && (a !== t.startSample && (a = t.startSample, o = 0), ++o > 40)) {
			i?.(t), s = Sa(e, t.startSample + 1) - 1;
			continue;
		}
		yield t;
	}
}
function Ta(e, t) {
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
	for (let s of wa(e, t.start, n, gr(t.automationTracks), o)) {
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
			}, u = (t.resolveVoice ?? Br)(a, s);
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
var Ea = Object.freeze({
	seconds: 8,
	voices: 512,
	inventory: 8192
});
function Da(e, t, n, r) {
	let i = e.filter((e) => e.endSample + (Ee(e) ? r : 0) > t), a = De(i);
	if (a.count > ee.scheduledNodes || Oe(a) || i.filter((e) => e.identity.origin === "script").length > x.liveVoices) return !1;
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
	for (let [, e] of [...o].sort(([e], [t]) => e - t)) if (c += e.active, l += e.retiring, c > be.active || l > be.retiring) return !1;
	return !0;
}
function Oa(e, t, n, r) {
	let i = {
		ok: !1,
		code: "sample-seek-history-unavailable"
	};
	if (!Number.isSafeInteger(e) || e < 0 || e === 2 ** 53 - 1 || !Number.isSafeInteger(t) || t <= 0 || !Number.isSafeInteger(t * Ea.seconds)) throw RangeError("Invalid Sample seek position or rate.");
	let a = we(t), o = Te(a), s = Math.max(0, e - t * Ea.seconds), c = 0;
	function l(t) {
		let r = n({
			fromSample: t,
			endExclusive: e
		});
		if (r === null) return i;
		let a = [];
		for (let t of r) {
			if (++c > Ea.inventory) return {
				ok: !1,
				code: "sample-seek-history-voices"
			};
			t.startSample >= e || a.push(t);
		}
		try {
			return {
				ok: !0,
				...z(a, 0, e)
			};
		} catch (e) {
			if (e instanceof Ne) return i;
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
		let t = f[e], n = t.endSample + (Ee(t) ? o : 0);
		t.startSample < p && n > p && (p = t.startSample);
	}
	let m = f.filter((e) => e.startSample >= p);
	if (p >= s && m.length <= Ea.voices) {
		let n = Pe(xe(t), a), r = [], o = /* @__PURE__ */ new Map(), s;
		try {
			s = n.schedule(m, e + 1);
		} catch (e) {
			if (e instanceof Ne || e instanceof ke) return i;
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
	return _.ok ? _ !== d && _.attacks.find((t) => t.endSample > e)?.startSample !== g ? i : Da(_.attacks, g, e, o) ? {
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
var ka = 64, Aa = 163840, ja = 256, Ma = "Instrument curve planning Worker is unavailable.";
function Na(e, t, n) {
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
		}), ("voice" in e) && (a += e.voice.plan.automationEvents ?? 0); (a > Aa || h.size > ja) && h.size > 1;) {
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
		r?.terminate(), r = void 0, p.clear(), m.clear(), f.clear(), c = !l, l = !1, n?.(Ma), queueMicrotask(e);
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
				throw Error(Ma);
			}
			let w = m.get(x);
			if (w) {
				w.attack = n.startSample;
				return;
			}
			if (p.size >= ka) return;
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
				if (v(), c) throw Error(Ma);
			}
		},
		dispose() {
			s = !0, b();
		},
		reset: b
	};
}
var Pa = .005, Fa = 5e-4, Ia = .003, La = .012;
function Ra(e, t) {
	return .006 + e * t;
}
function za(e, t, n, r) {
	return {
		size: e,
		pitchDistance: n,
		grains: Math.min(24, Math.ceil((e + .5 / r) * t))
	};
}
function Ba({ size: e, pitchDistance: t, grains: n }, r) {
	let i = Math.round(e * r), a = Math.round(Pa * r), o = Math.round(Fa * r), s = a + 2 * o + Math.ceil((i - 1) * t), c = 2 ** Math.ceil(Math.log2(s + 3)), l = Math.round(La * r), u = Math.round(Ia * r) + l;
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
var Va = {
	nodes: 32,
	connections: 64,
	params: 16,
	stateful: 4,
	depth: 32,
	expressions: 256,
	minSampleRate: 8e3,
	maxSampleRate: 192e3,
	bytes: 65536
}, Ha = (e, t, n, r = !1) => ({
	min: e,
	max: t,
	fallback: n,
	integer: r
}), Ua = Ha(10, 24e3, 1e3), Wa = Ha(.1, 18, Math.SQRT1_2), Ga = Ha(-24, 24, 0), Ka = [
	"size",
	"density",
	"pitch",
	"spread",
	"protect",
	"seed",
	"mix"
], qa = [
	"time",
	"depth",
	"rate",
	"feedback",
	"stereo"
], Ja = {
	input: [],
	mix: [],
	gain: [Ha(0, 16, 1)],
	softClip: [Ha(0, 16, 1)],
	lp: [Ua, Wa],
	hp: [Ua, Wa],
	bp: [Ua, Wa],
	peaking: [
		Ua,
		Wa,
		Ga
	],
	lowShelf: [Ua, Ga],
	highShelf: [Ua, Ga],
	delay: [Ha(.001, 1.5, .18), Ha(0, .9, .35)],
	modDelay: [
		Ha(.001, .05, .012),
		Ha(0, .05, .004),
		Ha(.05, 10, .6),
		Ha(-.9, .9, 0),
		Ha(0, 1, .25)
	],
	tremolo: [Ha(0, 30, 4), Ha(0, 1, .5)],
	bitcrush: [Ha(2, 24, 8, !0), Ha(1, 4096, 1, !0)],
	granular: [
		Ha(.02, .2, .064),
		Ha(5, 120, 62.5),
		Ha(.5, 2, 1),
		Ha(0, 1, 0),
		Ha(0, 1, 1, !0),
		Ha(0, 4294967295, 305419896, !0),
		Ha(0, 1, 1)
	]
};
function $(e) {
	throw Error(e);
}
var Ya = (e) => !!e && typeof e == "object" && !Array.isArray(e), Xa = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function Za(e, t, n = t) {
	(!Ya(e) || Object.keys(e).some((e) => !t.includes(e)) || n.some((t) => !Xa(e, t))) && $("Unexpected or missing Effect fields.");
}
var Qa = (e) => typeof e == "number" && Number.isFinite(e), $a = (e, t) => Qa(e) && Number.isSafeInteger(e) && e >= 0 && e < t;
function eo(e) {
	return typeof e == "string" && Xa(Ja, e);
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
	], ["name", "default"]), (!v(e.name) || !Qa(e.default) || Xa(e, "min") && (!Qa(e.min) || e.min > e.default) || Xa(e, "max") && (!Qa(e.max) || e.max < e.default) || Xa(e, "step") && (!Qa(e.step) || e.step <= 0)) && $("Invalid Effect parameter declaration.");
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
	return (i.min < t.min || i.max > t.max || t.integer && !i.integer) && $(`Effect control must stay within ${t.min}–${t.max}${t.integer ? " (integers)" : ""}.`), i;
	function a(e, t) {
		if (t > Va.depth) throw new ao("depth");
		if (++r.expressions > Va.expressions) throw new ao("count");
		if (Qa(e)) return {
			min: e,
			max: e,
			integer: Number.isInteger(e)
		};
		if (Ya(e) && Xa(e, "param")) {
			Za(e, ["param"]);
			let t = typeof e.param == "string" ? n.get(e.param) : void 0;
			return t || $("Unknown Effect parameter."), io(t);
		}
		Za(e, [
			"operator",
			"left",
			"right"
		]), to(e.operator) || $("Unknown Effect arithmetic operator.");
		let i = a(e.left, t + 1), o = a(e.right, t + 1), s = e.operator;
		s === "div" && o.min <= 0 && o.max >= 0 && $("Effect division can reach zero.");
		let c = [
			no(s, i.min, o.min),
			no(s, i.min, o.max),
			no(s, i.max, o.min),
			no(s, i.max, o.max)
		];
		c.every(Qa) || $("Effect arithmetic must stay finite.");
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
	t >= e && $("modDelay depth must be less than time for the entire declared range.");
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
	]), (e.version !== 3 || !Array.isArray(e.params) || e.params.length > Va.params || !Array.isArray(e.nodes) || !e.nodes.length || e.nodes.length > Va.nodes || !$a(e.output, e.nodes.length)) && $("Invalid Effect IR version, graph bounds or output.");
	let t = /* @__PURE__ */ new Map();
	for (let n of e.params) ro(n), t.has(n.name) && $("Duplicate Effect parameter."), t.set(n.name, n);
	let n = { expressions: 0 }, r = 0, i = 0, a = 0, o = 0, s = [], c = [], l = [], u = [], d = [], f = [], p = [];
	for (let [m, h] of e.nodes.entries()) {
		Za(h, [
			"kind",
			"inputs",
			"controls"
		]), (!eo(h.kind) || !Array.isArray(h.inputs) || !Array.isArray(h.controls)) && $("Invalid Effect node.");
		let { kind: e, inputs: g, controls: _ } = h, v = e === "input" ? 0 : e === "mix" ? 2 : 1, y = e === "mix" ? Va.nodes : v;
		(m === 0 != (e === "input") || g.length < v || g.length > y || !Array.from(g).every((e) => $a(e, m))) && $("Invalid Effect connections or cyclic graph."), r += g.length, r > Va.connections && $("Effect connection limit reached.");
		let b = Ja[e];
		_.length !== b.length && $("Incorrect Effect control count.");
		let x = b.map((e, r) => so(_[r], e, t, n)), S = new Set(g);
		for (let e of g) for (let t of f[e]) S.add(t);
		let C = g.length ? l[g[0]] : 0;
		if (e === "mix" && g.some((e) => l[e] !== C) && $("Effect mix() inputs have different Granular latency. Use the granular mix option or arrange the parts in series."), l.push(C + Number(e === "granular")), fo(e)) {
			++i > Va.stateful && $("Effect stateful part limit reached.");
			let e = p.find((e) => !S.has(e));
			e !== void 0 && $("Effect stateful parts must be in series." + (l[m] > 0 || l[e] > 0 ? " Use the granular mix option to blend with its aligned dry input." : "")), p.push(m);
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
			_[4] !== 0 && _[4] !== 1 && $("Granular protect must be a literal boolean.");
			let [e, t, n] = x, r = Math.max(1 - n.min, n.max - 1), i = za(e.max, t.max, r, Va.minSampleRate);
			u.push(i), T = e.max + Ra(e.max, r) + .032, o += i.grains * 16;
		}
		let E = e === "bitcrush" ? (x[1].max - 1) / Va.minSampleRate : 0;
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
	], n), (e.tailSeconds !== t.tailSeconds || e.delayDecaySeconds !== t.delayDecaySeconds || e.budget.statefulParts !== t.budget.statefulParts || e.budget.delaySeconds !== t.budget.delaySeconds || e.budget.workPerSample !== t.budget.workPerSample) && $("Effect IR budgets do not match the graph.");
	let r = t.budget.modDelaySeconds;
	if (r || Xa(e.budget, "modDelaySeconds")) {
		let t = e.budget.modDelaySeconds;
		(!r || !Array.isArray(t) || t.length !== r.length || Array.from(t).some((e, t) => e !== r[t])) && $("modDelay reservation does not match the graph.");
	}
	let i = t.budget.granular;
	if (!i && !Xa(e.budget, "granular")) return;
	let a = e.budget.granular;
	(!i || !Array.isArray(a) || a.length !== i.length) && $("Invalid granular reservation.");
	for (let [e, t] of a.entries()) {
		Za(t, [
			"size",
			"pitchDistance",
			"grains"
		]);
		let n = i[e];
		(t.size !== n.size || t.pitchDistance !== n.pitchDistance || t.grains !== n.grains) && $("Granular reservation does not match the graph.");
	}
}
function go(e, t = {}, n = !1) {
	let r = Ya(t) ? t : {};
	!n && (!Ya(t) || Object.keys(r).some((t) => !e.some((e) => e.name === t))) && $("Unknown Effect parameter override.");
	let i = /* @__PURE__ */ new Map();
	for (let t of e) {
		let { min: e, max: a, integer: o } = io(t), s = Xa(r, t.name) ? r[t.name] : t.default;
		!Qa(s) || s < e || s > a || o && !Number.isInteger(s) ? (n || $(`Effect parameter "${t.name}" is outside its declared range.`), i.set(t.name, t.default)) : i.set(t.name, s);
	}
	return i;
}
//#endregion
//#region src/music/musicEffectPlan.ts
var _o = Object.freeze({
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
function vo(e, t) {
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
		for (let r of e.budget.granular ?? []) n.grains += r.grains, n.bytes += Ba(r, t).bytes;
		n.work += a;
	}
	return n;
}
function yo(e, t, n) {
	let r = vo(e, t), i = _o[n];
	for (let e of Object.keys(i)) if (r[e] > i[e]) return `Music Effect ${n === "overlap" ? "Apply overlap" : "playback"} budget exceeded for ${e} (${r[e]} / ${i[e]}).`;
}
var bo = /* @__PURE__ */ new WeakMap();
function xo(e) {
	let t = bo.get(e);
	return t === void 0 && (t = JSON.stringify(e, (e, t) => {
		if (!t || typeof t != "object" || Array.isArray(t)) return t;
		let n = t;
		return Object.fromEntries(Object.keys(n).sort().map((e) => [e, n[e]]));
	}), bo.set(e, t)), t;
}
function So(e, t) {
	return e.length === t.length && e.every((e, n) => e.id === t[n].id && e.effectId === t[n].effectId && (e.ir === t[n].ir || xo(e.ir) === xo(t[n].ir)));
}
function Co(t, n) {
	let r = [];
	return {
		layers: (t?.effectLayers ?? []).map(({ name: i, route: a, inserts: o }) => ({
			name: i,
			route: a,
			inserts: o.flatMap((a) => {
				let o = t?.effects?.get(a.effectId), s = o && n(o.id), c = `Music Layer ${e(i)}, Effect ${e(o?.name ?? a.effectId)}`;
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
				return [{
					id: a.id,
					effectId: a.effectId,
					...l,
					bypass: a.bypass === !0,
					values: d
				}];
			})
		})),
		issues: r
	};
}
function wo(e, t) {
	let n, r = 0, i = null, a = /* @__PURE__ */ new Map(), o, s = !1, c = () => {
		o = void 0, t();
	}, l = (e) => !e.candidate && (!e.error || e.retry !== void 0) && e.applied?.source !== e.asset.source;
	function u(e) {
		e.pending?.abort(), e.pending = void 0, e.retry !== void 0 && (clearTimeout(e.retry), e.retry = void 0, e.error = void 0);
	}
	function d() {
		let t = [...a.values()].filter((e) => e.pending).length;
		if (!s) for (let e of a.values()) {
			if (t >= 2) break;
			e.pending || e.retry !== void 0 || !l(e) || (p(e), t++);
		}
		t || e.releaseIdle?.();
	}
	function f(e, t, n) {
		if (!(t.signal.aborted || a.get(e.asset.id) !== e)) {
			if (e.pending = void 0, n.ok) e.candidate = {
				ir: n.ir,
				source: e.asset.source
			};
			else {
				let t = n.diagnostic;
				e.error = t.phase === "worker" ? t.message : `Line ${t.line}, column ${t.column}. ${t.message}`;
				let r = t.phase === "worker" ? Ui(t.code, ++e.failures) : void 0;
				r === void 0 ? t.phase === "worker" && Ui(t.code, 1) !== void 0 && (e.error = `Temporary Effect compiler errors persisted after retries. ${t.message}`) : e.retry = setTimeout(() => {
					a.get(e.asset.id) === e && e.retry !== void 0 && (e.retry = void 0, e.error = void 0, d(), c());
				}, r);
			}
			d(), c();
		}
	}
	function p(t) {
		let n = t.pending = new AbortController(), { id: i, source: a } = t.asset;
		e.compile({
			projectGeneration: r,
			effectId: i,
			source: a,
			signal: n.signal
		}).then((e) => f(t, n, e), () => f(t, n, {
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
	function m(t) {
		let s = JSON.stringify([t.generation, t.id]);
		if (s !== n) {
			for (let e of a.values()) u(e);
			e.reset(++r), e.releaseIdle?.(), a.clear(), n = s;
		}
		i = t;
		let c = t.effects;
		for (let [e, t] of a) c?.has(e) || (u(t), a.delete(e));
		for (let [e, t] of c ?? []) {
			let n = a.get(e);
			if (n?.asset.source === t.source) continue;
			n && u(n);
			let r = {
				asset: t,
				applied: n?.applied,
				failures: 0
			};
			a.set(e, r);
		}
		d(), o = void 0;
	}
	return {
		update: m,
		prepare() {
			return ![...a.values()].some((e) => !e.applied && l(e));
		},
		read() {
			return o ??= Co(i, (e) => {
				let t = a.get(e);
				return t && {
					applied: t.candidate ?? t.applied,
					error: t.error
				};
			});
		},
		markApplied(e) {
			for (let { inserts: t } of e) for (let e of t) {
				let t = a.get(e.effectId);
				!t || t.applied?.ir === e.ir || (t.applied = {
					ir: e.ir,
					source: e.source
				}, o = void 0);
			}
		},
		setPaused(e) {
			if (s !== e) {
				if (s = e, e) for (let e of a.values()) u(e);
				o = void 0, d();
			}
		},
		dispose() {
			for (let e of a.values()) u(e);
			e.dispose(), a.clear(), i = null, o = void 0;
		}
	};
}
2 * Math.PI, 2 * Math.PI;
var To = .012, Eo = .03, Do = "macroflush-effect-v1";
//#endregion
//#region src/music/liveMusicEffects.ts
function Oo(e, t) {
	let n = Math.round(e.frame / e.fps * e.sampleRate) + Math.floor((t - e.sample) * e.speed);
	if (!Number.isSafeInteger(n) || n < 0) throw Error("Music Effect time exceeds the safe sample range.");
	return n;
}
function ko(e, t, n, r, i, a) {
	let o = bn(r, a);
	e.cancelScheduledValues(o), e.setValueAtTime(t, o), i > r ? e.linearRampToValueAtTime(n, bn(i, a)) : e.setValueAtTime(n, o);
}
function Ao(e, t) {
	return Object.keys(e).length === Object.keys(t).length && Object.keys(e).every((n) => e[n] === t[n]);
}
var jo = 256;
function Mo(e, t, n, r, i, a, o, s) {
	let { sampleRate: c } = t, l = (e) => bn(e, c), u = [], d = [], f = /* @__PURE__ */ new Set(), p = [], m = e.input, h = !1, g = -1, _ = (e) => (u.push(e), e), v = _(t.createGain()), y = () => {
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
				u = s(t, Do, {
					numberOfInputs: 1,
					numberOfOutputs: 1,
					outputChannelCount: [2],
					channelCount: 2,
					channelCountMode: "explicit",
					channelInterpretation: "discrete",
					processorOptions: {
						ir: e.ir,
						startFrame: i,
						startSample: Oo(r, i),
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
				let x = e.bypass, S = e.values, C = !1, w = {
					from: Number(x),
					to: Number(x),
					start: i,
					end: i
				};
				function T(e, t) {
					if (e === x) return;
					let { from: n, to: r, start: i, end: a } = w, o = t >= a ? r : t <= i ? n : n + (r - n) * (t - i) / (a - i), s = t + Math.max(1, Math.round(c * To));
					w = {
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
					]]) typeof n.cancelAndHoldAtTime == "function" && i !== a ? (n.cancelAndHoldAtTime(l(t)), n.setValueAtTime(r, l(t)), n.linearRampToValueAtTime(u, l(s))) : ko(n, r, u, t, s, c);
					x = e;
				}
				let E = u, D = (e) => {
					h || C || (C = !0, T(!0, Math.ceil(t.currentTime * c) + jo), v(e, "AudioWorklet processing failed. This insert now passes audio through."));
				};
				E.onprocessorerror = () => D("effect-processor-error"), E.port.onmessage = ({ data: e }) => {
					h || typeof e?.code != "string" || (e.code === "effect-invalid-values" ? v(e.code, "The parameter update was rejected.") : [
						"effect-invalid-output",
						"effect-invalid-options",
						"effect-non-finite"
					].includes(e.code) && D(e.code));
				}, d.push(() => {
					E.onprocessorerror = null, E.port.onmessage = null;
					try {
						E.port.postMessage({ type: "dispose" });
					} finally {
						E.port.close();
					}
				}), b(m, f), b(m, E), f.connect(y), E.connect(g), g.connect(y), m = y, p.push({
					update(e, t) {
						C || (T(e.bypass, t), Ao(S, e.values) || (E.port.postMessage({
							type: "values",
							values: e.values
						}), S = e.values));
					},
					reset(e) {
						C || E.port.postMessage({
							type: "reset",
							at: e.sample,
							startSample: Oo(e, e.sample)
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
		v.gain.value = 0, ko(v.gain, +!a, 1, i, i + a, c), b(m, v), v.connect(e.output);
	} catch (e) {
		throw y(), e;
	}
	let x;
	return {
		layer: n,
		start: i,
		update(e, t) {
			for (let [n, r] of e.inserts.entries()) p[n].update(r, t + jo);
		},
		reset(e) {
			if (!(g === e.sample || i >= e.sample || x !== void 0 && x <= e.sample)) {
				g = e.sample;
				for (let t of p) t.reset(e);
			}
		},
		finish(e, t = 0) {
			if (!(x !== void 0 && x <= e + t)) {
				x = e + t, ko(v.gain, +!!t, 0, e, x, c);
				for (let e of p) e.finish(x);
			}
		},
		dispose: y
	};
}
function No(e) {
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
		let y = yo(u.layers, v, "steady"), b = y && `${y} ${t.size ? "The applied inserts remain active. Value and bypass changes are deferred until the configuration is within budget." : "The inserts pass audio through."}`;
		b !== o && (e.clearIssue?.("steady-budget"), b && e.issue({
			key: "steady-budget",
			code: "effect-budget",
			message: b
		}), o = b);
		let x = _ === "ready" ? u.layers.filter((e) => e.inserts.length) : [];
		_ === "error" && u.layers.some((e) => e.inserts.length) && e.issue({
			key: "worklet-load",
			code: "effect-worklet-unavailable",
			message: "Music Effect AudioWorklets are unavailable. Inserts pass audio through."
		});
		let S = new Map(x.map((e) => [e.route.id, e]));
		for (let [e, n] of t) {
			let t = S.get(e);
			t && (n.owner.update(t.route), !y && So(n.current.layer.inserts, t.inserts) && n.current.update(t, m));
		}
		let C = !y && (x.some((e) => !t.has(e.route.id) || !So(e.inserts, t.get(e.route.id).current.layer.inserts)) || [...t].some(([e, t]) => !S.has(e) && t.remove === void 0));
		if (C || (i = null, s && e.clearIssue?.("overlap-budget"), s = void 0), C && !n && m < p.end) {
			let e = Math.max(p.anchor.sample, m + jo);
			e < p.end ? T(x, e, 0) : h && T(x, h.sample, 0);
		} else if (C && m >= r) {
			if (i ??= u.boundary(), i && i.sample < m + 128 && (i = u.boundary()), i && i.sample <= m + Math.ceil(v * .12) && (i.sample < p.end || i.sample === h?.sample)) {
				let n = Math.max(1, Math.round(v * Eo)), r = yo([...x, ...[...t].flatMap(([e, t]) => {
					let n = S.get(e);
					return n && So(n.inserts, t.current.layer.inserts) ? [] : [t.current.layer];
				})], v, "overlap");
				r ? (s !== r && e.issue({
					key: "overlap-budget",
					code: "effect-budget",
					message: r
				}), s = r) : (s && e.clearIssue?.("overlap-budget"), s = void 0, T(x, i.sample, n)), i = null;
			} else i && i.sample >= p.end && p.wrapFrame === null && (i = null);
		}
		for (let e of t.values()) h ? (e.old?.chain.reset(h), e.current.reset(h)) : p.wrapFrame === null && (e.old?.chain.finish(p.end), e.current.finish(p.end));
		n = !0;
		function w(t, n, r, i, a) {
			return Mo(t, f, n, r, i, a, {
				...e,
				branch: ++c
			}, l);
		}
		function T(e, n, i) {
			let o = h && n >= h.sample ? h : p.anchor;
			for (let r of e) {
				let e = r.route.id, a = t.get(e);
				if (a && So(r.inserts, a.current.layer.inserts)) continue;
				let s = a?.owner ?? g().retainLayer(r.route), c;
				try {
					!a && i && (c = w(s, {
						...r,
						inserts: []
					}, o, m, 0));
					let l = a?.current ?? c, u = w(s, r, o, n, i);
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
			for (let [e, r] of t) if (!S.has(e) && r.remove === void 0) {
				let a = w(r.owner, {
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
var Po = 25, Fo = .4, Io = .08, Lo = .025, Ro = 400, zo = 5, Bo = 5e3, Vo = 1e3, Ho = 128, Uo = [100, 250], Wo = 256, Go = be.active + be.retiring, Ko = 64, qo = /* @__PURE__ */ new Set([
	"click",
	"pointerdown",
	"pointerup",
	"mousedown",
	"touchend",
	"keydown",
	"keyup"
]);
function Jo(e) {
	return e instanceof Event && e.isTrusted && qo.has(e.type) && (typeof navigator > "u" || !navigator.userActivation || navigator.userActivation.isActive);
}
function Yo(t) {
	let n = null, r = null, a = !1, s = null, c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Map(), f, p = null, g = null, v = null, y = null, C = 1, w = "idle", T = "idle", E = null, D = vn, O = null, k = null, A = null, j, M = !1, N = !1, P = 0, te = 0, ae, F, I = 0, L = null, oe = !1, se = /* @__PURE__ */ new Set(), ce = !1, le = -1, ue = 0, de = null, fe = !1, pe = null, me = null, he = !1, R = xa, ge = /* @__PURE__ */ new Set(), _e = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map(), ye = [], Ce = t.effectCompiler && wo(t.effectCompiler, () => queueMicrotask(Z)), ke = Ce && No({
		issue(e) {
			!ve.has(e.key) && ve.size >= Ko && ve.delete(ve.keys().next().value), ve.set(e.key, e);
		},
		clearIssue(e) {
			ve.delete(e);
		},
		applied: Ce.markApplied
	}), je = /* @__PURE__ */ new Map(), Me = null, Ne = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Map(), Fe = /* @__PURE__ */ new Set(), Ie = !1, Le = 0, Re = /* @__PURE__ */ new WeakMap(), ze = Na(() => Z(), t.createPlanningWorker, (e) => {
		Y("instrument-curve-worker", e);
	}), H = St(), Be = fn(), Ve = {}, He = /* @__PURE__ */ new Map(), Ue = /* @__PURE__ */ new Map();
	function We(e, t) {
		let n = e.get(t);
		return n || e.set(t, n = {}), n;
	}
	let Ge, Ke = [], qe = t.editorSampleInterpolation, Je = qe && !t.samplePreparationScope ? Gt() : void 0, Ye = t.samplePreparationScope ?? Je, U = qe && Ye ? In(Ye, (e, { consumer: t, placementId: n }, r) => {
		st(e, t, n, r), J();
	}) : void 0, Xe = (e) => qe?.enabledInstrumentIds.has(e) === !0, Ze = qe?.now ?? (() => performance.now()), Qe = 0, $e = /* @__PURE__ */ new Map(), W, et, tt, nt = !1, G = Rn(() => Z(), Ye), K = sa(t.compiler, (e) => {
		e && p && at(p, e), e && jn(), J(), L?.readinessDeadline != null && queueMicrotask(Z);
	}, wt), it = ga({
		output: () => p && g ? {
			context: p,
			destination: g
		} : null,
		patch: K.getCurrentPatch,
		worklet: () => T,
		timelinePlans: () => z.keys(),
		onReservationBudgetExceeded(e, t) {
			Y("worklet-reservation-budget", `Instrument "${X(e)?.name ?? e}" audition could not fit in the AudioWorklet reservation budget.`, t ? {
				clipId: t,
				occurrence: 0,
				scoreId: "",
				noteId: ""
			} : void 0, 1, e);
		},
		onChanged() {
			he = !0, J();
		}
	});
	function at(e, t) {
		try {
			Ir(e, t);
		} catch {}
	}
	function q() {
		return p ? Math.round(p.currentTime * p.sampleRate) : 0;
	}
	function J() {
		if (M) return;
		ye = [...Ce?.read().issues ?? [], ...ve.values()].slice(-64).map(({ key: e, code: t, message: n, previousActive: i }) => {
			let a = JSON.stringify([e, t]);
			return ye.find((e) => e.key === a && e.message === n && e.previousActive === i) ?? {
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
		let e = q(), t = K.getStatuses(), i = [
			..._e.values(),
			...$e.values(),
			...ye
		], a = n?.id ?? null, o = n?.generation ?? null, s = p?.sampleRate ?? null, c = [], l = 0, u = 0, d = 0;
		for (let t of z.values()) {
			if (t.plan.startSample > e || t.endSample <= e || (t.releaseSample <= e ? u++ : l++, (t.plan.rawWork !== null || (t.plan.worklets?.raw ?? 0) > 0) && d++, t.compositionId !== a || t.documentGeneration !== o)) continue;
			let { revision: n } = t;
			c.some((e) => e.clipId === n.clipId && e.instrumentId === n.instrumentId && e.patchDigest === n.patchDigest) || c.push(n);
		}
		let f = R.instrumentVoiceRevisions, m = f.length === c.length && c.every((e, t) => e.clipId === f[t].clipId && e.instrumentId === f[t].instrumentId && e.patchDigest === f[t].patchDigest), h = G.readReasons(), g = R.sampleReasons ?? {}, _ = Object.keys(h), v = _.length === Object.keys(g).length && _.every((e) => Object.prototype.hasOwnProperty.call(g, e) && h[e] === g[e]), y = G.readStates(), b = R.samplePreparation ?? [], x = y.length === b.length && y.every((e, t) => {
			let n = b[t];
			return e.instrumentId === n.instrumentId && e.assetId === n.assetId && e.zoneId === n.zoneId && e.phase === n.phase && e.error?.code === n.error?.code && e.error?.message === n.error?.message;
		}), S = L !== null || W !== void 0, C = it.getCounts();
		if (!(a === R.compositionId && o === R.documentGeneration && S === R.starting && tt === R.sampleInterpolationProgress && de === R.startCancellation && s === R.sampleRate && w === R.context && T === R.worklet && C.active === R.audition.active && C.pending === R.audition.pending && l === R.voices.active && u === R.voices.retiring && d === R.voices.raw && P === R.voices.skipped && v && x && m && t.length === R.instruments.length && t.every((e, t) => e === R.instruments[t]) && i.length === R.diagnostics.length && i.every((e, t) => e === R.diagnostics[t]))) {
			R = {
				compositionId: a,
				documentGeneration: o,
				starting: S,
				startCancellation: de,
				sampleRate: s,
				context: w,
				worklet: T,
				voices: {
					active: l,
					retiring: u,
					raw: d,
					skipped: P
				},
				instruments: t,
				sampleReasons: v ? R.sampleReasons : h,
				samplePreparation: x ? R.samplePreparation : y,
				instrumentVoiceRevisions: m ? f : c,
				diagnostics: i,
				audition: C,
				...tt && { sampleInterpolationProgress: tt }
			};
			for (let e of ge) try {
				e();
			} catch {}
		}
	}
	function Y(e, t, i, a = 1, o) {
		let s = i?.clipId ?? null, c = i?.noteId || null, l = JSON.stringify([
			e,
			s,
			c,
			o
		]), u = _e.get(l);
		!u && _e.size >= Ko && _e.delete(_e.keys().next().value), _e.set(l, {
			code: e,
			message: t,
			count: (u?.count ?? 0) + a,
			lastFrame: r?.frame ?? null,
			instrumentId: o ?? n?.placements.find((e) => e.clip.id === s)?.clip.instrumentId ?? null,
			placementId: s,
			noteId: c
		});
	}
	function st(e, t, n, i) {
		let a = JSON.stringify([
			Qe,
			t,
			e.code,
			e.reason,
			e.instrumentId,
			e.assetId,
			e.zoneId,
			e.attack?.placementId ?? n,
			e.attack?.pitch ?? i
		]), o = $e.get(a);
		!o && $e.size >= Ko && $e.delete($e.keys().next().value), $e.set(a, {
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
	function ct(e, t, n, r, i) {
		return U.resolve(e, t, n, {
			consumer: r,
			placementId: i
		}, (e) => st(e, r, i, n));
	}
	function lt(t, n, r, i, a) {
		let o = m(t) ? t.sample.zones : [], s = o.length > 0 && (n < Math.min(...o.map((e) => e.noteLow)) || n > Math.max(...o.map((e) => e.noteHigh)));
		st({
			code: s ? "sample-interpolation-range" : "sample-zone-unassigned",
			reason: s ? "key-range" : "zone-unassigned",
			instrumentId: t.id,
			message: `Instrument ${e(t.name)}: no Sample Zone covers MIDI note ${n} at velocity ${r}.`
		}, i, a, n);
	}
	function dt(e, t = !1) {
		let n = z.get(e);
		if (n) {
			z.delete(e), B.delete(e), V.delete(e), A?.cancel(e, t);
			try {
				n.graph.dispose();
			} catch {
				Y("instrument-graph-dispose", "An Instrument voice could not cleanly disconnect.", e.identity);
			} finally {
				ft(n.releaseInput, e.identity);
			}
		}
	}
	function ft(e, t) {
		try {
			e();
		} catch {
			Y("instrument-graph-dispose", "An Instrument mix input could not cleanly disconnect.", t);
		}
	}
	function mt(e, t, n) {
		let r = Math.min(n, e.endSample), i = r <= q();
		if (e.plan.startSample >= r || i) {
			let t = i && e.plan.startSample <= r;
			t && A?.trackWorkletEnd(e.plan, r), dt(e.plan, t);
			return;
		}
		r >= e.endSample || (e.graph.cut(t, r), e.releaseSample = Math.min(e.releaseSample, t), e.endSample = r, A?.trackWorkletEnd(e.plan, r));
	}
	function ht() {
		let e = [...z.keys()].find((e) => e.seekCarry !== void 0 && !B.has(e));
		if (!e || !p) return;
		let t = [...z.values()].filter(({ plan: t }) => t.identity === e.identity && !B.has(t));
		if (B.size + t.length > Go) return;
		let n = Math.ceil(p.currentTime * p.sampleRate) + Ho;
		for (let e of t) {
			if (e.plan.startSample >= n) {
				dt(e.plan);
				continue;
			}
			mt(e, n, n + xe(p.sampleRate)), z.has(e.plan) && (A?.fadeSeekCarry(e.plan, e.endSample), B.add(e.plan));
		}
	}
	function gt() {
		$n();
		let e = q(), t = xe(p?.sampleRate ?? 0);
		te = e;
		let n = 0;
		for (let r of z.values()) mt(r, e, r.plan.startSample <= e && n < be.retiring ? e + t : e), z.has(r.plan) && (r.releaseSample = Math.min(r.releaseSample, e), V.has(r.plan) || (te = Math.max(te, r.endSample)), n++);
		O = null, k = null, A = p ? Pe(t, we(p.sampleRate)) : null;
		for (let e of z.values()) A?.trackWorkletEnd(e.plan, e.endSample);
	}
	function Ct(e, t) {
		return e.frame + (t - e.sample) / e.sampleRate * e.fps * e.speed;
	}
	function wt(e) {
		return !r?.playing || r.speed <= 0 || !O || !n || !p || !n.placements.some((t) => t.clip.instrumentId === e) ? null : Dt(Math.max(O.cursor, k?.cursor ?? 0, q()));
	}
	function Dt(e) {
		if (!O || !n) return null;
		let t = n.fps * 60 / n.bpm, r = O;
		for (let n = 0; n < 3 && r; n++) {
			let i = r.clock.anchor, a = Math.max(e, i.sample), o = Math.ceil((Ct(i, a) + 1e-6) / t) * t, s = wn(i, o / i.fps);
			if (s >= e && s < r.end) return {
				frame: o,
				sample: s
			};
			if (r.wrapFrame === null) return {
				frame: Ct(i, r.end),
				sample: Math.max(e, r.end)
			};
			if (n > 0 && r.end >= e) return {
				frame: r.wrapFrame,
				sample: r.end
			};
			r = Ot({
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
	function Ot(e) {
		if (!n || !r || !e.anchor) return null;
		let t = e.anchor, i = _n(n, t.frame, r.loopRange), a = wn(t, i.endFrame / t.fps);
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
	function kt(e, t = !1) {
		if (e === D) return;
		let n = t ? A?.readWorkletEnds() : void 0;
		if (gt(), D = e, O = Ot(D), O && t) {
			O.recoverSeek = !0;
			for (let [e, t] of n ?? []) z.has(e) || A?.trackWorkletEnd(e, t);
		}
	}
	function At(e, t) {
		let r = n;
		if (!r || e.speed <= 0) return !1;
		let a = e.frame + Lo * e.fps * e.speed;
		return r.placements.some((n) => {
			let { clip: o } = n;
			if (!mn(n, r.durationFrames) || o.outFrame <= e.frame || o.inFrame > a) return !1;
			if (G.hasReady(o.instrumentId)) return !0;
			let s = X(o.instrumentId);
			if (s && i(s) && m(s)) return !0;
			let c = K.getPatch(o.instrumentId, t);
			return !!(c && (T === "ready" || !c.nodes.some(re)));
		});
	}
	function jt(e, t = 0, i = !1) {
		if (!r) return;
		e === "play" ? E = null : e !== "tick" && e !== "dispose" && (E = {
			at: performance.now(),
			reason: e
		});
		let a = p?.state === "running" && (!fe || !Ce || !n?.effectLayers?.length) && (n?.placements.length || Ce && n?.effectLayers?.length || Fe.size) ? p : null, o = a && !t ? Math.max(256, xe(a.sampleRate) + 1) / a.sampleRate : t, s = a && r.playing && (e !== "tick" || !D.anchor) && At(r, q()) ? Lo : 0, c = a && n?.placements.some(({ clip: e }) => gr(e.automation?.tracks)) ? Io : 0, l = Math.max(o, s, c);
		try {
			kt(Cn(D, {
				...r,
				audio: a,
				leadSeconds: l
			}, e), i);
		} catch {
			D = {
				generation: D.generation,
				anchor: null
			}, gt(), Y("invalid-instrument-timing", "Music playback timing is out of range.");
		}
	}
	function Mt() {
		for (let e of se) e();
		se.clear(), le = -1;
	}
	function Nt(e, t) {
		if (!(!p || !g)) try {
			let n = la(p, g, e, t, () => se.delete(n));
			se.add(n);
		} catch {}
	}
	function Pt(e) {
		let t = O?.clock.anchor;
		if (!ce || !n || !O || !t || t.speed !== 1) return;
		let r = 60 / n.bpm;
		le !== O.clock.generation && (le = O.clock.generation, ue = Math.ceil((t.frame / t.fps + Math.max(0, e - t.sample) / t.sampleRate) / r));
		let i = Math.min(O.end, e + Math.ceil(t.sampleRate * .12)), a = t.frame / t.fps + (e + Ho - t.sample) / t.sampleRate;
		ue = Math.max(ue, Math.ceil(a / r));
		for (let n = 0; n < 16; n++) {
			let n = wn(t, ue * r);
			if (n >= i) break;
			n >= e + Ho && Nt(n, ue % 4 == 0), ue++;
		}
	}
	function Ft(e, t = "failed") {
		if ((L || oe || W) && (de = e), W) {
			let e = W;
			W = void 0, e.controller.abort(), e.result?.release(), tt = void 0, t && e.playerVisit?.(t);
		}
		L?.countIn && Mt(), L = null, oe = !1;
	}
	function It(e, t, i = !1, a = !0) {
		if (M) return;
		if (W && (t === "tick" || W.revisit && t === "pause" && e.frame === r?.frame && e.fps === r.fps && e.speed === r.speed && e.loopRange?.startFrame === r.loopRange?.startFrame && e.loopRange?.endFrame === r.loopRange?.endFrame)) {
			Z();
			return;
		}
		if (W && t !== "tick" && (Ft(t), e = {
			...e,
			playing: !1
		}), !e.playing && et && t !== "tick" && (et(), et = void 0), (L || oe) && r && (t === "tick" || t === "seek" && e.frame === r.frame && e.fps === r.fps && e.speed === r.speed && e.loopRange?.startFrame === r.loopRange?.startFrame && e.loopRange?.endFrame === r.loopRange?.endFrame)) return;
		let o = i && t === "seek" && n?.sampleSeekMode === "resume-loop" && !fe && !L && !oe && !!D.anchor && r?.playing && e.playing && r.speed === 1 && e.speed === 1 && e.fps === r.fps && e.loopRange?.startFrame === r.loopRange?.startFrame && e.loopRange?.endFrame === r.loopRange?.endFrame;
		if (t !== "tick" && t !== "play" && (U?.cancelTrialRequests(), Fn()), t === "play" && (de = null), r = e, t !== "tick" && jn(), t !== "tick" && t !== "play" && Mt(), !p && n?.placements.length && e.playing && w === "idle" && (w = "awaiting-activation"), (!e.playing || e.speed <= 0 || t !== "tick" && t !== "wrap" && t !== "play") && K.advance(null), t === "tick" && e.playing && O && q() >= O.end && e.frame >= O.endFrame) jt("bounds");
		else if (t === "play" && oe && D.anchor?.frame === e.frame) oe = !1;
		else if (t === "wrap" && k?.clock.anchor && q() < k.end && e.frame >= k.clock.anchor.frame && e.frame <= Math.floor(Ct(k.clock.anchor, q())) + 1) E = {
			at: performance.now(),
			reason: "wrap"
		}, D = k.clock, O = k, k = null;
		else {
			t !== "tick" && Ft(t);
			let e = D;
			if (jt(t, 0, o), t === "tick" && e === D) return;
		}
		a && Z();
	}
	function Lt() {
		if (p?.state === "closed") {
			$n(), U?.update(null, n?.sampleSources), it.stopAll("unavailable"), p.removeEventListener("statechange", Bt), p.removeEventListener("sinkchange", zt);
			for (let e of z.keys()) dt(e);
			je.clear(), Me = null, Rt(), p = null, H.stopAll("unavailable", !0), G.clear(), T = "idle", I = 0, clearTimeout(F), N = !1;
		}
		if (!(p || M)) try {
			p = t.createContext(), U?.update(p, n?.sampleSources), y = _a(p), t.masterGain && (v = p.createGain(), v.gain.value = C, v.connect(y)), g = v ?? y, y.connect(p.destination), p.addEventListener("statechange", Bt), p.addEventListener("sinkchange", zt), w = p.state === "running" ? "running" : "awaiting-activation";
		} catch {
			w = "unavailable", Y("audio-unavailable", "The audio output could not be opened."), Rt(), p && p.close().catch(() => void 0), p = null, U?.update(null, n?.sampleSources);
		}
	}
	function Rt() {
		v?.disconnect(), y?.disconnect(), v = null, y = null, g = null;
	}
	function zt() {
		W && Ft("output", "retry"), L?.countIn && r && It({
			...r,
			playing: !1
		}, "output"), Mt(), K.advance(null), jt("output"), Z();
	}
	function Bt() {
		if (!p || M) return;
		p.state === "running" ? en() : (H.stopAll("unavailable", !0), p.state === "closed" && G.clear());
		let e = p.state === "running" ? "running" : p.state === "closed" ? "unavailable" : w === "running" ? "suspended" : w;
		if (e !== w && (w = e, Fe.size && en(), e !== "running" && L?.countIn && r && It({
			...r,
			playing: !1
		}, "output"), e !== "running" && Mt(), (e === "suspended" || e === "unavailable") && it.stopAll("unavailable"), K.advance(null), jt("output"), e !== "running")) for (let e of z.keys()) dt(e);
		T === "idle" && Vt(), Z();
	}
	function Vt() {
		if (!p || T !== "idle") return;
		if (!t.loadWorklet) {
			T = "error";
			return;
		}
		let e = p;
		T = "loading", I++;
		let n = () => {
			if (M || p !== e) return;
			let t = Uo[I - 1];
			if (t !== void 0) {
				F = setTimeout(() => {
					M || p !== e || e.state === "closed" || (T = "idle", Vt());
				}, t);
				return;
			}
			T = "error", Y("worklet-unavailable", "Instrument AudioWorklet processing is unavailable."), Z();
		};
		try {
			t.loadWorklet(e).then(() => {
				M || p !== e || (T = "ready", Z());
			}, n);
		} catch {
			n();
		}
	}
	function Ht() {
		if (Lt(), p) {
			let e = p;
			if (a && e.state === "running" && en(), (!N || e.state !== "running") && (N = !0, e.resume().then(() => {
				M || p !== e || (N = !1, Bt());
			}, () => {
				M || p !== e || (N = !1, Z());
			})), Vt(), n) {
				let { placements: t, durationFrames: r } = n, i = new Set(t.filter((e) => mn(e, r)).map(({ clip: e }) => e.instrumentId)), a = q();
				for (let t of i) {
					let n = K.getPatch(t, a);
					n && at(e, n);
					let r = K.getCurrentPatch(t);
					r.state === "ready" && r.ir !== n && at(e, r.ir);
				}
			}
		}
	}
	function Ut(e, t, r = !1, i = !1) {
		if (M || fe || !n || e.speed <= 0) return !1;
		let { placements: a, durationFrames: o } = n, s = a.some((e) => mn(e, o)), c = !!(Ce && n.effectLayers?.length);
		return !(i ? !a.length : !s && !c && !(Fe.size && e.speed === 1)) && (!p && !i && !s && !c && Fe.size && (Ie = !0), clearTimeout(ae), Ht(), p ? (Fe.size && !i && en(), Wt(e, t, r), !0) : (J(), !1));
	}
	function Wt(e, t, n, i) {
		r = {
			...e,
			playing: !1
		}, de = null;
		let o = performance.now(), s = a ? Bo : Ro;
		L = {
			onStart: t,
			readinessDeadline: o + s,
			clockDeadline: o + (a ? s : 0) + Vo,
			countIn: n,
			...i && { bandlimited: i }
		}, i || Z();
	}
	function Kt(e, t) {
		return On({
			composition: e,
			sections: En(e, t),
			speed: t.speed,
			sampleRate: 48e3,
			enabledInstrumentIds: qe.enabledInstrumentIds,
			reportDiagnostic: (e) => st(e, "score")
		});
	}
	function qt(e, t, n, i, a, o) {
		r = {
			...e,
			playing: !1
		}, et?.(), et = void 0, a && (U.cancelTrialRequests(), Fn()), kt({
			generation: D.generation + 1,
			anchor: null
		}), Mt(), de = null, W = {
			controller: new AbortController(),
			startedAt: Ze(),
			onStart: n,
			countIn: i,
			revisit: a,
			playerVisit: o,
			requests: t,
			memo: An(),
			ready: 0,
			total: t.length,
			trying: !1,
			retryAt: 0,
			retryDelay: 250
		}, Z();
	}
	function Jt(t) {
		for (let n of new Set(t.map((e) => e.instrumentId))) {
			let t = X(n);
			st({
				code: "sample-interpolation-prepare-failed",
				reason: "sample-rate",
				instrumentId: n,
				message: `Instrument ${e(t?.name ?? n)} requires 48000 Hz audio for Sample interpolation${p ? ` (received ${p.sampleRate} Hz)` : ""}.`
			}, "score");
		}
	}
	function Yt(e, t) {
		if (!U || !n || M) return "pass-through";
		let { requests: r } = Kt(n, e);
		if (!r.length || p && p.sampleRate !== 48e3) return r.length && Jt(r), et?.(), et = void 0, J(), "pass-through";
		if (p?.state === "running") {
			let e = U.pinScoreVariants(r);
			if (e) return et?.(), et = e, J(), "pass-through";
		}
		return qt(e, r, () => {}, !1, !0, t), "pending";
	}
	function Xt(e, t, r, i = !1, a = !1, o = !1) {
		if (M || fe || !n) return "pass-through";
		if (W || L?.bandlimited) return "pending";
		if (U && qe) {
			o || (de = null);
			let { requests: a } = Kt(n, e);
			if (a.length) return o && U.hasScoreVariants(a) ? "pass-through" : !r && !o ? (st({
				code: "sample-interpolation-prepare-failed",
				reason: "untrusted-gesture",
				message: "Use Play to activate Sample interpolation."
			}, "score"), J(), "blocked") : (o || Ht(), !p || p.sampleRate !== 48e3 || o && p.state !== "running" ? (o && It({
				...e,
				playing: !1
			}, "output"), p && p.sampleRate !== 48e3 ? Jt(a) : st({
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Sample interpolation requires a running 48000 Hz audio output."
			}, "score"), J(), "blocked") : (U?.update(p, n.sampleSources), qt(e, a, t, i, o), "pending"));
			J();
		}
		return !o && r && Ut(e, t, i, a) ? "pending" : "pass-through";
	}
	function Qt() {
		let e = W;
		if (!e || !r || !U) return;
		if (e.playerVisit && p?.sampleRate !== void 0 && p.sampleRate !== 48e3) {
			Jt(e.requests), Ft("output", null);
			let t = e.playerVisit("ready");
			t && It(t, "play", !1, !1);
			return;
		}
		if (p?.state === "running" && e.result) {
			if (W = void 0, tt = void 0, e.playerVisit) {
				let t = e.playerVisit("ready");
				if (!t) {
					e.result.release();
					return;
				}
				et = e.result.release, It(t, "play", !1, !1);
				return;
			}
			et?.(), et = e.result.release, Wt(r, e.onStart, e.countIn, !0);
			return;
		}
		let t = Ze(), n = t - e.startedAt;
		if (n >= 500) {
			let t = n >= 2e3;
			(tt?.ready !== e.ready || tt.total !== e.total || tt.canContinue !== t || tt.waitReason !== e.waitReason) && (tt = {
				ready: e.ready,
				total: e.total,
				canContinue: t,
				...e.waitReason && { waitReason: e.waitReason }
			});
		}
		if (e.trying || e.result || t < e.retryAt) return;
		let a = `${Ye.pressureKey()}:${G.retainedRequiredBytes()}`;
		if (e.waitPressure === a && e.retryProbeAt !== void 0 && t < e.retryProbeAt) return;
		if (p?.state !== "running") {
			if (e.playerVisit && w !== "unavailable") return;
			N || (Ft("output"), st({
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Audio is unavailable. Use Play to retry Sample interpolation."
			}, "score"));
			return;
		}
		e.trying = !0;
		let o = e.controller.signal;
		U.prepareScore(e.requests, (e) => {
			let t = X(e);
			return t && i(t) ? t : void 0;
		}, o, (t, n) => {
			e.ready = t, e.total = n, e.waitReason = void 0;
		}, {
			nativeBytes: G.retainedRequiredBytes,
			relieve: G.relievePressure
		}, e.memo).then((t) => {
			if (W !== e || o.aborted) {
				t.ok && t.release();
				return;
			}
			e.trying = !1, t.ok ? e.result = t : "reorder" in t && t.reorder ? (e.retryAt = 0, e.waitPressure = void 0, e.ready = 0) : "transient" in t.diagnostic && t.diagnostic.transient ? (e.retryAt = Ze() + e.retryDelay, e.retryDelay = Math.min(2e3, 2 * e.retryDelay), e.waitPressure = a, e.retryProbeAt = Ze() + 4e3, e.ready = 0, e.waitReason = "Waiting for other Sample buffers to release memory.") : (st(t.diagnostic, "score"), Ft("bounds"), de = null), Z();
		});
	}
	function $t() {
		if (L?.readinessDeadline == null || !r || !n) return;
		let { frame: e, fps: t, speed: s } = r, c = n, l = L.countIn ? 240 / c.bpm : 0, u = p?.state === "running" ? Cn(D, {
			...r,
			playing: !0,
			audio: p,
			leadSeconds: Math.max(yn("play", !0, !0), At(r, q()) ? Lo : 0) + l
		}, "play") : null, d = u && Ot(u), f = u?.anchor, m = f ? wn(f, e / t + Ro / 1e3 * s) : 0, h = d && d.end < m ? Qn(d) : null;
		if (a && d && f) {
			let e = f.sample + Math.ceil(zo * f.sampleRate);
			Jn([d, d.end < e ? Qn(d) : null], f.sample, e);
		}
		let g = (e, { score: n, clip: r }) => {
			if (!e) return !1;
			let i = e.clock.anchor;
			return b(n, r, {
				fps: t,
				bpm: c.bpm,
				sampleRate: i.sampleRate
			}, i.sample, Math.min(e.end, m), (e) => wn(i, e));
		}, _ = u && (!Ce || !c.effectLayers?.length || Ce.prepare() && T !== "loading" && T !== "idle") && (!a || !G.hasPendingNeededZones()) && !c.placements.some((e) => {
			if (!mn(e, c.durationFrames) || !g(d, e) && !g(h, e)) return !1;
			let t = e.clip.instrumentId, n = X(t);
			if (n && i(n)) return !Xe(t) && G.isPending(t);
			if (o(n)) return !1;
			let r = K.getPatch(t, q());
			return r ? (T === "idle" || T === "loading") && r.nodes.some(re) ? !0 : [d, h].some((t) => t && kn(t, e, t.clock.anchor.sample, m) < m) : K.getCurrentPatch(t).state === "pending";
		});
		if (!(!_ && (p?.state === "running" || N) && performance.now() < L.readinessDeadline)) {
			if (L.countIn) {
				if (!u?.anchor || !d) {
					Ft("audio-clock-stalled");
					return;
				}
				L.clickSamples = ca(u.anchor.sample, u.anchor.sampleRate, c.bpm);
				for (let [e, t] of L.clickSamples.entries()) Nt(t, e === 0);
				L.clockDeadline = performance.now() + l * 1e3 + Vo;
			}
			L.readinessDeadline = null, a && !L.countIn && (L.clockDeadline = performance.now() + Vo), r = {
				...r,
				playing: !0
			}, u && (_ || L.countIn) ? kt(u) : jt("play");
		}
	}
	function X(e) {
		return n?.availableInstruments?.get(e) ?? n?.instruments.find((t) => t.id === e);
	}
	function en(e = !1) {
		if (!n) return;
		U?.update(p, n.sampleSources), U?.warm(), he = !1;
		let { placements: t, durationFrames: r, generation: a, selectedInstrumentIds: o } = n, s = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = e.clip.instrumentId, n = X(t);
			n && !Xe(t) && (i(n) || mn(e, r)) && s.set(t, n);
		}
		let l = it.getInstrumentIds();
		for (let e of o ?? []) l.add(e);
		if (p?.state === "running") for (let e of Fe) l.add(e);
		pe && l.add(pe), me && l.add(me);
		for (let e of c.values()) l.add(e);
		for (let e of l) {
			let t = X(e);
			t && (!Xe(e) || o?.includes(e)) && s.set(e, t);
		}
		K.setSources([...s.values()], a, e), G.sync([...s.values()], n.sampleSources, p);
		let u = Ge ? Ke.length ? Ke.map((e) => G.zone(Ge, e, !1)?.lease) : [G.get(Ge)] : [];
		nt || H.reconcile(u, "scope-changed"), it.stopStaleSamples(({ instrumentId: e }, t) => {
			let n = X(e), r = t.zoneId ? G.zone(e, t.zoneId, !1)?.lease : G.get(e);
			return n?.sample === t.settings && (Xe(e) ? U?.isCurrentLease(t.lease) === !0 : r === t.lease);
		});
		for (let [e, { instrumentId: t, sample: n, fading: r }] of V) {
			if (!n || r) continue;
			let i = n.zoneId ? G.zone(t, n.zoneId, !1)?.lease : G.get(t);
			if (!(X(t)?.sample === n.settings && (Xe(t) ? U?.isCurrentLease(n.lease) : i === n.lease))) {
				if (!e.layerMember) dt(e);
				else for (let t of V.keys()) t.identity === e.identity && dt(t);
			}
		}
	}
	function tn(e, t = "editor") {
		return M || !n || e !== null && !X(e) ? !1 : (t === "mcp" ? me = e : pe = e, en(), !0);
	}
	function nn(e) {
		return (t.isTrustedGesture ?? Jo)(e) ? M ? {
			ok: !1,
			reason: "disposed"
		} : fe ? {
			ok: !1,
			reason: "exporting"
		} : (Ht(), Ie = !1, J(), p ? {
			ok: !0,
			state: p.state === "running" ? "running" : "requested"
		} : {
			ok: !1,
			reason: "unavailable"
		}) : {
			ok: !1,
			reason: "untrusted-gesture"
		};
	}
	function rn(e, t) {
		let n = X(e);
		if (!n || !i(n)) return {
			ok: !1,
			reason: "unavailable"
		};
		let r = nn(t);
		return r.ok ? (tn(e), m(n) && (s = e), Z(), r) : r;
	}
	function an(e) {
		let t = c.get(e);
		t && (c.delete(e), on(t) && (en(), Z()));
	}
	function on(e) {
		return Fe.has(e) || [...c.values()].includes(e) ? !1 : (l.delete(e), G.cancelLivePreparation(e), !0);
	}
	function sn(e, t, n) {
		let r = X(e);
		if (!r || !i(r)) return {
			ok: !1,
			reason: "unavailable"
		};
		let a = nn(t);
		return a.ok ? (c.get(n) !== e && an(n), c.set(n, e), !Xe(e) && m(r) && l.add(e), en(), Z(), a) : a;
	}
	function cn({ instrumentId: e, gesture: r, note: a, velocity: o }) {
		if (!(t.isTrustedGesture ?? Jo)(r)) return xt("untrusted-gesture", "Use the Sample audition button to play audio.");
		if (M || !n) return xt("unavailable", "Sample audition is unavailable.");
		if (fe) return xt("exporting", "Sample audition is unavailable during export.");
		let s = X(e);
		if (!s || !i(s)) return xt("instrument-missing", "The Sample Instrument is unavailable.");
		if (!n.selectedInstrumentIds?.includes(e)) return xt("scope-changed", "The selected Sample Instrument changed.");
		if ((a !== void 0 || o !== void 0) && (a === void 0 || !Number.isInteger(a) || a < 0 || a > 127 || o === void 0 || !Number.isInteger(o) || o < 1 || o > 127)) return xt("invalid-settings", "Choose a MIDI note (0–127) and velocity (1–127).");
		if (Xe(e) && a !== void 0 && o !== void 0) {
			let t = m(s) ? Be.select(Ve, e, s.sample, a, o) : void 0;
			if (t && !t.zones.length) return lt(s, a, o, "audition"), J(), xt("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let n = ct(s, t?.zones ?? [void 0], a, "audition");
			if (n.state !== "ready") return J(), xt("not-ready", n.state === "pending" ? "Preparing Sample interpolation. Play the note again when ready." : "Sample interpolation is unavailable for this note.");
			if (p?.state !== "running" || !g) return xt("not-ready", "Prepare the Sample audio before auditioning.");
			let r = H.playMany(p, g, s.id, n.members, a, o);
			return r.ok && (nt = !0, Ge = e, Ke = t?.zones.map((e) => e.id) ?? [], t?.commit?.()), r;
		}
		if (m(s)) {
			if (a === void 0 || o === void 0) return xt("invalid-settings", "Choose an audition note and velocity.");
			let t = Be.select(Ve, e, s.sample, a, o);
			if (!t.zones.length) return xt("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let n = [];
			for (let r of t.zones) {
				let i = G.zone(e, r.id);
				if (p?.state !== "running" || !g || !i?.lease || !i.sample) {
					let e = t.zones.length === 1 ? "Use Prepare before auditioning this Zone." : `${Et(s, r)} is not prepared. Use Prepare before auditioning.`;
					return xt("not-ready", i?.issue?.message ?? e);
				}
				n.push({
					prepared: i.sample,
					lease: i.lease
				});
			}
			if (!g || p?.state !== "running") return xt("not-ready", "Prepare the Sample audio before auditioning.");
			let r = H.playMany(p, g, s.id, n, a, o);
			return r.ok && (nt = !1, Ge = e, Ke = t.zones.map((e) => e.id), t.commit?.()), r;
		}
		let c = G.get(e);
		if (p?.state !== "running" || !g || !c) return xt("not-ready", G.reason(e) ?? "Prepare the Sample audio before auditioning.");
		let l = a !== void 0 && o !== void 0 ? H.play(p, g, s.id, {
			settings: s.sample,
			info: c.info,
			buffer: c.buffer
		}, c, a, o) : H.start(p, g, s, c);
		return l.ok && (nt = !1, Ge = e, Ke = []), l;
	}
	function ln(e) {
		return n?.placements.find((t) => t.clip.id === e)?.clip;
	}
	function un(a, o, s) {
		let { instrumentId: c, clipId: l, pitch: u, velocity: d } = a;
		if (o !== "prepared" && !(t.isTrustedGesture ?? Jo)(o.gesture)) return {
			ok: !1,
			reason: "untrusted-gesture"
		};
		if (M) return {
			ok: !1,
			reason: "disposed"
		};
		if (fe) return {
			ok: !1,
			reason: "exporting"
		};
		let f = X(c);
		if (!f) return {
			ok: !1,
			reason: "instrument-missing"
		};
		let h = l === void 0 ? void 0 : ln(l);
		if (l !== void 0 && h?.instrumentId !== c) return {
			ok: !1,
			reason: "scope-changed"
		};
		if (!Number.isInteger(u) || u < 0 || u > 127 || !Number.isInteger(d) || d < 1 || d > 127) return {
			ok: !1,
			reason: "invalid-note"
		};
		if (i(f)) {
			let t = m(f), r = t && Be.select(s ?? We(He, l), c, f.sample, u, d);
			if (r && !r.zones.length) return Xe(c) ? lt(f, u, d, "keyboard", l) : Y("sample-zone-unassigned", `No Sample Zone covers MIDI note ${u} at velocity ${d}.`, void 0, 1, c), J(), {
				ok: !1,
				reason: "zone-unassigned"
			};
			let i = [];
			if (Xe(c)) {
				let e = ct(f, r ? r.zones : [void 0], u, "keyboard", l);
				if (e.state !== "ready") return J(), {
					ok: !1,
					reason: "not-ready"
				};
				i.push(...e.members);
			} else for (let n of r ? r.zones : [void 0]) {
				let r = n ? G.zone(c, n.id) : void 0, a = n ? r?.lease : G.get(c), o = !t && a ? {
					settings: f.sample,
					info: a.info,
					buffer: a.buffer
				} : r?.sample;
				if (!a || !o || p?.state !== "running") {
					let t = n ? `Sample Zone ${e(n.id)}` : "Sample";
					return Y("sample-playback-unavailable", r?.issue?.message ?? `${t} is not prepared. Use Prepare before playing.`, void 0, 1, c), J(), {
						ok: !1,
						reason: "not-ready"
					};
				}
				i.push({
					prepared: o,
					lease: a,
					zoneId: n?.id,
					settings: f.sample
				});
			}
			let h = n?.placements.find((e) => e.clip.id === l), g = `Instrument ${e(f.name)}`, _ = (e) => {
				let n = r && r.zones.find((t) => t.id === e);
				return n && t ? Et(f, n) : g;
			}, v = it.noteOnSample({
				...a,
				reportSchedule: o === "prepared"
			}, i, {
				unavailable(e, t) {
					let n = e instanceof ot ? e.detail : e instanceof Error ? e.message : "Invalid Sample voice.";
					Y("sample-playback-unavailable", `${_(t.zoneId)}, MIDI note ${u}: ${n}`, void 0, 1, c), J();
				},
				holdLimit(t) {
					Y("sample-hold-limit", `${i.length === 1 ? _(i[0].zoneId) : `${g}, Zones ${i.map((t) => e(t.zoneId)).join(", ")}`}, MIDI note ${u}: released after ${t} seconds without Note Off.`, void 0, 1, c);
				}
			}, h ? () => bn(h.clip.id, h.route) : void 0);
			return v.ok && (r && r.commit?.(), Z()), v;
		}
		if (o !== "prepared") {
			let e = nn(o.gesture);
			if (!e.ok) return e;
		} else if (p?.state !== "running") return {
			ok: !1,
			reason: "not-ready"
		};
		let g = it.noteOn({
			instrumentId: c,
			clipId: l,
			pitch: u,
			velocity: d,
			reportSchedule: o === "prepared",
			automation: h?.automation,
			automationFrame: h ? (r?.frame ?? h.inFrame) - h.inFrame : void 0
		});
		return g.ok && (en(), Z()), g;
	}
	function pn(e) {
		M || e === fe || (fe = e, jn(), K.setCompilationPaused(e), Ce?.setPaused(e), e && ($n(), H.stopAll("scope-changed"), Fn(), r && (L || oe || W || et || n?.effectLayers?.length) && It({
			...r,
			playing: !1
		}, "export"), it.stopAll("exporting"), U?.reset(), en()));
	}
	function hn(e, t) {
		if (M) return;
		ke?.advance(q());
		let o = n, h = o?.generation !== e.generation, g = h || o?.id !== e.id;
		if (Ge) {
			let t = X(Ge)?.sample, n = e.availableInstruments?.get(Ge) ?? e.instruments.find((e) => e.id === Ge);
			(g || !e.selectedInstrumentIds?.includes(Ge) || n?.sample !== t) && (H.stopAll("scope-changed", h), Ge = void 0, Ke = []);
		}
		let v = o?.placements.length !== e.placements.length || e.placements.some((e, t) => {
			let n = o?.placements[t];
			return e.clip !== n?.clip || e.score !== n.score || e.gain > 0 != n.gain > 0;
		}), y = !1;
		if (U) {
			let n = U.update(p, e.sampleSources), r = o && (o.availableInstruments !== e.availableInstruments || o.instruments !== e.instruments) && [...qe.enabledInstrumentIds].some((t) => (o.availableInstruments?.get(t) ?? o.instruments.find((e) => e.id === t))?.sample !== (e.availableInstruments?.get(t) ?? e.instruments.find((e) => e.id === t))?.sample), i = o?.fps !== e.fps || o?.bpm !== e.bpm || o?.durationFrames !== e.durationFrames || !gn(o?.cues, e.cues);
			if (g || v || r || n || i || W && o?.sampleSources !== e.sampleSources) {
				(W || L?.bandlimited) && Ft(g ? h ? "document" : "composition" : "bounds");
				let e = h || r || n;
				(g || e || !t.playing) && (et?.(), et = void 0), Qe++, $e.clear(), y = !g && t.playing, e ? (U.reset(), nt && H.stopAll("scope-changed", h)) : U.resetScore(g), h && Je && o && (U.dispose(), Je.invalidate());
			}
		}
		if (g || v ? Fn(!0) : e.placements.some((e, t) => e.gain !== o?.placements[t].gain) && Fn(), g && o && Ln([]), (e.placements.length || Ce && e.effectLayers?.length) && (Ie = !1), (!L || g) && (r = t), g) {
			ve.clear(), it.stopAll("scope-changed"), Be.reset(), He.clear(), Ue.clear(), pe = null, s = null;
			for (let e of c.values()) G.cancelLivePreparation(e);
			c.clear(), l.clear(), f = void 0, me = null, _e.clear(), P = 0, Ft(h ? "document" : "composition"), h || K.advance(null);
		}
		let b = /* @__PURE__ */ new Map();
		for (let { clip: t } of e.placements) {
			let e = X(t.instrumentId);
			e && i(e) && b.set(e.id, G.key(e.id));
		}
		if (h) {
			for (let e of z.keys()) "sample" in e && dt(e);
			G.clear();
		}
		if (n = e, Ce?.update(e), y && Kt(e, t), e.sampleSeekMode === "resume-loop") for (let { score: t } of e.placements) d(t);
		a = e.placements.some(({ clip: e }) => {
			let t = X(e.instrumentId);
			return t && !Xe(e.instrumentId) && i(t) && m(t);
		});
		let x = a && e.placements.some(({ clip: e }) => {
			let t = X(e.instrumentId);
			return t && i(t) && m(t) && t.sample !== (o?.availableInstruments?.get(t.id) ?? o?.instruments.find((e) => e.id === t.id))?.sample;
		});
		if (a && (g || v || x || o?.bpm !== e.bpm || o?.fps !== e.fps || o?.durationFrames !== e.durationFrames)) {
			u = /* @__PURE__ */ new Map();
			for (let t of e.placements) {
				if (!mn(t, e.durationFrames)) continue;
				let n = X(t.clip.instrumentId);
				if (!n || Xe(t.clip.instrumentId) || !i(n) || !m(n)) continue;
				let { score: r, clip: a } = t, o = Math.min(a.outFrame, e.durationFrames) - a.inFrame, s = a.scoreOffsetTicks + o / e.fps * e.bpm * r.ticksPerBeat / 60, c = u.get(n) ?? /* @__PURE__ */ new Set();
				for (let e of r.notes) if (!(e.start < a.scoreOffsetTicks || e.start >= s)) {
					for (let t of dn(n.sample, r, e.id)) c.add(t);
					if (c.size === n.sample.zones.length) break;
				}
				u.set(n, c);
			}
		} else a || (u.size && G.prepareZones(/* @__PURE__ */ new Map()), u.clear());
		Ne = new Map(e.placements.map((e) => [e.clip.id, e.route])), g && ze.reset(), jn(), it.stopMissing((e, t) => t === void 0 ? X(e) !== void 0 : ln(t)?.instrumentId === e), en(g);
		let S = !g && e.placements.some(({ clip: t }) => {
			let n = o?.availableInstruments?.get(t.instrumentId) ?? o?.instruments.find((e) => e.id === t.instrumentId), r = X(t.instrumentId);
			return !r || !i(r) ? !1 : m(r) ? !n || !i(n) || !m(n) || r.sample !== n.sample && JSON.stringify(r.sample) !== JSON.stringify(n.sample) || o?.sampleSources !== e.sampleSources && r.sample.zones.some((t) => {
				let i = Zt(n, t, o?.sampleSources), a = Zt(r, t, e.sampleSources);
				return i.source?.key !== a.source?.key;
			}) : r.sample !== n?.sample || b.get(r.id) !== G.key(r.id);
		});
		if (e.nestedUnsupported) [..._e.values()].some((e) => e.code === "unsupported-nested-instrument") || Y("unsupported-nested-instrument", "Instrument Clips in nested compositions are silent.");
		else for (let [e, t] of _e) t.code === "unsupported-nested-instrument" && _e.delete(e);
		t.playing && !p && (e.placements.length || Ce && e.effectLayers?.length) && (w = "awaiting-activation"), g || S || o?.fps !== e.fps || o?.bpm !== e.bpm || o?.durationFrames !== e.durationFrames || !gn(o?.cues, e.cues) || !!o?.placements.length != !!e.placements.length ? (L && (Ft("bounds"), r = t, en()), K.advance(null), jt(g ? "composition" : "bounds")) : o && Kn(o.placements, e.placements), g && (Me = null);
		for (let [e, t] of je) {
			let n = Ne.get(e);
			g || !n ? je.delete(e) : _(t.route, n) || (t.clip.update(n), t.route = n);
		}
		!e.placements.length && !e.effectLayers?.length && !p && (w = "idle"), Z();
	}
	function bn(e, t) {
		let n = je.get(e);
		if (!n) {
			Me ??= ba(p, g);
			let r = Ne.get(e) ?? t;
			n = {
				clip: Me.addClip(r),
				route: r,
				count: 0
			}, je.set(e, n);
		}
		let r = n, i = r.clip.mix.add();
		return r.count++, {
			node: i.node,
			release() {
				try {
					i.dispose();
				} finally {
					--r.count === 0 && (je.get(e) === r && je.delete(e), r.clip.dispose());
				}
			}
		};
	}
	function xn(e, t) {
		let { clip: r, score: i } = t, a = e.placements.get(r.id);
		if (a) return a;
		let o = e.clock.anchor;
		try {
			let t = S(i, r, {
				fps: o.fps,
				bpm: n.bpm,
				sampleRate: o.sampleRate
			}, (e) => wn(o, e));
			return e.placements.set(r.id, t), t;
		} catch {
			return Y("invalid-instrument-timing", "An Instrument Clip has invalid timing."), null;
		}
	}
	function Sn(e, t, n) {
		if (!gr(t.automation?.tracks)) return;
		let { frame: r, fps: i, sampleRate: a, speed: o } = e.clock.anchor, s = `${r}:${i}:${a}:${o}`, c = Re.get(t);
		c || Re.set(t, c = /* @__PURE__ */ new Map());
		let l = c.get(s);
		if (!l) {
			let e = {
				frame: r,
				fps: i,
				sampleRate: a,
				speed: o,
				sample: 0
			}, n = vr(t, (t) => wn(e, t / i));
			c.size === 4 && c.delete(c.keys().next().value), c.set(s, l = {
				tracks: n,
				patches: /* @__PURE__ */ new WeakMap()
			});
		}
		return l.patches.has(n) || l.patches.set(n, yr(n, l.tracks, () => void 0) ?? null), l.patches.get(n) ?? void 0;
	}
	function Dn(e, t, n, r) {
		let i = Sn(e, t.clip, n), a = e.clock.anchor.sample;
		if (!i) return null;
		let o = Ar(r.startSample, r.offSample, r.hardEndSample, kr(n, r.sampleRate));
		return _r(i, r.startSample - a, o.endSample - a) ? {
			tracks: i,
			origin: a
		} : null;
	}
	function kn(e, t, n, r) {
		let { clip: i, score: a } = t;
		if (!gr(i.automation?.tracks)) return r;
		let o = xn(e, t);
		if (!o) return r;
		let s = Math.min(e.end, o.endSample), c = e.clock.anchor.sampleRate, l = r;
		for (let u of wa(o.notes, n, Math.min(s, r), !0)) {
			let n = K.getPatch(i.instrumentId, u.startSample);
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
				let i = Dn(e, t, n, r);
				i && !ze.plan(n, i.tracks, r, i.origin) && (l = Math.min(l, u.startSample));
			} catch {}
		}
		return l;
	}
	function jn() {
		if (clearTimeout(ae), M || fe || !n || !r || r.playing || L || r.speed <= 0) return;
		let e = p?.sampleRate ?? t.preferredSampleRate;
		!e || !n.placements.some(({ clip: e }) => gr(e.automation?.tracks)) || (ae = setTimeout(() => {
			Q(() => {
				if (M || fe || !n || !r || r.playing || L) return;
				let { frame: t, fps: i, speed: a } = r, o = Ot({
					generation: D.generation + 1,
					anchor: {
						frame: t,
						fps: i,
						speed: a,
						sampleRate: e,
						sample: 0
					}
				});
				if (!o) return;
				ze.warm();
				let s = Math.ceil(Fo * e), c = o.end < s ? Qn(o) : null;
				for (let e of [o, c]) if (e) for (let t of n.placements) mn(t, n.durationFrames) && kn(e, t, e.cursor, s);
			}, void 0);
		}, 0));
	}
	function Mn(e, r, a, s, c, l, u) {
		if (!n || !mn(r, n.durationFrames)) return [];
		let { clip: d, score: f } = r, p = {
			occurrence: e.clock.generation,
			clipId: d.id,
			scoreId: f.id
		}, h = X(d.instrumentId);
		if (h && i(h)) {
			if (Xe(h.id)) {
				let e = [], t = JSON.stringify(h.sample), n = h.sample.mode === "one-shot";
				for (let r of wa(a, s, Math.min(c, l), !1)) {
					let i = m(h) ? dn(h.sample, f, r.noteId) : [void 0];
					if (!i.length) {
						lt(h, r.pitch, r.velocity, "score", d.id);
						continue;
					}
					let a = ct(h, i, r.pitch, "score", d.id);
					if (a.state !== "ready") continue;
					let o = {
						...p,
						noteId: r.noteId,
						origin: r.origin,
						sequence: r.sequence
					};
					try {
						let i = a.members.map(({ prepared: e, lease: i }, s) => ({
							...pt(e, o, r, l),
							hardEnd: l,
							settingsDigest: t,
							oneShot: n,
							zoneLease: i,
							...a.members.length > 1 && { layerMember: {
								index: s,
								count: a.members.length
							} }
						}));
						e.push(...i);
					} catch (e) {
						Y("sample-voice-plan", e instanceof Error ? e.message : "Invalid Sample voice.", o, 1, h.id);
					}
				}
				return e;
			}
			let e = G.get(h.id);
			if (!e && !m(h)) return Ca(a, s, c) && Y("sample-playback-unavailable", G.reason(h.id) ?? "Sample audio unavailable.", {
				...p,
				noteId: ""
			}, 1, h.id), [];
			let t = [], n = JSON.stringify(h.sample);
			for (let r of wa(a, s, Math.min(c, l), !1)) {
				let i = {
					...p,
					noteId: r.noteId,
					origin: r.origin,
					sequence: r.sequence
				}, a = h.sample.mode === "one-shot";
				if (!m(h)) {
					try {
						let o = pt({
							settings: h.sample,
							info: e.info,
							buffer: e.buffer
						}, i, r, l);
						t.push({
							...o,
							hardEnd: l,
							settingsDigest: n,
							oneShot: a
						});
					} catch (e) {
						Y("sample-voice-plan", e instanceof Error ? e.message : "Invalid Sample voice.", i, 1, h.id);
					}
					continue;
				}
				let o = dn(h.sample, f, r.noteId);
				if (!o.length) {
					Y("sample-zone-unassigned", `No Sample Zone covers MIDI note ${r.pitch} at velocity ${r.velocity}.`, i, 1, h.id);
					continue;
				}
				let s = [];
				for (let [e, t] of o.entries()) {
					let c = Et(h, t), d = G.zone(h.id, t.id);
					if (!d?.sample || !d.lease) {
						Y("sample-playback-unavailable", d?.issue?.message ?? `${c} is preparing audio.`, i, 1, h.id), h.sample.zoneGroups?.length && !d?.issue && u?.(i);
						break;
					}
					try {
						let t = pt(d.sample, i, r, l), c = o.length > 1 ? {
							index: e,
							count: o.length
						} : void 0;
						s.push({
							...t,
							hardEnd: l,
							settingsDigest: n,
							oneShot: a,
							zoneLease: d.lease,
							layerMember: c
						});
					} catch (e) {
						Y("sample-voice-plan", `${c}: ${e instanceof Error ? e.message : "Invalid Sample voice."}`, i, 1, h.id);
						break;
					}
				}
				s.length === o.length && t.push(...s);
			}
			return t;
		}
		let g = o(h);
		if (g) return Ca(a, s, c) && Y("sample-playback-unavailable", g, {
			...p,
			noteId: ""
		}, 1, d.instrumentId), [];
		if (d.automation?.tracks && !e.automation.has(d)) {
			let t = e.clock.anchor;
			try {
				e.automation.set(d, vr(d, (e) => wn(t, e / t.fps)));
			} catch (e) {
				return Y("invalid-instrument-automation", e instanceof Error ? e.message : "Invalid Instrument automation timing.", {
					...p,
					noteId: ""
				}), [];
			}
		}
		return Ta(a, {
			identity: p,
			start: s,
			end: c,
			hardEndSample: l,
			sampleRate: e.clock.anchor.sampleRate,
			parameterValues: d.automation?.values,
			automationTracks: e.automation.get(d),
			onUnsupportedAutomation: (e) => Y("unsupported-instrument-automation", e, {
				...p,
				noteId: ""
			}),
			onPendingVoice: u,
			resolveVoice(t, n) {
				let i = Dn(e, r, t, n);
				return i ? (yr(t, n.automationTracks, n.onUnsupportedAutomation), ze.plan(t, i.tracks, n, i.origin, !0)) : Br(t, n);
			},
			getPatch: (n) => {
				let r = K.getPatch(d.instrumentId, n);
				return !r || T !== "ready" && r.nodes.some(re) ? (P++, Y(r ? t.loadWorklet ? T === "error" ? "instrument-worklet-unavailable" : "instrument-worklet-pending" : "instrument-worklet-unsupported" : "instrument-patch-pending", r ? t.loadWorklet ? T === "error" ? "This Instrument needs AudioWorklet processing, which could not be loaded." : "The Instrument AudioWorklet was not ready in time to play a note." : "This host supports standard Instrument nodes only." : "An Instrument patch was not ready in time to play a note.", {
					occurrence: e.clock.generation,
					clipId: d.id,
					scoreId: f.id,
					noteId: ""
				}), null) : r;
			},
			onInvalidNote: (e, t) => Y("invalid-instrument-note", t instanceof Error ? t.message : "The Instrument note is invalid.", e)
		});
	}
	function Nn(e, { id: t, instrumentId: r }, i, a, o = () => bn(t, i)) {
		let s = K.getScheduledPatch(r, e.startSample);
		if (!n || !s && !("sample" in e)) return !1;
		if (e.startSample < q() + Ho) return a ? (a("too-late"), !1) : (P++, Y("late-note", "An Instrument note arrived too late to schedule.", e.identity), !1);
		if (z.size - B.size >= Wo && e.seekCarry === void 0 && Ne.has(t) && ht(), z.size - B.size >= Wo) return a ? (a("over-limit"), !1) : (P++, Y("reservation-budget", "An Instrument note was skipped because too many voices were reserved.", e.identity), !1);
		if (Ee(e)) {
			let t = [...z.keys(), e], n = De(t).count, r = it.yieldWorkletsToTimeline(n);
			if (r > ee.scheduledNodes && (r > n || t.some((e) => e.worklets))) return a ? (a("over-limit"), !1) : (P++, Y("worklet-reservation-invariant", "Instrument AudioWorklet reservation invariant violated: too many processors are still mounted.", e.identity), !1);
		}
		let c, l;
		try {
			"sample" in e && (l = e.zoneLease?.retain()), c = o();
			let i = "sample" in e ? {
				..._t(p, c.node, e.buffer, e.sample, 0, 0, void 0, e.seekCarry === void 0 ? 0 : xe(p.sampleRate)),
				extendAutomation() {},
				hasPendingWorkletTerminals: () => !1
			} : Vr(p, e, c.node, (t) => {
				dt(e), Y(t, t.startsWith("raw-") ? "A raw Instrument voice stopped because processing failed." : zr(t), e.identity), J();
			}, void 0, Math.max(e.startSample, q() + Math.ceil(Se * p.sampleRate))), a = c.release;
			return z.set(e, {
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
			}), !e.layerMember && !("seekCarry" in e) && it.makeRoomForTimeline(), !0;
		} catch {
			return z.has(e) ? dt(e) : (l?.release(), c && ft(c.release, e.identity)), a ? a("unavailable") : Y("instrument-graph-error", "An Instrument voice could not be created.", e.identity), !1;
		}
	}
	function Pn(e, t, n, r) {
		let i = 0, a = !1, o = yt(p, () => bn(t.clip.id, t.route));
		try {
			for (let a of e) {
				if (n && !n(a)) return r ? (r("over-limit"), !1) : (P++, Y("edit-voice-budget", "An edited Sample layer could not fit with already scheduled voices.", a.identity), !1);
				if (!Nn(a, t.clip, t.route, r, o.acquire)) return !1;
				i++;
			}
			o.connectAt(e[0].startSample), a = !0;
		} catch (t) {
			return r ? r("unavailable") : Y("instrument-graph-error", t instanceof Error ? t.message : "A Sample layer could not be connected.", e[0].identity), !1;
		} finally {
			if (!a) for (let t = 0; t < i; t++) dt(e[t]);
		}
		return r || it.makeRoomForTimeline(), !0;
	}
	function Fn(e = !1, t) {
		if (!V.size) return;
		let n = q(), r = [...z.values()].filter((e) => e.releaseSample <= n && e.endSample > n).length, i = /* @__PURE__ */ new Set();
		for (let [a, o] of V) {
			if (t && !t(o)) continue;
			if (a.layerMember) {
				if (i.has(a.identity)) continue;
				i.add(a.identity);
				let e = [...V].flatMap(([e, t]) => {
					let n = e.identity === a.identity && z.get(e);
					return n ? [{
						entry: n,
						owner: t
					}] : [];
				}), t = e.filter(({ entry: e }) => e.releaseSample > n).length, o = r + t <= be.retiring && e.every(({ entry: e }) => e.plan.startSample <= n);
				o && (r += t);
				for (let { entry: t, owner: r } of e) o && (r.fading = !0), mt(t, n, o ? n + xe(p?.sampleRate ?? 0) : n);
				continue;
			}
			let s = z.get(a);
			if (!s) continue;
			if (e && Ee(a)) {
				dt(a);
				continue;
			}
			let c = a.startSample <= n && (s.releaseSample <= n || r < be.retiring), l = c ? n + xe(p?.sampleRate ?? 0) : n;
			c && s.releaseSample > n && r++, c && (o.fading = !0), mt(s, n, l);
		}
	}
	function Ln(e) {
		let t = new Set(e);
		if (Fe.size === t.size && [...t].every((e) => Fe.has(e))) return;
		let n = Fe;
		Fn(!1, (e) => !t.has(e.instrumentId)), Fe = t;
		for (let e of n) t.has(e) || (U?.cancelTrialRequests(void 0, e), on(e));
		for (let e of t) n.has(e) || Bn(e);
		zn(), en(), Zn(), J();
	}
	function zn() {
		if (Fe.size || !Ie || !p || p.state === "running" && [...V.values()].some((e) => e.sample && e.fading)) return !1;
		Ie = !1, Ft("composition"), gt();
		for (let e of V.keys()) dt(e);
		p.removeEventListener("statechange", Bt), p.removeEventListener("sinkchange", zt), Rt();
		let e = p;
		return H.stopAll("unavailable", !0), p = null, U?.update(null, n?.sampleSources), Me = null, w = "idle", T = "idle", clearTimeout(F), I = 0, e.close().catch(() => void 0), !0;
	}
	function Bn(e) {
		if (Xe(e)) return;
		let t = X(e);
		t && i(t) && m(t) && l.add(e);
	}
	function Vn(e) {
		if (!(M || fe)) {
			for (let t of e) Fe.has(t) && (Bn(t), G.retrySingle(t));
			en(), Zn(), J();
		}
	}
	function Hn(e) {
		let t = O, a = t?.clock.anchor;
		if (M || fe || p?.state !== "running" || !A || !n || !r?.playing || r.speed !== 1 || !t || !a || e.frame < a.frame || e.frame >= t.endFrame || !Fe.has(e.instrumentId)) return !1;
		let o = X(e.instrumentId), s = o && i(o), c = s && m(o), l = c && Be.select(We(Ue, e.placementId), e.instrumentId, o.sample, e.note.note, e.note.vel), u = (t, n, r = l ? l.zones[0]?.id : void 0) => (e.onReject?.(t, r, n), !1);
		if (l && !l.zones.length) return Xe(e.instrumentId) && (lt(o, e.note.note, e.note.vel, "trial", e.placementId), J()), u("unassigned");
		let d = [];
		if (s && Xe(e.instrumentId)) {
			let t = ct(o, l ? l.zones : [void 0], e.note.note, "trial", e.placementId);
			if (t.state !== "ready") return J(), u(t.state === "pending" ? "preparing" : "sample-failed");
			d.push(...t.members);
		} else if (s) for (let t of l ? l.zones : [void 0]) {
			let n = t ? G.zone(e.instrumentId, t.id, !1) : void 0, r = t ? n?.lease : G.get(e.instrumentId), i = !c && r ? {
				settings: o.sample,
				info: r.info,
				buffer: r.buffer
			} : n?.sample;
			if (!r || !i) {
				let r = t ? n?.issue : G.issue(e.instrumentId);
				return r ? u(r.code === "decode-budget" ? "over-limit" : "sample-failed", r.message, t?.id) : u("preparing", void 0, t?.id);
			}
			d.push({
				prepared: i,
				lease: r,
				zoneId: t?.id
			});
		}
		let f = Math.min(t.end, wn(a, e.outFrame / a.fps)), h = n, g, _, v = (n) => {
			let r = bt(e.note, h.bpm, a.sampleRate, wn(a, e.frame / a.fps), n, f);
			if (!r || r.start >= t.end) return u("too-late");
			g ??= {
				occurrence: t.clock.generation,
				clipId: "trial:" + e.placementId + ":" + e.route.layer.id,
				noteId: String(++Le),
				scoreId: ""
			};
			let i = [];
			if (s) {
				let t = d.length, n = _ ?? JSON.stringify(o.sample);
				for (let [a, { prepared: s, lease: c, zoneId: l }] of d.entries()) try {
					i.push({
						...pt(s, g, {
							pitch: e.note.note,
							velocity: e.note.vel,
							startSample: r.start,
							offSample: r.end
						}, f),
						hardEnd: f,
						settingsDigest: n,
						oneShot: o.sample.mode === "one-shot",
						zoneLease: c,
						layerMember: t > 1 ? {
							index: a,
							count: t
						} : void 0
					});
				} catch (e) {
					return u("sample-failed", e instanceof ot ? e.detail : e instanceof Error ? e.message : void 0, l);
				}
			} else {
				let t = K.getPatch(e.instrumentId, r.start);
				if (!t || T !== "ready" && t.nodes.some(re)) return u("unavailable");
				i.push(Br(t, {
					identity: g,
					note: e.note.note,
					velocity: e.note.vel,
					startSample: r.start,
					offSample: r.end,
					hardEndSample: f,
					sampleRate: a.sampleRate
				}));
			}
			let c = Math.max(...i.map((e) => e.endSample)), l = c + (Ee(i[0]) ? Te(we(a.sampleRate)) : 0);
			if (l > t.end && t.wrapFrame !== null || h.placements.some((e) => {
				if (!mn(e, h.durationFrames)) return !1;
				let n = xn(t, e);
				return !n || Ca(n.notes, Math.max(t.cursor, r.start), l) > 0;
			})) return u("over-limit");
			let p = [...V.keys()].flatMap((e) => {
				let t = z.get(e);
				return t && e.startSample < c && t.endSample > r.start ? [t] : [];
			});
			return [r.start, ...p.map((e) => Math.max(r.start, e.plan.startSample))].some((e) => p.filter((t) => t.plan.startSample <= e && e < t.endSample).length + i.filter((t) => e < t.endSample).length > x.liveVoices) ? u("over-limit") : {
				timing: r,
				voices: i,
				identity: g
			};
		}, y;
		if (s && d.length > 1) {
			let t = [], n = !1, r;
			try {
				let i = "trial:" + e.placementId + ":" + e.route.layer.id, a = yt(p, () => bn(i, e.route));
				for (let n of d) r = n.zoneId, t.push(vt(p, a, n.prepared, e.note.note, n.lease.retain()));
				r = void 0, a.prepareOutput(), _ = JSON.stringify(o.sample);
				let s = q() + 128;
				for (let o = 0; o < 2; o++) {
					if (y = v(s), !y) return !1;
					let { timing: o, voices: c } = y;
					for (let [e, t] of c.entries()) if (r = d[e].zoneId, !Un(t.startSample, t.offSample, t.endSample, t, void 0, c.slice(0, e)) || !A.workletReservationFits(t) || z.size + e >= Wo) return u("over-limit", void 0, r);
					if (s = q() + 128, o.start < s) continue;
					let l = t.map((e, t) => (r = d[t].zoneId, e.start(c[t].sample)));
					r = void 0, a.connectAt(o.start);
					for (let [t, n] of l.entries()) {
						let r = c[t];
						z.set(r, {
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
								instrumentId: e.instrumentId,
								patchDigest: _
							},
							compositionId: h.id,
							documentGeneration: h.generation
						});
					}
					n = !0;
					break;
				}
				if (!n) return u("too-late");
			} catch (e) {
				return u("sample-failed", e instanceof ot ? e.detail : r === void 0 && e instanceof Error ? e.message : void 0, r);
			} finally {
				if (!n) for (let e of t) try {
					e.dispose();
				} catch {}
			}
			it.makeRoomForTimeline();
		} else {
			if (y = v(q() + (s ? 128 : 256)), !y) return !1;
			let { voices: t, identity: n } = y, r = t[0], i = d[0]?.zoneId;
			try {
				if (!Un(r.startSample, r.offSample, r.endSample, r) || !A.workletReservationFits(r)) return u("over-limit", void 0, i);
				if (!Nn(r, {
					id: n.clipId,
					instrumentId: e.instrumentId
				}, e.route, s ? (e) => u(e === "unavailable" ? "sample-failed" : e, void 0, i) : void 0)) return !1;
			} catch (e) {
				return u("sample-failed", e instanceof Error ? e.message : void 0);
			}
		}
		if (!y) return !1;
		let { timing: b, voices: S, identity: C } = y;
		for (let [t, n] of S.entries()) {
			let r = d[t];
			V.set(n, {
				placementId: e.placementId,
				instrumentId: e.instrumentId,
				sample: s && r ? {
					zoneId: r.zoneId,
					lease: r.lease,
					settings: o.sample
				} : void 0
			}), A.trackWorkletEnd(n, n.endSample);
		}
		return l && l.commit?.(), b.delayedSamples && (Y("live-trigger-delayed", "Live trigger moved to a safe audio sample.", {
			...C,
			noteId: ""
		}), e.onDelay?.(b.delayedSamples)), Z(), !0;
	}
	function Un(e, t, n, r, i, a) {
		let o = [...z.values()].filter((t) => t.plan !== i && t.plan.startSample < n && t.endSample > e);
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
			if (a > be.active || s > be.retiring || Oe(De(c))) return !1;
		}
		return !0;
	}
	function Wn(e, t, n = !1) {
		return e !== void 0 && t !== void 0 && e.startSample === t.startSample && (n || e.offSample === t.offSample) && e.pitch === t.pitch && e.velocity === t.velocity;
	}
	function Gn(e, t) {
		return e.score === t.score && e.clip.inFrame === t.clip.inFrame && e.clip.outFrame === t.clip.outFrame && e.clip.scoreOffsetTicks === t.clip.scoreOffsetTicks;
	}
	function Kn(e, t) {
		if (!O || !A || !p || !n) return;
		let r = n.durationFrames, a = new Map(e.filter((e) => mn(e, r)).map((e) => [e.clip.id, e])), o = new Map(t.filter((e) => mn(e, r)).map((e) => [e.clip.id, e])), s = [.../* @__PURE__ */ new Set([...a.keys(), ...o.keys()])].filter((e) => {
			let t = a.get(e), n = o.get(e);
			return !t || !n || !Gn(t, n) || t.clip.instrumentId !== n.clip.instrumentId || t.clip.automation !== n.clip.automation;
		});
		if (!s.length) return;
		let c = q(), l = Math.max(c + Ho, te), u = xe(p.sampleRate);
		for (let e of [O, k]) if (e) for (let t of s) {
			let n = e.repairs.get(t);
			e.repairs.delete(t);
			let r = a.get(t), s = o.get(t), d = e.placements.get(t);
			(!r || !s || !Gn(r, s)) && e.placements.delete(t);
			let f = s ? xn(e, s) : null, p = r?.clip.instrumentId === s?.clip.instrumentId && r?.score.id === s?.score.id, h = r?.clip.automation !== s?.clip.automation, g = new Map(d?.notes.map((e) => [e.noteId, e])), _ = new Map(f?.notes.map((e) => [e.noteId, e])), v = Math.min(e.end, f?.endSample ?? 0), y = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set(), x = s && X(s.clip.instrumentId);
			if (r && s && r.score !== s.score && x && i(x) && m(x) && x.sample.zoneGroups?.length) for (let t of f?.notes ?? []) {
				if (t.startSample < l || t.startSample >= e.cursor || !g.has(t.noteId)) continue;
				let n = dn(x.sample, r.score, t.noteId), i = dn(x.sample, s.score, t.noteId);
				(n.length !== i.length || n.some((e, t) => e.id !== i[t].id)) && b.add(t.noteId);
			}
			for (let n of z.values()) {
				let r = n.plan, i = r.identity;
				if (i.occurrence !== e.clock.generation || i.clipId !== t) continue;
				let a = _.get(i.noteId);
				if ("sample" in r && a && p && r.hardEnd === v && !b.has(i.noteId) && Wn(g.get(i.noteId), a, r.oneShot)) {
					y.add(i.noteId);
					continue;
				}
				if (!("sample" in r) && a && v > r.startSample && p && (!h || r.startSample < l) && Wn(g.get(i.noteId), a, r.oneShotSamples !== void 0)) {
					let e = Ar(r.startSample, a.offSample, v, r);
					if (r.offSample === e.offSample && r.endSample === e.endSample && r.boundaryFade === e.boundaryFade) {
						y.add(i.noteId);
						continue;
					}
				}
				n.plan.startSample >= c || !Un(c, c, c + u, r, r) ? dt(r) : mt(n, c, c + u);
			}
			if (!s || !f || l >= e.cursor) continue;
			let S = Math.min(e.cursor, v);
			if (l >= S) continue;
			let C = Math.min(e.end, d?.endSample ?? 0), w = new Set(n?.notes.map((e) => e.noteId)), T = [...wa(f.notes, l, S, gr(s.clip.automation?.tracks))].filter((e) => !y.has(e.noteId) && (w.has(e.noteId) || !p || b.has(e.noteId) || h || C !== v || !Wn(g.get(e.noteId), e)));
			T.length && e.repairs.set(t, {
				placement: s,
				notes: T,
				hardEnd: v,
				until: S
			});
		}
		A.restore([...z.values()].filter(({ plan: e }) => !V.has(e) && !B.has(e)));
	}
	function qn(e) {
		if (!A) return;
		let t = [];
		for (let n of [O, k]) if (n) for (let [r, i] of n.repairs) {
			let { placement: a, notes: o, hardEnd: s, until: c } = i, l = Ca(o, 0, e);
			l && (P += l, Y("late-note", "Edited Instrument notes could not be replanned before their attack.", {
				occurrence: n.clock.generation,
				clipId: r,
				scoreId: a.score.id,
				noteId: ""
			}, l));
			let u = /* @__PURE__ */ new Set();
			if (e < c) for (let r of Mn(n, a, o, e, c, s, (e) => u.add(e.noteId))) t.push({
				voice: r,
				placement: a
			});
			u.size ? i.notes = o.filter((e) => u.has(e.noteId)) : n.repairs.delete(r);
		}
		t.sort((e, t) => Ae(e.voice, t.voice));
		for (let e = 0; e < t.length;) {
			let { voice: n, placement: r } = t[e], i = n.layerMember?.count ?? 1;
			if (n.layerMember) {
				let n = t.slice(e, e + i).map((e) => e.voice);
				if (V.size && n.some((e) => [...V.keys()].some((t) => t.startSample < e.endSample && (z.get(t)?.endSample ?? 0) > e.startSample))) for (let e of V.keys()) dt(e);
				Pn(n, r, (e) => Un(e.startSample, e.offSample, e.endSample, e)), e += i;
				continue;
			}
			if (e++, V.size && (!A.workletReservationFits(n) || !Un(n.startSample, n.offSample, n.endSample, n))) for (let e of V.keys()) dt(e);
			A.workletReservationFits(n) ? Un(n.startSample, n.offSample, n.endSample, n) ? Nn(n, r.clip, r.route) && A.trackWorkletEnd(n, n.endSample) : (P++, Y("edit-voice-budget", "An edited note could not fit with already scheduled voices.", n.identity)) : (P++, Y("worklet-reservation-budget", "An Instrument note was skipped because its AudioWorklet reservation budget was full.", n.identity));
		}
		t.length && A.restore([...z.values()].filter(({ plan: e }) => !V.has(e) && !B.has(e)));
	}
	function Jn(e, t, r) {
		if (!n || !p) return;
		let a = /* @__PURE__ */ new Map();
		for (let o of n.placements) {
			if (!mn(o, n.durationFrames)) continue;
			let s = X(o.clip.instrumentId);
			if (!(!s || Xe(s.id) || !i(s) || !m(s))) for (let n of e) {
				if (!n) continue;
				let e = Math.max(t, n.clock.anchor.sample), i = Math.min(r, n.end);
				if (e >= i) continue;
				let c = xn(n, o);
				if (c) for (let t of wa(c.notes, e, i, !1)) {
					let e = dn(s.sample, o.score, t.noteId);
					if (!e.length) continue;
					let n = a.get(s) ?? /* @__PURE__ */ new Set();
					for (let t of e) n.add(t);
					a.set(s, n);
				}
			}
		}
		G.prepareZones(a, u);
	}
	function Yn(e, t, r) {
		if (!n || !p || !A || e.cursor >= e.end) return;
		let i = Math.min(e.end, r), a = Math.max(t + Ho, e.cursor), o = Math.max(a, te), s = [], c = new Map(n.placements.map((e) => [e.clip.id, e])), l = Math.min(e.end, t + Math.ceil(Fo * p.sampleRate));
		for (let t of c.values()) mn(t, n.durationFrames) && (i = Math.min(i, kn(e, t, o, l)));
		if (i <= e.cursor) return;
		for (let t of c.values()) {
			let { clip: r, score: c } = t;
			if (!mn(t, n.durationFrames)) continue;
			let l = xn(e, t);
			if (!l) continue;
			let u = Ca(l.notes, e.cursor, Math.min(i, a));
			u > 0 && (P += u, Y("late-note", "Instrument notes arrived too late to schedule.", {
				occurrence: e.clock.generation,
				clipId: r.id,
				scoreId: c.id,
				noteId: ""
			}, u));
			let d = Ca(l.notes, a, Math.min(i, o));
			if (d > 0 && (P += d, Y("retiring-generation", "Instrument notes were skipped while the previous transport was fading.", {
				occurrence: e.clock.generation,
				clipId: r.id,
				scoreId: c.id,
				noteId: ""
			}, d)), !(o >= i || l.endSample <= o || l.startSample >= i)) for (let n of Mn(e, t, l.notes, o, i, Math.min(l.endSample, e.end))) s.push(n);
		}
		let u = A.schedule(s, i, (e) => {
			let t = c.get(e.identity.clipId);
			return Nn(e, t.clip, t.route);
		}, (e) => Pn(e, c.get(e[0].identity.clipId)));
		for (let e of u) if (e.type === "skip") {
			P++;
			let t = e.reason === "worklet-reservation-budget" ? "AudioWorklet reservation" : e.reason === "worklet-budget" ? "AudioWorklet" : "voice";
			Y(e.reason, `An Instrument note was skipped because its ${t} budget was full.`, e.voice.identity);
		} else if (e.type === "cut") {
			let t = z.get(e.voice);
			t && mt(t, e.startSample, e.endSample);
		}
		e.cursor = i;
	}
	function Xn(e) {
		if (!e.recoverSeek || !n || !p || !A || !r) return;
		e.recoverSeek = !1;
		let t = n, a = A, o = r;
		if (O !== e || e.clock !== D || !e.clock.anchor) return;
		let s = e.clock.anchor, c = s.sampleRate, l = s.sample, u = s.frame / s.fps, f = Math.ceil(u * c), g = (e) => f + Math.round((e - u) * c), _ = {
			fps: s.fps,
			bpm: t.bpm,
			sampleRate: c
		}, v = Te(we(c)), y = new Map(t.placements.filter((e) => mn(e, t.durationFrames)).map((e) => [e.clip.id, e]));
		if (![...y.values()].some(({ clip: e }) => {
			let t = X(e.instrumentId);
			return t && !Xe(t.id) && i(t) && m(t) && t.sample.mode === "gate" && t.sample.zones.some((e) => e.loop);
		})) return;
		let b = (e, t, n) => Y(e, `Sample seek recovery: ${t}`, n);
		if (e.cursor <= l || l < Math.max(te, q() + Ho)) {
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
			for (let { clip: a, score: p } of y.values()) {
				let y = X(a.instrumentId);
				if (!y || Xe(y.id)) continue;
				let b = i(y) ? null : K.getPatch(a.instrumentId, l), S = b && kr(b, c), w = b?.nodes.some(re) ? ie(b.nodes) : void 0, E = !!(b && ne(b)), D = i(y) ? JSON.stringify(y.sample) : "", O = S?.releaseSamples ?? Infinity, k = S?.oneShotSamples;
				if (i(y)) {
					let { sample: e } = y, t = m(y) ? y : void 0;
					if (O = Math.round(Math.max(e.adsr.release, ...t?.sample.zones.map((e) => e.adsr?.release ?? 0) ?? []) * c), e.mode === "one-shot") {
						let { lowestPitch: e, highestPitch: n } = d(p);
						if (t) {
							k = 0;
							for (let r of t.sample.zones) {
								if (r.noteHigh < e || r.noteLow > n) continue;
								let t = G.zone(y.id, r.id, !1)?.sample;
								k = Math.max(k, ut(r, Math.max(e, r.noteLow), c, t));
							}
						} else if (!m(y)) {
							let t = G.get(y.id), n = t && {
								settings: y.sample,
								buffer: t.buffer,
								info: t.info
							};
							k = ut(y.sample, e, c, n);
						}
					}
				}
				for (let d of h(p, a, _, n - (w ? v : 0), r, O, k, g)) {
					if (++x > Ea.inventory) throw new C("sample-seek-history-voices", "the Score history limit was exceeded.");
					if (x % 32 == 0 && l < q() + Ho) throw new C("sample-seek-deadline", "the Score history exceeded the current audio scheduling window.");
					if (!d) continue;
					let r = {
						occurrence: e.clock.generation,
						clipId: a.id,
						scoreId: p.id,
						noteId: d.noteId
					}, h = o.loopRange;
					if (h && s.frame >= h.startFrame && s.frame < h.endFrame && d.startSample < g(h.startFrame / s.fps)) continue;
					let _ = u * s.fps + (d.startSample - f) * s.fps / c, { endFrame: b } = _n(t, _, h), O = g(Math.min(a.outFrame, b) / s.fps);
					if (O <= d.startSample || O + (w ? v : 0) <= n) continue;
					if (!i(y)) {
						if (!S || w && T !== "ready") throw new C("sample-seek-history-unavailable", "a competing Instrument was unavailable.", r);
						let e = Ar(d.startSample, Math.min(d.offSample, O), O, S);
						e.endSample + (w ? v : 0) > n && (yield {
							identity: r,
							startSample: d.startSample,
							...e,
							rawWork: E ? w.work : null,
							...w && !E ? { worklets: w } : {}
						});
						continue;
					}
					let k = m(y) ? dn(y.sample, p, d.noteId) : null, A = k === null ? G.get(y.id) : null, j = [];
					for (let [e, t] of (k ?? [null]).entries()) {
						let n = t && G.zone(y.id, t.id), i = n?.lease ? n.sample : A && !t && !m(y) ? {
							buffer: A.buffer,
							info: A.info,
							settings: y.sample
						} : null;
						if (!i) throw new C("sample-seek-not-prepared", "a required Sample Zone is not ready.", r);
						let a = pt(i, r, d, O);
						j.push({
							...a,
							hardEnd: O,
							settingsDigest: D,
							oneShot: y.sample.mode === "one-shot",
							...n && n.lease ? { zoneLease: n.lease } : {},
							...k && k.length > 1 ? { layerMember: {
								index: e,
								count: k.length
							} } : {}
						});
					}
					j.some((e) => e.endSample > n) && (yield* j);
				}
			}
		}
		try {
			let r = Oa(f, c, w, (e) => !("sample" in e) || e.oneShot || e.sample.derivedSource ? !1 : (e.layerMember && !e.sample.loop && b("sample-seek-layer-nonloop", "a Layer still contains a non-looping member.", e.identity), !!e.sample.loop));
			if (!r.ok) {
				b(r.code, "the competing Score history could not be resolved within the seek budget.");
				return;
			}
			let i = l - f;
			for (let o of r.groups) {
				if (O !== e || D !== e.clock || A !== a || n !== t || fe) return;
				let r = y.get(o[0].plan.identity.clipId), s = o.flatMap(({ plan: t }) => {
					if (!("sample" in t) || t.sample.derivedSource) return [];
					let n = rt(t.sample, f, c, t.buffer.sampleRate);
					if (!n || t.endSample + i > e.end) return [];
					let r = Math.max(l, t.offSample + i), a = t.endSample + i;
					return [{
						...t,
						startSample: l,
						offSample: r,
						endSample: a,
						hardEnd: t.hardEnd + i,
						seekCarry: t.startSample + i,
						sample: {
							...t.sample,
							startSample: l,
							offSample: r,
							endSample: a,
							offsetSeconds: n.offsetSeconds,
							envelope: n.envelope.map((e) => ({
								...e,
								sample: e.sample + i
							}))
						}
					}];
				}), u = (e) => Un(l, e.offSample, e.endSample, e);
				if (s.length !== o.length || z.size - B.size + s.length > Wo || l < q() + Ho || !s.every(u)) {
					b("sample-seek-reservation-budget", "a loop could not fit beside ordinary notes.", o[0].plan.identity);
					continue;
				}
				let d = (e) => {
					let [t, n] = e === "unavailable" ? ["sample-seek-graph-error", "a Sample graph could not be connected."] : e === "too-late" ? ["sample-seek-deadline", "a loop missed its audio scheduling window."] : ["sample-seek-reservation-budget", "all members of a loop could not be reserved."];
					b(t, n, o[0].plan.identity);
				};
				if (s[0].layerMember ? Pn(s, r, (e) => u(e), d) : Nn(s[0], r.clip, r.route, d)) for (let e of s) S.push(z.get(e));
			}
		} catch (e) {
			e instanceof C ? b(e.code, e.message, e.identity) : b("sample-seek-history-unavailable", "the Sample history could not be planned.");
		} finally {
			O === e && A === a && S.length && (a.restore(S.filter(({ plan: e }) => z.has(e)), !0), it.makeRoomForTimeline());
		}
	}
	function Z() {
		Q(er, void 0);
	}
	function Zn() {
		for (let e of l) {
			let t = X(e);
			(!t || !i(t) || !m(t) || G.prepareInstrument(t, !0)) && l.delete(e);
		}
	}
	function Qn(e) {
		if (e.wrapFrame === null) return null;
		let t = e.clock.anchor;
		return Ot({
			generation: e.clock.generation + 1,
			anchor: {
				...t,
				frame: e.wrapFrame,
				sample: e.end
			}
		});
	}
	function $n() {
		ke?.advance(q()), ke?.reset(), ve.clear();
	}
	function er() {
		if (clearTimeout(j), M) return;
		if (Qt(), $t(), s !== null) {
			let e = X(s);
			(!e || !i(e) || !m(e) || G.prepareInstrument(e)) && (s = null);
		}
		Zn();
		let e = q();
		ze.expireBefore(p?.state === "running" && (r?.playing || L) ? e + Ho : 0);
		for (let t of z.values()) {
			if (p?.state === "closed") {
				dt(t.plan);
				continue;
			}
			if (!(t.endSample > e)) {
				if (p?.state === "running" && t.graph.hasPendingWorkletTerminals()) {
					if (e - t.endSample < .25 * p.sampleRate) continue;
					Y("worklet-terminal-timeout", "An Instrument AudioWorklet did not acknowledge its final sample.", t.plan.identity);
				}
				dt(t.plan, !0);
			}
		}
		if (zn() && en(), p?.state === "running" && O && r?.playing) {
			let t = e + Math.ceil(Se * p.sampleRate);
			if (a) {
				let t = e + Math.ceil(zo * p.sampleRate);
				!k && O.end >= e && O.end < t && (k = Qn(O)), Jn([O, k], e, t);
			}
			(O.repairs.size || k?.repairs.size) && qn(Math.max(e + Ho, te));
			for (let e of z.values()) "plan" in e.plan && e.plan.plan.nonlinearAutomation && e.graph.extendAutomation(t);
			!k && O.end >= e && O.end < t && (k = Qn(O)), !fe && ke && Ce && ke.sync({
				context: p,
				mixer: () => Me ??= ba(p, g),
				layers: Ce.read().layers,
				section: {
					anchor: O.clock.anchor,
					end: O.end,
					wrapFrame: O.wrapFrame
				},
				successor: k?.clock.anchor ?? void 0,
				now: e,
				worklet: T === "error" ? "error" : T === "ready" ? "ready" : "pending",
				boundary: () => Dt(e + 256)
			}), Yn(O, e, t), k && Yn(k, e, t), Xn(O), K.advance(e);
		} else if (!L && a && n && r && p?.state === "running" && (f?.transport.frame !== r.frame || f.transport.speed !== r.speed || f.transport.loopRange?.startFrame !== r.loopRange?.startFrame || f.transport.loopRange?.endFrame !== r.loopRange?.endFrame || f.composition !== n || f.context !== p)) {
			f = {
				transport: r,
				composition: n,
				context: p
			};
			let e = r.speed > 0 ? Cn(D, {
				...r,
				audio: p,
				playing: !0
			}, "play") : null, t = e && Ot(e);
			if (t?.clock.anchor) {
				let e = t.clock.anchor.sample, n = e + Math.ceil(zo * p.sampleRate);
				Jn([t, t.end < n ? Qn(t) : null], e, n);
			} else G.prepareZones(/* @__PURE__ */ new Map());
		}
		if (Pt(e), it.busy && it.update(), he && en(), L?.bandlimited && L.readinessDeadline === null && (!O || p?.state !== "running")) Ft("output"), et?.(), et = void 0, r &&= {
			...r,
			playing: !1
		}, jt("pause");
		else if (L?.readinessDeadline === null && (!O || !p || p.state !== "running" || e >= O.clock.anchor.sample)) {
			let { onStart: e } = L;
			L = null, oe = !!(O && p?.state === "running"), e();
		} else L && performance.now() >= L.clockDeadline && (L.bandlimited && (et?.(), et = void 0), Ft("audio-clock-stalled"), r &&= {
			...r,
			playing: !1
		}, jt("pause"), Y("audio-clock-stalled", "Play was canceled because the audio clock did not advance."));
		J(), (O || z.size || L || W || it.busy) && (j = setTimeout(Z, Po));
	}
	function Q(e, t) {
		try {
			return e();
		} catch {
			clearTimeout(j);
			let e = L?.countIn || L?.bandlimited ? void 0 : L?.onStart;
			(W || L?.bandlimited) && Ft("output"), et?.(), et = void 0, Mt(), L = null, oe = !1, D = {
				generation: D.generation,
				anchor: null
			}, O = null, k = null, $n(), it.stopAll("graph-error");
			for (let e of z.keys()) dt(e);
			return Y("instrument-playback-error", "Music playback stopped after an audio engine error."), J(), e?.(), t;
		}
	}
	return {
		getSampleInterpolationOwner: () => qe && Ye && {
			scope: Ye,
			enabledInstrumentIds: qe.enabledInstrumentIds
		},
		setMasterGain(e) {
			C = e, v && p && v.gain.setTargetAtTime(e, p.currentTime, .005);
		},
		setTrialInstruments: (e) => Q(() => Ln(e), void 0),
		prepareTrialSamples: (e) => Q(() => Vn(e), void 0),
		scheduleTrialNote(e) {
			try {
				return Hn(e);
			} catch {
				return !1;
			}
		},
		stopTrialNotes(e) {
			U?.cancelTrialRequests(e), e === void 0 ? Ue.clear() : Ue.delete(e), Fn(!1, e === void 0 ? void 0 : (t) => t.placementId === e);
		},
		readTrialClock: () => ({
			generation: D.generation,
			audioRunning: p?.state === "running" && !!O
		}),
		setComposition: (e, t) => Q(() => hn(e, t), void 0),
		setTransport: (e, t, n = !1) => Q(() => It(e, t, n), void 0),
		unlockFromGesture: (e, t, n = !1) => Q(() => Ut(e, t, n), !1),
		requestEditorStart: (e, t, n) => Q(() => Xt(e, t, n), U ? "blocked" : "pass-through"),
		requestPlayerStart: (e, t) => Q(() => Yt(e, t), "blocked"),
		requestEditorRevisit: (e, t) => Q(() => Xt(e, t, !1, !1, !1, !0), U ? "blocked" : "pass-through"),
		prepareMidiRecordingStart: (e, t, n) => Q(() => Xt(e, t, !0, n, !0) === "pending", !1),
		readMidiCountdown: () => {
			let e = L?.clickSamples;
			if (!e) return;
			let t = q();
			return Math.min(4, 1 + e.filter((e) => e > t).length);
		},
		setMidiMetronome(e) {
			ce !== e && (ce = e, e ? Z() : Mt());
		},
		activateAudioFromGesture: (e) => Q(() => nn(e), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareSampleInstrument: (e, t) => Q(() => rn(e, t), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareLiveSampleInstrument: (e, t, n) => Q(() => sn(e, t, n), {
			ok: !1,
			reason: "unavailable"
		}),
		releaseLiveSamplePreparation: (e) => Q(() => an(e), void 0),
		requestInstrumentDiagnostics: (e, t) => Q(() => tn(e, t), !1),
		getSampleAuditionZoneIds(e, t, n) {
			let r = X(e);
			return r && i(r) && m(r) ? Be.select(Ve, e, r.sample, t, n).zones.map((e) => e.id) : [];
		},
		getCurrentSampleDurationFailure(e, t) {
			if (X(e.id)?.sample === e.sample) return G.readDurationFailure(e, t);
		},
		getSampleWaveform(e, t) {
			let n = t === void 0 ? G.get(e) : G.zone(e, t, !1)?.sample;
			if (n) return "waveform" in n && n.waveform || Tt(n.buffer, n.info);
		},
		getSampleBuffer(e) {
			let t = G.get(e);
			return t && {
				buffer: t.buffer,
				info: t.info
			};
		},
		getSamplePlaybackUnavailableReason: G.reason,
		auditionSample: (e) => Q(() => cn(e), xt("graph-error", "Unable to start the Sample audio graph.")),
		getCompiledInstrumentParameters: K.getCompiledInstrumentParameters,
		readInstrumentDiagram: K.readInstrumentDiagram,
		noteOnPrepared: (e, t) => Q(() => un(e, "prepared", t), {
			ok: !1,
			reason: "unavailable"
		}),
		noteOn: (e) => Q(() => un(e, { gesture: e.gesture }), {
			ok: !1,
			reason: "unavailable"
		}),
		setExporting: (e) => Q(() => pn(e), void 0),
		isWaitingToStart: () => L !== null || W !== void 0,
		isPreparingInterpolationStart: () => W !== void 0,
		cancelPreparedStart(e, t = "pause") {
			return !L && !oe && !W ? !1 : ((W || L?.bandlimited) && Ft(t), Q(() => It({
				...e,
				playing: !1
			}, t), void 0), !L && !oe && !W);
		},
		readMidiRecordingDiscontinuity: () => E,
		readMidiRecordingClock: () => {
			let e = O?.clock.anchor;
			return M || fe || !r?.playing || !p || p.state !== "running" || !O || !e || e.speed !== 1 ? null : ua(O.clock.generation, e, O.end, O.wrapFrame !== null, p, () => performance.now());
		},
		readFrame: () => Q(() => p?.state === "running" ? Tn(D, p.currentTime) : null, null),
		getSnapshot: () => R,
		subscribe(e) {
			return ge.add(e), () => {
				ge.delete(e);
			};
		},
		dispose() {
			if (!M) {
				M = !0, clearTimeout(ae), clearTimeout(j), clearTimeout(F), Mt(), Ft("document"), et?.(), U?.dispose(), Je?.dispose(), it.stopAll("disposed"), H.stopAll("unavailable", !0), G.clear(), K.dispose(), $n(), Ce?.dispose(), ze.dispose();
				for (let { plan: e } of z.values()) dt(e);
				Me = null, p && (p.removeEventListener("statechange", Bt), p.removeEventListener("sinkchange", zt), Rt(), p.close().catch(() => void 0)), ge.clear();
			}
		}
	};
}
//#endregion
//#region src/music/instrumentCompilerClient.ts
function Xo(e, { startupMs: t = 3e3, compileMs: n = 200 } = {}) {
	let r = 0, i = 0, a = !1, o = /* @__PURE__ */ new Map();
	function s(e) {
		if (!Ri(e) || e < i) throw Error("Invalid Instrument compiler generation.");
		i = e;
		for (let e of o.values()) e.cancel();
	}
	function c(c, l, u) {
		if (a || Ri(c.projectGeneration) && c.projectGeneration < i || c.signal?.aborted) return Promise.resolve(u(Vi("cancelled", "Instrument compilation was cancelled.")));
		if (!Ri(c.projectGeneration) || !zi(c.instrumentId)) return Promise.resolve(u(Vi("invalid-value", "Invalid Instrument compiler identity.")));
		c.projectGeneration > i && s(c.projectGeneration);
		let d = (l ? "source:" : "patch:") + c.instrumentId;
		o.get(d)?.cancel();
		let f = c.source;
		if (typeof f != "string" || !Bi(f)) return Promise.resolve(u(Vi("source-limit", "Instrument source is too large or invalid.")));
		if (r === 2 ** 53 - 1) throw Error("Instrument compile request IDs are exhausted.");
		let p = ++r;
		return new Promise((r) => {
			let a, s, m = !1, h, g = !1, _ = { cancel: () => v(Vi("cancelled", "Instrument compilation was cancelled.")) };
			function v(e, t) {
				g || (g = !0, clearTimeout(h), c.signal?.removeEventListener("abort", _.cancel), s?.port1.close(), m || s?.port2.close(), a?.terminate(), o.get(d) === _ && o.delete(d), r(u(e, t)));
			}
			o.set(d, _), c.signal?.addEventListener("abort", _.cancel, { once: !0 });
			function y(e, t) {
				let n = performance.now() + e, r = () => v(Vi("worker-timeout", t));
				h = setTimeout(() => {
					performance.now() >= n + 25 ? h = setTimeout(r, 50) : r();
				}, e);
			}
			y(t, "Instrument compiler did not start in time."), Wi(f).then((t) => {
				if (g) return;
				let r = {
					requestId: p,
					projectGeneration: c.projectGeneration,
					instrumentId: c.instrumentId,
					sourceDigest: t,
					compilerVersion: 6
				};
				a = e(), s = new MessageChannel(), a.onerror = () => v(Vi("worker-unavailable", "Instrument compiler Worker failed.")), a.onmessageerror = () => v(Vi("invalid-response", "Instrument compiler could not receive its port.")), s.port1.onmessageerror = () => v(Vi("invalid-response", "Instrument compiler reply could not be decoded."));
				let u = !1;
				s.port1.onmessage = ({ data: e }) => {
					if (!g) try {
						if (u) {
							if (o.get(d) !== _ || c.projectGeneration !== i) return _.cancel();
							if (l) {
								let { result: t, sourceMap: n } = Yi(e, r, f);
								v(t, n);
							} else v(Ji(e, r));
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
						v(Vi("invalid-response", "Instrument compiler returned an invalid reply."));
					}
				}, a.postMessage("connect", [s.port2]), m = !0;
			}).catch(() => v(Vi("worker-unavailable", "Instrument compiler Worker is unavailable.")));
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
function Zo(e, t, n) {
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
function Qo(e) {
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
var $o = {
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
	granular: Ka,
	modDelay: qa
};
function es(e) {
	let t = e.nodes.map(() => 0);
	for (let n of e.nodes) for (let e of n.inputs) t[e]++;
	let n = /* @__PURE__ */ new Set();
	for (let r = t.length - 1; r >= 0; r--) if (!(t[r] < 2 && !n.has(r))) {
		n.add(r);
		for (let t of e.nodes[r].inputs) n.add(t);
	}
	return n;
}
function ts(e, t, n) {
	return e === "granular" && t === "protect" ? "boolean" : e === "peaking" || e === "lowShelf" || e === "highShelf" ? "unsupported" : n ? "shared" : void 0;
}
function ns(e) {
	let t = e.replace(/\\u(?:\{([\da-fA-F]+)\}|([\da-fA-F]{4}))/g, (e, t, n) => {
		let r = Number.parseInt(t ?? n, 16);
		return r <= 1114111 ? String.fromCodePoint(r) : e;
	});
	return /^[$_\p{ID_Start}][$_\u200c\u200d\p{ID_Continue}]*$/u.test(t) ? t : void 0;
}
function rs(e, t, n) {
	let r = /[.\p{ID_Continue}]/u;
	return !r.test(e[t.start - 1] ?? "") && !r.test(e[t.end] ?? "") && vi(e.slice(t.start, t.end)) === n;
}
function is(e, t, n) {
	let r = () => {
		throw Error("Invalid Effect patch source map.");
	};
	if (!Array.isArray(e) || e.length !== n.nodes.length) return r();
	let i = es(n), a = [], o = 0;
	for (let [s, c] of n.nodes.entries()) {
		let n = e[s], l = $o[c.kind];
		if (!Gi(n, [
			"nodeId",
			"range",
			"call",
			"references",
			"arguments"
		]) || n.nodeId !== s || !xi(n.range, t) || !xi(n.call, t) || !Gi(n.arguments, l) || !Array.isArray(n.references)) return r();
		let { range: u, call: d } = n;
		if (d.start < u.start || d.end > u.end || d.end - d.start > mi.tokenLength || ns(t.slice(d.start, d.end)) !== c.kind || (c.kind === "input" ? d.start !== u.start || d.end !== u.end : t[u.end - 1] !== ")") || (o += n.references.length, o > Va.expressions)) return r();
		a.push(d);
		for (let e of n.references) {
			if (!xi(e, t) || e.end - e.start > mi.tokenLength || !ns(t.slice(e.start, e.end))) return r();
			a.push(e);
		}
		let f = c.kind === "granular" || c.kind === "modDelay", p = f ? Zo(t, d.end, u.end) : void 0;
		if (f && !p) return r();
		let m = p && new Map(p.map(({ key: e, value: t }) => [Qo(e), t])), h = d.end;
		for (let [e, o] of l.entries()) {
			let l = n.arguments[o], d = ts(c.kind, o, i.has(s)), p = c.controls[e];
			if (Gi(l, ["readOnly"])) {
				if (d ? l.readOnly !== d : l.readOnly !== "identifier" && l.readOnly !== "expression" && !(l.readOnly === "parameter" && typeof p != "number" && "param" in p) && (l.readOnly !== "default" || (c.kind !== "granular" || o !== "mix") && (c.kind !== "lp" && c.kind !== "hp" && c.kind !== "bp" || o !== "q") || p !== Ja[c.kind][e].fallback)) return r();
			} else {
				if (d || !Gi(l, ["range", "value"]) || !xi(l.range, t) || l.range.start < h || l.range.end >= u.end || l.range.end - l.range.start > mi.tokenLength + 1 || typeof l.value != "number" || l.value !== p || !rs(t, l.range, l.value)) return r();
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
function as(e, t, n) {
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
var os = [
	"kind",
	"projectGeneration",
	"requestId",
	"effectId",
	"sourceDigest",
	"compilerVersion"
], ss = (e) => e.length <= 1048576 && new TextEncoder().encode(e).byteLength <= 1048576, cs = Wi, ls = (e) => `effect:3:${e}`, us = ["identity", "result"], ds = [
	"phase",
	"code",
	"message",
	"line",
	"column",
	"endLine",
	"endColumn"
], fs = {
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
}, ps = () => {
	throw Error("Invalid Effect compiler message.");
}, ms = (e) => Ri(e) && e > 0, hs = Va.bytes + 4096, gs = hs + 49152;
function _s(e) {
	return !Gi(e, os) || e.kind !== "effect" || !ms(e.requestId) || !Ri(e.projectGeneration) || !zi(e.effectId) || e.compilerVersion !== 3 || typeof e.sourceDigest != "string" || !/^[0-9a-f]{64}$/.test(e.sourceDigest) ? ps() : e;
}
function vs(e, t) {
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
function ys(e, t) {
	return xs(e, t).result;
}
function bs(e, t, n) {
	return xs(e, t, n);
}
function xs(e, t, n) {
	if (!(e instanceof ArrayBuffer) || e.byteLength > (n === void 0 ? hs : gs)) return ps();
	let r = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(e));
	if (!Gi(r, us) && (n === void 0 || !Gi(r, [...us, "sourceMap"])) || !("sourceMap" in r) && e.byteLength > hs) return ps();
	let i = _s(r.identity);
	if (os.some((e) => i[e] !== t[e])) return ps();
	let a = r.result;
	if (Gi(a, ["ok", "ir"]) && a.ok === !0) {
		ho(a.ir);
		let e = {
			ok: !0,
			ir: a.ir
		};
		return "sourceMap" in r ? (is(r.sourceMap, n, a.ir), {
			result: e,
			sourceMap: as(i, n, r.sourceMap)
		}) : { result: e };
	}
	if ("sourceMap" in r || !Gi(a, ["ok", "diagnostic"]) || a.ok !== !1) return ps();
	let o = a.diagnostic;
	return !Gi(o, ds) || typeof o.phase != "string" || !Object.prototype.hasOwnProperty.call(fs, o.phase) || !fs[o.phase].includes(o.code) || typeof o.message != "string" || !o.message.length || o.message.length > 512 || !ms(o.line) || !ms(o.column) || !ms(o.endLine) || !ms(o.endColumn) || o.endLine < o.line || o.endLine === o.line && o.endColumn < o.column ? ps() : { result: {
		ok: !1,
		diagnostic: o
	} };
}
//#endregion
//#region src/music/effectCompilerClient.ts
var Ss = 16, Cs = () => vs("cancelled", "Effect compilation was cancelled.");
function ws(e, t) {
	let { compile: n, reset: r, dispose: i } = Ts(e, t);
	return {
		compile: n,
		reset: r,
		dispose: i
	};
}
function Ts(e, t = 3e3) {
	let n = 0, r = 0, i = !1, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	function s(e) {
		if (!Ri(e) || e < r) throw Error("Invalid Effect compiler generation.");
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
		if (i || d?.aborted || l < r) return Promise.resolve({ result: Cs() });
		if (!Ri(l) || !zi(c)) return Promise.resolve({ result: vs("invalid-response", "Invalid Effect compiler identity.") });
		if (l > r && s(l), a.get(c)?.(), typeof u != "string" || !ss(u)) return Promise.resolve({ result: vs("source-limit", "Effect source exceeds 1 MiB or is invalid.") });
		if (n === 2 ** 53 - 1) throw Error("Effect compile request IDs are exhausted.");
		let p = ++n;
		return new Promise((n) => {
			let r, i, s = !1, m = !1, h, g = () => _(Cs());
			function _(e, t) {
				m || (m = !0, clearTimeout(h), d?.removeEventListener("abort", g), a.get(c) === g && a.delete(c), i?.port1.close(), s || i?.port2.close(), r?.terminate(), n(t ? {
					result: e,
					sourceMap: t
				} : { result: e }));
			}
			let v = (e, t) => setTimeout(() => _(vs("worker-timeout", t)), e);
			a.set(c, g), d?.addEventListener("abort", g, { once: !0 }), h = v(t, "Effect compiler did not start in time."), cs(u).then((t) => {
				if (m) return;
				let n = ls(t), a = f ? void 0 : o.get(n);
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
				r = e(), r.onerror = () => _(vs("worker-unavailable", "Effect compiler Worker failed."));
				let y = () => _(vs("invalid-response", "Effect compiler returned an invalid reply."));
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
						let { result: t, sourceMap: r } = f ? bs(e, d, u) : {
							result: ys(e, d),
							sourceMap: void 0
						};
						!f && t.ok && (o.set(n, structuredClone(t)), o.size > Ss && o.delete(o.keys().next().value)), _(t, r);
					} catch {
						y();
					}
				}, r.postMessage("connect", [g.port2]), s = !0;
			}).catch(() => _(vs("worker-unavailable", "Effect compiler Worker is unavailable.")));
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
function Es(e) {
	let { compile: t, reset: n, releaseIdle: r, dispose: i } = Ds(e);
	return {
		compile: t,
		reset: n,
		releaseIdle: r,
		dispose: i
	};
}
function Ds(e) {
	let t = ks("open", e), n = Xo(t.createWorker, { startupMs: t.startupMs });
	return {
		...n,
		releaseIdle: t.releaseIdle,
		dispose: () => t.dispose(n.dispose)
	};
}
function Os(e) {
	let t = ks("open-effect", e), n = ws(t.createWorker, t.startupMs);
	return {
		...n,
		releaseIdle: t.releaseIdle,
		dispose: () => t.dispose(n.dispose)
	};
}
function ks(e, { extendBootstrapRetry: t = !1, extendedBootstrap: n = !1, source: r } = {}) {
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
var As = 500, js = .1, Ms = 1e3, Ns = 3;
function Ps(e, t, n, r) {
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
				if (t !== null && Math.abs(t - S) > Math.max(1, i.fps * js)) {
					let e = performance.now();
					if (f = f.filter((t) => e - t < Ms), f.push(e), f.length >= Ns) {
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
				if (h = performance.now() + As, clearTimeout(d), d = setTimeout(_, As), T === "tick" && (p || m)) return;
				if (T !== "tick") {
					p && (p = void 0, r.cancelPreparedStart(a, "bounds"));
					let e = p = { endFrame: _n(i, S, b).endFrame };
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
			v.cause === "seek" && !w && i.sampleSeekMode === "resume-loop" ? e.setTransport(a, T, !0) : e.setTransport(a, T), r || (clearTimeout(d), d = setTimeout(_, As));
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
var Fs = "music-raw-worklet.js", Is = 3e3;
function Ls(e) {
	return new Promise((t, n) => {
		let r = () => {
			clearTimeout(o), e.removeEventListener("abort", a);
		}, i = (e) => {
			r(), n(e);
		}, a = () => i(e.reason), o = setTimeout(() => i(/* @__PURE__ */ Error("Player AudioWorklet fallback timed out.")), Is);
		e.addEventListener("abort", a, { once: !0 }), import("./playerMusicWorkletFallback-CEcHac_y.js").then((e) => {
			r(), t(e.workletDataUrl);
		}, i);
	});
}
async function Rs(e, t) {
	t.throwIfAborted();
	let n = e.audioWorklet;
	if (!n) throw Error("Player AudioWorklet is unavailable.");
	let r = new URL(Fs, import.meta.url);
	if (r.protocol !== "file:") try {
		await n.addModule(r.href);
		return;
	} catch {
		t.throwIfAborted();
	}
	let i = await Ls(t);
	if (t.throwIfAborted(), !i) throw Error("Player AudioWorklet fallback is unavailable.");
	await n.addModule(i);
}
//#endregion
//#region src/player/playerMusicPlanningWorkerSource.ts
var zs = "\"use strict\";(()=>{var nn=Object.defineProperty;var tn=(e,n,r)=>n in e?nn(e,n,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[n]=r;var Y=(e,n,r)=>tn(e,typeof n!=\"symbol\"?n+\"\":n,r);var rn=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);function Z(e){return typeof e==\"string\"&&/^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(e)&&!rn.has(e)}var on=1;var F=Object.freeze({state:8,locals:16,stack:32,instructions:256,work:64,loopDepth:2,loopProduct:16}),sn=Object.freeze({voices:24,workPerSample:24*F.work});var an=[\"t\",\"note\",\"vel\",\"sampleRate\"],ae=Object.freeze([{name:\"sin\",arity:1,cost:4,evaluate:Math.sin},{name:\"cos\",arity:1,cost:4,evaluate:Math.cos},{name:\"abs\",arity:1,cost:1,evaluate:Math.abs},{name:\"min\",arity:2,cost:1,evaluate:Math.min},{name:\"max\",arity:2,cost:1,evaluate:Math.max},{name:\"floor\",arity:1,cost:1,evaluate:Math.floor},{name:\"ceil\",arity:1,cost:1,evaluate:Math.ceil},{name:\"sqrt\",arity:1,cost:3,evaluate:Math.sqrt},{name:\"midiToHz\",arity:1,cost:5,evaluate:e=>440*2**((e-69)/12)}]);function M(e){throw new Error(`Invalid raw program. ${e}`)}var C=(e,n,r)=>typeof e==\"number\"&&Number.isInteger(e)&&e>=n&&e<=r;function un(e){let n=e;(!n||typeof n!=\"object\"||n.version!==on||Object.keys(n).some(t=>![\"version\",\"state\",\"locals\",\"instructions\"].includes(t))||!Array.isArray(n.state)||n.state.length>F.state||!C(n.locals,0,F.locals)||!Array.isArray(n.instructions)||!C(n.instructions.length,1,F.instructions))&&M(\"Bad version or limits.\");let r=new Set;for(let t of n.state)(!t||typeof t!=\"object\"||!Z(t.name)||r.has(t.name)||!Number.isFinite(t.initial)||Object.is(t.initial,-0)||Object.keys(t).some(o=>o!==\"name\"&&o!==\"initial\"))&&M(\"Invalid state slot.\"),r.add(t.name);return n}function we(e){let n=un(e),{instructions:r}=n,t=[0],o=[0],i=0,m=0;for(let[u,f]of r.entries()){(!Array.isArray(f)||!C(f[0],0,22))&&M(\"Unknown opcode.\");let[s,a]=f,p=u+1,d=0,l=0,y=1,I=s<=5||s===19||s===20||s===21;switch((f.length!==(I?2:1)||I&&typeof a!=\"number\")&&M(\"Invalid instruction operand.\"),s){case 0:Number.isFinite(a)||M(\"Non-finite literal.\"),Object.is(a,-0)&&M(\"Non-canonical literal.\"),l=1;break;case 1:C(a,0,an.length-1)||M(\"Invalid input slot.\"),l=1;break;case 2:case 4:C(a,0,n.state.length-1)||M(\"Invalid state slot.\"),d=s===4?1:0,l=1-d;break;case 3:case 5:C(a,0,n.locals-1)||M(\"Invalid local slot.\"),d=s===5?1:0,l=1-d;break;case 11:case 12:d=l=1;break;case 21:case 20:C(a,p,r.length-1)||M(\"Jump must target a later instruction.\"),d=s===21?1:0;break;case 19:C(a,0,ae.length-1)||M(\"Unrecognized math operation.\"),d=ae[a].arity,y=ae[a].cost,l=1;break;case 22:d=1;break;default:d=2,l=1}let c=t[u],b=o[u];(c===void 0||b===void 0)&&M(\"Unreachable instruction.\"),(c<d||s===22&&c!==1)&&M(\"Stack underflow or invalid return.\");let h=c-d+l,g=b+y;if(i=Math.max(i,h),m=Math.max(m,g),(i>F.stack||m>F.work)&&M(\"Execution budget exceeded.\"),s===22)continue;let k=w=>{w>=r.length&&M(\"Missing return.\"),t[w]!==void 0&&t[w]!==h&&M(\"Branches have different stack heights.\"),t[w]=h,o[w]=Math.max(o[w]??0,g)};s!==20&&k(p),(s===20||s===21)&&k(a)}return{program:n,maxWork:m,stackSize:i}}var pt=Object.freeze({nodes:64,connections:128,depth:32,expressions:256,params:32,bytes:128*1024}),K=Object.freeze({portableNyquist:44100/2,filterQ:1e3,gain:16,softClipDrive:16}),ke=Object.freeze({nodes:4,workPerSample:128,softClipWork:8,activeNodes:80,scheduledNodes:128}),mn=60,ce=2**-126;function H(e){return e.version<4&&e.nodes[0].kind===\"raw\"}function me(e){return e.kind===\"raw\"||e.kind===\"softClip\"}function Se(e){let n=0,r=0,t=0;for(let o of e)o.kind===\"raw\"?(r++,t+=we(o.program).maxWork):o.kind===\"softClip\"&&(t+=ke.softClipWork),me(o)&&n++;return{count:n,raw:r,work:t}}var ue=class extends Error{constructor(r,t){super(r);Y(this,\"expression\",t)}};function ee(e,n){let r=`Invalid Instrument IR. ${e}`;throw n?new ue(r,n.expression):new Error(r)}function ln(e,n,r){return(!e||typeof e!=\"object\"||Array.isArray(e)||Object.keys(e).some(t=>!n.includes(t)))&&ee(`Invalid ${r}.`),e}function pn(e,n){return(typeof e!=\"number\"||!Number.isFinite(e))&&ee(`Non-finite ${n}.`),Object.is(e,-0)&&ee(`Non-canonical ${n}.`),e}function Me(e,n,r){switch(e){case\"<\":return n<r;case\"<=\":return n<=r;case\">\":return n>r;case\">=\":return n>=r;case\"===\":return n===r;case\"!==\":return n!==r}}function xe(e){let n=ln(e,[\"attack\",\"decay\",\"sustain\",\"release\"],\"ADSR\");for(let[r,t]of[[\"attack\",60],[\"decay\",60],[\"sustain\",1],[\"release\",mn]]){let o=pn(n[r],`ADSR ${r}`);(o<0||o>t)&&ee(`ADSR ${r} must be between 0 and ${t}.`)}}var ve=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];function dn(e){return e}function fn(e){return e*e}function bn(e){return e*(2-e)}function hn(e){return e<.5?2*e*e:-1+(4-2*e)*e}function yn(e){return e*e*e}function gn(e){return 1+--e*e*e}function In(e){return e<.5?4*e*e*e:(e-1)*(2*e-2)*(2*e-2)+1}function wn(e){return e===1?1:1-Math.cos(e*Math.PI/2)}function kn(e){return Math.sin(e*Math.PI/2)}function Sn(e){return e===0||e===.5||e===1?e:(1-Math.cos(Math.PI*e))/2}function Mn(e){return e===0?0:Math.pow(2,10*e-10)}function xn(e){return e===1?1:1-Math.pow(2,-10*e)}function vn(e){return e===0||e===1?e:e<.5?Math.pow(2,20*e-10)/2:(2-Math.pow(2,-20*e+10))/2}function An(e){return e**4}function En(e){return 1-(1-e)**4}function Pn(e){return e<.5?8*e**4:1-(-2*e+2)**4/2}function Rn(e){return e**5}function On(e){return 1-(1-e)**5}function Cn(e){return e<.5?16*e**5:1-(-2*e+2)**5/2}function Nn(e){return 1-Math.sqrt(Math.max(0,1-e**2))}function Tn(e){return Math.sqrt(Math.max(0,1-(e-1)**2))}function _n(e){return e<.5?(1-Math.sqrt(Math.max(0,1-(2*e)**2)))/2:(Math.sqrt(Math.max(0,1-(-2*e+2)**2))+1)/2}function Fn(e){return e===0||e===1?e:2.70158*e**3-1.70158*e**2}function $n(e){return e===0||e===1?e:1+2.70158*(e-1)**3+1.70158*(e-1)**2}function Vn(e){if(e===0||e===1)return e;let n=1.70158*1.525;return e<.5?(2*e)**2*((n+1)*2*e-n)/2:((2*e-2)**2*((n+1)*(2*e-2)+n)+2)/2}function qn(e){return e===0||e===1?e:-(2**(10*e-10))*Math.sin((10*e-10.75)*(2*Math.PI/3))}function Ln(e){return e===0||e===1?e:2**(-10*e)*Math.sin((10*e-.75)*(2*Math.PI/3))+1}function Dn(e){if(e===0||e===1)return e;let n=Math.sin((20*e-11.125)*(2*Math.PI/4.5));return e<.5?-(2**(20*e-10)*n)/2:2**(-20*e+10)*n/2+1}function ne(e){if(e===0||e===1)return e;let n=7.5625,r=2.75;return e<1/r?n*e*e:e<2/r?n*(e-1.5/r)**2+.75:e<2.5/r?n*(e-2.25/r)**2+.9375:n*(e-2.625/r)**2+.984375}function Un(e){return e===0||e===1?e:1-ne(1-e)}function zn(e){return e===0||e===1?e:e<.5?(1-ne(1-2*e))/2:(1+ne(2*e-1))/2}function jn(e){return e*e*(3-2*e)}function Wn(e){return e**3*(e*(e*6-15)+10)}var Bn={linear:dn,quadIn:fn,quadOut:bn,quadInOut:hn,cubicIn:yn,cubicOut:gn,cubicInOut:In,quartIn:An,quartOut:En,quartInOut:Pn,quintIn:Rn,quintOut:On,quintInOut:Cn,sineIn:wn,sineOut:kn,sineInOut:Sn,expoIn:Mn,expoOut:xn,expoInOut:vn,circIn:Nn,circOut:Tn,circInOut:_n,backIn:Fn,backOut:$n,backInOut:Vn,elasticIn:qn,elasticOut:Ln,elasticInOut:Dn,bounceIn:Un,bounceOut:ne,bounceInOut:zn,smoothStep:jn,smootherStep:Wn};function Zn(e,n){let[r=0,t=0,o=1,i=1]=n,m=pe(e),u=m;for(let a=0;a<8;a+=1){let p=le(u,0,r,o,1)-m,d=Kn(u,0,r,o,1);if(Math.abs(p)<1e-5||Math.abs(d)<1e-5)break;u=pe(u-p/d)}let f=0,s=1;for(let a=0;a<12;a+=1){let p=le(u,0,r,o,1);if(Math.abs(p-m)<1e-5)break;p<m?f=u:s=u,u=(f+s)/2}return le(u,0,t,i,1)}function Ae(e,n,r){let t=pe(n);return e===\"step\"?0:e===\"bezier\"?Zn(t,r??[.25,.1,.25,1]):Bn[e]?.(t)??t}function le(e,n,r,t,o){let i=1-e;return i**3*n+3*i**2*e*r+3*i*e**2*t+e**3*o}function Kn(e,n,r,t,o){let i=1-e;return 3*i**2*(r-n)+6*i*e*(t-r)+3*e**2*(o-t)}function pe(e){return Math.max(0,Math.min(1,e))}var gt=2**31-1;var Hn=[...ve,\"bezier\"],It=new Set(Hn);var Gn=[.25,.1,.25,1];function D(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function te(e,n,r){if(e!==\"bezier\")return Ae(e,n);if(n<=0)return 0;if(n>=1)return 1;let[t,o,i,m]=r??Gn;if(t===o&&i===m)return n;let u=0,f=1,s=n;for(let a=0;a<8;a++){let p=D(s,t,i);if(p===n)return D(s,o,m);p<n?u=s:f=s;let d=1-s,l=3*(d*d*t+2*d*s*(i-t)+s*s*(1-i));if(l<=1e-4)break;let y=(p-n)/l;if(Math.abs(y)<=1e-13)return D(s-y,o,m);let I=s-y;if(I<=u||I>=f)break;s=I}for(let a=0;a<46;a++){let p=(u+f)*.5,d=D(p,t,i);if(d===n)return D(p,o,m);d<n?u=p:f=p}return D((u+f)*.5,o,m)}function U(e,n){let r=0,t=e.length;for(;r<t;){let o=r+t>>>1;e[o].frame<=n?r=o+1:t=o}return r}function re(e,n){if(!e.length)return;let r=U(e,n);if(!r)return e[0].value;let t=e[r-1],o=e[r];if(!o||t.easing===\"step\"||n===t.frame)return t.value;let i=(n-t.frame)/(o.frame-t.frame),m=t.easing===\"linear\"?i:te(t.easing,i,t.bezier);return t.value*(1-m)+o.value*m}function G(e,n){return Math.max(e.min??-1/0,Math.min(e.max??1/0,n??e.default))}var de={names:[],varying:[],nonlinear:[],conditional:[]},Ee=new WeakMap,Pe=new WeakMap,X=e=>[...new Set(e.flat())];function z(e){let n=Ee.get(e);if(n)return n;let r;switch(e.kind){case\"number\":case\"note\":case\"vel\":return de;case\"param\":r={...de,names:[e.name],varying:[e.name]};break;case\"midiToHz\":{let t=z(e.input);r={...t,nonlinear:t.varying};break}case\"compare\":case\"select\":{let t=e.kind===\"compare\"?[e.left,e.right]:[e.condition,e.whenTrue,e.whenFalse],o=X(t.map(i=>z(i).names));r={...de,names:o,conditional:o};break}default:{let t=z(e.left),o=z(e.right),i=X([t.names,o.names]),m=X([t.varying,o.varying]),u=e.kind===\"mul\"&&t.varying.length&&o.varying.length||e.kind===\"div\"&&o.varying.length?m:X([t.nonlinear,o.nonlinear]);r={names:i,varying:m,nonlinear:u,conditional:X([t.conditional,o.conditional])}}}return Ee.set(e,r),r}function oe(e){return z(e).names}function Re(e){let n=Pe.get(e);if(n)return n;let r=new Set,t=new Map,o=new Set,i=new Set;function m(s,a){let{names:p,nonlinear:d,conditional:l}=z(s);for(let y of p)r.add(y);if(a)for(let y of p)t.set(y,a);for(let y of d)i.add(y);for(let y of l)o.add(y)}function u(s,a){m(s.kind===\"value\"?s.value:s.scale,a)}for(let s of e.nodes)switch(s.kind){case\"osc\":s.frequency.kind===\"sweep\"?(m(s.frequency.from,\"Pitch sweep endpoints cannot be animated.\"),m(s.frequency.to,\"Pitch sweep endpoints cannot be animated.\")):m(s.frequency,\"Oscillator pitch cannot be animated.\");break;case\"gain\":u(s.level);break;case\"softClip\":m(s.drive,\"Instrument softClip drive cannot be keyframed.\");break;case\"lp\":case\"hp\":case\"bp\":u(s.cutoff,s.cutoff.kind===\"envelope\"?\"A filter cutoff with ADSR cannot be animated.\":void 0),m(s.q,\"Filter Q cannot be animated.\");break}let f=Object.fromEntries(e.params.map(({name:s})=>{let a=H(e)?\"Raw patches cannot read declared parameters.\":t.get(s)??(o.has(s)?\"Parameters used in select() or a comparison cannot be keyframed.\":i.has(s)?\"An automated control requires a linear expression of its parameters.\":r.has(s)?void 0:\"This parameter does not control the patch.\");return[s,a?{supported:!1,reason:a}:{supported:!0}]}));return Pe.set(e,f),f}function fe(e,n){return .8*(n?Math.min(1,.002*Math.max(20,e)):2e-4)}function Oe(e,n){return e>=0&&e<=n}function Ce(e,n){let r=[0],t=[[0,e.length-1]];for(;t.length;){let[o,i]=t.pop(),m=e[o],u=e[i],f=1,s=0;for(let a=o+1;a<i;a++){let p=e[a],d=ie(m,u,a-o,i-o);if(Oe(p,n.max)&&!Oe(d,n.max)){s=a;break}let l=Math.abs(d-p)/fe(p,n.frequency);l>f&&(s=a,f=l)}s?t.push([s,i],[o,s]):r.push(i)}return r}function ie(e,n,r,t){if(e===n||r===0)return e;if(r===t)return n;let o=r/t;return e*(1-o)+n*o}function Xn(e,n,r){if(e===\"sineInOut\")return Math.PI**2/2;if(e===\"sineIn\"||e===\"sineOut\")return(Math.PI/2)**2;if(e===\"smoothStep\")return 6;if(e===\"smootherStep\")return 15;if(e===\"backInOut\")return 80;if(e===\"backIn\"||e===\"backOut\")return 20;if(e===\"elasticInOut\"&&n>0&&r<1&&(r<=.5||n>=.5)){let t=20*Math.LN2,o=40*Math.PI/4.5;return(t*t+o*o)*2**(r<=.5?20*r-11:9-20*n)}if(e===\"bounceOut\"&&[1/2.75,2/2.75,2.5/2.75].every(t=>r<=t||n>=t))return 15.125}function be(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function Ne(e,n,r){let t=1-e;return 3*(t*t*n+2*t*e*(r-n)+e*e*(1-r))}function Te(e,n,r,t){if(e===0||e===1)return e;let o=e+(t?1e-14:-1e-14),i=0,m=1;for(let u=0;u<44;u++){let f=(i+m)*.5;be(f,n,r)<o?i=f:m=f}return t?m:i}function _e(e,n,r,t){let o=(n-e)/3,i=be(e,r,t),m=be(n,r,t);return[i,i+o*Ne(e,r,t),m-o*Ne(n,r,t),m]}function Fe(e,n,r,t,o,i,m){let u=n.frame-e.frame,f=(r-e.frame)/u,s=(t-e.frame)/u;if(s-f<1e-8)return!1;let a=n.value-e.value,p=te(e.easing,f,e.bezier),d=te(e.easing,s,e.bezier),l,y,I;if(e.easing===\"bezier\"){let[w,E,R,x]=e.bezier??[.25,.1,.25,1],S=Te(f,w,R,!1),v=Te(s,w,R,!0),P=_e(S,v,w,R),N=_e(S,v,E,x),T=(d-p)/(s-f);I=Math.max(...N.map((Q,L)=>Math.abs(Q-(p+(P[L]-f)*T))))+1e-13*(1+Math.abs(T)),l=Math.min(...N),y=Math.max(...N)}else{let w=Xn(e.easing,f,s);if(w===void 0)return!1;I=w*(s-f)**2/8,l=Math.min(p,d)-I,y=Math.max(p,d)+I}let c=e.value+a*l,b=e.value+a*y,h=Math.min(c,b),g=Math.max(c,b),k=(1+Math.abs(e.value)+Math.abs(n.value))*1e-10;return h-k>=Math.max(0,o.min??-1/0)&&g+k<=Math.min(i,o.max??1/0)&&I*Math.abs(a)+k<=fe(h,m)}var Qn=4*1024*1024,$e=16384,$=new Map,V=new Map,Ve=new WeakMap,he=0,ye=0,Yn=0;function j(e){let n=Ve.get(e);return n===void 0&&Ve.set(e,n=++Yn),n}function qe(e){return e.offsets.byteLength+e.levels.byteLength+(e.outside?.byteLength??0)+128}function Le(e,n,r,t,o,i){let m=e&&$.get(e);if(m)return $.delete(e),$.set(e,m),m;let u;if(i?.())u={offsets:Uint16Array.of(0,r-n),levels:Float64Array.of(t(n),t(r))};else{let s=Float64Array.from({length:r-n+1},(p,d)=>t(n+d)),a=Ce(s,o);u={offsets:Uint16Array.from(a),levels:Float64Array.from(a,p=>s[p]),...s.some(p=>p<0||p>o.max)?{outside:s}:{}}}if(!e)return u;let f=qe(u);for(;he+f>Qn&&$.size;){let[s,a]=$.entries().next().value;he-=qe(a),$.delete(s)}return $.set(e,u),he+=f,u}var De=1024;var et=4096;function ze(e){return new Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`)}function je(e,n,r){return r?Math.min(et,De+256*Math.max(0,Math.ceil(e/n)-1)):De}function ge(e){return e.easing!==\"linear\"&&e.easing!==\"step\"}function We(e,n,r){return!!(e&&Object.values(e).some(t=>t.some((o,i)=>ge(o)&&o.frame<r-1&&t[i+1]?.frame>n)))}function Be(e,n,r){if(!n)return;let t=Re(e),o=Object.entries(n).filter(([i])=>{let m=t[i];if(!m)return!1;if(m.supported)return!0;let u=`Instrument parameter \"${i}\" cannot be animated. ${m.reason}`;if(!r)throw new Error(u);return r(u),!1});return o.length===Object.keys(n).length?n:o.length?Object.fromEntries(o):void 0}function Ze(e,n,r,t){for(let o of[r.min,r.max]){if(o===void 0||o<=Math.min(e.value,n.value)||o>=Math.max(e.value,n.value))continue;let i=Math.max(Math.abs(e.value),Math.abs(n.value)),m=(o/i-e.value/i)/(n.value/i-e.value/i),u=e.frame+m*(n.frame-e.frame);t(Math.floor(u)),t(Math.ceil(u))}}function Ke(e,n,r,t,o,i,m,u){let f=oe(e).filter(p=>n[p]);if(!f.length)return;if(f.some(p=>n[p].some((d,l,y)=>ge(d)&&d.frame<o-1&&y[l+1]?.frame>t))){let p=u.cacheKey===void 0?void 0:`${j(n)}:${j(e)}:${u.cacheKey}`;if(u.unitScale===void 0||f.length!==1)return Ue(f,n,r,t,o,i,m,u,p);let d=f[0],l=`${j(n[d])}:${j(r.get(d))}:${u.sampleRate}:${u.max}:${u.frequency}:${u.unitScale}:${t}:${o}`,y=V.get(l);if(y){if(y.length>m)throw ze(m);return V.delete(l),V.set(l,y),y}let I=Ue(f,n,r,t,o,i,m,u,p);for(;ye+I.length>$e&&V.size;){let[c,b]=V.entries().next().value;ye-=b.length,V.delete(c)}return I.length<=$e&&(V.set(l,I),ye+=I.length),I}let s=new Map;function a(p,d=\"ramp\"){if(!(p<t||p>=o)&&((d===\"set\"||!s.has(p))&&s.set(p,d),s.size>m))throw new Error(\"Instrument automation exceeds the event limit for one voice.\")}a(t,\"set\"),a(o-1);for(let p of f){let d=n[p];for(let l=Math.max(0,U(d,t)-1);l<d.length;l++){let y=d[l],I=d[l+1];if(y.frame>=o||(a(y.frame),!I))break;y.easing===\"step\"?(a(I.frame-1),a(I.frame,\"set\")):Ze(y,I,r.get(p),a)}}return[...s].sort(([p],[d])=>p-d).map(([p,d])=>({sample:p,kind:d,level:u.validate(i(p))}))}function Ue(e,n,r,t,o,i,m,u,f){let s=new Map;function a(b,h=\"ramp\"){(!s.has(b)||h===\"set\")&&s.set(b,h)}for(let b of e){let h=n[b],g=Math.max(0,U(h,t)-1);for(let k=g;k<h.length;k++){let w=h[k],E=h[k+1];if(a(w.frame,h[k-1]?.easing===\"step\"?\"set\":\"ramp\"),w.frame>=o||!E)break;w.easing===\"step\"?a(E.frame-1):w.easing===\"linear\"&&Ze(w,E,r.get(b),a)}}let p=[...s.keys()].sort((b,h)=>b-h),d=new Map,l=u.unitScale===void 0||e.length!==1?void 0:{track:n[e[0]],declaration:r.get(e[0]),scale:u.unitScale},y=Math.max(1,Math.min(1024,Math.round(u.sampleRate*512/48e3))),I=0;function c(b,h,g=\"ramp\"){if(b<t||b>=o)return;if((!d.get(b)||g===\"set\")&&d.set(b,{sample:b,level:u.validate(h),kind:b===t?\"set\":g}),d.size>m)throw ze(m)}t<p[0]&&c(t,i(t)),o-1>p[p.length-1]&&c(o-1,i(o-1));for(let b=0;b<p.length;b++){let h=p[b],g=p[b+1];if(h>=o)break;if(c(h,i(h),s.get(h)),g===void 0||g<=t)continue;let k=Math.max(t,h),w=Math.min(o-1,g);if(s.get(g)===\"set\"){c(k,i(k));continue}if(!e.some(S=>{let v=n[S],P=U(v,h);return P>0&&P<v.length&&ge(v[P-1])})){c(k,i(k)),c(w,i(w));continue}let R=h+Math.floor((k-h)/y)*y,x=l?U(l.track,h):0;for(let S=R;S<g&&S<=w;S+=y){let v=Math.min(g,S+y);if((I+=v-S+1)>u.sampleRate*64)throw new Error(\"Instrument automation exceeds the per-voice sample planning budget.\");let P;if(l&&x>0&&x<l.track.length){let A=l.track[x-1],_=l.track[x],W=`unit:${j(l.track)}:${j(l.declaration)}:${u.sampleRate}:${u.max}:${u.frequency}:${S}:${v}`;P=Le(W,S,v,B=>G(l.declaration,re(l.track,B)),u,()=>Fe(A,_,S,v,l.declaration,u.max,u.frequency)),P.outside&&(P=void 0)}let{offsets:N,levels:T,outside:Q}=P??Le(f===void 0?void 0:`${f}:${S}:${v}`,S,v,i,u),L=P?l.scale:1;if(Q)for(let A=Math.max(t,S);A<=Math.min(o-1,v);A++)u.validate(Q[A-S]);for(let A=1;A<N.length;A++){let _=N[A-1],W=N[A],B=Math.max(k-S,_),se=Math.min(w-S,W);B>se||(c(S+B,ie(T[A-1]*L,T[A]*L,B-_,W-_)),c(S+se,ie(T[A-1]*L,T[A]*L,se-_,W-_)))}}}return c(t,d.get(t)?.level??i(t),\"set\"),c(o-1,d.get(o-1)?.level??i(o-1)),[...d.values()].sort((b,h)=>b.sample-h.sample)}function He(e,n,r,t){return n?G(e,re(n,r)):t}var Ge=new WeakMap;function q(e){let n=Ge.get(e);if(n!==void 0)return n;let r=0;return e.kind===\"note\"?r=1:e.kind===\"vel\"?r=2:e.kind===\"midiToHz\"?r=q(e.input):e.kind===\"select\"?r=q(e.condition)|q(e.whenTrue)|q(e.whenFalse):\"left\"in e&&(r=q(e.left)|q(e.right)),Ge.set(e,r),r}function O(e,n,r,t){if(!Number.isFinite(e)||e<n||e>r)throw new Error(`Instrument ${t} must be between ${n} and ${r}.`);return e}function Xe(e){if(!Number.isSafeInteger(e)||e<=0||e>Number.MAX_SAFE_INTEGER/60)throw new Error(\"Invalid Instrument sample rate.\")}function nt(e,n){return xe(e),Xe(n),{attackSamples:Math.round(e.attack*n),decaySamples:Math.round(e.decay*n),sustain:e.sustain,releaseSamples:Math.round(e.release*n)}}function Je(e,n){if(e.oneShot!==void 0)return{releaseSamples:0,oneShotSamples:Math.max(1,Math.round(e.oneShot*n))};if(e.releaseFade!==void 0){let t=Math.max(1,Math.round(e.releaseFade*n));return{releaseSamples:t,releaseFadeSamples:t}}let r=0;for(let t of e.nodes){let o=t.kind===\"gain\"?t.level:t.kind===\"lp\"||t.kind===\"hp\"||t.kind===\"bp\"?t.cutoff:void 0;o?.kind===\"envelope\"&&(r=Math.max(r,o.adsr.release))}return{releaseSamples:Math.round(r*n)}}function Qe(e,n,r,t){if(t.oneShotSamples!==void 0){let m=e+Math.min(t.oneShotSamples,r-e);return{offSample:m,endSample:m,boundaryFade:!0}}let o=Math.min(r,n),i=o+Math.min(r-o,t.releaseSamples);return{offSample:o,endSample:i,boundaryFade:i===r}}function Ye(e,{note:n,velocity:r,sampleRate:t,parameterValues:o,automation:i}){if(!Number.isInteger(n)||!Number.isInteger(r))throw new Error(\"Instrument note and velocity must be MIDI integers.\");O(n,0,127,\"note\"),O(r,0,127,\"velocity\"),Xe(t);let m=t/2,u=r/127,f=new Map(e.params.map(c=>[c.name,G(c,o?.[c.name])])),s=new Map(i?e.params.map(c=>[c.name,c]):[]),a=i&&We(i.tracks,i.start,i.end),p=i?je(i.end-i.start,t,!!a):0,d=0;function l(c,b){let h;switch(c.kind){case\"number\":h=c.value;break;case\"note\":h=n;break;case\"vel\":h=u;break;case\"param\":{let g=f.get(c.name)??NaN;h=b===void 0||!i?g:He(s.get(c.name),i.tracks[c.name],b,g);break}case\"midiToHz\":h=440*2**((l(c.input,b)-69)/12);break;case\"compare\":h=Number(Me(c.operator,l(c.left,b),l(c.right,b)));break;case\"select\":h=l(l(c.condition,b)===0?c.whenFalse:c.whenTrue,b);break;case\"add\":h=l(c.left,b)+l(c.right,b);break;case\"sub\":h=l(c.left,b)-l(c.right,b);break;case\"mul\":h=l(c.left,b)*l(c.right,b);break;case\"div\":h=l(c.left,b)/l(c.right,b);break}if(!Number.isFinite(h))throw new Error(`Instrument ${c.kind} expression produced a non-finite value.`);return h}function y(c,b,h){let g=c.kind===\"value\"?c.value:c.scale,k=g.kind===\"param\"?1:h===\"gain\"&&g.kind===\"mul\"&&(g.left.kind===\"param\"&&g.right.kind===\"vel\"||g.right.kind===\"param\"&&g.left.kind===\"vel\")?u:void 0,w=a?q(g):0,E=a&&i?JSON.stringify([t,b,w&1?n:0,w&2?r:0,oe(g).filter(x=>!i.tracks[x]).map(x=>f.get(x))]):void 0,R=i&&Ke(g,i.tracks,s,i.start,i.end,x=>l(g,x),p-d,{sampleRate:t,max:b,cacheKey:E,unitScale:k,frequency:h===\"filter cutoff\",validate:x=>O(x,0,b,h)});return d+=R?.length??0,{value:R?.[0].level??O(l(g),0,b,h),...c.kind===\"envelope\"?{envelope:nt(c.adsr,t)}:{},...R?{automation:R}:{}}}let I=e.nodes.map(c=>{switch(c.kind){case\"osc\":{let{id:b,wave:h,frequency:g}=c;if(g.kind!==\"sweep\")return{id:b,kind:\"osc\",wave:h,frequency:O(l(g),0,m,\"oscillator frequency\")};let k=Math.min(m,K.portableNyquist),w=O(l(g.from),0,k,\"pitch sweep frequency\"),E=O(l(g.to),0,k,\"pitch sweep frequency\");if(g.curve===\"exponential\"&&(w<ce||E<ce))throw new Error(\"Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.\");return{id:b,kind:\"osc\",wave:h,frequency:w,sweep:{target:E,samples:Math.max(1,Math.round(g.seconds*t)),curve:g.curve}}}case\"lp\":case\"hp\":case\"bp\":return{...c,cutoff:y(c.cutoff,m,\"filter cutoff\"),q:O(l(c.q),0,K.filterQ,\"filter Q\")};case\"gain\":return{...c,level:y(c.level,K.gain,\"gain\")};case\"softClip\":return{...c,drive:O(l(c.drive),0,K.softClipDrive,\"softClip drive\")};case\"mix\":case\"noise\":return c;case\"raw\":{if(c.oneShot===void 0)return c;let{id:b,kind:h,program:g}=c;return{id:b,kind:h,program:g,oneShotSamples:Math.max(1,Math.round(c.oneShot*t))}}}});return{sampleRate:t,nodes:I,output:e.output,connections:e.connections,...d?{automationEvents:d}:{},...a?{nonlinearAutomation:!0}:{}}}var tt=Object.freeze({eventsPerVisit:32,bytesPerVisit:4096,eventsPerSecond:240,pendingPerPlacement:8,pendingMilliseconds:150,liveVoices:8});var Zt=2**31-1;var Kt=1024*1024;var Ht=1024*1024;var tr=Object.freeze({active:32,retiring:8});var ir=Object.freeze({generation:0,anchor:null});function en(e,n){let{identity:r,startSample:t,offSample:o,hardEndSample:i,note:m,velocity:u}=n;if(![t,o,i].every(I=>Number.isSafeInteger(I)&&I>=0)||t>=o||o>i)throw new Error(\"Invalid Instrument note interval.\");let f=Je(e,n.sampleRate),s=Qe(t,o,i,f),a=Be(e,n.automationTracks,n.onUnsupportedAutomation),p=Ye(e,{...n,automation:a&&{tracks:a,start:t,end:s.endSample}}),d=e.nodes.some(me)?Se(e.nodes):void 0,l=H(e),y=l?d.work:null;return{identity:r,startSample:t,...s,rawWork:y,note:m,velocity:u,...f,plan:p,...d&&!l?{worklets:d}:{}}}var J=new Map,Ie=globalThis;Ie.onmessage=({data:{id:e,programId:n,program:r,input:t}})=>{r&&(J.size===32&&J.delete(J.keys().next().value),J.set(n,r));try{let f=function(a){let{automation:p,...d}=a;if(!p)return a;let l=Float64Array.from(p,c=>c.sample),y=Float64Array.from(p,c=>c.level),I=Uint8Array.from(p,c=>+(c.kind===\"ramp\"));return u.push(l.buffer,y.buffer,I.buffer),{...d,packedAutomation:{samples:l,levels:y,ramp:I}}};var o=f;let i=J.get(n);if(!i)throw new Error(\"Instrument curve program is unavailable.\");let m=en(i.ir,{...t,automationTracks:i.automationTracks}),u=[],s=m.plan.nodes.map(a=>a.kind===\"gain\"?{...a,level:f(a.level)}:a.kind===\"lp\"||a.kind===\"hp\"||a.kind===\"bp\"?{...a,cutoff:f(a.cutoff)}:a);Ie.postMessage({id:e,voice:{...m,plan:{...m.plan,nodes:s}}},u)}catch(i){Ie.postMessage({id:e,error:i instanceof Error?i.message:\"Invalid Instrument automation.\"})}};})();\n", Bs = "\"use strict\";(()=>{var h=Object.freeze({inputBytes:33554432,workingBytes:138412032,seconds:30,concurrentDecodes:2,minRate:8e3,maxRate:96e3});var ae=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);var B=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];var le=2**31-1;var K=[...B,\"bezier\"],pe=new Set(K);var we=2**31-1;var he=1024*1024;var Se=1024*1024;var U=1200;var V=\"bandlimited-v1\",l=32,p=l/2,S=1024,L=(S+1)*l,m=3.141592653589793,G=.6931471805599453,$=Object.freeze({retainedBytes:64*1024**2,entryBytes:24*1024**2,concurrentJobs:2,pitchCents:U});function v(e){return Number.isInteger(e)&&e>=0&&e<=127}function X({rootNote:e,cents:n}){if(!v(e)||!Number.isInteger(n)||Math.abs(n)>$.pitchCents)throw new RangeError(\"Invalid Sample tuning.\")}function Y(e,n){if(X(e),!v(n))return;let t=100*(n-e.rootNote)+e.cents;if(Math.abs(t)>$.pitchCents)return;let a=t/100/12,s=Math.floor(a),o=(a-s)*G,r=1,i=1;for(let u=1;u<=18;u++)i*=o/u,r+=i;return s===-1&&(r*=.5),s===1&&(r*=2),Math.fround(r)}function J(e){let n=new DataView(new ArrayBuffer(4));return n.setFloat32(0,e),n.getUint32(0)}function Q(e,n){if(typeof e.revision!=\"string\"||!e.revision||!Number.isSafeInteger(e.sampleRate)||e.sampleRate<h.minRate||e.sampleRate>h.maxRate||e.channels!==1&&e.channels!==2||!Number.isSafeInteger(e.frames)||e.frames<1||e.frames>h.seconds*e.sampleRate)throw new RangeError(\"Invalid decoded Sample shape.\");if(n.order!==\"forward-decoded\"||!Number.isSafeInteger(n.startFrame)||!Number.isSafeInteger(n.endFrame)||n.startFrame<0||n.endFrame<=n.startFrame||n.endFrame>e.frames)throw new RangeError(\"Invalid Sample trim on the decoded frame grid.\")}function Z(e,n,t){return{startFrame:Math.floor(n*e)-p+1,endFrame:Math.floor((t-1)*e)+p+1}}function ee(e,n,t,a){let s=Math.max(0,n+e.startFrame),o=Math.min(t,n+e.endFrame);return a?{startFrame:t-o,endFrame:t-s}:{startFrame:s,endFrame:o}}function ne(e,n,t,a,s){if(Q(e,n),t!==\"forward\"&&t!==\"reverse\")throw new RangeError(\"Invalid Sample direction.\");let o=Y(a,s);if(o===void 0)return;let r=t===\"forward\"?{startInPlaybackOrder:n.startFrame,endInPlaybackOrder:n.endFrame}:{startInPlaybackOrder:e.frames-n.endFrame,endInPlaybackOrder:e.frames-n.startFrame},i=Math.ceil((n.endFrame-n.startFrame)/o),u=Float32Array.BYTES_PER_ELEMENT*e.channels*i,f=Z(o,0,i),c=ee(f,r.startInPlaybackOrder,e.frames,t===\"reverse\"),E=Float32Array.BYTES_PER_ELEMENT*(c.endFrame-c.startFrame)*e.channels,y=Float32Array.BYTES_PER_ELEMENT*(f.endFrame-f.startFrame),g=Float64Array.BYTES_PER_ELEMENT*L;return{key:JSON.stringify([V,e.revision,e.sampleRate,e.channels,e.frames,r.startInPlaybackOrder,r.endInPlaybackOrder,t,J(o)]),recipe:{source:{...e},forwardTrim:{...n},direction:t,tuning:{...a},note:s},playbackTrim:r,inputWindow:c,step:o,outputFrames:i,outputBytes:u,workingBytes:E+y+g+2*u}}function A(e){let n=e-Math.round(e/(2*m))*2*m;n>m/2&&(n=m-n),n<-m/2&&(n=-m-n);let t=n,a=n;for(let s=1;s<=12;s++)a*=-n*n/(2*s*(2*s+1)),t+=a;return t}var _,C;function te(e){if(e<.5||e>2||Math.fround(e)!==e)throw new RangeError(\"Invalid bandlimited Sample step.\");let n=.92*Math.min(1,1/e),t=_??(_=new Float64Array(L));if(C===n)return t;for(let a=0;a<=S;a++){let s=a*l,o=0;for(let r=0;r<l;r++){let i=r-p+1-a/S,u=m*(n*i),f=.42+.5*A(m*(i/p)+m/2)+.08*A(2*m*(i/p)+m/2),c=n*(u===0?1:A(u)/u)*f;t[s+r]=c,o+=c}for(let r=0;r<l;r++)t[s+r]/=o}return C=n,t}function O(e,n){if(!e?.source||!e.forwardTrim||!e.tuning)throw new RangeError(\"Missing bandlimited Sample recipe.\");let{source:t,forwardTrim:a,direction:s,tuning:o,note:r}=e,i=ne(t,a,s,o,r);if(i===void 0||i.key!==n)throw new RangeError(\"Invalid bandlimited Sample plan key.\");return i}function D(e,n,t){return re(e,n,t,void 0,!0)}function re(e,n,t,a,s){let o=O(n?.recipe,t);if(n.key!==t)throw new RangeError(\"Invalid bandlimited Sample plan key.\");if(n.outputFrames!==o.outputFrames||n.outputBytes!==o.outputBytes||n.workingBytes!==o.workingBytes||n.step!==o.step||n.playbackTrim.startInPlaybackOrder!==o.playbackTrim.startInPlaybackOrder||n.playbackTrim.endInPlaybackOrder!==o.playbackTrim.endInPlaybackOrder||n.inputWindow.startFrame!==o.inputWindow.startFrame||n.inputWindow.endFrame!==o.inputWindow.endFrame)throw new RangeError(\"Inconsistent bandlimited Sample plan.\");let{startFrame:r,endFrame:i}=a??{startFrame:0,endFrame:o.outputFrames};if(!Number.isSafeInteger(r)||!Number.isSafeInteger(i)||r<0||i<r||i>n.outputFrames)throw new RangeError(\"Invalid bandlimited output frame range.\");let{source:u,direction:f}=o.recipe,c=s?o.inputWindow.startFrame:0,E=s?o.inputWindow.endFrame:u.frames;if(!Array.isArray(e)||e.length!==u.channels||e.some(I=>!(I instanceof Float32Array)||I.length!==E-c))throw new RangeError(\"Sample PCM does not match the planned decoded shape.\");if(r===i)return e.map(()=>new Float32Array(0));let{step:y,playbackTrim:g}=o,z=te(y),b=Z(y,r,i),k=new Float32Array(b.endFrame-b.startFrame),x=g.startInPlaybackOrder+b.startFrame,M=Math.max(0,x),F=Math.min(u.frames,g.startInPlaybackOrder+b.endFrame);return e.map(I=>{if(f===\"forward\")k.set(I.subarray(M-c,F-c),M-x);else for(let d=M;d<F;d++)k[d-x]=I[u.frames-1-d-c];let R=new Float32Array(i-r);for(let d=r;d<i;d++){let P=d*y,T=Math.floor(P),q=Math.round((P-T)*S)*l,H=T-p+1-b.startFrame,N=0;for(let w=0;w<l;w++)N+=k[H+w]*z[q+w];R[d-r]=N}return R})}self.onmessage=({data:e})=>{let n=e?.id,t=e?.key,a,s=[];try{if(e.kind!==\"derive\"||!Number.isSafeInteger(n)||n<1||typeof t!=\"string\")throw new Error(\"Invalid Sample Worker request.\");let o=O(e.recipe,t),r=D(e.pcm,o,t);for(let i of r)for(let u=0;u<i.length;u++)if(!Number.isFinite(i[u]))throw new Error(\"Invalid Sample Worker PCM.\");s=r.map(i=>i.buffer),a={kind:\"ready\",id:n,key:t,pcm:r}}catch{a={kind:\"failed\",id:n,key:t}}self.postMessage(a,{transfer:s})};})();\n", Vs = 3, Hs = 3e3;
function Us(e) {
	return e.aborted ? Promise.resolve(void 0) : new Promise((t) => {
		let n = (n) => {
			clearTimeout(i), e.removeEventListener("abort", r), t(n);
		}, r = () => n(), i = setTimeout(r, Hs);
		e.addEventListener("abort", r, { once: !0 }), import("./playerMusicFallbackAssets-B6ud9Xlc.js").then((e) => n(e.compilerHtml), r);
	});
}
function Ws(e) {
	return new URL(e, import.meta.url).href;
}
function Gs(e, t) {
	let n = Ws(t);
	return e && e !== n ? [e, n] : [n];
}
function Ks(e, t, n, r) {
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
		for (let e of Gs(r, "music-compiler.html")) {
			let t = await u({ source: { url: e } });
			if (t || i.signal.aborted) return t;
		}
		let e = await Us(i.signal);
		return e ? u({ source: { srcdoc: e } }) : void 0;
	}
	async function f() {
		return c || (!l && o < Vs && (o++, l = d().catch(() => void 0).finally(() => {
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
function qs(e) {
	return Ks(Es, {
		instrumentId: "macroflush-compiler-probe",
		projectGeneration: 0,
		source: "return voice(() => osc('sine', 440));"
	}, (e) => Vi(e, e === "cancelled" ? "Instrument compilation was cancelled." : "Player Instrument compiler is unavailable."), e);
}
function Js(e) {
	return Ks(Os, {
		effectId: "macroflush-effect-probe",
		projectGeneration: 0,
		source: "return effect(({ input }) => input);"
	}, (e) => vs(e, e === "cancelled" ? "Effect compilation was cancelled." : "Player Effect compiler is unavailable."), e);
}
function Ys() {
	let e = new URL(import.meta.url).origin;
	if (e !== "null" && e === location.origin) return Ft();
	let t = URL.createObjectURL(new Blob([Bs], { type: "text/javascript" }));
	try {
		return new Worker(t);
	} finally {
		URL.revokeObjectURL(t);
	}
}
function Xs({ compilerUrl: e, clock: t = "follower", onClockMismatch: n = () => {}, interpolationIds: r, effects: i = !1 }) {
	let a = 48e3, o = qs(e), s = new AbortController(), c = r?.size ? Gt({ spawn: Ys }) : void 0, l = new URL(import.meta.url).origin === location.origin ? void 0 : zs, u = Yo({
		compiler: o,
		...i && { effectCompiler: Js(e) },
		preferredSampleRate: a,
		masterGain: !0,
		...c && r && {
			samplePreparationScope: c,
			editorSampleInterpolation: { enabledInstrumentIds: r }
		},
		loadWorklet: (e) => Rs(e, s.signal),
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
	}), d = Ps(u, t, n, c ? u : void 0), f = () => d.setVisible(document.visibilityState !== "hidden");
	return document.addEventListener("visibilitychange", f), f(), {
		...d,
		setRoot(e, t, n, r, i) {
			d.setRoot({
				...pn(e, t, n, r, null),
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
export { Xs as createPlayerMusicEngine };
