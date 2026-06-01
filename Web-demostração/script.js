const elements = {
  numbers: document.querySelector("#numbers"),
  speed: document.querySelector("#speed"),
  build: document.querySelector("#build"),
  play: document.querySelector("#play"),
  step: document.querySelector("#step"),
  random: document.querySelector("#random"),
  reset: document.querySelector("#reset"),
  speedLabel: document.querySelector("#speed-label"),
  countingTime: document.querySelector("#counting-time"),
  countingSpace: document.querySelector("#counting-space"),
  radixTime: document.querySelector("#radix-time"),
  radixSpace: document.querySelector("#radix-space"),
  inputSize: document.querySelector("#input-size"),
  inputRange: document.querySelector("#input-range"),
  currentComplexity: document.querySelector("#current-complexity"),
  currentStability: document.querySelector("#current-stability"),
  comparisonResult: document.querySelector("#comparison-result"),
  lanes: {
    counting: {
      title: document.querySelector("#counting-title"),
      counter: document.querySelector("#counting-counter"),
      bars: document.querySelector("#counting-bars"),
      buckets: document.querySelector("#counting-buckets"),
      arrayLine: document.querySelector("#counting-array-line"),
      explanation: document.querySelector("#counting-explanation")
    },
    radix: {
      title: document.querySelector("#radix-title"),
      counter: document.querySelector("#radix-counter"),
      bars: document.querySelector("#radix-bars"),
      buckets: document.querySelector("#radix-buckets"),
      arrayLine: document.querySelector("#radix-array-line"),
      explanation: document.querySelector("#radix-explanation")
    }
  }
};

let isPlaying = false;
let playTimer = null;
let inputSignature = "";
let states = {
  counting: emptyState(),
  radix: emptyState()
};
let runResults = {
  counting: null,
  radix: null
};

function emptyState() {
  return {
    steps: [],
    currentStep: 0,
    finished: false
  };
}

function parseNumbers() {
  const matches = elements.numbers.value.match(/\d+/g) || [];
  return matches
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isFinite(value))
    .map((value) => Math.max(0, Math.min(value, 999)));
}

function maxValue(values) {
  return Math.max(...values, 1);
}

function makeStep({ title, message, array, active = [], output = [], digit = [], buckets = [] }) {
  return {
    title,
    message,
    array: [...array],
    active,
    output,
    digit,
    buckets
  };
}

function compactBuckets(items, focusIndex = null, maxItems = 26) {
  if (items.length <= maxItems) {
    return items.map((value, index) => ({ label: index, value }));
  }

  const indexes = new Set([0, items.length - 1]);

  if (focusIndex !== null) {
    const start = Math.max(0, focusIndex - 4);
    const end = Math.min(items.length - 1, focusIndex + 4);
    for (let i = start; i <= end; i += 1) indexes.add(i);
  }

  for (let i = 0; i < items.length && indexes.size < maxItems; i += 1) {
    if (items[i] !== 0) indexes.add(i);
  }

  const sorted = [...indexes].sort((a, b) => a - b);
  const compacted = [];

  sorted.forEach((index, position) => {
    if (position > 0 && index - sorted[position - 1] > 1) {
      compacted.push({ label: "...", value: "" });
    }
    compacted.push({ label: index, value: items[index] });
  });

  return compacted;
}

function sortCounting(values) {
  const max = maxValue(values);
  const count = Array(max + 1).fill(0);
  const output = Array(values.length);

  values.forEach((value) => {
    count[value] += 1;
  });

  for (let i = 1; i < count.length; i += 1) {
    count[i] += count[i - 1];
  }

  for (let i = values.length - 1; i >= 0; i -= 1) {
    const value = values[i];
    output[count[value] - 1] = value;
    count[value] -= 1;
  }

  return output;
}

function sortRadix(values) {
  let array = [...values];
  const max = maxValue(values);

  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const buckets = Array.from({ length: 10 }, () => []);
    array.forEach((value) => {
      buckets[Math.floor(value / exp) % 10].push(value);
    });
    array = buckets.flat();
  }

  return array;
}

function measure(callback) {
  const start = performance.now();
  callback();
  return performance.now() - start;
}

function formatMs(value) {
  if (value < 0.01) return "< 0,01 ms";
  return `${value.toFixed(2).replace(".", ",")} ms`;
}

function digitCount(value) {
  return String(Math.max(0, value)).length;
}

