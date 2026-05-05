const dz = document.getElementById("dropzone");
const fileInput = document.getElementById("file");
const browseBtn = document.getElementById("browse");
const modelSel = document.getElementById("model");
const result = document.getElementById("result");
const originalImg = document.getElementById("originalImg");
const resultImg = document.getElementById("resultImg");
const downloadBtn = document.getElementById("download");
const retryBtn = document.getElementById("retry");
const clearBtn = document.getElementById("clear");
const statusEl = document.getElementById("status");

let currentFile = null;
let lastResultUrl = null;
let lastOriginalUrl = null;

function setStatus(msg, isError = false) {
  statusEl.textContent = msg || "";
  statusEl.classList.toggle("error", !!isError);
}

function setBusy(busy) {
  dz.style.pointerEvents = busy ? "none" : "";
  for (const el of [downloadBtn, retryBtn, clearBtn]) {
    el.setAttribute("aria-disabled", busy ? "true" : "false");
  }
}

function resetAll() {
  currentFile = null;
  fileInput.value = "";
  if (lastResultUrl) URL.revokeObjectURL(lastResultUrl);
  if (lastOriginalUrl) URL.revokeObjectURL(lastOriginalUrl);
  lastResultUrl = null;
  lastOriginalUrl = null;
  result.classList.add("hidden");
  originalImg.removeAttribute("src");
  resultImg.removeAttribute("src");
  downloadBtn.removeAttribute("href");
  setStatus("");
  setBusy(false);
}

async function processFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    setStatus("Please choose an image file.", true);
    return;
  }

  currentFile = file;

  if (lastOriginalUrl) URL.revokeObjectURL(lastOriginalUrl);
  lastOriginalUrl = URL.createObjectURL(file);
  originalImg.src = lastOriginalUrl;

  result.classList.remove("hidden");
  resultImg.removeAttribute("src");
  setStatus("Removing background…");
  setBusy(true);

  const fd = new FormData();
  fd.append("image", file);
  fd.append("model", modelSel.value);

  try {
    const res = await fetch("/api/remove", { method: "POST", body: fd });
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    const blob = await res.blob();
    if (lastResultUrl) URL.revokeObjectURL(lastResultUrl);
    lastResultUrl = URL.createObjectURL(blob);
    resultImg.src = lastResultUrl;
    downloadBtn.href = lastResultUrl;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    downloadBtn.download = `${baseName}-nobg.png`;
    setStatus("Done.");
  } catch (err) {
    setStatus(`Error: ${err.message}`, true);
  } finally {
    setBusy(false);
  }
}

dz.addEventListener("click", () => fileInput.click());
browseBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  fileInput.click();
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) processFile(file);
});

retryBtn.addEventListener("click", () => {
  if (currentFile) processFile(currentFile);
});

clearBtn.addEventListener("click", resetAll);

["dragenter", "dragover"].forEach((ev) =>
  dz.addEventListener(ev, (e) => {
    e.preventDefault();
    dz.classList.add("dragging");
  })
);
["dragleave", "drop"].forEach((ev) =>
  dz.addEventListener(ev, (e) => {
    e.preventDefault();
    dz.classList.remove("dragging");
  })
);

dz.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
});

document.addEventListener("paste", (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) =>
    i.type.startsWith("image/")
  );
  if (item) processFile(item.getAsFile());
});
