// Sends lead events to Google Analytics. Only the event name is sent, never contact details.
(function () {
  "use strict";

  window.trackLead = function (name) {
    if (typeof window.gtag === "function") window.gtag("event", name);
  };

  function contactEvent(href) {
    if (/^tel:/i.test(href)) return "phone_call_click";
    if (/^mailto:/i.test(href)) return "email_click";
    if (/^(whatsapp:|https?:\/\/(wa\.me|(api|web)\.whatsapp\.com)\/)/i.test(href)) return "whatsapp_click";
    return "";
  }

  document.addEventListener("click", function (event) {
    var link = event.target instanceof Element && event.target.closest("a[href]");
    var name = link && contactEvent(link.getAttribute("href"));
    if (name) window.trackLead(name);
  }, true);
})();