function getInputSignature(values) {
  return values.join(",");
}

function getAlgorithmStats(values, algorithm) {
  const max = maxValue(values);
  const n = values.length;
  const k = max + 1;
  const base = 10;
  const digits = digitCount(max);

  if (algorithm === "counting") {
    return {
      timeComplexity: `O(n + k) = O(${n} + ${k})`,
      spaceComplexity: `O(n + k) = ${n + k} posições auxiliares`,
      spaceUnits: n + k,
      why: `Counting Sort percorre a lista e também o intervalo de valores; aqui k vale ${k}.`
    };
  }

  return {
    timeComplexity: `O(d(n + b)) = O(${digits}(${n} + ${base}))`,
    spaceComplexity: `O(n + b) = ${n + base} posições auxiliares`,
    spaceUnits: n + base,
    why: `Radix Sort percorre a lista ${digits} vez(es), uma para cada dígito, usando base ${base}.`
  };
}

function updateSpeedLabel() {
  const value = Number(elements.speed.value);

  if (value >= 92) {
    elements.speedLabel.textContent = "Turbo";
  } else if (value >= 70) {
    elements.speedLabel.textContent = "Rápida";
  } else if (value >= 38) {
    elements.speedLabel.textContent = "Média";
  } else {
    elements.speedLabel.textContent = "Lenta";
  }
}

function getPlaybackDelay() {
  const value = Number(elements.speed.value);
  return Math.max(5, 1005 - value * 10);
}

function buildCountingSteps(input) {
  if (!input.length) return [];

  const max = maxValue(input);
  const count = Array(max + 1).fill(0);
  const output = Array(input.length).fill(null);
  const result = [];

  result.push(makeStep({
    title: "Lista inicial",
    message: `Cria um vetor de contagem de 0 até ${max}.`,
    array: input,
    buckets: compactBuckets(count)
  }));

  input.forEach((value, index) => {
    count[value] += 1;
    result.push(makeStep({
      title: "Contando frequências",
      message: `O valor ${value} apareceu. A contagem na posição ${value} agora é ${count[value]}.`,
      array: input,
      active: [index],
      buckets: compactBuckets(count, value)
    }));
  });

  for (let i = 1; i < count.length; i += 1) {
    count[i] += count[i - 1];
    result.push(makeStep({
      title: "Soma acumulada",
      message: `Até o valor ${i}, existem ${count[i]} item(ns). Isso aponta posições finais.`,
      array: input,
      active: input.map((value, index) => (value === i ? index : -1)).filter((index) => index >= 0),
      buckets: compactBuckets(count, i)
    }));
  }

  for (let i = input.length - 1; i >= 0; i -= 1) {
    const value = input[i];
    const position = count[value] - 1;
    output[position] = value;
    count[value] -= 1;
    result.push(makeStep({
      title: "Reconstruindo com estabilidade",
      message: `O valor ${value} vai para a posição ${position}. A leitura de trás para frente preserva repetidos.`,
      array: output.map((item) => item ?? 0),
      active: [position],
      output: output.map((item, index) => (item === null ? -1 : index)).filter((index) => index >= 0),
      buckets: compactBuckets(count, value)
    }));
  }

  result.push(makeStep({
    title: "Lista ordenada",
    message: "Fim. Counting Sort usou contagem e uma lista auxiliar.",
    array: output,
    output: output.map((_, index) => index),
    buckets: compactBuckets(count)
  }));

  return result;
}

function buildRadixSteps(input) {
  if (!input.length) return [];

  let array = [...input];
  const max = maxValue(input);
  const result = [];

  result.push(makeStep({
    title: "Lista inicial",
    message: `Começa no dígito das unidades. O maior valor é ${max}.`,
    array,
    buckets: Array.from({ length: 10 }, (_, index) => ({ label: index, value: "" }))
  }));

  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const buckets = Array.from({ length: 10 }, () => []);
    const digitName = exp === 1 ? "unidades" : exp === 10 ? "dezenas" : "centenas";

    array.forEach((value, index) => {
      const digit = Math.floor(value / exp) % 10;
      buckets[digit].push(value);
      result.push(makeStep({
        title: `Distribuindo por ${digitName}`,
        message: `${value} tem dígito ${digit} nas ${digitName}; entra no bucket ${digit}.`,
        array,
        active: [index],
        digit: [index],
        buckets: buckets.map((bucket, bucketIndex) => ({ label: bucketIndex, value: bucket.join(", ") }))
      }));
    });

    array = buckets.flat();
    result.push(makeStep({
      title: `Recolhendo buckets das ${digitName}`,
      message: "Os buckets são lidos de 0 a 9. A ordem interna é mantida, então a rodada é estável.",
      array,
      output: array.map((_, index) => index),
      buckets: buckets.map((bucket, bucketIndex) => ({ label: bucketIndex, value: bucket.join(", ") }))
    }));
  }

  result.push(makeStep({
    title: "Lista ordenada",
    message: "Fim. Depois de todos os dígitos, a lista está ordenada.",
    array,
    output: array.map((_, index) => index),
    buckets: Array.from({ length: 10 }, (_, index) => ({ label: index, value: "" }))
  }));

  return result;
}

