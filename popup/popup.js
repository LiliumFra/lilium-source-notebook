import {cleanLink, collectTabs, createExport, matches} from "./notebook.mjs";

const get = id => document.getElementById(id);
const filter = get("filter");
const list = get("sources");
const select = get("select");
const clear = get("clear");
const format = get("format");
const strip = get("strip");
const save = get("save");
const status = get("status");
const openedAt = new Date();
let rows = [];

function update() {
  const selected = rows.filter(row => row.selected).length;
  get("count").textContent = `${selected} selected`;
  select.disabled = !rows.some(row => !row.selected && matches(row,filter.value));
  clear.disabled = !selected;
  save.disabled = !selected;
  if (get("preview-box").open) {
    get("preview").textContent = createExport(rows,format.value,strip.checked,openedAt)?.content || "Select a source to preview your export.";
  }
}

function element(tag, value, className) {
  const item = document.createElement(tag);
  if (value) item.textContent = value;
  if (className) item.className = className;
  return item;
}

function render() {
  const visible = rows.filter(row => matches(row,filter.value));
  list.replaceChildren();
  get("empty").hidden = Boolean(visible.length);
  for (const row of visible) {
    const item = element("li");
    const label = element("label",null,"source");
    const checkbox = element("input");
    checkbox.type = "checkbox";
    checkbox.checked = row.selected;
    label.append(checkbox,element("span",row.title,"title"));
    const address = element("p",cleanLink(row.url,strip.checked),"address");
    const noteLabel = element("label","Why keep this source?","field");
    noteLabel.hidden = !row.selected;
    const note = element("textarea");
    note.value = row.note;
    note.maxLength = 1000;
    note.rows = 2;
    note.placeholder = "Optional note";
    noteLabel.append(note);
    checkbox.addEventListener("change",() => {
      row.selected = checkbox.checked;
      noteLabel.hidden = !row.selected;
      update();
    });
    note.addEventListener("input",() => {
      row.note = note.value;
      update();
    });
    item.append(label,address,noteLabel);
    list.append(item);
  }
  update();
}

filter.addEventListener("input",render);
select.addEventListener("click",() => {
  for (const row of rows) if (matches(row,filter.value)) row.selected = true;
  render();
});
clear.addEventListener("click",() => {
  for (const row of rows) row.selected = false;
  render();
});
strip.addEventListener("change",render);
format.addEventListener("change",update);
get("preview-box").addEventListener("toggle",update);
save.addEventListener("click",() => {
  const exported = createExport(rows,format.value,strip.checked,openedAt);
  if (!exported) return;
  const link = element("a");
  const objectUrl = URL.createObjectURL(new Blob([exported.content],{type: exported.mime+";charset=utf-8"}));
  link.href = objectUrl;
  link.download = exported.filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl),30000);
  status.textContent = "Download requested. Check Firefox Downloads.";
});

try {
  rows = collectTabs(await browser.tabs.query({currentWindow:true}));
  filter.disabled = !rows.length;
  render();
} catch {
  status.textContent = "Couldn't read this window's tabs. Close the popup and try again.";
}
