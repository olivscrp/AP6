/**
 * =============================================================
 *  appointments.js  —  Booking form + appointment management
 * =============================================================
 *  Two responsibilities in one domain file:
 *    • appointment.html → validate + save a new appointment
 *    • manage.html      → search, filter, confirm, cancel
 *
 *  Concepts: functions, closures (module state), conditionals,
 *  loops, array methods (filter / map / find / some / reduce),
 *  event handling (submit, input, click with delegation),
 *  localStorage, URL query parameters.
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.appointments = (function () {
  "use strict";

  const data = HMS.data;
  const ui = HMS.ui;
  const storage = HMS.storage;
  const validation = HMS.validation;
  const $ = ui.$;
  const $$ = ui.$$;

  const BOOKING_MAX_DAYS_AHEAD = 90;

  /* =========================================================
   *  PART 1 — BOOKING PAGE (appointment.html)
   * ======================================================= */

  /** Fills the department <select> on the booking form. */
  function populateDepartmentSelect(select) {
    if (!select) {
      return;
    }
    const options = ['<option value="">Select a department</option>'];
    data.departments.forEach(function (dept) {
      options.push(
        '<option value="' + ui.escapeHtml(dept.id) + '">' + ui.escapeHtml(dept.name) + "</option>"
      );
    });
    select.innerHTML = options.join("");
  }

  /**
   * Fills the doctor <select>. When a department is chosen only
   * that department's doctors are shown (dependent drop-downs).
   */
  function populateDoctorSelect(select, departmentId, selectedDoctorId) {
    if (!select) {
      return;
    }

    const doctors = departmentId ? data.getDoctorsByDepartment(departmentId) : [];
    const options = ['<option value="">Select a doctor</option>'];

    doctors.forEach(function (doctor) {
      const disabled = doctor.status !== "available" ? " disabled" : "";
      const label =
        doctor.name + " — " + doctor.availability.join(", ") +
        (doctor.status !== "available" ? " (on leave)" : "");
      options.push(
        '<option value="' + ui.escapeHtml(doctor.id) + '"' + disabled + ">" +
        ui.escapeHtml(label) + "</option>"
      );
    });

    select.innerHTML = options.join("");
    select.disabled = doctors.length === 0;

    if (selectedDoctorId) {
      select.value = selectedDoctorId;
    }
  }

  /** Fills the time <select> from the generated time slots. */
  function populateTimeSelect(select) {
    if (!select) {
      return;
    }
    const options = ['<option value="">Select a time</option>'];
    data.timeSlots.forEach(function (slot) {
      options.push(
        '<option value="' + slot + '">' + ui.formatTime(slot) + "</option>"
      );
    });
    select.innerHTML = options.join("");
  }

  /** Registered patients are suggested in the "patient name" box. */
  function fillPatientDatalist() {
    const list = $("#patient-datalist");
    if (!list) {
      return;
    }
    list.innerHTML = storage
      .getPatients()
      .map(function (patient) {
        return '<option value="' + ui.escapeHtml(patient.fullName) + '"></option>';
      })
      .join("");
  }

  /**
   * Finds a double booking: same doctor + same date + same time
   * that is not cancelled. Uses array method: find().
   */
  function findSlotConflict(values) {
    if (!values.doctorId || !values.date || !values.time) {
      return null;
    }
    const clash = storage.getAppointments().find(function (item) {
      return (
        item.doctorId === values.doctorId &&
        item.date === values.date &&
        item.time === values.time &&
        item.status !== "cancelled"
      );
    });
    return clash ? clash : null;
  }

  /** All validation rules for the booking form → error object. */
  function validateBooking(values) {
    const errors = {};

    // --- patient details ---
    if (validation.isEmpty(values.patientName)) {
      errors.patientName = "Please enter the patient's full name.";
    } else if (!validation.isName(values.patientName)) {
      errors.patientName = "Names use 2–50 letters, spaces, hyphens or apostrophes.";
    }

    if (validation.isEmpty(values.phone)) {
      errors.phone = "A contact phone number is required.";
    } else if (!validation.isPhone(values.phone)) {
      errors.phone = "Enter a valid phone number (7–15 digits).";
    }

    if (validation.isEmpty(values.email)) {
      errors.email = "An email address is required for the confirmation.";
    } else if (!validation.isEmail(values.email)) {
      errors.email = "Enter a valid email address, e.g. name@example.com.";
    }

    // --- appointment choice ---
    if (validation.isEmpty(values.departmentId)) {
      errors.departmentId = "Choose a department.";
    }

    if (validation.isEmpty(values.doctorId)) {
      errors.doctorId = "Choose a doctor for this appointment.";
    }

    if (validation.isEmpty(values.date)) {
      errors.date = "Please choose an appointment date.";
    } else if (!validation.isDateNotInPast(values.date)) {
      errors.date = "The date cannot be in the past.";
    } else if (!validation.isDateWithinDays(values.date, BOOKING_MAX_DAYS_AHEAD)) {
      errors.date = "Appointments can be booked up to " + BOOKING_MAX_DAYS_AHEAD + " days ahead.";
    }

    if (validation.isEmpty(values.time)) {
      errors.time = "Please choose a time slot.";
    } else if (!validation.isKnownTimeSlot(values.time)) {
      errors.time = "Choose one of the listed clinic time slots.";
    } else if (!validation.isEmpty(values.date) && !validation.isTimeInFuture(values.date, values.time)) {
      errors.time = "That time has already passed — pick a later slot.";
    }

    // --- optional reason ---
    if (!validation.isEmpty(values.reason)) {
      if (values.reason.length < 5) {
        errors.reason = "Please add a little more detail (at least 5 characters).";
      } else if (values.reason.length > 200) {
        errors.reason = "Keep the reason under 200 characters.";
      }
    }

    // --- consent checkbox ---
    if (!values.consent) {
      errors.consent = "Please confirm that this is a demo booking.";
    }

    // --- double booking check ---
    const clash = findSlotConflict(values);
    if (clash) {
      const doctor = data.getDoctorById(clash.doctorId);
      errors.time =
        "That slot is already booked with " +
        (doctor ? doctor.name : "this doctor") +
        " on " +
        ui.formatDate(clash.date) +
        " at " +
        ui.formatTime(clash.time) +
        ".";
    }

    return validation.withoutEmptyValues(errors);
  }

  /** Builds the record that gets saved in localStorage. */
  function buildAppointmentRecord(values) {
    const list = storage.getAppointments();
    return {
      id: storage.generateId("APT", list, 1001),
      patientName: values.patientName,
      phone: values.phone,
      email: values.email,
      departmentId: values.departmentId,
      doctorId: values.doctorId,
      date: values.date,
      time: values.time,
      reason: values.reason || "Not specified",
      status: "pending",
      createdAt: data.todayISO()
    };
  }

  /** Success panel after a booking is stored. */
  function showBookingResult(record) {
    const panel = $("#booking-result");
    const form = $("#booking-form");
    if (!panel || !form) {
      return;
    }

    const doctor = data.getDoctorById(record.doctorId);
    const dept = data.getDepartmentById(record.departmentId);
    const card = form.closest(".form-card") || form;

    card.hidden = true;
    form.hidden = true;

    ui.renderFormSummary(panel, {
      tone: "success",
      title: "Appointment " + record.id + " has been requested!",
      message:
        "We have saved your request. The status is " +
        ui.statusLabel(record.status) +
        " — our reception team will call " +
        record.phone +
        " to confirm.",
      extra:
        '<dl class="result-grid">' +
        "<div><dt>Patient</dt><dd>" + ui.escapeHtml(record.patientName) + "</dd></div>" +
        "<div><dt>Department</dt><dd>" + ui.escapeHtml(dept ? dept.name : "—") + "</dd></div>" +
        "<div><dt>Doctor</dt><dd>" + ui.escapeHtml(doctor ? doctor.name : "—") + "</dd></div>" +
        "<div><dt>Date</dt><dd>" + ui.formatDate(record.date) + "</dd></div>" +
        "<div><dt>Time</dt><dd>" + ui.formatTime(record.time) + "</dd></div>" +
        "<div><dt>Contact</dt><dd>" + ui.escapeHtml(record.phone) + "</dd></div>" +
        "</dl>" +
        '<div class="card-actions">' +
        '<button class="btn btn-primary" type="button" id="book-another">' + ui.icon("plus", 16) + " Book another</button>" +
        '<a class="btn btn-soft" href="manage.html">' + ui.icon("clipboard", 16) + " Manage appointments</a>" +
        "</div>"
    });

    panel.scrollIntoView({ behavior: "smooth", block: "center" });
    ui.toast("Appointment " + record.id + " saved successfully.", "success");

    const again = $("#book-another");
    if (again) {
      again.addEventListener("click", function () {
        form.reset();
        form.hidden = false;
        card.hidden = false;
        panel.hidden = true;
        ui.clearFormErrors(form);
        populateDoctorSelect($("#doctor-select"), "", "");
        fillPatientDatalist();
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /** Wires up everything on appointment.html. */
  function initBookingPage() {
    const form = $("#booking-form");
    if (!form) {
      return;
    }

    const departmentSelect = $("#department-select");
    const doctorSelect = $("#doctor-select");
    const timeSelect = $("#time-select");
    const dateInput = $("#date-input");

    populateDepartmentSelect(departmentSelect);
    populateTimeSelect(timeSelect);
    fillPatientDatalist();

    // Cannot book in the past / too far ahead.
    if (dateInput) {
      dateInput.min = data.todayISO();
      dateInput.max = data.offsetDateISO(BOOKING_MAX_DAYS_AHEAD);
    }

    // Deep links: appointment.html?department=cardiology&doctor=DR-01
    const params = new URLSearchParams(window.location.search);
    const linkedDepartment = params.get("department");
    const linkedDoctor = params.get("doctor");

    if (linkedDepartment && data.getDepartmentById(linkedDepartment)) {
      departmentSelect.value = linkedDepartment;
      populateDoctorSelect(doctorSelect, linkedDepartment, linkedDoctor);
    } else if (linkedDoctor) {
      const doctor = data.getDoctorById(linkedDoctor);
      if (doctor) {
        departmentSelect.value = doctor.departmentId;
        populateDoctorSelect(doctorSelect, doctor.departmentId, doctor.id);
      }
    } else {
      populateDoctorSelect(doctorSelect, "", "");
    }

    // Live validation (errors appear while typing).
    ui.bindLiveValidation(form, validateBooking);

    // Reset button: clear any visible error messages too.
    form.addEventListener("reset", function () {
      window.setTimeout(function () {
        ui.clearFormErrors(form);
      }, 0);
    });

    // Dependent drop-down: changing the department reloads doctors.
    departmentSelect.addEventListener("change", function (event) {
      populateDoctorSelect(doctorSelect, event.target.value, "");
      ui.clearFieldError(doctorSelect);
    });

    // Submit: validate → save → show the result panel.
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const values = validation.getValues(form);
      const errors = validateBooking(values);

      if (Object.keys(errors).length > 0) {
        ui.showErrors(form, errors);
        ui.toast("Please fix the highlighted fields.", "error");
        return;
      }

      const record = buildAppointmentRecord(values);
      storage.addAppointment(record);
      showBookingResult(record);
    });
  }

  /* =========================================================
   *  PART 2 — MANAGEMENT PAGE (manage.html)
   * ======================================================= */

  const manageState = { query: "", status: "", departmentId: "", sort: "date-asc" };

  function filterAndSort(list) {
    const query = manageState.query.toLowerCase();

    // Array method: filter → keep only matching records.
    const filtered = list.filter(function (item) {
      if (manageState.status && item.status !== manageState.status) {
        return false;
      }
      if (manageState.departmentId && item.departmentId !== manageState.departmentId) {
        return false;
      }
      if (query === "") {
        return true;
      }
      const doctor = data.getDoctorById(item.doctorId);
      const searchable = [
        item.id,
        item.patientName,
        item.phone,
        item.email,
        doctor ? doctor.name : ""
      ];
      return searchable.some(function (text) {
        return text.toLowerCase().includes(query);
      });
    });

    // Array method: sort → put the list in the requested order.
    const sorted = filtered.slice();
    if (manageState.sort === "date-asc") {
      sorted.sort(function (a, b) {
        return (a.date + a.time).localeCompare(b.date + b.time);
      });
    } else if (manageState.sort === "date-desc") {
      sorted.sort(function (a, b) {
        return (b.date + b.time).localeCompare(a.date + a.time);
      });
    } else if (manageState.sort === "name") {
      sorted.sort(function (a, b) {
        return a.patientName.localeCompare(b.patientName);
      });
    } else if (manageState.sort === "id") {
      sorted.sort(function (a, b) {
        return a.id.localeCompare(b.id);
      });
    }
    return sorted;
  }

  function renderStats(list) {
    const target = $("#manage-stats");
    if (!target) {
      return;
    }

    const today = data.todayISO();
    const upcoming = list.filter(function (item) {
      return (item.status === "confirmed" || item.status === "pending") && item.date >= today;
    }).length;
    const completed = list.filter(function (item) {
      return item.status === "completed";
    }).length;
    const cancelled = list.filter(function (item) {
      return item.status === "cancelled";
    }).length;

    // Array method: reduce → count each status in one pass.
    const byStatus = list.reduce(function (accumulator, item) {
      accumulator[item.status] = (accumulator[item.status] || 0) + 1;
      return accumulator;
    }, {});

    const cards = [
      { label: "Total appointments", value: list.length, icon: "clipboard", tone: "primary" },
      { label: "Upcoming visits", value: upcoming, icon: "calendar", tone: "success" },
      { label: "Completed", value: completed, icon: "check", tone: "info" },
      { label: "Cancelled", value: cancelled, icon: "close", tone: "danger" }
    ];

    target.innerHTML = cards
      .map(function (card) {
        return (
          '<div class="stat-card stat-card--' + card.tone + '">' +
          '<span class="stat-card-icon">' + ui.icon(card.icon, 20) + "</span>" +
          "<div><span class=\"stat-value\">" + card.value + "</span>" +
          "<span class=\"stat-label\">" + card.label + "</span></div></div>"
        );
      })
      .join("");

    // Keep the byStatus object in the code so students can see
    // reduce() being used — log it for the demonstration.
    console.log("Appointments by status:", byStatus);
  }

  function appointmentRow(item) {
    const doctor = data.getDoctorById(item.doctorId);
    const dept = data.getDepartmentById(item.departmentId);
    const isPast = item.date < data.todayISO();

    // Conditionals: which action buttons should appear?
    let actions = "";
    if (item.status === "pending") {
      actions += '<button class="btn btn-success btn-sm" type="button" data-action="confirm" data-id="' + item.id + '">' +
        ui.icon("check", 14) + " Confirm</button> ";
    }
    if (item.status !== "cancelled" && item.status !== "completed") {
      actions += '<button class="btn btn-danger-soft btn-sm" type="button" data-action="cancel" data-id="' + item.id + '">' +
        ui.icon("close", 14) + " Cancel</button>";
    }
    if (actions === "") {
      actions = '<span class="no-actions">No actions</span>';
    }

    return (
      '<article class="appt-item card-in" data-id="' + ui.escapeHtml(item.id) + '">' +
      '<div class="appt-cell"><span class="cell-label">Appointment</span>' +
      '<span class="cell-value"><strong>' + ui.escapeHtml(item.id) + "</strong>" +
      "<small>" + ui.escapeHtml(dept ? dept.name : "—") + "</small></span></div>" +

      '<div class="appt-cell"><span class="cell-label">Patient</span>' +
      '<span class="cell-value">' + ui.escapeHtml(item.patientName) +
      "<small>" + ui.escapeHtml(item.phone) + "</small></span></div>" +

      '<div class="appt-cell"><span class="cell-label">Doctor</span>' +
      '<span class="cell-value">' + ui.escapeHtml(doctor ? doctor.name : "—") +
      "<small>" + ui.escapeHtml(doctor ? doctor.qualification : "") + "</small></span></div>" +

      '<div class="appt-cell"><span class="cell-label">Date & time</span>' +
      '<span class="cell-value"><strong>' + ui.formatDate(item.date) + "</strong>" +
      "<small>" + ui.formatTime(item.time) +
      (isPast && item.status !== "completed" ? " · past visit" : "") + "</small></span></div>" +

      '<div class="appt-cell"><span class="cell-label">Status</span>' +
      '<span class="cell-value"><span class="badge badge--' + ui.statusTone(item.status) + '">' +
      ui.escapeHtml(ui.statusLabel(item.status)) + "</span></span></div>" +

      '<div class="appt-cell appt-actions"><span class="cell-label">Actions</span>' +
      '<span class="cell-value appt-action-buttons">' + actions + "</span></div>" +
      "</article>"
    );
  }

  function refreshManage() {
    const list = storage.getAppointments();
    const visible = filterAndSort(list);

    renderStats(list);

    const container = $("#appointments-list");
    if (container) {
      container.innerHTML = visible.map(appointmentRow).join("");
    }

    const count = $("#result-count");
    if (count) {
      count.textContent = "Showing " + visible.length + " of " + list.length + " appointments";
    }

    const empty = $("#manage-empty");
    if (empty) {
      empty.hidden = visible.length !== 0;
      if (visible.length === 0) {
        empty.innerHTML = ui.emptyState(
          list.length === 0
            ? "No appointments yet. Book one from the appointment page."
            : "No appointments match your search or filters.",
          "calendar"
        );
      }
    }
  }

  function initManagePage() {
    const list = $("#appointments-list");
    if (!list) {
      return;
    }

    // Department filter options.
    const departmentSelect = $("#manage-department");
    if (departmentSelect) {
      const options = ['<option value="">All departments</option>'];
      data.departments.forEach(function (dept) {
        options.push(
          '<option value="' + ui.escapeHtml(dept.id) + '">' + ui.escapeHtml(dept.name) + "</option>"
        );
      });
      departmentSelect.innerHTML = options.join("");
    }

    refreshManage();

    const search = $("#manage-search");
    const statusSelect = $("#manage-status");
    const sortSelect = $("#manage-sort");

    if (search) {
      search.addEventListener("input", function (event) {
        manageState.query = event.target.value.trim();
        refreshManage();
      });
    }
    if (statusSelect) {
      statusSelect.addEventListener("change", function (event) {
        manageState.status = event.target.value;
        refreshManage();
      });
    }
    if (departmentSelect) {
      departmentSelect.addEventListener("change", function (event) {
        manageState.departmentId = event.target.value;
        refreshManage();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", function (event) {
        manageState.sort = event.target.value;
        refreshManage();
      });
    }

    const reset = $("#manage-clear");
    if (reset) {
      reset.addEventListener("click", function () {
        manageState.query = "";
        manageState.status = "";
        manageState.departmentId = "";
        manageState.sort = "date-asc";
        if (search) {
          search.value = "";
        }
        if (statusSelect) {
          statusSelect.value = "";
        }
        if (departmentSelect) {
          departmentSelect.value = "";
        }
        if (sortSelect) {
          sortSelect.value = "date-asc";
        }
        refreshManage();
        ui.toast("Filters cleared.", "info");
      });
    }

    // Event delegation: ONE listener for every Confirm/Cancel button.
    list.addEventListener("click", function (event) {
      const button = event.target.closest("button[data-action]");
      if (!button) {
        return;
      }

      const id = button.dataset.id;
      const action = button.dataset.action;
      const appointment = storage.getAppointments().find(function (item) {
        return item.id === id;
      });
      if (!appointment) {
        return;
      }

      if (action === "confirm") {
        storage.updateAppointment(id, { status: "confirmed" });
        refreshManage();
        ui.toast("Appointment " + id + " confirmed.", "success");
      }

      if (action === "cancel") {
        const approved = window.confirm(
          "Cancel appointment " + id + " for " + appointment.patientName + "?"
        );
        if (!approved) {
          return;
        }
        storage.updateAppointment(id, { status: "cancelled" });
        refreshManage();
        ui.toast("Appointment " + id + " has been cancelled.", "error");
      }
    });

    // Reset all demo data (handy before recording a demo video).
    const resetDemo = $("#reset-demo-data");
    if (resetDemo) {
      resetDemo.addEventListener("click", function () {
        const approved = window.confirm(
          "Restore the original sample appointments? Your changes will be lost."
        );
        if (!approved) {
          return;
        }
        storage.resetDemoData();
        refreshManage();
        ui.toast("Sample data restored.", "success");
      });
    }
  }

  /* =========================================================
   *  PUBLIC API
   * ======================================================= */
  return {
    validateBooking: validateBooking,
    findSlotConflict: findSlotConflict,
    initBookingPage: initBookingPage,
    initManagePage: initManagePage,
    refreshManage: refreshManage,
    manageState: manageState
  };
})();
