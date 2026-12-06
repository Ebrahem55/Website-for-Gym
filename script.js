/* ==============================
   1. Shared DOM helpers
   ============================== */
const select = (selector, parent = document) => parent.querySelector(selector);
const selectAll = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/* ==============================
   2. Navigation
   ============================== */
const navbar = select("#navbar");
const burger = select("#burger");
const navLinks = select("#navLinks");
let span=document.querySelector(".UP")

window.onscroll=function(){
  console.log(scrollY)
}
window.onscroll=function(){
  if(this.scrollY>=300){
    span.classList.add("show");
  }
  else{
    
    span.classList.remove("show");
  }
}
span.onclick=function(){
  window.scrollTo({
    top:0,
    behavior: "smooth",
  });
};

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
  }, { passive: true });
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
    entries.forEach((entry, index) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("show");
      currentObserver.unobserve(entry.target);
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
    ["07:00", "Bodybuilding", "Ibrahem"],
    ["12:00", "Yoga", "Mohamed"],
    ["18:30", "CrossFit","Saif"]
  ],
  Tuesday: [
    ["07:00", "Cardio Blast", "Ali"],
    ["17:00", "Boxing", "Ahmed"],
    ["19:00", "Nutrition Talk", "Mohamed"]
  ],
  Wednesday: [
    ["07:00", "Yoga", "Mahmoud"],
    ["12:30", "CrossFit", "Mohamed"],
    ["19:00", "Bodybuilding", "Ali"]
  ],
  Thursday: [
    ["07:00", "Boxing", "Ali"],
    ["18:00", "Cardio Blast", "Ahmed"],
    ["20:00", "Yoga Flow", "Mohamed"]
  ],
  Friday: [
    ["07:00", "CrossFit", "Ali"],
    ["17:30", "Bodybuilding", "Ahmed"],
    ["19:00", "Boxing", "Ayman"]
  ],
  Saturday: [
    ["09:00", "CrossFit", "Mohamed"],
    ["11:00", "Yoga", "Ibrahem"],
    ["13:00", "Boxing", "Moaz"]
  ],
  Sunday: [
    ["10:00", "Yoga", "Mohamed"],
    ["12:00", "Stretch", "Ali"]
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
    const isSelected = tab.dataset.day === day;

    tab.classList.toggle("active", isSelected);
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  });
}

function initializeSchedule() {
  Object.keys(schedule).forEach(day => {
    const tab = document.createElement("button");

    tab.type = "button";
    tab.className = "tab";
    tab.textContent = day;
    tab.dataset.day = day;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", "false");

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
   9. Contact form validation
   ============================== */
const contactForm = select("#contactForm");
const formSuccess = select("#formSuccess");

function validateField(field) {
  const validationResult = validationRules[field.name](field.value);
  const errorMessage = select(`.error[data-for="${field.name}"]`);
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
   10. Footer year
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
