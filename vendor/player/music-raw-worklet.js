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
    const work = [0];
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
      const height = heights[pc], visitedWork = work[pc];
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
        work[next] = Math.max(work[next] ?? 0, nextWork);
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
      for (let index = 0; index < output.length; index++) {
        if (finish[finish.length === 1 ? 0 : index] > 0) {
          output.fill(0, index);
          active = false;
          break;
        }
        output[index] = gate[gate.length === 1 ? 0 : index] > 0 ? this.voice.sample() : 0;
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
      for (let index = 0; index < output.length; index++) {
        if (finish[index * finishStep] > 0) {
          output.fill(0, index);
          this.finished = true;
          if (this.terminalReport) this.port.postMessage({ code: "soft-clip-finished" });
          return false;
        }
        if (gate[index * gateStep] <= 0 || !input) {
          output[index] = 0;
          continue;
        }
        const sample = input[index];
        if (!Number.isFinite(sample)) {
          output.fill(0, index);
          this.finished = true;
          this.port.postMessage({ code: "soft-clip-non-finite" });
          return false;
        }
        const shaped = Math.max(-1, Math.min(1, sample * this.drive));
        output[index] = shaped === 0 ? 0 : (3 * shaped - shaped * shaped * shaped) / 2;
      }
      return true;
    }
  };
  registerProcessor(SOFT_CLIP_PROCESSOR_NAME, SoftClipProcessor);
})();
