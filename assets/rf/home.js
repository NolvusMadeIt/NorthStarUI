/* Roadmap: the first step that is not marked #done becomes the "next" step. Countdown to the launch time set in the theme settings. */
(function () {
  document.querySelectorAll('[data-road-steps]').forEach(function (list) {
    var found = false;
    list.querySelectorAll('.road-step').forEach(function (step) {
      if (step.dataset.state === 'past') return;
      step.dataset.state = found ? 'upcoming' : 'next';
      found = true;
    });
  });
  document.querySelectorAll('[data-rf-countdown]').forEach(function (box) {
    var target = Date.parse(box.getAttribute('data-rf-countdown'));
    var label = box.querySelector('.forever-countdown__label'), out = box.querySelector('.forever-countdown__date');
    if (isNaN(target)) { out.textContent = ''; return; }
    var local = new Date(target).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function tick() {
      var ms = target - Date.now();
      if (ms <= 0) { label.textContent = box.getAttribute('data-after'); out.textContent = 'Launched ' + local; return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      label.textContent = box.getAttribute('data-before');
      out.textContent = (d ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's · ' + local;
      setTimeout(tick, 1000);
    }
    tick();
  });
})();
