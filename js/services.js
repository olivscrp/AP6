/**
 * =============================================================
 *  services.js  —  Hospital departments & medical services
 * =============================================================
 *  Used by two pages:
 *    • services.html → full grid with search + category filter
 *    • index.html    → preview of the first few services
 *
 *  Concepts: array methods (map / filter / some), template
 *  literals, event handling (input, click), DOM rendering.
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.services = (function () {
  "use strict";

  const data = HMS.data;
  const ui = HMS.ui;
  const $ = ui.$;
  const $$ = ui.$$;

  /* --------------------------------------------------------
   *  Current filter state (kept simple on purpose)
   * ------------------------------------------------------ */
  const state = { query: "", category: "All" };

  /* --------------------------------------------------------
   *  HTML for a single department card
   * ------------------------------------------------------ */
  function departmentCard(dept) {
    const doctorCount = data.getDoctorsByDepartment(dept.id).length;
    const doctorLabel = doctorCount > 0 ? doctorCount + " doctor" + (doctorCount > 1 ? "s" : "") : "Specialist team";

    // Array method: slice + map → only the first 3 highlights.
    const highlights = dept.highlights
      .slice(0, 3)
      .map(function (item) {
        return "<li>" + ui.icon("check", 15) + "<span>" + ui.escapeHtml(item) + "</span></li>";
      })
      .join("");

    return (
      '<article class="card service-card card-in" id="' +
      ui.escapeHtml(dept.id) +
      '" data-category="' +
      ui.escapeHtml(dept.category) +
      '">' +
      '<div class="service-card-top">' +
      '<span class="service-icon service-icon--' +
      ui.escapeHtml(dept.category.toLowerCase()) +
      '">' +
      ui.icon(dept.icon, 26) +
      "</span>" +
      '<span class="chip">' +
      ui.escapeHtml(dept.category) +
      "</span>" +
      "</div>" +
      "<h3>" +
      ui.escapeHtml(dept.name) +
      "</h3>" +
      "<p>" +
      ui.escapeHtml(dept.description) +
      "</p>" +
      '<ul class="tick-list">' +
      highlights +
      "</ul>" +
      '<div class="service-meta">' +
      "<span>" +
      ui.icon("user", 14) +
      " " +
      doctorLabel +
      "</span>" +
      "<span>" +
      ui.icon("pin", 14) +
      " " +
      ui.escapeHtml(dept.room) +
      "</span>" +
      "</div>" +
      '<div class="card-actions">' +
      '<a class="btn btn-ghost btn-sm" href="doctors.html?department=' +
      ui.escapeHtml(dept.id) +
      '">View doctors</a>' +
      '<a class="btn btn-primary btn-sm" href="appointment.html?department=' +
      ui.escapeHtml(dept.id) +
      '">Book now</a>' +
      "</div></article>"
    );
  }

  /* --------------------------------------------------------
   *  Filtering logic (pure → easy to test / explain)
   * ------------------------------------------------------ */
  function matchesFilters(dept) {
    const query = state.query.toLowerCase();
    const inCategory = state.category === "All" || dept.category === state.category;

    if (!inCategory) {
      return false;
    }
    if (query === "") {
      return true;
    }

    // Conditionals + array method: some() → "any field matches?"
    const searchable = [dept.name, dept.description, dept.room].concat(dept.highlights);
    return searchable.some(function (text) {
      return text.toLowerCase().includes(query);
    });
  }

  function renderInto(container, list) {
    if (!container) {
      return;
    }
    container.innerHTML = list.map(departmentCard).join("");
  }

  /* --------------------------------------------------------
   *  Page: services.html
   * ------------------------------------------------------ */
  function renderFilterChips() {
    const chipBar = $("#service-filters");
    if (!chipBar) {
      return;
    }

    // Data → buttons (array method: map).
    chipBar.innerHTML = data
      .getServiceCategories()
      .map(function (category) {
        const active = category === state.category ? " is-active" : "";
        return (
          '<button class="chip-btn' +
          active +
          '" type="button" data-category="' +
          ui.escapeHtml(category) +
          '" aria-pressed="' +
          (category === state.category) +
          '">' +
          ui.escapeHtml(category) +
          "</button>"
        );
      })
      .join("");
  }

  function refresh() {
    const grid = $("#services-grid");
    const count = $("#service-count");
    const empty = $("#services-empty");
    const results = data.departments.filter(matchesFilters);

    renderInto(grid, results);

    if (count) {
      count.textContent =
        results.length + " service" + (results.length === 1 ? "" : "s") +
        (state.category !== "All" ? " in " + state.category : "") +
        (state.query ? ' matching "' + state.query + '"' : "");
    }

    if (empty) {
      empty.hidden = results.length !== 0;
      if (results.length === 0) {
        empty.innerHTML = ui.emptyState("No services match that search. Try another keyword.", "search");
      }
    }
  }

  function initServicesPage() {
    renderFilterChips();
    refresh();

    // Event: typing in the search box.
    const search = $("#service-search");
    if (search) {
      search.addEventListener("input", function (event) {
        state.query = event.target.value.trim();
        refresh();
      });
    }

    // Event: clicking a category chip (delegated on the bar).
    const chipBar = $("#service-filters");
    if (chipBar) {
      chipBar.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-category]");
        if (!button) {
          return;
        }
        state.category = button.dataset.category;

        $$(".chip-btn", chipBar).forEach(function (chip) {
          const active = chip.dataset.category === state.category;
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        refresh();
      });
    }

    // Reset button.
    const reset = $("#service-reset");
    if (reset) {
      reset.addEventListener("click", function () {
        state.query = "";
        state.category = "All";
        if (search) {
          search.value = "";
        }
        renderFilterChips();
        refresh();
        ui.toast("Filters cleared.", "info");
      });
    }
  }

  /* --------------------------------------------------------
   *  Home page preview (first 6 departments)
   * ------------------------------------------------------ */
  function renderPreview(targetId, limit) {
    const target = $(targetId);
    if (!target) {
      return;
    }
    renderInto(target, data.departments.slice(0, limit || 6));
  }

  return {
    state: state,
    departmentCard: departmentCard,
    initServicesPage: initServicesPage,
    renderPreview: renderPreview,
    refresh: refresh
  };
})();
