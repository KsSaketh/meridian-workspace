// Meridian Labs Workspace — shared front-end helpers.
(function () {
  // Highlight the active top-nav item based on the current path.
  var path = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.navlinks a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href && href === path) { a.style.color = 'var(--ink)'; }
  });

  // Keep footer copyright year current.
  var year = String(new Date().getFullYear());
  document.querySelectorAll('.foot span').forEach(function (el) {
    el.textContent = el.textContent.replace(/\b20\d{2}\b/, year);
  });
})();
