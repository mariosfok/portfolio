// Wait until the entire HTML page is parsed before running our script
document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initScrollReveal();
  initActiveNavLinks();
  initContactForm();
  updateFooterYear();
});

/* =========================================================
   1. MOBILE NAVIGATION MENU
   Opens/closes the dropdown menu on small screens.
   ========================================================= */
function initMobileMenu() {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  // Stop safely if elements are missing
  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener("click", () => {
    // Toggle CSS classes that animate the button and show the menu
    const isOpen = navLinks.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", isOpen);

    // Keep accessibility state in sync for screen readers
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Automatically close the mobile menu after clicking any link inside it
  const links = navLinks.querySelectorAll("a");
  links.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      menuToggle.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* =========================================================
   2. SCROLL-REVEAL ANIMATIONS
   Watches elements with [data-reveal] and fades them in
   when they enter the visible screen (viewport).
   ========================================================= */
function initScrollReveal() {
  const revealElements = document.querySelectorAll("[data-reveal]");

  // Fallback for very old browsers without IntersectionObserver
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const element = entry.target;

          // Read optional stagger delay (in milliseconds) from data-delay attribute
          const delay = element.dataset.delay;
          if (delay) {
            element.style.transitionDelay = `${delay}ms`;
          }

          element.classList.add("is-visible");

          // Stop watching this element once it has been revealed
          obs.unobserve(element);
        }
      });
    },
    {
      threshold: 0.15, // Trigger when 15% of the element is visible
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* =========================================================
   3. ACTIVE NAVIGATION LINK ON SCROLL
   Highlights the navbar item matching the current section.
   ========================================================= */
function initActiveNavLinks() {
  const sections = document.querySelectorAll("section[id]");
  const navItems = document.querySelectorAll(".nav-link");

  if (!sections.length || !navItems.length) return;

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute("id");

          navItems.forEach((link) => {
            const matchesSection = link.getAttribute("href") === `#${currentId}`;
            link.classList.toggle("active", matchesSection);
          });
        }
      });
    },
    {
      // Treat a section as active when it crosses the middle of the viewport
      rootMargin: "-40% 0px -50% 0px",
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

/* =========================================================
   4. CONTACT FORM VALIDATION & FEEDBACK
   Checks Name, Email, and Message before "sending".
   ========================================================= */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const formStatus = document.getElementById("form-status");

  // Helper function to show or clear a field's error message
  function setFieldError(inputElement, errorElement, message) {
    errorElement.textContent = message;
    inputElement.classList.toggle("input-error", Boolean(message));
  }

  // Simple helper to check basic email format (e.g. text@domain.com)
  function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  }

  // Clear field errors immediately as the user starts typing again
  nameInput.addEventListener("input", () => setFieldError(nameInput, nameError, ""));
  emailInput.addEventListener("input", () => setFieldError(emailInput, emailError, ""));
  messageInput.addEventListener("input", () => setFieldError(messageInput, messageError, ""));

  // Handle form submission
  form.addEventListener("submit", (event) => {
    // Prevent the browser from reloading the page
    event.preventDefault();

    const nameValue = nameInput.value.trim();
    const emailValue = emailInput.value.trim();
    const messageValue = messageInput.value.trim();

    let isFormValid = true;

    // Validate Name
    if (nameValue.length < 2) {
      setFieldError(nameInput, nameError, "Please enter at least 2 characters for your name.");
      isFormValid = false;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    // Validate Email
    if (!isValidEmail(emailValue)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
      isFormValid = false;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    // Validate Message
    if (messageValue.length < 10) {
      setFieldError(messageInput, messageError, "Please write a message of at least 10 characters.");
      isFormValid = false;
    } else {
      setFieldError(messageInput, messageError, "");
    }

    // Stop if any field failed validation
    if (!isFormValid) {
      formStatus.textContent = "Please fix the highlighted fields above.";
      formStatus.className = "form-status error";
      return;
    }

    // Success feedback (for a static site, this simulates sending).
    // TIP: When you publish online, connect this to Formspree or EmailJS to receive real emails!
    formStatus.textContent = `Thank you, ${nameValue}! Your message has been prepared.`;
    formStatus.className = "form-status success";

    // Clear all form fields after a successful submit
    form.reset();
  });
}

/* =========================================================
   5. AUTOMATIC FOOTER YEAR
   Updates the copyright year so it never gets outdated.
   ========================================================= */
function updateFooterYear() {
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}
