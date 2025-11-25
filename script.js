// Cross-browser compatibility enhancements
(function() {
  'use strict';

  // Polyfill for Element.closest() (IE support)
  if (!Element.prototype.closest) {
    Element.prototype.closest = function(s) {
      var el = this;
      do {
        if (Element.prototype.matches.call(el, s)) return el;
        el = el.parentElement || el.parentNode;
      } while (el !== null && el.nodeType === 1);
      return null;
    };
  }

  // Polyfill for Element.matches() (IE support)
  if (!Element.prototype.matches) {
    Element.prototype.matches =
      Element.prototype.msMatchesSelector ||
      Element.prototype.webkitMatchesSelector;
  }

  // Smooth scroll polyfill for older browsers
  if (!('scrollBehavior' in document.documentElement.style)) {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
      link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  // CSS Custom Properties fallback
  if (!window.CSS || !window.CSS.supports || !window.CSS.supports('(--a: 0)')) {
    document.documentElement.style.setProperty('--accent', '#0a74da');
    document.documentElement.style.setProperty('--bg', '#f7f8fb');
    document.documentElement.style.setProperty('--card', '#ffffff');
    document.documentElement.style.setProperty('--text', '#0b1220');
    document.documentElement.style.setProperty('--muted', '#6b7280');
  }

})();

document.addEventListener('DOMContentLoaded', () => {
  // ========================================
  // Mobile Menu Toggle
  // ========================================
  
  // Create hamburger menu button
  const menuToggle = document.createElement('button');
  menuToggle.className = 'menu-toggle';
  menuToggle.setAttribute('aria-label', 'Toggle navigation menu');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.innerHTML = '<span></span><span></span><span></span>';

  const headerInner = document.querySelector('.header-inner');
  const mainNav = document.querySelector('.main-nav');

  // Insert hamburger button before navigation
  if (headerInner && mainNav) {
    headerInner.insertBefore(menuToggle, mainNav);
  }

  // Create overlay for mobile menu
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  /**
   * Toggle mobile navigation menu visibility
   * Handles menu state, accessibility attributes, and body scroll lock
   */
  function toggleMenu() {
    const isActive = menuToggle.classList.toggle('active');
    mainNav.classList.toggle('active');
    overlay.classList.toggle('active');
    
    // Update ARIA attribute for screen readers
    menuToggle.setAttribute('aria-expanded', isActive);
    
    // Prevent body scrolling when menu is open
    document.body.style.overflow = isActive ? 'hidden' : '';
    
    // Focus management for accessibility
    if (isActive) {
      // Focus first nav link when menu opens
      const firstNavLink = mainNav.querySelector('.nav-list a');
      if (firstNavLink) {
        setTimeout(() => firstNavLink.focus(), 300);
      }
    } else {
      // Return focus to menu toggle when closing
      menuToggle.focus();
    }
  }

  // Event listeners for menu toggle
  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }

  if (overlay) {
    overlay.addEventListener('click', toggleMenu);
  }

  // Close menu when clicking nav links
  const navLinks = document.querySelectorAll('.nav-list a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (mainNav && mainNav.classList.contains('active')) {
        toggleMenu();
      }
    });
  });

  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav && mainNav.classList.contains('active')) {
      toggleMenu();
    }
  });

  // Handle window resize - close menu if resizing to desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768 && mainNav && mainNav.classList.contains('active')) {
        toggleMenu();
      }
    }, 250);
  });

  // ========================================
  // Smooth Scrolling for Navigation Links
  // ========================================

  /**
   * Smooth scroll to target section when clicking navigation links
   * @param {Event} e - Click event
   */
  function smoothScroll(e) {
    const href = this.getAttribute('href');
    
    // Only handle internal anchor links
    if (!href || !href.startsWith('#') || href === '#') {
      return;
    }

    e.preventDefault();
    
    const targetId = href.substring(1);
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      // Calculate offset for sticky header
      const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
      const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = targetPosition - headerHeight - 20; // 20px additional padding

      // Smooth scroll with offset
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      // Update URL hash without jumping
      if (history.pushState) {
        history.pushState(null, null, href);
      }

      // Set focus to target for accessibility
      targetElement.setAttribute('tabindex', '-1');
      targetElement.focus();
      
      // Remove tabindex after focus (cleanup)
      targetElement.addEventListener('blur', () => {
        targetElement.removeAttribute('tabindex');
      }, { once: true });
    }
  }

  // Apply smooth scrolling to all navigation links
  navLinks.forEach(link => {
    link.addEventListener('click', smoothScroll);
  });

  // Also apply to any other anchor links on the page
  const allAnchorLinks = document.querySelectorAll('a[href^="#"]:not(.nav-list a)');
  allAnchorLinks.forEach(link => {
    link.addEventListener('click', smoothScroll);
  });

  // ========================================
  // Scroll-based Header Shadow
  // ========================================

  /**
   * Add shadow to header when scrolling down
   */
  function handleHeaderShadow() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  // Throttle scroll event for better performance
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    if (scrollTimeout) {
      window.cancelAnimationFrame(scrollTimeout);
    }
    scrollTimeout = window.requestAnimationFrame(() => {
      handleHeaderShadow();
    });
  }, { passive: true });

  // ========================================
  // Active Navigation Link Highlighting
  // ========================================

  /**
   * Highlight active navigation link based on scroll position
   */
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('main section[id]');
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        // Remove active class from all links
        navLinks.forEach(link => link.classList.remove('active'));
        
        // Add active class to current section link
        const activeLink = document.querySelector(`.nav-list a[href="#${sectionId}"]`);
        if (activeLink) {
          activeLink.classList.add('active');
        }
      }
    });
  }

  // Update on scroll
  let navScrollTimeout;
  window.addEventListener('scroll', () => {
    if (navScrollTimeout) {
      window.cancelAnimationFrame(navScrollTimeout);
    }
    navScrollTimeout = window.requestAnimationFrame(() => {
      updateActiveNavLink();
    });
  }, { passive: true });

  // Initial check
  updateActiveNavLink();

  // ========================================
  // Project Filtering System
  // ========================================

  /**
   * Filter projects by category
   * @param {string} category - Category to filter by ('all' or specific category)
   */
  function filterProjects(category) {
    console.log(`Filtering projects by category: ${category}`);
    
    const projectCards = document.querySelectorAll('.project-card');
    let visibleCount = 0;

    projectCards.forEach(card => {
      const projectCategory = card.getAttribute('data-category');
      
      if (category === 'all' || projectCategory === category) {
        // Show matching projects with fade-in animation
        card.style.display = 'block';
        card.classList.add('fade-in');
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, visibleCount * 100); // Stagger animation
        visibleCount++;
      } else {
        // Hide non-matching projects
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
          card.style.display = 'none';
        }, 300);
      }
    });

    // Update active filter button
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-filter') === category) {
        btn.classList.add('active');
      }
    });

    // Show message if no projects found
    const noResults = document.querySelector('.no-results');
    if (visibleCount === 0) {
      if (!noResults) {
        const message = document.createElement('p');
        message.className = 'no-results';
        message.textContent = 'No projects found in this category.';
        document.querySelector('.projects-grid').appendChild(message);
      }
    } else if (noResults) {
      noResults.remove();
    }
  }

  // Create filter buttons dynamically
  const projectsSection = document.querySelector('.projects');
  if (projectsSection) {
    const filterContainer = document.createElement('div');
    filterContainer.className = 'filter-container';
    filterContainer.innerHTML = `
      <button class="filter-btn active" data-filter="all">All</button>
      <button class="filter-btn" data-filter="web">Web Apps</button>
      <button class="filter-btn" data-filter="mobile">Mobile</button>
      <button class="filter-btn" data-filter="api">API</button>
    `;
    
    const heading = projectsSection.querySelector('h2');
    if (heading) {
      heading.after(filterContainer);
    }

    // Add click handlers to filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        const category = this.getAttribute('data-filter');
        filterProjects(category);
      });
    });
  }

  // ========================================
  // Lightbox Modal for Project Images
  // ========================================

  let currentImageIndex = 0;
  let lightboxImages = [];

  /**
   * Open lightbox with image
   * @param {string} imageSrc - Source URL of the image
   * @param {number} index - Index of the image in the gallery
   */
  function openLightbox(imageSrc, index = 0) {
    console.log(`Opening lightbox for image: ${imageSrc}`);
    
    // Create lightbox if it doesn't exist
    let lightbox = document.querySelector('.lightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.className = 'lightbox';
      lightbox.innerHTML = `
        <div class="lightbox-content">
          <button class="lightbox-close" aria-label="Close lightbox">&times;</button>
          <button class="lightbox-prev" aria-label="Previous image">&#10094;</button>
          <img class="lightbox-image" src="" alt="Project image">
          <button class="lightbox-next" aria-label="Next image">&#10095;</button>
          <div class="lightbox-caption"></div>
        </div>
      `;
      document.body.appendChild(lightbox);

      // Add event listeners
      lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
      lightbox.querySelector('.lightbox-prev').addEventListener('click', showPreviousImage);
      lightbox.querySelector('.lightbox-next').addEventListener('click', showNextImage);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    // Set image and show lightbox
    currentImageIndex = index;
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    
    lightboxImage.src = imageSrc;
    lightboxCaption.textContent = lightboxImages[index]?.alt || '';
    
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Focus trap for accessibility
    setTimeout(() => {
      lightbox.querySelector('.lightbox-close').focus();
    }, 100);
  }

  /**
   * Close lightbox modal
   */
  function closeLightbox() {
    console.log('Closing lightbox');
    const lightbox = document.querySelector('.lightbox');
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  /**
   * Show previous image in lightbox
   */
  function showPreviousImage() {
    currentImageIndex = (currentImageIndex - 1 + lightboxImages.length) % lightboxImages.length;
    const lightboxImage = document.querySelector('.lightbox-image');
    const lightboxCaption = document.querySelector('.lightbox-caption');
    
    lightboxImage.src = lightboxImages[currentImageIndex].src;
    lightboxCaption.textContent = lightboxImages[currentImageIndex].alt;
  }

  /**
   * Show next image in lightbox
   */
  function showNextImage() {
    currentImageIndex = (currentImageIndex + 1) % lightboxImages.length;
    const lightboxImage = document.querySelector('.lightbox-image');
    const lightboxCaption = document.querySelector('.lightbox-caption');
    
    lightboxImage.src = lightboxImages[currentImageIndex].src;
    lightboxCaption.textContent = lightboxImages[currentImageIndex].alt;
  }

  // Initialize lightbox for all project images
  const projectImages = document.querySelectorAll('.project-figure img');
  lightboxImages = Array.from(projectImages).map(img => ({
    src: img.src,
    alt: img.alt
  }));

  projectImages.forEach((img, index) => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => openLightbox(img.src, index));
    
    // Keyboard accessibility
    img.setAttribute('tabindex', '0');
    img.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(img.src, index);
      }
    });
  });

  // Keyboard navigation for lightbox
  document.addEventListener('keydown', (e) => {
    const lightbox = document.querySelector('.lightbox.active');
    if (!lightbox) return;

    switch(e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        showPreviousImage();
        break;
      case 'ArrowRight':
        showNextImage();
        break;
    }
  });

  // ========================================
  // Enhanced Form Validation
  // ========================================

  const contactForm = document.getElementById('contactForm');
  
  if (contactForm) {
    // Real-time validation on input
    const formInputs = contactForm.querySelectorAll('input, textarea');
    
    formInputs.forEach(input => {
      // Validate on blur (when user leaves field)
      input.addEventListener('blur', function() {
        validateField(this);
      });

      // Clear error on input
      input.addEventListener('input', function() {
        if (this.classList.contains('error')) {
          this.classList.remove('error');
          removeErrorMessage(this);
        }
      });
    });

    /**
     * Validate individual form field
     * @param {HTMLElement} field - Input or textarea element to validate
     * @returns {boolean} - True if valid, false otherwise
     */
    function validateField(field) {
      const value = field.value.trim();
      const fieldName = field.getAttribute('name');
      let isValid = true;
      let errorMessage = '';

      console.log(`Validating field: ${fieldName}`);

      // Required field check
      if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
      }

      // Email validation
      if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          isValid = false;
          errorMessage = 'Please enter a valid email address';
        }
      }

      // Name validation (no numbers)
      if (fieldName === 'name' && value) {
        const nameRegex = /^[a-zA-Z\s'-]+$/;
        if (!nameRegex.test(value)) {
          isValid = false;
          errorMessage = 'Name should only contain letters';
        }
      }

      // Message length validation
      if (fieldName === 'message' && value && value.length < 10) {
        isValid = false;
        errorMessage = 'Message must be at least 10 characters';
      }

      // Update field state
      if (!isValid) {
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        showErrorMessage(field, errorMessage);
      } else {
        field.classList.remove('error');
        field.setAttribute('aria-invalid', 'false');
        removeErrorMessage(field);
      }

      return isValid;
    }

    /**
     * Display error message for field
     * @param {HTMLElement} field - Input element
     * @param {string} message - Error message to display
     */
    function showErrorMessage(field, message) {
      removeErrorMessage(field); // Remove existing error first

      const errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
      errorDiv.textContent = message;
      errorDiv.setAttribute('role', 'alert');
      
      field.parentElement.appendChild(errorDiv);
    }

    /**
     * Remove error message for field
     * @param {HTMLElement} field - Input element
     */
    function removeErrorMessage(field) {
      const existingError = field.parentElement.querySelector('.error-message');
      if (existingError) {
        existingError.remove();
      }
    }

    // Form submission with complete validation
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      console.log('Form submission attempted');
      
      // Validate all fields
      let isFormValid = true;
      formInputs.forEach(input => {
        if (!validateField(input)) {
          isFormValid = false;
        }
      });

      if (isFormValid) {
        // Get form data
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);
        
        console.log('Form is valid. Data:', data);
        
        // Show loading state
        const submitButton = this.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Sending...';
        submitButton.disabled = true;

        // Simulate API call (replace with actual submission)
        setTimeout(() => {
          // Success feedback
          showFormSuccess();
          
          // Reset form
          this.reset();
          formInputs.forEach(input => {
            input.classList.remove('error');
            removeErrorMessage(input);
          });
          
          // Restore button
          submitButton.textContent = originalText;
          submitButton.disabled = false;
        }, 1500);
      } else {
        console.warn('Form validation failed');
        
        // Show error summary
        const errorSummary = document.createElement('div');
        errorSummary.className = 'form-error-summary';
        errorSummary.setAttribute('role', 'alert');
        errorSummary.textContent = 'Please correct the errors above before submitting.';
        
        const existingSummary = contactForm.querySelector('.form-error-summary');
        if (existingSummary) {
          existingSummary.remove();
        }
        
        contactForm.insertBefore(errorSummary, contactForm.firstChild);
        
        // Focus first error field
        const firstError = contactForm.querySelector('.error');
        if (firstError) {
          firstError.focus();
        }

        // Remove summary after 5 seconds
        setTimeout(() => errorSummary.remove(), 5000);
      }
    });

    /**
     * Show success message after form submission
     */
    function showFormSuccess() {
      const successDiv = document.createElement('div');
      successDiv.className = 'form-success';
      successDiv.setAttribute('role', 'alert');
      successDiv.innerHTML = `
        <strong>✓ Success!</strong>
        <p>Thank you for your message! I'll get back to you soon.</p>
      `;
      
      contactForm.insertBefore(successDiv, contactForm.firstChild);
      
      // Remove success message after 5 seconds
      setTimeout(() => {
        successDiv.style.opacity = '0';
        setTimeout(() => successDiv.remove(), 300);
      }, 5000);
    }
  }

  // ========================================
  // Console Welcome Message
  // ========================================

  console.log('%c👋 Welcome to my portfolio!', 'font-size: 20px; font-weight: bold; color: #0a74da;');
  console.log('%cLike what you see? Let\'s connect!', 'font-size: 14px; color: #6b7280;');

  // ========================================
  // Debug Helper Functions
  // ========================================

  /**
   * Log debug information to console
   * @param {string} context - Context of the debug message
   * @param {*} data - Data to log
   */
  function debugLog(context, data) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      console.log(`[DEBUG - ${context}]:`, data);
    }
  }

  // Test all functions on load (development only)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('%c=== Portfolio Debug Mode ===', 'color: #0a74da; font-weight: bold;');
    debugLog('Navigation Links', navLinks.length);
    debugLog('Project Cards', document.querySelectorAll('.project-card').length);
    debugLog('Project Images', projectImages.length);
    debugLog('Contact Form', contactForm ? 'Found' : 'Not found');
  }
});