/* ==========================================
   THE SILVER JAR - INTERACTIONS (APP.JS)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. STATE INITIALIZATION & LOCALSTORAGE
  let currentTheme = localStorage.getItem('theme') || 'light';
  let currentLang = localStorage.getItem('lang') || 'ar';
  
  const htmlElement = document.documentElement;
  
  // Apply initial theme
  htmlElement.setAttribute('data-theme', currentTheme);
  
  // Apply initial language & direction
  applyLanguage(currentLang);

  // Set current copyright year
  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // 2. THEME SWITCHER LOGIC
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      currentTheme = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      htmlElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem('theme', currentTheme);
      
      // Gentle micro-animation feedback
      themeToggle.classList.add('rotate-icon');
      setTimeout(() => themeToggle.classList.remove('rotate-icon'), 400);
    });
  }

  // 3. LANGUAGE SWITCHER LOGIC
  const langToggle = document.getElementById('langToggle');
  if (langToggle) {
    langToggle.addEventListener('click', () => {
      currentLang = htmlElement.getAttribute('lang') === 'ar' ? 'en' : 'ar';
      applyLanguage(currentLang);
      localStorage.setItem('lang', currentLang);
    });
  }

  function applyLanguage(lang) {
    htmlElement.setAttribute('lang', lang);
    if (lang === 'ar') {
      htmlElement.setAttribute('dir', 'rtl');
    } else {
      htmlElement.setAttribute('dir', 'ltr');
    }
    
    // Update input placeholders dynamically
    const inputsToTranslate = document.querySelectorAll('[data-placeholder-en]');
    inputsToTranslate.forEach(input => {
      // Store original Arabic placeholder on first load
      if (!input.hasAttribute('data-placeholder-ar')) {
        input.setAttribute('data-placeholder-ar', input.placeholder);
      }
      
      if (lang === 'en') {
        input.placeholder = input.getAttribute('data-placeholder-en');
      } else {
        input.placeholder = input.getAttribute('data-placeholder-ar');
      }
    });

    // Active link adjustments under RTL/LTR
    const activeLink = document.querySelector('.nav-link.active');
    if (activeLink) {
      // Reset layout indicator lines by triggering style recalculation if needed
    }
  }

  // 4. GLASSMORPHISM HEADER ON SCROLL
  const mainHeader = document.querySelector('.main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
  });

  // 5. MOBILE MENU INTERACTIVITY
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileMenuToggle && navMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileMenuToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when navigation link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 6. SCROLL SPY (ACTIVE NAVIGATION INDICATOR)
  const sections = document.querySelectorAll('section');
  
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Trigger when section occupies mid-viewport
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => sectionObserver.observe(section));

  // 7. INTERACTIVE SPOTLIGHT GLOW ON CARD HOVER (MOUSE COORDINATES TRACKING)
  const importCards = document.querySelectorAll('.import-card');
  importCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position within the element
      const y = e.clientY - rect.top;  // y position within the element
      
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);
    });
    
    // Support clicking cards to navigate to contact form with prepopulated option
    card.addEventListener('click', () => {
      const cardTitleEn = card.querySelector('[data-lang="en"]').textContent.trim();
      const selectElement = document.getElementById('formImportType');
      if (selectElement) {
        // Map card selection to form dropdown
        if (cardTitleEn.includes('Grains')) selectElement.value = 'grains';
        else if (cardTitleEn.includes('Meats')) selectElement.value = 'meat';
        else if (cardTitleEn.includes('Live')) selectElement.value = 'livestock';
        else if (cardTitleEn.includes('Produce')) selectElement.value = 'produce';
      }
      
      // Smooth scroll to contact section
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
        
        // Focus the name input for accessibility
        const nameInput = document.getElementById('formName');
        if (nameInput) setTimeout(() => nameInput.focus(), 800);
      }
    });
  });

  // 8. CONTACT FORM SUBMISSION VIA EMAIL (MAILTO)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Extract form values
      const name = document.getElementById('formName').value.trim();
      const phone = document.getElementById('formPhone').value.trim();
      const selectElement = document.getElementById('formImportType');
      const importCategory = selectElement.options[selectElement.selectedIndex].text;
      const messageDetails = document.getElementById('formMessage').value.trim();
      
      // Determine language of output message to match current view
      const activeLanguage = htmlElement.getAttribute('lang');
      
      let subjectText = '';
      let bodyText = '';
      
      if (activeLanguage === 'ar') {
        subjectText = `استفسار عن شحنة استيراد من: ${name}`;
        bodyText = `مرحباً شركة الجرة الفضية للاستيراد،\n\n` +
                   `أود تقديم طلب استفسار جديد بخصوص شحنة استيراد:\n\n` +
                   `• الاسم: ${name}\n` +
                   `• رقم الهاتف: ${phone}\n` +
                   `• فئة الشحنة: ${importCategory}\n` +
                   `• التفاصيل والكميات المطلوبة:\n${messageDetails}\n\n` +
                   `مع خالص الشكر والتقدير.`;
      } else {
        subjectText = `Import Inquiry from: ${name}`;
        bodyText = `Hello The Silver Jar Import Company,\n\n` +
                   `I would like to submit a new inquiry regarding an import shipment:\n\n` +
                   `• Name: ${name}\n` +
                   `• Phone: ${phone}\n` +
                   `• Shipment Category: ${importCategory}\n` +
                   `• Required Quantities & Specs:\n${messageDetails}\n\n` +
                   `Best regards.`;
      }
      
      const emailTarget = 'info@aljara.ly';
      const mailtoUrl = `mailto:${emailTarget}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
      
      // Open the user's native email client
      window.location.href = mailtoUrl;
    });
  }

});
