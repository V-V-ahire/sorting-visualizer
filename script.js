// ================= DOM ELEMENTS ================= //
const arrayInput = document.getElementById("arrayInput");
const generateBtn = document.getElementById("generateBtn");
const arraySize = document.getElementById("arraySize");
const sizeValue = document.getElementById("sizeValue");
const algoSelect = document.getElementById("algoSelect");
const slowBtn = document.getElementById("slowBtn");
const fastBtn = document.getElementById("fastBtn");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const barsContainer = document.getElementById("barsContainer");

// Dashboard
const statusText = document.getElementById("statusText");
const compareSpan = document.getElementById("compareCount");
const swapSpan = document.getElementById("swapCount");

// Popup
const popup = document.getElementById("popup");
const popupClose = document.getElementById("popupClose");

// Info card
const algoTitle = document.getElementById("algoTitle");
const algoDesc = document.getElementById("algoDesc");
const timeComp = document.getElementById("timeComp");
const spaceComp = document.getElementById("spaceComp");

// ================= STATE ================= //
let values = [];
let delay = 1000;
let isPaused = false;
let isSorting = false;
let abortRun = false;
let compares = 0,
  swaps = 0;

const COL = {
  normal: "#64748b",
  compare: "#3b82f6",
  swap: "#a855f7",
  pass: "#38bdf8",
  sorted: "#22c55e",
  pivot: "#f59e0b",
};

// ================= ALGORITHM INFO ================= //
const algoInfo = {
  bubble: {
    title: "Bubble Sort",
    desc: "Repeatedly compares adjacent bars and swaps them if they are in the wrong order.",
    time: "O(n²)",
    space: "O(1)",
  },
  selection: {
    title: "Selection Sort",
    desc: "Finds the smallest element and places it in the correct position one by one.",
    time: "O(n²)",
    space: "O(1)",
  },
  insertion: {
    title: "Insertion Sort",
    desc: "Inserts each element into its correct place in the sorted portion on the left.",
    time: "O(n²)",
    space: "O(1)",
  },
  merge: {
    title: "Merge Sort",
    desc: "Uses divide and conquer — divides the array and merges sorted halves.",
    time: "O(n log n)",
    space: "O(n)",
  },
  quick: {
    title: "Quick Sort",
    desc: "Divides the array into partitions around a pivot and sorts recursively.",
    time: "O(n log n)",
    space: "O(log n)",
  },
};

// ================= HELPERS ================= //
function updateAlgoInfo() {
  const info = algoInfo[algoSelect.value];
  algoTitle.textContent = info.title;
  algoDesc.textContent = info.desc;
  timeComp.textContent = info.time;
  spaceComp.textContent = info.space;
}
algoSelect.addEventListener("change", updateAlgoInfo);

function showPopup(msg = "⚠️ Please enter numbers or generate a random array first!") {
  popup.querySelector("p").textContent = msg;
  popup.style.display = "flex";
}
popupClose.addEventListener("click", () => (popup.style.display = "none"));

function setStatus(text) {
  statusText.textContent = text;
}

function resetCounters() {
  compares = 0;
  swaps = 0;
  updateCounters();
}
function incCompare(n = 1) {
  compares += n;
  updateCounters();
}
function incSwap(n = 1) {
  swaps += n;
  updateCounters();
}
function updateCounters() {
  compareSpan.textContent = compares;
  swapSpan.textContent = swaps;
}