function renderLane(algorithm) {
  const state = states[algorithm];
  const lane = elements.lanes[algorithm];

  if (!state.steps.length) {
    lane.title.textContent = "Aguardando lista";
    lane.counter.textContent = "0 / 0";
    lane.bars.innerHTML = "";
    lane.buckets.innerHTML = "";
    lane.arrayLine.innerHTML = "";
    lane.explanation.textContent = "Clique em Preparar para gerar os passos.";
    return;
  }

  const step = state.steps[state.currentStep];
  const max = maxValue(step.array);
  lane.title.textContent = step.title;
  lane.explanation.textContent = step.message;
  lane.counter.textContent = `${state.currentStep + 1} / ${state.steps.length}`;

  lane.bars.innerHTML = step.array.map((value, index) => {
    const height = Math.max(12, Math.round((value / max) * 100));
    const classes = ["bar"];
    if (step.active.includes(index)) classes.push("active");
    if (step.output.includes(index)) classes.push("output");
    if (step.digit.includes(index)) classes.push("digit");
    return `<span class="${classes.join(" ")}" style="--height:${height}%">${value}</span>`;
  }).join("");

  lane.buckets.innerHTML = step.buckets.map((bucket) => {
    const isEmpty = bucket.value === "" || bucket.value === 0;
    return `<span class="bucket ${isEmpty ? "empty" : ""}">${bucket.label}: ${bucket.value}</span>`;
  }).join("");

  lane.arrayLine.innerHTML = step.array.map((value, index) => {
    const highlighted = step.active.includes(index) || step.output.includes(index);
    return `<span class="array-pill ${highlighted ? "highlight" : ""}">${value}</span>`;
  }).join("");
}

function renderRunResults() {
  if (runResults.counting) {
    elements.countingTime.textContent = formatMs(runResults.counting.time);
    elements.countingSpace.textContent = `Espaço: ${runResults.counting.spaceComplexity}`;
  } else {
    elements.countingTime.textContent = "Aguardando fim";
    elements.countingSpace.textContent = "Espaço: rode até terminar";
  }

  if (runResults.radix) {
    elements.radixTime.textContent = formatMs(runResults.radix.time);
    elements.radixSpace.textContent = `Espaço: ${runResults.radix.spaceComplexity}`;
  } else {
    elements.radixTime.textContent = "Aguardando fim";
    elements.radixSpace.textContent = "Espaço: rode até terminar";
  }

  if (!runResults.counting || !runResults.radix) {
    elements.comparisonResult.classList.remove("ready");
    elements.comparisonResult.textContent =
      "Rode os dois até o fim para comparar tempo real e espaço. A velocidade acima muda só a animação.";
    return;
  }

  const faster = runResults.counting.time <= runResults.radix.time ? runResults.counting : runResults.radix;
  const slower = faster.algorithm === "counting" ? runResults.radix : runResults.counting;
  const leaner = runResults.counting.spaceUnits <= runResults.radix.spaceUnits ? runResults.counting : runResults.radix;
  const heavier = leaner.algorithm === "counting" ? runResults.radix : runResults.counting;
  const reason = faster.algorithm === leaner.algorithm ? faster.why : `${faster.why} ${leaner.why}`;

  elements.comparisonResult.classList.add("ready");
  elements.comparisonResult.textContent =
    `${faster.label} foi mais rápido no cálculo real (${formatMs(faster.time)} contra ${formatMs(slower.time)}). ` +
    `${leaner.label} usou menos espaço auxiliar (${leaner.spaceUnits} contra ${heavier.spaceUnits} posições). ` +
    reason;
}

