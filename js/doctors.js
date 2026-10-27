/**
 * =============================================================
 *  doctors.js  —  Doctor directory (search / filter / preview)
 * =============================================================
 *  Used by:
 *    • doctors.html → full directory with filters
 *    • index.html   → small "meet our specialists" preview
 *
 *  Concepts: objects, arrays, array methods, conditionals,
 *  DOM rendering, event handling, URL query parameters.
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.doctors = (function () {
  "use strict";

  const data = HMS.data;
  const ui = HMS.ui;
  const $ = ui.$;
  const $$ = ui.$$;

  const state = { query: "", departmentId: "", availability: "any" };

  /* --------------------------------------------------------
   *  Small helpers
   * ------------------------------------------------------ */
  function isAvailableToday(doctor) {
    return doctor.status === "available" && doctor.availability.includes(data.todayShortName());
  }

  function dayChips(doctor) {
    const today = data.todayShortName();
    return doctor.availability
      .map(function (day) {
        const isToday = day === today ? " is-today" : "";
        return '<li class="day-chip' + isToday + '">' + day + "</li>";
      })
      .join("");
  }

  /* --------------------------------------------------------
   *  HTML for one doctor card
   * ------------------------------------------------------ */
  function doctorCard(doctor) {
    const dept = data.getDepartmentById(doctor.departmentId);
    const onLeave = doctor.status !== "available";
    const todayAvailable = isAvailableToday(doctor);

    const statusBadge = onLeave
      ? '<span class="badge badge--danger">On leave</span>'
      : todayAvailable
        ? '<span class="badge badge--success">' + ui.icon("check", 13) + " Available today</span>"
        : '<span class="badge badge--muted">Not in today</span>';

    const action = onLeave
      ? '<button class="btn btn-soft btn-sm" type="button" disabled>Currently unavailable</button>'
      : '<a class="btn btn-primary btn-sm" href="appointment.html?doctor=' +
        ui.escapeHtml(doctor.id) +
        '&department=' +
        ui.escapeHtml(doctor.departmentId) +
        '">' +
        ui.icon("calendar", 15) +
        " Book appointment</a>";

    return (
      '<article class="card doctor-card card-in" data-status="' +
      ui.escapeHtml(doctor.status) +
      '">' +
      '<div class="doctor-card-head">' +
      '<span class="avatar" style="--avatar-hue:' +
      ui.nameHue(doctor.name) +
      '">' +
      ui.escapeHtml(ui.initials(doctor.name)) +
      "</span>" +
      "<div>" +
      "<h3>" +
      ui.escapeHtml(doctor.name) +
      "</h3>" +
      '<p class="doctor-qual">' +
      ui.escapeHtml(doctor.qualification) +
      "</p>" +
      "</div>" +
      statusBadge +
      "</div>" +
      '<p class="doctor-bio">' +
      ui.escapeHtml(doctor.bio) +
      "</p>" +
      '<div class="doctor-meta">' +
      '<span class="meta-item"><span class="meta-label">' +
      ui.icon("pin", 14) +
      " Department</span><strong>" +
      ui.escapeHtml(dept ? dept.name : "—") +
      "</strong></span>" +
      '<span class="meta-item"><span class="meta-label">' +
      ui.icon("award", 14) +
      " Experience</span><strong>" +
      doctor.experience +
      " years</strong></span>" +
      '<span class="meta-item"><span class="meta-label">' +
      ui.icon("star", 14) +
      " Consultation fee</span><strong>$" +
      doctor.fee +
      "</strong></span>" +
      "</div>" +
      '<div class="doctor-availability">' +
      '<span class="meta-label">' +
      ui.icon("clock", 14) +
      " Availability</span>" +
      '<ul class="day-chips">' +
      dayChips(doctor) +
      "</ul>" +
      '<p class="shift-note">' +
      ui.escapeHtml(doctor.shifts.join(" · ")) +
      " · Speaks " +
      ui.escapeHtml(doctor.languages.join(", ")) +
      "</p>" +
      "</div>" +
      '<div class="card-actions">' +
      action +
      '<a class="btn btn-ghost btn-sm" href="services.html#' +
      ui.escapeHtml(doctor.departmentId) +
      '">Department</a>' +
      "</div></article>"
    );
  }

  /* --------------------------------------------------------
   *  Filtering
   * ------------------------------------------------------ */
  function matchesFilters(doctor) {
    const dept = data.getDepartmentById(doctor.departmentId);
    const query = state.query.toLowerCase();

    if (state.departmentId && doctor.departmentId !== state.departmentId) {
      return false;
    }
    if (state.availability === "today" && !isAvailableToday(doctor)) {
      return false;
    }
    if (query === "") {
      return true;
    }

    const searchable = [doctor.name, doctor.qualification, doctor.bio, dept ? dept.name : ""];
    return searchable.some(function (text) {
      return text.toLowerCase().includes(query);
    });
  }

  function refresh() {
    const grid = $("#doctors-grid");
    const count = $("#doctor-count");
    const empty = $("#doctors-empty");
    const results = data.doctors.filter(matchesFilters);

    if (grid) {
      grid.innerHTML = results.map(doctorCard).join("");
    }
    if (count) {
      count.textContent =
        results.length + " doctor" + (results.length === 1 ? "" : "s") + " found";
    }
    if (empty) {
      empty.hidden = results.length !== 0;
      if (results.length === 0) {
        empty.innerHTML = ui.emptyState("No doctors match those filters. Try clearing them.", "user");
      }
    }
  }

  /** Fills the department <select> with every department. */
  function populateDepartmentFilter(select, withAllOption) {
    if (!select) {
      return;
    }
    const options = [];
    if (withAllOption) {
      options.push('<option value="">All departments</option>');
    } else {
      options.push('<option value="">Select a department</option>');
    }
    data.departments.forEach(function (dept) {
      options.push(
        '<option value="' + ui.escapeHtml(dept.id) + '">' + ui.escapeHtml(dept.name) + "</option>"
      );
    });
    select.innerHTML = options.join("");
  }

  /* --------------------------------------------------------
   *  Page: doctors.html
   * ------------------------------------------------------ */
  function initDoctorsPage() {
    const departmentSelect = $("#doctor-department");
    populateDepartmentFilter(departmentSelect, true);

    // Deep link: doctors.html?department=cardiology
    const params = new URLSearchParams(window.location.search);
    const linkedDepartment = params.get("department");
    if (linkedDepartment && data.getDepartmentById(linkedDepartment)) {
      state.departmentId = linkedDepartment;
    }
    if (departmentSelect) {
      departmentSelect.value = state.departmentId;
    }

    refresh();

    const search = $("#doctor-search");
    const availability = $("#doctor-availability");

    if (search) {
      search.addEventListener("input", function (event) {
        state.query = event.target.value.trim();
        refresh();
      });
    }
    if (departmentSelect) {
      departmentSelect.addEventListener("change", function (event) {
        state.departmentId = event.target.value;
        refresh();
      });
    }
    if (availability) {
      availability.addEventListener("change", function (event) {
        state.availability = event.target.value;
        refresh();
      });
    }

    const reset = $("#doctor-reset");
    if (reset) {
      reset.addEventListener("click", function () {
        state.query = "";
        state.departmentId = "";
        state.availability = "any";
        if (search) {
          search.value = "";
        }
        if (departmentSelect) {
          departmentSelect.value = "";
        }
        if (availability) {
          availability.value = "any";
        }
        refresh();
        ui.toast("Filters cleared.", "info");
      });
    }
  }

  /* --------------------------------------------------------
   *  Home page preview (featured doctors)
   * ------------------------------------------------------ */
  function renderPreview(targetId, limit) {
    const target = $(targetId);
    if (!target) {
      return;
    }
    const featured = data.doctors.filter(function (doctor) {
      return doctor.featured;
    });
    const list = featured.length >= (limit || 3) ? featured : data.doctors;
    target.innerHTML = list.slice(0, limit || 3).map(doctorCard).join("");
  }

  return {
    state: state,
    doctorCard: doctorCard,
    isAvailableToday: isAvailableToday,
    populateDepartmentFilter: populateDepartmentFilter,
    initDoctorsPage: initDoctorsPage,
    renderPreview: renderPreview,
    refresh: refresh
  };
})();
