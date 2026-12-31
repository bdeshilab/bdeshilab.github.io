/* Turns the shared publication list (kept with the personal website) into the paper cards of this page.
   Used by index.html, and by refresh-backup.js to write the built-in copy. */
(function (root) {
    'use strict';
    var TYPES = { 'published-journal': ['journal', 'Journal'], 'accepted-journal': ['accepted', 'Accepted'], 'book-chapter': ['chapter', 'Book chapter'], 'conference': ['conference', 'Conference'] };
    var ORDER = Object.keys(TYPES);
    /* only for a paper that has no labTopics in the list */
    var GUESS = { safety: /safety|crash|injur|risky|collision/i, transit: /transit|\bbus|metro|\brail|public transport|mobility-as-a-service/i, energy: /electric|energy|hydrogen|micromobility|emission|vehicle-to-grid|\bEVs?\b/i, ai: /learning|\bAI\b|artificial intelligence|language model|intelligent transport|autonomous|\bITS\b/i };
    function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function topics(p) {
        if (Array.isArray(p.labTopics)) return p.labTopics;
        var text = p.title + ' ' + (p.topics || []).join(' ');
        return Object.keys(GUESS).filter(function (k) { return GUESS[k].test(text); });
    }
    function authors(p) {
        var a = String(p.authors || '').replace(/\*/g, '').split(';').map(function (x) { return esc(x.trim()).replace(/^Hassan, M\.$/, '<b>Hassan, M.</b>'); }).filter(Boolean);
        return a.length > 1 ? a.slice(0, -1).join(', ') + ', &amp; ' + a[a.length - 1] : a[0] || '';
    }
    function venue(p) {
        var v = p.venue || '', d = p.details || '', type = p.category;
        if (type === 'accepted-journal') return v + '. Accepted for publication.';
        if (type === 'published-journal') return v + (d ? (/^\d/.test(d) ? ', ' : '. ') + d.replace(/(\d)–(\d)/g, '$1 to $2') : '') + '.';
        var m = /^(?:(.*), )?pp\. ([^–-]+)[–-]([^,]+), (.+)$/.exec(d), pages = m && 'pp. ' + m[2] + ' to ' + m[3];
        if (type === 'book-chapter') return 'In ' + (p.editors ? p.editors + ' (Eds.), ' : '') + v + (m ? ' (' + (m[1] ? m[1] + ', ' : '') + pages + '). ' + m[4] : d ? ', ' + d : '') + '.';
        return 'In ' + (/^Proceedings/.test(v) ? '' : 'Proceedings of the ') + v + (m ? (m[1] ? ', ' + m[1] : '') + ' (' + pages + '). ' + m[4] : d ? ', ' + d : '') + '.';
    }
    function card(p) {
        var t = TYPES[p.category], doi = p.doi ? 'https://doi.org/' + p.doi : '', link = p.url || doi;
        if (!/^https:\/\//.test(link) || t[0] === 'accepted') link = '';
        return '<article class="pub" data-t="' + t[0] + '" data-c="' + esc(topics(p).join(' ')) + '" data-ve="' + esc(p.venue) + '"' + (doi && t[0] !== 'accepted' ? ' data-doi="' + esc(doi) + '"' : '') + '><div class="pmeta"><span class="yr">' + esc(p.year) + '</span><span class="ty ty-' + t[0] + '">' + t[1] + '</span></div><div class="pbody"><h4>' + esc(p.title) + (p.labPaper ? '<span class="badge">Lab paper</span>' : '') + '</h4><p class="au">' + authors(p) + '</p><p class="ve">' + esc(venue(p)) + '</p></div>' +
            (link ? '<a class="doi" href="' + esc(link) + '" target="_blank" rel="noopener">' + (p.url ? 'Article' : 'DOI') + '</a>' : t[0] === 'accepted' ? '<span class="doi soon">In press</span>' : '') + '</article>';
    }
    /* journals first, then accepted, chapters and conferences; newest first; '' when the list cannot be used */
    function html(data) {
        var list = data && Array.isArray(data.publications) ? data.publications.filter(function (p) { return p && p.title && TYPES[p.category]; }) : [];
        return list.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return ORDER.indexOf(a[0].category) - ORDER.indexOf(b[0].category) || b[0].year - a[0].year || a[1] - b[1]; }).map(function (x) { return card(x[0]); }).join('\n');
    }
    if (typeof module !== 'undefined' && module.exports) module.exports = { html: html }; else root.LabPapers = { html: html };
})(this);