function parseInput(text) {
  return text
    .split(",")
    .map((s) => parseFloat(s.trim()))
    .filter((n) => !Number.isNaN(n));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
async function waitIfPaused() {
  while (isPaused) {
    setStatus("Paused");
    await sleep(100);
  }
}

function setColor(el, color, glow = false) {
  el.style.backgroundColor = color;
  if (glow) el.classList.add("glow");
  else el.classList.remove("glow");
}

function setRangeColor(bars, l, r, color, glow = false) {
  for (let i = l; i <= r; i++) setColor(bars[i], color, glow);
}

function allSorted(bars) {
  bars.forEach((b) => setColor(b, COL.sorted, true));
}

// ================= RENDERING ================= //
function renderBars() {
  barsContainer.innerHTML = "";
  if (!values.length) return;

  const max = Math.max(...values.map((v) => Math.abs(v)));
  const H = 280;
  const scale = max === 0 ? 1 : H / max;

  values.forEach((v) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${Math.round(Math.abs(v) * scale)}px`;
    bar.dataset.value = v;
    bar.style.backgroundColor = COL.normal;
    bar.style.position = "relative";

    const label = document.createElement("div");
    label.className = "val";
    label.textContent = v;
    bar.appendChild(label);

    barsContainer.appendChild(bar);
  });
}

// Swap bars (heights + dataset + label)
function swapBars(b1, b2) {
  const h1 = b1.style.height,
    h2 = b2.style.height;
  const v1 = b1.dataset.value,
    v2 = b2.dataset.value;

  b1.style.height = h2;
  b2.style.height = h1;
  b1.dataset.value = v2;
  b2.dataset.value = v1;

  const l1 = b1.querySelector(".val");
  const l2 = b2.querySelector(".val");
  if (l1) l1.textContent = v2;
  if (l2) l2.textContent = v1;
}

// Write a new value into a bar
function writeBar(bar, heightPx, valueNum) {
  bar.style.height = `${heightPx}px`;
  bar.dataset.value = valueNum;
  const label = bar.querySelector(".val");
  if (label) label.textContent = valueNum;
}

// ================= CONTROLS ================= //
arrayInput.addEventListener("input", () => {
  values = parseInput(arrayInput.value);
  renderBars();
  resetCounters();
  setStatus(values.length ? "Ready" : "Waiting...");
});

arraySize.addEventListener("input", () => {
  sizeValue.textContent = arraySize.value;
});

generateBtn.addEventListener("click", () => {
  const size = parseInt(arraySize.value);
  values = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
  arrayInput.value = values.join(",");
  renderBars();
  resetCounters();
  setStatus("Random array generated");
});

slowBtn.addEventListener("click", () => {
  delay = 1000;
  slowBtn.classList.add("active");
  fastBtn.classList.remove("active");
});
fastBtn.addEventListener("click", () => {
  delay = 300;
  fastBtn.classList.add("active");
  slowBtn.classList.remove("active");
});

pauseBtn.addEventListener("click", () => {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "▶️ Resume" : "⏸ Pause";
});

restartBtn.addEventListener("click", () => {
  abortRun = true;
  isPaused = false;
  pauseBtn.textContent = "⏸ Pause";
  values = parseInput(arrayInput.value);
  renderBars();
  resetCounters();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  isSorting = false;
  setStatus("Reset");
});

// ================= MAIN START ================= //
startBtn.addEventListener("click", async () => {
  if (isSorting) return;
  values = parseInput(arrayInput.value);
  if (!values.length) {
    showPopup();
    return;
  }

  renderBars();
  const bars = Array.from(document.querySelectorAll(".bar"));
  if (!bars.length) {
    showPopup();
    return;
  }

  isSorting = true;
  abortRun = false;
  isPaused = false;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  resetCounters();
  updateAlgoInfo();
  setStatus(`Running ${algoSelect.options[algoSelect.selectedIndex].text}...`);

  switch (algoSelect.value) {
    case "bubble":
      await bubbleSort(bars);
      break;
    case "selection":
      await selectionSort(bars);
      break;
    case "insertion":
      await insertionSort(bars);
      break;
    case "merge":
      await mergeSort(bars, 0, bars.length - 1);
      break;
    case "quick":
      await quickSort(bars, 0, bars.length - 1);
      break;
  }

  if (!abortRun) {
    allSorted(bars);
    setStatus("Done ✅");
  }

  startBtn.disabled = false;
  pauseBtn.disabled = true;
  isSorting = false;
});

// ================= SORTING ALGORITHMS ================= //
// Bubble Sort
async function bubbleSort(bars) {
  const n = bars.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (abortRun) return;
      setColor(bars[j], COL.compare, true);
      setColor(bars[j + 1], COL.compare, true);
      incCompare();
      await waitIfPaused();
      await sleep(delay);
      if (
        parseFloat(bars[j].style.height) >
        parseFloat(bars[j + 1].style.height)
      ) {
        setColor(bars[j], COL.swap, true);
        setColor(bars[j + 1], COL.swap, true);
        swapBars(bars[j], bars[j + 1]);
        incSwap();
        await sleep(delay * 0.7);
      }
      setColor(bars[j], COL.normal);
      setColor(bars[j + 1], COL.normal);
    }
    setColor(bars[n - i - 1], COL.pass, true);
  }
}

// Selection Sort
async function selectionSort(bars) {
  const n = bars.length;
  for (let i = 0; i < n; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (abortRun) return;
      setColor(bars[j], COL.compare, true);
      incCompare();
      await waitIfPaused();
      await sleep(delay);
      if (
        parseFloat(bars[j].style.height) <
        parseFloat(bars[minIdx].style.height)
      ) {
        minIdx = j;
      }
      setColor(bars[j], COL.normal);
    }
    if (minIdx !== i) {
      setColor(bars[minIdx], COL.swap, true);
      setColor(bars[i], COL.swap, true);
      swapBars(bars[i], bars[minIdx]);
      incSwap();
      await sleep(delay * 0.7);
      setColor(bars[minIdx], COL.normal);
    }
    setColor(bars[i], COL.pass, true);
  }
}

// Insertion Sort
async function insertionSort(bars) {
  const n = bars.length;
  for (let i = 1; i < n; i++) {
    let j = i;
    while (
      j > 0 &&
      parseFloat(bars[j - 1].style.height) >
        parseFloat(bars[j].style.height)
    ) {
      if (abortRun) return;
      setColor(bars[j - 1], COL.swap, true);
      setColor(bars[j], COL.swap, true);
      incCompare();
      swapBars(bars[j - 1], bars[j]);
      incSwap();
      await waitIfPaused();
      await sleep(delay);
      setColor(bars[j - 1], COL.normal);
      setColor(bars[j], COL.normal);
      j--;
    }
  }
}

// Merge Sort
async function mergeSort(bars, l, r) {
  if (l >= r || abortRun) return;
  const m = Math.floor((l + r) / 2);
  await mergeSort(bars, l, m);
  await mergeSort(bars, m + 1, r);
  await merge(bars, l, m, r);
}
async function merge(bars, l, m, r) {
  const left = bars.slice(l, m + 1).map((b) => ({
    h: parseFloat(b.style.height),
    v: parseFloat(b.dataset.value),
  }));
  const right = bars.slice(m + 1, r + 1).map((b) => ({
    h: parseFloat(b.style.height),
    v: parseFloat(b.dataset.value),
  }));

  let i = 0,
    j = 0,
    k = l;

  setRangeColor(bars, l, r, COL.compare, true);
  await sleep(Math.min(240, delay * 0.3));

  while (i < left.length && j < right.length) {
    if (abortRun) return;
    incCompare();
    await waitIfPaused();
    await sleep(delay);
    setColor(bars[k], COL.swap, true);
    if (left[i].v <= right[j].v) {
      writeBar(bars[k], left[i].h, left[i].v);
      i++;
    } else {
      writeBar(bars[k], right[j].h, right[j].v);
      j++;
    }
    incSwap();
    await sleep(delay * 0.4);
    setColor(bars[k], COL.normal);
    k++;
  }

  while (i < left.length) {
    if (abortRun) return;
    writeBar(bars[k], left[i].h, left[i].v);
    i++;
    k++;
  }
  while (j < right.length) {
    if (abortRun) return;
    writeBar(bars[k], right[j].h, right[j].v);
    j++;
    k++;
  }

  setRangeColor(bars, l, r, COL.pass, true);
  await sleep(Math.min(260, delay * 0.35));
  setRangeColor(bars, l, r, COL.normal);
}

// Quick Sort
async function quickSort(bars, low, high) {
  if (low >= high || abortRun) return;
  const pi = await partition(bars, low, high);
  setColor(bars[pi], COL.pass, true);
  await quickSort(bars, low, pi - 1);
  await quickSort(bars, pi + 1, high);
}
async function partition(bars, low, high) {
  const pivotH = parseFloat(bars[high].style.height);
  const pivotV = parseFloat(bars[high].dataset.value);

  setColor(bars[high], COL.pivot, true);
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (abortRun) return j;
    setColor(bars[j], COL.compare, true);
    incCompare();
    await waitIfPaused();
    await sleep(delay);

    if (parseFloat(bars[j].style.height) < pivotH) {
      i++;
      setColor(bars[i], COL.swap, true);
      setColor(bars[j], COL.swap, true);
      swapBars(bars[i], bars[j]);
      incSwap();
      await sleep(delay * 0.5);
      setColor(bars[i], COL.normal);
      setColor(bars[j], COL.normal);
    } else {
      setColor(bars[j], COL.normal);
    }
  }

  swapBars(bars[i + 1], bars[high]);
  incSwap();
  setColor(bars[high], COL.normal);
  return i + 1;
}

// ================= INITIALIZE ================= //
sizeValue.textContent = arraySize.value;
setStatus("Waiting...");
resetCounters();
updateAlgoInfo();
generateBtn.click();
