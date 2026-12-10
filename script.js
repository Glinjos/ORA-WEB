/* ==========================================================================
   ORA INFRASTRUCTURE LLP — HERO SLIDESHOW, SCROLL ANIMATIONS & INTERACTIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Top Scroll Progress Bar ---------- */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  /* ---------- Sticky Header & Active Section Scrollspy ---------- */
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('.nav-links > li > a[href^="#"]'));
  const trackedSections = navLinks
    .map((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  function setActiveNavLink(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href').slice(1);
      setActiveNavLink(id);
    });
  });

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    progressBar.style.width = `${pct}%`;

    if (scrollTop > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }

    const scrollPos = scrollTop + 140;
    let activeId = 'home';

    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 40) {
      activeId = 'contact';
    } else {
      for (const item of trackedSections) {
        if (item.target.offsetTop <= scrollPos) {
          activeId = item.target.id;
        }
      }
    }

    setActiveNavLink(activeId);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ---------- Fast Automatic Top Hero Slideshow ---------- */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.slide-dot'));
  const captionEl = document.getElementById('slideCaption');
  const prevBtn = document.getElementById('prevSlide');
  const nextBtn = document.getElementById('nextSlide');
  const controlsEl = document.querySelector('.slideshow-controls');

  let currentSlide = 0;
  let slideTimer = null;
  const SLIDE_INTERVAL = 2800;

  function goToSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === currentSlide);
    });

    dots.forEach((dot, i) => {
      dot.classList.remove('is-active');
      if (i === currentSlide) {
        // Trigger CSS progress animation restart cleanly
        void dot.offsetWidth;
        dot.classList.add('is-active');
      }
    });

    if (captionEl) {
      const nextCaption = slides[currentSlide].getAttribute('data-caption');
      if (nextCaption) captionEl.textContent = nextCaption;
    }
  }

  function startAutoSlide() {
    stopAutoSlide();
    slideTimer = setInterval(() => {
      goToSlide(currentSlide + 1);
    }, SLIDE_INTERVAL);
  }

  function stopAutoSlide() {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = Number(dot.getAttribute('data-slide'));
      goToSlide(targetIndex);
      startAutoSlide();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentSlide - 1);
      startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentSlide + 1);
      startAutoSlide();
    });
  }

  if (controlsEl) {
    controlsEl.addEventListener('mouseenter', stopAutoSlide);
    controlsEl.addEventListener('mouseleave', startAutoSlide);
  }

  startAutoSlide();

  /* ---------- Scroll-Reveal Animations & Stat Count-Up ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function registerRevealGroup(selector, variantClass, staggerMs) {
    const els = document.querySelectorAll(selector);
    els.forEach((el, idx) => {
      el.classList.add('reveal');
      if (variantClass) el.classList.add(variantClass);
      if (staggerMs) el.style.setProperty('--reveal-delay', `${idx * staggerMs}ms`);
    });
  }

  registerRevealGroup('.stats-card', 'reveal--scale', 0);
  registerRevealGroup('.split-sidebar', 'reveal--left', 0);
  registerRevealGroup('.about-lead, .about-copy', '', 80);
  registerRevealGroup('.pillar-card', '', 90);
  registerRevealGroup('.about-explorer', '', 0);
  registerRevealGroup('.service-card', '', 80);
  registerRevealGroup('.project-card', '', 90);
  registerRevealGroup('.upcoming-header', '', 0);
  registerRevealGroup('.upcoming-card', '', 90);
  registerRevealGroup('.process-step', '', 85);
  registerRevealGroup('.insight-card', '', 100);
  registerRevealGroup('.footer-grid > div', '', 90);

  const revealTargets = Array.from(document.querySelectorAll('.reveal'));

  function animateStatValue(el) {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+)(.*)$/);
    if (!match) return;
    const targetNum = parseInt(match[1], 10);
    const suffix = match[2] || '';
    const duration = 900;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.max(1, Math.round(eased * targetNum));
      el.textContent = `${val}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');

          if (entry.target.classList.contains('stats-card')) {
            entry.target.querySelectorAll('.stat-value').forEach((statEl) => {
              if (!statEl.dataset.counted) {
                statEl.dataset.counted = 'true';
                animateStatValue(statEl);
              }
            });
          }

          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Mobile Menu Drawer ---------- */
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const menuCloseBtn = document.getElementById('menuCloseBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  function toggleMobileMenu(open) {
    if (!mobileMenu) return;
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }

  if (menuToggleBtn) {
    menuToggleBtn.addEventListener('click', () => toggleMobileMenu(true));
  }
  if (menuCloseBtn) {
    menuCloseBtn.addEventListener('click', () => toggleMobileMenu(false));
  }
  document.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  /* ---------- Static Preview Modal (Projects & Contact) ---------- */
  const modal = document.getElementById('infoModal');
  const modalClose = document.getElementById('modalClose');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const inquiryForm = document.getElementById('inquiryForm');
  const formFeedback = document.getElementById('formFeedback');
  const inquirySubmitBtn = document.getElementById('inquirySubmitBtn');

  function clearFormFeedback() {
    if (!formFeedback) return;
    formFeedback.textContent = '';
    formFeedback.className = 'form-feedback';
  }

  function openModal({ eyebrow, title, body, showForm }) {
    if (!modal) return;
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalBody.textContent = body;
    inquiryForm.style.display = showForm ? 'grid' : 'none';
    if (showForm) clearFormFeedback();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    toggleMobileMenu(false);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-contact]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal({
        eyebrow: 'ORA Infrastructure LLP · www.ora-infra.com',
        title: 'Start Your Villa Project',
        body: 'Share your villa vision and contact details below. Our team will reach out promptly.',
        showForm: true
      });
    });
  });

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => {
      openModal({
        eyebrow: card.getAttribute('data-location') || 'Featured Project',
        title: card.getAttribute('data-project') || 'Project Overview',
        body: card.getAttribute('data-detail') || '',
        showForm: false
      });
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFormFeedback();

      const originalLabel = inquirySubmitBtn ? inquirySubmitBtn.textContent : '';
      if (inquirySubmitBtn) {
        inquirySubmitBtn.disabled = true;
        inquirySubmitBtn.textContent = 'Sending Inquiry...';
      }

      try {
        const response = await fetch(inquiryForm.getAttribute('action') || 'send-lead.php', {
          method: 'POST',
          body: new FormData(inquiryForm),
          headers: { Accept: 'application/json' }
        });
        const data = await response.json();

        if (response.ok && data.ok) {
          inquiryForm.reset();
          openModal({
            eyebrow: 'Inquiry Sent · leads@ora-infra.com',
            title: 'Thank You for Reaching Out',
            body: data.message || 'Your villa inquiry has been delivered to our team at leads@ora-infra.com. We will contact you shortly.',
            showForm: false
          });
        } else {
          if (formFeedback) {
            formFeedback.textContent = data.message || 'Please check your details and try again.';
            formFeedback.className = 'form-feedback is-error';
          }
        }
      } catch (err) {
        if (formFeedback) {
          formFeedback.textContent = 'Unable to reach send-lead.php from this preview. Please deploy on a PHP server or email leads@ora-infra.com directly.';
          formFeedback.className = 'form-feedback is-error';
        }
      } finally {
        if (inquirySubmitBtn) {
          inquirySubmitBtn.disabled = false;
          inquirySubmitBtn.textContent = originalLabel;
        }
      }
    });
  }

  /* ---------- Upcoming Villa Projects: Dedicated Single-Project Detail View ---------- */
  const UPCOMING_PROJECTS = {
    'palm-grove': {
      title: 'ORA Palm Grove Enclave',
      status: 'Pre-Launch',
      location: 'Kannur, Kerala',
      image: 'assets/images/upcoming-1.jpg',
      sqft: '2,850 – 3,600 Sq.Ft.',
      plot: '7 – 10 Cents',
      config: '3 & 4 BHK',
      units: '18 Residences',
      handover: 'Dec 2027',
      standard: 'Vastu & Green',
      overview:
        'ORA Palm Grove Enclave brings 18 low-density tropical-modern villas to Kannur along a landscaped stone-paved avenue. Designed for warm coastal climates, each home combines shaded verandas, natural cross-ventilation, and board-formed concrete accents with timeless timber warmth.',
      features: [
        '100% Vastu-compliant east & north-facing layouts',
        'Double-height living hall with central landscaped courtyard',
        '3kW rooftop solar-ready provisioning & inverter wiring',
        'Dedicated EV charging point in covered two-car porch',
        'Deep rainwater recharge pit & greywater garden lines',
        'Concealed UPVC acoustic double-glazed windows'
      ],
      amenities: [
        'Landscaped Stone Avenue',
        'Resident Clubhouse & Lounge',
        '24/7 Gated Security & CCTV',
        'Underground Power & Fiber',
        'Children’s Play Lawn',
        'Guest Parking Bays'
      ]
    },
    'mist-ridge': {
      title: 'ORA Mist Ridge Villas',
      status: 'Launching Q1 2027',
      location: 'Wayanad, Kerala',
      image: 'assets/images/upcoming-2.jpg',
      sqft: '3,200 – 4,400 Sq.Ft.',
      plot: '10 – 15 Cents',
      config: '4 BHK Hill Villas',
      units: '12 Residences',
      handover: 'Mar 2028',
      standard: 'Seismic & Eco',
      overview:
        'Perched along gentle forested contours in Wayanad, ORA Mist Ridge Villas pairs local dressed basalt stone with floor-to-ceiling low-emissivity glass. Every residence extends onto a cantilevered terrace and heated infinity plunge deck overlooking misty valley views.',
      features: [
        'Engineered stepped foundations for hillside stability',
        'Cantilevered viewing deck with frameless glass railing',
        'Private temperature-controlled infinity plunge pool',
        'Moisture-sealed exterior stone cladding & teak soffits',
        'Indoor fireplace lounge & panoramic master suite',
        'Independent backup generator & water filtration'
      ],
      amenities: [
        'Private Infinity Plunge Pool',
        'Hillside Meditation Pavilion',
        'Nature Walking Trail',
        'Concierge & Villa Care',
        '24/7 Perimeter Security',
        'Solar Street Illumination'
      ]
    },
    'marina-courtyards': {
      title: 'ORA Marina Courtyards',
      status: 'Booking Open',
      location: 'Kochi, Kerala',
      image: 'assets/images/hero-2.jpg',
      sqft: '3,450 – 4,800 Sq.Ft.',
      plot: '8 – 12 Cents',
      config: '4 & 5 BHK Pool Villas',
      units: '14 Residences',
      handover: 'Sep 2027',
      standard: 'Coastal Grade',
      overview:
        'Situated near Kochi’s serene backwater corridors, ORA Marina Courtyards delivers resort-caliber waterfront living. Built with anti-corrosion coastal reinforcement, marine-grade hardware, and seamless indoor-outdoor pool decks, every villa offers private sanctuary minutes from the city.',
      features: [
        'Deep-piled foundation engineered for coastal soil',
        'Private lap pool with poolside bar & timber deck',
        'Full smart-home lighting, AC & security automation',
        'Salt-resistant marine-grade aluminum fenestration',
        'Chef’s dry & wet kitchens with utility courtyard',
        'Private home theater & wellness room option'
      ],
      amenities: [
        'Waterfront Promenade Deck',
        'Private Villa Lap Pools',
        'Fitness & Yoga Studio',
        '24/7 Smart Access Control',
        'Visitor Lounge & Concierge',
        'Central STP & Water Recycling'
      ]
    },
    'banyan-terraces': {
      title: 'ORA Banyan Terraces',
      status: 'Phase I Upcoming',
      location: 'Bengaluru, Karnataka',
      image: 'assets/images/hero-1.jpg',
      sqft: '2,900 – 3,850 Sq.Ft.',
      plot: '2,400 – 3,200 Sq.Ft.',
      config: '3 & 4 BHK Urban Villas',
      units: '24 Residences',
      handover: 'Jun 2028',
      standard: 'IGBC Gold Target',
      overview:
        'Designed around preserved mature canopy trees in Bengaluru, ORA Banyan Terraces reimagines urban villa living. Skylight-lit central atriums pull daylight deep into every floor while dedicated work-from-home suites and private rooftop terraces adapt effortlessly to modern city families.',
      features: [
        'Skylight-capped double-height atrium with indoor greens',
        'Dedicated acoustic-insulated home office suite',
        'Private rooftop pergola terrace for evening gatherings',
        'High-efficiency heat-pump hot water system',
        'Rainwater harvesting sump + automated drip irrigation',
        'Zero-VOC interior finishes & low-flow sanitaryware'
      ],
      amenities: [
        'Banyan Canopy Central Park',
        'Co-Working & Library Lounge',
        'Indoor Badminton & Gym',
        'EV Fast-Charging Bay',
        '24/7 Manned Security Gate',
        'Senior Citizen Sit-Outs'
      ]
    },
    'serene-greens': {
      title: 'ORA Serene Greens',
      status: 'Concept Launch',
      location: 'Coimbatore, Tamil Nadu',
      image: 'assets/images/hero-3.jpg',
      sqft: '2,400 – 3,300 Sq.Ft.',
      plot: '5.5 – 8 Cents',
      config: '3 & 4 BHK Garden Villas',
      units: '28 Residences',
      handover: 'Nov 2028',
      standard: 'Climate Smart',
      overview:
        'ORA Serene Greens offers warm limestone and architectural concrete family homes tailored for Coimbatore’s breezy foothills. Wide shaded overhangs, cross-ventilated living halls, and generous private lawns create calm, low-maintenance communities built for multi-generational living.',
      features: [
        'Wide cantilevered overhangs reducing solar heat gain',
        'Ground-floor senior-friendly master bedroom suite',
        'Wrap-around private lawn with sit-out veranda',
        'Dual plumbing lines for recycled landscape water',
        'Pre-wired high-speed fiber & CCTV perimeter nodes',
        'Durable vitrified & natural stone flooring package'
      ],
      amenities: [
        '800m Perimeter Jogging Loop',
        'Community Multipurpose Hall',
        'Organic Kitchen Garden Zone',
        '24/7 Gated Security',
        'Underground Utility Ducts',
        'Kids’ Activity Court'
      ]
    }
  };

  const detailSection = document.getElementById('projectDetailSection');
  const detailImage = document.getElementById('detailImage');
  const detailStatus = document.getElementById('detailStatus');
  const detailLocation = document.getElementById('detailLocation');
  const detailTitle = document.getElementById('detailTitle');
  const detailOverview = document.getElementById('detailOverview');
  const detailFeatures = document.getElementById('detailFeatures');
  const detailAmenities = document.getElementById('detailAmenities');
  const specSqft = document.getElementById('specSqft');
  const specPlot = document.getElementById('specPlot');
  const specConfig = document.getElementById('specConfig');
  const specUnits = document.getElementById('specUnits');
  const specHandover = document.getElementById('specHandover');
  const specStandard = document.getElementById('specStandard');
  const closeDetailBtn = document.getElementById('closeDetailSection');
  const detailEnquireBtn = document.getElementById('detailEnquireBtn');

  let activeUpcomingProject = null;

  function openUpcomingDetail(projectId, shouldScroll = true) {
    const project = UPCOMING_PROJECTS[projectId];
    if (!project || !detailSection) return;
    activeUpcomingProject = project;

    detailImage.src = project.image;
    detailImage.alt = project.title;
    detailStatus.textContent = project.status;
    detailLocation.textContent = project.location;
    detailTitle.textContent = project.title;
    detailOverview.textContent = project.overview;

    specSqft.textContent = project.sqft;
    specPlot.textContent = project.plot;
    specConfig.textContent = project.config;
    specUnits.textContent = project.units;
    specHandover.textContent = project.handover;
    specStandard.textContent = project.standard;

    detailFeatures.innerHTML = project.features
      .map(
        (feat) =>
          `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg><span>${feat}</span></li>`
      )
      .join('');

    detailAmenities.innerHTML = project.amenities
      .map((item) => `<span class="amenity-pill">${item}</span>`)
      .join('');

    document.querySelectorAll('.upcoming-card').forEach((card) => {
      card.classList.toggle('is-selected', card.getAttribute('data-upcoming-id') === projectId);
    });

    document.querySelectorAll('[data-detail-tab]').forEach((tab) => {
      tab.classList.toggle('is-active', tab.getAttribute('data-detail-tab') === projectId);
    });

    detailSection.classList.add('is-open');
    detailSection.setAttribute('aria-hidden', 'false');

    if (shouldScroll) {
      detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  document.querySelectorAll('.upcoming-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-upcoming-id');
      if (id) openUpcomingDetail(id, true);
    });
  });

  document.querySelectorAll('[data-detail-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-detail-tab');
      if (id) openUpcomingDetail(id, false);
    });
  });

  if (closeDetailBtn && detailSection) {
    closeDetailBtn.addEventListener('click', () => {
      detailSection.classList.remove('is-open');
      detailSection.setAttribute('aria-hidden', 'true');
      document.querySelectorAll('.upcoming-card').forEach((c) => c.classList.remove('is-selected'));
      const upcomingEl = document.getElementById('upcoming');
      if (upcomingEl) upcomingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (detailEnquireBtn) {
    detailEnquireBtn.addEventListener('click', () => {
      openModal({
        eyebrow: activeUpcomingProject ? `${activeUpcomingProject.location} · ${activeUpcomingProject.sqft}` : 'ORA Infrastructure LLP',
        title: activeUpcomingProject ? `Enquire: ${activeUpcomingProject.title}` : 'Start Your Villa Project',
        body: 'Request the detailed floor plans, site map, and pre-launch pricing. Our team at leads@ora-infra.com will respond promptly.',
        showForm: true
      });
      const villaInput = inquiryForm ? inquiryForm.querySelector('input[name="villa_type"]') : null;
      if (villaInput && activeUpcomingProject) {
        villaInput.value = `${activeUpcomingProject.title} (${activeUpcomingProject.location})`;
      }
    });
  }

  /* ---------- Interactive 7-Tab About ORA Explorer & Nav Dropdown ---------- */
  const aboutTabs = Array.from(document.querySelectorAll('[data-about-tab]'));
  const aboutPanels = Array.from(document.querySelectorAll('[data-about-panel]'));
  const aboutNavDropdown = document.getElementById('aboutNavDropdown');
  const aboutExplorerEl = document.getElementById('aboutExplorer');

  function activateAboutTab(tabKey) {
    if (!tabKey) return;
    aboutTabs.forEach((btn) => {
      const isMatch = btn.getAttribute('data-about-tab') === tabKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    aboutPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.getAttribute('data-about-panel') === tabKey);
    });
    document.querySelectorAll('[data-about-target]').forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-about-target') === tabKey);
    });
  }

  aboutTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateAboutTab(btn.getAttribute('data-about-tab'));
    });
  });

  document.querySelectorAll('[data-about-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = link.getAttribute('data-about-target');
      activateAboutTab(targetTab);
      if (aboutNavDropdown) aboutNavDropdown.classList.remove('is-open');
      toggleMobileMenu(false);
      if (aboutExplorerEl) {
        const y = aboutExplorerEl.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });
});