function recordRun(algorithm) {
  if (runResults[algorithm]) return;

  const values = parseNumbers().slice(0, 120);
  if (!values.length) return;

  const stats = getAlgorithmStats(values, algorithm);
  const time = measure(() => {
    if (algorithm === "counting") {
      sortCounting(values);
    } else {
      sortRadix(values);
    }
  });

  runResults[algorithm] = {
    algorithm,
    label: algorithm === "counting" ? "Counting Sort" : "Radix Sort",
    time,
    ...stats
  };

  renderRunResults();
}

function updateSummary(values) {
  if (!values.length) {
    elements.inputSize.textContent = "--";
    elements.inputRange.textContent = "Intervalo: --";
    elements.currentComplexity.textContent = "--";
    elements.currentStability.textContent = "--";
    renderRunResults();
    return;
  }

  const min = Math.min(...values);
  const max = maxValue(values);
  const countingStats = getAlgorithmStats(values, "counting");
  const radixStats = getAlgorithmStats(values, "radix");

  elements.inputSize.textContent = `${values.length} números`;
  elements.inputRange.textContent = `Intervalo: ${min} a ${max}`;
  elements.currentComplexity.innerHTML = `
    <span class="complexity-stack">
      <span>O(n + k) = O</span>
      <span>(${values.length} + ${max + 1})</span>
      <span class="complexity-divider"></span>
      <span>O(d(n + b)) = O</span>
      <span>(${digitCount(max)}(${values.length} + 10))</span>
    </span>
  `;
  elements.currentStability.textContent = "Ambos estáveis | ambos não in-place";
  renderRunResults();
}

function prepareSteps() {
  stopPlayback();

  const values = parseNumbers().slice(0, 120);
  elements.numbers.value = values.join(", ");

  const nextSignature = getInputSignature(values);
  if (nextSignature !== inputSignature) {
    inputSignature = nextSignature;
    runResults = {
      counting: null,
      radix: null
    };
  }

  states = {
    counting: {
      steps: buildCountingSteps(values),
      currentStep: 0,
      finished: false
    },
    radix: {
      steps: buildRadixSteps(values),
      currentStep: 0,
      finished: false
    }
  };

  updateSummary(values);
  renderLane("counting");
  renderLane("radix");
}

function advanceLane(algorithm) {
  const state = states[algorithm];
  if (!state.steps.length || state.finished) return;

  if (state.currentStep < state.steps.length - 1) {
    state.currentStep += 1;
    renderLane(algorithm);
  }

  if (state.currentStep >= state.steps.length - 1) {
    state.finished = true;
    recordRun(algorithm);
  }
}

function bothFinished() {
  return (!states.counting.steps.length || states.counting.finished) &&
    (!states.radix.steps.length || states.radix.finished);
}

function nextStep() {
  if (!states.counting.steps.length && !states.radix.steps.length) {
    prepareSteps();
  }

  advanceLane("counting");
  advanceLane("radix");

  if (bothFinished()) {
    stopPlayback();
  }
}

function playSteps() {
  if (isPlaying) {
    stopPlayback();
    return;
  }

  if (!states.counting.steps.length && !states.radix.steps.length) {
    prepareSteps();
  }

  isPlaying = true;
  elements.play.textContent = "Pausar";
  playTimer = window.setInterval(() => {
    nextStep();
  }, getPlaybackDelay());
}

function stopPlayback() {
  isPlaying = false;
  elements.play.textContent = "Rodar os dois";
  if (playTimer) {
    window.clearInterval(playTimer);
    playTimer = null;
  }
}

function randomize() {
  stopPlayback();
  const size = 18 + Math.floor(Math.random() * 25);
  const values = Array.from({ length: size }, () => Math.floor(Math.random() * 990) + 1);
  elements.numbers.value = values.join(", ");
  prepareSteps();
}

elements.build.addEventListener("click", prepareSteps);
elements.step.addEventListener("click", nextStep);
elements.play.addEventListener("click", playSteps);
elements.random.addEventListener("click", randomize);
elements.reset.addEventListener("click", prepareSteps);
elements.speed.addEventListener("input", () => {
  updateSpeedLabel();
  if (isPlaying) {
    stopPlayback();
    playSteps();
  }
});

updateSpeedLabel();
prepareSteps();
