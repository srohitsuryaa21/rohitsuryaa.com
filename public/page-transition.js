// Page transitions between the home page and the project pages (CSS: @view-transition in site.css).
// The artwork, the app logo and the result on the home page's stage turn into the same parts of the project page.
// Loaded before the page is drawn, because the browser asks for the names right then. Other browsers just change the page.
(function () {
  var root = document.documentElement;
  var slugOf = function (url) { var m = (url || '').match(/\/work\/([^/?#]+)/); return m && m[1]; };
  var here = slugOf(location.pathname);
  var named = [];
  function name(el, as) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    el.style.viewTransitionName = as;
    named.push(el);
  }
  function shown(scope) {
    return scope && Array.prototype.find.call(scope.querySelectorAll('.app-logo'), function (i) { return getComputedStyle(i).display !== 'none'; });
  }
  function mark(otherUrl, leaving) {
    var other = slugOf(otherUrl);
    if (here && other) name(shown(document.querySelector(leaving ? '.next-case' : '.case-hero')), 'app');
    else if (here) {
      name(document.querySelector('.case-stage'), 'stage');
      name(shown(document.querySelector('.case-hero')), 'app');
      name(document.querySelector('.case-metric b'), 'metric');
    } else if (other) {
      var media = document.querySelector('.panel.is-on .panel-media[href*="/work/' + other + '/"]');
      if (!media) return;
      name(media, 'stage');
      name(shown(media.parentElement.querySelector('.panel-info')), 'app');
      name(media.querySelector('.panel-metric b'), 'metric');
    }
  }
  function clear() { named.forEach(function (el) { el.style.viewTransitionName = ''; }); named = []; }
  // the browser may leave the transition out: then the page simply changes
  function skipped() {}
  addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation || !e.activation.entry) return;
    mark(e.activation.entry.url, true);
    e.viewTransition.ready.catch(skipped);
    e.viewTransition.finished.then(clear, clear);
  });
  addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    var from = window.navigation && navigation.activation && navigation.activation.from;
    root.classList.add('arrived');
    mark(from && from.url, false);
    e.viewTransition.ready.catch(skipped);
    e.viewTransition.finished.then(clear, clear);
  });

  // Coming back from a project: go straight to that project's place, without the opening
  try {
    if (here) {
      var keep = function () { sessionStorage.setItem('rs-back', here); };
      // the browser may prepare this page before it is opened, and forgets what was stored until then
      if (document.prerendering) document.addEventListener('prerenderingchange', keep, { once: true }); else keep();
      return;
    }
    var nav = performance.getEntriesByType('navigation')[0];
    if (sessionStorage.getItem('rs-back') && (location.hash === '#work' || (nav && nav.type === 'back_forward' && !location.hash))) {
      root.classList.add('returning');
      setTimeout(function () { root.classList.remove('returning'); }, 3000);
    } else sessionStorage.removeItem('rs-back');
  } catch (err) { /* storage is off: the page opens from the top */ }
})();
