(function () {
  "use strict";

  var navToggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-site-nav]");
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll("a")) : [];

  function syncNavigationAccess(open) {
    if (!nav) return;
    var isMobile = window.innerWidth <= 900;
    nav.toggleAttribute("inert", isMobile && !open);
    if (isMobile) {
      nav.setAttribute("aria-hidden", String(!open));
    } else {
      nav.removeAttribute("aria-hidden");
    }
    navLinks.forEach(function (link) {
      if (isMobile && !open) {
        link.setAttribute("tabindex", "-1");
      } else {
        link.removeAttribute("tabindex");
      }
    });
  }

  function setMenu(open) {
    if (!navToggle || !nav) return;
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navToggle.innerHTML = '<i data-lucide="' + (open ? "x" : "menu") + '" aria-hidden="true"></i>';
    syncNavigationAccess(open);
    if (window.lucide) window.lucide.createIcons();
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var willOpen = !nav.classList.contains("is-open");
      setMenu(willOpen);
      if (willOpen && navLinks[0]) navLinks[0].focus();
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false);
        navToggle.focus();
        return;
      }
      if (event.key !== "Tab" || !navLinks.length) return;
      var first = navLinks[0];
      var last = navLinks[navLinks.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        navToggle.focus();
      } else if (event.shiftKey && document.activeElement === navToggle) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        navToggle.focus();
      }
    });

    setMenu(false);
  }

  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  document.querySelectorAll("[data-mail-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var subject = data.get("subject") || "Website project enquiry";
      var lines = [];
      data.forEach(function (value, key) {
        if (key !== "subject" && value) {
          var label = key.replace(/_/g, " ").replace(/\b\w/g, function (char) { return char.toUpperCase(); });
          lines.push(label + ": " + value);
        }
      });

      var status = form.querySelector("[data-form-status]");
      if (status) status.innerHTML = 'Your email app should open. If it does not, write to <a href="mailto:jkengineeringsales@gmail.com">jkengineeringsales@gmail.com</a>.';
      var messageBody = lines.join("\n\n");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(subject + "\n\n" + messageBody).then(function () {
          if (status) status.innerHTML = 'Project details copied. If your email app did not open, paste them into a message to <a href="mailto:jkengineeringsales@gmail.com">jkengineeringsales@gmail.com</a>.';
        }).catch(function () {});
      }
      window.location.href = "mailto:jkengineeringsales@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(messageBody);
    });
  });

  document.querySelectorAll("[data-year]").forEach(function (item) {
    item.textContent = new Date().getFullYear();
  });

  if (window.lucide) window.lucide.createIcons();
})();
