/* GetLab credit badge — shared by every demo page.
   Edit these three values once and every page updates. */
(function () {
  var GETLAB = {
    name: 'GetLab',
    handle: 'getlab.in',         // Instagram handle without @
    color: '#E6012C',            // GetLab red (from the Instagram logo)
    ink: '#111827'               // badge background, kept dark so the prospect's brand stays primary
  };
  if (new URLSearchParams(location.search).get('gl') === '0') return; // ?gl=0 hides it
  var url = 'https://www.instagram.com/' + GETLAB.handle + '/';
  var css = '.gl-badge{position:fixed;right:12px;bottom:12px;z-index:40;display:inline-flex;align-items:center;gap:6px;' +
    'padding:5px 10px 5px 6px;border-radius:99px;background:' + GETLAB.ink + ';color:#fff;opacity:.85;' +
    'font:600 11px/1.2 ui-sans-serif,system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.18);transition:opacity .15s}' +
    '.gl-badge:hover,.gl-badge:focus-visible{opacity:1}.gl-badge:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.gl-mark{width:16px;height:16px;border-radius:50%;background:' + GETLAB.color + ';color:#fff;display:grid;place-items:center;font-size:11px;font-weight:900}' +
    '@media print{.gl-badge{display:none!important}}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  var a = document.createElement('a');
  a.className = 'gl-badge'; a.href = url; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Built by ' + GETLAB.name + ' (opens Instagram)');
  a.innerHTML = '<span class="gl-mark" aria-hidden="true">G</span><span>Built by ' + GETLAB.name + '</span>';
  document.body.appendChild(a);
})();
