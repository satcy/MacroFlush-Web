import { B as e, C as t, D as n, E as r, H as i, R as a, T as o, a as s, b as c, c as l, f as u, i as d, l as f, m as p, o as m, r as h, s as g, t as _, u as v, w as y, x as b, y as x, z as S } from "./musicOutputContracts-YdwW_L8H.js";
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
	for (let e of t.state) (!e || typeof e != "object" || !i(e.name) || n.has(e.name) || !Number.isFinite(e.initial) || Object.is(e.initial, -0) || Object.keys(e).some((e) => e !== "name" && e !== "initial")) && O("Invalid state slot."), n.add(e.name);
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
	i(t.name) || F("Invalid parameter name.");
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
	], "patch"), n = t.version === 4, r = t.version === 3 || n, a = t.version === 2 || r;
	!a && t.version !== 1 && F("Unsupported version."), Object.prototype.hasOwnProperty.call(t, "oneShot") && (a || F("One-shot requires IR v2."), le(t.oneShot, "One-shot duration")), Object.prototype.hasOwnProperty.call(t, "releaseFade") && (r || F("releaseFade requires IR v3."), t.oneShot !== void 0 && F("releaseFade and oneShot cannot be combined."), ue(t.releaseFade));
	let o = se(t.params, { max: N.params }, "Parameter"), s = se(t.nodes, {
		min: 1,
		max: N.nodes
	}, "Node"), c = se(t.connections, { max: N.connections }, "Connection"), l = /* @__PURE__ */ new Set();
	for (let e of o) _e(e), l.has(e.name) && F(`Duplicate parameter ${e.name}.`), l.add(e.name);
	let u = 0;
	function d(e, t = 0) {
		try {
			return f(e, t);
		} catch (t) {
			throw t instanceof Error && !(t instanceof ae) ? new ae(t.message, e) : t;
		}
	}
	function f(e, t) {
		(t > N.depth || ++u > N.expressions) && F("Expression limit.");
		let n = e?.kind, a = (t) => ({
			value: t,
			expression: e
		});
		switch (n) {
			case "number": return a(L(I(e, ["kind", "value"], "literal").value, "literal"));
			case "note":
			case "vel":
				I(e, ["kind"], "voice input");
				return;
			case "param": {
				let t = I(e, ["kind", "name"], "parameter reference").name;
				(!i(t) || !l.has(t)) && F("Unknown parameter reference.");
				return;
			}
			case "midiToHz": {
				let n = d(I(e, ["kind", "input"], "midiToHz").input, t + 1);
				return n && a(L(440 * 2 ** ((n.value - 69) / 12), "constant MIDI frequency"));
			}
			case "compare": {
				r || F("Comparisons require IR v3.");
				let { operator: n, left: i, right: o } = I(e, [
					"kind",
					"operator",
					"left",
					"right"
				], "comparison");
				me(n) || F("Unknown comparison operator.");
				let s = d(i, t + 1), c = d(o, t + 1);
				return s && c ? a(Number(he(n, s.value, c.value))) : void 0;
			}
			case "select": {
				r || F("Select requires IR v3.");
				let { condition: n, whenTrue: i, whenFalse: a } = I(e, [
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
				let { left: r, right: i } = I(e, [
					"kind",
					"left",
					"right"
				], "arithmetic expression"), o = d(r, t + 1), s = d(i, t + 1);
				return o && s ? a(R(n, o.value, s.value)) : void 0;
			}
			default: F("Unknown expression kind.");
		}
	}
	let p = (e) => {
		let t = e?.kind;
		if (t === "value") return d(I(e, ["kind", "value"], "control").value);
		if (t === "envelope") {
			let t = I(e, [
				"kind",
				"scale",
				"adsr"
			], "envelope control");
			return ve(t.adsr), d(t.scale);
		}
		return F("Unknown control kind.");
	}, m = s.map((e, r) => {
		let i = e?.kind, o;
		switch (i) {
			case "osc":
				if (o = I(e, [
					"kind",
					"id",
					"wave",
					"frequency"
				], "oscillator"), ge(o.wave) || F("Unknown oscillator waveform."), o.frequency?.kind === "sweep") {
					a || F("Pitch sweeps require IR v2.");
					let e = I(o.frequency, [
						"kind",
						"from",
						"to",
						"seconds",
						"curve"
					], "pitch sweep");
					le(e.seconds, "Pitch sweep duration"), pe(e.curve) || F("Unknown pitch sweep curve.");
					for (let t of [e.from, e.to]) {
						let n = d(t);
						ce(n, P.portableNyquist, "pitch sweep frequency"), e.curve === "exponential" && n && n.value < te && F("Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.", n);
					}
				} else ce(d(o.frequency), P.portableNyquist, "oscillator frequency");
				break;
			case "noise":
				a || F("Noise requires IR v2."), o = I(e, [
					"kind",
					"id",
					"color",
					"seed"
				], "noise source"), (!de(o.color) || !fe(o.seed)) && F("Invalid noise color or seed.");
				break;
			case "lp":
			case "hp":
			case "bp":
				o = I(e, [
					"kind",
					"id",
					"cutoff",
					"q"
				], "filter"), ce(p(o.cutoff), P.portableNyquist, "filter cutoff"), ce(d(o.q), P.filterQ, "filter Q");
				break;
			case "gain":
				o = I(e, [
					"kind",
					"id",
					"level"
				], "gain node"), ce(p(o.level), P.gain, "gain"), t.releaseFade !== void 0 && o.level.kind === "envelope" && F("releaseFade cannot be combined with a gain ADSR.");
				break;
			case "mix":
				o = I(e, ["kind", "id"], "mixer");
				break;
			case "raw":
				o = I(e, n ? [
					"kind",
					"id",
					"program",
					"oneShot"
				] : [
					"kind",
					"id",
					"program"
				], "raw processor"), !n && s.length !== 1 && F("A mixed raw processor requires IR v4."), !n && t.releaseFade !== void 0 && F("releaseFade is only available for voice()."), Object.prototype.hasOwnProperty.call(o, "oneShot") && le(o.oneShot, "Raw source one-shot duration");
				break;
			case "softClip":
				n || F("softClip requires IR v4."), o = I(e, [
					"kind",
					"id",
					"drive"
				], "softClip processor"), ce(d(o.drive), P.softClipDrive, "softClip drive");
				break;
			default: return F("Unknown node kind.");
		}
		return Object.is(o.id, r) || F("Node IDs must match node order."), i;
	}), h = ie(s);
	n && h.count === 0 && F("IR v4 requires a Worklet node."), (h.count > ee.nodes || h.work > ee.workPerSample) && F("Instrument Worklet budget exceeded.");
	let g = oe(t.output, m.length, "output node"), _ = Array.from(m, () => /* @__PURE__ */ new Set());
	for (let e of c) {
		let [t, n] = se(e, {
			min: 2,
			max: 2
		}, "Connection indices"), r = oe(t, m.length, "connection source"), i = oe(n, m.length, "connection destination");
		_[i].has(r) && F("Duplicate connection."), _[i].add(r);
	}
	for (let [e, t] of m.entries()) {
		let n = _[e].size;
		(t === "osc" || t === "raw" || t === "noise" ? n !== 0 : t === "mix" ? n < 2 : n !== 1) && F(`Wrong input count for node ${e}.`);
	}
	let v = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), b = (e) => {
		v.has(e) && F("Signal graph contains a cycle.");
		let t = y.get(e);
		if (t !== void 0) return t;
		v.add(e);
		let n = 1 + Math.max(0, ...[..._[e]].map(b));
		return v.delete(e), n > N.depth && F("Signal graph depth limit."), y.set(e, n), n;
	};
	b(g), y.size !== m.length && F("Disconnected nodes."), new TextEncoder().encode(JSON.stringify(e)).byteLength > N.bytes && F("Byte limit.");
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
var z = class extends Error {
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
	return e.startSample - t.startSample || (n.origin === "script" ? r.origin === "script" ? n.sequence - r.sequence : 1 : r.origin === "script" ? -1 : n.occurrence - r.occurrence || c(n.clipId, r.clipId) || c(n.scoreId, r.scoreId) || c(n.noteId, r.noteId) || (e.layerMember?.index ?? 0) - (t.layerMember?.index ?? 0));
}
var Ae = (e) => Number.isSafeInteger(e) && e >= 0;
function B(e, t) {
	let n = e.identity, r = t.identity;
	return e.layerMember && t.layerMember && e.startSample === t.startSample && n.occurrence === r.occurrence && n.clipId === r.clipId && n.scoreId === r.scoreId && n.noteId === r.noteId;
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
		if (a.length !== n || a.some((e, r) => !B(t, e) || e.layerMember.index !== r || e.layerMember.count !== n || e.identity.origin === "script" || Ee(e))) throw new je("Incomplete or invalid Sample layer reservation.");
		i.set(t, a), e += n;
	}
	return {
		attacks: r,
		layers: i
	};
}
function Ne(e, t) {
	if (!Ae(e)) throw Error("Invalid Instrument steal fade.");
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
		throw new z(e.identity, t, n, r, i, o);
	}
	function m(s, c, f, m) {
		if (!Ae(c) || c < n) throw Error("Invalid Instrument allocation window.");
		let { attacks: h, layers: g } = Me(s, n, c), v = [];
		function y(e) {
			for (let t of [a, o]) for (let n = t.length - 1; n >= 0; n--) t[n].endSample <= e && t.splice(n, 1);
		}
		function b(t, n) {
			let r = n + Math.min(e, t.endSample - n);
			return r !== t.endSample && (n < r && o.push({
				voice: t,
				endSample: r
			}), u(t, r), v.push({
				type: "cut",
				voice: t,
				startSample: n,
				endSample: r,
				reason: "script-tail-shortened"
			}), !0);
		}
		function x(e) {
			let t = a.findIndex((e) => e.voice.identity.origin === "script");
			if (t < 0) return !1;
			let [{ voice: n, endSample: r }] = a.splice(t, 1);
			return b(n, e) || o.push({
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
				}), v.push({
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
				if (y(r.offSample), r.endSample > r.offSample) {
					if (r.seekCarry === void 0) for (; a.length >= be.retiring;) {
						let e = a.find((e) => e.voice.seekCarry !== void 0);
						if (!e) break;
						S(e.voice, r.offSample);
					}
					if (a.length < be.retiring || r.seekCarry === void 0 && r.identity.origin !== "script" && x(r.offSample)) a.push({
						voice: r,
						endSample: r.endSample
					});
					else if (r.seekCarry !== void 0) {
						S(r, r.offSample);
						let t = Math.min(r.endSample, r.offSample + e);
						t > r.offSample && o.push({
							voice: r,
							endSample: t
						}), v.push({
							type: "cut",
							voice: r,
							startSample: r.offSample,
							endSample: t
						});
					} else r.identity.origin === "script" ? b(r, r.offSample) || o.push({
						voice: r,
						endSample: r.endSample
					}) : (u(r, r.offSample), v.push({
						type: "cut",
						voice: r,
						startSample: r.offSample,
						endSample: r.offSample
					}));
				}
				n = C(t);
			}
			y(t);
		}
		for (let n = 0; n < h.length;) {
			let s = h[n], c = g.get(s), y = c?.length ?? 1;
			n += y;
			let b = s.startSample;
			w(b), l(b - (t?.workletLookaheadSamples ?? 0));
			let C = s.identity.origin === "script", E = Ee(s), D = C || E ? [
				...i,
				...a.map((e) => e.voice),
				...o.map((e) => e.voice)
			] : [];
			if (C) {
				let e = D.filter((e) => e.identity.origin === "script").length + 1;
				e > _.liveVoices && p(s, b, "script-voice-budget", e, _.liveVoices);
			}
			let O = E ? De([...D, s]) : void 0, k = O && Oe(O);
			if (k && O) {
				let e = D.filter((e) => e.identity.origin === "script" && Ee(e)), t = !C && e.length > 0 && Oe(De([...D.filter((e) => e.identity.origin !== "script"), s]));
				t ? k = t : (C || e.length) && (O.standalone > T.voices && p(s, b, "raw-voice-budget", O.standalone, T.voices, e), O.work > T.workPerSample && p(s, b, k + "-work", O.work, T.workPerSample, e), p(s, b, k + "-nodes", O.count, ee.activeNodes, e));
			}
			let A = Math.max(0, i.length + y - be.active), j = [];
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
			if (a.length + M.length > be.retiring) for (let e of a) {
				if (a.length - N.length + M.length <= be.retiring) break;
				e.voice.seekCarry === void 0 || N.includes(e) || (e.voice.layerMember ? N.push(...a.filter((t) => !N.includes(t) && B(e.voice, t.voice))) : N.push(e));
			}
			let P = a.length - N.length + M.length, te = Math.max(0, P - be.retiring);
			if (!k && te && (C || a.filter((e) => e.voice.identity.origin === "script").length < te) && (k = "retiring-budget", (C || i.some((e) => e.identity.origin === "script")) && p(s, b, k, P, be.retiring, [...i, ...a.map((e) => e.voice)])), !k) {
				let e = d(s);
				if (e && (k = "worklet-reservation-budget", e.scripts.length)) throw new z(s.identity, b, k, e.count, ee.scheduledNodes, e.scripts);
			}
			if (k) {
				r++, v.push({
					type: "skip",
					voice: s,
					reason: k
				});
				continue;
			}
			if (A > j.length && (C || i.some((e) => e.identity.origin === "script")) && p(s, b, "active-voice-budget", i.length + y, be.active, i), !(c ? m ? m(c) : !f : f?.(s) !== !1)) {
				C && p(s, b, "graph-admission", 1, 0);
				continue;
			}
			for (let e of j) S(e, b);
			for (let { voice: e } of N) S(e, b);
			for (let e = 0; e < te; e++) x(b);
			if (M.some((e) => e.layerMember)) for (let t of a) {
				if (!M.some((e) => B(e, t.voice))) continue;
				let n = Math.min(t.endSample, b + e);
				n !== t.endSample && (t.endSample = n, v.push({
					type: "cut",
					voice: t.voice,
					startSample: b,
					endSample: n
				}));
			}
			for (let t of M) {
				i.splice(i.indexOf(t), 1);
				let n = Math.min(t.endSample, b + e);
				b < n && a.push({
					voice: t,
					endSample: n
				}), u(t, n), v.push({
					type: "cut",
					voice: t,
					startSample: b,
					endSample: n
				});
			}
			if (c) for (let e of c) i.push(e), v.push({
				type: "start",
				voice: e
			});
			else i.push(s), u(s, s.endSample), v.push({
				type: "start",
				voice: s
			});
		}
		return c > n && (w(c - 1), l(c - (t?.workletLookaheadSamples ?? 0))), n = c, v;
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
}, Pe = class extends H {
	durationSeconds;
	constructor(e) {
		super("duration-limit", "Sample WAV: sample exceeds 30 seconds."), this.durationSeconds = e;
	}
}, Fe = class extends H {
	sourceFailure;
	constructor(e, t) {
		super("source-unavailable", t), this.sourceFailure = e;
	}
}, Ie = 4096, Le = [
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
], Re = (e) => Number.isSafeInteger(e) && e >= V.minRate && e <= V.maxRate;
function ze(e) {
	throw new H("wav-format", `Sample WAV: ${e}.`);
}
function Be(e) {
	if (!Number.isSafeInteger(e) || e < 0 || e > V.inputBytes) throw new H("input-limit", `Sample input has ${e} bytes; maximum is ${V.inputBytes}.`);
}
function Ve(e, t) {
	Be(e.byteLength), Re(t) || ze("unsupported output sample rate");
	let n = new DataView(e), r = (e, t) => [...t].every((t, r) => n.getUint8(e + r) === t.charCodeAt(0));
	(e.byteLength < 44 || !r(0, "RIFF") || !r(8, "WAVE") || n.getUint32(4, !0) + 8 !== e.byteLength) && ze("invalid RIFF length or type");
	let i, a, o = 0;
	for (let t = 12; t < e.byteLength;) {
		(++o > Ie || t + 8 > e.byteLength) && ze("too many or truncated chunks");
		let s = n.getUint32(t + 4, !0), c = t + 8, l = c + s, u = l + (s & 1 && (l !== e.byteLength || r(t, "data")) ? 1 : 0);
		if (u > e.byteLength && ze("chunk length exceeds file"), r(t, "fmt ")) {
			(i || a || ![
				16,
				18,
				40
			].includes(s)) && ze("invalid or duplicate format chunk");
			let e = n.getUint16(c, !0), t = n.getUint16(c + 2, !0), r = n.getUint32(c + 4, !0), o = n.getUint16(c + 14, !0), l = t * o / 8;
			e === 65534 && s === 40 ? (n.getUint16(c + 16, !0) !== 22 || n.getUint16(c + 18, !0) !== o || !Le.every((e, t) => n.getUint8(c + 24 + t) === e)) && ze("unsupported extensible PCM format") : (e !== 1 || s === 40 || s === 18 && n.getUint16(c + 16, !0) !== 0) && ze("unsupported PCM format; use 16/24-bit PCM WAV, mono or stereo"), (t !== 1 && t !== 2 || o !== 16 && o !== 24 || !Re(r) || n.getUint16(c + 12, !0) !== l || n.getUint32(c + 8, !0) !== r * l) && ze("unsupported channels, sample rate, bit depth or PCM alignment"), i = {
				channels: t,
				sourceRate: r,
				bits: o,
				align: l
			};
		}
		r(t, "data") && ((!i || !s || s % i.align) && ze("missing format or invalid PCM data length"), a ??= {
			dataOffset: c,
			dataBytes: s
		}), t = u;
	}
	(!i || !a) && ze("missing format or data");
	let { channels: s, sourceRate: c, bits: l, align: u } = i, d = a.dataBytes / u;
	if (d > V.seconds * c) throw new Pe(d / c);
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
	(s.dataOffset !== n || s.dataBytes !== r || s.channels !== i || s.bits !== o || s.sourceRate !== a) && ze("WAV input changed after inspection");
	let c = new ArrayBuffer(44 + r + (r & 1)), l = new DataView(c), u = (e, t) => [...t].forEach((t, n) => l.setUint8(e + n, t.charCodeAt(0)));
	u(0, "RIFF"), u(8, "WAVE"), u(12, "fmt "), u(36, "data");
	let d = i * o / 8;
	return l.setUint32(4, c.byteLength - 8, !0), l.setUint32(16, 16, !0), l.setUint16(20, 1, !0), l.setUint16(22, i, !0), l.setUint32(24, a, !0), l.setUint32(28, a * d, !0), l.setUint16(32, d, !0), l.setUint16(34, o, !0), l.setUint32(40, r, !0), new Uint8Array(c, 44, r).set(new Uint8Array(e, n, r)), c;
}
//#endregion
//#region src/music/sampleBandlimited.ts
var Ue = "bandlimited-v1", We = 32, Ge = We / 2, U = 1025 * We, Ke = .6931471805599453, qe = Object.freeze({
	retainedBytes: 64 * 1024 ** 2,
	entryBytes: 24 * 1024 ** 2,
	concurrentJobs: 2,
	pitchCents: x
});
function Je(e) {
	return Number.isInteger(e) && e >= 0 && e <= 127;
}
function Ye({ rootNote: e, cents: t }) {
	if (!Je(e) || !Number.isInteger(t) || Math.abs(t) > qe.pitchCents) throw RangeError("Invalid Sample tuning.");
}
function W(e, t) {
	if (Ye(e), !Je(t)) return;
	let n = 100 * (t - e.rootNote) + e.cents;
	if (Math.abs(n) > qe.pitchCents) return;
	let r = n / 100 / 12, i = Math.floor(r), a = (r - i) * Ke, o = 1, s = 1;
	for (let e = 1; e <= 18; e++) s *= a / e, o += s;
	return i === -1 && (o *= .5), i === 1 && (o *= 2), Math.fround(o);
}
function G(e) {
	let t = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(4));
	return t.setFloat32(0, e), t.getUint32(0);
}
function Xe(e, t) {
	if (typeof e.revision != "string" || !e.revision || !Number.isSafeInteger(e.sampleRate) || e.sampleRate < V.minRate || e.sampleRate > V.maxRate || e.channels !== 1 && e.channels !== 2 || !Number.isSafeInteger(e.frames) || e.frames < 1 || e.frames > V.seconds * e.sampleRate) throw RangeError("Invalid decoded Sample shape.");
	if (t.order !== "forward-decoded" || !Number.isSafeInteger(t.startFrame) || !Number.isSafeInteger(t.endFrame) || t.startFrame < 0 || t.endFrame <= t.startFrame || t.endFrame > e.frames) throw RangeError("Invalid Sample trim on the decoded frame grid.");
}
function Ze(e, t, n) {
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
function K(e, t, n) {
	return {
		startFrame: Math.floor(t * e) - Ge + 1,
		endFrame: Math.floor((n - 1) * e) + Ge + 1
	};
}
function q(e, t, n, r) {
	let i = Math.max(0, t + e.startFrame), a = Math.min(n, t + e.endFrame);
	return r ? {
		startFrame: n - a,
		endFrame: n - i
	} : {
		startFrame: i,
		endFrame: a
	};
}
function Qe(e, t, n, r, i) {
	if (Xe(e, t), n !== "forward" && n !== "reverse") throw RangeError("Invalid Sample direction.");
	let a = W(r, i);
	if (a === void 0) return;
	let o = n === "forward" ? {
		startInPlaybackOrder: t.startFrame,
		endInPlaybackOrder: t.endFrame
	} : {
		startInPlaybackOrder: e.frames - t.endFrame,
		endInPlaybackOrder: e.frames - t.startFrame
	}, s = Math.ceil((t.endFrame - t.startFrame) / a), c = Float32Array.BYTES_PER_ELEMENT * e.channels * s, l = K(a, 0, s), u = q(l, o.startInPlaybackOrder, e.frames, n === "reverse"), d = Float32Array.BYTES_PER_ELEMENT * (u.endFrame - u.startFrame) * e.channels, f = Float32Array.BYTES_PER_ELEMENT * (l.endFrame - l.startFrame), p = Float64Array.BYTES_PER_ELEMENT * U;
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
			G(a)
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
function $e(e, t) {
	if (!e?.source || !e.forwardTrim || !e.tuning) throw RangeError("Missing bandlimited Sample recipe.");
	let { source: n, forwardTrim: r, direction: i, tuning: a, note: o } = e, s = Qe(n, r, i, a, o);
	if (s === void 0 || s.key !== t) throw RangeError("Invalid bandlimited Sample plan key.");
	return s;
}
//#endregion
//#region src/music/sampleVoicePlan.ts
function J(e, t) {
	let n = e[0];
	if (t < n.sample) return 0;
	for (let r of e.slice(1)) {
		if (t < r.sample) return n.gain + (r.gain - n.gain) * (t - n.sample) / (r.sample - n.sample);
		n = r;
	}
	return n.gain;
}
function Y(e, { startFrame: t, endFrame: n }) {
	if (!Number.isSafeInteger(e) || !Number.isSafeInteger(t) || !Number.isSafeInteger(n) || t < 0 || t >= n || n > e) throw RangeError("Invalid decoded Sample frame range.");
	return {
		startFrame: e - n,
		endFrame: e - t
	};
}
function et(e, t, n, r) {
	if (e.derivedSource) return null;
	let i = e.loop;
	if (!i || t <= e.startSample || t >= e.endSample) return null;
	let a = t - e.startSample, o = e.offsetSeconds * r + a * e.rate * r / n, s = i.endFrame - i.startFrame;
	return {
		offsetSeconds: (o < i.endFrame ? o : i.startFrame + (o - i.startFrame) % s) / r,
		envelope: [{
			sample: t,
			gain: J(e.envelope, t)
		}, ...e.envelope.filter((e) => e.sample > t)]
	};
}
var X = 1 / 16, tt = 16, nt = class extends Error {
	detail;
	constructor(e) {
		super(`${e} Edit this note in the Score.`), this.detail = e;
	}
};
function rt(e, t) {
	let n = (e) => Math.round(e * t.sourceRate / 1e6);
	return {
		startFrame: n(e.trimStartUs),
		endFrame: e.trimEndUs === "eof" ? t.frames : n(e.trimEndUs)
	};
}
function it(e, t, n) {
	let { startFrame: r, endFrame: i } = rt(e, t), a = (e) => Math.round(e * n.sampleRate / t.sourceRate), o = a(r), s = i === t.frames ? Math.min(a(i), n.length) : a(i);
	if (r < 0 || r >= i || i > t.frames || o >= s || s > n.length) throw new H("trim-range", `Reverse Sample trim frames [${o}, ${s}) must select at least one frame within the decoded buffer (${n.length} frames).`);
	return Y(n.length, {
		startFrame: o,
		endFrame: s
	});
}
function at(e, t, n, r) {
	if (r) return {
		valid: !0,
		...r
	};
	let { startFrame: i, endFrame: a } = rt(e, t), o = i / t.sourceRate, s = Math.min(a / t.sourceRate, n.length / n.sampleRate) - o;
	return {
		valid: i < a && a <= t.frames,
		offsetSeconds: o,
		durationSeconds: s
	};
}
function ot(e, t) {
	return Math.fround(2 ** ((t - e.rootNote + e.cents / 100) / 12));
}
function st(e, t) {
	let n = ot(e, t);
	if (!Number.isFinite(n) || n < X || n > tt) throw new nt(`Sample playback rate ${n} is outside the supported range 1/16–16.`);
	return n;
}
function ct({ recipe: { forwardTrim: e } }) {
	return e.endFrame - e.startFrame;
}
function lt(e, t, n, r) {
	if (r?.bandlimited) {
		let i = W(e, t) ?? .5;
		return Math.round(ct(r.bandlimited) * n / r.bandlimited.recipe.source.sampleRate / i);
	}
	let i = Math.max(X, ot(e, t)), a = r ? at(r.settings, r.info, r.buffer, r.trim).durationSeconds : Math.min(V.seconds, e.trimEndUs === "eof" ? V.seconds : (e.trimEndUs - e.trimStartUs) / 1e6 + 1 / V.minRate) + 1 / n;
	return Math.ceil(Math.max(0, a) * n / i);
}
function ut(e, t, n, { startSample: r, offSample: i, clipEndSample: a, note: o }, s, c, l) {
	let { sampleRate: u } = n;
	if (l && (s || u !== 48e3 || u !== l.recipe.source.sampleRate || n.length !== l.outputFrames || o !== l.recipe.note || e.rootNote !== l.recipe.tuning.rootNote || e.cents !== l.recipe.tuning.cents)) throw Error("The prepared Sample interpolation does not match this voice.");
	let d = l?.step ?? st(e, o), f = l ? ct(l) : void 0, { valid: p, offsetSeconds: m, durationSeconds: h } = l && f !== void 0 ? {
		valid: !0,
		offsetSeconds: l.playbackTrim.startInPlaybackOrder / u,
		durationSeconds: f / u
	} : at(e, t, n, c);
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
function dt(e, t, n, r, i, a, o) {
	let { sampleRate: s } = n, { velocity: c } = r, l = ut(e, t, n, r, i, a, o), { startSample: u, hardEnd: d, offSample: f, endSample: p, gate: m } = l, h = Math.floor((p - u) / 2), g = Math.min(xe(s), h), _ = p === d ? p - g : p, v = Math.min(f, _), y = m ? Math.round(e.adsr.attack * s) : g, b = Math.min(v, u + (m && p - u > xe(s) ? y : Math.min(y, h))), x = e.gain * c / 127, S = m && y ? x * (b - u) / y : x, C = [{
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
		let t = J(C, f);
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
		gain: J(C, _)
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
function ft(e, t, n, r) {
	let i = dt(e.settings, e.info, e.buffer, {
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
function pt(e, t, n, r, i, a = 0) {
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
function mt(e, t, n) {
	e.loop = !0, e.loopStart = n.startFrame / t.sampleRate, e.loopEnd = n.endFrame / t.sampleRate;
}
function ht(e, { source: t, gain: n, fade: r }, i, a, o, s, c, l, u, d = 0) {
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
	} else a.loop ? (l || mt(t, i, a.loop), t.start(g, a.offsetSeconds)) : t.start(g, a.offsetSeconds, a.durationSeconds);
	return t.stop(f(p)), {
		cut(e, r) {
			if (m || e >= p) return;
			let i = Math.min(p, r), o = f(e), s = h && e >= h.start ? h.level * (h.end - e) / (h.end - h.start) : J(a.envelope, e - c);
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
function gt(e, t, n, r, i, a, o, s = 0) {
	let c = pt(e, t, n, r.derivedSource ? 1 : r.rate, o, s);
	try {
		return ht(e, c, n, r, i, a, 0, !1, o, s);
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
function _t(e, t, n, r, i, a) {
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
		let i = n.bandlimited ? 1 : st(n.settings, r);
		o = t.acquire(), s = pt(e, o.node, n.buffer, i, a), n.loop && mt(s.source, n.buffer, n.loop);
	} catch (e) {
		throw u(), e;
	}
	let d = s;
	return {
		start(t, r = 0) {
			return c = ht(e, d, n.buffer, t, 0, 0, r, !0, a), {
				cut: c.cut,
				dispose: u,
				hasPendingWorkletTerminals: () => !1
			};
		},
		dispose: u
	};
}
function vt(e, t) {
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
function yt(e, t, n, r, i, a) {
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
var bt = (e, t) => ({
	ok: !1,
	reason: e,
	message: t
});
function xt() {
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
			let t = vt(i, () => ({
				node: a,
				release() {}
			}));
			for (let { prepared: e, lease: n } of c) {
				let a;
				try {
					a = ft(e, f, {
						pitch: l,
						velocity: u,
						startSample: 0,
						offSample: e.loop ? 60 * i.sampleRate : 2 ** 53 - 1
					}, 2 ** 53 - 1).sample;
				} catch (e) {
					return bt("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings.");
				}
				let o, s = new Promise((e) => {
					o = e;
				}), c, d;
				try {
					d = n.retain();
				} catch {
					return bt("not-ready", "The Sample buffer is no longer ready.");
				}
				let m = _t(i, t, e, l, d, () => r(c, "ended"));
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
				return bt("graph-error", "Unable to connect the Sample layer before its attack.");
			}
			for (let { voice: t } of m) e.add(t);
			return h = !0, s(m, d);
		} catch {
			return bt("graph-error", "Unable to start the Sample audio graph.");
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
				s = ft(t, {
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
				return v(bt("invalid-settings", e instanceof Error ? e.message : "Invalid Sample settings."));
			}
			let c;
			try {
				c = n.retain();
			} catch {
				return v(bt("not-ready", "The Sample buffer is no longer ready."));
			}
			let l, f = new Promise((e) => {
				l = e;
			}), p;
			try {
				p = {
					graph: gt(i, a, n.buffer, s, 0, 0, () => r(p, "ended")),
					context: i,
					token: n,
					release: () => c.release(),
					start: g,
					end: s.endSample,
					complete: l
				};
			} catch {
				return c.release(), v(bt("graph-error", "Unable to start the Sample audio graph."));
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
var St = 320, Ct = /* @__PURE__ */ new WeakMap();
function wt(e, t) {
	let n = Ct.get(e);
	if (n) return n;
	let r = Math.floor(t.frames * 1e6 / t.sourceRate), i = new Float32Array(St * 2), a = Array.from({ length: e.numberOfChannels }, (t, n) => e.getChannelData(n));
	for (let t = 0; t < St; t++) {
		let n = Math.floor(t * e.length / St), r = Math.min(e.length, Math.max(n + 1, Math.floor((t + 1) * e.length / St))), o = 0, s = 0;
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
	return Ct.set(e, o), o;
}
//#endregion
//#region src/music/prepareSampleZone.ts
function Tt(e, t) {
	return `Instrument ${n(e.name)}, Zone ${n(t.id)}`;
}
function Et(e, t, n) {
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
async function Dt(e, t, n, r, i, a, o) {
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
		let e = n.buffer, c = t.direction === "reverse", l = Et(t, n.info, e), u = l && c ? Y(e.length, {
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
		let p = e.sampleRate, m = c ? it(s, n.info, e) : void 0, h = d && u ? u.endFrame : e.length, g = e.numberOfChannels, _ = wt(n.buffer, n.info), v = c ? "reverse" : "forward", y = JSON.stringify(d && u ? [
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
				d && u && Ot(i, u.startFrame, u.endFrame, d);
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
		throw n.release(), i.throwIfAborted(), new H(r instanceof H ? r.code : "decode-failed", `${Tt(e, t)}: ${r instanceof Error ? r.message : String(r)}`);
	}
}
function Ot(e, t, n, r) {
	for (let i = 0; i < r; i++) {
		let a = r > 1 ? i / (r - 1) : 1, o = n - r + i;
		e[o] = e[o] * (1 - a) + e[t + i] * a;
	}
}
function kt(e, t, n, r, i) {
	let a = r.bandlimitedSource(n);
	if (a.sampleRate !== 48e3 || t?.loop) throw new H("sample-interpolation-prepare-failed", t?.loop ? "Sample interpolation requires a non-looping Sample." : "Sample interpolation requires 48000 Hz audio.");
	let o = t ?? e;
	return Qe(a, Ze(o, n.info, a), t?.direction ?? "forward", o, i);
}
//#endregion
//#region src/music/instrumentParameters.ts
function At(e) {
	let t = ne(e);
	return e.params.map(({ name: e, ...n }) => ({
		...n,
		key: e,
		type: "number",
		group: "custom",
		...t ? { writable: !1 } : {}
	}));
}
function jt(e, t) {
	return Math.max(e.min ?? -Infinity, Math.min(e.max ?? Infinity, t ?? e.default));
}
//#endregion
//#region src/core/sampleInstrumentCommands.ts
function Mt(e, t, n = []) {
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
	} : u(r)?.source;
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
function Nt(e = V.workingBytes) {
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
var Pt = () => new Worker(new URL(
	/* @vite-ignore */
	"" + new URL("assets/sampleBandlimitedWorker-B-4zjI-9.js", import.meta.url).href,
	"" + import.meta.url
), { type: "module" }), Ft = (e = "The Sample interpolation Worker is unavailable.") => new H("sample-interpolation-prepare-failed", e, void 0, "worker-unavailable");
function It(e, t, n) {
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
async function Lt(e, t, n, r, i = Pt, a = 1e4) {
	r.throwIfAborted();
	let o;
	try {
		o = i();
	} catch {
		throw Ft();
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
					i(It(n.data, e, t));
				} catch (e) {
					l(e);
				}
			}, o.onerror = (e) => {
				e.preventDefault?.(), l(Ft("Sample Worker stopped unexpectedly."));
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
var Rt = (e) => new H("sample-interpolation-prepare-failed", e), zt = (e) => new H("sample-interpolation-budget", "The Sample interpolation working budget is unavailable.", e);
function Bt({ workingBytes: e = V.workingBytes, spawn: t, timeoutMs: n } = {}) {
	if (!Number.isSafeInteger(e) || e < 1 || e > V.workingBytes) throw RangeError("Invalid shared Sample working budget.");
	let r = Nt(e), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = 0, c = 0, l = new AbortController(), u = () => l.signal.aborted;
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
			if (m.throwIfAborted(), u()) throw Rt("Sample interpolation preparation is closed.");
			let { startFrame: r, endFrame: i } = l.inputWindow, a = await Lt(e, l, Array.from({ length: s.buffer.numberOfChannels }, (e, t) => s.buffer.getChannelData(t).slice(r, i)), m, t, n);
			m.throwIfAborted();
			let { sampleRate: o } = l.recipe.source, c = f(a.length, l.outputFrames, o);
			if (c.numberOfChannels !== a.length || c.length !== l.outputFrames || c.sampleRate !== o) throw Error("Sample AudioBuffer dimensions do not match the interpolation plan.");
			for (let [e, t] of a.entries()) c.copyToChannel(t, e);
			m.throwIfAborted(), p = c;
		} catch (e) {
			throw m.aborted && m.reason instanceof H ? m.reason : e instanceof H && e.reason === "worker-unavailable" ? e : Rt(e instanceof Error ? e.message : "Sample interpolation preparation failed.");
		} finally {
			r.settle(e, p) === "published" && (o.pin = r.acquire(a, l.key)), c.release(), i.delete(e), d();
		}
	}
	function g(e, t, n, i, a = !0) {
		i.throwIfAborted();
		let o = r.acquire(e, t);
		if (!o) {
			if (!a) return;
			throw Rt("The prepared Sample interpolation is no longer available.");
		}
		let s = !1;
		return {
			buffer: o.value,
			info: n,
			retain() {
				if (s || u()) throw Rt("The prepared Sample interpolation lease is unavailable.");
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
				t.removeEventListener("abort", s), --e.clients === 0 && (e.controller.abort(Rt("Sample interpolation preparation was canceled.")), e.pin?.release(), e.pin = void 0, d());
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
			l = $e(n, o);
		} catch {
			throw Rt("Sample interpolation plan does not match its reservation key.");
		}
		let { source: p } = l.recipe;
		if (t.buffer.sampleRate !== p.sampleRate || t.buffer.length !== p.frames || t.buffer.numberOfChannels !== p.channels) throw Rt("Decoded Sample does not match the interpolation plan.");
		if (l.workingBytes + p.frames * p.channels * 4 > e) throw zt();
		let v = a.get(p.revision);
		v || (v = new AbortController(), a.set(p.revision, v));
		let y = v.signal, b = AbortSignal.any([c, y]), { generation: x } = r.stats();
		for (;;) {
			if (b.throwIfAborted(), u()) throw Rt("Sample interpolation preparation is closed.");
			let e = r.request(x, l, p.revision);
			if (e.status === "ready") return g(x, o, t.info, y);
			if (e.status === "stale") throw Rt("Sample interpolation preparation was invalidated.");
			if (e.status === "budget") throw zt();
			if (e.status === "busy") {
				if (!m()) throw zt(!0);
				await f(b);
				continue;
			}
			if (e.status !== "started" && e.status !== "pending") throw Rt("Invalid Sample interpolation admission.");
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
				throw r.settle(n), d(), Rt("Sample interpolation input lease is unavailable.");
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
		let t = Rt("Sample interpolation preparation was invalidated."), { invalidated: n } = e === void 0 ? r.advanceGeneration() : r.invalidateRevision(e);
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
function Vt(e) {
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
function Ht(e) {
	let t = Bt(e), n = /* @__PURE__ */ new WeakMap(), r = 0;
	return {
		...t,
		decodeSlot: Vt(V.concurrentDecodes),
		inputAdmission: Vt(1),
		revision(e) {
			if (typeof e == "string") return JSON.stringify(["source", e]);
			let t = n.get(e);
			return t === void 0 && (t = ++r, n.set(e, t)), JSON.stringify(["snapshot", t]);
		}
	};
}
var Ut = /* @__PURE__ */ new WeakMap();
function Wt(e) {
	let t = Ht(e), n = /* @__PURE__ */ new Map(), r = {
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
	return Ut.set(r, t), r;
}
function Gt({ decode: e, scope: t, workingBytes: n = t?.workingBytes ?? V.workingBytes, inputBytes: r = V.inputBytes }) {
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	if (t && n !== t.workingBytes) throw RangeError("Sample scope and decode cache must share one working limit.");
	let o = t && Ut.get(t);
	if (t && !o) throw RangeError("Invalid Sample preparation scope.");
	let s = /* @__PURE__ */ new WeakMap(), c = o?.decodeSlot ?? Vt(V.concurrentDecodes), l = o?.inputAdmission ?? Vt(1), u = new AbortController(), d = o ? AbortSignal.any([u.signal, o.signal]) : u.signal, f = () => d.aborted, p = 0, m = 0, h = /* @__PURE__ */ new Set(), g = () => {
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
			if (Be(h), h > s) throw new H(s === r ? "input-limit" : "decode-budget", `Sample input has ${h} bytes; available capacity is ${s}.`, O(s) ? !0 : void 0);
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
async function Kt(e, t, n = V.inputBytes, r) {
	let i = AbortSignal.timeout(3e4), a = AbortSignal.any([t, i]), o = await fetch(e, {
		signal: a,
		redirect: r
	}).catch((e) => {
		throw t.throwIfAborted(), i.aborted ? new Fe("timeout", "Reading the Sample audio timed out.") : e;
	});
	if (!o.ok || !o.body) throw new H("source-unavailable", "Unable to read Sample audio.");
	let s = o.body.getReader(), c = [], l = 0;
	function u(e) {
		if (Be(e), e > n) throw new H("decode-budget", `Sample input exceeds its ${n}-byte reservation.`);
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
		throw t.throwIfAborted(), i.aborted ? new Fe("timeout", "Reading the Sample audio timed out.") : e;
	} finally {
		try {
			await s.cancel();
		} catch {}
		s.releaseLock();
	}
}
//#endregion
//#region src/music/sampleAudioSource.ts
var Z = /* @__PURE__ */ new WeakMap();
function qt(e, t, n, r) {
	let i = e.revision?.(t);
	if (e.cacheScope || r) return JSON.stringify([
		e.cacheScope,
		t,
		i ? ["revision", i] : ["url", n]
	]);
	let a = Z.get(e);
	a || Z.set(e, a = /* @__PURE__ */ new Map());
	let o = a.get(t);
	return o || a.set(t, o = {}), o;
}
function Jt(e, t, n) {
	let i = n?.audioAssetId ?? (r(e) ? void 0 : e.sample.audioAssetId);
	if (!i) throw new Fe("zone-required", `Instrument "${e.name}" requires a Sample Zone.`);
	let a = `Instrument "${e.name}"${n ? `, Zone ${JSON.stringify(n.id)}` : ""}`;
	if (t.sourcesReady === !1) throw new Fe("resolving", `${a} audio asset "${i}": audio is still resolving; try again when it is ready.`);
	let o = t.assets.find((e) => e.id === i), s = t.deferredLinkedAudio?.get(i) ?? (o?.kind === "audio" ? o.sourceUrl : void 0), c = Mt(i, t.assets, t.states);
	if (o?.kind !== "audio" || !s || c.status !== "ready") {
		let e = c.status === "unresolved-source" ? `${c.code}: ${c.message ?? "resolver failed"}` : c.status === "pending" ? "audio is still resolving; try again when it is ready" : c.status;
		throw new Fe(c.status === "unresolved-source" ? c.code : c.status === "pending" ? "resolving" : c.status === "ready" ? "no-url" : c.status, `${a} audio asset "${i}": ${e === "ready" ? "no resolved URL" : e}.`);
	}
	return {
		key: qt(t, i, s, n),
		load: (e, n) => Kt(s, e, n, t.rejectRedirects ? "error" : void 0),
		...t.retain ? { retain: () => t.retain() } : {}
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
function Qt(e, t, i, a, o) {
	let s = e instanceof H ? e : void 0, c = s && Object.prototype.hasOwnProperty.call(Xt, s.code) ? s.code : "sample-interpolation-prepare-failed", l = c === "decode-budget" || c === "sample-interpolation-budget", u = s?.reason === "worker-unavailable", d = e instanceof Pe ? `The Sample WAV is ${Number(e.durationSeconds.toFixed(6))} seconds long and exceeds the ${V.seconds}-second limit.` : e instanceof Fe && Object.prototype.hasOwnProperty.call(Zt, e.sourceFailure) ? Zt[e.sourceFailure] : u ? "The Sample interpolation Worker is unavailable." : Xt[c], f = i?.audioAssetId ?? (t && !r(t) ? t.sample.audioAssetId : void 0), p = f === void 0 ? void 0 : o?.find((e) => e.id === f && e.kind === "audio"), m = [
		t && `Instrument ${n(t.name)}`,
		i && `Zone ${n(i.id)}`,
		a === void 0 ? void 0 : `MIDI note ${a}`,
		p?.name && `audio asset ${n(p.name)}`
	].filter(Boolean).join(", ");
	return {
		code: l ? "sample-interpolation-budget" : "sample-interpolation-prepare-failed",
		reason: l ? "working-budget" : u ? "worker-unavailable" : c === "sample-interpolation-prepare-failed" ? "sample-preparation" : c,
		message: m ? `${m}: ${d}` : d,
		...t && {
			instrumentId: t.id,
			assetId: f,
			zoneId: i?.id
		},
		...s?.transient && { transient: !0 }
	};
}
//#endregion
//#region src/core/sampleZoneSelection.ts
var $t = /* @__PURE__ */ new WeakMap(), en = /* @__PURE__ */ new WeakMap(), tn = /* @__PURE__ */ new WeakMap(), nn = Object.freeze([]);
function rn(e) {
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
function an(e, t, n) {
	if (!(!Number.isInteger(t) || !Number.isInteger(n))) return e.find(({ members: [e] }) => t >= e.noteLow && t <= e.noteHigh && n >= (e.velocityLow ?? 1) && n <= (e.velocityHigh ?? 127));
}
function on(e, t, n) {
	return an(rn(e), t, n);
}
function sn(e, t) {
	return e ? e.mode === "round-robin" ? !Number.isSafeInteger(t) || t === void 0 || t < 0 ? nn : [e.members[t % e.members.length]] : e.members : nn;
}
function cn(e, t) {
	let n = en.get(e.notes);
	n || (n = /* @__PURE__ */ new WeakMap(), en.set(e.notes, n));
	let r = n.get(t);
	if (r) return r;
	let i = /* @__PURE__ */ new Map(), a = rn(t);
	if (a.some((e) => e.mode === "round-robin")) {
		let t = /* @__PURE__ */ new Map(), n = e.notes.every((e, t, n) => t === 0 || b(n[t - 1], e) <= 0) ? e.notes : [...e.notes].sort(b);
		for (let e of n) {
			let n = an(a, e.pitch, e.velocity);
			if (n?.mode !== "round-robin") continue;
			let r = t.get(n.groupId) ?? 0;
			i.set(e.id, r), t.set(n.groupId, r + 1);
		}
	}
	return n.set(t, i), i;
}
function ln(e, t, n) {
	let r = on(e, n.pitch, n.velocity);
	return sn(r, r?.mode === "round-robin" ? cn(t, e).get(n.id) : void 0);
}
function un(e, t, n) {
	let r = tn.get(t.notes);
	r || (r = new Map(t.notes.map((e) => [e.id, e])), tn.set(t.notes, r));
	let i = r.get(n);
	return i ? ln(e, t, i) : nn;
}
function dn() {
	let e = /* @__PURE__ */ new WeakMap();
	return {
		reset() {
			e = /* @__PURE__ */ new WeakMap();
		},
		select(t, n, r, i, a) {
			let o = on(r, i, a);
			if (o?.mode !== "round-robin") return { zones: sn(o, void 0) };
			let s = e.get(t);
			s || (s = /* @__PURE__ */ new Map(), e.set(t, s));
			let c = s.get(n);
			c?.settings !== r && (c = {
				settings: r,
				groups: /* @__PURE__ */ new Map()
			}, s.set(n, c));
			let { groupId: l, members: u } = o, { groups: d } = c, f = d.get(l) ?? 0, p = !1;
			return {
				zones: sn(o, f % u.length),
				commit() {
					p || e.get(t) !== s || s.get(n)?.groups !== d || (p = !0, d.set(l, ((d.get(l) ?? 0) + 1) % u.length));
				}
			};
		}
	};
}
//#endregion
//#region src/music/musicPlaybackComposition.ts
function fn(e, t, n, r, i, a) {
	let o = new Map(r.map((e) => [e.id, e])), c = [], l = /* @__PURE__ */ new Map(), u = s(n.layers).active;
	for (let [e, t] of n.layers.entries()) {
		if (t.kind !== "music") continue;
		let n = !d(t, u), r = t.muted || n ? 0 : t.gain ?? 1, i = {
			id: t.id,
			order: e,
			gain: r,
			balance: h(r === 0 ? 0 : t.pan)
		};
		for (let [e, a] of t.clips.entries()) {
			if (a.kind !== "instrument") continue;
			let t = o.get(a.scoreId), s = o.get(a.instrumentId);
			if (t?.kind !== "score" || s?.kind !== "instrument") continue;
			let d = a.gain ?? 1, f = r * d;
			c.push({
				clip: a,
				score: t,
				gain: f,
				excludedBySolo: n || u && d === 0,
				route: {
					layer: i,
					order: e,
					gain: d,
					balance: h(f === 0 ? 0 : a.pan)
				}
			}), l.set(s.id, s);
		}
	}
	let f = /* @__PURE__ */ new Set();
	for (let e of [i?.assetId, i?.clipInstrumentId]) {
		let t = e ? o.get(e) : void 0;
		t?.kind === "instrument" && (l.set(t.id, t), f.add(t.id));
	}
	let p = /* @__PURE__ */ new Set([e]), m = [{
		document: n,
		path: [e],
		span: a && {
			start: a.startFrame,
			end: a.endFrame + 1
		}
	}], g = !1;
	for (; m.length && !g;) {
		let { document: e, span: t, path: n } = m.pop();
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
			let c = a ? JSON.stringify([
				r.id,
				a.start,
				a.end
			]) : r.id;
			if (p.has(c)) continue;
			p.add(c);
			let l = s(r.composition.layers).active;
			r.composition.layers.some((e) => e.kind === "music" && d(e, l) && !e.muted && e.gain !== 0 && e.clips.some((e) => e.kind === "instrument" && e.gain !== 0 && (!a || e.inFrame < a.end && e.outFrame > a.start))) ? g = !0 : m.push({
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
		placements: c,
		instruments: [...l.values()],
		availableInstruments: new Map(r.flatMap((e) => e.kind === "instrument" ? [[e.id, e]] : [])),
		selectedInstrumentIds: [...f],
		nestedUnsupported: g,
		soloActive: u
	};
}
function pn({ clip: e, gain: t, score: n }, r) {
	return t > 0 && n.notes.length > 0 && e.inFrame < r && e.outFrame > 0;
}
var mn = /* @__PURE__ */ new WeakMap();
function hn(e, t) {
	if (e === t) return !0;
	let n = Object.entries(p(e)), r = Object.entries(p(t));
	return n.length === r.length && n.every(([e, t], n) => {
		let [i, a] = r[n];
		return e === i && t.frame === a.frame && t.endFrame === a.endFrame && t.mode === a.mode;
	});
}
function gn(e, t, n) {
	let r = Math.max(1, e.durationFrames), i = n && n.endFrame > t ? n : null, a = Math.min(r, i?.endFrame ?? r), o = {
		endFrame: a,
		wrapFrame: i && a === i.endFrame ? i.startFrame : 0
	};
	if (!e.cues) return o;
	let s = mn.get(e.cues);
	s || (s = [...new Map(Object.values(p(e.cues)).map((e) => [e.frame, e])).values()].sort((e, t) => e.frame - t.frame), mn.set(e.cues, s));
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
var _n = Object.freeze({
	generation: 0,
	anchor: null
});
function vn(e, t, n) {
	return e === "play" && t && n ? .02 : 0;
}
function yn(e, t) {
	let n = e / t;
	return n * t > e ? n * (1 - 2 ** -52) : n;
}
function bn(e) {
	if (!Number.isSafeInteger(e)) throw Error("Music time exceeds the safe sample range.");
	return e === 0 ? 0 : e;
}
function xn(e) {
	if (!Number.isFinite(e) || e < 0) throw Error("Invalid audio clock time.");
}
function Sn(e, t, n) {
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
	return xn(c.currentTime), xn(s), {
		generation: u,
		anchor: {
			frame: r,
			sample: bn(Math.round(c.currentTime * c.sampleRate) + Math.ceil(s * c.sampleRate)),
			sampleRate: c.sampleRate,
			fps: i,
			speed: a
		}
	};
}
function Cn(e, t) {
	let n = Math.round((t - e.frame / e.fps) * e.sampleRate / e.speed);
	return bn(e.sample + n);
}
function wn(e, t) {
	let n = e.anchor;
	if (!n) return null;
	xn(t);
	let r = Math.max(0, bn(Math.round(t * n.sampleRate)) - n.sample);
	return n.frame + r / n.sampleRate * n.fps * n.speed;
}
//#endregion
//#region src/music/sampleVariantRequirements.ts
function Tn(e, t) {
	let n = [], r = /* @__PURE__ */ new Set(), i = t.frame;
	for (; i >= 0 && i < e.durationFrames && !r.has(i);) {
		r.add(i);
		let { endFrame: a, wrapFrame: o } = gn(e, i, t.loopRange);
		if (a <= i || (n.push({
			startFrame: i,
			endFrame: a
		}), o === null)) break;
		i = o;
	}
	return n;
}
function En(e, t, i, a, o, s) {
	let c = `Instrument ${n(e.name)}`;
	if (!t.length) {
		let t = r(e) ? e.sample.zones : void 0, n = t ? Math.min(...t.map((e) => e.noteLow)) : 0, o = t ? Math.max(...t.map((e) => e.noteHigh)) : 127, l = a.pitch < n || a.pitch > o;
		return s({
			code: l ? "sample-interpolation-range" : "sample-zone-unassigned",
			reason: l ? "key-range" : "zone-unassigned",
			instrumentId: e.id,
			attack: a,
			message: `${c}, MIDI note ${a.pitch} at velocity ${i}: no Sample Zone covers this note.`
		}), [];
	}
	let l = [];
	for (let r of t) {
		let t = r ?? e.sample;
		if (!("rootNote" in t)) continue;
		let i = 100 * (a.pitch - t.rootNote) + t.cents, u = {
			instrumentId: e.id,
			assetId: t.audioAssetId,
			zoneId: r?.id,
			attack: a,
			effectiveCents: i
		}, d = r ? `${c}, Zone ${n(r.id)}` : c;
		if (Math.abs(i) > qe.pitchCents) {
			s({
				...u,
				code: "sample-interpolation-range",
				reason: "pitch-range",
				message: `${d}, MIDI note ${a.pitch}: ${i} cents exceeds the supported ±1200 cents.`
			});
			continue;
		}
		if (r?.loop || o !== 48e3) {
			s({
				...u,
				code: r?.loop ? "sample-interpolation-loop" : "sample-interpolation-prepare-failed",
				reason: r?.loop ? "loop" : "sample-rate",
				message: r?.loop ? `${d}: interpolation requires a non-looping Sample.` : `${d}: interpolation requires 48000 Hz audio (received ${o} Hz).`
			});
			continue;
		}
		l.push({
			instrumentId: e.id,
			assetId: t.audioAssetId,
			zoneId: r?.id,
			pitch: a.pitch,
			effectiveCents: i,
			direction: r?.direction ?? "forward",
			trim: {
				trimStartUs: t.trimStartUs,
				trimEndUs: t.trimEndUs
			}
		});
	}
	return l.length === t.length ? l : [];
}
function Dn({ composition: e, sections: t, speed: n, sampleRate: i, enabledInstrumentIds: a, reportDiagnostic: s }) {
	let c = [], l = s ?? ((e) => {
		c.push(e);
	}), u = /* @__PURE__ */ new Map();
	if (!Number.isFinite(n) || n <= 0) return {
		requests: [],
		diagnostics: c
	};
	let d = e.availableInstruments ?? new Map(e.instruments.map((e) => [e.id, e])), { fps: f, bpm: p } = e;
	for (let s of e.placements) {
		if (!a.has(s.clip.instrumentId) || !pn(s, e.durationFrames)) continue;
		let { clip: c, score: m } = s, h = d.get(c.instrumentId);
		if (!h || !o(h)) continue;
		let g = r(h);
		for (let [r, { startFrame: a, endFrame: o }] of t.entries()) {
			if (a >= c.outFrame || o <= c.inFrame) continue;
			let t = {
				frame: a,
				sample: 0,
				sampleRate: i,
				fps: f,
				speed: n
			}, s = (e) => Cn(t, e), d = s(Math.min(o, e.durationFrames) / f), { notes: _ } = v(m, c, {
				fps: f,
				bpm: p,
				sampleRate: i
			}, s);
			for (let e of _) {
				if (e.startSample < 0 || e.startSample >= d) continue;
				let t = {
					placementId: c.id,
					scoreId: m.id,
					noteId: e.noteId,
					pitch: e.pitch,
					sectionIndex: r,
					startSample: e.startSample
				}, n = En(h, g ? un(h.sample, m, e.noteId) : [void 0], e.velocity, t, i, l);
				for (let e of n) {
					let n = JSON.stringify(e), r = u.get(n);
					r || (r = {
						...e,
						occurrences: []
					}, u.set(n, r)), r.occurrences.push(t);
				}
			}
		}
	}
	return {
		requests: [...u.values()],
		diagnostics: c
	};
}
function On(e, t = V.workingBytes, { nativeBytes: n = 0, preparedBytes: r = 0 } = {}) {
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
function kn() {
	return {
		groups: /* @__PURE__ */ new Map(),
		order: [],
		attemptedOrders: /* @__PURE__ */ new Set()
	};
}
var An = 256, jn = 64;
function Mn({ asset: e, zone: t }) {
	if (t) return {
		...t,
		mode: e.sample.mode,
		adsr: {
			...e.sample.adsr,
			...t.adsr
		}
	};
	if (r(e)) throw Error("A Sample Zone is required.");
	return e.sample;
}
var Nn = ({ asset: e, zone: t, pitch: n }) => JSON.stringify([
	e.id,
	t?.id ?? null,
	n
]);
function Pn({ asset: e, zone: t, pitch: r }, i, a, o) {
	return {
		code: i,
		reason: a,
		message: `${`Instrument ${n(e.name)}${t ? `, Zone ${n(t.id)}` : ""}`}, MIDI note ${r}: ${o}`,
		instrumentId: e.id,
		assetId: t?.audioAssetId ?? ("audioAssetId" in e.sample ? e.sample.audioAssetId : void 0),
		zoneId: t?.id
	};
}
function Fn(e, t) {
	let n = null, i, a, o = new AbortController(), s = new AbortController(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new WeakMap(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m;
	function h(e = !1) {
		s.abort(), s = new AbortController(), x("score"), e && c.clear();
	}
	function g() {
		o.abort(), o = new AbortController(), h(!0), u.clear(), f.clear();
	}
	function _(t, r) {
		let o = !1;
		if (i !== r) {
			if (r?.sourcesReady !== !1) for (let [t, { member: n, key: i }] of d) {
				let a;
				try {
					r && (a = Jt(n.asset, r, n.zone).key);
				} catch {}
				a !== i && (o = !0, e.invalidateSource(i), d.delete(t), p.delete(i));
			}
			i = r;
		}
		return n !== t && (n && g(), a?.dispose(), a = void 0, n = t), o;
	}
	function v(t, n = "score") {
		if (!i) throw new H("source-unavailable", "Sample source snapshot is unavailable.");
		let r = Jt(t.asset, i, t.zone);
		return n !== "export" && e.keepLiveRevision(r.key), d.set(JSON.stringify([t.asset.id, t.zone?.id ?? null]), {
			member: t,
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
		if (!n || n.state !== "running" || n.sampleRate !== 48e3) return;
		let t = n;
		return a ??= Gt({
			decode: (e) => t.decodeAudioData(e),
			scope: e
		}), {
			cache: a,
			allocate: (e, n, r) => t.createBuffer(e, n, r)
		};
	}
	function b(e, t) {
		let n = Nn(e), r = f.get(n);
		if (!r) {
			if (f.size >= jn) {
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
		if (n?.state !== "running" || n.sampleRate !== 48e3 || !f.size) return;
		let e = o.signal;
		m !== e && (m = e, queueMicrotask(async () => {
			try {
				let r = y();
				if (!r) return;
				for (; !e.aborted && n?.state === "running" && f.size;) {
					let [n, a] = f.entries().next().value, { member: o } = a, s = AbortSignal.any([e, a.controller.signal]), c;
					try {
						s.throwIfAborted();
						let e = v(o);
						c = await r.cache.acquire(e, 48e3, s, void 0, void 0, p.get(e.key));
						let t = kt(Mn(o), o.zone, c, r.cache, o.pitch);
						if (!t) continue;
						let i = await r.cache.prepareBandlimited(c, t.recipe, t.key, r.allocate, s);
						try {
							s.throwIfAborted(), u.size >= An && u.delete(u.keys().next().value), u.set(n, {
								plan: t,
								info: c.info
							});
						} finally {
							i.release();
						}
					} catch (e) {
						if (!s.aborted) {
							let n = Qt(e, o.asset, o.zone, o.pitch, i?.assets);
							for (let e of a.interests.values()) t(n, e, o.pitch);
						}
					} finally {
						c?.release(), f.get(n) === a && f.delete(n);
					}
				}
			} finally {
				m === e && (m = void 0);
			}
		}));
	}
	function C(e, t, i, s, d) {
		let f = [], p = !1, m = !1;
		for (let h of t) {
			let t = {
				asset: e,
				zone: h,
				pitch: i
			}, g = r(e) ? void 0 : e.sample, _ = h ?? g;
			if (!_) {
				m = !0;
				continue;
			}
			let v = W(_, i) !== void 0;
			if (h?.loop || !v || n && n.sampleRate !== 48e3) {
				m = !0, h?.loop ? d(Pn(t, "sample-interpolation-loop", "loop", "Interpolation requires a non-looping Sample.")) : d(v ? Pn(t, "sample-interpolation-prepare-failed", "sample-rate", "Interpolation requires 48000 Hz audio.") : Pn(t, "sample-interpolation-range", "pitch-range", "Pitch is outside the supported ±1200 cents."));
				continue;
			}
			let y = Nn(t), x = c.get(y) ?? u.get(y), S = a, C = n?.state === "running" && x && S?.tryAcquireBandlimited(x.plan, x.info);
			if (!x || !C || !S) {
				p = !0, b(t, s), d(Pn(t, "sample-interpolation-preparing", "variant", "Preparing Sample interpolation. This note was skipped."));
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
			let T = Mn(t);
			f.push({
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
	async function E(t, n, a, o, l, u = kn(), d = "score") {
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
			for (let e of t) {
				m.throwIfAborted();
				let t = n(e.instrumentId), i = e.zoneId && t && r(t) ? t.sample.zones.find((t) => t.id === e.zoneId) : void 0;
				if (!t || e.zoneId !== void 0 && !i) throw Error("Instrument changed during preparation.");
				x = {
					asset: t,
					zone: i,
					pitch: e.pitch,
					request: e
				};
				let a = v(x, d), o = T.get(a.key);
				o ? o.members.push(x) : T.set(a.key, {
					source: a,
					members: [x]
				});
			}
			let i = t.length, a = u.order.length ? u.order : [...T.keys()];
			for (let t of a) {
				let { source: n, members: r } = T.get(t);
				S = t, C = _, i -= r.length;
				let a = u.groups.get(t);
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
						let t = kt(Mn(e), e.zone, s, f.cache, e.pitch);
						if (!t) throw Error("Pitch changed during preparation.");
						let r = {
							plan: t,
							info: s.info
						};
						if (d.set(Nn(e), r), b.set(Nn(e), r), g.has(t.key) || p.has(t.key)) continue;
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
					let v = On(a, e.workingBytes);
					u.groups.set(t, {
						bindings: d,
						slack: Math.max(s.info.workingBytes, v.peakBytes) - v.outputBytes
					});
					let y = l.nativeBytes(), S = On(n, e.workingBytes, {
						nativeBytes: y,
						preparedBytes: _
					});
					if (!S.ok && _ > C) {
						let t = On(a, e.workingBytes, {
							nativeBytes: y,
							preparedBytes: C
						});
						if (t.ok) {
							for (let e of h.splice(c)) e.release();
							for (let { plan: e } of a) g.delete(e.key);
							_ = C, S = t;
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
					let t = b.get(Nn(e)), n = t && f.cache.tryAcquireBandlimited(t.plan, t.info);
					if (!(!t || !n)) try {
						return {
							settings: Mn(e),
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
			g(), a?.dispose(), d.clear(), p.clear(), n = null, i = void 0;
		}
	};
}
//#endregion
//#region src/music/samplePlaybackAssets.ts
var In = (e, t) => JSON.stringify([
	e.sample.mode,
	e.sample.adsr,
	t
]);
function Ln(e, t) {
	let n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new WeakMap();
	function s(e) {
		let t = a.get(e);
		return t || (t = { bytes: e.length * e.numberOfChannels * Float32Array.BYTES_PER_ELEMENT }, a.set(e, t)), t;
	}
	let c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f, p, m = 0, h, g = (e, t) => JSON.stringify([e, t]), _ = /* @__PURE__ */ new Map(), v = [], y = null, b;
	function x(e, t) {
		n.delete(e), t.controller.abort(), t.lease?.release();
	}
	function S() {
		for (let [e, t] of n) x(e, t);
		for (let [e, t] of i) w(e, t);
		c.clear(), l.clear(), u.clear(), d.clear(), f = void 0, p = void 0, _.clear(), v = [], b?.dispose(), b = void 0, y = null;
	}
	function C(a, s, c) {
		y !== c && (S(), y = c), h = s;
		let f = /* @__PURE__ */ new Map();
		_.clear(), v = a.filter(o);
		let p = new Map(v.map((e) => [e.id, e]));
		for (let [e, t] of i) {
			let n = p.get(t.instrumentId), i = n && r(n) ? n.sample.zones.find((e) => e.id === t.zone.id) : void 0, a = n && i ? Yt(n, i, s) : void 0;
			(!n || !r(n) || !i || t.key !== (a?.source?.key ?? a?.issue?.message) || t.settings !== In(n, i)) && (d.delete(e), l.delete(e), u.delete(e), w(e, t));
		}
		if (s) {
			for (let e of v) if (!r(e)) try {
				f.set(e.id, {
					instrument: e,
					source: Jt(e, s)
				});
			} catch (t) {
				_.set(e.id, {
					code: t instanceof H ? t.code : "source-unavailable",
					message: t instanceof Error ? t.message : "Sample source unavailable."
				});
			}
		}
		for (let [e, t] of n) f.get(e)?.source.key !== t.key && x(e, t);
		if (c?.state === "running") {
			b ??= Gt({
				decode: (e) => c.decodeAudioData(e),
				scope: t
			});
			for (let [t, { instrument: r, source: i }] of f) {
				if (n.has(t)) continue;
				let a = {
					key: i.key,
					controller: new AbortController()
				};
				n.set(t, a), b.acquire(i, c.sampleRate, a.controller.signal).then((r) => {
					if (n.get(t) !== a) {
						r.release();
						return;
					}
					a.lease = r, e();
				}, (i) => {
					n.get(t) === a && (a.issue = {
						code: i instanceof H ? i.code : "decode-failed",
						message: `Instrument "${r.name}": ${i instanceof Error ? i.message : "Sample could not be decoded."}`
					}, e());
				});
			}
		}
	}
	function w(e, t) {
		i.delete(e), t.controller.abort(), t.lease?.release(), p === t && (p = void 0);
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
			a.entries.push([n, r]), a.lastUsed = Math.max(a.lastUsed, r.lastUsed), a.protected ||= r.pins > 0 || c.has(n) || l.has(n) || r.instrumentId === e, t.set(i, a);
		}
		let n;
		for (let e of t.values()) !e.protected && (!n || e.lastUsed < n.lastUsed) && (n = e);
		if (!n) return !1;
		for (let e of n.entries) w(...e);
		return !0;
	}
	function E() {
		l.size && [...l].every((e) => {
			let t = i.get(e);
			return t?.lease || t?.issue;
		}) && l.clear();
	}
	function D(n, r, a, o = !1) {
		let d = y, f = h, g = b;
		if (d?.state !== "running" || !f || !g) return;
		let _ = i.get(a);
		if (_) {
			if (_.issue?.code !== "decode-budget" || !o) return;
			w(a, _);
		}
		let { source: v, issue: x } = Yt(n, r, f), S = new AbortController(), C = {
			key: v?.key ?? x.message,
			controller: S,
			instrumentId: n.id,
			zone: r,
			settings: In(n, r),
			pins: 0,
			lastUsed: ++m,
			issue: x
		};
		if (i.set(a, C), !v) return;
		let D = () => c.has(a) || l.has(a) ? T() : u.has(a) && T(n.id);
		g.acquire(v, d.sampleRate, S.signal, D).then(async (e) => {
			if (i.get(a) !== C) {
				e.release();
				return;
			}
			let o = t && s(e.buffer), c = await Dt(n, r, e, g, S.signal, (e, t, n) => d.createBuffer(e, t, n), D);
			if (i.get(a) !== C) {
				c.lease.release();
				return;
			}
			C.sample = c.sample, C.rawAllocation = o;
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
			if (i.get(a) !== C) return;
			let t = e instanceof Error ? e.message : "Sample Zone could not be decoded.";
			C.issue = {
				code: e instanceof H ? e.code : "decode-failed",
				message: t.startsWith("Instrument ") ? t : `${Tt(n, r)}: ${t}`
			};
		}).finally(() => {
			i.get(a) === C && (u.delete(a), p === C && (p = void 0), E(), A(), e());
		});
	}
	function O(e, t) {
		let n = c;
		c = new Set(Array.from(e, ([e, t]) => Array.from(t, (t) => g(e.id, t.id))).flat());
		for (let [t, r] of e) for (let e of r) {
			let r = g(t.id, e.id);
			D(t, e, r, !n.has(r));
			let a = i.get(r);
			a && !n.has(r) && (a.lastUsed = ++m);
		}
		f = t, A();
	}
	function k() {
		return [...c].some((e) => {
			let t = i.get(e);
			return t && !t.issue && !t.lease;
		});
	}
	function A() {
		if (!(p || l.size || u.size || !f || y?.state !== "running" || !h || k())) for (let [e, t] of f) for (let n of t) {
			let t = g(e.id, n.id);
			if (d.has(t) || (d.add(t), c.has(t) || i.has(t))) continue;
			D(e, n, t);
			let r = i.get(t);
			if (r && !r.issue) {
				p = r;
				return;
			}
		}
	}
	function j(e, t = !1) {
		if (y?.state !== "running" || !h || !b) return !1;
		t || (l = new Set(e.sample.zones.map((t) => g(e.id, t.id))));
		for (let n of e.sample.zones) {
			let r = g(e.id, n.id);
			D(e, n, r, !0);
			let a = i.get(r);
			t && a && !a.lease && !a.issue && u.add(r);
		}
		return E(), !0;
	}
	return {
		sync: C,
		relievePressure: T,
		retainedRequiredBytes() {
			let e = /* @__PURE__ */ new Set();
			for (let t of n.values()) t.lease && e.add(s(t.lease.buffer));
			for (let t of c) {
				let n = i.get(t);
				n?.lease && (e.add(s(n.lease.buffer)), n.rawAllocation && e.add(n.rawAllocation));
			}
			let t = 0;
			for (let n of e) t += n.bytes;
			return t;
		},
		clear: S,
		prepareZones: O,
		prepareInstrument: j,
		cancelLivePreparation(e) {
			for (let t of u) {
				let n = i.get(t);
				n?.instrumentId === e && (u.delete(t), !n.lease && !c.has(t) && !l.has(t) && !d.has(t) && w(t, n));
			}
			A();
		},
		zone(e, t, n = !0) {
			let r = i.get(g(e, t));
			return n && r?.lease && (r.lastUsed = ++m), r;
		},
		get: (e) => n.get(e)?.lease,
		issue: (e) => _.get(e) ?? n.get(e)?.issue,
		retrySingle(e) {
			let t = n.get(e);
			t?.issue && x(e, t);
		},
		hasReady(e) {
			return !!(n.get(e)?.lease || [...i.values()].some((t) => t.instrumentId === e && t.lease));
		},
		key: (e) => n.get(e)?.key,
		isPending(e) {
			let t = (e) => !e.issue && !e.lease, r = n.get(e);
			return !!(r && t(r));
		},
		hasPendingNeededZones: k,
		readDurationFailure(e, t) {
			if (r(e)) {
				for (let n of e.sample.zones) {
					let r = i.get(g(e.id, n.id));
					if (r?.issue?.code === "duration-limit" && Yt(e, n, t).source?.key === r.key) return { zoneId: n.id };
				}
				return;
			}
			let a = n.get(e.id);
			if (a?.issue?.code === "duration-limit") try {
				if (Jt(e, t).key === a.key) return { zoneId: void 0 };
			} catch {}
		},
		readStates: () => v.flatMap((e) => {
			if (r(e)) return e.sample.zones.map((t) => {
				let n = i.get(g(e.id, t.id)), r = n?.issue;
				return {
					instrumentId: e.id,
					assetId: t.audioAssetId,
					zoneId: t.id,
					phase: r ? "error" : n?.lease ? "ready" : n ? "decoding" : "idle",
					...r && { error: r }
				};
			});
			let t = n.get(e.id), a = _.get(e.id) ?? t?.issue;
			return {
				instrumentId: e.id,
				assetId: e.sample.audioAssetId,
				phase: a ? "error" : t?.lease ? "ready" : t ? "decoding" : "idle",
				...a && { error: a }
			};
		}),
		readReasons: () => {
			let e = Object.create(null);
			for (let [t, r] of n) e[t] = r.issue?.message ?? (r.lease ? null : "Sample audio is still decoding.");
			for (let [t, n] of _) e[t] = n.message;
			for (let t of i.values()) {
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
var Rn = {
	names: [],
	varying: [],
	nonlinear: [],
	conditional: []
}, zn = /* @__PURE__ */ new WeakMap(), Bn = /* @__PURE__ */ new WeakMap(), Vn = (e) => [...new Set(e.flat())];
function Hn(e) {
	let t = zn.get(e);
	if (t) return t;
	let n;
	switch (e.kind) {
		case "number":
		case "note":
		case "vel": return Rn;
		case "param":
			n = {
				...Rn,
				names: [e.name],
				varying: [e.name]
			};
			break;
		case "midiToHz": {
			let t = Hn(e.input);
			n = {
				...t,
				nonlinear: t.varying
			};
			break;
		}
		case "compare":
		case "select": {
			let t = Vn((e.kind === "compare" ? [e.left, e.right] : [
				e.condition,
				e.whenTrue,
				e.whenFalse
			]).map((e) => Hn(e).names));
			n = {
				...Rn,
				names: t,
				conditional: t
			};
			break;
		}
		default: {
			let t = Hn(e.left), r = Hn(e.right), i = Vn([t.names, r.names]), a = Vn([t.varying, r.varying]);
			n = {
				names: i,
				varying: a,
				nonlinear: e.kind === "mul" && t.varying.length && r.varying.length || e.kind === "div" && r.varying.length ? a : Vn([t.nonlinear, r.nonlinear]),
				conditional: Vn([t.conditional, r.conditional])
			};
		}
	}
	return zn.set(e, n), n;
}
function Un(e) {
	return Hn(e).names;
}
function Wn(e) {
	let t = Bn.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
	function o(e, t) {
		let { names: o, nonlinear: s, conditional: c } = Hn(e);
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
	return Bn.set(e, c), c;
}
//#endregion
//#region src/music/instrumentAdaptiveRamp.ts
function Q(e, t) {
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
			let d = Math.abs(u - r) / Q(r, t.frequency);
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
function $(e, t, n) {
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
function Jn(e, t, n) {
	let r = 1 - e;
	return 3 * r * r * e * t + 3 * r * e * e * n + e * e * e;
}
function Yn(e, t, n) {
	let r = 1 - e;
	return 3 * (r * r * t + 2 * r * e * (n - t) + e * e * (1 - n));
}
function Xn(e, t, n, r) {
	if (e === 0 || e === 1) return e;
	let i = e + (r ? 1e-14 : -1e-14), a = 0, o = 1;
	for (let e = 0; e < 44; e++) {
		let e = (a + o) * .5;
		Jn(e, t, n) < i ? a = e : o = e;
	}
	return r ? o : a;
}
function Zn(e, t, n, r) {
	let i = (t - e) / 3, a = Jn(e, n, r), o = Jn(t, n, r);
	return [
		a,
		a + i * Yn(e, n, r),
		o - i * Yn(t, n, r),
		o
	];
}
function Qn(e, t, n, r, i, o, s) {
	let c = t.frame - e.frame, l = (n - e.frame) / c, u = (r - e.frame) / c;
	if (u - l < 1e-8) return !1;
	let d = t.value - e.value, f = a(e.easing, l, e.bezier), p = a(e.easing, u, e.bezier), m, h, g;
	if (e.easing === "bezier") {
		let [t, n, r, i] = e.bezier ?? [
			.25,
			.1,
			.25,
			1
		], a = Xn(l, t, r, !1), o = Xn(u, t, r, !0), s = Zn(a, o, t, r), c = Zn(a, o, n, i), d = (p - f) / (u - l);
		g = Math.max(...c.map((e, t) => Math.abs(e - (f + (s[t] - l) * d)))) + 1e-13 * (1 + Math.abs(d)), m = Math.min(...c), h = Math.max(...c);
	} else {
		let t = $(e.easing, l, u);
		if (t === void 0) return !1;
		g = t * (u - l) ** 2 / 8, m = Math.min(f, p) - g, h = Math.max(f, p) + g;
	}
	let _ = e.value + d * m, v = e.value + d * h, y = Math.min(_, v), b = Math.max(_, v), x = (1 + Math.abs(e.value) + Math.abs(t.value)) * 1e-10;
	return y - x >= Math.max(0, i.min ?? -Infinity) && b + x <= Math.min(o, i.max ?? Infinity) && g * Math.abs(d) + x <= Q(y, s);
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
	let r = Wn(e), i = Object.entries(t).filter(([e]) => {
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
function br(t, n, r, i, a, o, s, c) {
	let l = Un(t).filter((e) => n[e]);
	if (!l.length) return;
	if (l.some((e) => n[e].some((e, t, n) => mr(e) && e.frame < a - 1 && n[t + 1]?.frame > i))) {
		let e = c.cacheKey === void 0 ? void 0 : `${sr(n)}:${sr(t)}:${c.cacheKey}`;
		if (c.unitScale === void 0 || l.length !== 1) return xr(l, n, r, i, a, o, s, c, e);
		let u = l[0], d = `${sr(n[u])}:${sr(r.get(u))}:${c.sampleRate}:${c.max}:${c.frequency}:${c.unitScale}:${i}:${a}`, f = nr.get(d);
		if (f) {
			if (f.length > s) throw fr(s);
			return nr.delete(d), nr.set(d, f), f;
		}
		let p = xr(l, n, r, i, a, o, s, c, e);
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
	for (let t of l) {
		let o = n[t];
		for (let n = Math.max(0, e(o, i) - 1); n < o.length; n++) {
			let e = o[n], i = o[n + 1];
			if (e.frame >= a || (d(e.frame), !i)) break;
			e.easing === "step" ? (d(i.frame - 1), d(i.frame, "set")) : yr(e, i, r.get(t), d);
		}
	}
	return [...u].sort(([e], [t]) => e - t).map(([e, t]) => ({
		sample: e,
		kind: t,
		level: c.validate(o(e))
	}));
}
function xr(t, n, r, i, a, o, s, c, l) {
	let u = /* @__PURE__ */ new Map();
	function d(e, t = "ramp") {
		(!u.has(e) || t === "set") && u.set(e, t);
	}
	for (let o of t) {
		let t = n[o], s = Math.max(0, e(t, i) - 1);
		for (let e = s; e < t.length; e++) {
			let n = t[e], i = t[e + 1];
			if (d(n.frame, t[e - 1]?.easing === "step" ? "set" : "ramp"), n.frame >= a || !i) break;
			n.easing === "step" ? d(i.frame - 1) : n.easing === "linear" && yr(n, i, r.get(o), d);
		}
	}
	let f = [...u.keys()].sort((e, t) => e - t), p = /* @__PURE__ */ new Map(), m = c.unitScale === void 0 || t.length !== 1 ? void 0 : {
		track: n[t[0]],
		declaration: r.get(t[0]),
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
		let p = Math.max(i, s), v = Math.min(a - 1, d);
		if (u.get(d) === "set") {
			_(p, o(p));
			continue;
		}
		if (!t.some((t) => {
			let r = n[t], i = e(r, s);
			return i > 0 && i < r.length && mr(r[i - 1]);
		})) {
			_(p, o(p)), _(v, o(v));
			continue;
		}
		let y = s + Math.floor((p - s) / h) * h, b = m ? e(m.track, s) : 0;
		for (let e = y; e < d && e <= v; e += h) {
			let t = Math.min(d, e + h);
			if ((g += t - e + 1) > c.sampleRate * 64) throw Error("Instrument automation exceeds the per-voice sample planning budget.");
			let n;
			if (m && b > 0 && b < m.track.length) {
				let r = m.track[b - 1], i = m.track[b];
				n = lr(`unit:${sr(m.track)}:${sr(m.declaration)}:${c.sampleRate}:${c.max}:${c.frequency}:${e}:${t}`, e, t, (e) => jt(m.declaration, S(m.track, e)), c, () => Qn(r, i, e, t, m.declaration, c.max, c.frequency)), n.outside && (n = void 0);
			}
			let { offsets: r, levels: s, outside: u } = n ?? lr(l === void 0 ? void 0 : `${l}:${e}:${t}`, e, t, o, c), f = n ? m.scale : 1;
			if (u) for (let n = Math.max(i, e); n <= Math.min(a - 1, t); n++) c.validate(u[n - e]);
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = Math.max(p - e, n), o = Math.min(v - e, i);
				a > o || (_(e + a, qn(s[t - 1] * f, s[t] * f, a - n, i - n)), _(e + o, qn(s[t - 1] * f, s[t] * f, o - n, i - n)));
			}
		}
	}
	return _(i, p.get(i)?.level ?? o(i), "set"), _(a - 1, p.get(a - 1)?.level ?? o(a - 1)), [...p.values()].sort((e, t) => e.sample - t.sample);
}
function Sr(e, t, n, r) {
	return t ? jt(e, S(t, n)) : r;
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
	return ve(e), Er(t), {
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
	let o = r / 2, s = n / 127, c = new Map(e.params.map((e) => [e.name, jt(e, i?.[e.name])])), l = new Map(a ? e.params.map((e) => [e.name, e]) : []), u = a && gr(a.tracks, a.start, a.end), d = a ? pr(a.end - a.start, r, !!u) : 0, f = 0;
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
		let m = e.kind === "value" ? e.value : e.scale, h = m.kind === "param" ? 1 : o === "gain" && m.kind === "mul" && (m.left.kind === "param" && m.right.kind === "vel" || m.right.kind === "param" && m.left.kind === "vel") ? s : void 0, g = u ? wr(m) : 0, _ = u && a ? JSON.stringify([
			r,
			i,
			g & 1 ? t : 0,
			g & 2 ? n : 0,
			Un(m).filter((e) => !a.tracks[e]).map((e) => c.get(e))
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
function Br(e, t, n, r, i, a) {
	let { plan: o, note: s, velocity: c, startSample: l, offSample: u, endSample: d, boundaryFade: f } = t;
	if (o.sampleRate !== e.sampleRate || n.context !== e) throw Error("Instrument voice context mismatch.");
	let p = (e) => yn(e, o.sampleRate), m = e.createGain();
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
				t || u.set(a, t = Lr(e, s)), s = t.add().node, h.push(s);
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
}, fi = /* @__PURE__ */ ni(() => new di(), /* @__PURE__ */ ri(1)), pi = N.bytes + 4096, mi = new TextEncoder(), hi = new TextDecoder("utf-8", { fatal: !0 }), gi = (e) => typeof e == "number" && Number.isSafeInteger(e) && e >= 0, _i = (e) => typeof e == "string" && e.length > 0 && e.length <= 256, vi = gi, yi = _i, bi = (e) => e.length <= 1048576 && mi.encode(e).byteLength <= 1048576;
function xi(e, t) {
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
var Si = [100, 250];
function Ci(e, t) {
	return e === "worker-timeout" || e === "worker-unavailable" ? Si[t - 1] : void 0;
}
async function wi(e) {
	let t = mi.encode(e), n = globalThis.crypto?.subtle ? new Uint8Array(await crypto.subtle.digest("SHA-256", t)) : fi(t);
	return Array.from(n, (e) => e.toString(16).padStart(2, "0")).join("");
}
function Ti(e, t) {
	return !e || typeof e != "object" || Array.isArray(e) ? !1 : Object.keys(e).length === t.length && t.every((t) => Object.prototype.hasOwnProperty.call(e, t));
}
var Ei = [
	"requestId",
	"projectGeneration",
	"instrumentId",
	"sourceDigest",
	"compilerVersion"
];
function Di(e) {
	if (!Ti(e, Ei) || !gi(e.requestId) || !gi(e.projectGeneration) || !_i(e.instrumentId) || typeof e.sourceDigest != "string" || !/^[0-9a-f]{64}$/.test(e.sourceDigest) || e.compilerVersion !== 6) throw Error("Invalid Instrument compiler identity.");
	return e;
}
function Oi(e, t) {
	if (!(e instanceof ArrayBuffer) || e.byteLength > pi) throw Error("Invalid Instrument compiler response size or type.");
	let n = JSON.parse(hi.decode(e));
	if (!Ti(n, ["identity", "result"])) throw Error("Invalid Instrument compiler response.");
	let r = Di(n.identity);
	if (Ei.some((e) => r[e] !== t[e])) throw Error("Stale Instrument compiler response.");
	let i = n.result;
	if ((Ti(i, ["ok", "ir"]) || Ti(i, [
		"ok",
		"ir",
		"warning"
	])) && i.ok === !0) return ye(i.ir), "warning" in i ? {
		ok: !0,
		ir: i.ir,
		warning: ki(i.warning, !0)
	} : {
		ok: !0,
		ir: i.ir
	};
	if (!Ti(i, ["ok", "diagnostic"]) || i.ok !== !1) throw Error("Invalid Instrument compiler status.");
	return {
		ok: !1,
		diagnostic: ki(i.diagnostic, !1)
	};
}
function ki(e, t) {
	if (!Ti(e, [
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
	].every((e) => gi(e) && e >= 1)) throw Error("Invalid Instrument compiler diagnostic.");
	return e;
}
//#endregion
//#region src/music/instrumentParameterValidation.ts
var Ai = /* @__PURE__ */ new WeakMap();
function ji(e, t) {
	return Number.isFinite(e) && Number.isFinite(t) ? {
		min: e,
		max: t
	} : void 0;
}
function Mi(e, t, n) {
	if (e === ">" || e === ">=") return Mi(e === ">" ? "<" : "<=", n, t);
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
function Ni(e, t) {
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
			let n = Ni(e.input, t);
			return n ? ji(440 * 2 ** ((n.min - 69) / 12), 440 * 2 ** ((n.max - 69) / 12)) : void 0;
		}
		case "compare": {
			let n = Ni(e.left, t), r = Ni(e.right, t);
			return n && r ? Mi(e.operator, n, r) : void 0;
		}
		case "select": {
			let n = Ni(e.condition, t);
			if (n?.min === 0 && n.max === 0) return Ni(e.whenFalse, t);
			if (n && (n.min > 0 || n.max < 0)) return Ni(e.whenTrue, t);
			let r = Ni(e.whenTrue, t), i = Ni(e.whenFalse, t);
			return n && r && i ? {
				min: Math.min(r.min, i.min),
				max: Math.max(r.max, i.max)
			} : void 0;
		}
		default: {
			let n = Ni(e.left, t), r = Ni(e.right, t);
			if (!n || !r) return;
			if (e.kind === "add") return ji(n.min + r.min, n.max + r.max);
			if (e.kind === "sub") return ji(n.min - r.max, n.max - r.min);
			if (e.kind === "div" && r.min <= 0 && r.max >= 0) return;
			let i = e.kind === "mul" ? (e, t) => e * t : (e, t) => e / t, a = [
				i(n.min, r.min),
				i(n.min, r.max),
				i(n.max, r.min),
				i(n.max, r.max)
			];
			return ji(Math.min(...a), Math.max(...a));
		}
	}
}
function Pi(e) {
	let t = Ai.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let { name: t, min: n, max: i } of e.params) n !== void 0 && i !== void 0 && r.set(t, {
		min: n,
		max: i
	});
	let i = (e, t, r, i = 0) => {
		for (let a of Un(e)) {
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
			let i = Ni(n, a), l = `${r} must be between ${s} and ${c}`;
			if (i && (i.max < s || i.min > c)) throw Error(`Instrument parameter "${e}" (${t}) is out of range: ${l} for every note.`);
			(!i || i.min < s || i.max > c) && o.set(r, l);
		}
		return o.size ? `Instrument parameter "${e}" (${t}) may be out of range for some notes. ${[...o.values()].join(". ")}.` : null;
	};
	return Ai.set(e, o), o;
}
//#endregion
//#region src/music/instrumentPatchStore.ts
var Fi = 2, Ii = 64, Li = 120;
function Ri(e, t, n, r = Li) {
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = 0, s = 0, c = !1, l = !1, u;
	function d() {
		if (clearTimeout(u), c || l || o >= Fi) return;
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
			}), t(), o >= Fi) break;
		}
		o < Fi && Number.isFinite(n) && (u = setTimeout(d, Math.max(0, n - performance.now())));
	}
	async function f(r, o) {
		let { instrumentId: l } = r.status, u = () => !c && s === o && i.get(l) === r && !r.controller.signal.aborted, d = (e, n, i) => {
			if (!u()) return;
			let a = Ci(e, r.attempts);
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
			if (!bi(r.source)) {
				d("source-limit", "Instrument source is too large.");
				return;
			}
			let i = await wi(r.source);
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
					parameters: At(t.ir),
					warning: t.warning
				};
			}
			a.delete(s), a.set(s, c), a.size > Ii && a.delete(a.keys().next().value);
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
				capabilities: Wn(a.ir),
				validateValue: Pi(a.ir)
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
function zi(e, t, n) {
	let r = t * 60 / n;
	return [
		4,
		3,
		2,
		1
	].map((t) => e - Math.round(t * r));
}
function Bi(e, t, n, r, i) {
	let a = yn(n, e.sampleRate), o = e.createOscillator(), s = e.createGain();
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
function Vi(e, t, n, r, i, a) {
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
var Hi = 8, Ui = 5e3, Wi = 10, Gi = 60;
function Ki(e, t, n) {
	if (!t?.tracks || n === void 0) return t?.values;
	let r = n + (t.offsetFrames ?? 0), i = Wn(e), a = { ...t.values };
	for (let [e, n] of Object.entries(t.tracks)) {
		if (!i[e]?.supported) continue;
		let t = S(n, r);
		t !== void 0 && (a[e] = t);
	}
	return a;
}
function qi(e) {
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
					Fr(t.context, n.ir);
					let a = Math.round(t.context.currentTime * i) + 256, { oneShotSamples: c } = Or(n.ir, i), d = a + (c ?? i * Wi), f = zr(n.ir, {
						identity: {
							occurrence: 0,
							clipId: "",
							scoreId: "",
							noteId: String(l)
						},
						note: u.pitch,
						velocity: u.velocity,
						parameterValues: Ki(n.ir, u.automation, u.automationFrame),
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
			deadline: performance.now() + Ui,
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
		return a() >= Hi ? {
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
			let t = vt(a, s ?? (() => ({
				node: o,
				release() {}
			})));
			for (let o of r) {
				d = o;
				let { prepared: r, lease: s } = o, m = r.settings.mode === "one-shot", g = !m && r.loop ? Gi * a.sampleRate : void 0, _ = Math.round(r.settings.adsr.release * a.sampleRate), v = ft(r, l, {
					startSample: 0,
					offSample: g ?? 2 ** 53 - 1,
					pitch: n.pitch,
					velocity: n.velocity
				}, 2 ** 53 - 1), y, b = _t(a, t, r, n.pitch, s.retain(), () => {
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
									h || (h = !0, i.holdLimit(Gi));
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
		if (a() + r.length > Hi) return {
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
				let i = !a && r.loop ? y + Gi * d.sampleRate : 2 ** 53 - 1, m = ft(r, v, {
					startSample: y,
					offSample: i,
					pitch: n.pitch,
					velocity: n.velocity
				}, 2 ** 53 - 1), g = gt(d, l?.node ?? h, r.buffer, m.sample, 0, 0, () => {
					f(S, Math.round(d.currentTime * d.sampleRate)), p(_, S, "released"), e.onChanged();
				}), S = {
					plan: m,
					end: m.endSample,
					oneShot: a,
					releaseSamples: o,
					holdLimit: i === 2 ** 53 - 1 ? void 0 : {
						sample: i,
						report() {
							x || (x = !0, s.holdLimit(Gi));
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
function Ji(e) {
	let t = e.createWaveShaper();
	return t.curve = new Float32Array([-1, 1]), t.oversample = "none", t;
}
//#endregion
//#region src/music/musicStereoMix.ts
function Yi(e, t, n) {
	let r = t.add(n);
	return e.connect(r.node), () => {
		try {
			e.disconnect(r.node);
		} finally {
			r.dispose();
		}
	};
}
function Xi(e, t, n) {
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
function Zi(e, t) {
	let n = Lr(e, t), r = /* @__PURE__ */ new Map();
	function i(t) {
		let i = r.get(t.id);
		if (i) return i.update(t), i;
		let a = Xi(e, t.gain, t.balance), o = t.order, s = Yi(a.output, n, o), c = {
			mix: Lr(e, a.input),
			count: 0,
			update(e) {
				e.order !== o && (s(), o = e.order, s = Yi(a.output, n, o)), a.update(e.gain, e.balance);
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
		let n = Xi(e, t.gain, t.balance), r = i(t.layer), a = Yi(n.output, r.mix, t.order), o = !0, s = t;
		r.count++;
		function c() {
			try {
				a();
			} finally {
				--r.count === 0 && r.dispose();
			}
		}
		return {
			mix: Lr(e, n.input),
			update(e) {
				if (o) {
					if (e.layer.id !== s.layer.id || e.order !== s.order) {
						let t = i(e.layer);
						t.count++, c(), r = t, a = Yi(n.output, r.mix, e.order);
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
//#region src/music/musicPlaybackStatus.ts
var Qi = {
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
function $i(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + Math.floor((r - n) / 2);
		e[i].startSample < t ? n = i + 1 : r = i;
	}
	return n;
}
function ea(e, t, n) {
	return n <= t ? 0 : $i(e, n) - $i(e, t);
}
function* ta(e, t, n, r, i) {
	let a = -1, o = 0;
	for (let s = $i(e, t); s < e.length && e[s].startSample < n; s++) {
		let t = e[s];
		if (r && (a !== t.startSample && (a = t.startSample, o = 0), ++o > 40)) {
			i?.(t), s = $i(e, t.startSample + 1) - 1;
			continue;
		}
		yield t;
	}
}
function na(e, t) {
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
	for (let s of ta(e, t.start, n, hr(t.automationTracks), o)) {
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
var ra = Object.freeze({
	seconds: 8,
	voices: 512,
	inventory: 8192
});
function ia(e, t, n, r) {
	let i = e.filter((e) => e.endSample + (Ee(e) ? r : 0) > t), a = De(i);
	if (a.count > ee.scheduledNodes || Oe(a) || i.filter((e) => e.identity.origin === "script").length > _.liveVoices) return !1;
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
function aa(e, t, n, r) {
	let i = {
		ok: !1,
		code: "sample-seek-history-unavailable"
	};
	if (!Number.isSafeInteger(e) || e < 0 || e === 2 ** 53 - 1 || !Number.isSafeInteger(t) || t <= 0 || !Number.isSafeInteger(t * ra.seconds)) throw RangeError("Invalid Sample seek position or rate.");
	let a = we(t), o = Te(a), s = Math.max(0, e - t * ra.seconds), c = 0;
	function l(t) {
		let r = n({
			fromSample: t,
			endExclusive: e
		});
		if (r === null) return i;
		let a = [];
		for (let t of r) {
			if (++c > ra.inventory) return {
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
		let t = f[e], n = t.endSample + (Ee(t) ? o : 0);
		t.startSample < p && n > p && (p = t.startSample);
	}
	let m = f.filter((e) => e.startSample >= p);
	if (p >= s && m.length <= ra.voices) {
		let n = Ne(xe(t), a), r = [], o = /* @__PURE__ */ new Map(), s;
		try {
			s = n.schedule(m, e + 1);
		} catch (e) {
			if (e instanceof je || e instanceof z) return i;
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
	return _.ok ? _ !== d && _.attacks.find((t) => t.endSample > e)?.startSample !== g ? i : ia(_.attacks, g, e, o) ? {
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
var oa = 64, sa = 163840, ca = 256, la = "Instrument curve planning Worker is unavailable.";
function ua(e, t, n) {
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
		}), ("voice" in e) && (a += e.voice.plan.automationEvents ?? 0); (a > sa || h.size > ca) && h.size > 1;) {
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
		r?.terminate(), r = void 0, p.clear(), m.clear(), f.clear(), c = !l, l = !1, n?.(la), queueMicrotask(e);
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
				throw Error(la);
			}
			let w = m.get(x);
			if (w) {
				w.attack = n.startSample;
				return;
			}
			if (p.size >= oa) return;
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
				if (v(), c) throw Error(la);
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
var da = 25, fa = .4, pa = .08, ma = .025, ha = 400, ga = 5, _a = 5e3, va = 1e3, ya = 128, ba = [100, 250], xa = 256, Sa = be.active + be.retiring, Ca = 64, wa = /* @__PURE__ */ new Set([
	"click",
	"pointerdown",
	"pointerup",
	"mousedown",
	"touchend",
	"keydown",
	"keyup"
]);
function Ta(e) {
	return e instanceof Event && e.isTrusted && wa.has(e.type) && (typeof navigator > "u" || !navigator.userActivation || navigator.userActivation.isActive);
}
function Ea(e) {
	let i = null, a = null, s = !1, c = null, u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map(), h, y = null, b = null, x = null, S = null, C = 1, w = "idle", T = "idle", E = null, D = _n, O = null, k = null, A = null, j, M = !1, N = !1, P = 0, te = 0, ae, F, I = 0, L = null, oe = !1, se = /* @__PURE__ */ new Set(), ce = !1, le = -1, ue = 0, de = null, fe = !1, pe = null, me = null, he = !1, R = Qi, ge = /* @__PURE__ */ new Set(), _e = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map(), ye = null, Ce = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map(), Ae = /* @__PURE__ */ new Set(), B = /* @__PURE__ */ new Map(), je = /* @__PURE__ */ new Set(), Me = !1, V = 0, H = /* @__PURE__ */ new WeakMap(), Pe = ua(() => Q(), e.createPlanningWorker, (e) => {
		X("instrument-curve-worker", e);
	}), Fe = xt(), Ie = dn(), Le = {}, Re = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new Map();
	function Be(e, t) {
		let n = e.get(t);
		return n || e.set(t, n = {}), n;
	}
	let Ve, He = [], Ue = e.editorSampleInterpolation, We = Ue && !e.samplePreparationScope ? Wt() : void 0, Ge = e.samplePreparationScope ?? We, U = Ue && Ge ? Fn(Ge, (e, { consumer: t, placementId: n }, r) => {
		tt(e, t, n, r), Y();
	}) : void 0, Ke = (e) => Ue?.enabledInstrumentIds.has(e) === !0, qe = Ue?.now ?? (() => performance.now()), Je = 0, Ye = /* @__PURE__ */ new Map(), W, G, Xe, Ze = !1, K = Ln(() => Q(), Ge), q = Ri(e.compiler, (e) => {
		e && y && $e(y, e), e && yn(), Y(), L?.readinessDeadline != null && queueMicrotask(Q);
	}, pt), Qe = qi({
		output: () => y && b ? {
			context: y,
			destination: b
		} : null,
		patch: q.getCurrentPatch,
		worklet: () => T,
		timelinePlans: () => z.keys(),
		onReservationBudgetExceeded(e, t) {
			X("worklet-reservation-budget", `Instrument "${Z(e)?.name ?? e}" audition could not fit in the AudioWorklet reservation budget.`, t ? {
				clipId: t,
				occurrence: 0,
				scoreId: "",
				noteId: ""
			} : void 0, 1, e);
		},
		onChanged() {
			he = !0, Y();
		}
	});
	function $e(e, t) {
		try {
			Fr(e, t);
		} catch {}
	}
	function J() {
		return y ? Math.round(y.currentTime * y.sampleRate) : 0;
	}
	function Y() {
		if (M) return;
		let e = J(), t = q.getStatuses(), n = [..._e.values(), ...Ye.values()], r = i?.id ?? null, a = i?.generation ?? null, o = y?.sampleRate ?? null, s = [], c = 0, l = 0, u = 0;
		for (let t of z.values()) {
			if (t.plan.startSample > e || t.endSample <= e || (t.releaseSample <= e ? l++ : c++, (t.plan.rawWork !== null || (t.plan.worklets?.raw ?? 0) > 0) && u++, t.compositionId !== r || t.documentGeneration !== a)) continue;
			let { revision: n } = t;
			s.some((e) => e.clipId === n.clipId && e.instrumentId === n.instrumentId && e.patchDigest === n.patchDigest) || s.push(n);
		}
		let d = R.instrumentVoiceRevisions, f = d.length === s.length && s.every((e, t) => e.clipId === d[t].clipId && e.instrumentId === d[t].instrumentId && e.patchDigest === d[t].patchDigest), p = K.readReasons(), m = R.sampleReasons ?? {}, h = Object.keys(p), g = h.length === Object.keys(m).length && h.every((e) => Object.prototype.hasOwnProperty.call(m, e) && p[e] === m[e]), _ = K.readStates(), v = R.samplePreparation ?? [], b = _.length === v.length && _.every((e, t) => {
			let n = v[t];
			return e.instrumentId === n.instrumentId && e.assetId === n.assetId && e.zoneId === n.zoneId && e.phase === n.phase && e.error?.code === n.error?.code && e.error?.message === n.error?.message;
		}), x = L !== null || W !== void 0, S = Qe.getCounts();
		if (!(r === R.compositionId && a === R.documentGeneration && x === R.starting && Xe === R.sampleInterpolationProgress && de === R.startCancellation && o === R.sampleRate && w === R.context && T === R.worklet && S.active === R.audition.active && S.pending === R.audition.pending && c === R.voices.active && l === R.voices.retiring && u === R.voices.raw && P === R.voices.skipped && g && b && f && t.length === R.instruments.length && t.every((e, t) => e === R.instruments[t]) && n.length === R.diagnostics.length && n.every((e, t) => e === R.diagnostics[t]))) {
			R = {
				compositionId: r,
				documentGeneration: a,
				starting: x,
				startCancellation: de,
				sampleRate: o,
				context: w,
				worklet: T,
				voices: {
					active: c,
					retiring: l,
					raw: u,
					skipped: P
				},
				instruments: t,
				sampleReasons: g ? R.sampleReasons : p,
				samplePreparation: b ? R.samplePreparation : _,
				instrumentVoiceRevisions: f ? d : s,
				diagnostics: n,
				audition: S,
				...Xe && { sampleInterpolationProgress: Xe }
			};
			for (let e of ge) try {
				e();
			} catch {}
		}
	}
	function X(e, t, n, r = 1, o) {
		let s = n?.clipId ?? null, c = n?.noteId || null, l = JSON.stringify([
			e,
			s,
			c,
			o
		]), u = _e.get(l);
		!u && _e.size >= Ca && _e.delete(_e.keys().next().value), _e.set(l, {
			code: e,
			message: t,
			count: (u?.count ?? 0) + r,
			lastFrame: a?.frame ?? null,
			instrumentId: o ?? i?.placements.find((e) => e.clip.id === s)?.clip.instrumentId ?? null,
			placementId: s,
			noteId: c
		});
	}
	function tt(e, t, n, r) {
		let i = JSON.stringify([
			Je,
			t,
			e.code,
			e.reason,
			e.instrumentId,
			e.assetId,
			e.zoneId,
			e.attack?.placementId ?? n,
			e.attack?.pitch ?? r
		]), o = Ye.get(i);
		!o && Ye.size >= Ca && Ye.delete(Ye.keys().next().value), Ye.set(i, {
			key: i,
			code: e.code,
			message: o?.message ?? e.message,
			count: (o?.count ?? 0) + 1,
			lastFrame: a?.frame ?? null,
			instrumentId: e.instrumentId ?? null,
			placementId: e.attack?.placementId ?? n ?? null,
			noteId: o?.noteId ?? e.attack?.noteId ?? null
		});
	}
	function rt(e, t, n, r, i) {
		return U.resolve(e, t, n, {
			consumer: r,
			placementId: i
		}, (e) => tt(e, r, i, n));
	}
	function it(e, t, i, a, o) {
		let s = r(e) ? e.sample.zones : [], c = s.length > 0 && (t < Math.min(...s.map((e) => e.noteLow)) || t > Math.max(...s.map((e) => e.noteHigh)));
		tt({
			code: c ? "sample-interpolation-range" : "sample-zone-unassigned",
			reason: c ? "key-range" : "zone-unassigned",
			instrumentId: e.id,
			message: `Instrument ${n(e.name)}: no Sample Zone covers MIDI note ${t} at velocity ${i}.`
		}, a, o, t);
	}
	function at(e, t = !1) {
		let n = z.get(e);
		if (n) {
			z.delete(e), Ae.delete(e), B.delete(e), A?.cancel(e, t);
			try {
				n.graph.dispose();
			} catch {
				X("instrument-graph-dispose", "An Instrument voice could not cleanly disconnect.", e.identity);
			} finally {
				ot(n.releaseInput, e.identity);
			}
		}
	}
	function ot(e, t) {
		try {
			e();
		} catch {
			X("instrument-graph-dispose", "An Instrument mix input could not cleanly disconnect.", t);
		}
	}
	function st(e, t, n) {
		let r = Math.min(n, e.endSample), i = r <= J();
		if (e.plan.startSample >= r || i) {
			let t = i && e.plan.startSample <= r;
			t && A?.trackWorkletEnd(e.plan, r), at(e.plan, t);
			return;
		}
		r >= e.endSample || (e.graph.cut(t, r), e.releaseSample = Math.min(e.releaseSample, t), e.endSample = r, A?.trackWorkletEnd(e.plan, r));
	}
	function ct() {
		let e = [...z.keys()].find((e) => e.seekCarry !== void 0 && !Ae.has(e));
		if (!e || !y) return;
		let t = [...z.values()].filter(({ plan: t }) => t.identity === e.identity && !Ae.has(t));
		if (Ae.size + t.length > Sa) return;
		let n = Math.ceil(y.currentTime * y.sampleRate) + ya;
		for (let e of t) {
			if (e.plan.startSample >= n) {
				at(e.plan);
				continue;
			}
			st(e, n, n + xe(y.sampleRate)), z.has(e.plan) && (A?.fadeSeekCarry(e.plan, e.endSample), Ae.add(e.plan));
		}
	}
	function ut() {
		let e = J(), t = xe(y?.sampleRate ?? 0);
		te = e;
		let n = 0;
		for (let r of z.values()) st(r, e, r.plan.startSample <= e && n < be.retiring ? e + t : e), z.has(r.plan) && (r.releaseSample = Math.min(r.releaseSample, e), B.has(r.plan) || (te = Math.max(te, r.endSample)), n++);
		O = null, k = null, A = y ? Ne(t, we(y.sampleRate)) : null;
		for (let e of z.values()) A?.trackWorkletEnd(e.plan, e.endSample);
	}
	function dt(e, t) {
		return e.frame + (t - e.sample) / e.sampleRate * e.fps * e.speed;
	}
	function pt(e) {
		if (!a?.playing || a.speed <= 0 || !O || !i || !y || !i.placements.some((t) => t.clip.instrumentId === e)) return null;
		let t = Math.max(O.cursor, k?.cursor ?? 0, J()), n = i.fps * 60 / i.bpm, r = O;
		for (let e = 0; e < 3 && r; e++) {
			let i = r.clock.anchor, a = Math.max(t, i.sample), o = Math.ceil((dt(i, a) + 1e-6) / n) * n, s = Cn(i, o / i.fps);
			if (s >= t && s < r.end) return {
				frame: o,
				sample: s
			};
			if (r.wrapFrame === null) return {
				frame: dt(i, r.end),
				sample: Math.max(t, r.end)
			};
			if (e > 0 && r.end >= t) return {
				frame: r.wrapFrame,
				sample: r.end
			};
			r = mt({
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
	function mt(e) {
		if (!i || !a || !e.anchor) return null;
		let t = e.anchor, n = gn(i, t.frame, a.loopRange), r = Cn(t, n.endFrame / t.fps);
		return r <= t.sample ? null : {
			clock: e,
			end: r,
			endFrame: n.endFrame,
			cursor: t.sample,
			wrapFrame: n.wrapFrame,
			placements: /* @__PURE__ */ new Map(),
			automation: /* @__PURE__ */ new WeakMap(),
			repairs: /* @__PURE__ */ new Map()
		};
	}
	function ht(e, t = !1) {
		if (e === D) return;
		let n = t ? A?.readWorkletEnds() : void 0;
		if (ut(), D = e, O = mt(D), O && t) {
			O.recoverSeek = !0;
			for (let [e, t] of n ?? []) z.has(e) || A?.trackWorkletEnd(e, t);
		}
	}
	function St(e, t) {
		let n = i;
		if (!n || e.speed <= 0) return !1;
		let a = e.frame + ma * e.fps * e.speed;
		return n.placements.some((i) => {
			let { clip: s } = i;
			if (!pn(i, n.durationFrames) || s.outFrame <= e.frame || s.inFrame > a) return !1;
			if (K.hasReady(s.instrumentId)) return !0;
			let c = Z(s.instrumentId);
			if (c && o(c) && r(c)) return !0;
			let l = q.getPatch(s.instrumentId, t);
			return !!(l && (T === "ready" || !l.nodes.some(re)));
		});
	}
	function Ct(e, t = 0, n = !1) {
		if (!a) return;
		e === "play" ? E = null : e !== "tick" && e !== "dispose" && (E = {
			at: performance.now(),
			reason: e
		});
		let r = y?.state === "running" && (i?.placements.length || je.size) ? y : null, o = r && !t ? Math.max(256, xe(r.sampleRate) + 1) / r.sampleRate : t, s = r && a.playing && (e !== "tick" || !D.anchor) && St(a, J()) ? ma : 0, c = r && i?.placements.some(({ clip: e }) => hr(e.automation?.tracks)) ? pa : 0, l = Math.max(o, s, c);
		try {
			ht(Sn(D, {
				...a,
				audio: r,
				leadSeconds: l
			}, e), n);
		} catch {
			D = {
				generation: D.generation,
				anchor: null
			}, ut(), X("invalid-instrument-timing", "Music playback timing is out of range.");
		}
	}
	function Et() {
		for (let e of se) e();
		se.clear(), le = -1;
	}
	function Dt(e, t) {
		if (!(!y || !b)) try {
			let n = Bi(y, b, e, t, () => se.delete(n));
			se.add(n);
		} catch {}
	}
	function Ot(e) {
		let t = O?.clock.anchor;
		if (!ce || !i || !O || !t || t.speed !== 1) return;
		let n = 60 / i.bpm;
		le !== O.clock.generation && (le = O.clock.generation, ue = Math.ceil((t.frame / t.fps + Math.max(0, e - t.sample) / t.sampleRate) / n));
		let r = Math.min(O.end, e + Math.ceil(t.sampleRate * .12)), a = t.frame / t.fps + (e + ya - t.sample) / t.sampleRate;
		ue = Math.max(ue, Math.ceil(a / n));
		for (let i = 0; i < 16; i++) {
			let i = Cn(t, ue * n);
			if (i >= r) break;
			i >= e + ya && Dt(i, ue % 4 == 0), ue++;
		}
	}
	function kt(e, t = "failed") {
		if ((L || oe || W) && (de = e), W) {
			let e = W;
			W = void 0, e.controller.abort(), e.result?.release(), Xe = void 0, t && e.playerVisit?.(t);
		}
		L?.countIn && Et(), L = null, oe = !1;
	}
	function At(e, t, n = !1, r = !0) {
		if (M) return;
		if (W && (t === "tick" || W.revisit && t === "pause" && e.frame === a?.frame && e.fps === a.fps && e.speed === a.speed && e.loopRange?.startFrame === a.loopRange?.startFrame && e.loopRange?.endFrame === a.loopRange?.endFrame)) {
			Q();
			return;
		}
		if (W && t !== "tick" && (kt(t), e = {
			...e,
			playing: !1
		}), !e.playing && G && t !== "tick" && (G(), G = void 0), (L || oe) && a && (t === "tick" || t === "seek" && e.frame === a.frame && e.fps === a.fps && e.speed === a.speed && e.loopRange?.startFrame === a.loopRange?.startFrame && e.loopRange?.endFrame === a.loopRange?.endFrame)) return;
		let o = n && t === "seek" && i?.sampleSeekMode === "resume-loop" && !fe && !L && !oe && !!D.anchor && a?.playing && e.playing && a.speed === 1 && e.speed === 1 && e.fps === a.fps && e.loopRange?.startFrame === a.loopRange?.startFrame && e.loopRange?.endFrame === a.loopRange?.endFrame;
		if (t !== "tick" && t !== "play" && (U?.cancelTrialRequests(), On()), t === "play" && (de = null), a = e, t !== "tick" && yn(), t !== "tick" && t !== "play" && Et(), !y && i?.placements.length && e.playing && w === "idle" && (w = "awaiting-activation"), (!e.playing || e.speed <= 0 || t !== "tick" && t !== "wrap" && t !== "play") && q.advance(null), t === "tick" && e.playing && O && J() >= O.end && e.frame >= O.endFrame) Ct("bounds");
		else if (t === "play" && oe && D.anchor?.frame === e.frame) oe = !1;
		else if (t === "wrap" && k?.clock.anchor && J() < k.end && e.frame >= k.clock.anchor.frame && e.frame <= Math.floor(dt(k.clock.anchor, J())) + 1) E = {
			at: performance.now(),
			reason: "wrap"
		}, D = k.clock, O = k, k = null;
		else {
			t !== "tick" && kt(t);
			let e = D;
			if (Ct(t, 0, o), t === "tick" && e === D) return;
		}
		r && Q();
	}
	function jt() {
		if (y?.state === "closed") {
			U?.update(null, i?.sampleSources), Qe.stopAll("unavailable"), y.removeEventListener("statechange", Pt), y.removeEventListener("sinkchange", Nt);
			for (let e of z.keys()) at(e);
			ve.clear(), ye = null, Mt(), y = null, Fe.stopAll("unavailable", !0), K.clear(), T = "idle", I = 0, clearTimeout(F), N = !1;
		}
		if (!(y || M)) try {
			y = e.createContext(), U?.update(y, i?.sampleSources), S = Ji(y), e.masterGain && (x = y.createGain(), x.gain.value = C, x.connect(S)), b = x ?? S, S.connect(y.destination), y.addEventListener("statechange", Pt), y.addEventListener("sinkchange", Nt), w = y.state === "running" ? "running" : "awaiting-activation";
		} catch {
			w = "unavailable", X("audio-unavailable", "The audio output could not be opened."), Mt(), y && y.close().catch(() => void 0), y = null, U?.update(null, i?.sampleSources);
		}
	}
	function Mt() {
		x?.disconnect(), S?.disconnect(), x = null, S = null, b = null;
	}
	function Nt() {
		W && kt("output", "retry"), L?.countIn && a && At({
			...a,
			playing: !1
		}, "output"), Et(), q.advance(null), Ct("output"), Q();
	}
	function Pt() {
		if (!y || M) return;
		y.state === "running" ? qt() : (Fe.stopAll("unavailable", !0), y.state === "closed" && K.clear());
		let e = y.state === "running" ? "running" : y.state === "closed" ? "unavailable" : w === "running" ? "suspended" : w;
		if (e !== w && (w = e, je.size && qt(), e !== "running" && L?.countIn && a && At({
			...a,
			playing: !1
		}, "output"), e !== "running" && Et(), (e === "suspended" || e === "unavailable") && Qe.stopAll("unavailable"), q.advance(null), Ct("output"), e !== "running")) for (let e of z.keys()) at(e);
		T === "idle" && Ft(), Q();
	}
	function Ft() {
		if (!y || T !== "idle") return;
		if (!e.loadWorklet) {
			T = "error";
			return;
		}
		let t = y;
		T = "loading", I++;
		let n = () => {
			if (M || y !== t) return;
			let e = ba[I - 1];
			if (e !== void 0) {
				F = setTimeout(() => {
					M || y !== t || t.state === "closed" || (T = "idle", Ft());
				}, e);
				return;
			}
			T = "error", X("worklet-unavailable", "Instrument AudioWorklet processing is unavailable."), Q();
		};
		try {
			e.loadWorklet(t).then(() => {
				M || y !== t || (T = "ready", Q());
			}, n);
		} catch {
			n();
		}
	}
	function It() {
		if (jt(), y) {
			let e = y;
			if (s && e.state === "running" && qt(), (!N || e.state !== "running") && (N = !0, e.resume().then(() => {
				M || y !== e || (N = !1, Pt());
			}, () => {
				M || y !== e || (N = !1, Q());
			})), Ft(), i) {
				let { placements: t, durationFrames: n } = i, r = new Set(t.filter((e) => pn(e, n)).map(({ clip: e }) => e.instrumentId)), a = J();
				for (let t of r) {
					let n = q.getPatch(t, a);
					n && $e(e, n);
					let r = q.getCurrentPatch(t);
					r.state === "ready" && r.ir !== n && $e(e, r.ir);
				}
			}
		}
	}
	function Lt(e, t, n = !1, r = !1) {
		if (M || fe || !i || e.speed <= 0) return !1;
		let { placements: a, durationFrames: o } = i, s = a.some((e) => pn(e, o));
		return !(r ? !a.length : !s && !(je.size && e.speed === 1)) && (!y && !r && !s && je.size && (Me = !0), clearTimeout(ae), It(), y ? (je.size && !r && qt(), Rt(e, t, n), !0) : (Y(), !1));
	}
	function Rt(e, t, n, r) {
		a = {
			...e,
			playing: !1
		}, de = null;
		let i = performance.now(), o = s ? _a : ha;
		L = {
			onStart: t,
			readinessDeadline: i + o,
			clockDeadline: i + (s ? o : 0) + va,
			countIn: n,
			...r && { bandlimited: r }
		}, r || Q();
	}
	function zt(e, t) {
		return Dn({
			composition: e,
			sections: Tn(e, t),
			speed: t.speed,
			sampleRate: 48e3,
			enabledInstrumentIds: Ue.enabledInstrumentIds,
			reportDiagnostic: (e) => tt(e, "score")
		});
	}
	function Bt(e, t, n, r, i, o) {
		a = {
			...e,
			playing: !1
		}, G?.(), G = void 0, i && (U.cancelTrialRequests(), On()), ht({
			generation: D.generation + 1,
			anchor: null
		}), Et(), de = null, W = {
			controller: new AbortController(),
			startedAt: qe(),
			onStart: n,
			countIn: r,
			revisit: i,
			playerVisit: o,
			requests: t,
			memo: kn(),
			ready: 0,
			total: t.length,
			trying: !1,
			retryAt: 0,
			retryDelay: 250
		}, Q();
	}
	function Vt(e) {
		for (let t of new Set(e.map((e) => e.instrumentId))) {
			let e = Z(t);
			tt({
				code: "sample-interpolation-prepare-failed",
				reason: "sample-rate",
				instrumentId: t,
				message: `Instrument ${n(e?.name ?? t)} requires 48000 Hz audio for Sample interpolation${y ? ` (received ${y.sampleRate} Hz)` : ""}.`
			}, "score");
		}
	}
	function Ht(e, t) {
		if (!U || !i || M) return "pass-through";
		let { requests: n } = zt(i, e);
		if (!n.length || y && y.sampleRate !== 48e3) return n.length && Vt(n), G?.(), G = void 0, Y(), "pass-through";
		if (y?.state === "running") {
			let e = U.pinScoreVariants(n);
			if (e) return G?.(), G = e, Y(), "pass-through";
		}
		return Bt(e, n, () => {}, !1, !0, t), "pending";
	}
	function Ut(e, t, n, r = !1, a = !1, o = !1) {
		if (M || fe || !i) return "pass-through";
		if (W || L?.bandlimited) return "pending";
		if (U && Ue) {
			o || (de = null);
			let { requests: a } = zt(i, e);
			if (a.length) return o && U.hasScoreVariants(a) ? "pass-through" : !n && !o ? (tt({
				code: "sample-interpolation-prepare-failed",
				reason: "untrusted-gesture",
				message: "Use Play to activate Sample interpolation."
			}, "score"), Y(), "blocked") : (o || It(), !y || y.sampleRate !== 48e3 || o && y.state !== "running" ? (o && At({
				...e,
				playing: !1
			}, "output"), y && y.sampleRate !== 48e3 ? Vt(a) : tt({
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Sample interpolation requires a running 48000 Hz audio output."
			}, "score"), Y(), "blocked") : (U?.update(y, i.sampleSources), Bt(e, a, t, r, o), "pending"));
			Y();
		}
		return !o && n && Lt(e, t, r, a) ? "pending" : "pass-through";
	}
	function Gt() {
		let e = W;
		if (!e || !a || !U) return;
		if (e.playerVisit && y?.sampleRate !== void 0 && y.sampleRate !== 48e3) {
			Vt(e.requests), kt("output", null);
			let t = e.playerVisit("ready");
			t && At(t, "play", !1, !1);
			return;
		}
		if (y?.state === "running" && e.result) {
			if (W = void 0, Xe = void 0, e.playerVisit) {
				let t = e.playerVisit("ready");
				if (!t) {
					e.result.release();
					return;
				}
				G = e.result.release, At(t, "play", !1, !1);
				return;
			}
			G?.(), G = e.result.release, Rt(a, e.onStart, e.countIn, !0);
			return;
		}
		let t = qe(), n = t - e.startedAt;
		if (n >= 500) {
			let t = n >= 2e3;
			(Xe?.ready !== e.ready || Xe.total !== e.total || Xe.canContinue !== t || Xe.waitReason !== e.waitReason) && (Xe = {
				ready: e.ready,
				total: e.total,
				canContinue: t,
				...e.waitReason && { waitReason: e.waitReason }
			});
		}
		if (e.trying || e.result || t < e.retryAt) return;
		let r = `${Ge.pressureKey()}:${K.retainedRequiredBytes()}`;
		if (e.waitPressure === r && e.retryProbeAt !== void 0 && t < e.retryProbeAt) return;
		if (y?.state !== "running") {
			if (e.playerVisit && w !== "unavailable") return;
			N || (kt("output"), tt({
				code: "sample-interpolation-prepare-failed",
				reason: "audio-context",
				message: "Audio is unavailable. Use Play to retry Sample interpolation."
			}, "score"));
			return;
		}
		e.trying = !0;
		let i = e.controller.signal;
		U.prepareScore(e.requests, (e) => {
			let t = Z(e);
			return t && o(t) ? t : void 0;
		}, i, (t, n) => {
			e.ready = t, e.total = n, e.waitReason = void 0;
		}, {
			nativeBytes: K.retainedRequiredBytes,
			relieve: K.relievePressure
		}, e.memo).then((t) => {
			if (W !== e || i.aborted) {
				t.ok && t.release();
				return;
			}
			e.trying = !1, t.ok ? e.result = t : "reorder" in t && t.reorder ? (e.retryAt = 0, e.waitPressure = void 0, e.ready = 0) : "transient" in t.diagnostic && t.diagnostic.transient ? (e.retryAt = qe() + e.retryDelay, e.retryDelay = Math.min(2e3, 2 * e.retryDelay), e.waitPressure = r, e.retryProbeAt = qe() + 4e3, e.ready = 0, e.waitReason = "Waiting for other Sample buffers to release memory.") : (tt(t.diagnostic, "score"), kt("bounds"), de = null), Q();
		});
	}
	function Kt() {
		if (L?.readinessDeadline == null || !a || !i) return;
		let { frame: e, fps: n, speed: r } = a, c = i, l = L.countIn ? 240 / c.bpm : 0, u = y?.state === "running" ? Sn(D, {
			...a,
			playing: !0,
			audio: y,
			leadSeconds: Math.max(vn("play", !0, !0), St(a, J()) ? ma : 0) + l
		}, "play") : null, d = u && mt(u), f = u?.anchor, p = f ? Cn(f, e / n + ha / 1e3 * r) : 0, m = d && d.end < p ? Kn(d) : null;
		if (s && d && f) {
			let e = f.sample + Math.ceil(ga * f.sampleRate);
			Hn([d, d.end < e ? Kn(d) : null], f.sample, e);
		}
		let h = (e, { score: t, clip: r }) => {
			if (!e) return !1;
			let i = e.clock.anchor;
			return g(t, r, {
				fps: n,
				bpm: c.bpm,
				sampleRate: i.sampleRate
			}, i.sample, Math.min(e.end, p), (e) => Cn(i, e));
		}, _ = u && (!s || !K.hasPendingNeededZones()) && !c.placements.some((e) => {
			if (!pn(e, c.durationFrames) || !h(d, e) && !h(m, e)) return !1;
			let n = e.clip.instrumentId, r = Z(n);
			if (r && o(r)) return !Ke(n) && K.isPending(n);
			if (t(r)) return !1;
			let i = q.getPatch(n, J());
			return i ? (T === "idle" || T === "loading") && i.nodes.some(re) ? !0 : [d, m].some((t) => t && mn(t, e, t.clock.anchor.sample, p) < p) : q.getCurrentPatch(n).state === "pending";
		});
		if (!(!_ && (y?.state === "running" || N) && performance.now() < L.readinessDeadline)) {
			if (L.countIn) {
				if (!u?.anchor || !d) {
					kt("audio-clock-stalled");
					return;
				}
				L.clickSamples = zi(u.anchor.sample, u.anchor.sampleRate, c.bpm);
				for (let [e, t] of L.clickSamples.entries()) Dt(t, e === 0);
				L.clockDeadline = performance.now() + l * 1e3 + va;
			}
			L.readinessDeadline = null, s && !L.countIn && (L.clockDeadline = performance.now() + va), a = {
				...a,
				playing: !0
			}, u && (_ || L.countIn) ? ht(u) : Ct("play");
		}
	}
	function Z(e) {
		return i?.availableInstruments?.get(e) ?? i?.instruments.find((t) => t.id === e);
	}
	function qt(e = !1) {
		if (!i) return;
		U?.update(y, i.sampleSources), U?.warm(), he = !1;
		let { placements: t, durationFrames: n, generation: r, selectedInstrumentIds: a } = i, s = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = e.clip.instrumentId, r = Z(t);
			r && !Ke(t) && (o(r) || pn(e, n)) && s.set(t, r);
		}
		let c = Qe.getInstrumentIds();
		for (let e of a ?? []) c.add(e);
		if (y?.state === "running") for (let e of je) c.add(e);
		pe && c.add(pe), me && c.add(me);
		for (let e of u.values()) c.add(e);
		for (let e of c) {
			let t = Z(e);
			t && (!Ke(e) || a?.includes(e)) && s.set(e, t);
		}
		q.setSources([...s.values()], r, e), K.sync([...s.values()], i.sampleSources, y);
		let l = Ve ? He.length ? He.map((e) => K.zone(Ve, e, !1)?.lease) : [K.get(Ve)] : [];
		Ze || Fe.reconcile(l, "scope-changed"), Qe.stopStaleSamples(({ instrumentId: e }, t) => {
			let n = Z(e), r = t.zoneId ? K.zone(e, t.zoneId, !1)?.lease : K.get(e);
			return n?.sample === t.settings && (Ke(e) ? U?.isCurrentLease(t.lease) === !0 : r === t.lease);
		});
		for (let [e, { instrumentId: t, sample: n, fading: r }] of B) {
			if (!n || r) continue;
			let i = n.zoneId ? K.zone(t, n.zoneId, !1)?.lease : K.get(t);
			if (!(Z(t)?.sample === n.settings && (Ke(t) ? U?.isCurrentLease(n.lease) : i === n.lease))) {
				if (!e.layerMember) at(e);
				else for (let t of B.keys()) t.identity === e.identity && at(t);
			}
		}
	}
	function Jt(e, t = "editor") {
		return M || !i || e !== null && !Z(e) ? !1 : (t === "mcp" ? me = e : pe = e, qt(), !0);
	}
	function Xt(t) {
		return (e.isTrustedGesture ?? Ta)(t) ? M ? {
			ok: !1,
			reason: "disposed"
		} : fe ? {
			ok: !1,
			reason: "exporting"
		} : (It(), Me = !1, Y(), y ? {
			ok: !0,
			state: y.state === "running" ? "running" : "requested"
		} : {
			ok: !1,
			reason: "unavailable"
		}) : {
			ok: !1,
			reason: "untrusted-gesture"
		};
	}
	function Zt(e, t) {
		let n = Z(e);
		if (!n || !o(n)) return {
			ok: !1,
			reason: "unavailable"
		};
		let i = Xt(t);
		return i.ok ? (Jt(e), r(n) && (c = e), Q(), i) : i;
	}
	function Qt(e) {
		let t = u.get(e);
		t && (u.delete(e), $t(t) && (qt(), Q()));
	}
	function $t(e) {
		return je.has(e) || [...u.values()].includes(e) ? !1 : (d.delete(e), K.cancelLivePreparation(e), !0);
	}
	function en(e, t, n) {
		let i = Z(e);
		if (!i || !o(i)) return {
			ok: !1,
			reason: "unavailable"
		};
		let a = Xt(t);
		return a.ok ? (u.get(n) !== e && Qt(n), u.set(n, e), !Ke(e) && r(i) && d.add(e), qt(), Q(), a) : a;
	}
	function tn({ instrumentId: t, gesture: n, note: a, velocity: s }) {
		if (!(e.isTrustedGesture ?? Ta)(n)) return bt("untrusted-gesture", "Use the Sample audition button to play audio.");
		if (M || !i) return bt("unavailable", "Sample audition is unavailable.");
		if (fe) return bt("exporting", "Sample audition is unavailable during export.");
		let c = Z(t);
		if (!c || !o(c)) return bt("instrument-missing", "The Sample Instrument is unavailable.");
		if (!i.selectedInstrumentIds?.includes(t)) return bt("scope-changed", "The selected Sample Instrument changed.");
		if ((a !== void 0 || s !== void 0) && (a === void 0 || !Number.isInteger(a) || a < 0 || a > 127 || s === void 0 || !Number.isInteger(s) || s < 1 || s > 127)) return bt("invalid-settings", "Choose a MIDI note (0–127) and velocity (1–127).");
		if (Ke(t) && a !== void 0 && s !== void 0) {
			let e = r(c) ? Ie.select(Le, t, c.sample, a, s) : void 0;
			if (e && !e.zones.length) return it(c, a, s, "audition"), Y(), bt("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let n = rt(c, e?.zones ?? [void 0], a, "audition");
			if (n.state !== "ready") return Y(), bt("not-ready", n.state === "pending" ? "Preparing Sample interpolation. Play the note again when ready." : "Sample interpolation is unavailable for this note.");
			if (y?.state !== "running" || !b) return bt("not-ready", "Prepare the Sample audio before auditioning.");
			let i = Fe.playMany(y, b, c.id, n.members, a, s);
			return i.ok && (Ze = !0, Ve = t, He = e?.zones.map((e) => e.id) ?? [], e?.commit?.()), i;
		}
		if (r(c)) {
			if (a === void 0 || s === void 0) return bt("invalid-settings", "Choose an audition note and velocity.");
			let e = Ie.select(Le, t, c.sample, a, s);
			if (!e.zones.length) return bt("zone-unassigned", "No Zone is assigned to this note and velocity.");
			let n = [];
			for (let r of e.zones) {
				let i = K.zone(t, r.id);
				if (y?.state !== "running" || !b || !i?.lease || !i.sample) {
					let t = e.zones.length === 1 ? "Use Prepare before auditioning this Zone." : `${Tt(c, r)} is not prepared. Use Prepare before auditioning.`;
					return bt("not-ready", i?.issue?.message ?? t);
				}
				n.push({
					prepared: i.sample,
					lease: i.lease
				});
			}
			if (!b || y?.state !== "running") return bt("not-ready", "Prepare the Sample audio before auditioning.");
			let r = Fe.playMany(y, b, c.id, n, a, s);
			return r.ok && (Ze = !1, Ve = t, He = e.zones.map((e) => e.id), e.commit?.()), r;
		}
		let l = K.get(t);
		if (y?.state !== "running" || !b || !l) return bt("not-ready", K.reason(t) ?? "Prepare the Sample audio before auditioning.");
		let u = a !== void 0 && s !== void 0 ? Fe.play(y, b, c.id, {
			settings: c.sample,
			info: l.info,
			buffer: l.buffer
		}, l, a, s) : Fe.start(y, b, c, l);
		return u.ok && (Ze = !1, Ve = t, He = []), u;
	}
	function nn(e) {
		return i?.placements.find((t) => t.clip.id === e)?.clip;
	}
	function rn(t, s, c) {
		let { instrumentId: l, clipId: u, pitch: d, velocity: f } = t;
		if (s !== "prepared" && !(e.isTrustedGesture ?? Ta)(s.gesture)) return {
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
		let p = Z(l);
		if (!p) return {
			ok: !1,
			reason: "instrument-missing"
		};
		let m = u === void 0 ? void 0 : nn(u);
		if (u !== void 0 && m?.instrumentId !== l) return {
			ok: !1,
			reason: "scope-changed"
		};
		if (!Number.isInteger(d) || d < 0 || d > 127 || !Number.isInteger(f) || f < 1 || f > 127) return {
			ok: !1,
			reason: "invalid-note"
		};
		if (o(p)) {
			let e = r(p), a = e && Ie.select(c ?? Be(Re, u), l, p.sample, d, f);
			if (a && !a.zones.length) return Ke(l) ? it(p, d, f, "keyboard", u) : X("sample-zone-unassigned", `No Sample Zone covers MIDI note ${d} at velocity ${f}.`, void 0, 1, l), Y(), {
				ok: !1,
				reason: "zone-unassigned"
			};
			let o = [];
			if (Ke(l)) {
				let e = rt(p, a ? a.zones : [void 0], d, "keyboard", u);
				if (e.state !== "ready") return Y(), {
					ok: !1,
					reason: "not-ready"
				};
				o.push(...e.members);
			} else for (let t of a ? a.zones : [void 0]) {
				let r = t ? K.zone(l, t.id) : void 0, i = t ? r?.lease : K.get(l), a = !e && i ? {
					settings: p.sample,
					info: i.info,
					buffer: i.buffer
				} : r?.sample;
				if (!i || !a || y?.state !== "running") {
					let e = t ? `Sample Zone ${n(t.id)}` : "Sample";
					return X("sample-playback-unavailable", r?.issue?.message ?? `${e} is not prepared. Use Prepare before playing.`, void 0, 1, l), Y(), {
						ok: !1,
						reason: "not-ready"
					};
				}
				o.push({
					prepared: a,
					lease: i,
					zoneId: t?.id,
					settings: p.sample
				});
			}
			let m = i?.placements.find((e) => e.clip.id === u), h = `Instrument ${n(p.name)}`, g = (t) => {
				let n = a && a.zones.find((e) => e.id === t);
				return n && e ? Tt(p, n) : h;
			}, _ = Qe.noteOnSample({
				...t,
				reportSchedule: s === "prepared"
			}, o, {
				unavailable(e, t) {
					let n = e instanceof nt ? e.detail : e instanceof Error ? e.message : "Invalid Sample voice.";
					X("sample-playback-unavailable", `${g(t.zoneId)}, MIDI note ${d}: ${n}`, void 0, 1, l), Y();
				},
				holdLimit(e) {
					X("sample-hold-limit", `${o.length === 1 ? g(o[0].zoneId) : `${h}, Zones ${o.map((e) => n(e.zoneId)).join(", ")}`}, MIDI note ${d}: released after ${e} seconds without Note Off.`, void 0, 1, l);
				}
			}, m ? () => sn(m.clip.id, m.route) : void 0);
			return _.ok && (a && a.commit?.(), Q()), _;
		}
		if (s !== "prepared") {
			let e = Xt(s.gesture);
			if (!e.ok) return e;
		} else if (y?.state !== "running") return {
			ok: !1,
			reason: "not-ready"
		};
		let h = Qe.noteOn({
			instrumentId: l,
			clipId: u,
			pitch: d,
			velocity: f,
			reportSchedule: s === "prepared",
			automation: m?.automation,
			automationFrame: m ? (a?.frame ?? m.inFrame) - m.inFrame : void 0
		});
		return h.ok && (qt(), Q()), h;
	}
	function an(e) {
		M || e === fe || (fe = e, yn(), q.setCompilationPaused(e), e && (Fe.stopAll("scope-changed"), On(), a && (L || oe || W || G) && At({
			...a,
			playing: !1
		}, "export"), Qe.stopAll("exporting"), U?.reset(), qt()));
	}
	function on(e, t) {
		if (M) return;
		let n = i, f = n?.generation !== e.generation, g = f || n?.id !== e.id;
		if (Ve) {
			let t = Z(Ve)?.sample, n = e.availableInstruments?.get(Ve) ?? e.instruments.find((e) => e.id === Ve);
			(g || !e.selectedInstrumentIds?.includes(Ve) || n?.sample !== t) && (Fe.stopAll("scope-changed", f), Ve = void 0, He = []);
		}
		let _ = n?.placements.length !== e.placements.length || e.placements.some((e, t) => {
			let r = n?.placements[t];
			return e.clip !== r?.clip || e.score !== r.score || e.gain > 0 != r.gain > 0;
		}), v = !1;
		if (U) {
			let r = U.update(y, e.sampleSources), i = n && (n.availableInstruments !== e.availableInstruments || n.instruments !== e.instruments) && [...Ue.enabledInstrumentIds].some((t) => (n.availableInstruments?.get(t) ?? n.instruments.find((e) => e.id === t))?.sample !== (e.availableInstruments?.get(t) ?? e.instruments.find((e) => e.id === t))?.sample), a = n?.fps !== e.fps || n?.bpm !== e.bpm || n?.durationFrames !== e.durationFrames || !hn(n?.cues, e.cues);
			if (g || _ || i || r || a || W && n?.sampleSources !== e.sampleSources) {
				(W || L?.bandlimited) && kt(g ? f ? "document" : "composition" : "bounds");
				let e = f || i || r;
				(g || e || !t.playing) && (G?.(), G = void 0), Je++, Ye.clear(), v = !g && t.playing, e ? (U.reset(), Ze && Fe.stopAll("scope-changed", f)) : U.resetScore(g), f && We && n && (U.dispose(), We.invalidate());
			}
		}
		if (g || _ ? On(!0) : e.placements.some((e, t) => e.gain !== n?.placements[t].gain) && On(), g && n && An([]), e.placements.length && (Me = !1), (!L || g) && (a = t), g) {
			Qe.stopAll("scope-changed"), Ie.reset(), Re.clear(), ze.clear(), pe = null, c = null;
			for (let e of u.values()) K.cancelLivePreparation(e);
			u.clear(), d.clear(), h = void 0, me = null, _e.clear(), P = 0, kt(f ? "document" : "composition"), f || q.advance(null);
		}
		let b = /* @__PURE__ */ new Map();
		for (let { clip: t } of e.placements) {
			let e = Z(t.instrumentId);
			e && o(e) && b.set(e.id, K.key(e.id));
		}
		if (f) {
			for (let e of z.keys()) "sample" in e && at(e);
			K.clear();
		}
		if (i = e, v && zt(e, t), e.sampleSeekMode === "resume-loop") for (let { score: t } of e.placements) l(t);
		s = e.placements.some(({ clip: e }) => {
			let t = Z(e.instrumentId);
			return t && !Ke(e.instrumentId) && o(t) && r(t);
		});
		let x = s && e.placements.some(({ clip: e }) => {
			let t = Z(e.instrumentId);
			return t && o(t) && r(t) && t.sample !== (n?.availableInstruments?.get(t.id) ?? n?.instruments.find((e) => e.id === t.id))?.sample;
		});
		if (s && (g || _ || x || n?.bpm !== e.bpm || n?.fps !== e.fps || n?.durationFrames !== e.durationFrames)) {
			p = /* @__PURE__ */ new Map();
			for (let t of e.placements) {
				if (!pn(t, e.durationFrames)) continue;
				let n = Z(t.clip.instrumentId);
				if (!n || Ke(t.clip.instrumentId) || !o(n) || !r(n)) continue;
				let { score: i, clip: a } = t, s = Math.min(a.outFrame, e.durationFrames) - a.inFrame, c = a.scoreOffsetTicks + s / e.fps * e.bpm * i.ticksPerBeat / 60, l = p.get(n) ?? /* @__PURE__ */ new Set();
				for (let e of i.notes) if (!(e.start < a.scoreOffsetTicks || e.start >= c)) {
					for (let t of un(n.sample, i, e.id)) l.add(t);
					if (l.size === n.sample.zones.length) break;
				}
				p.set(n, l);
			}
		} else s || (p.size && K.prepareZones(/* @__PURE__ */ new Map()), p.clear());
		Ce = new Map(e.placements.map((e) => [e.clip.id, e.route])), g && Pe.reset(), yn(), Qe.stopMissing((e, t) => t === void 0 ? Z(e) !== void 0 : nn(t)?.instrumentId === e), qt(g);
		let S = !g && e.placements.some(({ clip: t }) => {
			let i = n?.availableInstruments?.get(t.instrumentId) ?? n?.instruments.find((e) => e.id === t.instrumentId), a = Z(t.instrumentId);
			return !a || !o(a) ? !1 : r(a) ? !i || !o(i) || !r(i) || a.sample !== i.sample && JSON.stringify(a.sample) !== JSON.stringify(i.sample) || n?.sampleSources !== e.sampleSources && a.sample.zones.some((t) => {
				let r = Yt(i, t, n?.sampleSources), o = Yt(a, t, e.sampleSources);
				return r.source?.key !== o.source?.key;
			}) : a.sample !== i?.sample || b.get(a.id) !== K.key(a.id);
		});
		if (e.nestedUnsupported) [..._e.values()].some((e) => e.code === "unsupported-nested-instrument") || X("unsupported-nested-instrument", "Instrument Clips in nested compositions are silent.");
		else for (let [e, t] of _e) t.code === "unsupported-nested-instrument" && _e.delete(e);
		t.playing && !y && e.placements.length && (w = "awaiting-activation"), g || S || n?.fps !== e.fps || n?.bpm !== e.bpm || n?.durationFrames !== e.durationFrames || !hn(n?.cues, e.cues) || !!n?.placements.length != !!e.placements.length ? (L && (kt("bounds"), a = t, qt()), q.advance(null), Ct(g ? "composition" : "bounds")) : n && Bn(n.placements, e.placements), g && (ye = null);
		for (let [e, t] of ve) {
			let n = Ce.get(e);
			g || !n ? ve.delete(e) : m(t.route, n) || (t.clip.update(n), t.route = n);
		}
		!e.placements.length && !y && (w = "idle"), Q();
	}
	function sn(e, t) {
		let n = ve.get(e);
		if (!n) {
			ye ??= Zi(y, b);
			let r = Ce.get(e) ?? t;
			n = {
				clip: ye.addClip(r),
				route: r,
				count: 0
			}, ve.set(e, n);
		}
		let r = n, i = r.clip.mix.add();
		return r.count++, {
			node: i.node,
			release() {
				try {
					i.dispose();
				} finally {
					--r.count === 0 && (ve.get(e) === r && ve.delete(e), r.clip.dispose());
				}
			}
		};
	}
	function cn(e, t) {
		let { clip: n, score: r } = t, a = e.placements.get(n.id);
		if (a) return a;
		let o = e.clock.anchor;
		try {
			let t = v(r, n, {
				fps: o.fps,
				bpm: i.bpm,
				sampleRate: o.sampleRate
			}, (e) => Cn(o, e));
			return e.placements.set(n.id, t), t;
		} catch {
			return X("invalid-instrument-timing", "An Instrument Clip has invalid timing."), null;
		}
	}
	function ln(e, t, n) {
		if (!hr(t.automation?.tracks)) return;
		let { frame: r, fps: i, sampleRate: a, speed: o } = e.clock.anchor, s = `${r}:${i}:${a}:${o}`, c = H.get(t);
		c || H.set(t, c = /* @__PURE__ */ new Map());
		let l = c.get(s);
		if (!l) {
			let e = {
				frame: r,
				fps: i,
				sampleRate: a,
				speed: o,
				sample: 0
			}, n = _r(t, (t) => Cn(e, t / i));
			c.size === 4 && c.delete(c.keys().next().value), c.set(s, l = {
				tracks: n,
				patches: /* @__PURE__ */ new WeakMap()
			});
		}
		return l.patches.has(n) || l.patches.set(n, vr(n, l.tracks, () => void 0) ?? null), l.patches.get(n) ?? void 0;
	}
	function fn(e, t, n, r) {
		let i = ln(e, t.clip, n), a = e.clock.anchor.sample;
		if (!i) return null;
		let o = kr(r.startSample, r.offSample, r.hardEndSample, Or(n, r.sampleRate));
		return gr(i, r.startSample - a, o.endSample - a) ? {
			tracks: i,
			origin: a
		} : null;
	}
	function mn(e, t, n, r) {
		let { clip: i, score: a } = t;
		if (!hr(i.automation?.tracks)) return r;
		let o = cn(e, t);
		if (!o) return r;
		let s = Math.min(e.end, o.endSample), c = e.clock.anchor.sampleRate, l = r;
		for (let u of ta(o.notes, n, Math.min(s, r), !0)) {
			let n = q.getPatch(i.instrumentId, u.startSample);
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
				let i = fn(e, t, n, r);
				i && !Pe.plan(n, i.tracks, r, i.origin) && (l = Math.min(l, u.startSample));
			} catch {}
		}
		return l;
	}
	function yn() {
		if (clearTimeout(ae), M || fe || !i || !a || a.playing || L || a.speed <= 0) return;
		let t = y?.sampleRate ?? e.preferredSampleRate;
		!t || !i.placements.some(({ clip: e }) => hr(e.automation?.tracks)) || (ae = setTimeout(() => {
			$(() => {
				if (M || fe || !i || !a || a.playing || L) return;
				let { frame: e, fps: n, speed: r } = a, o = mt({
					generation: D.generation + 1,
					anchor: {
						frame: e,
						fps: n,
						speed: r,
						sampleRate: t,
						sample: 0
					}
				});
				if (!o) return;
				Pe.warm();
				let s = Math.ceil(fa * t), c = o.end < s ? Kn(o) : null;
				for (let e of [o, c]) if (e) for (let t of i.placements) pn(t, i.durationFrames) && mn(e, t, e.cursor, s);
			}, void 0);
		}, 0));
	}
	function bn(n, a, s, c, l, u, d) {
		if (!i || !pn(a, i.durationFrames)) return [];
		let { clip: f, score: p } = a, m = {
			occurrence: n.clock.generation,
			clipId: f.id,
			scoreId: p.id
		}, h = Z(f.instrumentId);
		if (h && o(h)) {
			if (Ke(h.id)) {
				let e = [], t = JSON.stringify(h.sample), n = h.sample.mode === "one-shot";
				for (let i of ta(s, c, Math.min(l, u), !1)) {
					let a = r(h) ? un(h.sample, p, i.noteId) : [void 0];
					if (!a.length) {
						it(h, i.pitch, i.velocity, "score", f.id);
						continue;
					}
					let o = rt(h, a, i.pitch, "score", f.id);
					if (o.state !== "ready") continue;
					let s = {
						...m,
						noteId: i.noteId,
						origin: i.origin,
						sequence: i.sequence
					};
					try {
						let r = o.members.map(({ prepared: e, lease: r }, a) => ({
							...ft(e, s, i, u),
							hardEnd: u,
							settingsDigest: t,
							oneShot: n,
							zoneLease: r,
							...o.members.length > 1 && { layerMember: {
								index: a,
								count: o.members.length
							} }
						}));
						e.push(...r);
					} catch (e) {
						X("sample-voice-plan", e instanceof Error ? e.message : "Invalid Sample voice.", s, 1, h.id);
					}
				}
				return e;
			}
			let e = K.get(h.id);
			if (!e && !r(h)) return ea(s, c, l) && X("sample-playback-unavailable", K.reason(h.id) ?? "Sample audio unavailable.", {
				...m,
				noteId: ""
			}, 1, h.id), [];
			let t = [], n = JSON.stringify(h.sample);
			for (let i of ta(s, c, Math.min(l, u), !1)) {
				let a = {
					...m,
					noteId: i.noteId,
					origin: i.origin,
					sequence: i.sequence
				}, o = h.sample.mode === "one-shot";
				if (!r(h)) {
					try {
						let r = ft({
							settings: h.sample,
							info: e.info,
							buffer: e.buffer
						}, a, i, u);
						t.push({
							...r,
							hardEnd: u,
							settingsDigest: n,
							oneShot: o
						});
					} catch (e) {
						X("sample-voice-plan", e instanceof Error ? e.message : "Invalid Sample voice.", a, 1, h.id);
					}
					continue;
				}
				let s = un(h.sample, p, i.noteId);
				if (!s.length) {
					X("sample-zone-unassigned", `No Sample Zone covers MIDI note ${i.pitch} at velocity ${i.velocity}.`, a, 1, h.id);
					continue;
				}
				let c = [];
				for (let [e, t] of s.entries()) {
					let r = Tt(h, t), l = K.zone(h.id, t.id);
					if (!l?.sample || !l.lease) {
						X("sample-playback-unavailable", l?.issue?.message ?? `${r} is preparing audio.`, a, 1, h.id), h.sample.zoneGroups?.length && !l?.issue && d?.(a);
						break;
					}
					try {
						let t = ft(l.sample, a, i, u), r = s.length > 1 ? {
							index: e,
							count: s.length
						} : void 0;
						c.push({
							...t,
							hardEnd: u,
							settingsDigest: n,
							oneShot: o,
							zoneLease: l.lease,
							layerMember: r
						});
					} catch (e) {
						X("sample-voice-plan", `${r}: ${e instanceof Error ? e.message : "Invalid Sample voice."}`, a, 1, h.id);
						break;
					}
				}
				c.length === s.length && t.push(...c);
			}
			return t;
		}
		let g = t(h);
		if (g) return ea(s, c, l) && X("sample-playback-unavailable", g, {
			...m,
			noteId: ""
		}, 1, f.instrumentId), [];
		if (f.automation?.tracks && !n.automation.has(f)) {
			let e = n.clock.anchor;
			try {
				n.automation.set(f, _r(f, (t) => Cn(e, t / e.fps)));
			} catch (e) {
				return X("invalid-instrument-automation", e instanceof Error ? e.message : "Invalid Instrument automation timing.", {
					...m,
					noteId: ""
				}), [];
			}
		}
		return na(s, {
			identity: m,
			start: c,
			end: l,
			hardEndSample: u,
			sampleRate: n.clock.anchor.sampleRate,
			parameterValues: f.automation?.values,
			automationTracks: n.automation.get(f),
			onUnsupportedAutomation: (e) => X("unsupported-instrument-automation", e, {
				...m,
				noteId: ""
			}),
			onPendingVoice: d,
			resolveVoice(e, t) {
				let r = fn(n, a, e, t);
				return r ? (vr(e, t.automationTracks, t.onUnsupportedAutomation), Pe.plan(e, r.tracks, t, r.origin, !0)) : zr(e, t);
			},
			getPatch: (t) => {
				let r = q.getPatch(f.instrumentId, t);
				return !r || T !== "ready" && r.nodes.some(re) ? (P++, X(r ? e.loadWorklet ? T === "error" ? "instrument-worklet-unavailable" : "instrument-worklet-pending" : "instrument-worklet-unsupported" : "instrument-patch-pending", r ? e.loadWorklet ? T === "error" ? "This Instrument needs AudioWorklet processing, which could not be loaded." : "The Instrument AudioWorklet was not ready in time to play a note." : "This host supports standard Instrument nodes only." : "An Instrument patch was not ready in time to play a note.", {
					occurrence: n.clock.generation,
					clipId: f.id,
					scoreId: p.id,
					noteId: ""
				}), null) : r;
			},
			onInvalidNote: (e, t) => X("invalid-instrument-note", t instanceof Error ? t.message : "The Instrument note is invalid.", e)
		});
	}
	function xn(e, { id: t, instrumentId: n }, r, a, o = () => sn(t, r)) {
		let s = q.getScheduledPatch(n, e.startSample);
		if (!i || !s && !("sample" in e)) return !1;
		if (e.startSample < J() + ya) return a ? (a("too-late"), !1) : (P++, X("late-note", "An Instrument note arrived too late to schedule.", e.identity), !1);
		if (z.size - Ae.size >= xa && e.seekCarry === void 0 && Ce.has(t) && ct(), z.size - Ae.size >= xa) return a ? (a("over-limit"), !1) : (P++, X("reservation-budget", "An Instrument note was skipped because too many voices were reserved.", e.identity), !1);
		if (Ee(e)) {
			let t = [...z.keys(), e], n = De(t).count, r = Qe.yieldWorkletsToTimeline(n);
			if (r > ee.scheduledNodes && (r > n || t.some((e) => e.worklets))) return a ? (a("over-limit"), !1) : (P++, X("worklet-reservation-invariant", "Instrument AudioWorklet reservation invariant violated: too many processors are still mounted.", e.identity), !1);
		}
		let c, l;
		try {
			"sample" in e && (l = e.zoneLease?.retain()), c = o();
			let r = "sample" in e ? {
				...gt(y, c.node, e.buffer, e.sample, 0, 0, void 0, e.seekCarry === void 0 ? 0 : xe(y.sampleRate)),
				extendAutomation() {},
				hasPendingWorkletTerminals: () => !1
			} : Br(y, e, c.node, (t) => {
				at(e), X(t, t.startsWith("raw-") ? "A raw Instrument voice stopped because processing failed." : Rr(t), e.identity), Y();
			}, void 0, Math.max(e.startSample, J() + Math.ceil(Se * y.sampleRate))), a = c.release;
			return z.set(e, {
				plan: e,
				graph: r,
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
					instrumentId: n,
					patchDigest: "sample" in e ? e.settingsDigest : s.digest
				},
				compositionId: i.id,
				documentGeneration: i.generation
			}), !e.layerMember && !("seekCarry" in e) && Qe.makeRoomForTimeline(), !0;
		} catch {
			return z.has(e) ? at(e) : (l?.release(), c && ot(c.release, e.identity)), a ? a("unavailable") : X("instrument-graph-error", "An Instrument voice could not be created.", e.identity), !1;
		}
	}
	function En(e, t, n, r) {
		let i = 0, a = !1, o = vt(y, () => sn(t.clip.id, t.route));
		try {
			for (let a of e) {
				if (n && !n(a)) return r ? (r("over-limit"), !1) : (P++, X("edit-voice-budget", "An edited Sample layer could not fit with already scheduled voices.", a.identity), !1);
				if (!xn(a, t.clip, t.route, r, o.acquire)) return !1;
				i++;
			}
			o.connectAt(e[0].startSample), a = !0;
		} catch (t) {
			return r ? r("unavailable") : X("instrument-graph-error", t instanceof Error ? t.message : "A Sample layer could not be connected.", e[0].identity), !1;
		} finally {
			if (!a) for (let t = 0; t < i; t++) at(e[t]);
		}
		return r || Qe.makeRoomForTimeline(), !0;
	}
	function On(e = !1, t) {
		if (!B.size) return;
		let n = J(), r = [...z.values()].filter((e) => e.releaseSample <= n && e.endSample > n).length, i = /* @__PURE__ */ new Set();
		for (let [a, o] of B) {
			if (t && !t(o)) continue;
			if (a.layerMember) {
				if (i.has(a.identity)) continue;
				i.add(a.identity);
				let e = [...B].flatMap(([e, t]) => {
					let n = e.identity === a.identity && z.get(e);
					return n ? [{
						entry: n,
						owner: t
					}] : [];
				}), t = e.filter(({ entry: e }) => e.releaseSample > n).length, o = r + t <= be.retiring && e.every(({ entry: e }) => e.plan.startSample <= n);
				o && (r += t);
				for (let { entry: t, owner: r } of e) o && (r.fading = !0), st(t, n, o ? n + xe(y?.sampleRate ?? 0) : n);
				continue;
			}
			let s = z.get(a);
			if (!s) continue;
			if (e && Ee(a)) {
				at(a);
				continue;
			}
			let c = a.startSample <= n && (s.releaseSample <= n || r < be.retiring), l = c ? n + xe(y?.sampleRate ?? 0) : n;
			c && s.releaseSample > n && r++, c && (o.fading = !0), st(s, n, l);
		}
	}
	function An(e) {
		let t = new Set(e);
		if (je.size === t.size && [...t].every((e) => je.has(e))) return;
		let n = je;
		On(!1, (e) => !t.has(e.instrumentId)), je = t;
		for (let e of n) t.has(e) || (U?.cancelTrialRequests(void 0, e), $t(e));
		for (let e of t) n.has(e) || Mn(e);
		jn(), qt(), Gn(), Y();
	}
	function jn() {
		if (je.size || !Me || !y || y.state === "running" && [...B.values()].some((e) => e.sample && e.fading)) return !1;
		Me = !1, kt("composition"), ut();
		for (let e of B.keys()) at(e);
		y.removeEventListener("statechange", Pt), y.removeEventListener("sinkchange", Nt), Mt();
		let e = y;
		return Fe.stopAll("unavailable", !0), y = null, U?.update(null, i?.sampleSources), ye = null, w = "idle", T = "idle", clearTimeout(F), I = 0, e.close().catch(() => void 0), !0;
	}
	function Mn(e) {
		if (Ke(e)) return;
		let t = Z(e);
		t && o(t) && r(t) && d.add(e);
	}
	function Nn(e) {
		if (!(M || fe)) {
			for (let t of e) je.has(t) && (Mn(t), K.retrySingle(t));
			qt(), Gn(), Y();
		}
	}
	function Pn(e) {
		let t = O, n = t?.clock.anchor;
		if (M || fe || y?.state !== "running" || !A || !i || !a?.playing || a.speed !== 1 || !t || !n || e.frame < n.frame || e.frame >= t.endFrame || !je.has(e.instrumentId)) return !1;
		let s = Z(e.instrumentId), c = s && o(s), l = c && r(s), u = l && Ie.select(Be(ze, e.placementId), e.instrumentId, s.sample, e.note.note, e.note.vel), d = (t, n, r = u ? u.zones[0]?.id : void 0) => (e.onReject?.(t, r, n), !1);
		if (u && !u.zones.length) return Ke(e.instrumentId) && (it(s, e.note.note, e.note.vel, "trial", e.placementId), Y()), d("unassigned");
		let f = [];
		if (c && Ke(e.instrumentId)) {
			let t = rt(s, u ? u.zones : [void 0], e.note.note, "trial", e.placementId);
			if (t.state !== "ready") return Y(), d(t.state === "pending" ? "preparing" : "sample-failed");
			f.push(...t.members);
		} else if (c) for (let t of u ? u.zones : [void 0]) {
			let n = t ? K.zone(e.instrumentId, t.id, !1) : void 0, r = t ? n?.lease : K.get(e.instrumentId), i = !l && r ? {
				settings: s.sample,
				info: r.info,
				buffer: r.buffer
			} : n?.sample;
			if (!r || !i) {
				let r = t ? n?.issue : K.issue(e.instrumentId);
				return r ? d(r.code === "decode-budget" ? "over-limit" : "sample-failed", r.message, t?.id) : d("preparing", void 0, t?.id);
			}
			f.push({
				prepared: i,
				lease: r,
				zoneId: t?.id
			});
		}
		let p = Math.min(t.end, Cn(n, e.outFrame / n.fps)), m = i, h, g, v = (r) => {
			let i = yt(e.note, m.bpm, n.sampleRate, Cn(n, e.frame / n.fps), r, p);
			if (!i || i.start >= t.end) return d("too-late");
			h ??= {
				occurrence: t.clock.generation,
				clipId: "trial:" + e.placementId + ":" + e.route.layer.id,
				noteId: String(++V),
				scoreId: ""
			};
			let a = [];
			if (c) {
				let t = f.length, n = g ?? JSON.stringify(s.sample);
				for (let [r, { prepared: o, lease: c, zoneId: l }] of f.entries()) try {
					a.push({
						...ft(o, h, {
							pitch: e.note.note,
							velocity: e.note.vel,
							startSample: i.start,
							offSample: i.end
						}, p),
						hardEnd: p,
						settingsDigest: n,
						oneShot: s.sample.mode === "one-shot",
						zoneLease: c,
						layerMember: t > 1 ? {
							index: r,
							count: t
						} : void 0
					});
				} catch (e) {
					return d("sample-failed", e instanceof nt ? e.detail : e instanceof Error ? e.message : void 0, l);
				}
			} else {
				let t = q.getPatch(e.instrumentId, i.start);
				if (!t || T !== "ready" && t.nodes.some(re)) return d("unavailable");
				a.push(zr(t, {
					identity: h,
					note: e.note.note,
					velocity: e.note.vel,
					startSample: i.start,
					offSample: i.end,
					hardEndSample: p,
					sampleRate: n.sampleRate
				}));
			}
			let o = Math.max(...a.map((e) => e.endSample)), l = o + (Ee(a[0]) ? Te(we(n.sampleRate)) : 0);
			if (l > t.end && t.wrapFrame !== null || m.placements.some((e) => {
				if (!pn(e, m.durationFrames)) return !1;
				let n = cn(t, e);
				return !n || ea(n.notes, Math.max(t.cursor, i.start), l) > 0;
			})) return d("over-limit");
			let u = [...B.keys()].flatMap((e) => {
				let t = z.get(e);
				return t && e.startSample < o && t.endSample > i.start ? [t] : [];
			});
			return [i.start, ...u.map((e) => Math.max(i.start, e.plan.startSample))].some((e) => u.filter((t) => t.plan.startSample <= e && e < t.endSample).length + a.filter((t) => e < t.endSample).length > _.liveVoices) ? d("over-limit") : {
				timing: i,
				voices: a,
				identity: h
			};
		}, b;
		if (c && f.length > 1) {
			let t = [], n = !1, r;
			try {
				let i = "trial:" + e.placementId + ":" + e.route.layer.id, a = vt(y, () => sn(i, e.route));
				for (let n of f) r = n.zoneId, t.push(_t(y, a, n.prepared, e.note.note, n.lease.retain()));
				r = void 0, a.prepareOutput(), g = JSON.stringify(s.sample);
				let o = J() + 128;
				for (let s = 0; s < 2; s++) {
					if (b = v(o), !b) return !1;
					let { timing: s, voices: c } = b;
					for (let [e, t] of c.entries()) if (r = f[e].zoneId, !In(t.startSample, t.offSample, t.endSample, t, void 0, c.slice(0, e)) || !A.workletReservationFits(t) || z.size + e >= xa) return d("over-limit", void 0, r);
					if (o = J() + 128, s.start < o) continue;
					let l = t.map((e, t) => (r = f[t].zoneId, e.start(c[t].sample)));
					r = void 0, a.connectAt(s.start);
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
								patchDigest: g
							},
							compositionId: m.id,
							documentGeneration: m.generation
						});
					}
					n = !0;
					break;
				}
				if (!n) return d("too-late");
			} catch (e) {
				return d("sample-failed", e instanceof nt ? e.detail : r === void 0 && e instanceof Error ? e.message : void 0, r);
			} finally {
				if (!n) for (let e of t) try {
					e.dispose();
				} catch {}
			}
			Qe.makeRoomForTimeline();
		} else {
			if (b = v(J() + (c ? 128 : 256)), !b) return !1;
			let { voices: t, identity: n } = b, r = t[0], i = f[0]?.zoneId;
			try {
				if (!In(r.startSample, r.offSample, r.endSample, r) || !A.workletReservationFits(r)) return d("over-limit", void 0, i);
				if (!xn(r, {
					id: n.clipId,
					instrumentId: e.instrumentId
				}, e.route, c ? (e) => d(e === "unavailable" ? "sample-failed" : e, void 0, i) : void 0)) return !1;
			} catch (e) {
				return d("sample-failed", e instanceof Error ? e.message : void 0);
			}
		}
		if (!b) return !1;
		let { timing: x, voices: S, identity: C } = b;
		for (let [t, n] of S.entries()) {
			let r = f[t];
			B.set(n, {
				placementId: e.placementId,
				instrumentId: e.instrumentId,
				sample: c && r ? {
					zoneId: r.zoneId,
					lease: r.lease,
					settings: s.sample
				} : void 0
			}), A.trackWorkletEnd(n, n.endSample);
		}
		return u && u.commit?.(), x.delayedSamples && (X("live-trigger-delayed", "Live trigger moved to a safe audio sample.", {
			...C,
			noteId: ""
		}), e.onDelay?.(x.delayedSamples)), Q(), !0;
	}
	function In(e, t, n, r, i, a) {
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
	function Rn(e, t, n = !1) {
		return e !== void 0 && t !== void 0 && e.startSample === t.startSample && (n || e.offSample === t.offSample) && e.pitch === t.pitch && e.velocity === t.velocity;
	}
	function zn(e, t) {
		return e.score === t.score && e.clip.inFrame === t.clip.inFrame && e.clip.outFrame === t.clip.outFrame && e.clip.scoreOffsetTicks === t.clip.scoreOffsetTicks;
	}
	function Bn(e, t) {
		if (!O || !A || !y || !i) return;
		let n = i.durationFrames, a = new Map(e.filter((e) => pn(e, n)).map((e) => [e.clip.id, e])), s = new Map(t.filter((e) => pn(e, n)).map((e) => [e.clip.id, e])), c = [.../* @__PURE__ */ new Set([...a.keys(), ...s.keys()])].filter((e) => {
			let t = a.get(e), n = s.get(e);
			return !t || !n || !zn(t, n) || t.clip.instrumentId !== n.clip.instrumentId || t.clip.automation !== n.clip.automation;
		});
		if (!c.length) return;
		let l = J(), u = Math.max(l + ya, te), d = xe(y.sampleRate);
		for (let e of [O, k]) if (e) for (let t of c) {
			let n = e.repairs.get(t);
			e.repairs.delete(t);
			let i = a.get(t), c = s.get(t), f = e.placements.get(t);
			(!i || !c || !zn(i, c)) && e.placements.delete(t);
			let p = c ? cn(e, c) : null, m = i?.clip.instrumentId === c?.clip.instrumentId && i?.score.id === c?.score.id, h = i?.clip.automation !== c?.clip.automation, g = new Map(f?.notes.map((e) => [e.noteId, e])), _ = new Map(p?.notes.map((e) => [e.noteId, e])), v = Math.min(e.end, p?.endSample ?? 0), y = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set(), x = c && Z(c.clip.instrumentId);
			if (i && c && i.score !== c.score && x && o(x) && r(x) && x.sample.zoneGroups?.length) for (let t of p?.notes ?? []) {
				if (t.startSample < u || t.startSample >= e.cursor || !g.has(t.noteId)) continue;
				let n = un(x.sample, i.score, t.noteId), r = un(x.sample, c.score, t.noteId);
				(n.length !== r.length || n.some((e, t) => e.id !== r[t].id)) && b.add(t.noteId);
			}
			for (let n of z.values()) {
				let r = n.plan, i = r.identity;
				if (i.occurrence !== e.clock.generation || i.clipId !== t) continue;
				let a = _.get(i.noteId);
				if ("sample" in r && a && m && r.hardEnd === v && !b.has(i.noteId) && Rn(g.get(i.noteId), a, r.oneShot)) {
					y.add(i.noteId);
					continue;
				}
				if (!("sample" in r) && a && v > r.startSample && m && (!h || r.startSample < u) && Rn(g.get(i.noteId), a, r.oneShotSamples !== void 0)) {
					let e = kr(r.startSample, a.offSample, v, r);
					if (r.offSample === e.offSample && r.endSample === e.endSample && r.boundaryFade === e.boundaryFade) {
						y.add(i.noteId);
						continue;
					}
				}
				n.plan.startSample >= l || !In(l, l, l + d, r, r) ? at(r) : st(n, l, l + d);
			}
			if (!c || !p || u >= e.cursor) continue;
			let S = Math.min(e.cursor, v);
			if (u >= S) continue;
			let C = Math.min(e.end, f?.endSample ?? 0), w = new Set(n?.notes.map((e) => e.noteId)), T = [...ta(p.notes, u, S, hr(c.clip.automation?.tracks))].filter((e) => !y.has(e.noteId) && (w.has(e.noteId) || !m || b.has(e.noteId) || h || C !== v || !Rn(g.get(e.noteId), e)));
			T.length && e.repairs.set(t, {
				placement: c,
				notes: T,
				hardEnd: v,
				until: S
			});
		}
		A.restore([...z.values()].filter(({ plan: e }) => !B.has(e) && !Ae.has(e)));
	}
	function Vn(e) {
		if (!A) return;
		let t = [];
		for (let n of [O, k]) if (n) for (let [r, i] of n.repairs) {
			let { placement: a, notes: o, hardEnd: s, until: c } = i, l = ea(o, 0, e);
			l && (P += l, X("late-note", "Edited Instrument notes could not be replanned before their attack.", {
				occurrence: n.clock.generation,
				clipId: r,
				scoreId: a.score.id,
				noteId: ""
			}, l));
			let u = /* @__PURE__ */ new Set();
			if (e < c) for (let r of bn(n, a, o, e, c, s, (e) => u.add(e.noteId))) t.push({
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
				if (B.size && n.some((e) => [...B.keys()].some((t) => t.startSample < e.endSample && (z.get(t)?.endSample ?? 0) > e.startSample))) for (let e of B.keys()) at(e);
				En(n, r, (e) => In(e.startSample, e.offSample, e.endSample, e)), e += i;
				continue;
			}
			if (e++, B.size && (!A.workletReservationFits(n) || !In(n.startSample, n.offSample, n.endSample, n))) for (let e of B.keys()) at(e);
			A.workletReservationFits(n) ? In(n.startSample, n.offSample, n.endSample, n) ? xn(n, r.clip, r.route) && A.trackWorkletEnd(n, n.endSample) : (P++, X("edit-voice-budget", "An edited note could not fit with already scheduled voices.", n.identity)) : (P++, X("worklet-reservation-budget", "An Instrument note was skipped because its AudioWorklet reservation budget was full.", n.identity));
		}
		t.length && A.restore([...z.values()].filter(({ plan: e }) => !B.has(e) && !Ae.has(e)));
	}
	function Hn(e, t, n) {
		if (!i || !y) return;
		let a = /* @__PURE__ */ new Map();
		for (let s of i.placements) {
			if (!pn(s, i.durationFrames)) continue;
			let c = Z(s.clip.instrumentId);
			if (!(!c || Ke(c.id) || !o(c) || !r(c))) for (let r of e) {
				if (!r) continue;
				let e = Math.max(t, r.clock.anchor.sample), i = Math.min(n, r.end);
				if (e >= i) continue;
				let o = cn(r, s);
				if (o) for (let t of ta(o.notes, e, i, !1)) {
					let e = un(c.sample, s.score, t.noteId);
					if (!e.length) continue;
					let n = a.get(c) ?? /* @__PURE__ */ new Set();
					for (let t of e) n.add(t);
					a.set(c, n);
				}
			}
		}
		K.prepareZones(a, p);
	}
	function Un(e, t, n) {
		if (!i || !y || !A || e.cursor >= e.end) return;
		let r = Math.min(e.end, n), a = Math.max(t + ya, e.cursor), o = Math.max(a, te), s = [], c = new Map(i.placements.map((e) => [e.clip.id, e])), l = Math.min(e.end, t + Math.ceil(fa * y.sampleRate));
		for (let t of c.values()) pn(t, i.durationFrames) && (r = Math.min(r, mn(e, t, o, l)));
		if (r <= e.cursor) return;
		for (let t of c.values()) {
			let { clip: n, score: c } = t;
			if (!pn(t, i.durationFrames)) continue;
			let l = cn(e, t);
			if (!l) continue;
			let u = ea(l.notes, e.cursor, Math.min(r, a));
			u > 0 && (P += u, X("late-note", "Instrument notes arrived too late to schedule.", {
				occurrence: e.clock.generation,
				clipId: n.id,
				scoreId: c.id,
				noteId: ""
			}, u));
			let d = ea(l.notes, a, Math.min(r, o));
			if (d > 0 && (P += d, X("retiring-generation", "Instrument notes were skipped while the previous transport was fading.", {
				occurrence: e.clock.generation,
				clipId: n.id,
				scoreId: c.id,
				noteId: ""
			}, d)), !(o >= r || l.endSample <= o || l.startSample >= r)) for (let n of bn(e, t, l.notes, o, r, Math.min(l.endSample, e.end))) s.push(n);
		}
		let u = A.schedule(s, r, (e) => {
			let t = c.get(e.identity.clipId);
			return xn(e, t.clip, t.route);
		}, (e) => En(e, c.get(e[0].identity.clipId)));
		for (let e of u) if (e.type === "skip") {
			P++;
			let t = e.reason === "worklet-reservation-budget" ? "AudioWorklet reservation" : e.reason === "worklet-budget" ? "AudioWorklet" : "voice";
			X(e.reason, `An Instrument note was skipped because its ${t} budget was full.`, e.voice.identity);
		} else if (e.type === "cut") {
			let t = z.get(e.voice);
			t && st(t, e.startSample, e.endSample);
		}
		e.cursor = r;
	}
	function Wn(e) {
		if (!e.recoverSeek || !i || !y || !A || !a) return;
		e.recoverSeek = !1;
		let t = i, n = A, s = a;
		if (O !== e || e.clock !== D || !e.clock.anchor) return;
		let c = e.clock.anchor, u = c.sampleRate, d = c.sample, p = c.frame / c.fps, m = Math.ceil(p * u), h = (e) => m + Math.round((e - p) * u), g = {
			fps: c.fps,
			bpm: t.bpm,
			sampleRate: u
		}, _ = Te(we(u)), v = new Map(t.placements.filter((e) => pn(e, t.durationFrames)).map((e) => [e.clip.id, e]));
		if (![...v.values()].some(({ clip: e }) => {
			let t = Z(e.instrumentId);
			return t && !Ke(t.id) && o(t) && r(t) && t.sample.mode === "gate" && t.sample.zones.some((e) => e.loop);
		})) return;
		let b = (e, t, n) => X(e, `Sample seek recovery: ${t}`, n);
		if (e.cursor <= d || d < Math.max(te, J() + ya)) {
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
		function* w({ fromSample: n, endExclusive: i }) {
			for (let { clip: a, score: y } of v.values()) {
				let v = Z(a.instrumentId);
				if (!v || Ke(v.id)) continue;
				let b = o(v) ? null : q.getPatch(a.instrumentId, d), S = b && Or(b, u), w = b?.nodes.some(re) ? ie(b.nodes) : void 0, E = !!(b && ne(b)), D = o(v) ? JSON.stringify(v.sample) : "", O = S?.releaseSamples ?? Infinity, k = S?.oneShotSamples;
				if (o(v)) {
					let { sample: e } = v, t = r(v) ? v : void 0;
					if (O = Math.round(Math.max(e.adsr.release, ...t?.sample.zones.map((e) => e.adsr?.release ?? 0) ?? []) * u), e.mode === "one-shot") {
						let { lowestPitch: e, highestPitch: n } = l(y);
						if (t) {
							k = 0;
							for (let r of t.sample.zones) {
								if (r.noteHigh < e || r.noteLow > n) continue;
								let t = K.zone(v.id, r.id, !1)?.sample;
								k = Math.max(k, lt(r, Math.max(e, r.noteLow), u, t));
							}
						} else if (!r(v)) {
							let t = K.get(v.id), n = t && {
								settings: v.sample,
								buffer: t.buffer,
								info: t.info
							};
							k = lt(v.sample, e, u, n);
						}
					}
				}
				for (let l of f(y, a, g, n - (w ? _ : 0), i, O, k, h)) {
					if (++x > ra.inventory) throw new C("sample-seek-history-voices", "the Score history limit was exceeded.");
					if (x % 32 == 0 && d < J() + ya) throw new C("sample-seek-deadline", "the Score history exceeded the current audio scheduling window.");
					if (!l) continue;
					let i = {
						occurrence: e.clock.generation,
						clipId: a.id,
						scoreId: y.id,
						noteId: l.noteId
					}, f = s.loopRange;
					if (f && c.frame >= f.startFrame && c.frame < f.endFrame && l.startSample < h(f.startFrame / c.fps)) continue;
					let g = p * c.fps + (l.startSample - m) * c.fps / u, { endFrame: b } = gn(t, g, f), O = h(Math.min(a.outFrame, b) / c.fps);
					if (O <= l.startSample || O + (w ? _ : 0) <= n) continue;
					if (!o(v)) {
						if (!S || w && T !== "ready") throw new C("sample-seek-history-unavailable", "a competing Instrument was unavailable.", i);
						let e = kr(l.startSample, Math.min(l.offSample, O), O, S);
						e.endSample + (w ? _ : 0) > n && (yield {
							identity: i,
							startSample: l.startSample,
							...e,
							rawWork: E ? w.work : null,
							...w && !E ? { worklets: w } : {}
						});
						continue;
					}
					let k = r(v) ? un(v.sample, y, l.noteId) : null, A = k === null ? K.get(v.id) : null, j = [];
					for (let [e, t] of (k ?? [null]).entries()) {
						let n = t && K.zone(v.id, t.id), a = n?.lease ? n.sample : A && !t && !r(v) ? {
							buffer: A.buffer,
							info: A.info,
							settings: v.sample
						} : null;
						if (!a) throw new C("sample-seek-not-prepared", "a required Sample Zone is not ready.", i);
						let o = ft(a, i, l, O);
						j.push({
							...o,
							hardEnd: O,
							settingsDigest: D,
							oneShot: v.sample.mode === "one-shot",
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
			let r = aa(m, u, w, (e) => !("sample" in e) || e.oneShot || e.sample.derivedSource ? !1 : (e.layerMember && !e.sample.loop && b("sample-seek-layer-nonloop", "a Layer still contains a non-looping member.", e.identity), !!e.sample.loop));
			if (!r.ok) {
				b(r.code, "the competing Score history could not be resolved within the seek budget.");
				return;
			}
			let a = d - m;
			for (let o of r.groups) {
				if (O !== e || D !== e.clock || A !== n || i !== t || fe) return;
				let r = v.get(o[0].plan.identity.clipId), s = o.flatMap(({ plan: t }) => {
					if (!("sample" in t) || t.sample.derivedSource) return [];
					let n = et(t.sample, m, u, t.buffer.sampleRate);
					if (!n || t.endSample + a > e.end) return [];
					let r = Math.max(d, t.offSample + a), i = t.endSample + a;
					return [{
						...t,
						startSample: d,
						offSample: r,
						endSample: i,
						hardEnd: t.hardEnd + a,
						seekCarry: t.startSample + a,
						sample: {
							...t.sample,
							startSample: d,
							offSample: r,
							endSample: i,
							offsetSeconds: n.offsetSeconds,
							envelope: n.envelope.map((e) => ({
								...e,
								sample: e.sample + a
							}))
						}
					}];
				}), c = (e) => In(d, e.offSample, e.endSample, e);
				if (s.length !== o.length || z.size - Ae.size + s.length > xa || d < J() + ya || !s.every(c)) {
					b("sample-seek-reservation-budget", "a loop could not fit beside ordinary notes.", o[0].plan.identity);
					continue;
				}
				let l = (e) => {
					let [t, n] = e === "unavailable" ? ["sample-seek-graph-error", "a Sample graph could not be connected."] : e === "too-late" ? ["sample-seek-deadline", "a loop missed its audio scheduling window."] : ["sample-seek-reservation-budget", "all members of a loop could not be reserved."];
					b(t, n, o[0].plan.identity);
				};
				if (s[0].layerMember ? En(s, r, (e) => c(e), l) : xn(s[0], r.clip, r.route, l)) for (let e of s) S.push(z.get(e));
			}
		} catch (e) {
			e instanceof C ? b(e.code, e.message, e.identity) : b("sample-seek-history-unavailable", "the Sample history could not be planned.");
		} finally {
			O === e && A === n && S.length && (n.restore(S.filter(({ plan: e }) => z.has(e)), !0), Qe.makeRoomForTimeline());
		}
	}
	function Q() {
		$(qn, void 0);
	}
	function Gn() {
		for (let e of d) {
			let t = Z(e);
			(!t || !o(t) || !r(t) || K.prepareInstrument(t, !0)) && d.delete(e);
		}
	}
	function Kn(e) {
		if (e.wrapFrame === null) return null;
		let t = e.clock.anchor;
		return mt({
			generation: e.clock.generation + 1,
			anchor: {
				...t,
				frame: e.wrapFrame,
				sample: e.end
			}
		});
	}
	function qn() {
		if (clearTimeout(j), M) return;
		if (Gt(), Kt(), c !== null) {
			let e = Z(c);
			(!e || !o(e) || !r(e) || K.prepareInstrument(e)) && (c = null);
		}
		Gn();
		let e = J();
		Pe.expireBefore(y?.state === "running" && (a?.playing || L) ? e + ya : 0);
		for (let t of z.values()) {
			if (y?.state === "closed") {
				at(t.plan);
				continue;
			}
			if (!(t.endSample > e)) {
				if (y?.state === "running" && t.graph.hasPendingWorkletTerminals()) {
					if (e - t.endSample < .25 * y.sampleRate) continue;
					X("worklet-terminal-timeout", "An Instrument AudioWorklet did not acknowledge its final sample.", t.plan.identity);
				}
				at(t.plan, !0);
			}
		}
		if (jn() && qt(), y?.state === "running" && O && a?.playing) {
			let t = e + Math.ceil(Se * y.sampleRate);
			if (s) {
				let t = e + Math.ceil(ga * y.sampleRate);
				!k && O.end >= e && O.end < t && (k = Kn(O)), Hn([O, k], e, t);
			}
			(O.repairs.size || k?.repairs.size) && Vn(Math.max(e + ya, te));
			for (let e of z.values()) "plan" in e.plan && e.plan.plan.nonlinearAutomation && e.graph.extendAutomation(t);
			!k && O.end >= e && O.end < t && (k = Kn(O)), Un(O, e, t), k && Un(k, e, t), Wn(O), q.advance(e);
		} else if (!L && s && i && a && y?.state === "running" && (h?.transport.frame !== a.frame || h.transport.speed !== a.speed || h.transport.loopRange?.startFrame !== a.loopRange?.startFrame || h.transport.loopRange?.endFrame !== a.loopRange?.endFrame || h.composition !== i || h.context !== y)) {
			h = {
				transport: a,
				composition: i,
				context: y
			};
			let e = a.speed > 0 ? Sn(D, {
				...a,
				audio: y,
				playing: !0
			}, "play") : null, t = e && mt(e);
			if (t?.clock.anchor) {
				let e = t.clock.anchor.sample, n = e + Math.ceil(ga * y.sampleRate);
				Hn([t, t.end < n ? Kn(t) : null], e, n);
			} else K.prepareZones(/* @__PURE__ */ new Map());
		}
		if (Ot(e), Qe.busy && Qe.update(), he && qt(), L?.bandlimited && L.readinessDeadline === null && (!O || y?.state !== "running")) kt("output"), G?.(), G = void 0, a &&= {
			...a,
			playing: !1
		}, Ct("pause");
		else if (L?.readinessDeadline === null && (!O || !y || y.state !== "running" || e >= O.clock.anchor.sample)) {
			let { onStart: e } = L;
			L = null, oe = !!(O && y?.state === "running"), e();
		} else L && performance.now() >= L.clockDeadline && (L.bandlimited && (G?.(), G = void 0), kt("audio-clock-stalled"), a &&= {
			...a,
			playing: !1
		}, Ct("pause"), X("audio-clock-stalled", "Play was canceled because the audio clock did not advance."));
		Y(), (O || z.size || L || W || Qe.busy) && (j = setTimeout(Q, da));
	}
	function $(e, t) {
		try {
			return e();
		} catch {
			clearTimeout(j);
			let e = L?.countIn || L?.bandlimited ? void 0 : L?.onStart;
			(W || L?.bandlimited) && kt("output"), G?.(), G = void 0, Et(), L = null, oe = !1, D = {
				generation: D.generation,
				anchor: null
			}, O = null, k = null, Qe.stopAll("graph-error");
			for (let e of z.keys()) at(e);
			return X("instrument-playback-error", "Music playback stopped after an audio engine error."), Y(), e?.(), t;
		}
	}
	return {
		getSampleInterpolationOwner: () => Ue && Ge && {
			scope: Ge,
			enabledInstrumentIds: Ue.enabledInstrumentIds
		},
		setMasterGain(e) {
			C = e, x && y && x.gain.setTargetAtTime(e, y.currentTime, .005);
		},
		setTrialInstruments: (e) => $(() => An(e), void 0),
		prepareTrialSamples: (e) => $(() => Nn(e), void 0),
		scheduleTrialNote(e) {
			try {
				return Pn(e);
			} catch {
				return !1;
			}
		},
		stopTrialNotes(e) {
			U?.cancelTrialRequests(e), e === void 0 ? ze.clear() : ze.delete(e), On(!1, e === void 0 ? void 0 : (t) => t.placementId === e);
		},
		readTrialClock: () => ({
			generation: D.generation,
			audioRunning: y?.state === "running" && !!O
		}),
		setComposition: (e, t) => $(() => on(e, t), void 0),
		setTransport: (e, t, n = !1) => $(() => At(e, t, n), void 0),
		unlockFromGesture: (e, t, n = !1) => $(() => Lt(e, t, n), !1),
		requestEditorStart: (e, t, n) => $(() => Ut(e, t, n), U ? "blocked" : "pass-through"),
		requestPlayerStart: (e, t) => $(() => Ht(e, t), "blocked"),
		requestEditorRevisit: (e, t) => $(() => Ut(e, t, !1, !1, !1, !0), U ? "blocked" : "pass-through"),
		prepareMidiRecordingStart: (e, t, n) => $(() => Ut(e, t, !0, n, !0) === "pending", !1),
		readMidiCountdown: () => {
			let e = L?.clickSamples;
			if (!e) return;
			let t = J();
			return Math.min(4, 1 + e.filter((e) => e > t).length);
		},
		setMidiMetronome(e) {
			ce !== e && (ce = e, e ? Q() : Et());
		},
		activateAudioFromGesture: (e) => $(() => Xt(e), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareSampleInstrument: (e, t) => $(() => Zt(e, t), {
			ok: !1,
			reason: "unavailable"
		}),
		prepareLiveSampleInstrument: (e, t, n) => $(() => en(e, t, n), {
			ok: !1,
			reason: "unavailable"
		}),
		releaseLiveSamplePreparation: (e) => $(() => Qt(e), void 0),
		requestInstrumentDiagnostics: (e, t) => $(() => Jt(e, t), !1),
		getSampleAuditionZoneIds(e, t, n) {
			let i = Z(e);
			return i && o(i) && r(i) ? Ie.select(Le, e, i.sample, t, n).zones.map((e) => e.id) : [];
		},
		getCurrentSampleDurationFailure(e, t) {
			if (Z(e.id)?.sample === e.sample) return K.readDurationFailure(e, t);
		},
		getSampleWaveform(e, t) {
			let n = t === void 0 ? K.get(e) : K.zone(e, t, !1)?.sample;
			if (n) return "waveform" in n && n.waveform || wt(n.buffer, n.info);
		},
		getSampleBuffer(e) {
			let t = K.get(e);
			return t && {
				buffer: t.buffer,
				info: t.info
			};
		},
		getSamplePlaybackUnavailableReason: K.reason,
		auditionSample: (e) => $(() => tn(e), bt("graph-error", "Unable to start the Sample audio graph.")),
		getCompiledInstrumentParameters: q.getCompiledInstrumentParameters,
		noteOnPrepared: (e, t) => $(() => rn(e, "prepared", t), {
			ok: !1,
			reason: "unavailable"
		}),
		noteOn: (e) => $(() => rn(e, { gesture: e.gesture }), {
			ok: !1,
			reason: "unavailable"
		}),
		setExporting: (e) => $(() => an(e), void 0),
		isWaitingToStart: () => L !== null || W !== void 0,
		isPreparingInterpolationStart: () => W !== void 0,
		cancelPreparedStart(e, t = "pause") {
			return !L && !oe && !W ? !1 : ((W || L?.bandlimited) && kt(t), $(() => At({
				...e,
				playing: !1
			}, t), void 0), !L && !oe && !W);
		},
		readMidiRecordingDiscontinuity: () => E,
		readMidiRecordingClock: () => {
			let e = O?.clock.anchor;
			return M || fe || !a?.playing || !y || y.state !== "running" || !O || !e || e.speed !== 1 ? null : Vi(O.clock.generation, e, O.end, O.wrapFrame !== null, y, () => performance.now());
		},
		readFrame: () => $(() => y?.state === "running" ? wn(D, y.currentTime) : null, null),
		getSnapshot: () => R,
		subscribe(e) {
			return ge.add(e), () => {
				ge.delete(e);
			};
		},
		dispose() {
			if (!M) {
				M = !0, clearTimeout(ae), clearTimeout(j), clearTimeout(F), Et(), kt("document"), G?.(), U?.dispose(), We?.dispose(), Qe.stopAll("disposed"), Fe.stopAll("unavailable", !0), K.clear(), q.dispose(), Pe.dispose();
				for (let { plan: e } of z.values()) at(e);
				ye = null, y && (y.removeEventListener("statechange", Pt), y.removeEventListener("sinkchange", Nt), Mt(), y.close().catch(() => void 0)), ge.clear();
			}
		}
	};
}
//#endregion
//#region src/music/instrumentCompilerClient.ts
function Da(e, { startupMs: t = 3e3, compileMs: n = 200 } = {}) {
	let r = 0, i = 0, a = !1, o = /* @__PURE__ */ new Map();
	function s(e) {
		if (!vi(e) || e < i) throw Error("Invalid Instrument compiler generation.");
		i = e;
		for (let e of o.values()) e.cancel();
	}
	function c(c) {
		if (a || vi(c.projectGeneration) && c.projectGeneration < i || c.signal?.aborted) return Promise.resolve(xi("cancelled", "Instrument compilation was cancelled."));
		if (!vi(c.projectGeneration) || !yi(c.instrumentId)) return Promise.resolve(xi("invalid-value", "Invalid Instrument compiler identity."));
		if (c.projectGeneration > i && s(c.projectGeneration), o.get(c.instrumentId)?.cancel(), typeof c.source != "string" || !bi(c.source)) return Promise.resolve(xi("source-limit", "Instrument source is too large or invalid."));
		if (r === 2 ** 53 - 1) throw Error("Instrument compile request IDs are exhausted.");
		let l = ++r;
		return new Promise((r) => {
			let a, s, u = !1, d, f = !1, p = { cancel: () => m(xi("cancelled", "Instrument compilation was cancelled.")) };
			function m(e) {
				f || (f = !0, clearTimeout(d), c.signal?.removeEventListener("abort", p.cancel), s?.port1.close(), u || s?.port2.close(), a?.terminate(), o.get(c.instrumentId) === p && o.delete(c.instrumentId), r(e));
			}
			o.set(c.instrumentId, p), c.signal?.addEventListener("abort", p.cancel, { once: !0 });
			function h(e, t) {
				let n = performance.now() + e, r = () => m(xi("worker-timeout", t));
				d = setTimeout(() => {
					performance.now() >= n + 25 ? d = setTimeout(r, 50) : r();
				}, e);
			}
			h(t, "Instrument compiler did not start in time."), wi(c.source).then((t) => {
				if (f) return;
				let r = {
					requestId: l,
					projectGeneration: c.projectGeneration,
					instrumentId: c.instrumentId,
					sourceDigest: t,
					compilerVersion: 6
				};
				a = e(), s = new MessageChannel(), a.onerror = () => m(xi("worker-unavailable", "Instrument compiler Worker failed.")), a.onmessageerror = () => m(xi("invalid-response", "Instrument compiler could not receive its port.")), s.port1.onmessageerror = () => m(xi("invalid-response", "Instrument compiler reply could not be decoded."));
				let g = !1;
				s.port1.onmessage = ({ data: e }) => {
					if (!f) try {
						if (g) {
							if (o.get(c.instrumentId) !== p || c.projectGeneration !== i) return p.cancel();
							m(Oi(e, r));
						} else {
							if (e !== "ready") throw Error("Invalid Instrument compiler handshake.");
							g = !0, clearTimeout(d), h(n + 750, "Instrument compilation exceeded its time budget without replying."), s.port1.postMessage({
								...r,
								source: c.source,
								budgetMs: n
							});
						}
					} catch {
						m(xi("invalid-response", "Instrument compiler returned an invalid reply."));
					}
				}, a.postMessage("connect", [s.port2]), u = !0;
			}).catch(() => m(xi("worker-unavailable", "Instrument compiler Worker is unavailable.")));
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
function Oa({ extendBootstrapRetry: e = !1, extendedBootstrap: t = !1, source: n } = {}) {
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
	let p = Da(() => {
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
var ka = 500, Aa = .1, ja = 1e3, Ma = 3;
function Na(e, t, n, r) {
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
				if (t !== null && Math.abs(t - S) > Math.max(1, i.fps * Aa)) {
					let e = performance.now();
					if (f = f.filter((t) => e - t < ja), f.push(e), f.length >= Ma) {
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
				if (h = performance.now() + ka, clearTimeout(d), d = setTimeout(_, ka), T === "tick" && (p || m)) return;
				if (T !== "tick") {
					p && (p = void 0, r.cancelPreparedStart(a, "bounds"));
					let e = p = { endFrame: gn(i, S, b).endFrame };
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
			v.cause === "seek" && !w && i.sampleSeekMode === "resume-loop" ? e.setTransport(a, T, !0) : e.setTransport(a, T), r || (clearTimeout(d), d = setTimeout(_, ka));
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
var Pa = "music-raw-worklet.js", Fa = 3e3;
function Ia(e) {
	return new Promise((t, n) => {
		let r = () => {
			clearTimeout(o), e.removeEventListener("abort", a);
		}, i = (e) => {
			r(), n(e);
		}, a = () => i(e.reason), o = setTimeout(() => i(/* @__PURE__ */ Error("Player AudioWorklet fallback timed out.")), Fa);
		e.addEventListener("abort", a, { once: !0 }), import("./playerMusicWorkletFallback-CrANI6qz.js").then((e) => {
			r(), t(e.workletDataUrl);
		}, i);
	});
}
async function La(e, t) {
	t.throwIfAborted();
	let n = e.audioWorklet;
	if (!n) throw Error("Player AudioWorklet is unavailable.");
	let r = new URL(Pa, import.meta.url);
	if (r.protocol !== "file:") try {
		await n.addModule(r.href);
		return;
	} catch {
		t.throwIfAborted();
	}
	let i = await Ia(t);
	if (t.throwIfAborted(), !i) throw Error("Player AudioWorklet fallback is unavailable.");
	await n.addModule(i);
}
//#endregion
//#region src/player/playerMusicPlanningWorkerSource.ts
var Ra = "\"use strict\";(()=>{var nn=Object.defineProperty;var tn=(e,n,r)=>n in e?nn(e,n,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[n]=r;var Q=(e,n,r)=>tn(e,typeof n!=\"symbol\"?n+\"\":n,r);var rn=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);function Y(e){return typeof e==\"string\"&&/^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(e)&&!rn.has(e)}var on=1;var F=Object.freeze({state:8,locals:16,stack:32,instructions:256,work:64,loopDepth:2,loopProduct:16}),sn=Object.freeze({voices:24,workPerSample:24*F.work});var an=[\"t\",\"note\",\"vel\",\"sampleRate\"],ae=Object.freeze([{name:\"sin\",arity:1,cost:4,evaluate:Math.sin},{name:\"cos\",arity:1,cost:4,evaluate:Math.cos},{name:\"abs\",arity:1,cost:1,evaluate:Math.abs},{name:\"min\",arity:2,cost:1,evaluate:Math.min},{name:\"max\",arity:2,cost:1,evaluate:Math.max},{name:\"floor\",arity:1,cost:1,evaluate:Math.floor},{name:\"ceil\",arity:1,cost:1,evaluate:Math.ceil},{name:\"sqrt\",arity:1,cost:3,evaluate:Math.sqrt},{name:\"midiToHz\",arity:1,cost:5,evaluate:e=>440*2**((e-69)/12)}]);function x(e){throw new Error(`Invalid raw program. ${e}`)}var N=(e,n,r)=>typeof e==\"number\"&&Number.isInteger(e)&&e>=n&&e<=r;function un(e){let n=e;(!n||typeof n!=\"object\"||n.version!==on||Object.keys(n).some(t=>![\"version\",\"state\",\"locals\",\"instructions\"].includes(t))||!Array.isArray(n.state)||n.state.length>F.state||!N(n.locals,0,F.locals)||!Array.isArray(n.instructions)||!N(n.instructions.length,1,F.instructions))&&x(\"Bad version or limits.\");let r=new Set;for(let t of n.state)(!t||typeof t!=\"object\"||!Y(t.name)||r.has(t.name)||!Number.isFinite(t.initial)||Object.is(t.initial,-0)||Object.keys(t).some(o=>o!==\"name\"&&o!==\"initial\"))&&x(\"Invalid state slot.\"),r.add(t.name);return n}function ke(e){let n=un(e),{instructions:r}=n,t=[0],o=[0],i=0,m=0;for(let[u,f]of r.entries()){(!Array.isArray(f)||!N(f[0],0,22))&&x(\"Unknown opcode.\");let[s,a]=f,p=u+1,d=0,l=0,y=1,I=s<=5||s===19||s===20||s===21;switch((f.length!==(I?2:1)||I&&typeof a!=\"number\")&&x(\"Invalid instruction operand.\"),s){case 0:Number.isFinite(a)||x(\"Non-finite literal.\"),Object.is(a,-0)&&x(\"Non-canonical literal.\"),l=1;break;case 1:N(a,0,an.length-1)||x(\"Invalid input slot.\"),l=1;break;case 2:case 4:N(a,0,n.state.length-1)||x(\"Invalid state slot.\"),d=s===4?1:0,l=1-d;break;case 3:case 5:N(a,0,n.locals-1)||x(\"Invalid local slot.\"),d=s===5?1:0,l=1-d;break;case 11:case 12:d=l=1;break;case 21:case 20:N(a,p,r.length-1)||x(\"Jump must target a later instruction.\"),d=s===21?1:0;break;case 19:N(a,0,ae.length-1)||x(\"Unrecognized math operation.\"),d=ae[a].arity,y=ae[a].cost,l=1;break;case 22:d=1;break;default:d=2,l=1}let c=t[u],b=o[u];(c===void 0||b===void 0)&&x(\"Unreachable instruction.\"),(c<d||s===22&&c!==1)&&x(\"Stack underflow or invalid return.\");let h=c-d+l,g=b+y;if(i=Math.max(i,h),m=Math.max(m,g),(i>F.stack||m>F.work)&&x(\"Execution budget exceeded.\"),s===22)continue;let w=k=>{k>=r.length&&x(\"Missing return.\"),t[k]!==void 0&&t[k]!==h&&x(\"Branches have different stack heights.\"),t[k]=h,o[k]=Math.max(o[k]??0,g)};s!==20&&w(p),(s===20||s===21)&&w(a)}return{program:n,maxWork:m,stackSize:i}}var pt=Object.freeze({nodes:64,connections:128,depth:32,expressions:256,params:32,bytes:128*1024}),Z=Object.freeze({portableNyquist:44100/2,filterQ:1e3,gain:16,softClipDrive:16}),we=Object.freeze({nodes:4,workPerSample:128,softClipWork:8,activeNodes:80,scheduledNodes:128}),mn=60,ce=2**-126;function H(e){return e.version<4&&e.nodes[0].kind===\"raw\"}function me(e){return e.kind===\"raw\"||e.kind===\"softClip\"}function Se(e){let n=0,r=0,t=0;for(let o of e)o.kind===\"raw\"?(r++,t+=ke(o.program).maxWork):o.kind===\"softClip\"&&(t+=we.softClipWork),me(o)&&n++;return{count:n,raw:r,work:t}}var ue=class extends Error{constructor(r,t){super(r);Q(this,\"expression\",t)}};function ee(e,n){let r=`Invalid Instrument IR. ${e}`;throw n?new ue(r,n.expression):new Error(r)}function ln(e,n,r){return(!e||typeof e!=\"object\"||Array.isArray(e)||Object.keys(e).some(t=>!n.includes(t)))&&ee(`Invalid ${r}.`),e}function pn(e,n){return(typeof e!=\"number\"||!Number.isFinite(e))&&ee(`Non-finite ${n}.`),Object.is(e,-0)&&ee(`Non-canonical ${n}.`),e}function xe(e,n,r){switch(e){case\"<\":return n<r;case\"<=\":return n<=r;case\">\":return n>r;case\">=\":return n>=r;case\"===\":return n===r;case\"!==\":return n!==r}}function Me(e){let n=ln(e,[\"attack\",\"decay\",\"sustain\",\"release\"],\"ADSR\");for(let[r,t]of[[\"attack\",60],[\"decay\",60],[\"sustain\",1],[\"release\",mn]]){let o=pn(n[r],`ADSR ${r}`);(o<0||o>t)&&ee(`ADSR ${r} must be between 0 and ${t}.`)}}var ve=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];function dn(e){return e}function fn(e){return e*e}function bn(e){return e*(2-e)}function hn(e){return e<.5?2*e*e:-1+(4-2*e)*e}function yn(e){return e*e*e}function gn(e){return 1+--e*e*e}function In(e){return e<.5?4*e*e*e:(e-1)*(2*e-2)*(2*e-2)+1}function kn(e){return e===1?1:1-Math.cos(e*Math.PI/2)}function wn(e){return Math.sin(e*Math.PI/2)}function Sn(e){return e===0||e===.5||e===1?e:(1-Math.cos(Math.PI*e))/2}function xn(e){return e===0?0:Math.pow(2,10*e-10)}function Mn(e){return e===1?1:1-Math.pow(2,-10*e)}function vn(e){return e===0||e===1?e:e<.5?Math.pow(2,20*e-10)/2:(2-Math.pow(2,-20*e+10))/2}function An(e){return e**4}function Pn(e){return 1-(1-e)**4}function Rn(e){return e<.5?8*e**4:1-(-2*e+2)**4/2}function En(e){return e**5}function On(e){return 1-(1-e)**5}function Nn(e){return e<.5?16*e**5:1-(-2*e+2)**5/2}function Cn(e){return 1-Math.sqrt(Math.max(0,1-e**2))}function Tn(e){return Math.sqrt(Math.max(0,1-(e-1)**2))}function _n(e){return e<.5?(1-Math.sqrt(Math.max(0,1-(2*e)**2)))/2:(Math.sqrt(Math.max(0,1-(-2*e+2)**2))+1)/2}function Fn(e){return e===0||e===1?e:2.70158*e**3-1.70158*e**2}function $n(e){return e===0||e===1?e:1+2.70158*(e-1)**3+1.70158*(e-1)**2}function Vn(e){if(e===0||e===1)return e;let n=1.70158*1.525;return e<.5?(2*e)**2*((n+1)*2*e-n)/2:((2*e-2)**2*((n+1)*(2*e-2)+n)+2)/2}function qn(e){return e===0||e===1?e:-(2**(10*e-10))*Math.sin((10*e-10.75)*(2*Math.PI/3))}function Ln(e){return e===0||e===1?e:2**(-10*e)*Math.sin((10*e-.75)*(2*Math.PI/3))+1}function zn(e){if(e===0||e===1)return e;let n=Math.sin((20*e-11.125)*(2*Math.PI/4.5));return e<.5?-(2**(20*e-10)*n)/2:2**(-20*e+10)*n/2+1}function ne(e){if(e===0||e===1)return e;let n=7.5625,r=2.75;return e<1/r?n*e*e:e<2/r?n*(e-1.5/r)**2+.75:e<2.5/r?n*(e-2.25/r)**2+.9375:n*(e-2.625/r)**2+.984375}function Un(e){return e===0||e===1?e:1-ne(1-e)}function Dn(e){return e===0||e===1?e:e<.5?(1-ne(1-2*e))/2:(1+ne(2*e-1))/2}function Wn(e){return e*e*(3-2*e)}function jn(e){return e**3*(e*(e*6-15)+10)}var Bn={linear:dn,quadIn:fn,quadOut:bn,quadInOut:hn,cubicIn:yn,cubicOut:gn,cubicInOut:In,quartIn:An,quartOut:Pn,quartInOut:Rn,quintIn:En,quintOut:On,quintInOut:Nn,sineIn:kn,sineOut:wn,sineInOut:Sn,expoIn:xn,expoOut:Mn,expoInOut:vn,circIn:Cn,circOut:Tn,circInOut:_n,backIn:Fn,backOut:$n,backInOut:Vn,elasticIn:qn,elasticOut:Ln,elasticInOut:zn,bounceIn:Un,bounceOut:ne,bounceInOut:Dn,smoothStep:Wn,smootherStep:jn};function Zn(e,n){let[r=0,t=0,o=1,i=1]=n,m=pe(e),u=m;for(let a=0;a<8;a+=1){let p=le(u,0,r,o,1)-m,d=Hn(u,0,r,o,1);if(Math.abs(p)<1e-5||Math.abs(d)<1e-5)break;u=pe(u-p/d)}let f=0,s=1;for(let a=0;a<12;a+=1){let p=le(u,0,r,o,1);if(Math.abs(p-m)<1e-5)break;p<m?f=u:s=u,u=(f+s)/2}return le(u,0,t,i,1)}function Ae(e,n,r){let t=pe(n);return e===\"step\"?0:e===\"bezier\"?Zn(t,r??[.25,.1,.25,1]):Bn[e]?.(t)??t}function le(e,n,r,t,o){let i=1-e;return i**3*n+3*i**2*e*r+3*i*e**2*t+e**3*o}function Hn(e,n,r,t,o){let i=1-e;return 3*i**2*(r-n)+6*i*e*(t-r)+3*e**2*(o-t)}function pe(e){return Math.max(0,Math.min(1,e))}var gt=2**31-1;var Kn=[...ve,\"bezier\"],It=new Set(Kn);var Gn=[.25,.1,.25,1];function z(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function te(e,n,r){if(e!==\"bezier\")return Ae(e,n);if(n<=0)return 0;if(n>=1)return 1;let[t,o,i,m]=r??Gn;if(t===o&&i===m)return n;let u=0,f=1,s=n;for(let a=0;a<8;a++){let p=z(s,t,i);if(p===n)return z(s,o,m);p<n?u=s:f=s;let d=1-s,l=3*(d*d*t+2*d*s*(i-t)+s*s*(1-i));if(l<=1e-4)break;let y=(p-n)/l;if(Math.abs(y)<=1e-13)return z(s-y,o,m);let I=s-y;if(I<=u||I>=f)break;s=I}for(let a=0;a<46;a++){let p=(u+f)*.5,d=z(p,t,i);if(d===n)return z(p,o,m);d<n?u=p:f=p}return z((u+f)*.5,o,m)}function U(e,n){let r=0,t=e.length;for(;r<t;){let o=r+t>>>1;e[o].frame<=n?r=o+1:t=o}return r}function re(e,n){if(!e.length)return;let r=U(e,n);if(!r)return e[0].value;let t=e[r-1],o=e[r];if(!o||t.easing===\"step\"||n===t.frame)return t.value;let i=(n-t.frame)/(o.frame-t.frame),m=t.easing===\"linear\"?i:te(t.easing,i,t.bezier);return t.value*(1-m)+o.value*m}function K(e,n){return Math.max(e.min??-1/0,Math.min(e.max??1/0,n??e.default))}var de={names:[],varying:[],nonlinear:[],conditional:[]},Pe=new WeakMap,Re=new WeakMap,G=e=>[...new Set(e.flat())];function D(e){let n=Pe.get(e);if(n)return n;let r;switch(e.kind){case\"number\":case\"note\":case\"vel\":return de;case\"param\":r={...de,names:[e.name],varying:[e.name]};break;case\"midiToHz\":{let t=D(e.input);r={...t,nonlinear:t.varying};break}case\"compare\":case\"select\":{let t=e.kind===\"compare\"?[e.left,e.right]:[e.condition,e.whenTrue,e.whenFalse],o=G(t.map(i=>D(i).names));r={...de,names:o,conditional:o};break}default:{let t=D(e.left),o=D(e.right),i=G([t.names,o.names]),m=G([t.varying,o.varying]),u=e.kind===\"mul\"&&t.varying.length&&o.varying.length||e.kind===\"div\"&&o.varying.length?m:G([t.nonlinear,o.nonlinear]);r={names:i,varying:m,nonlinear:u,conditional:G([t.conditional,o.conditional])}}}return Pe.set(e,r),r}function oe(e){return D(e).names}function Ee(e){let n=Re.get(e);if(n)return n;let r=new Set,t=new Map,o=new Set,i=new Set;function m(s,a){let{names:p,nonlinear:d,conditional:l}=D(s);for(let y of p)r.add(y);if(a)for(let y of p)t.set(y,a);for(let y of d)i.add(y);for(let y of l)o.add(y)}function u(s,a){m(s.kind===\"value\"?s.value:s.scale,a)}for(let s of e.nodes)switch(s.kind){case\"osc\":s.frequency.kind===\"sweep\"?(m(s.frequency.from,\"Pitch sweep endpoints cannot be animated.\"),m(s.frequency.to,\"Pitch sweep endpoints cannot be animated.\")):m(s.frequency,\"Oscillator pitch cannot be animated.\");break;case\"gain\":u(s.level);break;case\"softClip\":m(s.drive,\"Instrument softClip drive cannot be keyframed.\");break;case\"lp\":case\"hp\":case\"bp\":u(s.cutoff,s.cutoff.kind===\"envelope\"?\"A filter cutoff with ADSR cannot be animated.\":void 0),m(s.q,\"Filter Q cannot be animated.\");break}let f=Object.fromEntries(e.params.map(({name:s})=>{let a=H(e)?\"Raw patches cannot read declared parameters.\":t.get(s)??(o.has(s)?\"Parameters used in select() or a comparison cannot be keyframed.\":i.has(s)?\"An automated control requires a linear expression of its parameters.\":r.has(s)?void 0:\"This parameter does not control the patch.\");return[s,a?{supported:!1,reason:a}:{supported:!0}]}));return Re.set(e,f),f}function fe(e,n){return .8*(n?Math.min(1,.002*Math.max(20,e)):2e-4)}function Oe(e,n){return e>=0&&e<=n}function Ne(e,n){let r=[0],t=[[0,e.length-1]];for(;t.length;){let[o,i]=t.pop(),m=e[o],u=e[i],f=1,s=0;for(let a=o+1;a<i;a++){let p=e[a],d=ie(m,u,a-o,i-o);if(Oe(p,n.max)&&!Oe(d,n.max)){s=a;break}let l=Math.abs(d-p)/fe(p,n.frequency);l>f&&(s=a,f=l)}s?t.push([s,i],[o,s]):r.push(i)}return r}function ie(e,n,r,t){if(e===n||r===0)return e;if(r===t)return n;let o=r/t;return e*(1-o)+n*o}function Xn(e,n,r){if(e===\"sineInOut\")return Math.PI**2/2;if(e===\"sineIn\"||e===\"sineOut\")return(Math.PI/2)**2;if(e===\"smoothStep\")return 6;if(e===\"smootherStep\")return 15;if(e===\"backInOut\")return 80;if(e===\"backIn\"||e===\"backOut\")return 20;if(e===\"elasticInOut\"&&n>0&&r<1&&(r<=.5||n>=.5)){let t=20*Math.LN2,o=40*Math.PI/4.5;return(t*t+o*o)*2**(r<=.5?20*r-11:9-20*n)}if(e===\"bounceOut\"&&[1/2.75,2/2.75,2.5/2.75].every(t=>r<=t||n>=t))return 15.125}function be(e,n,r){let t=1-e;return 3*t*t*e*n+3*t*e*e*r+e*e*e}function Ce(e,n,r){let t=1-e;return 3*(t*t*n+2*t*e*(r-n)+e*e*(1-r))}function Te(e,n,r,t){if(e===0||e===1)return e;let o=e+(t?1e-14:-1e-14),i=0,m=1;for(let u=0;u<44;u++){let f=(i+m)*.5;be(f,n,r)<o?i=f:m=f}return t?m:i}function _e(e,n,r,t){let o=(n-e)/3,i=be(e,r,t),m=be(n,r,t);return[i,i+o*Ce(e,r,t),m-o*Ce(n,r,t),m]}function Fe(e,n,r,t,o,i,m){let u=n.frame-e.frame,f=(r-e.frame)/u,s=(t-e.frame)/u;if(s-f<1e-8)return!1;let a=n.value-e.value,p=te(e.easing,f,e.bezier),d=te(e.easing,s,e.bezier),l,y,I;if(e.easing===\"bezier\"){let[k,P,E,M]=e.bezier??[.25,.1,.25,1],S=Te(f,k,E,!1),v=Te(s,k,E,!0),R=_e(S,v,k,E),C=_e(S,v,P,M),T=(d-p)/(s-f);I=Math.max(...C.map((J,L)=>Math.abs(J-(p+(R[L]-f)*T))))+1e-13*(1+Math.abs(T)),l=Math.min(...C),y=Math.max(...C)}else{let k=Xn(e.easing,f,s);if(k===void 0)return!1;I=k*(s-f)**2/8,l=Math.min(p,d)-I,y=Math.max(p,d)+I}let c=e.value+a*l,b=e.value+a*y,h=Math.min(c,b),g=Math.max(c,b),w=(1+Math.abs(e.value)+Math.abs(n.value))*1e-10;return h-w>=Math.max(0,o.min??-1/0)&&g+w<=Math.min(i,o.max??1/0)&&I*Math.abs(a)+w<=fe(h,m)}var Qn=4*1024*1024,$e=16384,$=new Map,V=new Map,Ve=new WeakMap,he=0,ye=0,Yn=0;function W(e){let n=Ve.get(e);return n===void 0&&Ve.set(e,n=++Yn),n}function qe(e){return e.offsets.byteLength+e.levels.byteLength+(e.outside?.byteLength??0)+128}function Le(e,n,r,t,o,i){let m=e&&$.get(e);if(m)return $.delete(e),$.set(e,m),m;let u;if(i?.())u={offsets:Uint16Array.of(0,r-n),levels:Float64Array.of(t(n),t(r))};else{let s=Float64Array.from({length:r-n+1},(p,d)=>t(n+d)),a=Ne(s,o);u={offsets:Uint16Array.from(a),levels:Float64Array.from(a,p=>s[p]),...s.some(p=>p<0||p>o.max)?{outside:s}:{}}}if(!e)return u;let f=qe(u);for(;he+f>Qn&&$.size;){let[s,a]=$.entries().next().value;he-=qe(a),$.delete(s)}return $.set(e,u),he+=f,u}var ze=1024;var et=4096;function De(e){return new Error(`Instrument automation exceeds the ${e} remaining point budget for one voice. Gain and cutoff curves together may reach the limit around 21 seconds. Shorten the note or automate fewer controls.`)}function We(e,n,r){return r?Math.min(et,ze+256*Math.max(0,Math.ceil(e/n)-1)):ze}function ge(e){return e.easing!==\"linear\"&&e.easing!==\"step\"}function je(e,n,r){return!!(e&&Object.values(e).some(t=>t.some((o,i)=>ge(o)&&o.frame<r-1&&t[i+1]?.frame>n)))}function Be(e,n,r){if(!n)return;let t=Ee(e),o=Object.entries(n).filter(([i])=>{let m=t[i];if(!m)return!1;if(m.supported)return!0;let u=`Instrument parameter \"${i}\" cannot be animated. ${m.reason}`;if(!r)throw new Error(u);return r(u),!1});return o.length===Object.keys(n).length?n:o.length?Object.fromEntries(o):void 0}function Ze(e,n,r,t){for(let o of[r.min,r.max]){if(o===void 0||o<=Math.min(e.value,n.value)||o>=Math.max(e.value,n.value))continue;let i=Math.max(Math.abs(e.value),Math.abs(n.value)),m=(o/i-e.value/i)/(n.value/i-e.value/i),u=e.frame+m*(n.frame-e.frame);t(Math.floor(u)),t(Math.ceil(u))}}function He(e,n,r,t,o,i,m,u){let f=oe(e).filter(p=>n[p]);if(!f.length)return;if(f.some(p=>n[p].some((d,l,y)=>ge(d)&&d.frame<o-1&&y[l+1]?.frame>t))){let p=u.cacheKey===void 0?void 0:`${W(n)}:${W(e)}:${u.cacheKey}`;if(u.unitScale===void 0||f.length!==1)return Ue(f,n,r,t,o,i,m,u,p);let d=f[0],l=`${W(n[d])}:${W(r.get(d))}:${u.sampleRate}:${u.max}:${u.frequency}:${u.unitScale}:${t}:${o}`,y=V.get(l);if(y){if(y.length>m)throw De(m);return V.delete(l),V.set(l,y),y}let I=Ue(f,n,r,t,o,i,m,u,p);for(;ye+I.length>$e&&V.size;){let[c,b]=V.entries().next().value;ye-=b.length,V.delete(c)}return I.length<=$e&&(V.set(l,I),ye+=I.length),I}let s=new Map;function a(p,d=\"ramp\"){if(!(p<t||p>=o)&&((d===\"set\"||!s.has(p))&&s.set(p,d),s.size>m))throw new Error(\"Instrument automation exceeds the event limit for one voice.\")}a(t,\"set\"),a(o-1);for(let p of f){let d=n[p];for(let l=Math.max(0,U(d,t)-1);l<d.length;l++){let y=d[l],I=d[l+1];if(y.frame>=o||(a(y.frame),!I))break;y.easing===\"step\"?(a(I.frame-1),a(I.frame,\"set\")):Ze(y,I,r.get(p),a)}}return[...s].sort(([p],[d])=>p-d).map(([p,d])=>({sample:p,kind:d,level:u.validate(i(p))}))}function Ue(e,n,r,t,o,i,m,u,f){let s=new Map;function a(b,h=\"ramp\"){(!s.has(b)||h===\"set\")&&s.set(b,h)}for(let b of e){let h=n[b],g=Math.max(0,U(h,t)-1);for(let w=g;w<h.length;w++){let k=h[w],P=h[w+1];if(a(k.frame,h[w-1]?.easing===\"step\"?\"set\":\"ramp\"),k.frame>=o||!P)break;k.easing===\"step\"?a(P.frame-1):k.easing===\"linear\"&&Ze(k,P,r.get(b),a)}}let p=[...s.keys()].sort((b,h)=>b-h),d=new Map,l=u.unitScale===void 0||e.length!==1?void 0:{track:n[e[0]],declaration:r.get(e[0]),scale:u.unitScale},y=Math.max(1,Math.min(1024,Math.round(u.sampleRate*512/48e3))),I=0;function c(b,h,g=\"ramp\"){if(b<t||b>=o)return;if((!d.get(b)||g===\"set\")&&d.set(b,{sample:b,level:u.validate(h),kind:b===t?\"set\":g}),d.size>m)throw De(m)}t<p[0]&&c(t,i(t)),o-1>p[p.length-1]&&c(o-1,i(o-1));for(let b=0;b<p.length;b++){let h=p[b],g=p[b+1];if(h>=o)break;if(c(h,i(h),s.get(h)),g===void 0||g<=t)continue;let w=Math.max(t,h),k=Math.min(o-1,g);if(s.get(g)===\"set\"){c(w,i(w));continue}if(!e.some(S=>{let v=n[S],R=U(v,h);return R>0&&R<v.length&&ge(v[R-1])})){c(w,i(w)),c(k,i(k));continue}let E=h+Math.floor((w-h)/y)*y,M=l?U(l.track,h):0;for(let S=E;S<g&&S<=k;S+=y){let v=Math.min(g,S+y);if((I+=v-S+1)>u.sampleRate*64)throw new Error(\"Instrument automation exceeds the per-voice sample planning budget.\");let R;if(l&&M>0&&M<l.track.length){let A=l.track[M-1],_=l.track[M],j=`unit:${W(l.track)}:${W(l.declaration)}:${u.sampleRate}:${u.max}:${u.frequency}:${S}:${v}`;R=Le(j,S,v,B=>K(l.declaration,re(l.track,B)),u,()=>Fe(A,_,S,v,l.declaration,u.max,u.frequency)),R.outside&&(R=void 0)}let{offsets:C,levels:T,outside:J}=R??Le(f===void 0?void 0:`${f}:${S}:${v}`,S,v,i,u),L=R?l.scale:1;if(J)for(let A=Math.max(t,S);A<=Math.min(o-1,v);A++)u.validate(J[A-S]);for(let A=1;A<C.length;A++){let _=C[A-1],j=C[A],B=Math.max(w-S,_),se=Math.min(k-S,j);B>se||(c(S+B,ie(T[A-1]*L,T[A]*L,B-_,j-_)),c(S+se,ie(T[A-1]*L,T[A]*L,se-_,j-_)))}}}return c(t,d.get(t)?.level??i(t),\"set\"),c(o-1,d.get(o-1)?.level??i(o-1)),[...d.values()].sort((b,h)=>b.sample-h.sample)}function Ke(e,n,r,t){return n?K(e,re(n,r)):t}var Ge=new WeakMap;function q(e){let n=Ge.get(e);if(n!==void 0)return n;let r=0;return e.kind===\"note\"?r=1:e.kind===\"vel\"?r=2:e.kind===\"midiToHz\"?r=q(e.input):e.kind===\"select\"?r=q(e.condition)|q(e.whenTrue)|q(e.whenFalse):\"left\"in e&&(r=q(e.left)|q(e.right)),Ge.set(e,r),r}function O(e,n,r,t){if(!Number.isFinite(e)||e<n||e>r)throw new Error(`Instrument ${t} must be between ${n} and ${r}.`);return e}function Xe(e){if(!Number.isSafeInteger(e)||e<=0||e>Number.MAX_SAFE_INTEGER/60)throw new Error(\"Invalid Instrument sample rate.\")}function nt(e,n){return Me(e),Xe(n),{attackSamples:Math.round(e.attack*n),decaySamples:Math.round(e.decay*n),sustain:e.sustain,releaseSamples:Math.round(e.release*n)}}function Je(e,n){if(e.oneShot!==void 0)return{releaseSamples:0,oneShotSamples:Math.max(1,Math.round(e.oneShot*n))};if(e.releaseFade!==void 0){let t=Math.max(1,Math.round(e.releaseFade*n));return{releaseSamples:t,releaseFadeSamples:t}}let r=0;for(let t of e.nodes){let o=t.kind===\"gain\"?t.level:t.kind===\"lp\"||t.kind===\"hp\"||t.kind===\"bp\"?t.cutoff:void 0;o?.kind===\"envelope\"&&(r=Math.max(r,o.adsr.release))}return{releaseSamples:Math.round(r*n)}}function Qe(e,n,r,t){if(t.oneShotSamples!==void 0){let m=e+Math.min(t.oneShotSamples,r-e);return{offSample:m,endSample:m,boundaryFade:!0}}let o=Math.min(r,n),i=o+Math.min(r-o,t.releaseSamples);return{offSample:o,endSample:i,boundaryFade:i===r}}function Ye(e,{note:n,velocity:r,sampleRate:t,parameterValues:o,automation:i}){if(!Number.isInteger(n)||!Number.isInteger(r))throw new Error(\"Instrument note and velocity must be MIDI integers.\");O(n,0,127,\"note\"),O(r,0,127,\"velocity\"),Xe(t);let m=t/2,u=r/127,f=new Map(e.params.map(c=>[c.name,K(c,o?.[c.name])])),s=new Map(i?e.params.map(c=>[c.name,c]):[]),a=i&&je(i.tracks,i.start,i.end),p=i?We(i.end-i.start,t,!!a):0,d=0;function l(c,b){let h;switch(c.kind){case\"number\":h=c.value;break;case\"note\":h=n;break;case\"vel\":h=u;break;case\"param\":{let g=f.get(c.name)??NaN;h=b===void 0||!i?g:Ke(s.get(c.name),i.tracks[c.name],b,g);break}case\"midiToHz\":h=440*2**((l(c.input,b)-69)/12);break;case\"compare\":h=Number(xe(c.operator,l(c.left,b),l(c.right,b)));break;case\"select\":h=l(l(c.condition,b)===0?c.whenFalse:c.whenTrue,b);break;case\"add\":h=l(c.left,b)+l(c.right,b);break;case\"sub\":h=l(c.left,b)-l(c.right,b);break;case\"mul\":h=l(c.left,b)*l(c.right,b);break;case\"div\":h=l(c.left,b)/l(c.right,b);break}if(!Number.isFinite(h))throw new Error(`Instrument ${c.kind} expression produced a non-finite value.`);return h}function y(c,b,h){let g=c.kind===\"value\"?c.value:c.scale,w=g.kind===\"param\"?1:h===\"gain\"&&g.kind===\"mul\"&&(g.left.kind===\"param\"&&g.right.kind===\"vel\"||g.right.kind===\"param\"&&g.left.kind===\"vel\")?u:void 0,k=a?q(g):0,P=a&&i?JSON.stringify([t,b,k&1?n:0,k&2?r:0,oe(g).filter(M=>!i.tracks[M]).map(M=>f.get(M))]):void 0,E=i&&He(g,i.tracks,s,i.start,i.end,M=>l(g,M),p-d,{sampleRate:t,max:b,cacheKey:P,unitScale:w,frequency:h===\"filter cutoff\",validate:M=>O(M,0,b,h)});return d+=E?.length??0,{value:E?.[0].level??O(l(g),0,b,h),...c.kind===\"envelope\"?{envelope:nt(c.adsr,t)}:{},...E?{automation:E}:{}}}let I=e.nodes.map(c=>{switch(c.kind){case\"osc\":{let{id:b,wave:h,frequency:g}=c;if(g.kind!==\"sweep\")return{id:b,kind:\"osc\",wave:h,frequency:O(l(g),0,m,\"oscillator frequency\")};let w=Math.min(m,Z.portableNyquist),k=O(l(g.from),0,w,\"pitch sweep frequency\"),P=O(l(g.to),0,w,\"pitch sweep frequency\");if(g.curve===\"exponential\"&&(k<ce||P<ce))throw new Error(\"Exponential pitch sweeps require positive frequencies at or above the smallest normal AudioParam value.\");return{id:b,kind:\"osc\",wave:h,frequency:k,sweep:{target:P,samples:Math.max(1,Math.round(g.seconds*t)),curve:g.curve}}}case\"lp\":case\"hp\":case\"bp\":return{...c,cutoff:y(c.cutoff,m,\"filter cutoff\"),q:O(l(c.q),0,Z.filterQ,\"filter Q\")};case\"gain\":return{...c,level:y(c.level,Z.gain,\"gain\")};case\"softClip\":return{...c,drive:O(l(c.drive),0,Z.softClipDrive,\"softClip drive\")};case\"mix\":case\"noise\":return c;case\"raw\":{if(c.oneShot===void 0)return c;let{id:b,kind:h,program:g}=c;return{id:b,kind:h,program:g,oneShotSamples:Math.max(1,Math.round(c.oneShot*t))}}}});return{sampleRate:t,nodes:I,output:e.output,connections:e.connections,...d?{automationEvents:d}:{},...a?{nonlinearAutomation:!0}:{}}}var tt=Object.freeze({eventsPerVisit:32,bytesPerVisit:4096,eventsPerSecond:240,pendingPerPlacement:8,pendingMilliseconds:150,liveVoices:8});var Bt=2**31-1;var Zt=1024*1024;var er=Object.freeze({active:32,retiring:8});var rr=Object.freeze({generation:0,anchor:null});function en(e,n){let{identity:r,startSample:t,offSample:o,hardEndSample:i,note:m,velocity:u}=n;if(![t,o,i].every(I=>Number.isSafeInteger(I)&&I>=0)||t>=o||o>i)throw new Error(\"Invalid Instrument note interval.\");let f=Je(e,n.sampleRate),s=Qe(t,o,i,f),a=Be(e,n.automationTracks,n.onUnsupportedAutomation),p=Ye(e,{...n,automation:a&&{tracks:a,start:t,end:s.endSample}}),d=e.nodes.some(me)?Se(e.nodes):void 0,l=H(e),y=l?d.work:null;return{identity:r,startSample:t,...s,rawWork:y,note:m,velocity:u,...f,plan:p,...d&&!l?{worklets:d}:{}}}var X=new Map,Ie=globalThis;Ie.onmessage=({data:{id:e,programId:n,program:r,input:t}})=>{r&&(X.size===32&&X.delete(X.keys().next().value),X.set(n,r));try{let f=function(a){let{automation:p,...d}=a;if(!p)return a;let l=Float64Array.from(p,c=>c.sample),y=Float64Array.from(p,c=>c.level),I=Uint8Array.from(p,c=>+(c.kind===\"ramp\"));return u.push(l.buffer,y.buffer,I.buffer),{...d,packedAutomation:{samples:l,levels:y,ramp:I}}};var o=f;let i=X.get(n);if(!i)throw new Error(\"Instrument curve program is unavailable.\");let m=en(i.ir,{...t,automationTracks:i.automationTracks}),u=[],s=m.plan.nodes.map(a=>a.kind===\"gain\"?{...a,level:f(a.level)}:a.kind===\"lp\"||a.kind===\"hp\"||a.kind===\"bp\"?{...a,cutoff:f(a.cutoff)}:a);Ie.postMessage({id:e,voice:{...m,plan:{...m.plan,nodes:s}}},u)}catch(i){Ie.postMessage({id:e,error:i instanceof Error?i.message:\"Invalid Instrument automation.\"})}};})();\n", za = "\"use strict\";(()=>{var h=Object.freeze({inputBytes:33554432,workingBytes:138412032,seconds:30,concurrentDecodes:2,minRate:8e3,maxRate:96e3});var se=new Set([\"prototype\",...Object.getOwnPropertyNames(Object.prototype)]);var T=[\"linear\",\"step\",\"quadIn\",\"quadOut\",\"quadInOut\",\"cubicIn\",\"cubicOut\",\"cubicInOut\",\"quartIn\",\"quartOut\",\"quartInOut\",\"quintIn\",\"quintOut\",\"quintInOut\",\"sineIn\",\"sineOut\",\"sineInOut\",\"expoIn\",\"expoOut\",\"expoInOut\",\"circIn\",\"circOut\",\"circInOut\",\"backIn\",\"backOut\",\"backInOut\",\"elasticIn\",\"elasticOut\",\"elasticInOut\",\"bounceIn\",\"bounceOut\",\"bounceInOut\",\"smoothStep\",\"smootherStep\"];var pe=2**31-1;var K=[...T,\"bezier\"],fe=new Set(K);var ge=2**31-1;var we=1024*1024;var U=1200;var j=\"bandlimited-v1\",p=32,f=p/2,S=1024,_=(S+1)*p,c=3.141592653589793,G=.6931471805599453,$=Object.freeze({retainedBytes:64*1024**2,entryBytes:24*1024**2,concurrentJobs:2,pitchCents:U});function Z(e){return Number.isInteger(e)&&e>=0&&e<=127}function V({rootNote:e,cents:n}){if(!Z(e)||!Number.isInteger(n)||Math.abs(n)>$.pitchCents)throw new RangeError(\"Invalid Sample tuning.\")}function X(e,n){if(V(e),!Z(n))return;let t=100*(n-e.rootNote)+e.cents;if(Math.abs(t)>$.pitchCents)return;let a=t/100/12,s=Math.floor(a),o=(a-s)*G,r=1,i=1;for(let u=1;u<=18;u++)i*=o/u,r+=i;return s===-1&&(r*=.5),s===1&&(r*=2),Math.fround(r)}function Y(e){let n=new DataView(new ArrayBuffer(4));return n.setFloat32(0,e),n.getUint32(0)}function J(e,n){if(typeof e.revision!=\"string\"||!e.revision||!Number.isSafeInteger(e.sampleRate)||e.sampleRate<h.minRate||e.sampleRate>h.maxRate||e.channels!==1&&e.channels!==2||!Number.isSafeInteger(e.frames)||e.frames<1||e.frames>h.seconds*e.sampleRate)throw new RangeError(\"Invalid decoded Sample shape.\");if(n.order!==\"forward-decoded\"||!Number.isSafeInteger(n.startFrame)||!Number.isSafeInteger(n.endFrame)||n.startFrame<0||n.endFrame<=n.startFrame||n.endFrame>e.frames)throw new RangeError(\"Invalid Sample trim on the decoded frame grid.\")}function v(e,n,t){return{startFrame:Math.floor(n*e)-f+1,endFrame:Math.floor((t-1)*e)+f+1}}function Q(e,n,t,a){let s=Math.max(0,n+e.startFrame),o=Math.min(t,n+e.endFrame);return a?{startFrame:t-o,endFrame:t-s}:{startFrame:s,endFrame:o}}function ee(e,n,t,a,s){if(J(e,n),t!==\"forward\"&&t!==\"reverse\")throw new RangeError(\"Invalid Sample direction.\");let o=X(a,s);if(o===void 0)return;let r=t===\"forward\"?{startInPlaybackOrder:n.startFrame,endInPlaybackOrder:n.endFrame}:{startInPlaybackOrder:e.frames-n.endFrame,endInPlaybackOrder:e.frames-n.startFrame},i=Math.ceil((n.endFrame-n.startFrame)/o),u=Float32Array.BYTES_PER_ELEMENT*e.channels*i,l=v(o,0,i),m=Q(l,r.startInPlaybackOrder,e.frames,t===\"reverse\"),k=Float32Array.BYTES_PER_ELEMENT*(m.endFrame-m.startFrame)*e.channels,b=Float32Array.BYTES_PER_ELEMENT*(l.endFrame-l.startFrame),g=Float64Array.BYTES_PER_ELEMENT*_;return{key:JSON.stringify([j,e.revision,e.sampleRate,e.channels,e.frames,r.startInPlaybackOrder,r.endInPlaybackOrder,t,Y(o)]),recipe:{source:{...e},forwardTrim:{...n},direction:t,tuning:{...a},note:s},playbackTrim:r,inputWindow:m,step:o,outputFrames:i,outputBytes:u,workingBytes:k+b+g+2*u}}function O(e){let n=e-Math.round(e/(2*c))*2*c;n>c/2&&(n=c-n),n<-c/2&&(n=-c-n);let t=n,a=n;for(let s=1;s<=12;s++)a*=-n*n/(2*s*(2*s+1)),t+=a;return t}var C,L;function ne(e){if(e<.5||e>2||Math.fround(e)!==e)throw new RangeError(\"Invalid bandlimited Sample step.\");let n=.92*Math.min(1,1/e),t=C??(C=new Float64Array(_));if(L===n)return t;for(let a=0;a<=S;a++){let s=a*p,o=0;for(let r=0;r<p;r++){let i=r-f+1-a/S,u=c*(n*i),l=.42+.5*O(c*(i/f)+c/2)+.08*O(2*c*(i/f)+c/2),m=n*(u===0?1:O(u)/u)*l;t[s+r]=m,o+=m}for(let r=0;r<p;r++)t[s+r]/=o}return L=n,t}function M(e,n){if(!e?.source||!e.forwardTrim||!e.tuning)throw new RangeError(\"Missing bandlimited Sample recipe.\");let{source:t,forwardTrim:a,direction:s,tuning:o,note:r}=e,i=ee(t,a,s,o,r);if(i===void 0||i.key!==n)throw new RangeError(\"Invalid bandlimited Sample plan key.\");return i}function z(e,n,t){return te(e,n,t,void 0,!0)}function te(e,n,t,a,s){let o=M(n?.recipe,t);if(n.key!==t)throw new RangeError(\"Invalid bandlimited Sample plan key.\");if(n.outputFrames!==o.outputFrames||n.outputBytes!==o.outputBytes||n.workingBytes!==o.workingBytes||n.step!==o.step||n.playbackTrim.startInPlaybackOrder!==o.playbackTrim.startInPlaybackOrder||n.playbackTrim.endInPlaybackOrder!==o.playbackTrim.endInPlaybackOrder||n.inputWindow.startFrame!==o.inputWindow.startFrame||n.inputWindow.endFrame!==o.inputWindow.endFrame)throw new RangeError(\"Inconsistent bandlimited Sample plan.\");let{startFrame:r,endFrame:i}=a??{startFrame:0,endFrame:o.outputFrames};if(!Number.isSafeInteger(r)||!Number.isSafeInteger(i)||r<0||i<r||i>n.outputFrames)throw new RangeError(\"Invalid bandlimited output frame range.\");let{source:u,direction:l}=o.recipe,m=s?o.inputWindow.startFrame:0,k=s?o.inputWindow.endFrame:u.frames;if(!Array.isArray(e)||e.length!==u.channels||e.some(I=>!(I instanceof Float32Array)||I.length!==k-m))throw new RangeError(\"Sample PCM does not match the planned decoded shape.\");if(r===i)return e.map(()=>new Float32Array(0));let{step:b,playbackTrim:g}=o,q=ne(b),y=v(b,r,i),x=new Float32Array(y.endFrame-y.startFrame),E=g.startInPlaybackOrder+y.startFrame,A=Math.max(0,E),F=Math.min(u.frames,g.startInPlaybackOrder+y.endFrame);return e.map(I=>{if(l===\"forward\")x.set(I.subarray(A-m,F-m),A-E);else for(let d=A;d<F;d++)x[d-E]=I[u.frames-1-d-m];let R=new Float32Array(i-r);for(let d=r;d<i;d++){let P=d*b,B=Math.floor(P),D=Math.round((P-B)*S)*p,H=B-f+1-y.startFrame,N=0;for(let w=0;w<p;w++)N+=x[H+w]*q[D+w];R[d-r]=N}return R})}self.onmessage=({data:e})=>{let n=e?.id,t=e?.key,a,s=[];try{if(e.kind!==\"derive\"||!Number.isSafeInteger(n)||n<1||typeof t!=\"string\")throw new Error(\"Invalid Sample Worker request.\");let o=M(e.recipe,t),r=z(e.pcm,o,t);for(let i of r)for(let u=0;u<i.length;u++)if(!Number.isFinite(i[u]))throw new Error(\"Invalid Sample Worker PCM.\");s=r.map(i=>i.buffer),a={kind:\"ready\",id:n,key:t,pcm:r}}catch{a={kind:\"failed\",id:n,key:t}}self.postMessage(a,{transfer:s})};})();\n", Ba = 3, Va = 3e3;
function Ha(e) {
	return e.aborted ? Promise.resolve(void 0) : new Promise((t) => {
		let n = (n) => {
			clearTimeout(i), e.removeEventListener("abort", r), t(n);
		}, r = () => n(), i = setTimeout(r, Va);
		e.addEventListener("abort", r, { once: !0 }), import("./playerMusicFallbackAssets-T_nmGPt_.js").then((e) => n(e.compilerHtml), r);
	});
}
function Ua(e) {
	return new URL(e, import.meta.url).href;
}
function Wa(e, t) {
	let n = Ua(t);
	return e && e !== n ? [e, n] : [n];
}
function Ga(e) {
	let t = new AbortController(), n = 0, r = 0, i, a, o;
	async function s(e) {
		if (t.signal.aborted) return;
		let o = i = Oa({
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
		for (let n of Wa(e, "music-compiler.html")) {
			let e = await s({ source: { url: n } });
			if (e || t.signal.aborted) return e;
		}
		let n = await Ha(t.signal);
		return n ? s({ source: { srcdoc: n } }) : void 0;
	}
	async function l() {
		return a || (!o && r < Ba && (r++, o = c().catch(() => void 0).finally(() => {
			o = void 0;
		})), o);
	}
	return {
		async compile(e) {
			if (t.signal.aborted || e.signal?.aborted || e.projectGeneration < n) return xi("cancelled", "Instrument compilation was cancelled.");
			let r = await l();
			return t.signal.aborted || e.signal?.aborted || e.projectGeneration < n ? xi("cancelled", "Instrument compilation was cancelled.") : r?.compile(e) ?? xi("worker-unavailable", "Player Instrument compiler is unavailable.");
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
function Ka() {
	let e = new URL(import.meta.url).origin;
	if (e !== "null" && e === location.origin) return Pt();
	let t = URL.createObjectURL(new Blob([za], { type: "text/javascript" }));
	try {
		return new Worker(t);
	} finally {
		URL.revokeObjectURL(t);
	}
}
function qa({ compilerUrl: e, clock: t = "follower", onClockMismatch: n = () => {}, interpolationIds: r }) {
	let i = 48e3, a = Ga(e), o = new AbortController(), s = r?.size ? Wt({ spawn: Ka }) : void 0, c = new URL(import.meta.url).origin === location.origin ? void 0 : Ra, l = Ea({
		compiler: a,
		preferredSampleRate: i,
		masterGain: !0,
		...s && r && {
			samplePreparationScope: s,
			editorSampleInterpolation: { enabledInstrumentIds: r }
		},
		loadWorklet: (e) => La(e, o.signal),
		...c && { createPlanningWorker() {
			let e = URL.createObjectURL(new Blob([c], { type: "text/javascript" }));
			try {
				return new Worker(e);
			} finally {
				URL.revokeObjectURL(e);
			}
		} },
		createContext() {
			try {
				return new AudioContext({ sampleRate: i });
			} catch (e) {
				if (!(e instanceof DOMException) || e.name !== "NotSupportedError") throw e;
				return new AudioContext();
			}
		}
	}), u = Na(l, t, n, s ? l : void 0), d = () => u.setVisible(document.visibilityState !== "hidden");
	return document.addEventListener("visibilitychange", d), d(), {
		...u,
		setRoot(e, t, n, r, i) {
			u.setRoot({
				...fn(e, t, n, r, null),
				sampleSources: s && i ? {
					...i,
					cacheScope: String(t)
				} : i
			});
		},
		activate: l.activateAudioFromGesture,
		setMasterGain: l.setMasterGain,
		getSnapshot: l.getSnapshot,
		subscribe: l.subscribe,
		isPreparingInterpolationStart: l.isPreparingInterpolationStart,
		dispose() {
			if (!o.signal.aborted) {
				o.abort(), document.removeEventListener("visibilitychange", d);
				try {
					u.dispose();
				} finally {
					try {
						l.dispose();
					} finally {
						s?.dispose();
					}
				}
			}
		}
	};
}
//#endregion
export { qa as createPlayerMusicEngine };
