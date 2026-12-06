/* ==============================
   1. Shared DOM helpers
   ============================== */
const select = (selector, parent = document) => parent.querySelector(selector);
const selectAll = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/* ==============================
   2. Navigation and back-to-top
   ============================== */
const navbar = select("#navbar");
const burger = select("#burger");
const navLinks = select("#navLinks");
const upBtn = select("#upBtn");

function closeMenu() {
  navLinks.classList.remove("open");
  burger.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
}

function toggleMenu() {
  const isOpen = navLinks.classList.toggle("open");

  burger.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
}

function initializeNavigation() {
  burger.addEventListener("click", toggleMenu);

  selectAll("a", navLinks).forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 50);
    upBtn.classList.toggle("show", window.scrollY >= 300);
  }, { passive: true });

  upBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* Highlight the navigation link for the section currently in view. */
function initializeActiveNavigation() {
  const sections = selectAll("main section[id]");
  const links = selectAll("#navLinks a");

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      links.forEach(link => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("active", isCurrent);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach(section => observer.observe(section));
}

/* ==============================
   3. Scroll animations
   ============================== */
function initializeFadeAnimations() {
  const elements = selectAll(".fade");

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      element.classList.add("show");

      // Remove the stagger delay once revealed so hover effects respond instantly.
      element.addEventListener("transitionend", event => {
        if (event.propertyName === "opacity") element.style.transitionDelay = "";
      });

      currentObserver.unobserve(element);
    });
  }, { threshold: 0.12 });

  elements.forEach((element, index) => {
    element.style.transitionDelay = `${(index % 4) * 90}ms`;
    observer.observe(element);
  });
}

/* ==============================
   4. Animated statistics
   ============================== */
function animateCounter(element, duration = 2000) {
  const target = Number(element.dataset.count);
  const startTime = performance.now();

  function updateCounter(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);

    element.textContent = Math.floor(target * easedProgress);

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    }
  }

  requestAnimationFrame(updateCounter);
}

function initializeCounters() {
  const counters = selectAll("[data-count]");

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      animateCounter(entry.target);
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.6 });

  counters.forEach(counter => observer.observe(counter));
}

/* ==============================
   5. Weekly class schedule
   ============================== */
const schedule = {
  Monday: [
    ["07:00", "Bodybuilding", "Marco Rossi"],
    ["12:00", "Yoga", "Sofia Conti"],
    ["18:30", "CrossFit", "Giulia Bianchi"]
  ],
  Tuesday: [
    ["07:00", "Cardio Blast", "Giulia Bianchi"],
    ["17:00", "Boxing", "Luca Romano"],
    ["19:00", "Nutrition Talk", "Marco Rossi"]
  ],
  Wednesday: [
    ["07:00", "Yoga", "Sofia Conti"],
    ["12:30", "CrossFit", "Giulia Bianchi"],
    ["19:00", "Bodybuilding", "Marco Rossi"]
  ],
  Thursday: [
    ["07:00", "Boxing", "Luca Romano"],
    ["18:00", "Cardio Blast", "Giulia Bianchi"],
    ["20:00", "Yoga Flow", "Sofia Conti"]
  ],
  Friday: [
    ["07:00", "CrossFit", "Giulia Bianchi"],
    ["17:30", "Bodybuilding", "Marco Rossi"],
    ["19:00", "Boxing", "Luca Romano"]
  ],
  Saturday: [
    ["09:00", "CrossFit", "Giulia Bianchi"],
    ["11:00", "Yoga", "Sofia Conti"],
    ["13:00", "Boxing", "Luca Romano"]
  ],
  Sunday: [
    ["10:00", "Yoga", "Sofia Conti"],
    ["12:00", "Stretch", "Marco Rossi"]
  ]
};

const tabsContainer = select("#dayTabs");
const scheduleBody = select("#scheduleBody");

function renderSchedule(day) {
  scheduleBody.replaceChildren();

  schedule[day].forEach(([time, className, trainer]) => {
    const row = document.createElement("tr");

    [time, className, trainer].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    scheduleBody.appendChild(row);
  });

  selectAll(".tab", tabsContainer).forEach(tab => {
    const isActive = tab.dataset.day === day;

    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });
}

function initializeSchedule() {
  Object.keys(schedule).forEach(day => {
    const tab = document.createElement("button");

    tab.type = "button";
    tab.className = "tab";
    tab.textContent = day;
    tab.dataset.day = day;
    tab.setAttribute("aria-pressed", "false");

    tab.addEventListener("click", () => renderSchedule(day));
    tabsContainer.appendChild(tab);
  });

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long"
  }).format(new Date());

  renderSchedule(schedule[today] ? today : "Monday");
}

/* ==============================
   6. Before / after image sliders
   ============================== */
function initializeComparisonSliders() {
  selectAll(".ba-box").forEach(box => {
    const range = select('input[type="range"]', box);
    const afterImage = select(".ba-after", box);
    const divider = select(".ba-line", box);

    function updateComparison() {
      const position = range.value;

      afterImage.style.clipPath = `inset(0 0 0 ${position}%)`;
      divider.style.left = `${position}%`;
    }

    range.addEventListener("input", updateComparison);
    updateComparison();
  });
}

/* ==============================
   7. Contact form validation
   ============================== */
const contactForm = select("#contactForm");
const formSuccess = select("#formSuccess");

// Each rule returns true when valid, or an error message when invalid.
const validationRules = {
  name: value => value.trim().length >= 2 || "Please enter your name",
  phone: value => /^[+\d][\d\s-]{7,14}$/.test(value.trim()) || "Please enter a valid phone number",
  message: value => value.trim().length >= 5 || "Please write a short message"
};

function validateField(field) {
  const validationResult = validationRules[field.name](field.value);
  const errorMessage = select(`.error[data-for="${field.name}"]`, contactForm);
  const isValid = validationResult === true;

  errorMessage.textContent = isValid ? "" : validationResult;
  field.classList.toggle("invalid", !isValid);
  field.setAttribute("aria-invalid", String(!isValid));

  return isValid;
}

function initializeContactForm() {
  const fields = selectAll("input, textarea", contactForm);

  fields.forEach(field => {
    field.addEventListener("input", () => validateField(field));
  });

  contactForm.addEventListener("submit", event => {
    event.preventDefault();

    const isFormValid = fields.map(validateField).every(Boolean);

    if (!isFormValid) {
      formSuccess.hidden = true;
      return;
    }

    // Front-end demo only: connect a backend or email service to send real data.
    contactForm.reset();
    fields.forEach(field => {
      field.classList.remove("invalid");
      field.setAttribute("aria-invalid", "false");
    });
    selectAll(".error", contactForm).forEach(error => {
      error.textContent = "";
    });

    formSuccess.hidden = false;
    window.setTimeout(() => {
      formSuccess.hidden = true;
    }, 6000);
  });
}

/* ==============================
   8. Footer year
   ============================== */
function updateFooterYear() {
  select("#year").textContent = new Date().getFullYear();
}

/* Initialize all independent page features. */
function initializeApp() {
  initializeNavigation();
  initializeActiveNavigation();
  initializeFadeAnimations();
  initializeCounters();
  initializeSchedule();
  initializeComparisonSliders();
  initializeContactForm();
  updateFooterYear();
}

initializeApp();