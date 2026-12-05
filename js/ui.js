// Everything that draws on the screen. No database code here.
import { DEFAULT_CATEGORIES } from "./config.js";

export const $ = s => document.querySelector(s);
export const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const catOf = b => b.cat || "Unsorted";

export function openSheet(html) { $("#sh").innerHTML = html; $("#ov").style.display = "flex"; }
export function closeSheet() { $("#ov").style.display = "none"; }

export function renderList(books, filter, query) {
  const cats = [...new Set(books.map(catOf))].sort();
  $("#cnt").textContent = `${books.length} book${books.length === 1 ? "" : "s"} · ${cats.length} categor${cats.length === 1 ? "y" : "ies"}`;
  $("#chips").innerHTML = ["All", ...cats].map(c => {
    const n = c === "All" ? books.length : books.filter(b => catOf(b) === c).length;
    return `<button class="chip ${c === filter ? "on" : ""}" data-c="${esc(c)}">${esc(c)} (${n})</button>`;
  }).join("");
  const q = query.trim().toLowerCase();
  const list = books.filter(b => (filter === "All" || catOf(b) === filter) &&
    (!q || [b.title, b.author, b.shelf, b.cat].join(" ").toLowerCase().includes(q)));
  $("#grid").innerHTML = list.length
    ? list.map(b => `<div class="bk" data-id="${b.id}"><img src="${b.img || ""}" alt=""><div><b dir="auto">${esc(b.title)}</b><span dir="auto">${esc(b.author) || "—"}</span></div></div>`).join("")
    : `<div class="empty" style="grid-column:1/-1">${books.length ? "No books match." : "Your library is empty.<br>Tap “Add book” or “Many” to start."}</div>`;
  return cats;
}

export function showBook(b, { onEdit, onDelete }) {
  openSheet(`<img class="big" src="${b.img || ""}" alt=""><h2 dir="auto" style="margin:12px 0 2px">${esc(b.title)}</h2>
  <div class="sub" dir="auto">${esc(b.author) || "Unknown author"} · ${esc(catOf(b))}${b.shelf ? " · 📍 " + esc(b.shelf) : ""}</div>
  <p class="br" dir="auto">${esc(b.brief) || "<span class='sub'>No summary yet.</span>"}</p>
  <div class="row"><button class="g" id="x">Close</button><button id="ed">Edit</button><button class="d" id="dl">Delete</button></div>`);
  $("#x").onclick = closeSheet;
  $("#ed").onclick = onEdit;
  $("#dl").onclick = () => {
    $("#dl").textContent = "Tap again to confirm";
    $("#dl").onclick = onDelete;
  };
}

export function showForm(b, existingCats, { isNew, pickPhoto, onSave }) {
  const all = [...new Set([...DEFAULT_CATEGORIES, ...existingCats.filter(c => c !== "Unsorted")])];
  openSheet(`<h2 style="margin:0">${isNew ? "New book" : "Edit book"}</h2>
  <label>Cover photo</label><img class="big" id="pv" src="${b.img || ""}" ${b.img ? "" : "hidden"} alt=""><button class="g" id="pk" style="width:100%;margin-top:6px">📷 Take / choose photo</button>
  <label>Title</label><input id="t" dir="auto" value="${esc(b.title)}">
  <label>Author</label><input id="a" dir="auto" value="${esc(b.author)}">
  <label>Category</label><input id="c" list="cl" value="${esc(b.cat)}" placeholder="Pick or type a new one"><datalist id="cl">${all.map(c => `<option value="${esc(c)}">`).join("")}</datalist>
  <label>Shelf / location (optional)</label><input id="s" dir="auto" value="${esc(b.shelf)}" placeholder="e.g. Room 1 · Shelf 3">
  <label>Quick brief</label><textarea id="br" dir="auto">${esc(b.brief)}</textarea>
  <div class="row"><button class="g" id="x">Cancel</button><button id="sv">Save</button></div>`);
  $("#x").onclick = closeSheet;
  $("#pk").onclick = async () => { const img = await pickPhoto(); if (img) { b.img = img; $("#pv").src = img; $("#pv").hidden = false; } };
  $("#sv").onclick = () => {
    const title = $("#t").value.trim();
    if (!title) return $("#t").focus();
    onSave({ ...b, title, author: $("#a").value.trim(), cat: $("#c").value.trim(), shelf: $("#s").value.trim(), brief: $("#br").value.trim() });
  };
}

export function showBackup({ onExport, onImport }) {
  openSheet(`<h2 style="margin:0">Backup</h2><p class="sub">Your books live only in this browser. Save a backup file now and then (or before changing phones).</p>
  <div class="row"><button id="ex">⬇ Export backup</button><button class="g" id="im">⬆ Import backup</button></div><div class="row"><button class="g" id="x">Close</button></div>`);
  $("#x").onclick = closeSheet; $("#ex").onclick = onExport; $("#im").onclick = onImport;
}
