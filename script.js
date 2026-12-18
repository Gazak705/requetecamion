const form = document.querySelector("#nouvelle-requete");
const tbody = document.querySelector("tbody");
const storageKey = "requetes";
const removedKey = "requetes-retirees";

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function readList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function sampleKey(camion, requete, date) {
  return `${camion}|${requete}|${date}`;
}

function finishButton(label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "done";
  button.textContent = "X";
  button.setAttribute("aria-label", `Terminer : ${label}`);
  return button;
}

function removeSample(row) {
  const cells = [...row.children];
  const key = sampleKey(cells[0].textContent, cells[1].textContent, cells[2].textContent);
  const removed = new Set(readList(removedKey));
  removed.add(key);
  localStorage.setItem(removedKey, JSON.stringify([...removed]));
  row.remove();
}

function removeSaved(row, id) {
  localStorage.setItem(
    storageKey,
    JSON.stringify(readList(storageKey).filter((entry) => entry.id !== id)),
  );
  row.remove();
}

function bindSampleRow(row) {
  const cells = [...row.children];
  const key = sampleKey(cells[0].textContent, cells[1].textContent, cells[2].textContent);
  if (readList(removedKey).includes(key)) {
    row.remove();
    return;
  }
  const button = row.querySelector("button.done");
  button.setAttribute("aria-label", `Terminer : ${cells[1].textContent}`);
  button.addEventListener("click", () => removeSample(row));
}

function addRow(entry) {
  const row = document.createElement("tr");
  [entry.camion, entry.requete, formatDate(entry.date)].forEach((value) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  });

  const action = document.createElement("td");
  action.className = "done";
  const button = finishButton(entry.requete);
  button.addEventListener("click", () => removeSaved(row, entry.id));
  action.append(button);
  row.append(action);
  tbody.append(row);
}

[...tbody.querySelectorAll("tr")].forEach(bindSampleRow);

const saved = readList(storageKey);
const needsIds = saved.some((entry) => !entry.id);
saved.forEach((entry) => {
  if (!entry.id) entry.id = crypto.randomUUID();
});
if (needsIds) localStorage.setItem(storageKey, JSON.stringify(saved));
saved.forEach(addRow);

form.date.valueAsDate = new Date();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const entry = {
    id: crypto.randomUUID(),
    camion: form.camion.value.trim(),
    requete: form.requete.value.trim(),
    date: form.date.value,
  };
  if (!entry.camion || !entry.requete || !entry.date) return;

  addRow(entry);
  localStorage.setItem(storageKey, JSON.stringify([...readList(storageKey), entry]));
  form.reset();
  form.date.valueAsDate = new Date();
  form.camion.focus();
});
