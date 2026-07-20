(function () {
  "use strict";

  /* ---------- Curtain reveal on load ---------- */
  window.addEventListener("load", function () {
    requestAnimationFrame(function () {
      document.body.classList.add("curtain-open");
    });
    setTimeout(function () {
      document.body.classList.add("curtain-done");
    }, 1300);
  });
  // Failsafe: if load takes too long, don't trap the user behind the curtain
  setTimeout(function () {
    document.body.classList.add("curtain-open");
  }, 2500);

  /* ---------- Sticky header on scroll ---------- */
  var header = document.getElementById("siteHeader");
  var toTop = document.getElementById("toTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle("scrolled", y > 40);
    toTop.classList.toggle("visible", y > 700);
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  navToggle.addEventListener("click", function () {
    var isOpen = document.body.classList.toggle("nav-open");
    mainNav.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      document.body.classList.remove("nav-open");
      mainNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Scroll reveal via IntersectionObserver ---------- */
  var revealEls = document.querySelectorAll(".reveal-in, .reveal-up, .reveal-scale");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) {
      // small staggered delay for groups sharing a parent
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Reservation form validation ---------- */
  var form = document.getElementById("reserveForm");
  var status = document.getElementById("formStatus");

  var validators = {
    name: function (v) {
      return v.trim().length >= 2 ? "" : "Enter the name for the reservation.";
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : "Enter a valid email address.";
    },
    date: function (v) {
      if (!v) return "Choose a date.";
      var chosen = new Date(v + "T00:00:00");
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      return chosen >= today ? "" : "Choose a date from today onward.";
    },
    time: function (v) {
      return v ? "" : "Choose a seating.";
    },
    guests: function (v) {
      return v ? "" : "Choose a party size.";
    },
  };

  function showError(field, message) {
    var el = document.getElementById("err-" + field);
    if (el) el.textContent = message;
  }

  function validateField(field) {
    var input = form.elements[field];
    if (!input || !validators[field]) return true;
    input.setAttribute("data-touched", "true");
    var message = validators[field](input.value);
    showError(field, message);
    return message === "";
  }

  Object.keys(validators).forEach(function (field) {
    var input = form.elements[field];
    if (!input) return;
    input.addEventListener("blur", function () {
      validateField(field);
    });
    input.addEventListener("input", function () {
      if (input.getAttribute("data-touched") === "true") {
        validateField(field);
      }
    });
  });

  // Set min date to today
  var dateInput = document.getElementById("date");
  if (dateInput) {
    var todayISO = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", todayISO);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var fields = Object.keys(validators);
    var allValid = fields
      .map(validateField)
      .every(function (ok) {
        return ok;
      });

    if (!allValid) {
      status.textContent = "Please fix the highlighted fields.";
      status.classList.add("is-error");
      var firstInvalid = fields.find(function (f) {
        var input = form.elements[f];
        return input && validators[f](input.value) !== "";
      });
      if (firstInvalid) form.elements[firstInvalid].focus();
      return;
    }

    status.classList.remove("is-error");

    var submitBtn = form.querySelector(".form-submit");
    var label = submitBtn.querySelector(".btn-label");
    var originalLabel = label.textContent;
    submitBtn.disabled = true;
    label.textContent = "Sending request…";

    // Simulate a network request — replace with a real endpoint call.
    setTimeout(function () {
      var name = form.elements.name.value.trim().split(" ")[0];
      var date = form.elements.date.value;
      var time = form.elements.time.options[form.elements.time.selectedIndex].text;

      status.textContent =
        "Thank you, " + name + ". We've noted your request for " + date + " at " + time + " — a confirmation email is on its way.";
      label.textContent = "Request sent";

      setTimeout(function () {
        form.reset();
        submitBtn.disabled = false;
        label.textContent = originalLabel;
      }, 2200);
    }, 900);
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();