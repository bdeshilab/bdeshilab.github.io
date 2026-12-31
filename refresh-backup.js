/* Writes the shared publication list into index.html as the built-in copy, for visitors who cannot reach the shared list.
   Run: node refresh-backup.js [path or address of publications.json] */
const fs = require('fs'), papers = require('./papers.js');
(async () => {
    const page = fs.readFileSync('index.html', 'utf8'), at = /(<div[^>]*id="publist"[^>]*data-source="([^"]+)"[^>]*>\n)[\s\S]*?(\n<!-- end of papers -->)/, from = process.argv[2] || at.exec(page)[2];
    const data = JSON.parse(/^https:/.test(from) ? await (await fetch(from)).text() : fs.readFileSync(from, 'utf8')), html = papers.html(data);
    if (!html) throw new Error('The list is empty, so nothing was changed.');
    if (!at.test(page)) throw new Error('The place for the papers was not found in index.html.');
    fs.writeFileSync('index.html', page.replace(at, (_, start, __, end) => start + html + end));
    console.log('Papers written: ' + (html.split('<article ').length - 1));
})();
