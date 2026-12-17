import test from "node:test";
import assert from "node:assert/strict";
import {cleanLink, collectTabs, createExport, matches} from "../popup/notebook.mjs";

const at = new Date("2026-12-17T06:11:28Z");
const tabs = collectTabs([
  {id:1,title:"First [sample]",url:"https://u:p@example.test/p?a=1&b=2#anchor"},
  {id:2,title:"Other",url:"http://example.test/other"},
  {id:3,title:"Local",url:"file:///tmp/my-file.txt"},
  {id:4,title:"Private",url:"https://example.test/private",incognito:true},
  {id:5,title:"Blank",url:"about:blank"},
]);

test("only HTTP(S) tabs, initially unselected, strip URL credentials", () => {
  assert.deepEqual(tabs.map(tab => [tab.id,tab.selected]),[[1,false],[2,false]]);
  assert.equal(tabs[0].url,"https://example.test/p?a=1&b=2#anchor");
  assert.equal(createExport(tabs,"md",true,at),null);
});

test("filters behave literally", () => {
  assert.equal(matches(tabs[0],"  [SaMpLe]"),true);
  assert.equal(matches(tabs[0],".*"),false);
  assert.equal(matches(tabs[1],"EXAMPLE.TEST/OTHER"),true);
});

test("drops parameters and hash by default in both formats", () => {
  const rows = [{...tabs[0],selected:true,note:"Reference, not a result."},tabs[1]];
  const md = createExport(rows,"md",true,at);
  assert.equal(md.filename,"lilium-sources-2026-12-17T06-11-28Z.md");
  assert.ok(md.content.includes("First " + String.fromCharCode(92) + "[sample" + String.fromCharCode(92) + "]"));
  assert.match(md.content,/<https:\/\/example\.test\/p>/);
  const json = createExport(rows,"json",true,at);
  assert.equal(json.filename,"lilium-sources-2026-12-17T06-11-28Z.json");
  assert.deepEqual(JSON.parse(json.content),{schemaVersion:1,createdAt:at.toISOString(),sources:[{title:"First [sample]",url:"https://example.test/p",note:"Reference, not a result."}]});
});

test("preserves keep-details choice without leaking credentials", () => {
  assert.equal(cleanLink("https://u:p@example.test/?a=1#b",false),"https://example.test/?a=1#b");
});

test("Markdown treats HTML and image syntax as data", () => {
  const {content} = createExport([{selected:true,title:"one\n#more",url:"https://example.test/?q=x&x=y",note:"![alt](https://foo.test)" }],"md",false,at);
  assert.ok(content.includes("one \\#more"));
  assert.ok(content.includes("\\!\\[alt\\]"));
  assert.ok(content.includes("q=x&amp;x=y"));
  assert.equal(cleanLink("javascript:alert(1)"),"");
});

test("fallback title, duplicate tab titles, malformed source URLs", () => {
  const rows = collectTabs([{id:1,url:"xyz"},{id:2,url:"https://example.test",title:" "},{id:3,url:"https://example.test/path",title:"example.test"}]);
  assert.deepEqual(rows.map(row => row.title),["example.test","example.test"]);
  assert.equal(rows.length,2);
});
