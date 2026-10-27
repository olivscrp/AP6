/**
 * =============================================================
 *  storage.js  —  localStorage persistence for the website
 * =============================================================
 *  Responsibility: read/write ONLY. It knows nothing about the
 *  page, the forms or how things should look (separation of
 *  concerns — this keeps later weeks easy to add).
 *
 *  All demo data lives in the visitor's own browser. Nothing is
 *  sent anywhere. If localStorage is blocked (private mode or
 *  opening the file from a locked-down PC) we quietly fall back
 *  to a temporary in-memory object so the site still works.
 * =============================================================
 */

window.HMS = window.HMS || {};

HMS.storage = (function () {
  "use strict";

  /* Key names used in localStorage (versioned so we can upgrade later). */
  const KEYS = {
    appointments: "hms.appointments.v1",
    patients: "hms.patients.v1",
    seeded: "hms.seeded.v1"
  };

  /* Backup used when localStorage is unavailable. */
  const memoryStore = {};

  const isAvailable = (function () {
    try {
      const probeKey = "__hms_probe__";
      window.localStorage.setItem(probeKey, "1");
      window.localStorage.removeItem(probeKey);
      return true;
    } catch (error) {
      return false;
    }
  })();

  /** Reads JSON from a key, or returns the given default value. */
  function read(key, fallbackValue) {
    try {
      const raw = isAvailable ? window.localStorage.getItem(key) : memoryStore[key];
      return raw ? JSON.parse(raw) : fallbackValue;
    } catch (error) {
      console.warn("HMS.storage: could not read", key, error);
      return fallbackValue;
    }
  }

  /** Writes JSON to a key and returns true when it worked. */
  function write(key, value) {
    const raw = JSON.stringify(value);
    try {
      if (isAvailable) {
        window.localStorage.setItem(key, raw);
      } else {
        memoryStore[key] = raw;
      }
      return true;
    } catch (error) {
      console.warn("HMS.storage: could not write", key, error);
      memoryStore[key] = raw; // last resort: keep the session working
      return false;
    }
  }

  /** Removes a key. */
  function remove(key) {
    try {
      if (isAvailable) {
        window.localStorage.removeItem(key);
      }
      delete memoryStore[key];
    } catch (error) {
      console.warn("HMS.storage: could not remove", key, error);
    }
  }

  /* --------------------------------------------------------
   *  ID generation — loop + conditionals
   *  APT-1001, APT-1002 … keeps going: APT-1008, APT-1009 …
   * ------------------------------------------------------ */
  function generateId(prefix, items, startNumber) {
    let highest = startNumber - 1;

    for (const item of items) {
      const match = String(item.id).match(/(\d+)$/); // trailing digits
      if (match) {
        const number = Number(match[1]);
        if (number > highest) {
          highest = number;
        }
      }
    }
    return prefix + "-" + (highest + 1);
  }

  /* --------------------------------------------------------
   *  Appointments
   * ------------------------------------------------------ */
  function getAppointments() {
    return read(KEYS.appointments, []);
  }

  function saveAppointments(list) {
    return write(KEYS.appointments, list);
  }

  function addAppointment(record) {
    const list = getAppointments();
    list.push(record);
    saveAppointments(list);
    return record;
  }

  /** Array method: map — creates an updated copy of the list. */
  function updateAppointment(id, changes) {
    const list = getAppointments().map(function (item) {
      return item.id === id ? Object.assign({}, item, changes) : item;
    });
    saveAppointments(list);
    return list;
  }

  function removeAppointment(id) {
    const list = getAppointments().filter(function (item) {
      return item.id !== id;
    });
    saveAppointments(list);
    return list;
  }

  /* --------------------------------------------------------
   *  Patients
   * ------------------------------------------------------ */
  function getPatients() {
    return read(KEYS.patients, []);
  }

  function savePatients(list) {
    return write(KEYS.patients, list);
  }

  function addPatient(record) {
    const list = getPatients();
    list.push(record);
    savePatients(list);
    return record;
  }

  function removePatient(id) {
    const list = getPatients().filter(function (item) {
      return item.id !== id;
    });
    savePatients(list);
    return list;
  }

  /* --------------------------------------------------------
   *  First-run seeding — conditional
   * ------------------------------------------------------ */
  function ensureSeeded() {
    if (read(KEYS.seeded, false)) {
      return false; // data already exists → do nothing
    }
    saveAppointments(HMS.data.seedAppointments());
    savePatients(HMS.data.seedPatients());
    write(KEYS.seeded, true);
    return true;
  }

  /** Handy during a video demo: put the sample records back. */
  function resetDemoData() {
    remove(KEYS.appointments);
    remove(KEYS.patients);
    remove(KEYS.seeded);
    return ensureSeeded();
  }

  /* --------------------------------------------------------
   *  Public API
   * ------------------------------------------------------ */
  return {
    KEYS: KEYS,
    isAvailable: isAvailable,
    read: read,
    write: write,
    remove: remove,
    generateId: generateId,
    ensureSeeded: ensureSeeded,
    resetDemoData: resetDemoData,
    getAppointments: getAppointments,
    saveAppointments: saveAppointments,
    addAppointment: addAppointment,
    updateAppointment: updateAppointment,
    removeAppointment: removeAppointment,
    getPatients: getPatients,
    savePatients: savePatients,
    addPatient: addPatient,
    removePatient: removePatient
  };
})();
