// Pick the theme before first paint so there's no flash: saved choice, else the device setting.
// Kept as a file (not inline) so the Content-Security-Policy can forbid inline scripts.
(function () {
  var t = null;
  try { t = localStorage.getItem('coins-city-theme'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
})();
