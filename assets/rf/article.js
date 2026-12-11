/* Turns Ghost post content into the Realm First article layout. Safe to run more than once
   (the static export saves the transformed page and this runs again in the reader's browser). */
(function () {
  var prose = document.querySelector('.article-prose');
  if (!prose) return;
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  // 1. Quick answer: the first callout card at the top of the post moves into the rail.
  var qa = document.getElementById('quick-answer'), qaText = qa && qa.querySelector('.article-quick-answer__text');
  if (qa && qaText && !qaText.childNodes.length) {
    var first = prose.firstElementChild;
    if (first && first.classList.contains('kg-callout-card')) {
      var txt = first.querySelector('.kg-callout-text') || first;
      qaText.innerHTML = '<p>' + txt.innerHTML + '</p>';
      first.parentNode.removeChild(first);
      qa.hidden = false;
    }
  } else if (qa && qaText && qaText.childNodes.length) qa.hidden = false;
  // 2. Tables get the scrollable table wrapper.
  prose.querySelectorAll('table').forEach(function (t) {
    if (t.parentElement.classList.contains('article-table')) return;
    var w = document.createElement('div'); w.className = 'article-table'; w.setAttribute('role', 'region'); w.tabIndex = 0;
    var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    if (heads.length) w.setAttribute('aria-label', 'Table: ' + heads.join(', '));
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });
  // 3. Each h2 and the content after it becomes a guide section.
  if (!prose.querySelector(':scope > section.guide-section')) {
    var kids = Array.prototype.slice.call(prose.children), section = null, copy = null;
    kids.forEach(function (el) {
      if (el.tagName === 'H2') {
        if (!el.id) el.id = slug(el.textContent);
        section = document.createElement('section'); section.className = 'guide-section';
        var body = document.createElement('div'); body.className = 'guide-section__body';
        copy = document.createElement('div'); copy.className = 'guide-section__copy';
        body.appendChild(copy); prose.insertBefore(section, el); section.appendChild(el); section.appendChild(body);
        return;
      }
      if (section) {
        copy.appendChild(el);
        if (el.matches('figure.kg-image-card')) section.classList.add('guide-section--illustrated');
      }
    });
  }
  // 4. Section nav in the rail.
  var nav = document.querySelector('[data-guide-section-nav] .guide-section-nav__links');
  if (nav && !nav.children.length) {
    prose.querySelectorAll('section.guide-section > h2').forEach(function (h) {
      var a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; nav.appendChild(a);
    });
    if (!nav.children.length) nav.closest('[data-guide-section-nav]').hidden = true;
  }
  // 5. Copy link button.
  document.querySelectorAll('[data-copy-url]').forEach(function (b) {
    if (b.dataset.bound) return; b.dataset.bound = '1';
    b.addEventListener('click', function () {
      var st = b.closest('.share-bar').querySelector('.share-status'), url = location.href.split('#')[0];
      navigator.clipboard.writeText(url).then(function () { st.textContent = 'Link copied.'; }, function () { st.textContent = 'Copy failed. Use your browser address bar.'; });
    });
  });
})();
