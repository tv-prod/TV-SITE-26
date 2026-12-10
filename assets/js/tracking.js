/**
 * TV Production — behavior events for Google Tag Manager (GTM-M4C6HVKZ).
 *
 * Pushes snake_case events onto window.dataLayer. GTM (not this file) loads
 * GA4 and Google Ads. If GTM, the Vimeo API, or any selector is missing,
 * the page keeps working: every handler is guarded.
 *
 * Lead conversions are NOT fired here on their own. The contact forms call
 * window.tvpTrack('generate_lead', …) only from the successful submit path.
 */
(function () {
  'use strict';

  var dl = (window.dataLayer = window.dataLayer || []);

  /** Same email+phone on this page is reported once, even after the form resets. */
  var leadKeys = Object.create(null);

  function ecPhone(raw) {
    var text = String(raw || '').trim();
    if (!text) return '';
    var plus = text.charAt(0) === '+';
    var digits = text.replace(/\D/g, '');
    if (!digits) return text;
    if (plus) return '+' + digits;
    if (digits.charAt(0) === '0') return '+972' + digits.slice(1);
    if (digits.indexOf('972') === 0) return '+' + digits;
    return '+' + digits;
  }

  function userData(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var out = {};
    if (raw.email) out.email = String(raw.email).trim().toLowerCase();
    if (raw.phone_number) out.phone_number = ecPhone(raw.phone_number);
    if (!out.email && !out.phone_number) return null;
    return out;
  }

  function push(payload) {
    try {
      if (payload.event === 'generate_lead') {
        var ud = payload.user_data || {};
        var key = (payload.form_location || '') + '|' + (ud.email || '') + '|' + (ud.phone_number || '');
        if (leadKeys[key]) return;
        leadKeys[key] = true;
      }
      dl.push(payload);
    } catch (e) { /* tracking must never break the page */ }
  }

  /**
   * @param {string} eventName
   * @param {Object=} params  flat params; user_data is passed through for Enhanced Conversions
   */
  window.tvpTrack = function (eventName, params) {
    var payload = { event: eventName };
    if (params) {
      var ud = userData(params.user_data);
      for (var k in params) {
        if (!Object.prototype.hasOwnProperty.call(params, k) || k === 'user_data') continue;
        payload[k] = params[k];
      }
      if (ud) payload.user_data = ud;
    }
    push(payload);
  };

  function closest(node, selector) {
    if (!node || node.nodeType !== 1) {
      node = node && node.parentElement;
    }
    if (!node || !node.closest) return null;
    try { return node.closest(selector); } catch (e) { return null; }
  }

  function textOf(el) {
    return ((el && el.textContent) || '').replace(/\s+/g, ' ').trim();
  }

  function isWhatsAppHref(href) {
    return /wa\.me|whatsapp\.com|api\.whatsapp/i.test(href || '');
  }

  function isPackagesHref(href) {
    return /(^|\/)packages\.html(?:[?#]|$)/.test(href || '');
  }

  /** Where a contact/social link lives, for click_location. */
  function clickLocation(el) {
    if (closest(el, '.cf-wa-btn, .cf-wa-wrap')) return 'contact_form';
    if (closest(el, '.cf-socials')) return 'social_row';
    if (closest(el, 'footer')) return 'footer';
    if (closest(el, '#navbar, nav')) return 'header';
    return 'other';
  }

  function socialPlatform(anchor) {
    var href = ((anchor.getAttribute('href') || '') + ' ' + (anchor.getAttribute('aria-label') || '')).toLowerCase();
    if (href.indexOf('linkedin') !== -1) return 'linkedin';
    if (href.indexOf('facebook') !== -1 || href.indexOf('fb.com') !== -1) return 'facebook';
    if (href.indexOf('instagram') !== -1) return 'instagram';
    if (isWhatsAppHref(href)) return 'whatsapp';
    return '';
  }

  function packagesSource(anchor) {
    if (anchor.classList.contains('dp-cta')) return 'discount_popup';
    if (anchor.classList.contains('cta-box') || anchor.classList.contains('cta-big-btn') || closest(anchor, '.cta-band')) return 'cta_band';
    if (closest(anchor, '#navbar, .nav-links, nav')) return 'nav';
    return 'other';
  }

  function onClick(e) {
    var t = e.target;
    if (!t) return;

    var navLink = closest(t, '.nav-links a');
    if (navLink) {
      push({
        event: 'nav_click',
        nav_item: textOf(navLink),
        link_url: navLink.href || navLink.getAttribute('href') || ''
      });
    }

    var toggle = closest(t, '.nav-sub-toggle');
    if (toggle) {
      push({ event: 'nav_click', nav_item: 'מוצרים', link_url: '' });
    }

    var headerCta = closest(t, 'a.nav-cta');
    if (headerCta) {
      var ctaHref = headerCta.getAttribute('href') || '';
      var ctaLabel = textOf(headerCta);
      if (ctaHref.indexOf('#contact') !== -1 || ctaLabel.indexOf('צרו קשר') !== -1 || ctaLabel.indexOf('צור קשר') !== -1) {
        push({ event: 'header_contact_click', link_url: headerCta.href || ctaHref });
      }
    }

    var anchor = closest(t, 'a');
    if (anchor) {
      var href = anchor.getAttribute('href') || '';
      if (isPackagesHref(href)) {
        push({
          event: 'packages_click',
          source: packagesSource(anchor),
          link_url: anchor.href || href
        });
      }
      if (isWhatsAppHref(href)) {
        push({ event: 'whatsapp_click', click_location: clickLocation(anchor) });
      }
      if (/^tel:/i.test(href)) {
        push({ event: 'phone_click', click_location: clickLocation(anchor) });
      }
      if (/^mailto:/i.test(href)) {
        push({ event: 'email_click', click_location: clickLocation(anchor) });
      }
      if (closest(anchor, '.cf-socials')) {
        var platform = socialPlatform(anchor);
        if (platform) {
          push({
            event: 'social_click',
            platform: platform,
            click_location: clickLocation(anchor)
          });
        }
      }
    }

    var tNav = closest(t, '#tclPortPrev, #tclPortNext, #tclPortPrevSide, #tclPortNextSide, #pkgPrev, #pkgNext, #pkgPrevSide, #pkgNextSide');
    if (tNav) {
      push({ event: 'testimonial_nav', direction: /next/i.test(tNav.id || '') ? 'next' : 'prev' });
    }

    var card = closest(t, '.fw-card[data-title]');
    if (card) {
      push({ event: 'portfolio_video_open', video_title: card.getAttribute('data-title') || '' });
    }

    var cat = closest(t, 'button.work-cat-card[data-cat]');
    if (cat) {
      var nameEl = cat.querySelector('.wct-name');
      push({ event: 'category_open', category: textOf(nameEl) || cat.getAttribute('data-cat') || '' });
    }
    var mobCat = closest(t, 'button.mob-cat-btn');
    if (mobCat) {
      var mobName = mobCat.querySelector('.mob-cat-name');
      push({ event: 'category_open', category: textOf(mobName) });
    }

    var pkgBtn = closest(t, 'a.pkg-disc-trigger');
    if (pkgBtn) {
      push({ event: 'package_contact_click', package_name: pkgBtn.getAttribute('data-pkg') || '' });
    }

    if (closest(t, '#about-video-overlay')) {
      push({ event: 'about_video_play' });
    }

    /* Home 15% popup and the packages discount popup. */
    if (closest(t, '#discClose, #pkdClose')) push({ event: 'discount_popup_close', method: 'close' });
    else if (closest(t, '#discDismiss')) push({ event: 'discount_popup_close', method: 'dismiss' });
    else if (t.id === 'disc-overlay') push({ event: 'discount_popup_close', method: 'overlay' });
    else if (closest(t, '#pkdCta')) push({ event: 'discount_popup_close', method: 'cta' });
    else if (closest(t, '#pkdCopy')) push({ event: 'discount_popup_close', method: 'copy' });
    else if (closest(t, '#pkdDismiss')) push({ event: 'discount_popup_close', method: 'dismiss' });
    else if (t.id === 'pkg-disc-overlay') push({ event: 'discount_popup_close', method: 'overlay' });
  }

  document.addEventListener('click', function (e) {
    try { onClick(e); } catch (err) {}
  }, false);

  /* ——— forms: start on first field interaction, abandon once on hide ——— */
  var FORM_LOCATIONS = { cfForm: 'home', pkgCfForm: 'packages' };
  var formState = Object.create(null);

  function fieldsFilled(form) {
    var n = 0;
    var fields = form.querySelectorAll('input, textarea, select');
    for (var i = 0; i < fields.length; i++) {
      if (String(fields[i].value || '').trim()) n++;
    }
    return n;
  }

  function markStarted(id, field) {
    var st = formState[id];
    if (!st) return;
    if (field && (field.id || field.name)) st.lastField = field.id || field.name;
    if (st.started) return;
    st.started = true;
    push({ event: 'form_start', form_location: FORM_LOCATIONS[id] });
  }

  function bindForms() {
    for (var id in FORM_LOCATIONS) {
      if (!Object.prototype.hasOwnProperty.call(FORM_LOCATIONS, id)) continue;
      var form = document.getElementById(id);
      if (!form) continue;
      formState[id] = { started: false, abandoned: false, lastField: '' };
      (function (formId, formEl) {
        function note(e) {
          var field = e.target;
          if (!field || !field.matches || !field.matches('input, textarea, select')) return;
          var st = formState[formId];
          /* A new attempt after a successful send can start and abandon again. */
          if (formEl.dataset.tvpSubmitted === '1' && formEl.dataset.tvpSending !== '1') {
            formEl.dataset.tvpSubmitted = '';
            st.started = false;
            st.abandoned = false;
            st.lastField = '';
          }
          markStarted(formId, field);
        }
        formEl.addEventListener('focusin', note);
        formEl.addEventListener('input', note);
        formEl.addEventListener('change', note);
      })(id, form);
    }
  }

  var abandonSent = false;
  function abandonForms() {
    if (abandonSent) return;
    abandonSent = true;
    for (var id in formState) {
      if (!Object.prototype.hasOwnProperty.call(formState, id)) continue;
      var st = formState[id];
      var form = document.getElementById(id);
      if (!form || !st.started || st.abandoned) continue;
      if (form.dataset.tvpSubmitted === '1') continue;
      st.abandoned = true;
      push({
        event: 'form_abandon',
        form_location: FORM_LOCATIONS[id],
        last_field: st.lastField || '',
        fields_filled: fieldsFilled(form)
      });
    }
  }

  document.addEventListener('visibilitychange', function () {
    try {
      if (document.visibilityState === 'hidden') abandonForms();
    } catch (e) {}
  });
  window.addEventListener('pagehide', function () {
    try { abandonForms(); } catch (e) {}
  });

  /* ——— discount popups: view when the overlay gains .open ——— */
  function watchPopup(id) {
    var el = document.getElementById(id);
    if (!el || typeof MutationObserver !== 'function') return;
    var open = el.classList.contains('open');
    if (open) push({ event: 'discount_popup_view' });
    new MutationObserver(function () {
      var now = el.classList.contains('open');
      if (now && !open) push({ event: 'discount_popup_view' });
      open = now;
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  }

  /* ——— testimonial play via the Vimeo Player API (play button is inside the iframe) ——— */
  function bindTestimonialPlayer(iframe) {
    if (!iframe || iframe.dataset.tvpPlayer === '1') return;
    if (!window.Vimeo || !window.Vimeo.Player) return;
    var src = iframe.getAttribute('src') || '';
    if (src.indexOf('player.vimeo.com') === -1) return;
    if (!closest(iframe, '#tclPortFrame, #pkgFrame, #vib')) return;
    iframe.dataset.tvpPlayer = '1';
    try {
      var player = new window.Vimeo.Player(iframe);
      var listened = player.on('play', function () {
        if (iframe.dataset.tvpPlayed === '1') return;
        iframe.dataset.tvpPlayed = '1';
        push({
          event: 'testimonial_play',
          testimonial_name: iframe.getAttribute('data-testimonial-name') || ''
        });
      });
      if (listened && typeof listened.catch === 'function') listened.catch(function () {});
    } catch (e) {
      iframe.dataset.tvpPlayer = '';
    }
  }

  function scanTestimonialFrames(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var frames = scope.querySelectorAll
      ? scope.querySelectorAll('#tclPortFrame iframe, #pkgFrame iframe, #vib iframe')
      : [];
    for (var i = 0; i < frames.length; i++) bindTestimonialPlayer(frames[i]);
    if (root && root.tagName === 'IFRAME') bindTestimonialPlayer(root);
  }

  function whenVimeo(cb) {
    if (window.Vimeo && window.Vimeo.Player) { cb(); return; }
    var pending = whenVimeo.queue || (whenVimeo.queue = []);
    pending.push(cb);
    if (whenVimeo.loading) return;
    whenVimeo.loading = true;
    function flush() {
      if (!(window.Vimeo && window.Vimeo.Player)) return;
      var q = whenVimeo.queue || [];
      whenVimeo.queue = [];
      for (var i = 0; i < q.length; i++) {
        try { q[i](); } catch (e) {}
      }
    }
    var existing = document.querySelector('script[src*="player.vimeo.com/api/player.js"]');
    if (!existing) {
      existing = document.createElement('script');
      existing.src = 'https://player.vimeo.com/api/player.js';
      existing.async = true;
      document.head.appendChild(existing);
    }
    existing.addEventListener('load', flush);
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if ((window.Vimeo && window.Vimeo.Player) || tries > 80) {
        clearInterval(timer);
        flush();
      }
    }, 100);
  }

  function init() {
    bindForms();
    watchPopup('disc-overlay');
    watchPopup('pkg-disc-overlay');
    whenVimeo(function () { scanTestimonialFrames(document); });
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var nodes = mutations[i].addedNodes;
          for (var j = 0; j < nodes.length; j++) {
            var node = nodes[j];
            if (!node || node.nodeType !== 1) continue;
            if (node.tagName === 'IFRAME' || (node.querySelector && node.querySelector('iframe'))) {
              whenVimeo(function () { scanTestimonialFrames(node); });
            }
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { try { init(); } catch (e) {} });
  } else {
    try { init(); } catch (e) {}
  }
})();
