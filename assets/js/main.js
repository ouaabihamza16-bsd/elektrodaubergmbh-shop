// Elektro Dauber GmbH – Navigation, Dialoge, Adresse kopieren
(function () {
  'use strict';

  // Jahr im Footer
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobiles Menü
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.classList.toggle('hidden', !open);
    var label = toggle.querySelector('[data-menu-label]');
    if (label) label.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    var iconOpen = toggle.querySelector('[data-icon-open]');
    var iconClose = toggle.querySelector('[data-icon-close]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  // Sanftes Scrollen zu Ankern (respektiert reduzierte Bewegung)
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#' + id);
      if (id === 'inhalt') target.focus({ preventScroll: true });
    });
  });

  // Dialoge (Impressum, Datenschutz)
  var lastTrigger = null;

  function openDialog(dialog, trigger) {
    if (!dialog || dialog.open) return;
    lastTrigger = trigger || null;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('dialog-open');
    var closeBtn = dialog.querySelector('[data-dialog-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      onClosed();
    }
  }

  function onClosed() {
    document.body.classList.remove('dialog-open');
    if (lastTrigger) lastTrigger.focus();
    lastTrigger = null;
  }

  document.querySelectorAll('[data-dialog-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openDialog(document.getElementById(btn.getAttribute('data-dialog-open')), btn);
    });
  });

  document.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeDialog(dialog); });
    });
    // Klick auf den Hintergrund schließt den Dialog
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeDialog(dialog);
    });
    // Esc wird vom Browser behandelt; danach aufräumen
    dialog.addEventListener('close', onClosed);
  });

  // Direktaufruf über #impressum oder #datenschutz
  var hashMap = { '#impressum': 'impressum-dialog', '#datenschutz': 'datenschutz-dialog' };
  function openFromHash() {
    var id = hashMap[window.location.hash.toLowerCase()];
    if (id) openDialog(document.getElementById(id), null);
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  // Adresse kopieren
  var copyBtn = document.getElementById('copy-address');
  var copyStatus = document.getElementById('copy-status');
  var addressText = 'Elektro Dauber GmbH\nMozartstraße 30\n53757 Sankt Augustin';

  function showStatus(msg) {
    if (copyStatus) copyStatus.textContent = msg;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(addressText).then(function () {
          showStatus('Die Adresse wurde in die Zwischenablage kopiert.');
        }, function () {
          showStatus('Kopieren nicht möglich. Bitte markieren Sie die Adresse von Hand.');
        });
      } else {
        showStatus('Kopieren nicht möglich. Bitte markieren Sie die Adresse von Hand.');
      }
    });
  }
})();
