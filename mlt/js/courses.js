/* The exam tabs at the top of the sidebar, and the two addresses that used to have a page of their own.
 * Plugs into the Quiz 2 engine through window.COURSEX (engine.route calls handles/view/tabs).
 */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const siblings = JSON.parse(document.currentScript.dataset.siblings || "{}");
  /* #hub was a landing page and #endterm a list of links: both open what they led to */
  const handles = h => h === 'hub' || (h === 'endterm' && !!siblings.et);
  function view(h) { location.replace(h === 'hub' ? '#home' : siblings.et.url); }

  /* ---------- tabs at the top of the sidebar ---------- */
  function tabsHTML() {
    const link = key => {
      const exam = siblings[key];
      if (!exam) return '';
      const a = document.createElement('a');
      a.className = 'ctab'; a.setAttribute('href', exam.url); a.textContent = exam.label;
      return a.outerHTML;
    };
    return '<div class="ctabs" role="navigation" aria-label="Exams">' + link('q1') + '<a class="ctab cur" href="#home" aria-current="true">Quiz 2</a>' + link('et') + '</div>';
  }
  function tabs() {
    const side = $('#side'); if (!side) return;
    const paint = () => {
      const old = $('.ctabs', side); const html = tabsHTML();
      if (old) { if (old.outerHTML === html) return; old.outerHTML = html; return; }
      side.insertAdjacentHTML('afterbegin', html);
    };
    paint();
    if (!side.__obs) { side.__obs = new MutationObserver(() => { if (!$('.ctabs', side)) paint(); }); side.__obs.observe(side, { childList: true }); }
  }

  window.COURSEX = { handles, view, tabs, siblings };
})();
