/**
 * =============================================================
 *  main.js  —  Application bootstrap (loaded LAST)
 * =============================================================
 *  1. Seeds localStorage on the first visit
 *  2. Renders the shared header + footer
 *  3. Decides which page-specific code to start (a switch on
 *     the body's data-page attribute — a simple "router")
 *  4. Starts the shared effects (counters, reveal, scrollspy)
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.app = (function () {
  "use strict";

  const data = HMS.data;
  const ui = HMS.ui;
  const storage = HMS.storage;
  const $ = ui.$;
  const $$ = ui.$$;

  /* --------------------------------------------------------
   *  Home page: animated statistics
   * ------------------------------------------------------ */
  function renderStats() {
    const target = $("#stats-grid");
    if (!target) {
      return;
    }

    // Array method: map → data objects become HTML cards.
    target.innerHTML = data.stats
      .map(function (stat, index) {
        return (
          '<div class="stat reveal" style="--delay:' + index * 80 + 'ms">' +
          '<span class="stat-value" data-count-to="' + stat.value + '" data-suffix="' +
          ui.escapeHtml(stat.suffix) + '">0</span>' +
          "<span class=\"stat-label\">" + ui.escapeHtml(stat.label) + "</span></div>"
        );
      })
      .join("");

    // Count each number up when it scrolls into view.
    const numbers = $$(".stat-value[data-count-to]", target);

    if (!("IntersectionObserver" in window)) {
      numbers.forEach(function (element) {
        ui.countUp(element, Number(element.dataset.countTo), element.dataset.suffix);
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            ui.countUp(entry.target, Number(entry.target.dataset.countTo), entry.target.dataset.suffix);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    numbers.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* --------------------------------------------------------
   *  Home page: operating hours table (built from data)
   * ------------------------------------------------------ */
  function renderOperatingHours() {
    const body = $("#hours-body");
    if (!body) {
      return;
    }

    // Loop over the array → one row per entry.
    body.innerHTML = data.operatingHours
      .map(function (row) {
        const highlight = row.highlight ? " is-highlighted" : "";
        return (
          '<div class="hours-row' + highlight + '">' +
          "<div><strong>" + ui.escapeHtml(row.days) + "</strong>" +
          "<small>" + ui.escapeHtml(row.note) + "</small></div>" +
          "<span>" + ui.escapeHtml(row.hours) + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  /* --------------------------------------------------------
   *  Home page: highlight the in-page section links while
   *  scrolling (IntersectionObserver on each section)
   * ------------------------------------------------------ */
  function initSectionSpy() {
    const nav = $("#section-nav");
    if (!nav || !("IntersectionObserver" in window)) {
      return;
    }

    const links = $$("#section-nav a");
    const sections = links
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          links.forEach(function (link) {
            const active = link.getAttribute("href") === "#" + entry.target.id;
            link.classList.toggle("is-active", active);
            if (active) {
              link.setAttribute("aria-current", "true");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* --------------------------------------------------------
   *  Page router
   * ------------------------------------------------------ */
  function startPage(page) {
    switch (page) {
      case "home":
        renderStats();
        renderOperatingHours();
        HMS.services.renderPreview("#services-preview", 6);
        HMS.doctors.renderPreview("#doctors-preview", 3);
        initSectionSpy();
        break;

      case "services":
        HMS.services.initServicesPage();
        break;

      case "doctors":
        HMS.doctors.initDoctorsPage();
        break;

      case "appointment":
        HMS.appointments.initBookingPage();
        break;

      case "patients":
        HMS.patients.initPatientsPage();
        break;

      case "manage":
        HMS.appointments.initManagePage();
        break;

      default:
        console.warn("HMS.app: unknown page id —", page);
    }
  }

  /* --------------------------------------------------------
   *  Back to top button
   * ------------------------------------------------------ */
  function initBackToTop() {
    const btn = $("#back-to-top");
    if (!btn) {
      return;
    }

    const onScroll = function () {
      const show = window.scrollY > 300;
      btn.classList.toggle("is-visible", show);
    };

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------
   *  Start everything once the HTML is ready
   * ------------------------------------------------------ */
  function start() {
    storage.ensureSeeded(); // first visit → write the sample data

    ui.renderHeader();
    ui.renderFooter();
    ui.initHeader();
    ui.fillHospitalInfo();
    ui.renderIcons();
    initBackToTop();

    const page = document.body.dataset.page || "home";
    startPage(page);

    ui.initRevealEffects();
  }

  return { start: start, startPage: startPage };
})();

// DOMContentLoaded: wait until every element exists before coding.
document.addEventListener("DOMContentLoaded", HMS.app.start);
