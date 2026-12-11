/* Guide library filter: search box and category select filter the cards on the page. */
(function () {
  var form = document.querySelector('[data-guide-filter-form]'); if (!form) return;
  var q = form.querySelector('[data-guide-query]'), cat = form.querySelector('[data-guide-category]'),
      items = Array.prototype.slice.call(document.querySelectorAll('[data-guide-entry]')),
      count = document.querySelector('[data-guide-count]'), empty = document.querySelector('[data-guide-empty]');
  function run() {
    var term = q.value.trim().toLowerCase(), c = cat.value, shown = 0;
    items.forEach(function (li) {
      var ok = (!term || li.dataset.guideSearch.toLowerCase().indexOf(term) > -1) && (!c || (' ' + li.dataset.guideCategory + ' ').indexOf(' ' + c + ' ') > -1);
      li.hidden = !ok; if (ok) shown++;
    });
    count.textContent = shown + (shown === 1 ? ' entry' : ' entries');
    empty.hidden = shown !== 0;
  }
  var p = new URLSearchParams(location.search); if (p.get('q')) q.value = p.get('q'); if (p.get('category')) cat.value = p.get('category');
  q.addEventListener('input', run); cat.addEventListener('change', run); form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  document.querySelectorAll('[data-guide-clear]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); q.value = ''; cat.value = ''; run(); }); });
  run();
})();
