/* Writes the shared publication list into index.html as the built-in copy, for visitors who cannot reach the shared list.
   GitHub runs it every day (.github/workflows/refresh-saved-papers.yml).
   By hand: node refresh-backup.js [path or https address of publications.json] */
const fs = require('fs'), papers = require('./papers.js');
const count = html => html.split('<article ').length - 1;
(async () => {
    const page = fs.readFileSync('index.html', 'utf8'), at = /(<div[^>]*id="publist"[^>]*data-source="([^"]+)"[^>]*>\n)([\s\S]*?)(\n<!-- end of papers -->)/, found = at.exec(page);
    if (!found) throw new Error('The place for the papers was not found in index.html.');
    const from = process.argv[2] || found[2];
    let text;
    if (/^https:/.test(from)) {
        const r = await fetch(from, { signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw new Error('The shared list answered ' + r.status + '.');
        text = await r.text();
    } else text = fs.readFileSync(from, 'utf8');
    const html = papers.html(JSON.parse(text)), before = count(found[3]), now = count(html);
    /* a list that suddenly loses many papers is more likely broken than correct */
    if (!now || now < before - 5) throw new Error('The shared list has ' + now + ' papers but the saved copy has ' + before + ', so nothing was changed.');
    if (html !== found[3]) fs.writeFileSync('index.html', page.replace(at, (_, start, source, old, end) => start + html + end));
    console.log('Saved papers: ' + before + ' before, ' + now + ' now' + (html === found[3] ? ' (no change).' : '.'));
})().catch(e => { console.error(e.message); process.exit(1); });
