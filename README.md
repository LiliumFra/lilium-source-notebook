# Lilium Source Notebook

Capture the useful sources from a Firefox window, not a dump of every open tab. Pick individual web tabs, add a note that explains why each matters, inspect the exact output, then save a dated Markdown or JSON notebook.

## Use

1. Open the toolbar popup. It lists HTTP(S) tabs from the current window without preselecting any.
2. Filter by title or address to find a source. **Select visible** only selects the displayed results; changing the filter doesn't clear prior selections or notes.
3. Check each source you want. Add a note, choose a format, and open **Preview exact export** before saving.
4. Save before closing the popup. No draft is retained.

## Privacy

The sole requested permission is access to browser tabs, for reading the title and URL of the tabs in the current window. Private windows are excluded. There are no host permissions, background scripts, analytics, servers, remote assets, or persistent settings. Files are generated locally. Usernames and passwords in URLs are always removed, and query strings and fragments are removed by default. Titles, notes and paths may still contain sensitive information; inspect the preview before sharing a file.

## Development and Mozilla review

Firefox desktop 140 or later. No build dependencies, generated JavaScript, minification or remote modules. Run `node --test tests/*.test.mjs` from this directory. To load the extension temporarily, open Firefox's `about:debugging`, choose **This Firefox → Load Temporary Add-on**, and select `manifest.json`. To test, open two different web pages in the same window, add a note to one, filter out the selected page and verify it remains in the export. Switch between Markdown and JSON and confirm both downloaded files match their previews. The upload ZIP contains identical human-readable runtime files and the license. Its root is `manifest.json`.

## Origin and license

Independent fork of **[Export Tabs URLs](https://github.com/alct/export-tabs-urls)** by alct and contributors, based on `f8979d5383ff4d8ad99065ead5d79e9af1d913ba`. Keeps the upstream project history and its local Blob-download approach; replaces the bulk exporter with an explicit per-source selection, inline notes and a preview-first workflow. There is no affiliation with the original project.

Redistributed under [GNU GPL version 3](LICENSE). Fork adaptation by Lilium Labs.
