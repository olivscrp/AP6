/**
 * =============================================================
 *  ui.js  —  Shared user-interface helpers
 * =============================================================
 *  Everything that touches the page and is useful to MORE THAN
 *  ONE screen lives here:
 *      • tiny DOM helpers ($ / $$)
 *      • SVG icons
 *      • header + footer rendering
 *      • toasts (success / error messages)
 *      • field errors + live form validation binding
 *      • date/time formatting helpers
 *
 *  Page-specific code stays in its own file (services.js,
 *  doctors.js, appointments.js, patients.js).
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.ui = (function () {
  "use strict";

  const data = HMS.data;
  const validation = HMS.validation;

  /* ======================================================
   *  1. TINY DOM HELPERS
   * ==================================================== */
  const $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  const $$ = function (selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  };

  /* ======================================================
   *  2. ICONS  (inline SVG — no icon library needed)
   * ==================================================== */
  const ICONS = {
    // --- medical / department icons ---
    heart: '<path d="M12 20.3s-7.4-4.5-9.6-8.7C.7 8.4 2.6 4.8 6.2 4.8c2.6 0 5.8 2.7 5.8 2.7s3.2-2.7 5.8-2.7c3.6 0 5.5 3.6 3.8 6.8-2.2 4.2-9.6 8.7-9.6 8.7z"/>',
    activity: '<path d="M3 12h4l2.5-6.5L14 18l2.5-6H21"/>',
    bone:
      '<circle cx="7" cy="7.5" r="2.2"/><circle cx="7" cy="12.5" r="2.2"/><circle cx="17" cy="11.5" r="2.2"/><circle cx="17" cy="16.5" r="2.2"/><path d="M8.9 9.1l6.2 5.6"/>',
    baby:
      '<circle cx="12" cy="7" r="3.2"/><path d="M6.5 21v-1.5A5.5 5.5 0 0 1 12 14a5.5 5.5 0 0 1 5.5 5.5V21"/><path d="M10.4 6.6h.01M13.6 6.6h.01"/><path d="M10.9 8.4c.6.5 1.6.5 2.2 0"/>',
    sparkle: '<path d="M12 4l1.8 4.7 4.7 1.8-4.7 1.8L12 17l-1.8-4.7L5.5 10.5l4.7-1.8z"/><path d="M18.5 16.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
    waves: '<path d="M5 9.5v5M8.5 6.5v11M12 9v6M15.5 5.5v13M19 9.5v5"/>',
    flower:
      '<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="7.2" r="2.3"/><circle cx="12" cy="16.8" r="2.3"/><circle cx="7.2" cy="12" r="2.3"/><circle cx="16.8" cy="12" r="2.3"/>',
    stethoscope:
      '<path d="M6 4v6a5 5 0 0 0 10 0V4"/><path d="M4.4 4H6M16 4h1.6"/><path d="M11 15v1.5a4.5 4.5 0 0 0 9 0V14"/><circle cx="20" cy="12" r="2.2"/>',
    alert: '<path d="M12 4.5L2.8 19.6h18.4z"/><path d="M12 10v4.6"/><path d="M12 17.5h.01"/>',
    flask:
      '<path d="M9.5 3h5"/><path d="M10.5 3v6.2L5.3 18.4A2 2 0 0 0 7 21.4h10a2 2 0 0 0 1.7-3l-5.2-9.2V3"/><path d="M8 15h8"/>',
    scan:
      '<path d="M4 8V6a2 2 0 0 1 2-2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M20 16v2a2 2 0 0 1-2 2h-2"/><path d="M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M4 12h16"/>',
    medkit:
      '<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M12 11.5v4M10 13.5h4"/>',

    // --- interface icons ---
    phone:
      '<path d="M6.5 3.5h3.2l1.6 4-2.1 1.4a12.5 12.5 0 0 0 5.9 5.9l1.4-2.1 4 1.6v3.2a2 2 0 0 1-2.1 2A17.8 17.8 0 0 1 4.5 5.6a2 2 0 0 1 2-2.1z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7l8.4 5.6L20.4 7"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17"/><path d="M8 3.5v3M16 3.5v3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.8 4.8"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrowUp: '<path d="M5 17l7-12 7 12z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.4v5"/><path d="M12 8h.01"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    chevronDown: '<path d="M5 9l7 7 7-7"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    arrowRight: '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5.5 20.5a6.5 6.5 0 0 1 13 0"/>',
    users: '<circle cx="9.5" cy="8.5" r="3.2"/><path d="M3.5 20a6 6 0 0 1 12 0"/><path d="M16 5.6a3.2 3.2 0 0 1 0 6.3"/><path d="M17.5 14.6a6 6 0 0 1 3 5.4"/>',
    trash:
      '<path d="M4.5 7h15"/><path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M6.5 7l.9 12a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9L17.5 7"/><path d="M10.5 11v6M13.5 11v6"/>',
    filter: '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shield: '<path d="M12 3.5l7 2.8v5.2c0 4.4-2.9 7.4-7 9.5-4.1-2.1-7-5.1-7-9.5V6.3z"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="M9 13.8L7.5 21l4.5-2.4 4.5 2.4-1.5-7.2"/>',
    star: '<path d="M12 4l2.5 5.2 5.5.8-4 3.9 1 5.6L12 16.9 7 19.5l1-5.6-4-3.9 5.5-.8z"/>',
    zap: '<path d="M13 3L5.5 13.5H11L10 21l7.5-10.5H12z"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10.5" rx="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.5V10h-5.5"/>',
    clipboard:
      '<path d="M9 4.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-2"/><rect x="9" y="2.8" width="6" height="3.6" rx="1"/><path d="M8.5 11h7M8.5 15h7"/>'
  };

  /** Returns an <svg> string for the given icon name. */
  function icon(name, size) {
    const path = ICONS[name] || ICONS.info;
    const box = size || 20;
    return (
      '<svg class="icon" width="' +
      box +
      '" height="' +
      box +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      path +
      "</svg>"
    );
  }

  /* ======================================================
   *  3. SAFE TEXT + FORMATTING HELPERS
   * ==================================================== */

  /** Escapes user input before we insert it as HTML (stops XSS). */
  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** "2026-06-12" → "Fri, 12 Jun 2026" */
  function formatDate(iso) {
    if (!iso) {
      return "";
    }
    const parts = iso.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  /** "2026-06-12" → "Today", "Tomorrow", "Yesterday" or a date. */
  function relativeDayLabel(iso) {
    const today = data.todayISO();
    if (iso === today) {
      return "Today";
    }
    if (iso === data.offsetDateISO(1)) {
      return "Tomorrow";
    }
    if (iso === data.offsetDateISO(-1)) {
      return "Yesterday";
    }
    return formatDate(iso);
  }

  /** "14:30" → "02:30 PM" */
  function formatTime(hhmm) {
    if (!hhmm) {
      return "";
    }
    const parts = hhmm.split(":").map(Number);
    const suffix = parts[0] >= 12 ? "PM" : "AM";
    const hour12 = parts[0] % 12 === 0 ? 12 : parts[0] % 12;
    return String(hour12).padStart(2, "0") + ":" + String(parts[1]).padStart(2, "0") + " " + suffix;
  }

  /** "Dr. Aanya Sharma" → "AS" (used for the avatar circles). */
  function initials(fullName) {
    const clean = String(fullName).replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, "").trim();
    const words = clean.split(/\s+/);
    let result = words[0] ? words[0][0] : "";
    if (words.length > 1) {
      result += words[words.length - 1][0];
    }
    return result.toUpperCase();
  }

  /** Same name always gets the same colour (a simple hash). */
  function nameHue(name) {
    let total = 0;
    for (const character of String(name)) {
      total += character.charCodeAt(0);
    }
    return total % 360;
  }

  /** Status tone → CSS class (uses the data defined in data.js). */
  function statusTone(statusId) {
    const found = data.appointmentStatuses.find(function (status) {
      return status.id === statusId;
    });
    return found ? found.tone : "info";
  }

  function statusLabel(statusId) {
    const found = data.appointmentStatuses.find(function (status) {
      return status.id === statusId;
    });
    return found ? found.label : statusId;
  }

  /* ======================================================
   *  4. HEADER + FOOTER  (rendered once per page)
   * ==================================================== */
  function renderHeader() {
    const target = $("#app-header");
    if (!target) {
      return;
    }

    const page = document.body.dataset.page || "";

    // Array method: map — turn data into HTML for each link.
    const navLinks = data.navItems
      .map(function (item) {
        const active = item.id === page ? ' class="nav-link is-active"' : ' class="nav-link"';
        const current = item.id === page ? ' aria-current="page"' : "";
        return (
          "<li><a" +
          active +
          ' href="' +
          item.href +
          '"' +
          current +
          ">" +
          escapeHtml(item.label) +
          "</a></li>"
        );
      })
      .join("");

    const cta = data.ctaNavItem;
    const ctaClass = page === cta.id ? "btn btn-primary nav-cta is-active" : "btn btn-primary nav-cta";

    target.innerHTML =
      '<a class="skip-link" href="#main">Skip to main content</a>' +
      '<div class="topbar"><div class="container topbar-inner">' +
      '<span class="topbar-item">' +
      icon("phone", 15) +
      " Emergency: <strong>" +
      escapeHtml(data.hospital.emergencyPhone) +
      "</strong></span>" +
      '<span class="topbar-item topbar-item--wide">' +
      icon("clock", 15) +
      " Open 24 hours for emergencies & ambulance</span>" +
      '<span class="topbar-item topbar-item--end">' +
      icon("mail", 15) +
      '<a href="mailto:' +
      escapeHtml(data.hospital.email) +
      '">' +
      escapeHtml(data.hospital.email) +
      "</a></span>" +
      "</div></div>" +
      '<header class="site-header" id="site-header">' +
      '<div class="container header-inner">' +
      '<a class="brand" href="index.html" aria-label="' +
      escapeHtml(data.hospital.name) +
      ' — home">' +
      '<span class="brand-mark">' +
      icon("plus", 26) +
      "</span>" +
      '<span class="brand-text"><strong>' +
      escapeHtml(data.hospital.shortName) +
      "</strong><small>Health Hospital</small></span>" +
      "</a>" +
      '<button class="nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Open menu">' +
      icon("menu", 24) +
      "</button>" +
      '<nav class="primary-nav" id="primary-nav" aria-label="Primary navigation">' +
      "<ul>" +
      navLinks +
      "</ul>" +
      '<a class="' +
      ctaClass +
      '" href="' +
      cta.href +
      '">' +
      icon("calendar", 17) +
      " " +
      escapeHtml(cta.label) +
      "</a>" +
      "</nav></div></header>";
  }

  function renderFooter() {
    const target = $("#app-footer");
    if (!target) {
      return;
    }

    const quickLinks = data.navItems
      .map(function (item) {
        return '<li><a href="' + item.href + '">' + escapeHtml(item.label) + "</a></li>";
      })
      .join("");

    const popularDepartments = data.departments
      .slice(0, 5)
      .map(function (dept) {
        return '<li><a href="services.html#' + dept.id + '">' + escapeHtml(dept.name) + "</a></li>";
      })
      .join("");

    target.innerHTML =
      '<footer class="site-footer">' +
      '<div class="container footer-grid">' +
      '<div class="footer-col footer-brand">' +
      '<a class="brand brand--footer" href="index.html">' +
      '<span class="brand-mark">' +
      icon("plus", 24) +
      "</span>" +
      '<span class="brand-text"><strong>' +
      escapeHtml(data.hospital.shortName) +
      "</strong><small>Health Hospital</small></span></a>" +
      "<p>" +
      escapeHtml(data.hospital.tagline) +
      " Serving Cebu City since " +
      data.hospital.founded +
      ".</p>" +
      '<p class="footer-note">' +
      icon("shield", 15) +
      " Fictional hospital created for a college programming project.</p>" +
      "</div>" +
      '<div class="footer-col"><h3>Quick links</h3><ul>' +
      quickLinks +
      '<li><a href="appointment.html">' + escapeHtml(data.ctaNavItem.label) + "</a></li></ul></div>" +
      '<div class="footer-col"><h3>Departments</h3><ul>' +
      popularDepartments +
      '<li><a href="services.html">View all services ' + icon("arrowRight", 14) + "</a></li></ul></div>" +
      '<div class="footer-col"><h3>Contact</h3><ul class="footer-contact">' +
      "<li>" + icon("pin", 16) + "<span>" + escapeHtml(data.hospital.address) + "</span></li>" +
      '<li>' + icon("phone", 16) + '<a href="tel:' + escapeHtml(data.hospital.phone.replace(/\s/g, "")) + '">' + escapeHtml(data.hospital.phone) + "</a></li>" +
      '<li>' + icon("mail", 16) + '<a href="mailto:' + escapeHtml(data.hospital.email) + '">' + escapeHtml(data.hospital.email) + "</a></li>" +
      '<li class="footer-emergency">' + icon("alert", 16) + "<span>Emergency: <strong>" + escapeHtml(data.hospital.emergencyPhone) + "</strong></span></li>" +
      "</ul></div>" +
      "</div>" +
      '<div class="footer-bottom"><div class="container">' +
      "<p>&copy; <span id=\"footer-year\"></span> " +
      escapeHtml(data.hospital.name) +
      ". All rights reserved (fictional).</p>" +
      "<p><strong>Disclaimer:</strong> this is an academic demo. It does not provide real medical services and must not be used to store real patient information. All records live only in your browser's localStorage.</p>" +
      "</div></div></footer>";

    const year = $("#footer-year");
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  /** Fills every [data-hospital="key"] element with the matching value. */
  function fillHospitalInfo() {
    const textNodes = $$("[data-hospital]");
    for (const node of textNodes) {
      const key = node.dataset.hospital;
      if (data.hospital[key]) {
        node.textContent = data.hospital[key];
      }
    }

    const links = $$("[data-hospital-tel]");
    for (const link of links) {
      const key = link.dataset.hospitalTel;
      const value = data.hospital[key];
      if (!value) {
        continue;
      }
      link.setAttribute("href", key === "email" ? "mailto:" + value : "tel:" + value.replace(/\s/g, ""));
      link.textContent = value;
    }
  }

  /* Header behaviour: burger menu + shadow while scrolling. */
  function initHeader() {
    const toggle = $("#nav-toggle");
    const nav = $("#primary-nav");
    const header = $("#site-header");

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        toggle.innerHTML = icon(open ? "close" : "menu", 24);
      });

      // Close the menu after choosing a link (nice on small screens).
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = icon("menu", 24);
        }
      });
    }

    if (header) {
      const onScroll = function () {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  /* ======================================================
   *  5. FEEDBACK MESSAGES
   * ==================================================== */

  /** Small pop-up message (success / error / info). */
  function toast(message, type) {
    let container = $("#toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.setAttribute("aria-live", "polite");
      container.setAttribute("aria-atomic", "true");
      document.body.appendChild(container);
    }

    const tone = type || "success";
    const iconName = tone === "success" ? "check" : tone === "error" ? "alert" : "info";

    const element = document.createElement("div");
    element.className = "toast toast--" + tone;
    element.setAttribute("role", "status");
    element.innerHTML =
      '<span class="toast-icon">' + icon(iconName, 18) + "</span>" +
      '<span class="toast-message">' + escapeHtml(message) + "</span>" +
      '<button class="toast-close" type="button" aria-label="Dismiss message">' + icon("close", 15) + "</button>";

    container.appendChild(element);
    requestAnimationFrame(function () {
      element.classList.add("is-visible");
    });

    const timer = window.setTimeout(function () {
      dismiss();
    }, 4500);

    function dismiss() {
      window.clearTimeout(timer);
      element.classList.remove("is-visible");
      window.setTimeout(function () {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      }, 250);
    }

    element.querySelector(".toast-close").addEventListener("click", dismiss);
  }

  /** Shows the message under one input (and marks it invalid). */
  function showFieldError(field, message) {
    if (!field || !field.name) {
      return;
    }
    const wrapper = field.closest(".field");
    const error = wrapper ? wrapper.querySelector(".field-error") : null;

    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");

    if (error) {
      error.textContent = message;
      error.classList.add("is-visible");
      field.setAttribute("aria-describedby", error.id || "");
    }
  }

  /** Clears the message under one input. */
  function clearFieldError(field) {
    if (!field || !field.name) {
      return;
    }
    const wrapper = field.closest(".field");
    const error = wrapper ? wrapper.querySelector(".field-error") : null;

    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");

    if (error) {
      error.textContent = "";
      error.classList.remove("is-visible");
    }
  }

  /** Clears every error shown inside a form. */
  function clearFormErrors(form) {
    $$(".is-invalid", form).forEach(function (field) {
      clearFieldError(field);
    });
    const summary = form.querySelector("[data-form-summary]");
    if (summary) {
      summary.hidden = true;
      summary.innerHTML = "";
    }
  }

  /**
   * Shows every error of a validation result, focuses the first
   * invalid field, and prints a summary box at the top of the form.
   */
  function showErrors(form, errors, options) {
    const settings = options || {};
    clearFormErrors(form);

    const names = Object.keys(errors);
    if (names.length === 0) {
      return;
    }

    for (const name of names) {
      const field = form.elements[name];
      if (field && field.length !== undefined && !field.tagName) {
        // RadioNodeList (radio buttons) → use the first option
        showFieldError(field[0], errors[name]);
      } else if (field) {
        showFieldError(field, errors[name]);
      }
    }

    // Summary box (only when the form has one).
    const summary = form.querySelector("[data-form-summary]");
    if (summary) {
      summary.hidden = false;
      summary.className = "form-summary form-summary--error";
      summary.setAttribute("role", "alert");
      summary.innerHTML =
        "<div><strong>" +
        icon("alert", 16) +
        " Please fix " +
        names.length +
        " problem" +
        (names.length > 1 ? "s" : "") +
        " below</strong><ul>" +
        names
          .map(function (name) {
            return "<li>" + escapeHtml(errors[name]) + "</li>";
          })
          .join("") +
        "</ul></div>";
    }

    // Move keyboard focus to the first problem.
    const firstField = form.elements[names[0]];
    const target = firstField && firstField.tagName ? firstField : firstField ? firstField[0] : null;
    if (target && typeof target.focus === "function") {
      target.focus();
      if (settings.scroll !== false) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  /** Big result panel inside a form (success message + details). */
  function renderFormSummary(container, options) {
    if (!container) {
      return;
    }
    const tone = options.tone || "success";
    container.hidden = false;
    container.className = "form-summary form-summary--" + tone;
    container.setAttribute("role", tone === "error" ? "alert" : "status");
    container.innerHTML =
      '<span class="form-summary-icon">' +
      icon(tone === "success" ? "check" : "alert", 20) +
      "</span>" +
      "<div><strong>" +
      escapeHtml(options.title || "") +
      "</strong><p>" +
      escapeHtml(options.message || "") +
      "</p>" +
      (options.extra || "") +
      "</div>";
  }

  /**
   * Binds live validation to a form:
   *  • on blur  → show the error straight away
   *  • on input → re-check only fields that already have an error
   *  (the actual rules are passed in as `validateFn`)
   */
  function bindLiveValidation(form, validateFn) {
    const touched = {};

    function checkField(field) {
      if (!field || !field.name) {
        return;
      }
      const errors = validateFn(validation.getValues(form));
      if (errors[field.name]) {
        showFieldError(field, errors[field.name]);
      } else {
        clearFieldError(field);
      }
    }

    form.addEventListener(
      "focusout",
      function (event) {
        const field = event.target;
        if (!field.name || field.type === "checkbox" || field.type === "radio") {
          return;
        }
        touched[field.name] = true;
        checkField(field);
      },
      true
    );

    form.addEventListener("input", function (event) {
      const field = event.target;
      if (field.name && touched[field.name]) {
        checkField(field);
      }
    });

    form.addEventListener("change", function (event) {
      const field = event.target;
      if (field.name) {
        touched[field.name] = true;
        checkField(field);
      }
    });

    return touched;
  }

  /* ======================================================
   *  6. SMALL RENDERING HELPERS
   * ==================================================== */

  /** Friendly empty state for lists that have no results. */
  function emptyState(message, iconName) {
    return (
      '<div class="empty-state">' +
      '<span class="empty-state-icon">' +
      icon(iconName || "search", 28) +
      "</span>" +
      "<p>" +
      escapeHtml(message) +
      "</p></div>"
    );
  }

  /** Animated number counter (used for the home page statistics). */
  function countUp(element, target, suffix) {
    if (!element) {
      return;
    }
    const finalText = Number(target).toLocaleString("en-US") + (suffix || "");
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      element.textContent = finalText;
      return;
    }

    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(target * eased);
      element.textContent = value.toLocaleString("en-US") + (suffix || "");
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  /**
   * Static HTML can say <span data-icon="pin"></span> — this
   * function swaps every such element for a real SVG icon.
   */
  function renderIcons() {
    $$("[data-icon]").forEach(function (node) {
      if (node.dataset.iconDone) {
        return;
      }
      const size = Number(node.dataset.iconSize) || 20;
      node.innerHTML = icon(node.dataset.icon, size);
      node.dataset.iconDone = "true";
    });
  }

  /** Reveal-on-scroll: adds .is-visible to .reveal elements. */
  function initRevealEffects() {
    // Tells the <head> safety net that the reveal effects are live,
    // so the page is allowed to hide .reveal elements at all.
    window.__HMS_REVEAL_OK = true;

    const items = $$(".reveal");
    if (items.length === 0) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ======================================================
   *  7. PUBLIC API
   * ==================================================== */
  return {
    $: $,
    $$: $$,
    icon: icon,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    relativeDayLabel: relativeDayLabel,
    formatTime: formatTime,
    initials: initials,
    nameHue: nameHue,
    statusTone: statusTone,
    statusLabel: statusLabel,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    fillHospitalInfo: fillHospitalInfo,
    initHeader: initHeader,
    toast: toast,
    showFieldError: showFieldError,
    clearFieldError: clearFieldError,
    clearFormErrors: clearFormErrors,
    showErrors: showErrors,
    renderFormSummary: renderFormSummary,
    bindLiveValidation: bindLiveValidation,
    emptyState: emptyState,
    countUp: countUp,
    renderIcons: renderIcons,
    initRevealEffects: initRevealEffects
  };
})();
