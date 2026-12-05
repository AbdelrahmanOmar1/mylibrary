// Main file: keeps the data and connects buttons to actions.
import * as db from "./db.js";
import { shrink } from "./image.js";
import * as ui from "./ui.js";
import { $ } from "./ui.js";

let books = [], filter = "All", cats = [];

async function refresh() {
  books = (await db.getAll()).sort((a, b) => b.id - a.id);
  draw();
}
function draw() {
  cats = ui.renderList(books, filter, $("#q").value);
  if (filter !== "All" && !cats.includes(filter)) { filter = "All"; draw(); }
}
const newBook = () => ({ id: Date.now(), title: "", author: "", cat: "", shelf: "", brief: "", img: "" });

function pickPhoto() {
  return new Promise(resolve => {
    const fi = $("#fi");
    fi.onchange = async e => { const f = e.target.files[0]; e.target.value = ""; resolve(f ? await shrink(f) : ""); };
    fi.click();
  });
}
function editBook(b, isNew) {
  ui.showForm({ ...b }, cats, {
    isNew, pickPhoto,
    onSave: async saved => { await db.save(saved); ui.closeSheet(); refresh(); }
  });
}
function openBook(id) {
  const b = books.find(x => x.id === id);
  if (!b) return;
  ui.showBook(b, {
    onEdit: () => editBook(b, false),
    onDelete: async () => { await db.remove(b.id); ui.closeSheet(); refresh(); }
  });
}
async function addMany(files) {
  if (!files.length) return;
  $("#cnt").textContent = `Adding ${files.length} photos…`;
  let i = 0;
  for (const f of files) {
    await db.save({ ...newBook(), id: Date.now() + i++, title: f.name.replace(/\.[^.]+$/, "") || "Untitled", cat: "Unsorted", img: await shrink(f) });
  }
  refresh();
}
function exportBackup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(books)], { type: "application/json" }));
  a.download = "my-library-backup.json";
  a.click();
}
async function importBackup(file) {
  try {
    for (const b of JSON.parse(await file.text())) if (b && b.id && b.title) await db.save(b);
    ui.closeSheet(); refresh();
  } catch (_) { /* not a valid backup file */ }
}

$("#q").oninput = draw;
$("#chips").onclick = e => { const c = e.target.closest(".chip"); if (c) { filter = c.dataset.c; draw(); } };
$("#grid").onclick = e => { const c = e.target.closest(".bk"); if (c) openBook(+c.dataset.id); };
$("#ov").onclick = e => { if (e.target.id === "ov") ui.closeSheet(); };
$("#one").onclick = () => editBook(newBook(), true);
$("#many").onclick = () => $("#fm").click();
$("#fm").onchange = async e => { const fs = [...e.target.files]; e.target.value = ""; await addMany(fs); };
$("#bkp").onclick = () => ui.showBackup({ onExport: exportBackup, onImport: () => $("#fr").click() });
$("#fr").onchange = e => { importBackup(e.target.files[0]); e.target.value = ""; };

db.init().then(refresh).catch(() => { $("#grid").innerHTML = '<div class="empty">Storage is blocked in this browser.</div>'; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
