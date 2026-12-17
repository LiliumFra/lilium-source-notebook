export function collectTabs(tabs) {
  const rows = [];
  for (const tab of tabs) {
    if (tab.incognito || !Number.isInteger(tab.id) || !tab.url) continue;
    const url = cleanLink(tab.url, false);
    if (!url) continue;
    rows.push({id: tab.id, title: tab.title?.trim() || new URL(url).hostname, url, selected: false, note: ""});
  }
  return rows;
}

export function cleanLink(value, stripDetails = true) {
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol)) return "";
    url.username = "";
    url.password = "";
    if (stripDetails) {
      url.search = "";
      url.hash = "";
    }
    return url.href;
  } catch {
    return "";
  }
}

export function matches(row, term) {
  return `${row.title} ${row.url}`.toLowerCase().includes(term.trim().toLowerCase());
}

function markdownText(value) {
  return value.replace(/[^\S ]+/gu, " ").trim().replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/gu, "\\$&");
}

export function createExport(rows, format, stripDetails, at = new Date()) {
  if (!["md", "json"].includes(format)) throw new Error("Unknown format");
  const createdAt = at.toISOString();
  const sources = rows.filter(row => row.selected).map(row => ({
    title: row.title,
    url: cleanLink(row.url, stripDetails),
    note: row.note.trim(),
  })).filter(row => row.url);
  if (!sources.length) return null;
  const filename = `lilium-sources-${createdAt.slice(0,19).replace(/:/g,"-")}Z.${format}`;
  if (format === "json") {
    return {filename, mime: "application/json", content: JSON.stringify({schemaVersion: 1, createdAt, sources}, null, 2) + "\n"};
  }
  const parts = sources.map(row => {
    const link = row.url.replace(/[<>\\]/g, char => encodeURIComponent(char)).replace(/&/g, "&amp;");
    return `## ${markdownText(row.title)}\n\n<${link}>${row.note ? "\n\n" + markdownText(row.note) : ""}`;
  });
  return {filename, mime: "text/markdown", content: "# Source notebook\n\nExported (UTC): " + createdAt + "\n\n" + parts.join("\n\n") + "\n"};
}
