(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var navToggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-site-nav]");
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll("a")) : [];

  function renderIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function syncNavigationAccess(open) {
    if (!nav) return;
    var isMobile = window.innerWidth <= 1000;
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
    renderIcons();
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
      if (window.innerWidth > 1000) setMenu(false);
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
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -18px 0px" });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  var counters = document.querySelectorAll("[data-count]");

  function setCounterValue(item, value) {
    var pad = Number(item.getAttribute("data-pad")) || 0;
    var suffix = item.getAttribute("data-suffix") || "";
    item.textContent = String(value).padStart(pad, "0") + suffix;
  }

  function animateCounter(item) {
    if (item.dataset.counted === "true") return;
    item.dataset.counted = "true";
    var target = Number(item.getAttribute("data-count"));
    if (!Number.isFinite(target) || reducedMotion) {
      setCounterValue(item, target || 0);
      return;
    }
    var start = performance.now();
    var duration = 1100;
    function frame(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      setCounterValue(item, Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window && !reducedMotion) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (item) { countObserver.observe(item); });
  } else {
    counters.forEach(animateCounter);
  }

  document.querySelectorAll("[data-marquee-toggle]").forEach(function (button) {
    var band = button.closest(".marquee-band");
    if (!band) return;
    if (reducedMotion) {
      band.classList.add("is-paused");
      button.setAttribute("aria-pressed", "true");
      button.setAttribute("aria-label", "Play project names");
      button.innerHTML = '<i data-lucide="play" aria-hidden="true"></i>';
    }
    button.addEventListener("click", function () {
      var paused = band.classList.toggle("is-paused");
      button.setAttribute("aria-pressed", String(paused));
      button.setAttribute("aria-label", paused ? "Play project names" : "Pause project names");
      button.innerHTML = '<i data-lucide="' + (paused ? "play" : "pause") + '" aria-hidden="true"></i>';
      renderIcons();
    });
  });

  document.querySelectorAll("[data-project-filter]").forEach(function (filter) {
    var buttons = Array.prototype.slice.call(filter.querySelectorAll("[data-filter]"));
    var targetSelector = filter.getAttribute("data-filter-target");
    var rows = targetSelector ? Array.prototype.slice.call(document.querySelectorAll(targetSelector)) : [];
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var selected = button.getAttribute("data-filter");
        buttons.forEach(function (item) {
          item.setAttribute("aria-pressed", String(item === button));
        });
        rows.forEach(function (row) {
          row.hidden = selected !== "all" && row.getAttribute("data-category") !== selected;
        });
      });
    });
  });

  function validateStep(step) {
    var controls = Array.prototype.slice.call(step.querySelectorAll("input, select, textarea"));
    for (var i = 0; i < controls.length; i += 1) {
      if (!controls[i].checkValidity()) {
        controls[i].reportValidity();
        controls[i].focus();
        return false;
      }
    }
    return true;
  }

  document.querySelectorAll("[data-step-form]").forEach(function (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll("[data-form-step]"));
    var progress = Array.prototype.slice.call(form.querySelectorAll("[data-progress-step]"));
    if (steps.length < 2) return;

    function showStep(index, moveFocus) {
      steps.forEach(function (step, stepIndex) {
        step.hidden = stepIndex !== index;
      });
      progress.forEach(function (item, progressIndex) {
        item.classList.toggle("is-active", progressIndex <= index);
        if (progressIndex === index) {
          item.setAttribute("aria-current", "step");
        } else {
          item.removeAttribute("aria-current");
        }
      });
      var heading = steps[index].querySelector("h2, h3");
      if (heading && moveFocus) {
        heading.setAttribute("tabindex", "-1");
        heading.focus();
      }
    }

    form.querySelectorAll("[data-step-next]").forEach(function (button) {
      button.addEventListener("click", function () {
        var current = steps.findIndex(function (step) { return !step.hidden; });
        if (current < steps.length - 1 && validateStep(steps[current])) showStep(current + 1, true);
      });
    });

    form.querySelectorAll("[data-step-back]").forEach(function (button) {
      button.addEventListener("click", function () {
        var current = steps.findIndex(function (step) { return !step.hidden; });
        if (current > 0) showStep(current - 1, true);
      });
    });

    showStep(0, false);
  });

  document.querySelectorAll("[data-mail-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var subject = data.get("subject") || "Website project enquiry";
      var lines = [];
      data.forEach(function (value, key) {
        if (key !== "subject" && value) {
          var label = key.replace(/_/g, " ").replace(/\b\w/g, function (character) {
            return character.toUpperCase();
          });
          lines.push(label + ": " + value);
        }
      });

      var status = form.querySelector("[data-form-status]");
      var messageBody = lines.join("\n\n");
      if (status) {
        status.innerHTML = 'Your email app should open with the project brief. If it does not, email <a href="mailto:jkengineeringsales@gmail.com">jkengineeringsales@gmail.com</a>.';
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(subject + "\n\n" + messageBody).then(function () {
          if (status) {
            status.innerHTML = 'Project details copied. If your email app did not open, paste them into a message to <a href="mailto:jkengineeringsales@gmail.com">jkengineeringsales@gmail.com</a>.';
          }
        }).catch(function () {});
      }

      if (window.trackLead) window.trackLead("enquiry_message_prepared");
      window.location.href = "mailto:jkengineeringsales@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(messageBody);
    });
  });

  document.querySelectorAll("[data-year]").forEach(function (item) {
    item.textContent = new Date().getFullYear();
  });

  renderIcons();
})();
