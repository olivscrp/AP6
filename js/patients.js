/**
 * =============================================================
 *  patients.js  —  Patient registration + registered patients
 * =============================================================
 *  Used by patients.html:
 *    • registration form with validation (age, blood group …)
 *    • live list of the patients saved in localStorage
 *
 *  Concepts: objects, arrays, functions, conditionals, array
 *  methods (filter / map / reduce), form submit events, input
 *  events with search, window.confirm, DOM rendering.
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.patients = (function () {
  "use strict";

  const data = HMS.data;
  const ui = HMS.ui;
  const storage = HMS.storage;
  const validation = HMS.validation;
  const $ = ui.$;

  const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const GENDERS = ["Female", "Male", "Other", "Prefer not to say"];

  const state = { query: "" };

  /* --------------------------------------------------------
   *  Validation rules for the registration form
   * ------------------------------------------------------ */
  function validatePatient(values) {
    const errors = {};

    if (validation.isEmpty(values.fullName)) {
      errors.fullName = "Please enter the patient's full name.";
    } else if (!validation.isName(values.fullName)) {
      errors.fullName = "Use 2–50 letters, spaces, hyphens or apostrophes.";
    }

    if (validation.isEmpty(values.age)) {
      errors.age = "Age is required.";
    } else if (!validation.isNumberInRange(values.age, 0, 120)) {
      errors.age = "Age must be a whole number between 0 and 120.";
    }

    if (validation.isEmpty(values.gender)) {
      errors.gender = "Please choose an option.";
    }

    if (validation.isEmpty(values.bloodGroup)) {
      errors.bloodGroup = "Please choose a blood group.";
    }

    if (validation.isEmpty(values.phone)) {
      errors.phone = "A contact number is required.";
    } else if (!validation.isPhone(values.phone)) {
      errors.phone = "Enter a valid phone number (7–15 digits).";
    }

    // Email is OPTIONAL — but it must be valid when provided.
    if (!validation.isEmpty(values.email) && !validation.isEmail(values.email)) {
      errors.email = "Enter a valid email address, or leave it blank.";
    }

    if (validation.isEmpty(values.address)) {
      errors.address = "Please enter a home address.";
    } else if (!validation.hasMinimumLength(values.address, 6)) {
      errors.address = "The address looks too short.";
    }

    if (values.consent !== true) {
      errors.consent = "Please confirm this is a fictional demo record.";
    }

    return validation.withoutEmptyValues(errors);
  }

  /* --------------------------------------------------------
   *  Saving a new patient
   * ------------------------------------------------------ */
  function handleRegistrationSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    const values = validation.getValues(form);
    const errors = validatePatient(values);

    if (Object.keys(errors).length > 0) {
      ui.showErrors(form, errors);
      ui.toast("Please fix the highlighted fields.", "error");
      return;
    }

    const record = {
      id: storage.generateId("PAT", storage.getPatients(), 1),
      fullName: values.fullName,
      age: Number(values.age),
      gender: values.gender,
      bloodGroup: values.bloodGroup,
      phone: values.phone,
      email: values.email || "—",
      address: values.address,
      allergies: values.allergies || "None recorded",
      registeredAt: data.todayISO()
    };

    storage.addPatient(record);
    renderPatients();

    const summary = $("[data-patient-summary]");
    ui.renderFormSummary(summary, {
      tone: "success",
      title: record.fullName + " registered as " + record.id,
      message:
        "The record was saved in this browser only (localStorage). " +
        "It can be selected automatically when booking an appointment."
    });

    form.reset();
    ui.clearFormErrors(form);
    ui.toast("Patient " + record.id + " registered successfully.", "success");
  }

  /* --------------------------------------------------------
   *  Rendering the list of registered patients
   * ------------------------------------------------------ */
  function patientCard(patient) {
    return (
      '<article class="card patient-card card-in" data-id="' + ui.escapeHtml(patient.id) + '">' +
      '<div class="patient-card-head">' +
      '<span class="avatar" style="--avatar-hue:' + ui.nameHue(patient.fullName) + '">' +
      ui.escapeHtml(ui.initials(patient.fullName)) + "</span>" +
      "<div><h3>" + ui.escapeHtml(patient.fullName) + "</h3>" +
      "<p>" + ui.escapeHtml(patient.id) + " · registered " + ui.formatDate(patient.registeredAt) + "</p></div>" +
      '<span class="badge badge--blood">' + ui.escapeHtml(patient.bloodGroup) + "</span>" +
      "</div>" +
      '<ul class="patient-details">' +
      "<li><span>Age</span><strong>" + patient.age + " years</strong></li>" +
      "<li><span>Gender</span><strong>" + ui.escapeHtml(patient.gender) + "</strong></li>" +
      "<li><span>Phone</span><strong>" + ui.escapeHtml(patient.phone) + "</strong></li>" +
      "<li><span>Email</span><strong>" + ui.escapeHtml(patient.email) + "</strong></li>" +
      "<li class=\"patient-details-wide\"><span>Address</span><strong>" + ui.escapeHtml(patient.address) + "</strong></li>" +
      "<li class=\"patient-details-wide\"><span>Allergies</span><strong>" + ui.escapeHtml(patient.allergies) + "</strong></li>" +
      "</ul>" +
      '<div class="card-actions">' +
      '<a class="btn btn-primary btn-sm" href="appointment.html">' + ui.icon("calendar", 15) + " Book appointment</a>" +
      '<button class="btn btn-danger-soft btn-sm" type="button" data-delete="' + ui.escapeHtml(patient.id) + '">' +
      ui.icon("trash", 15) + " Delete</button>" +
      "</div></article>"
    );
  }

  function renderPatients() {
    const container = $("#patients-list");
    const count = $("#patient-count");
    const empty = $("#patients-empty");
    const all = storage.getPatients();

    const query = state.query.toLowerCase();
    const visible = all.filter(function (patient) {
      if (query === "") {
        return true;
      }
      const searchable = [patient.fullName, patient.id, patient.phone, patient.bloodGroup];
      return searchable.some(function (text) {
        return text.toLowerCase().includes(query);
      });
    });

    if (container) {
      container.innerHTML = visible.map(patientCard).join("");
    }

    if (count) {
      // Array method: reduce → count patients by blood group.
      const groups = all.reduce(function (accumulator, patient) {
        accumulator[patient.bloodGroup] = (accumulator[patient.bloodGroup] || 0) + 1;
        return accumulator;
      }, {});
      console.log("Registered patients by blood group:", groups);

      count.textContent =
        visible.length + " of " + all.length + " registered patient" + (all.length === 1 ? "" : "s");
    }

    if (empty) {
      empty.hidden = visible.length !== 0;
      if (visible.length === 0) {
        empty.innerHTML = ui.emptyState(
          all.length === 0
            ? "No patients registered yet — use the form above."
            : "No patients match your search.",
          "user"
        );
      }
    }
  }

  /* --------------------------------------------------------
   *  Page: patients.html
   * ------------------------------------------------------ */
  function initPatientsPage() {
    const form = $("#patient-form");
    if (!form) {
      return;
    }

    // Fill the blood-group <select> from an array (loop + map).
    const bloodSelect = $("#blood-group");
    if (bloodSelect) {
      bloodSelect.innerHTML =
        '<option value="">Select blood group</option>' +
        BLOOD_GROUPS.map(function (group) {
          return '<option value="' + group + '">' + group + "</option>";
        }).join("");
    }

    // Gender radios are generated too (array + map → HTML).
    const genderOptions = $("#gender-options");
    if (genderOptions) {
      genderOptions.innerHTML = GENDERS.map(function (gender) {
        return (
          '<label class="radio-chip">' +
          '<input type="radio" name="gender" value="' + ui.escapeHtml(gender) + '">' +
          "<span>" + ui.escapeHtml(gender) + "</span></label>"
        );
      }).join("");
    }

    renderPatients();
    ui.bindLiveValidation(form, validatePatient);
    form.addEventListener("submit", handleRegistrationSubmit);

    // Reset button: clear any visible error messages too.
    form.addEventListener("reset", function () {
      window.setTimeout(function () {
        ui.clearFormErrors(form);
      }, 0);
    });

    // Search box for the patient list.
    const search = $("#patient-search");
    if (search) {
      search.addEventListener("input", function (event) {
        state.query = event.target.value.trim();
        renderPatients();
      });
    }

    // Delete buttons — event delegation on the list.
    const list = $("#patients-list");
    if (list) {
      list.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-delete]");
        if (!button) {
          return;
        }
        const id = button.dataset.delete;
        const patient = storage.getPatients().find(function (item) {
          return item.id === id;
        });
        if (!patient) {
          return;
        }

        const approved = window.confirm("Delete the demo record for " + patient.fullName + "?");
        if (!approved) {
          return;
        }
        storage.removePatient(id);
        renderPatients();
        ui.toast("Record " + id + " deleted.", "error");
      });
    }
  }

  return {
    validatePatient: validatePatient,
    initPatientsPage: initPatientsPage,
    renderPatients: renderPatients,
    state: state
  };
})();
