/* Realm First theme: builds the header mega menu and footer columns from Ghost's
   Navigation settings. Label conventions (set in Ghost Admin > Settings > Navigation):
     "Group / Label"                 item inside a dropdown group
     "Group / Section / Label"       item inside a titled section of a group
     "Group / > Label"               link in the group's bottom link row
     "Label — note"                  small note under the label (e.g. "Levels 1–12")
     "Label [img:/path/icon.webp]"   icon shown left of the label
     "Label [color:#c69b6d]"         accent colour for the entry
     plain "Label"                   top-level link
   Secondary navigation uses "Column / Label" for footer columns and "Legal / Label" for the fine print row.
   Shared by the browser (live Ghost) and the static exporter (Node). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RFNav = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var CHEV = '<svg aria-hidden="true" class="companion-nav-group__chevron" viewBox="0 0 12 12"><path d="M2.5 4.5 6 8l3.5-3.5"></path></svg>';
  var HOME = '<a aria-label="Home" class="companion-nav-home" href="/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z"></path></svg></a>';
  function parse(label) {
    var o = { icon: '', color: '', note: '' };
    label = label.replace(/\s*\[img:([^\]]+)\]/i, function (_, u) { o.icon = u.trim(); return ''; });
    label = label.replace(/\s*\[color:([^\]]+)\]/i, function (_, c) { o.color = c.trim(); return ''; });
    var parts = label.split(' / ').map(function (p) { return p.trim(); });
    var last = parts.pop();
    var m = last.split(/\s+—\s+/);
    o.label = m[0]; if (m.length > 1) o.note = m.slice(1).join(' — ');
    o.group = parts[0] || ''; o.section = parts[1] || '';
    o.isLink = /^>\s*/.test(o.label); o.label = o.label.replace(/^>\s*/, '');
    return o;
  }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function entry(it) {
    var st = it.color ? ' style="--entry-color: ' + esc(it.color) + '"' : '';
    var img = it.icon ? '<img alt="" class="companion-nav-entry__icon" decoding="async" height="28" loading="lazy" src="' + esc(it.icon) + '" width="28">' : '';
    var note = it.note ? '<span class="companion-nav-entry__note">' + esc(it.note) + '</span>' : '';
    return '<li><a class="companion-nav-entry" href="' + esc(it.url) + '"' + st + '>' + img + '<span class="companion-nav-entry__copy"><span class="companion-nav-entry__label">' + esc(it.label) + '</span>' + note + '</span></a></li>';
  }
  function header(items) {
    var order = [], groups = {}, out = [HOME];
    items.forEach(function (raw) {
      var it = parse(raw.label); it.url = raw.url;
      if (!it.group) { order.push({ top: it }); return; }
      if (!groups[it.group]) { groups[it.group] = { name: it.group, sections: [], secMap: {}, links: [] }; order.push({ g: groups[it.group] }); }
      var g = groups[it.group];
      if (it.isLink) { g.links.push(it); return; }
      var key = it.section || '';
      if (!(key in g.secMap)) { g.secMap[key] = { title: key, items: [] }; g.sections.push(g.secMap[key]); }
      g.secMap[key].items.push(it);
    });
    var gcount = order.filter(function (o) { return o.g; }).length, gi = 0;
    order.forEach(function (o) {
      if (o.top) { out.push('<a class="companion-nav-top" href="' + esc(o.top.url) + '">' + esc(o.top.label) + '</a>'); return; }
      var g = o.g; gi++;
      var all = [].concat.apply([], g.sections.map(function (s) { return s.items; }));
      var hasIcon = all.some(function (i) { return i.icon; }), hasNote = all.some(function (i) { return i.note; });
      var titled = g.sections.some(function (s) { return s.title; });
      var kind = titled ? 'tools' : hasIcon ? 'classes' : hasNote ? 'levels' : 'list';
      var align = gi > gcount - 3 ? ' data-align="end"' : '';
      var h = '<details class="companion-nav-group"' + align + ' data-kind="' + kind + '" data-group="' + slug(g.name) + '"><summary><span>' + esc(g.name) + '</span>' + CHEV + '</summary><div class="companion-nav-group__menu">';
      g.sections.forEach(function (s) {
        h += '<div class="companion-nav-section">' + (s.title ? '<p class="companion-nav-section__title">' + esc(s.title) + '</p>' : '') + '<ul class="companion-nav-section__list" role="list">' + s.items.map(entry).join('') + '</ul></div>';
      });
      if (g.links.length) h += '<div class="companion-nav-group__links">' + g.links.map(function (l) { return '<a href="' + esc(l.url) + '"><span>' + esc(l.label) + '</span><span aria-hidden="true">→</span></a>'; }).join('') + '</div>';
      out.push(h + '</div></details>');
    });
    return out.join('');
  }
  function footer(items) {
    var cols = [], map = {}, legal = [];
    items.forEach(function (raw) {
      var it = parse(raw.label); it.url = raw.url;
      if (/^legal$/i.test(it.group)) { legal.push(it); return; }
      var k = it.group || 'Links';
      if (!map[k]) { map[k] = { name: k, items: [] }; cols.push(map[k]); }
      map[k].items.push(it);
    });
    var cHtml = cols.map(function (c) {
      var id = 'footer-' + slug(c.name);
      return '<nav aria-labelledby="' + id + '" class="companion-footer__col"><h2 class="companion-footer__heading" id="' + id + '">' + esc(c.name) + '</h2><ul>' + c.items.map(function (i) { return '<li><a href="' + esc(i.url) + '">' + esc(i.label) + '</a></li>'; }).join('') + '</ul></nav>';
    }).join('');
    var lHtml = legal.map(function (i) { return '<a href="' + esc(i.url) + '">' + esc(i.label) + '</a>'; }).join('');
    return { columns: cHtml, legal: lHtml };
  }
  function readList(el) {
    return Array.prototype.map.call(el.querySelectorAll('a'), function (a) { return { label: a.getAttribute('data-label') || a.textContent, url: a.getAttribute('href') }; });
  }
  function hydrate(doc) {
    Array.prototype.forEach.call(doc.querySelectorAll('.companion-brand__name, .companion-masthead__title'), function (el) { if (!el.querySelector('i') && /!$/.test(el.textContent)) el.innerHTML = esc(el.textContent.slice(0, -1)) + '<i>!</i>'; });
    var src = doc.querySelector('[data-rf-nav-source="primary"]'), nav = doc.getElementById('site-navigation');
    if (src && nav && !nav.querySelector('.companion-nav-group')) { nav.innerHTML = header(readList(src)); src.parentNode.removeChild(src); }
    var fsrc = doc.querySelector('[data-rf-nav-source="secondary"]');
    if (fsrc) {
      var f = footer(readList(fsrc)), cols = doc.querySelector('[data-rf-footer-cols]'), fine = doc.querySelector('[data-rf-footer-legal]');
      if (cols) cols.outerHTML = f.columns; if (fine) fine.innerHTML = f.legal; fsrc.parentNode.removeChild(fsrc);
    }
  }
  return { parse: parse, header: header, footer: footer, hydrate: hydrate };
});
if (typeof document !== 'undefined') RFNav.hydrate(document);
