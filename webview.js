(function () {
  'use strict';

  var ua = navigator.userAgent || '';
  var isWebView = /; wv\)|WebView|Android.*Version\/\d|\bFBAN|\bInstagram/i.test(ua) || !!window.ReactNativeWebView;
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  document.documentElement.classList.toggle('is-webview', isWebView);
  document.documentElement.classList.toggle('is-standalone', isStandalone);

  function postNative(message) {
    var payload = JSON.stringify(message);
    if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
      window.ReactNativeWebView.postMessage(payload);
      return true;
    }
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.mapaMental) {
      window.webkit.messageHandlers.mapaMental.postMessage(message);
      return true;
    }
    if (window.Android && typeof window.Android.postMessage === 'function') {
      window.Android.postMessage(payload);
      return true;
    }
    return false;
  }

  function openExternal(url) {
    if (!postNative({ type: 'open-external', url: url })) window.location.href = url;
  }

  window.MapaMentalApp = {
    isWebView: isWebView,
    isStandalone: isStandalone,
    postMessage: postNative,
    openExternal: openExternal
  };

  var originalOpen = window.open;
  window.open = function (url) {
    if (isWebView && url) { openExternal(String(url)); return null; }
    return originalOpen.apply(window, arguments);
  };

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link || !isWebView) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return; }
    if (url.origin !== window.location.origin) {
      event.preventDefault();
      openExternal(url.href);
    }
  }, true);

  window.addEventListener('message', function (event) {
    var message = event.data || {};
    if (typeof message === 'string') { try { message = JSON.parse(message); } catch (_) {} }
    if (message && message.type === 'back') {
      if (window.location.hash && window.location.hash !== '#/') window.history.back();
      else postNative({ type: 'close' });
    }
  });

  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {}); });
  }
}());
