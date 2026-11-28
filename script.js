/*
 * Klaus Müller Advisory
 * Nur optionale Verbesserungen: Alle Inhalte sind ohne JavaScript sichtbar.
 * - Mobiles Menü: ohne JavaScript öffnet der Link "Menü" die Navigation per #site-nav (:target).
 * - Kontaktformular: ohne JavaScript wird es direkt an Formspree gesendet.
 */
(function () {
  'use strict';

  /* Mobiles Menü --------------------------------------------------------- */
  var nav = document.getElementById('site-nav');
  var button = document.querySelector('button.nav-toggle');
  var fallback = document.querySelector('a.nav-toggle');

  if (nav && button) {
    button.hidden = false;
    if (fallback) fallback.hidden = true;

    var setOpen = function (open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    };

    button.addEventListener('click', function () {
      setOpen(button.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        button.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 861px)');
    var onChange = function () { if (desktop.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* Kontaktformular ------------------------------------------------------ */
  var form = document.querySelector('form.contact-form');
  if (!form || !window.fetch || !window.FormData) return;

  var statusEl = form.querySelector('.form-status');
  var submit = form.querySelector('button[type="submit"]');

  var showStatus = function (type, message) {
    statusEl.className = 'form-status ' + (type === 'success' ? 'is-success' : 'is-error');
    statusEl.textContent = message;
  };

  var clearErrors = function () {
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (field) {
      field.removeAttribute('aria-invalid');
    });
  };

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors();
    statusEl.className = 'form-status';
    statusEl.textContent = '';
    submit.disabled = true;

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        if (response.ok) {
          form.reset();
          showStatus('success', form.dataset.msgSuccess);
          return;
        }
        return response.json().then(function (data) {
          if (data && data.errors && data.errors.length) {
            var marked = false;
            data.errors.forEach(function (error) {
              var field = error.field && form.elements[error.field];
              if (field) { field.setAttribute('aria-invalid', 'true'); marked = true; }
            });
            showStatus('error', marked ? form.dataset.msgFields : form.dataset.msgError);
          } else {
            showStatus('error', form.dataset.msgError);
          }
        }, function () {
          showStatus('error', form.dataset.msgError);
        });
      })
      .catch(function () {
        showStatus('error', form.dataset.msgError);
      })
      .then(function () {
        submit.disabled = false;
      });
  });
})();
