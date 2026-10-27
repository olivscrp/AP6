/**
 * =============================================================
 *  validation.js  —  Form validation rules (pure logic)
 * =============================================================
 *  This file only CHECKS values and returns messages. It never
 *  touches the page — the UI decides where to show the errors
 *  (see ui.js → showErrors / showFieldError).
 *
 *  Concepts used: functions, booleans, conditionals, string
 *  methods, regular expressions, template-free comparisons.
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.validation = (function () {
  "use strict";

  /* Regular expressions (patterns) used by the rules below. */
  const PATTERNS = {
    name: /^[A-Za-z][A-Za-z .'’-]{1,49}$/, // letters, spaces, hyphens, apostrophes
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, // simple, readable e-mail check
    phone: /^\+?[0-9\s().-]{7,20}$/, // at least 7 digits in the end
    lettersOnly: /^[A-Za-z ]+$/,
    number: /^\d+$/
  };

  /* --------------------------------------------------------
   *  Small reusable rule functions
   * ------------------------------------------------------ */
  function isEmpty(value) {
    return value === undefined || value === null || String(value).trim() === "";
  }

  function isName(value) {
    return PATTERNS.name.test(String(value).trim());
  }

  function isEmail(value) {
    return PATTERNS.email.test(String(value).trim());
  }

  /** Phone is valid when the pattern matches AND it has 7-15 digits. */
  function isPhone(value) {
    const text = String(value).trim();
    const digits = text.replace(/\D/g, ""); // \D = any non-digit
    return PATTERNS.phone.test(text) && digits.length >= 7 && digits.length <= 15;
  }

  function isNumberInRange(value, min, max) {
    if (!PATTERNS.number.test(String(value).trim())) {
      return false;
    }
    const number = Number(value);
    return number >= min && number <= max;
  }

  function hasMinimumLength(value, length) {
    return String(value).trim().length >= length;
  }

  /** Today or later (used for the appointment date). */
  function isDateNotInPast(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    return value >= HMS.data.todayISO();
  }

  function isDateWithinDays(value, maxDaysAhead) {
    const limit = HMS.data.offsetDateISO(maxDaysAhead);
    return value <= limit;
  }

  /**
   * A time slot is "in the future" when the chosen day is later
   * than today, OR it is today and the slot is not in the past.
   * Conditionals + string comparison — easy to explain on video.
   */
  function isTimeInFuture(dateValue, timeValue) {
    const today = HMS.data.todayISO();

    if (dateValue > today) {
      return true;
    }
    if (dateValue < today) {
      return false;
    }

    // Same day: compare "HH:MM" strings with the current time.
    const now = new Date();
    const current = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    return timeValue > current;
  }

  function isKnownTimeSlot(timeValue) {
    return HMS.data.timeSlots.indexOf(timeValue) !== -1;
  }

  /* --------------------------------------------------------
   *  Reading every named field of a form (loop)
   * ------------------------------------------------------ */
  function getValues(form) {
    const values = {};

    for (const field of form.elements) {
      if (!field.name) {
        continue; // skip buttons and unnamed elements
      }

      if (field.type === "checkbox") {
        values[field.name] = field.checked;
      } else if (field.type === "radio") {
        // radio groups: keep the value of the selected option
        if (field.checked) {
          values[field.name] = field.value;
        } else if (values[field.name] === undefined) {
          values[field.name] = "";
        }
      } else {
        values[field.name] = String(field.value).trim();
      }
    }
    return values;
  }

  /**
   * Removes empty optional fields from an error object so that
   * optional inputs (like "allergies") never show noise.
   */
  function withoutEmptyValues(errors) {
    const cleaned = {};
    for (const key of Object.keys(errors)) {
      if (errors[key]) {
        cleaned[key] = errors[key];
      }
    }
    return cleaned;
  }

  /* --------------------------------------------------------
   *  Public API
   * ------------------------------------------------------ */
  return {
    PATTERNS: PATTERNS,
    isEmpty: isEmpty,
    isName: isName,
    isEmail: isEmail,
    isPhone: isPhone,
    isNumberInRange: isNumberInRange,
    hasMinimumLength: hasMinimumLength,
    isDateNotInPast: isDateNotInPast,
    isDateWithinDays: isDateWithinDays,
    isTimeInFuture: isTimeInFuture,
    isKnownTimeSlot: isKnownTimeSlot,
    getValues: getValues,
    withoutEmptyValues: withoutEmptyValues
  };
})();
