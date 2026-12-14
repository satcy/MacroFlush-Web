"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/music/patchName.ts
  var reservedNames = /* @__PURE__ */ new Set(["prototype", ...Object.getOwnPropertyNames(Object.prototype)]);
  function isPatchName(value) {
    return typeof value === "string" && /^[A-Za-z_][A-Za-z_0-9]{0,63}$/.test(value) && !reservedNames.has(value);
  }

  // src/music/rawProgram.ts
  var RAW_VERSION = 1;
  var RAW_PROCESSOR_NAME = "macroflush-raw-v1";
  var RAW_LIMITS = Object.freeze({ state: 8, locals: 16, stack: 32, instructions: 256, work: 64, loopDepth: 2, loopProduct: 16 });
  var RAW_RENDER_LIMITS = Object.freeze({ voices: 24, workPerSample: 24 * RAW_LIMITS.work });
  var RAW_INPUTS = ["t", "note", "vel", "sampleRate"];
  var RAW_MATH = Object.freeze([
    { name: "sin", arity: 1, cost: 4, evaluate: Math.sin },
    { name: "cos", arity: 1, cost: 4, evaluate: Math.cos },
    { name: "abs", arity: 1, cost: 1, evaluate: Math.abs },
    { name: "min", arity: 2, cost: 1, evaluate: Math.min },
    { name: "max", arity: 2, cost: 1, evaluate: Math.max },
    { name: "floor", arity: 1, cost: 1, evaluate: Math.floor },
    { name: "ceil", arity: 1, cost: 1, evaluate: Math.ceil },
    { name: "sqrt", arity: 1, cost: 3, evaluate: Math.sqrt },
    { name: "midiToHz", arity: 1, cost: 5, evaluate: (note) => 440 * 2 ** ((note - 69) / 12) }
  ]);
  function invalid(reason) {
    throw new Error(`Invalid raw program. ${reason}`);
  }
  var integer = (value, min, max) => typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
  function unpack(input) {
    const program = input;
    if (!program || typeof program !== "object" || program.version !== RAW_VERSION || Object.keys(program).some((key) => !["version", "state", "locals", "instructions"].includes(key)) || !Array.isArray(program.state) || program.state.length > RAW_LIMITS.state || !integer(program.locals, 0, RAW_LIMITS.locals) || !Array.isArray(program.instructions) || !integer(program.instructions.length, 1, RAW_LIMITS.instructions)) invalid("Bad version or limits.");
    const names = /* @__PURE__ */ new Set();
    for (const slot of program.state) {
      if (!slot || typeof slot !== "object" || !isPatchName(slot.name) || names.has(slot.name) || !Number.isFinite(slot.initial) || Object.is(slot.initial, -0) || Object.keys(slot).some((key) => key !== "name" && key !== "initial")) invalid("Invalid state slot.");
      names.add(slot.name);
    }
    return program;
  }
  function inspectRawProgram(input) {
    const program = unpack(input);
    const { instructions } = program;
    const heights = [0];
    const work2 = [0];
    let stackSize = 0, maxWork = 0;
    for (const [pc, instruction] of instructions.entries()) {
      if (!Array.isArray(instruction) || !integer(instruction[0], 0 /* Constant */, 22 /* Return */)) invalid("Unknown opcode.");
      const [op, argument] = instruction;
      const target = pc + 1;
      let inputs = 0, outputs = 0, cost = 1;
      const hasOperand = op <= 5 /* StoreLocal */ || op === 19 /* Math */ || op === 20 /* Jump */ || op === 21 /* JumpIfFalse */;
      if (instruction.length !== (hasOperand ? 2 : 1) || hasOperand && typeof argument !== "number") invalid("Invalid instruction operand.");
      switch (op) {
        case 0 /* Constant */:
          if (!Number.isFinite(argument)) invalid("Non-finite literal.");
          if (Object.is(argument, -0)) invalid("Non-canonical literal.");
          outputs = 1;
          break;
        case 1 /* Input */:
          if (!integer(argument, 0, RAW_INPUTS.length - 1)) invalid("Invalid input slot.");
          outputs = 1;
          break;
        case 2 /* State */:
        case 4 /* StoreState */:
          if (!integer(argument, 0, program.state.length - 1)) invalid("Invalid state slot.");
          inputs = op === 4 /* StoreState */ ? 1 : 0;
          outputs = 1 - inputs;
          break;
        case 3 /* Local */:
        case 5 /* StoreLocal */:
          if (!integer(argument, 0, program.locals - 1)) invalid("Invalid local slot.");
          inputs = op === 5 /* StoreLocal */ ? 1 : 0;
          outputs = 1 - inputs;
          break;
        case 11 /* Negate */:
        case 12 /* Not */:
          inputs = outputs = 1;
          break;
        case 21 /* JumpIfFalse */:
        case 20 /* Jump */:
          if (!integer(argument, target, instructions.length - 1)) invalid("Jump must target a later instruction.");
          inputs = op === 21 /* JumpIfFalse */ ? 1 : 0;
          break;
        case 19 /* Math */:
          if (!integer(argument, 0, RAW_MATH.length - 1)) invalid("Unrecognized math operation.");
          inputs = RAW_MATH[argument].arity;
          cost = RAW_MATH[argument].cost;
          outputs = 1;
          break;
        case 22 /* Return */:
          inputs = 1;
          break;
        default:
          inputs = 2;
          outputs = 1;
      }
      const height = heights[pc], visitedWork = work2[pc];
      if (height === void 0 || visitedWork === void 0) invalid("Unreachable instruction.");
      if (height < inputs || op === 22 /* Return */ && height !== 1) invalid("Stack underflow or invalid return.");
      const nextHeight = height - inputs + outputs;
      const nextWork = visitedWork + cost;
      stackSize = Math.max(stackSize, nextHeight);
      maxWork = Math.max(maxWork, nextWork);
      if (stackSize > RAW_LIMITS.stack || maxWork > RAW_LIMITS.work) invalid("Execution budget exceeded.");
      if (op === 22 /* Return */) continue;
      const join = (next) => {
        if (next >= instructions.length) invalid("Missing return.");
        if (heights[next] !== void 0 && heights[next] !== nextHeight) invalid("Branches have different stack heights.");
        heights[next] = nextHeight;
        work2[next] = Math.max(work2[next] ?? 0, nextWork);
      };
      if (op !== 20 /* Jump */) join(target);
      if (op === 20 /* Jump */ || op === 21 /* JumpIfFalse */) join(argument);
    }
    return { program, maxWork, stackSize };
  }

  // src/music/rawVoice.ts
  function createRawVoice(program, { note, velocity, sampleRate: sampleRate2 }) {
    const { stackSize } = inspectRawProgram(program);
    if (!Number.isInteger(note) || note < 0 || note > 127 || !Number.isInteger(velocity) || velocity < 0 || velocity > 127 || !Number.isSafeInteger(sampleRate2) || sampleRate2 < 1) throw new Error("Invalid raw voice inputs.");
    const codes = Uint8Array.from(program.instructions, (instruction) => instruction[0]);
    const operands = Float64Array.from(program.instructions, (instruction) => instruction[1] ?? 0);
    const stack = new Float64Array(stackSize);
    const locals = new Float64Array(program.locals);
    const inputs = new Float64Array([0, note, velocity / 127, sampleRate2]);
    const state = Float64Array.from(program.state, (slot) => slot.initial);
    let age = 0, failed = false;
    function sample() {
      if (failed) return 0;
      inputs[0] = age++ / sampleRate2;
      let height = 0;
      for (let pc = 0; pc < codes.length; pc++) {
        const op = codes[pc], operand = operands[pc];
        switch (op) {
          case 0 /* Constant */:
            stack[height++] = operand;
            break;
          case 1 /* Input */:
            stack[height++] = inputs[operand];
            break;
          case 2 /* State */:
            stack[height++] = state[operand];
            break;
          case 3 /* Local */:
            stack[height++] = locals[operand];
            break;
          case 4 /* StoreState */:
          case 5 /* StoreLocal */: {
            const result = stack[--height];
            if (!Number.isFinite(result)) {
              failed = true;
              return 0;
            }
            if (op === 4 /* StoreState */) state[operand] = result;
            else locals[operand] = result;
            break;
          }
          case 6 /* Add */:
            stack[height - 2] += stack[--height];
            break;
          case 7 /* Subtract */:
            stack[height - 2] -= stack[--height];
            break;
          case 8 /* Multiply */:
            stack[height - 2] *= stack[--height];
            break;
          case 9 /* Divide */:
            stack[height - 2] /= stack[--height];
            break;
          case 10 /* Remainder */:
            stack[height - 2] %= stack[--height];
            break;
          case 11 /* Negate */:
            stack[height - 1] = -stack[height - 1];
            break;
          case 12 /* Not */:
            stack[height - 1] = +!stack[height - 1];
            break;
          case 13 /* Less */:
            stack[height - 2] = +(stack[height - 2] < stack[--height]);
            break;
          case 14 /* LessEqual */:
            stack[height - 2] = +(stack[height - 2] <= stack[--height]);
            break;
          case 15 /* Greater */:
            stack[height - 2] = +(stack[height - 2] > stack[--height]);
            break;
          case 16 /* GreaterEqual */:
            stack[height - 2] = +(stack[height - 2] >= stack[--height]);
            break;
          case 17 /* Equal */:
            stack[height - 2] = +(stack[height - 2] === stack[--height]);
            break;
          case 18 /* NotEqual */:
            stack[height - 2] = +(stack[height - 2] !== stack[--height]);
            break;
          case 19 /* Math */: {
            const math = RAW_MATH[operand];
            if (math.arity === 2) {
              const right = stack[--height];
              stack[height - 1] = math.evaluate(stack[height - 1], right);
            } else stack[height - 1] = math.evaluate(stack[height - 1]);
            break;
          }
          case 20 /* Jump */:
            pc = operand - 1;
            break;
          case 21 /* JumpIfFalse */:
            if (!stack[--height]) pc = operand - 1;
            break;
          case 22 /* Return */: {
            const result = stack[0];
            if (!Number.isFinite(result)) {
              failed = true;
              return 0;
            }
            return Math.min(1, Math.max(-1, result));
          }
        }
      }
      failed = true;
      return 0;
    }
    return { sample, get failed() {
      return failed;
    } };
  }

  // src/music/softClip.ts
  var SOFT_CLIP_PROCESSOR_NAME = "macroflush-softclip-v1";
  var MAX_SOFT_CLIP_DRIVE = 16;
  function softClipSample(sample, drive) {
    const shaped = Math.max(-1, Math.min(1, sample * drive));
    return shaped === 0 ? 0 : (3 * shaped - shaped * shaped * shaped) / 2;
  }

  // src/music/granularGeometry.ts
  var MAX_GRANULAR_GRAINS = 24;
  var GRANULAR_LOOK_SECONDS = 5e-3;
  var JITTER_SECONDS = 5e-4;
  var BASELINE_DELAY_SECONDS = 3e-3;
  var BASELINE_WINDOW_SECONDS = 0.012;
  function granularReadLagSeconds(size, pitchDistance) {
    return GRANULAR_LOOK_SECONDS + 2 * JITTER_SECONDS + size * pitchDistance;
  }
  function granularReservation(size, density, pitchDistance, minSampleRate) {
    const grains = Math.min(MAX_GRANULAR_GRAINS, Math.ceil((size + 0.5 / minSampleRate) * density));
    return { size, pitchDistance, grains };
  }
  function granularGeometry({ size, pitchDistance, grains }, rate) {
    const frames = Math.round(size * rate);
    const look = Math.round(GRANULAR_LOOK_SECONDS * rate), jitter = Math.round(JITTER_SECONDS * rate);
    const readAge = look + 2 * jitter + Math.ceil((frames - 1) * pitchDistance);
    const ring = 2 ** Math.ceil(Math.log2(readAge + 3));
    const baseline = Math.round(BASELINE_WINDOW_SECONDS * rate);
    const detector = Math.round(BASELINE_DELAY_SECONDS * rate) + baseline;
    const bytes = ring * 12 + detector * 4 + frames * 4 + grains * 36;
    return { frames, look, jitter, ring, baseline, detector, bytes };
  }

  // src/music/effectIr.ts
  var EFFECT_IR_VERSION = 3;
  var EFFECT_LIMITS = {
    nodes: 32,
    connections: 64,
    params: 16,
    stateful: 4,
    depth: 32,
    expressions: 256,
    minSampleRate: 8e3,
    maxSampleRate: 192e3,
    bytes: 64 * 1024
  };
  var control = (min, max, fallback, integer2 = false) => ({ min, max, fallback, integer: integer2 });
  var frequency = control(10, 24e3, 1e3);
  var q = control(0.1, 18, Math.SQRT1_2);
  var db = control(-24, 24, 0);
  var effectNodeControls = {
    input: [],
    mix: [],
    gain: [control(0, 16, 1)],
    softClip: [control(0, MAX_SOFT_CLIP_DRIVE, 1)],
    lp: [frequency, q],
    hp: [frequency, q],
    bp: [frequency, q],
    peaking: [frequency, q, db],
    lowShelf: [frequency, db],
    highShelf: [frequency, db],
    delay: [control(1e-3, 1.5, 0.18), control(0, 0.9, 0.35)],
    modDelay: [control(1e-3, 0.05, 0.012), control(0, 0.05, 4e-3), control(0.05, 10, 0.6), control(-0.9, 0.9, 0), control(0, 1, 0.25)],
    tremolo: [control(0, 30, 4), control(0, 1, 0.5)],
    bitcrush: [control(2, 24, 8, true), control(1, 4096, 1, true)],
    granular: [
      control(0.02, 0.2, 0.064),
      control(5, 120, 62.5),
      control(0.5, 2, 1),
      control(0, 1, 0),
      control(0, 1, 1, true),
      control(0, 4294967295, 305419896, true),
      control(0, 1, 1)
    ]
  };
  function invalid2(message) {
    throw new Error(message);
  }
  var record = (value) => !!value && typeof value === "object" && !Array.isArray(value);
  var own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  function fields(value, keys, required = keys) {
    if (!record(value) || Object.keys(value).some((key) => !keys.includes(key)) || required.some((key) => !own(value, key))) {
      invalid2("Unexpected or missing Effect fields.");
    }
  }
  var finite = (value) => typeof value === "number" && Number.isFinite(value);
  var index = (value, end) => finite(value) && Number.isSafeInteger(value) && value >= 0 && value < end;
  function isEffectNodeKind(value) {
    return typeof value === "string" && own(effectNodeControls, value);
  }
  function isEffectMath(value) {
    return value === "add" || value === "sub" || value === "mul" || value === "div";
  }
  function applyEffectMath(op, a, b) {
    switch (op) {
      case "add":
        return a + b;
      case "sub":
        return a - b;
      case "mul":
        return a * b;
      case "div":
        return a / b;
    }
  }
  function validateEffectParam(param) {
    fields(param, ["name", "default", "min", "max", "step"], ["name", "default"]);
    if (!isPatchName(param.name) || !finite(param.default) || own(param, "min") && (!finite(param.min) || param.min > param.default) || own(param, "max") && (!finite(param.max) || param.max < param.default) || own(param, "step") && (!finite(param.step) || param.step <= 0)) invalid2("Invalid Effect parameter declaration.");
  }
  function paramBounds(param) {
    const min = param.min ?? param.default, max = param.max ?? param.default;
    const integer2 = Number.isInteger(min) && Number.isInteger(max) && Number.isInteger(param.default) && (min === max || param.step !== void 0 && Number.isInteger(param.step));
    return { min, max, integer: integer2 };
  }
  var EffectExpressionLimitError = class extends Error {
    constructor(limit2) {
      super(limit2 === "depth" ? "Effect expression depth limit reached." : "Effect expression limit reached.");
      __publicField(this, "limit", limit2);
    }
  };
  var UnreachableEffectNodeError = class extends Error {
    constructor(nodeId) {
      super("Effect graph contains a node outside its output chain.");
      __publicField(this, "nodeId", nodeId);
    }
  };
  function analyzeEffectControl(value, limit2, params, count = { expressions: 0 }) {
    const bounds = inspect(value, 0);
    if (bounds.min < limit2.min || bounds.max > limit2.max || limit2.integer && !bounds.integer) {
      invalid2(`Effect control must stay within ${limit2.min}\u2013${limit2.max}${limit2.integer ? " (integers)" : ""}.`);
    }
    return bounds;
    function inspect(expr, depth) {
      if (depth > EFFECT_LIMITS.depth) throw new EffectExpressionLimitError("depth");
      if (++count.expressions > EFFECT_LIMITS.expressions) throw new EffectExpressionLimitError("count");
      if (finite(expr)) return { min: expr, max: expr, integer: Number.isInteger(expr) };
      if (record(expr) && own(expr, "param")) {
        fields(expr, ["param"]);
        const param = typeof expr.param === "string" ? params.get(expr.param) : void 0;
        if (!param) invalid2("Unknown Effect parameter.");
        return paramBounds(param);
      }
      fields(expr, ["operator", "left", "right"]);
      if (!isEffectMath(expr.operator)) invalid2("Unknown Effect arithmetic operator.");
      const a = inspect(expr.left, depth + 1), b = inspect(expr.right, depth + 1), op = expr.operator;
      if (op === "div" && b.min <= 0 && b.max >= 0) invalid2("Effect division can reach zero.");
      const edges = [
        applyEffectMath(op, a.min, b.min),
        applyEffectMath(op, a.min, b.max),
        applyEffectMath(op, a.max, b.min),
        applyEffectMath(op, a.max, b.max)
      ];
      if (!edges.every(finite)) invalid2("Effect arithmetic must stay finite.");
      const min = Math.min(...edges), max = Math.max(...edges);
      const integer2 = min === max ? Number.isInteger(min) : a.integer && b.integer && (op !== "div" || b.min === b.max && Math.abs(b.min) === 1);
      return { min, max, integer: integer2 };
    }
  }
  function effectDelayTail(time, feedback) {
    const repeats = feedback === 0 ? 0 : Math.ceil(Math.log(1e-3) / Math.log(feedback));
    return { tailSeconds: time * (1 + repeats), delayDecaySeconds: time * repeats };
  }
  function validateModDelayDepth(minTime, maxDepth) {
    if (maxDepth >= minTime) invalid2("modDelay depth must be less than time for the entire declared range.");
  }
  function modDelayBufferFrames(maxDelaySeconds, sampleRate2) {
    return Math.ceil(maxDelaySeconds * sampleRate2) + 1;
  }
  var stateful = (kind) => kind === "delay" || kind === "modDelay" || kind === "tremolo" || kind === "bitcrush" || kind === "granular";
  var work = {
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
  function inspectEffectGraph(graph) {
    fields(
      graph,
      ["version", "params", "nodes", "output", "tailSeconds", "delayDecaySeconds", "budget"],
      ["version", "params", "nodes", "output"]
    );
    if (graph.version !== EFFECT_IR_VERSION || !Array.isArray(graph.params) || graph.params.length > EFFECT_LIMITS.params || !Array.isArray(graph.nodes) || !graph.nodes.length || graph.nodes.length > EFFECT_LIMITS.nodes || !index(graph.output, graph.nodes.length)) {
      invalid2("Invalid Effect IR version, graph bounds or output.");
    }
    const params = /* @__PURE__ */ new Map();
    for (const param of graph.params) {
      validateEffectParam(param);
      if (params.has(param.name)) invalid2("Duplicate Effect parameter.");
      params.set(param.name, param);
    }
    const count = { expressions: 0 };
    let connections = 0, statefulParts = 0, delaySeconds = 0, workPerSample = 0;
    const tails = [], decays = [];
    const granularStages = [];
    const granular = [];
    const modDelaySeconds = [];
    const ancestors = [];
    const stateIds = [];
    for (const [id, node] of graph.nodes.entries()) {
      fields(node, ["kind", "inputs", "controls"]);
      if (!isEffectNodeKind(node.kind) || !Array.isArray(node.inputs) || !Array.isArray(node.controls)) invalid2("Invalid Effect node.");
      const { kind, inputs, controls } = node;
      const minimum = kind === "input" ? 0 : kind === "mix" ? 2 : 1;
      const maximum = kind === "mix" ? EFFECT_LIMITS.nodes : minimum;
      if (id === 0 !== (kind === "input") || inputs.length < minimum || inputs.length > maximum || !Array.from(inputs).every((input) => index(input, id))) invalid2("Invalid Effect connections or cyclic graph.");
      connections += inputs.length;
      if (connections > EFFECT_LIMITS.connections) invalid2("Effect connection limit reached.");
      const limits = effectNodeControls[kind];
      if (controls.length !== limits.length) invalid2("Incorrect Effect control count.");
      const ranges = limits.map((limit2, i) => analyzeEffectControl(controls[i], limit2, params, count));
      const prior = new Set(inputs);
      for (const input of inputs) for (const parent of ancestors[input]) prior.add(parent);
      const upstreamStages = inputs.length ? granularStages[inputs[0]] : 0;
      if (kind === "mix" && inputs.some((input) => granularStages[input] !== upstreamStages)) {
        invalid2("Effect mix() inputs have different Granular latency. Use the granular mix option or arrange the parts in series.");
      }
      granularStages.push(upstreamStages + Number(kind === "granular"));
      if (stateful(kind)) {
        if (++statefulParts > EFFECT_LIMITS.stateful) invalid2("Effect stateful part limit reached.");
        const parallel = stateIds.find((previous) => !prior.has(previous));
        if (parallel !== void 0) {
          const granularHelp = granularStages[id] > 0 || granularStages[parallel] > 0 ? " Use the granular mix option to blend with its aligned dry input." : "";
          invalid2("Effect stateful parts must be in series." + granularHelp);
        }
        stateIds.push(id);
      }
      let delay;
      if (kind === "delay") {
        delaySeconds += ranges[0].max;
        delay = effectDelayTail(ranges[0].max, ranges[1].max);
      }
      if (kind === "modDelay") {
        const [time, depth, , feedback] = ranges;
        validateModDelayDepth(time.min, depth.max);
        const maxDelay = time.max + depth.max;
        modDelaySeconds.push(maxDelay);
        delay = effectDelayTail(maxDelay, Math.max(Math.abs(feedback.min), Math.abs(feedback.max)));
      }
      let granularTail = 0;
      if (kind === "granular") {
        if (controls[4] !== 0 && controls[4] !== 1) invalid2("Granular protect must be a literal boolean.");
        const [size, density, pitch] = ranges;
        const pitchDistance = Math.max(1 - pitch.min, pitch.max - 1);
        const reservation = granularReservation(size.max, density.max, pitchDistance, EFFECT_LIMITS.minSampleRate);
        granular.push(reservation);
        granularTail = size.max + granularReadLagSeconds(size.max, pitchDistance) + 0.032;
        workPerSample += reservation.grains * 16;
      }
      const hold = kind === "bitcrush" ? (ranges[1].max - 1) / EFFECT_LIMITS.minSampleRate : 0;
      tails.push((delay?.tailSeconds ?? hold + granularTail) + Math.max(0, ...inputs.map((input) => tails[input])));
      decays.push((delay?.delayDecaySeconds ?? 0) + Math.max(0, ...inputs.map((input) => decays[input])));
      workPerSample += work[kind] + (kind === "mix" ? 2 * inputs.length : 0);
      ancestors.push(prior);
    }
    for (let id = 0; id < graph.nodes.length; id++) {
      if (id !== graph.output && !ancestors[graph.output].has(id)) throw new UnreachableEffectNodeError(id);
    }
    return {
      tailSeconds: tails[graph.output],
      delayDecaySeconds: decays[graph.output],
      budget: {
        statefulParts,
        delaySeconds,
        workPerSample,
        ...granular.length && { granular },
        ...modDelaySeconds.length && { modDelaySeconds }
      }
    };
  }
  function validateEffectIr(value) {
    fields(value, ["version", "params", "nodes", "output", "tailSeconds", "delayDecaySeconds", "budget"]);
    const analysis = inspectEffectGraph(value);
    const budgetFields = ["statefulParts", "delaySeconds", "workPerSample"];
    fields(value.budget, [...budgetFields, "granular", "modDelaySeconds"], budgetFields);
    if (value.tailSeconds !== analysis.tailSeconds || value.delayDecaySeconds !== analysis.delayDecaySeconds || value.budget.statefulParts !== analysis.budget.statefulParts || value.budget.delaySeconds !== analysis.budget.delaySeconds || value.budget.workPerSample !== analysis.budget.workPerSample) invalid2("Effect IR budgets do not match the graph.");
    const expectedModDelay = analysis.budget.modDelaySeconds;
    if (expectedModDelay || own(value.budget, "modDelaySeconds")) {
      const actual2 = value.budget.modDelaySeconds;
      if (!expectedModDelay || !Array.isArray(actual2) || actual2.length !== expectedModDelay.length || Array.from(actual2).some((seconds, index2) => seconds !== expectedModDelay[index2])) {
        invalid2("modDelay reservation does not match the graph.");
      }
    }
    const expected = analysis.budget.granular;
    if (!expected && !own(value.budget, "granular")) return;
    const actual = value.budget.granular;
    if (!expected || !Array.isArray(actual) || actual.length !== expected.length) invalid2("Invalid granular reservation.");
    for (const [index2, item] of actual.entries()) {
      fields(item, ["size", "pitchDistance", "grains"]);
      const reservation = expected[index2];
      if (item.size !== reservation.size || item.pitchDistance !== reservation.pitchDistance || item.grains !== reservation.grains) {
        invalid2("Granular reservation does not match the graph.");
      }
    }
  }
  function resolveEffectParameters(params, overrides = {}, fallback = false) {
    const values = record(overrides) ? overrides : {};
    if (!fallback && (!record(overrides) || Object.keys(values).some((key) => !params.some((param) => param.name === key)))) {
      invalid2("Unknown Effect parameter override.");
    }
    const resolved = /* @__PURE__ */ new Map();
    for (const param of params) {
      const { min, max, integer: integer2 } = paramBounds(param);
      const value = own(values, param.name) ? values[param.name] : param.default;
      if (!finite(value) || value < min || value > max || integer2 && !Number.isInteger(value)) {
        if (!fallback) invalid2(`Effect parameter "${param.name}" is outside its declared range.`);
        resolved.set(param.name, param.default);
      } else resolved.set(param.name, value);
    }
    return resolved;
  }
  function evaluateEffectControl(expr, params) {
    return typeof expr === "number" ? expr : "param" in expr ? params.get(expr.param) : applyEffectMath(expr.operator, evaluateEffectControl(expr.left, params), evaluateEffectControl(expr.right, params));
  }

  // src/music/effectAutomation.ts
  function cursor({ samples, values, step }, ramp) {
    const incoming = new Float64Array(samples.length);
    incoming[0] = values[0];
    function level(i, at) {
      const elapsed = at - samples[i];
      const target = step[i] || i + 1 === samples.length ? values[i] : values[i] + (values[i + 1] - values[i]) * (elapsed / (samples[i + 1] - samples[i]));
      return i && step[i - 1] && elapsed < ramp ? incoming[i] + (target - incoming[i]) * (elapsed / ramp) : target;
    }
    for (let i = 1; i < samples.length; i++) incoming[i] = level(i - 1, samples[i]);
    let index2 = -1;
    return {
      value: values[0],
      reset() {
        index2 = -1;
      },
      advance(at) {
        if (index2 < 0 || at < samples[index2]) {
          let lo = 0, hi = samples.length;
          while (lo + 1 < hi) {
            const mid = lo + hi >>> 1;
            if (samples[mid] <= at) lo = mid;
            else hi = mid;
          }
          index2 = lo;
        }
        while (index2 + 1 < samples.length && samples[index2 + 1] <= at) index2++;
        this.value = at < samples[0] ? values[0] : level(index2, at);
      }
    };
  }
  function createEffectAutomation(ir, plan, sampleRate2, ramp, base, previous) {
    if (plan.sampleRate !== sampleRate2 || !Array.isArray(plan.tracks) || plan.tracks.length > 16) throw new Error("Invalid Effect automation plan.");
    const tracks = /* @__PURE__ */ new Map();
    let total = 0;
    for (const track of plan.tracks) {
      const { name, samples, values, step } = track;
      const param = ir.params.find((p) => p.name === name);
      if (!param || tracks.has(name) || !(samples instanceof Float64Array) || !(values instanceof Float64Array) || !(step instanceof Uint8Array) || !samples.length || samples.length > 4096 || (total += samples.length) > 8192 || samples.length !== values.length || samples.length !== step.length) throw new Error("Invalid Effect track.");
      const { min, max, integer: integer2 } = paramBounds(param);
      for (let i = 0; i < samples.length; i++) {
        if (!Number.isSafeInteger(samples[i]) || samples[i] < 0 || i && samples[i] <= samples[i - 1] || step[i] > 1 || !Number.isFinite(values[i]) || values[i] < min || values[i] > max || integer2 && !Number.isInteger(values[i])) throw new Error("Invalid Effect key for " + name);
      }
      tracks.set(name, cursor(track, ramp));
    }
    const all = [...tracks.values()];
    const used = /* @__PURE__ */ new Set();
    const manual = /* @__PURE__ */ new Map();
    const controls = ir.nodes.map((node) => node.controls.map((expr, slot) => {
      let dynamic = false;
      function bind(e) {
        if (typeof e === "number") return () => e;
        if ("param" in e) {
          const track = tracks.get(e.param);
          if (track) {
            if (!(node.kind === "gain" || node.kind === "softClip" || node.kind === "tremolo" && slot === 1)) {
              throw new Error(e.param + " cannot be automated because it controls " + node.kind + "[" + slot + "].");
            }
            used.add(e.param);
            dynamic = true;
            return () => track.value;
          }
          const value = base.get(e.param);
          const state = manual.get(e.param) ?? previous?.get(e.param) ?? { value, target: value, delta: 0, remaining: 0 };
          manual.set(e.param, state);
          return () => state.value;
        }
        const a = bind(e.left), b = bind(e.right);
        return () => applyEffectMath(e.operator, a(), b());
      }
      const read = bind(expr);
      return dynamic ? read : void 0;
    }));
    if (used.size !== tracks.size) throw new Error("Unused Effect automation parameter.");
    const siblings = [...manual.values()];
    return {
      controls,
      manual,
      set(values) {
        for (const [name, state] of manual) {
          const target = values.get(name);
          if (target === state.target) continue;
          state.target = target;
          state.delta = (target - state.value) / ramp;
          state.remaining = ramp;
        }
      },
      reset() {
        for (const track of all) track.reset();
        for (const state of siblings) {
          state.value = state.target;
          state.remaining = 0;
        }
      },
      advance(at) {
        for (let i = 0; i < all.length; i++) all[i].advance(at);
        for (let i = 0; i < siblings.length; i++) {
          const state = siblings[i];
          if (state.remaining) state.value = --state.remaining ? state.value + state.delta : state.target;
        }
      }
    };
  }

  // src/music/granularDsp.ts
  var TAU = 2 * Math.PI;
  var PAN_SALT = 2654435769;
  var limit = (value, min, max) => Math.min(max, Math.max(min, value));
  function mixWord(word) {
    word = Math.imul(word ^ word >>> 16, 2146121005);
    word = Math.imul(word ^ word >>> 15, 2221713035);
    return (word ^ word >>> 16) >>> 0;
  }
  function hashUnit(sample, seed) {
    return mixWord(mixWord(sample >>> 0) + Math.imul(seed, PAN_SALT) >>> 0) / 4294967296;
  }
  function createGranularDsp(rate, reservation, initialSize, rampFrames) {
    const { frames, look, jitter, ring, baseline, detector, bytes } = granularGeometry(reservation, rate);
    const mask = ring - 1, capacity = reservation.grains;
    const rawL = new Float32Array(ring), rawR = new Float32Array(ring), keep = new Float32Array(ring);
    const differences = new Uint32Array(detector);
    const window = new Float32Array(frames);
    const starts = new Float64Array(capacity), reads = new Float64Array(capacity), pitches = new Float64Array(capacity);
    const sizes = new Uint32Array(capacity);
    const grainGainL = new Float32Array(capacity), grainGainR = new Float32Array(capacity);
    const fade = Math.round(275e-5 * rate), hold = Math.round(0.01 * rate);
    const levelMemory = Math.exp(-1 / (0.08 * rate)), levelUpdate = 1 - levelMemory;
    let priorL = 0, priorR = 0, energy = 0, diffIndex = 0, lastOnset = -Infinity;
    let count = 0, oldest = 0, next, first;
    let windowed = 0, targetWindowed = 0;
    const windowRampStep = 1 / rampFrames;
    let left = 0, right = 0, windowSize = 0;
    let centeredPower = 0, spreadPower = 0;
    const hann = (age, size) => Math.fround(0.5 - 0.5 * Math.cos(TAU * (age + 0.5) / size));
    function prepareSize(seconds) {
      const size = limit(Math.round(seconds * rate), 1, frames);
      if (windowSize === size) return;
      windowSize = size;
      for (let age = 0; age < size; age++) window[age] = hann(age, size);
    }
    prepareSize(initialSize);
    function step(inputL, inputR, sample, position, controls, startupFrames) {
      if (first === void 0) {
        first = sample;
        windowed = targetWindowed = Number(controls[0] * controls[1] < 1);
      }
      const slot = sample & mask, protection = controls[4] === 1;
      const l = limit(inputL, -8, 8), r = limit(inputR, -8, 8);
      const opening = startupFrames ? Math.min(1, (sample - first) / startupFrames) : 1;
      rawL[slot] = l * opening;
      rawR[slot] = r * opening;
      if (protection) {
        const delta = Math.max(Math.abs(l - priorL), Math.abs(r - priorR));
        priorL = l;
        priorR = r;
        const recent = diffIndex + baseline;
        energy += differences[recent >= detector ? recent - detector : recent] - differences[diffIndex];
        const quantized = Math.round(Math.min(delta, 1) * 32768);
        differences[diffIndex] = quantized * quantized;
        if (++diffIndex === detector) diffIndex = 0;
        if (delta >= 0.08 && delta * delta * baseline * 32768 ** 2 >= 12.96 * energy && sample - lastOnset > 4) {
          lastOnset = sample;
          for (let i = 1; i <= Math.min(fade, sample - first); i++) {
            const past = sample - i & mask;
            keep[past] = Math.min(keep[past], i / fade);
          }
        }
      }
      keep[slot] = 1 - limit((hold + fade - (sample - lastOnset)) / fade, 0, 1);
      while (count && sample - starts[oldest] >= sizes[oldest]) {
        if (++oldest === capacity) oldest = 0;
        count--;
      }
      if (next === void 0) {
        const hop = Math.ceil(rate / controls[1]);
        next = sample + (hop - sample % hop) % hop;
      }
      if (sample === next) {
        next = sample + Math.ceil(rate / controls[1]);
        targetWindowed = Number(controls[0] * controls[1] < 1);
        if (count < capacity) {
          const slot2 = oldest + count++;
          const grain = slot2 >= capacity ? slot2 - capacity : slot2;
          const size = limit(Math.round(controls[0] * rate), 1, frames);
          const pitch = controls[2], seed = Math.round(controls[5]) >>> 0;
          const lag = look + jitter + Math.ceil((size - 1) * Math.max(0, pitch - 1));
          starts[grain] = sample;
          reads[grain] = sample - lag + Math.round((hashUnit(position, seed) * 2 - 1) * jitter);
          pitches[grain] = pitch;
          sizes[grain] = size;
          const pan = Math.fround((hashUnit(position, seed ^ PAN_SALT) * 2 - 1) * controls[3]);
          grainGainL[grain] = Math.sqrt(1 - pan);
          grainGainR[grain] = Math.sqrt(1 + pan);
        }
      }
      let wetL = 0, wetR = 0, centerL = 0, centerR = 0, weight = 0, panned = false;
      for (let i = 0, grain = oldest; i < count; i++, grain = grain + 1 === capacity ? 0 : grain + 1) {
        const age = sample - starts[grain], size = sizes[grain];
        if (age >= size) continue;
        const phase = reads[grain] + age * pitches[grain];
        const index2 = Math.floor(phase), fraction = phase - index2;
        const a = index2 & mask, b = index2 + 1 & mask;
        const ka = index2 >= first ? keep[a] : 0, kb = index2 + 1 >= first && index2 < sample ? keep[b] : 0;
        const w = size === windowSize ? window[age] : hann(age, size);
        const gainL = grainGainL[grain], gainR = grainGainR[grain];
        const grainL = (rawL[a] * ka * (1 - fraction) + rawL[b] * kb * fraction) * w;
        const grainR = (rawR[a] * ka * (1 - fraction) + rawR[b] * kb * fraction) * w;
        wetL += grainL * gainL;
        wetR += grainR * gainR;
        centerL += grainL;
        centerR += grainR;
        panned || (panned = gainL !== 1 || gainR !== 1);
        weight += w;
      }
      const dryFrame = sample - look, dry = dryFrame & mask;
      const dryAvailable = dryFrame >= first;
      const protect = dryAvailable ? 1 - keep[dry] : 0;
      if (windowed !== targetWindowed) windowed += limit(targetWindowed - windowed, -windowRampStep, windowRampStep);
      const divisor = windowed === 1 ? Math.max(1, weight) : weight;
      let wet = divisor > 0 ? (1 - protect) / divisor : 0;
      if (windowed > 0 && windowed < 1) wet += ((1 - protect) / Math.max(1, weight) - wet) * windowed;
      const update = levelUpdate * wet * wet;
      centeredPower = centeredPower * levelMemory + update * (centerL * centerL + centerR * centerR);
      spreadPower = spreadPower * levelMemory + update * (wetL * wetL + wetR * wetR);
      if (panned) wet *= limit(Math.sqrt((centeredPower + 1e-20) / (spreadPower + 1e-20)), 0.5, 2);
      left = limit(wet * wetL + protect * rawL[dry], -8, 8);
      right = limit(wet * wetR + protect * rawR[dry], -8, 8);
      const blend = controls[6];
      if (blend !== 1) {
        const dryWeight = dryAvailable ? 1 - blend : 0;
        left = left * blend + rawL[dry] * dryWeight;
        right = right * blend + rawR[dry] * dryWeight;
      }
    }
    return {
      bytes,
      step,
      prepareSize,
      get left() {
        return left;
      },
      get right() {
        return right;
      },
      reset() {
        count = oldest = priorL = priorR = energy = diffIndex = 0;
        lastOnset = -Infinity;
        next = first = void 0;
        centeredPower = spreadPower = 0;
        differences.fill(0);
      }
    };
  }

  // src/music/effectDsp.ts
  var TAU2 = 2 * Math.PI;
  var FLOAT32_MAX = 34028234663852886e22;
  var EFFECT_QUANTUM_FRAMES = 128;
  var safeSample = (value) => Number.isFinite(value) && Math.abs(value) <= FLOAT32_MAX;
  var EFFECT_CONTROL_RAMP_SECONDS = 0.012;
  var EFFECT_APPLY_SECONDS = 0.03;
  function createLfo(sampleRate2) {
    let oldFrequency, previousFrame = 0, phase = 0, changing = false;
    return {
      step(frame, frequency2) {
        const cyclesPerSample = frequency2 / sampleRate2;
        changing || (changing = oldFrequency !== void 0 && frequency2 !== oldFrequency);
        phase = changing ? (phase + (frame - previousFrame) * cyclesPerSample) % 1 : frame * cyclesPerSample % 1;
        oldFrequency = frequency2;
        previousFrame = frame;
        return phase;
      },
      reset() {
        oldFrequency = void 0;
        changing = false;
      }
    };
  }
  function biquad(kind, controls, sampleRate2) {
    const [frequency2, second, third] = controls;
    const angle = TAU2 * Math.min(frequency2, 0.49 * sampleRate2) / sampleRate2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const alpha = s / (2 * second);
    switch (kind) {
      case "lp":
        return [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + alpha, -2 * c, 1 - alpha];
      case "hp":
        return [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + alpha, -2 * c, 1 - alpha];
      case "bp":
        return [alpha, 0, -alpha, 1 + alpha, -2 * c, 1 - alpha];
      case "peaking": {
        const a = 10 ** (third / 40);
        return [1 + alpha * a, -2 * c, 1 - alpha * a, 1 + alpha / a, -2 * c, 1 - alpha / a];
      }
      case "lowShelf":
      case "highShelf": {
        const a = 10 ** (second / 40);
        const ap = a + 1, am = a - 1, beta = Math.sqrt(2 * a) * s;
        return kind === "lowShelf" ? [
          a * (ap - am * c + beta),
          2 * a * (am - ap * c),
          a * (ap - am * c - beta),
          ap + am * c + beta,
          -2 * (am + ap * c),
          ap + am * c - beta
        ] : [
          a * (ap + am * c + beta),
          -2 * a * (am + ap * c),
          a * (ap + am * c - beta),
          ap - am * c + beta,
          2 * (am - ap * c),
          ap - am * c - beta
        ];
      }
    }
  }
  function createEffectDsp(options) {
    const { ir, sampleRate: sampleRate2 } = options;
    let sample = options.startSample;
    validateEffectIr(ir);
    if (!Number.isSafeInteger(sampleRate2) || sampleRate2 < EFFECT_LIMITS.minSampleRate || sampleRate2 > EFFECT_LIMITS.maxSampleRate || !Number.isSafeInteger(sample) || sample < 0) throw new Error("Invalid Effect sample rate or starting sample.");
    if (options.compositionStep !== void 0 && (!Number.isFinite(options.compositionStep) || options.compositionStep <= 0)) {
      throw new Error("Invalid Effect composition clock rate.");
    }
    const params = resolveEffectParameters(ir.params, options.values, options.fallback);
    const schema = new Map(ir.params.map((param) => [param.name, param]));
    const rampFrames = Math.max(1, Math.round(sampleRate2 * EFFECT_CONTROL_RAMP_SECONDS));
    const tapFadeFrames = Math.max(1, Math.round(sampleRate2 * EFFECT_APPLY_SECONDS));
    const left = new Float64Array(ir.nodes.length), right = new Float64Array(ir.nodes.length);
    let failed = false, delayBytes = 0, granularBytes = 0, granularIndex = 0, modDelayIndex = 0, outLeft = 0, outRight = 0;
    let positionOrigin = sample, fadeDelayIn = options.fadeDelayIn === true;
    const granular = ir.budget.granular;
    const modDelay = ir.budget.modDelaySeconds;
    const resets = [];
    const updates = [];
    let offset = options.automationOffset ?? 0;
    if (!Number.isSafeInteger(offset) || offset < 0) throw new Error("Invalid Effect automation offset.");
    let manual = params;
    const pendingManual = /* @__PURE__ */ new Map();
    function manualState(name, target) {
      const start = pendingManual.get(name);
      const remaining = start ? Math.max(0, rampFrames - (sample - start.at)) : 0;
      const delta = start ? (target - start.from) / rampFrames : 0;
      return { value: target - remaining * delta, target, delta, remaining };
    }
    let automation = options.automation && createEffectAutomation(ir, options.automation, sampleRate2, rampFrames, params);
    const kernels = ir.nodes.slice(1).map((node, index2) => createKernel(node, index2 + 1));
    const output = ir.output;
    function processSample(inputLeft, inputRight) {
      if (failed) return;
      if (sample >= Number.MAX_SAFE_INTEGER || !safeSample(inputLeft) || !safeSample(inputRight)) {
        failed = true;
      } else {
        left[0] = inputLeft;
        right[0] = inputRight;
        const frame = options.compositionStep === void 0 || options.compositionStep === 1 ? sample : positionOrigin + Math.floor((sample - positionOrigin) * options.compositionStep);
        if (automation) {
          const speed = options.compositionStep ?? 1;
          automation.advance(offset && speed !== 1 ? positionOrigin + Math.floor((offset + (sample - positionOrigin)) * speed) - Math.floor(offset * speed) : frame);
        }
        for (let index2 = 0; index2 < kernels.length; index2++) {
          kernels[index2](frame);
          if (failed || !safeSample(left[index2 + 1]) || !safeSample(right[index2 + 1])) {
            failed = true;
            break;
          }
        }
        sample++;
      }
      outLeft = failed ? 0 : left[output];
      outRight = failed ? 0 : right[output];
    }
    function createKernel(node, id) {
      const [input] = node.inputs;
      const readControls = (values) => node.controls.map((control2) => evaluateEffectControl(control2, values));
      const controls = readControls(params);
      const parameters = createRamp(controls);
      if (options.live) updates.push((values) => parameters.set(readControls(values)));
      switch (node.kind) {
        case "input":
          throw new Error("Unexpected Effect input.");
        case "mix":
          return () => {
            let l = 0, r = 0;
            for (const source of node.inputs) {
              l += left[source];
              r += right[source];
            }
            left[id] = l;
            right[id] = r;
          };
        case "gain":
          return () => {
            const level = parameters.step()[0];
            const gain = automation?.controls[id]?.[0]?.() ?? level;
            left[id] = left[input] * gain;
            right[id] = right[input] * gain;
          };
        case "softClip":
          return () => {
            const level = parameters.step()[0];
            const drive = automation?.controls[id]?.[0]?.() ?? level;
            left[id] = softClipSample(left[input], drive);
            right[id] = softClipSample(right[input], drive);
          };
        case "delay": {
          const maxTime = options.live ? analyzeEffectControl(node.controls[0], effectNodeControls.delay[0], schema).max : controls[0];
          const frames = Math.max(1, Math.round(maxTime * sampleRate2));
          const l = new Float32Array(frames), r = new Float32Array(frames);
          delayBytes += l.byteLength + r.byteLength;
          let position = 0, written = 0;
          const samples = (seconds) => Math.max(1, Math.min(frames, Math.round(seconds * sampleRate2)));
          let tap = samples(controls[0]), target = tap, queued = tap, remaining = 0;
          if (options.live) updates.push((values) => {
            queued = samples(readControls(values)[0]);
          });
          resets.push(() => {
            position = written = remaining = 0;
            tap = target = queued;
          });
          return () => {
            const feedback = parameters.step()[1];
            if (remaining === 0 && tap !== queued) {
              target = queued;
              remaining = rampFrames;
            }
            const at = (position + frames - tap) % frames;
            let wetLeft = written >= tap ? l[at] : 0, wetRight = written >= tap ? r[at] : 0;
            if (remaining > 0) {
              const index2 = (position + frames - target) % frames;
              const amount = 1 - (remaining - 1) / rampFrames;
              wetLeft += ((written >= target ? l[index2] : 0) - wetLeft) * amount;
              wetRight += ((written >= target ? r[index2] : 0) - wetRight) * amount;
              if (--remaining === 0) tap = target;
            }
            const nextLeft = left[input] + wetLeft * feedback, nextRight = right[input] + wetRight * feedback;
            if (!safeSample(nextLeft) || !safeSample(nextRight)) {
              failed = true;
              return;
            }
            l[position] = nextLeft;
            r[position] = nextRight;
            const fade = fadeDelayIn ? Math.max(0, Math.min(1, (written - tap) / tapFadeFrames)) : 1;
            left[id] = wetLeft * fade;
            right[id] = wetRight * fade;
            written++;
            if (++position === frames) position = 0;
          };
        }
        case "tremolo": {
          const lfo = createLfo(sampleRate2);
          resets.push(lfo.reset);
          return (frame) => {
            const [frequency2, depth] = parameters.step();
            const b = automation?.controls[id]?.[1]?.() ?? depth;
            const gain = 1 - b * (0.5 - 0.5 * Math.cos(TAU2 * lfo.step(frame, frequency2)));
            left[id] = left[input] * gain;
            right[id] = right[input] * gain;
          };
        }
        case "modDelay": {
          let read2 = function(buffer, delay) {
            const age = Math.floor(delay), fraction = delay - age;
            const index2 = (position + frames - age) % frames;
            const newer = written >= age ? buffer[index2] : 0;
            const older = written > age ? buffer[index2 === 0 ? frames - 1 : index2 - 1] : 0;
            return newer * (1 - fraction) + older * fraction;
          };
          var read = read2;
          const frames = modDelayBufferFrames(modDelay[modDelayIndex++], sampleRate2);
          const l = new Float32Array(frames), r = new Float32Array(frames);
          delayBytes += l.byteLength + r.byteLength;
          const lfo = createLfo(sampleRate2);
          let position = 0, written = 0;
          resets.push(() => {
            position = written = 0;
            lfo.reset();
          });
          return (frame) => {
            const [time, depth, frequency2, feedback, stereo] = parameters.step();
            const phase = lfo.step(frame, frequency2);
            const leftTap = Math.max(1, (time + depth * Math.sin(TAU2 * phase)) * sampleRate2);
            const rightPhase = (phase + (stereo === 1 ? 0 : stereo)) % 1;
            const rightTap = Math.max(1, (time + depth * Math.sin(TAU2 * rightPhase)) * sampleRate2);
            const wetLeft = read2(l, leftTap), wetRight = read2(r, rightTap);
            const opening = fadeDelayIn ? Math.min(1, written / tapFadeFrames) : 1;
            const nextLeft = left[input] * opening + wetLeft * feedback, nextRight = right[input] * opening + wetRight * feedback;
            if (!safeSample(nextLeft) || !safeSample(nextRight)) {
              failed = true;
              return;
            }
            l[position] = nextLeft;
            r[position] = nextRight;
            left[id] = wetLeft;
            right[id] = wetRight;
            written++;
            if (++position === frames) position = 0;
          };
        }
        case "bitcrush": {
          const quantize = (value, half) => {
            const level = Math.max(-half, Math.min(half - 1, Math.round(value * half)));
            return level === 0 ? 0 : level / half;
          };
          let previousGroup, l = 0, r = 0;
          resets.push(() => {
            previousGroup = void 0;
          });
          return (frame) => {
            const [bits, hold] = parameters.step();
            const group = Math.floor(frame / Math.round(hold));
            if (group !== previousGroup) {
              previousGroup = group;
              const half = 2 ** (Math.round(bits) - 1);
              l = quantize(left[input], half);
              r = quantize(right[input], half);
            }
            left[id] = l;
            right[id] = r;
          };
        }
        case "granular": {
          const processor = createGranularDsp(sampleRate2, granular[granularIndex++], controls[0], rampFrames);
          granularBytes += processor.bytes;
          if (options.live) updates.push((values) => processor.prepareSize(readControls(values)[0]));
          resets.push(processor.reset);
          return (frame) => {
            processor.step(left[input], right[input], sample, frame, parameters.step(), fadeDelayIn ? tapFadeFrames : 0);
            left[id] = processor.left;
            right[id] = processor.right;
          };
        }
        default: {
          const kind = node.kind;
          const coefficients = (values) => {
            const [b0, b1, b2, a0, a1, a2] = biquad(kind, values, sampleRate2);
            return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
          };
          const ramp = createRamp(coefficients(controls));
          if (options.live) updates.push((values) => ramp.set(coefficients(readControls(values))));
          let l1 = 0, l2 = 0, r1 = 0, r2 = 0;
          resets.push(() => {
            l1 = l2 = r1 = r2 = 0;
          });
          return () => {
            const [c0, c1, c2, d1, d2] = ramp.step();
            const l = left[input], r = right[input];
            left[id] = c0 * l + l1;
            right[id] = c0 * r + r1;
            l1 = c1 * l - d1 * left[id] + l2;
            r1 = c1 * r - d1 * right[id] + r2;
            l2 = c2 * l - d2 * left[id];
            r2 = c2 * r - d2 * right[id];
          };
        }
      }
    }
    function createRamp(initial) {
      let target = initial, remaining = 0;
      const current = [...initial], from = [...initial];
      resets.push(() => {
        remaining = 0;
        for (let i = 0; i < current.length; i++) current[i] = target[i];
      });
      return {
        set(next) {
          if (next.every((value, i) => value === target[i])) return;
          target = next;
          for (let i = 0; i < current.length; i++) from[i] = current[i];
          remaining = rampFrames;
        },
        step() {
          if (remaining > 0) {
            const phase = 1 - --remaining / rampFrames;
            for (let i = 0; i < current.length; i++) current[i] = remaining ? from[i] + (target[i] - from[i]) * phase : target[i];
          }
          return current;
        }
      };
    }
    function processBlock(inputLeft, inputRight, outputLeft, outputRight) {
      const frames = inputLeft.length;
      if (frames > EFFECT_QUANTUM_FRAMES || inputRight.length !== frames || outputLeft.length !== frames || outputRight.length !== frames) {
        throw new Error("Invalid Effect stereo render quantum.");
      }
      for (let index2 = 0; index2 < frames; index2++) {
        processSample(inputLeft[index2], inputRight[index2]);
        outputLeft[index2] = outLeft;
        outputRight[index2] = outRight;
      }
    }
    return {
      // Prepared off the sample loop. Bind atomically, preserving delay/filter history.
      setAutomation(plan) {
        if (!options.live) throw new Error("Effect controls are fixed.");
        if (plan === void 0) {
          automation = void 0;
          return;
        }
        const previous = new Map(automation?.manual);
        for (const [name, target] of manual) {
          if (!previous.has(name) && pendingManual.has(name)) previous.set(name, manualState(name, target));
        }
        automation = createEffectAutomation(ir, plan, sampleRate2, rampFrames, manual, previous);
      },
      setValues(values) {
        if (!options.live) throw new Error("Effect controls are fixed.");
        const resolved = resolveEffectParameters(ir.params, values);
        for (const [name, target] of resolved) {
          const prior = manual.get(name);
          if (target !== prior) pendingManual.set(name, { from: manualState(name, prior).value, at: sample });
        }
        manual = resolved;
        automation?.set(resolved);
        for (const apply of updates) apply(resolved);
      },
      reset(startSample, fade = false, elapsed = 0, automationOffset = 0) {
        if (!Number.isSafeInteger(startSample) || startSample < 0 || !Number.isSafeInteger(elapsed) || elapsed < 0 || !Number.isSafeInteger(startSample + elapsed)) throw new Error("Invalid Effect starting sample.");
        offset = automationOffset;
        positionOrigin = startSample;
        sample = startSample + elapsed;
        fadeDelayIn = fade;
        outLeft = outRight = 0;
        pendingManual.clear();
        automation?.reset();
        for (const clear of resets) clear();
      },
      processSample,
      processBlock,
      get left() {
        return outLeft;
      },
      get right() {
        return outRight;
      },
      get failed() {
        return failed;
      },
      get delayBytes() {
        return delayBytes;
      },
      get granularBytes() {
        return granularBytes;
      }
    };
  }

  // src/music/effectWorkletName.ts
  var EFFECT_PROCESSOR_NAME = "macroflush-effect-v1";

  // src/music/effectWorklet.ts
  var EffectProcessor = class extends AudioWorkletProcessor {
    constructor({ processorOptions }) {
      super();
      __publicField(this, "dsp");
      __publicField(this, "terminalReport");
      __publicField(this, "stopped", false);
      __publicField(this, "reset");
      __publicField(this, "startup");
      this.terminalReport = processorOptions?.terminalReport === true;
      if (processorOptions) {
        try {
          this.dsp = createEffectDsp({
            ir: processorOptions.ir,
            startSample: processorOptions.startSample,
            sampleRate,
            automation: processorOptions.automation,
            automationOffset: processorOptions.automationOffset,
            values: processorOptions.values,
            fallback: true,
            live: processorOptions.live,
            fadeDelayIn: processorOptions.fadeDelayIn,
            compositionStep: processorOptions.compositionStep
          });
        } catch {
        }
      }
      if (this.dsp && processorOptions?.live) {
        const { startFrame, startSample, fadeDelayIn } = processorOptions;
        if (startFrame !== void 0 && Number.isSafeInteger(startFrame) && startFrame >= 0) {
          this.startup = { at: startFrame, startSample, offset: processorOptions.automationOffset ?? 0, fade: fadeDelayIn === true };
        }
        const dsp = this.dsp;
        let generation = 0;
        this.port.onmessage = ({ data }) => {
          if (this.stopped) return;
          if (data?.type === "dispose") {
            this.stopped = true;
            this.port.onmessage = null;
          } else if (data?.type === "reset" && Number.isSafeInteger(data.at) && data.at >= 0 && Number.isSafeInteger(data.startSample) && data.startSample >= 0) {
            this.reset = { at: data.at, startSample: data.startSample };
          } else if (data?.type === "automation" && Number.isSafeInteger(data.generation) && data.generation > generation) {
            generation = data.generation;
            try {
              dsp.setAutomation(data.plan);
            } catch {
              this.port.postMessage({ code: "effect-invalid-automation" });
            }
          } else if (data?.type === "values") {
            try {
              dsp.setValues(data.values);
            } catch {
              this.port.postMessage({ code: "effect-invalid-values" });
            }
          }
        };
      }
    }
    static get parameterDescriptors() {
      return ["gate", "finish"].map((name) => ({ name, automationRate: "a-rate", defaultValue: 0, minValue: 0, maxValue: 1 }));
    }
    process(inputs, outputs, { gate, finish }) {
      if (this.stopped) return false;
      const [left, right] = outputs[0] ?? [];
      const dsp = this.dsp;
      if (!dsp || !left || !right) return this.stop(dsp ? "effect-invalid-output" : "effect-invalid-options");
      const inputLeft = inputs[0]?.[0], inputRight = inputs[0]?.[1];
      const gateStep = Number(gate.length > 1), finishStep = Number(finish.length > 1);
      for (let index2 = 0; index2 < left.length; index2++) {
        if (finish[index2 * finishStep] > 0) {
          left.fill(0, index2);
          right.fill(0, index2);
          return this.stop("effect-finished");
        }
        if (this.reset && currentFrame + index2 >= this.reset.at) {
          const { at, startSample } = this.reset;
          this.reset = void 0;
          this.startup = void 0;
          dsp.reset(startSample, false, currentFrame + index2 - at);
        }
        if (gate[index2 * gateStep] > 0) {
          if (this.startup) {
            const { at, startSample, fade, offset } = this.startup;
            this.startup = void 0;
            const elapsed = currentFrame + index2 - at;
            if (elapsed > 0) dsp.reset(startSample, fade, elapsed, offset);
          }
          dsp.processSample(inputLeft?.[index2] ?? 0, inputRight?.[index2] ?? 0);
          if (dsp.failed) {
            left.fill(0, index2);
            right.fill(0, index2);
            return this.stop("effect-non-finite");
          }
          left[index2] = dsp.left;
          right[index2] = dsp.right;
        } else {
          left[index2] = 0;
          right[index2] = 0;
        }
      }
      return true;
    }
    stop(code) {
      this.stopped = true;
      this.port.onmessage = null;
      if (code !== "effect-finished" || this.terminalReport) this.port.postMessage({ code });
      return false;
    }
  };
  function registerEffectProcessor() {
    registerProcessor(EFFECT_PROCESSOR_NAME, EffectProcessor);
  }

  // src/music/rawWorklet.ts
  var RawInstrumentProcessor = class extends AudioWorkletProcessor {
    constructor(options) {
      super();
      __publicField(this, "voice");
      __publicField(this, "terminalReport");
      __publicField(this, "reported", false);
      if (!options.processorOptions) throw new Error("Raw voice options are required.");
      const { program, note, velocity } = options.processorOptions;
      this.voice = createRawVoice(program, { note, velocity, sampleRate });
      this.terminalReport = options.processorOptions.terminalReport === true;
    }
    static get parameterDescriptors() {
      return ["gate", "finish"].map((name) => ({ name, automationRate: "a-rate", defaultValue: 0, minValue: 0, maxValue: 1 }));
    }
    process(_inputs, outputs, parameters) {
      const output = outputs[0]?.[0];
      if (!output) return true;
      const { gate, finish } = parameters;
      let active = true;
      for (let index2 = 0; index2 < output.length; index2++) {
        if (finish[finish.length === 1 ? 0 : index2] > 0) {
          output.fill(0, index2);
          active = false;
          break;
        }
        output[index2] = gate[gate.length === 1 ? 0 : index2] > 0 ? this.voice.sample() : 0;
      }
      if (this.voice.failed && !this.reported) {
        this.reported = true;
        this.port.postMessage({ code: "raw-non-finite" });
      }
      if (!active && !this.voice.failed && this.terminalReport) this.port.postMessage({ code: "raw-finished" });
      return active;
    }
  };
  registerProcessor(RAW_PROCESSOR_NAME, RawInstrumentProcessor);
  var SoftClipProcessor = class extends AudioWorkletProcessor {
    constructor({ processorOptions }) {
      super();
      __publicField(this, "drive");
      __publicField(this, "terminalReport");
      __publicField(this, "finished", false);
      const drive = processorOptions?.drive;
      if (drive === void 0 || !Number.isFinite(drive) || drive < 0 || drive > MAX_SOFT_CLIP_DRIVE) {
        throw new Error("Invalid Instrument softClip drive.");
      }
      this.drive = drive;
      this.terminalReport = processorOptions?.terminalReport === true;
    }
    static get parameterDescriptors() {
      return RawInstrumentProcessor.parameterDescriptors;
    }
    process(inputs, outputs, { gate, finish }) {
      const output = outputs[0]?.[0];
      if (!output) return !this.finished;
      if (this.finished) {
        output.fill(0);
        return false;
      }
      const input = inputs[0]?.[0];
      const gateStep = Number(gate.length !== 1);
      const finishStep = Number(finish.length !== 1);
      for (let index2 = 0; index2 < output.length; index2++) {
        if (finish[index2 * finishStep] > 0) {
          output.fill(0, index2);
          this.finished = true;
          if (this.terminalReport) this.port.postMessage({ code: "soft-clip-finished" });
          return false;
        }
        if (gate[index2 * gateStep] <= 0 || !input) {
          output[index2] = 0;
          continue;
        }
        const sample = input[index2];
        if (!Number.isFinite(sample)) {
          output.fill(0, index2);
          this.finished = true;
          this.port.postMessage({ code: "soft-clip-non-finite" });
          return false;
        }
        output[index2] = softClipSample(sample, this.drive);
      }
      return true;
    }
  };
  registerProcessor(SOFT_CLIP_PROCESSOR_NAME, SoftClipProcessor);
  try {
    registerEffectProcessor();
  } catch (error) {
    console.error("Effect AudioWorklet registration failed.", error);
  }

  // src/music/musicMeterProtocol.ts
  var METER_NAME = "macroflush-meter-v1";
  var METER_INPUTS = 9;
  var METER_STRIDE = 6;

  // src/music/musicMeterWorklet.ts
  var MusicMeterProcessor = class extends AudioWorkletProcessor {
    constructor() {
      super();
      __publicField(this, "packet", new Float64Array(METER_INPUTS * METER_STRIDE));
      __publicField(this, "routes", new Int32Array(METER_INPUTS).fill(-1));
      __publicField(this, "enabled", false);
      __publicField(this, "frames", 0);
      __publicField(this, "period", 1);
      __publicField(this, "end", Math.round(sampleRate / 20));
      __publicField(this, "active", true);
      this.port.onmessage = ({ data }) => {
        if (data === null) {
          this.active = false;
          this.port.close();
          return;
        }
        if ("enabled" in data) {
          this.enabled = data.enabled;
          return;
        }
        this.routes[data.slot] = data.input;
        if (data.generation === void 0) return;
        const base = data.slot * METER_STRIDE;
        this.packet.fill(0, base, base + METER_STRIDE);
        this.packet[base] = data.generation;
      };
    }
    process(inputs) {
      if (!this.active) return false;
      if (!this.enabled) return true;
      const packet = this.packet;
      let from = 0;
      while (from < 128) {
        const count = Math.min(128 - from, this.end - this.frames);
        for (let i = 0; i < METER_INPUTS; i++) {
          const base = i * METER_STRIDE;
          packet[base + 1] += count;
          for (let ch = 0; ch < 2; ch++) {
            const plane = inputs[this.routes[i]]?.[ch];
            if (!plane) continue;
            const index2 = base + 2 + ch * 2;
            let peak = packet[index2], energy = packet[index2 + 1];
            for (let j = from; j < from + count; j++) {
              const x = plane[j];
              if (!Number.isFinite(x)) continue;
              peak = Math.max(peak, Math.abs(x));
              energy += x * x;
            }
            packet[index2] = peak;
            packet[index2 + 1] = energy;
          }
        }
        from += count;
        this.frames += count;
        if (this.frames === this.end) {
          this.port.postMessage(packet);
          for (let i = 0; i < packet.length; i += METER_STRIDE) packet.fill(0, i + 1, i + METER_STRIDE);
          this.end = Math.round(++this.period * sampleRate / 20);
        }
      }
      return true;
    }
  };
  try {
    registerProcessor(METER_NAME, MusicMeterProcessor);
  } catch {
  }
})();
