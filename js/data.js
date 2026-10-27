/**
 * =============================================================
 *  data.js  —  Sample / fictional data for the hospital website
 * =============================================================
 *  Everything in this file is FICTIONAL and is used only for an
 *  academic project. No real doctors, patients or services exist.
 *
 *  Load order: this file must be loaded FIRST (it only defines
 *  the shared "HMS" namespace and plain data — no DOM work).
 * =============================================================
 */

// Every other file attaches itself to this single global object.
// (This is a simple "namespace / module pattern" — later weeks we
//  can swap these files for ES Modules without changing the data.)
window.HMS = window.HMS || {};

HMS.data = (function () {
  "use strict";

  /* ---------------------------------------------------------
   *  1. HOSPITAL INFORMATION  (objects)
   * ------------------------------------------------------- */
  const hospital = {
    name: "Meridian Health Hospital",
    shortName: "Meridian",
    tagline: "Compassionate care, every single day.",
    founded: 1998,
    address: "24 Lakeside Avenue, Greenfield City, GC 40212",
    phone: "+1 (800) 555-0142",
    email: "care@meridianhealth.example",
    emergencyPhone: "+1 (800) 555-0119",
    ambulancePhone: "+1 (800) 555-0100",
    receptionHours: "Mon – Fri, 8:00 AM – 8:00 PM",
    license: "Fictional demonstration clinic — no real medical licence"
  };

  /* ---------------------------------------------------------
   *  2. NAVIGATION  (array of objects)
   * ------------------------------------------------------- */
  const navItems = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "services", label: "Services", href: "services.html" },
    { id: "doctors", label: "Doctors", href: "doctors.html" },
    { id: "patients", label: "Register Patient", href: "patients.html" },
    { id: "manage", label: "Manage Appointments", href: "manage.html" }
  ];

  // The "Book Appointment" button is styled separately in the header.
  const ctaNavItem = { id: "appointment", label: "Book Appointment", href: "appointment.html" };

  /* ---------------------------------------------------------
   *  3. OPERATING HOURS  (array of objects)
   * ------------------------------------------------------- */
  const operatingHours = [
    { days: "Monday – Friday", hours: "8:00 AM – 8:00 PM", note: "General outpatient department" },
    { days: "Saturday", hours: "9:00 AM – 5:00 PM", note: "OPD + diagnostics" },
    { days: "Sunday", hours: "10:00 AM – 2:00 PM", note: "Limited outpatient clinic" },
    { days: "Public holidays", hours: "10:00 AM – 1:00 PM", note: "Urgent care only" },
    { days: "Emergency & ambulance", hours: "Open 24 hours", note: "All days of the year", highlight: true }
  ];

  /* ---------------------------------------------------------
   *  4. DEPARTMENTS / SERVICES  (array of objects)
   * ------------------------------------------------------- */
  const departments = [
    {
      id: "cardiology",
      name: "Cardiology",
      icon: "heart",
      category: "Consultation",
      room: "Block A · Level 2",
      description:
        "Complete heart care, from routine ECG screening and echocardiography to cardiac rehabilitation after treatment.",
      highlights: ["ECG & Echocardiography", "Treadmill (TMT) test", "Heart-failure clinic", "24/7 cardiac ambulance"]
    },
    {
      id: "neurology",
      name: "Neurology",
      icon: "activity",
      category: "Consultation",
      room: "Block A · Level 3",
      description:
        "Diagnosis and long-term management of conditions affecting the brain, spine, nerves and muscles.",
      highlights: ["EEG & nerve conduction", "Stroke & headache clinic", "Epilepsy care", "Movement disorders"]
    },
    {
      id: "orthopedics",
      name: "Orthopedics",
      icon: "bone",
      category: "Surgical",
      room: "Block B · Level 1",
      description:
        "Treatment for bones, joints and sports injuries — including physiotherapy-led recovery plans.",
      highlights: ["Joint replacement", "Arthroscopy", "Fracture care", "Sports injury rehab"]
    },
    {
      id: "pediatrics",
      name: "Pediatrics",
      icon: "baby",
      category: "Consultation",
      room: "Block C · Level 1",
      description:
        "Friendly and gentle care for newborns, children and teenagers, with a dedicated vaccination clinic.",
      highlights: ["Newborn checks", "Vaccination clinic", "Child development", "Paediatric emergencies"]
    },
    {
      id: "dermatology",
      name: "Dermatology",
      icon: "sparkle",
      category: "Consultation",
      room: "Block C · Level 2",
      description:
        "Skin, hair and nail care using modern diagnostic tools, from acne treatment to minor procedures.",
      highlights: ["Acne & eczema care", "Skin biopsy", "Allergy testing", "Hair & nail clinic"]
    },
    {
      id: "ent",
      name: "ENT (Ear, Nose & Throat)",
      icon: "waves",
      category: "Consultation",
      room: "Block B · Level 2",
      description:
        "Care for hearing, voice, sinus, throat and balance problems for both children and adults.",
      highlights: ["Audiometry", "Sinus & allergy care", "Tonsil surgery", "Vertigo clinic"]
    },
    {
      id: "gynecology",
      name: "Obstetrics & Gynecology",
      icon: "flower",
      category: "Surgical",
      room: "Block C · Level 3",
      description:
        "Women's health at every stage, including antenatal care, scans, and menopause support.",
      highlights: ["Antenatal care", "Ultrasound scan", "Menopause clinic", "Minor procedures"]
    },
    {
      id: "general-medicine",
      name: "General Medicine",
      icon: "stethoscope",
      category: "Consultation",
      room: "OPD · Ground floor",
      description:
        "Everyday healthcare, full body check-ups and follow-up care for diabetes, blood pressure and more.",
      highlights: ["General consultation", "Full body check-up", "Diabetes & BP follow-up", "Travel advice"]
    },
    {
      id: "emergency",
      name: "Emergency & Trauma",
      icon: "alert",
      category: "Emergency",
      room: "Emergency wing · Ground floor",
      description:
        "Round-the-clock emergency response with an on-call specialist team and a fully equipped trauma bay.",
      highlights: ["24/7 emergency room", "Ambulance & trauma", "Stabilisation unit", "On-call specialists"],
      emergency: true
    },
    {
      id: "diagnostics",
      name: "Diagnostics & Laboratory",
      icon: "flask",
      category: "Diagnostic",
      room: "Block D · Ground floor",
      description:
        "Fast, accurate laboratory testing with same-day reports for most routine tests and health packages.",
      highlights: ["Blood & urine tests", "Pathology", "Microbiology", "Health packages"]
    },
    {
      id: "radiology",
      name: "Radiology & Imaging",
      icon: "scan",
      category: "Diagnostic",
      room: "Block D · Level 1",
      description:
        "Imaging services that help doctors see what matters quickly — X-ray, ultrasound, CT and MRI screening.",
      highlights: ["X-ray & ultrasound", "CT scan", "MRI screening", "Reports within 24 hours"]
    },
    {
      id: "pharmacy",
      name: "Pharmacy & Rehab",
      icon: "medkit",
      category: "Support",
      room: "Main lobby · Ground floor",
      description:
        "In-house pharmacy, physiotherapy and diet counselling to complete your treatment plan.",
      highlights: ["Medicines & refills", "Physiotherapy", "Diet counselling", "Home-care advice"]
    }
  ];

  /* ---------------------------------------------------------
   *  5. DOCTORS  (array of objects)
   * ------------------------------------------------------- */
  const doctors = [
    {
      id: "DR-01",
      name: "Dr. Aanya Sharma",
      departmentId: "cardiology",
      qualification: "MBBS, MD (Cardiology)",
      experience: 14,
      fee: 60,
      languages: ["English", "Hindi"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      shifts: ["09:00 AM – 01:00 PM"],
      status: "available",
      featured: true,
      bio: "Focuses on preventive cardiology and long-term heart-failure management."
    },
    {
      id: "DR-02",
      name: "Dr. Rohan Mehta",
      departmentId: "cardiology",
      qualification: "MBBS, DM (Cardiology)",
      experience: 9,
      fee: 55,
      languages: ["English", "Gujarati"],
      availability: ["Tue", "Thu", "Sat"],
      shifts: ["04:00 PM – 08:00 PM"],
      status: "available",
      bio: "Interventional cardiology with a special interest in angioplasty."
    },
    {
      id: "DR-03",
      name: "Dr. Kabir Nair",
      departmentId: "neurology",
      qualification: "MBBS, MD, DM (Neurology)",
      experience: 16,
      fee: 70,
      languages: ["English", "Malayalam"],
      availability: ["Mon", "Wed", "Fri"],
      shifts: ["10:00 AM – 02:00 PM"],
      status: "available",
      featured: true,
      bio: "Treats epilepsy, migraine and stroke recovery cases."
    },
    {
      id: "DR-04",
      name: "Dr. Meera Iyer",
      departmentId: "orthopedics",
      qualification: "MBBS, MS (Orthopedics)",
      experience: 12,
      fee: 65,
      languages: ["English", "Tamil"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      shifts: ["09:00 AM – 01:00 PM"],
      status: "available",
      bio: "Joint replacement and minimally invasive knee surgery."
    },
    {
      id: "DR-05",
      name: "Dr. Samuel George",
      departmentId: "orthopedics",
      qualification: "MBBS, MS (Orthopedics), Fellowship",
      experience: 8,
      fee: 60,
      languages: ["English"],
      availability: ["Tue", "Thu"],
      shifts: ["04:00 PM – 08:00 PM"],
      status: "available",
      bio: "Sports injuries, arthroscopy and rehabilitation planning."
    },
    {
      id: "DR-06",
      name: "Dr. Riya Kapoor",
      departmentId: "pediatrics",
      qualification: "MBBS, MD (Pediatrics)",
      experience: 11,
      fee: 50,
      languages: ["English", "Hindi"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      shifts: ["10:00 AM – 02:00 PM"],
      status: "available",
      featured: true,
      bio: "Newborn care, vaccinations and child development clinics."
    },
    {
      id: "DR-07",
      name: "Dr. Arjun Reddy",
      departmentId: "dermatology",
      qualification: "MBBS, MD (Dermatology)",
      experience: 7,
      fee: 45,
      languages: ["English", "Telugu"],
      availability: ["Mon", "Wed", "Fri", "Sat"],
      shifts: ["04:00 PM – 08:00 PM"],
      status: "available",
      bio: "Acne, eczema and allergy-related skin conditions."
    },
    {
      id: "DR-08",
      name: "Dr. Natasha Bose",
      departmentId: "ent",
      qualification: "MBBS, MS (ENT)",
      experience: 10,
      fee: 55,
      languages: ["English", "Bengali"],
      availability: ["Tue", "Thu", "Sat"],
      shifts: ["09:00 AM – 01:00 PM"],
      status: "available",
      bio: "Hearing assessment, sinus care and vertigo treatment."
    },
    {
      id: "DR-09",
      name: "Dr. Farida Khan",
      departmentId: "gynecology",
      qualification: "MBBS, MS (Obstetrics & Gynecology)",
      experience: 15,
      fee: 65,
      languages: ["English", "Urdu", "Hindi"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      shifts: ["11:00 AM – 03:00 PM"],
      status: "available",
      bio: "Antenatal care, women's health and minor procedures."
    },
    {
      id: "DR-10",
      name: "Dr. Ethan D'Souza",
      departmentId: "general-medicine",
      qualification: "MBBS, MD (General Medicine)",
      experience: 6,
      fee: 40,
      languages: ["English"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      shifts: ["09:00 AM – 05:00 PM"],
      status: "on-leave",
      bio: "General check-ups and chronic disease follow-up."
    },
    {
      id: "DR-11",
      name: "Dr. Priya Menon",
      departmentId: "emergency",
      qualification: "MBBS, MD (Emergency Medicine)",
      experience: 13,
      fee: 70,
      languages: ["English", "Hindi"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      shifts: ["24-hour rotation"],
      status: "available",
      bio: "Leads the trauma response team in the emergency wing."
    },
    {
      id: "DR-12",
      name: "Dr. Vikram Rao",
      departmentId: "radiology",
      qualification: "MBBS, MD (Radiodiagnosis)",
      experience: 18,
      fee: 65,
      languages: ["English", "Kannada"],
      availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      shifts: ["09:00 AM – 05:00 PM"],
      status: "available",
      bio: "Ultrasound, CT and MRI reporting."
    }
  ];

  /* ---------------------------------------------------------
   *  6. HELPER FUNCTIONS FOR THE DATA  (functions + loops)
   * ------------------------------------------------------- */

  /**
   * Formats a JavaScript Date as a local "YYYY-MM-DD" string.
   * (We build it by hand instead of toISOString() so the date
   *  never shifts by a day because of the user's time-zone.)
   */
  function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  /** Returns today's date as a local "YYYY-MM-DD" string. */
  function todayISO() {
    return toISODate(new Date());
  }

  /** Returns a date `days` away from today (can be negative). */
  function offsetDateISO(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return toISODate(date);
  }

  /** Short name of today, e.g. "Mon". */
  function todayShortName() {
    return new Date().toLocaleDateString("en-US", { weekday: "short" });
  }

  function getDepartmentById(departmentId) {
    return departments.find(function (dept) {
      return dept.id === departmentId;
    });
  }

  function getDoctorById(doctorId) {
    return doctors.find(function (doctor) {
      return doctor.id === doctorId;
    });
  }

  /** Array method: filter — returns every doctor of one department. */
  function getDoctorsByDepartment(departmentId) {
    return doctors.filter(function (doctor) {
      return doctor.departmentId === departmentId;
    });
  }

  /** Builds the appointment drop-down time slots with nested loops. */
  function buildTimeSlots() {
    const slots = [];
    const ranges = [
      { start: 9, end: 13 },
      { start: 14, end: 18 }
    ];

    for (const range of ranges) {
      for (let hour = range.start; hour < range.end; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const hh = String(hour).padStart(2, "0");
          const mm = String(minute).padStart(2, "0");
          slots.push(hh + ":" + mm);
        }
      }
    }
    return slots;
  }

  /** Array methods: map + Set — unique service categories for filter buttons. */
  function getServiceCategories() {
    const names = departments.map(function (dept) {
      return dept.category;
    });
    return ["All"].concat(Array.from(new Set(names)));
  }

  /* ---------------------------------------------------------
   *  7. SEED DATA FOR localStorage  (fictional records)
   * ------------------------------------------------------- */
  const appointmentStatuses = [
    { id: "confirmed", label: "Confirmed", tone: "success" },
    { id: "pending", label: "Pending", tone: "warning" },
    { id: "completed", label: "Completed", tone: "info" },
    { id: "cancelled", label: "Cancelled", tone: "danger" }
  ];

  const seedAppointments = function () {
    return [
      {
        id: "APT-1001",
        patientName: "Emma Carter",
        phone: "+1 (555) 013-2210",
        email: "emma.carter@example.com",
        departmentId: "cardiology",
        doctorId: "DR-01",
        date: offsetDateISO(-2),
        time: "09:30",
        reason: "Routine follow-up after a stress test",
        status: "completed",
        createdAt: offsetDateISO(-6)
      },
      {
        id: "APT-1002",
        patientName: "Olivia Reed",
        phone: "+1 (555) 013-4471",
        email: "olivia.reed@example.com",
        departmentId: "neurology",
        doctorId: "DR-03",
        date: offsetDateISO(-1),
        time: "15:00",
        reason: "Migraine treatment review",
        status: "completed",
        createdAt: offsetDateISO(-5)
      },
      {
        id: "APT-1003",
        patientName: "Liam Brooks",
        phone: "+1 (555) 013-8890",
        email: "liam.brooks@example.com",
        departmentId: "orthopedics",
        doctorId: "DR-04",
        date: offsetDateISO(0),
        time: "10:00",
        reason: "Knee pain after a weekend football injury",
        status: "confirmed",
        createdAt: offsetDateISO(-3)
      },
      {
        id: "APT-1004",
        patientName: "Noah Patel",
        phone: "+1 (555) 013-2027",
        email: "noah.patel@example.com",
        departmentId: "dermatology",
        doctorId: "DR-07",
        date: offsetDateISO(1),
        time: "14:30",
        reason: "Skin allergy consultation",
        status: "pending",
        createdAt: offsetDateISO(-1)
      },
      {
        id: "APT-1005",
        patientName: "Ava Thompson",
        phone: "+1 (555) 013-6613",
        email: "ava.thompson@example.com",
        departmentId: "gynecology",
        doctorId: "DR-09",
        date: offsetDateISO(2),
        time: "09:00",
        reason: "Antenatal check-up",
        status: "confirmed",
        createdAt: offsetDateISO(-2)
      },
      {
        id: "APT-1006",
        patientName: "Mason Clark",
        phone: "+1 (555) 013-7754",
        email: "mason.clark@example.com",
        departmentId: "general-medicine",
        doctorId: "DR-10",
        date: offsetDateISO(3),
        time: "16:00",
        reason: "Blood pressure follow-up",
        status: "cancelled",
        createdAt: offsetDateISO(-4)
      },
      {
        id: "APT-1007",
        patientName: "Sophia Nguyen",
        phone: "+1 (555) 013-9932",
        email: "sophia.nguyen@example.com",
        departmentId: "pediatrics",
        doctorId: "DR-06",
        date: offsetDateISO(4),
        time: "11:30",
        reason: "Child vaccination appointment",
        status: "pending",
        createdAt: offsetDateISO(0)
      }
    ];
  };

  const seedPatients = function () {
    return [
      {
        id: "PAT-001",
        fullName: "Grace Miller",
        age: 34,
        gender: "Female",
        bloodGroup: "A+",
        phone: "+1 (555) 013-1188",
        email: "grace.miller@example.com",
        address: "12 Maple Street, Greenfield City",
        allergies: "Penicillin",
        registeredAt: offsetDateISO(-12)
      },
      {
        id: "PAT-002",
        fullName: "Daniel Okafor",
        age: 47,
        gender: "Male",
        bloodGroup: "O+",
        phone: "+1 (555) 013-3345",
        email: "daniel.okafor@example.com",
        address: "48 Riverbank Road, Greenfield City",
        allergies: "None",
        registeredAt: offsetDateISO(-8)
      },
      {
        id: "PAT-003",
        fullName: "Sofia Marino",
        age: 29,
        gender: "Female",
        bloodGroup: "B-",
        phone: "+1 (555) 013-5521",
        email: "sofia.marino@example.com",
        address: "5 Hillview Lane, Greenfield City",
        allergies: "Dust",
        registeredAt: offsetDateISO(-4)
      },
      {
        id: "PAT-004",
        fullName: "Ethan Cole",
        age: 8,
        gender: "Male",
        bloodGroup: "AB+",
        phone: "+1 (555) 013-6674",
        email: "ethan.cole@example.com",
        address: "90 Sunset Avenue, Greenfield City",
        allergies: "None",
        registeredAt: offsetDateISO(-1)
      }
    ];
  };

  /** Animated counters shown on the home page. */
  const stats = [
    { value: 25, suffix: "+", label: "Years of service" },
    { value: 50, suffix: "+", label: "Specialist doctors" },
    { value: 12000, suffix: "+", label: "Patients cared for" },
    { value: 24, suffix: "/7", label: "Emergency support" }
  ];

  /* ---------------------------------------------------------
   *  8. PUBLIC API OF THIS FILE
   * ------------------------------------------------------- */
  return {
    hospital: hospital,
    navItems: navItems,
    ctaNavItem: ctaNavItem,
    operatingHours: operatingHours,
    departments: departments,
    doctors: doctors,
    timeSlots: buildTimeSlots(),
    appointmentStatuses: appointmentStatuses,
    stats: stats,
    toISODate: toISODate,
    todayISO: todayISO,
    offsetDateISO: offsetDateISO,
    todayShortName: todayShortName,
    getDepartmentById: getDepartmentById,
    getDoctorById: getDoctorById,
    getDoctorsByDepartment: getDoctorsByDepartment,
    getServiceCategories: getServiceCategories,
    seedAppointments: seedAppointments,
    seedPatients: seedPatients
  };
})();
