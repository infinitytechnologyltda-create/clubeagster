/**
 * CLUBE AGSTER - WEBSITE LOGIC
 * Single Page Application Router, Responsive Menu, Card Flips, and Carousel Slider.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all components
  initSPA();
  initMobileMenu();
  initSidebarTextToggle();
  initCardFlip();
  initCarousel();
  initScrollBackground();
  initParticiparScrollBackground();
  initContatoScrollBackground();
  initAgsterNews();
  initCardTilt();
  initHomeCardEffects();
  initContactRegistry();
  initScrollAnimations();
  initHomeBackgroundSpotlight();
  initAgradecimentosScroll();
  initTimelineSlider();
  initCustomCursor();
  initRecruitForm();
  initEspecialidadesCarousel();
  initIlustracoesSlider();
  initAcampamentosCarousel();
  initClassesRegularesCarousel();
  initCyberpunkGlitch();
  initWaterRipple();

  // Register general scroll tracking for Desbravadores paint-cards
  const runPaintReveal = () => {
    const desbravadores = document.getElementById('desbravadores');
    if (desbravadores && desbravadores.classList.contains('active')) {
      trackPaintCards();
    }
  };
  window.addEventListener('scroll', runPaintReveal);
  const mainContentEl = document.querySelector('.main-content');
  if (mainContentEl) {
    mainContentEl.addEventListener('scroll', runPaintReveal);
  }
});

/* ==========================================================================
   1. SINGLE PAGE APPLICATION (SPA) ROUTER
   ========================================================================== */
function initSPA() {
  const navLinks = document.querySelectorAll('.nav-link');

  // Initialize background music for Desbravadores section
  const desbravadoresAudio = new Audio('/assets/Desbravadormusicafundo.mp3');
  desbravadoresAudio.loop = true;
  desbravadoresAudio.volume = 0.3; // Default lower volume

  // Setup volume slider listener
  const volumeSlider = document.getElementById('desbravadores-volume-slider');
  const volumeIcon = document.getElementById('volume-icon');
  if (volumeSlider) {
    volumeSlider.value = desbravadoresAudio.volume;
    volumeSlider.addEventListener('input', (e) => {
      const vol = parseFloat(e.target.value);
      desbravadoresAudio.volume = vol;
      
      // Update icon classes dynamically based on volume levels
      if (volumeIcon) {
        if (vol === 0) {
          volumeIcon.className = 'fa-solid fa-volume-xmark';
        } else if (vol < 0.4) {
          volumeIcon.className = 'fa-solid fa-volume-low';
        } else {
          volumeIcon.className = 'fa-solid fa-volume-high';
        }
      }
    });
  }

  // Interaction fallback to start audio if blocked by browser autoplay policy
  const startAudioOnInteraction = () => {
    const activeSection = document.querySelector('.page-section.active');
    if (activeSection && activeSection.id === 'desbravadores' && desbravadoresAudio.paused) {
      desbravadoresAudio.play().catch(e => {});
      // Remove listeners once played successfully
      document.removeEventListener('click', startAudioOnInteraction);
      document.removeEventListener('keydown', startAudioOnInteraction);
    }
  };
  document.addEventListener('click', startAudioOnInteraction);
  document.addEventListener('keydown', startAudioOnInteraction);

  // ── Background music fade helpers (shared by video player & page navigation) ──
  let bgFadeInterval = null;
  const FADE_STEP = 0.02;    // volume step per tick
  const FADE_INTERVAL = 40;  // ms per tick → ~25 steps ≈ 1 s fade

  function getBGTargetVol() {
    return parseFloat(
      document.getElementById('desbravadores-volume-slider')?.value ?? 0.3
    );
  }

  function fadeOutBGMusic() {
    clearInterval(bgFadeInterval);
    bgFadeInterval = setInterval(() => {
      const next = Math.max(0, desbravadoresAudio.volume - FADE_STEP);
      desbravadoresAudio.volume = next;
      if (next <= 0) {
        clearInterval(bgFadeInterval);
        desbravadoresAudio.pause();
      }
    }, FADE_INTERVAL);
  }

  // checkSection: if true, guards that we're still on Desbravadores (used by video events).
  // Set to false when called from page navigation (section switch already happened).
  function fadeInBGMusic(checkSection = true) {
    if (checkSection) {
      const activeSection = document.querySelector('.page-section.active');
      if (!activeSection || activeSection.id !== 'desbravadores') return;
    }
    clearInterval(bgFadeInterval);
    const targetVol = getBGTargetVol();
    desbravadoresAudio.volume = 0;
    desbravadoresAudio.play().catch(() => {});
    bgFadeInterval = setInterval(() => {
      const next = Math.min(targetVol, desbravadoresAudio.volume + FADE_STEP);
      desbravadoresAudio.volume = next;
      if (next >= targetVol) clearInterval(bgFadeInterval);
    }, FADE_INTERVAL);
  }

  // Control background music when playing the Acampamento video
  const acampVideo = document.getElementById('acamp-video');
  if (acampVideo) {
    // Browsers block audio set via JS before user interaction.
    // We unlock audio on the very first click directly on the video element.
    const unlockAudio = () => {
      acampVideo.muted = false;
      acampVideo.volume = 1.0;
      acampVideo.removeEventListener('click', unlockAudio);
    };
    acampVideo.addEventListener('click', unlockAudio);

    acampVideo.addEventListener('play', () => {
      acampVideo.muted = false;
      acampVideo.volume = 1.0;
      fadeOutBGMusic();
    });
    // Pass checkSection=true: only resume music if still on Desbravadores
    acampVideo.addEventListener('pause', () => fadeInBGMusic(true));
    acampVideo.addEventListener('ended', () => fadeInBGMusic(true));
  }

  
  let isTransitioning = false;

  // Navigation function
  function navigateToSection(targetId) {
    const targetSection = document.getElementById(targetId);
    if (!targetSection) return;

    // Se já estiver na seção ativa, ignora
    const activeSection = document.querySelector('.page-section.active');
    if (activeSection && activeSection.id === targetId) return;

    if (isTransitioning) {
      // Se já estiver no meio de uma transição (cliques rápidos), apenas realiza a troca imediata
      performSectionSwitch(targetId);
      return;
    }

    const overlay = document.getElementById('page-transition-overlay');
    if (overlay) {
      isTransitioning = true;
      overlay.classList.remove('exiting', 'initial-load');
      overlay.classList.add('active', 'fast');

      // 1. No ponto médio (quando a tela estiver 100% coberta pelos painéis rápidos)
      setTimeout(() => {
        performSectionSwitch(targetId);
        overlay.classList.remove('active');
        overlay.classList.add('exiting');
      }, 950);

      // 2. Limpeza ao final da animação de saída dos painéis
      setTimeout(() => {
        overlay.classList.remove('exiting', 'fast');
        isTransitioning = false;
      }, 1900);
    } else {
      // Fallback caso o overlay não exista no DOM
      performSectionSwitch(targetId);
    }
  }

  // Função interna isolada para fazer a troca física de páginas
  function performSectionSwitch(targetId) {
    const targetSection = document.getElementById(targetId);
    if (!targetSection) return;

    // Toggle body class for page-specific styles
    document.body.classList.toggle('on-home-page', targetId === 'home');

    // 1. Hide all sections
    document.querySelectorAll('.page-section').forEach(section => {
      section.classList.remove('active');
      // Reset animation class for non-paint-cards when leaving page
      section.querySelectorAll('[data-animate]:not(.paint-card)').forEach(el => {
        el.classList.remove('visible');
      });
    });

    // Hide the floating purposes card when leaving home
    const floatingCard = document.getElementById('purposes-hero-floating');
    if (floatingCard && targetId !== 'home') {
      floatingCard.style.opacity = '0';
      floatingCard.style.transform = 'translate(-50%, -50%) scale(0)';
      floatingCard.classList.remove('revealed');
    }

    // 2. Show target section
    targetSection.classList.add('active');

    // 3. Scroll view to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
      mainContent.scrollTop = 0;
    }

    // 4. Update sidebar active state
    navLinks.forEach(link => {
      if (link.dataset.target === targetId) {
        link.classList.add('active');
        // Update visor text dynamically
        const visorTextEl = document.getElementById('visor-page-name');
        if (visorTextEl) {
          const pageSpan = link.querySelector('span');
          if (pageSpan) {
            visorTextEl.textContent = pageSpan.textContent.trim();
          }
        }
      } else {
        link.classList.remove('active');
      }
    });

    // Trigger resize and scroll to redraw canvases once visible in layout
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('scroll'));
    });

    // Play/Pause background video based on active section to save system resources
    const bgVideo = document.getElementById('desbravadores-bg-video');
    if (bgVideo) {
      if (targetId === 'desbravadores') {
        bgVideo.play().catch(e => console.log("Video playback blocked or paused:", e));
      } else {
        bgVideo.pause();
      }
    }

    // Play/Pause background music based on active section (with smooth fade)
    if (targetId === 'desbravadores') {
      // Pause any playing acamp video before fading music in
      const vid = document.getElementById('acamp-video');
      if (vid && !vid.paused) vid.pause();
      fadeInBGMusic(false); // false = skip section guard, we're already switching
    } else {
      fadeOutBGMusic();
      // Reset position after fade completes (~1 s + buffer)
      setTimeout(() => { desbravadoresAudio.currentTime = 0; }, 1200);
    }

    const integrantesVideo = document.getElementById('integrantes-bg-video');
    if (integrantesVideo) {
      if (targetId === 'integrantes') {
        integrantesVideo.play().catch(e => console.log("Video playback blocked or paused:", e));
      } else {
        integrantesVideo.pause();
      }
    }

    const newsVideo = document.getElementById('news-bg-video');
    if (newsVideo) {
      if (targetId === 'news') {
        newsVideo.play().catch(e => console.log("Video playback blocked or paused:", e));
      } else {
        newsVideo.pause();
      }
    }

    // 5. Update browser hash
    if (window.location.hash !== `#${targetId}`) {
      history.pushState(null, null, `#${targetId}`);
    }

    // 6. Close mobile sidebar menu if open
    const sidebar = document.getElementById('sidebar-menu');
    if (sidebar) {
      sidebar.classList.remove('open');
    }
  }

  // Bind sidebar nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.target;
      navigateToSection(target);
    });
  });

  // Handle browser back/forward buttons (hash changes)
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(1);
    if (hash) {
      navigateToSection(hash);
    }
  });

  // Initial routing based on current hash
  const initialHash = window.location.hash.substring(1) || 'home';
  const initialOverlay = document.getElementById('page-transition-overlay');
  if (initialOverlay) {
    isTransitioning = true;
    // Pause for 3 seconds (3000ms) showing the logo before initiating page content load
    setTimeout(() => {
      performSectionSwitch(initialHash);
      initialOverlay.classList.remove('active');
      initialOverlay.classList.add('exiting');

      // Wait for the exit animation of the slow transition (0.9s duration) to complete
      setTimeout(() => {
        initialOverlay.classList.remove('exiting', 'initial-load');
        isTransitioning = false;
      }, 900);
    }, 3000);
  } else {
    performSectionSwitch(initialHash);
  }

  // Expose routing globally for in-page anchors
  window.navigateToSection = navigateToSection;
}

/* ==========================================================================
   2. MOBILE SIDEBAR MENU TOGGLE
   ========================================================================== */
function initMobileMenu() {
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const sidebar = document.getElementById('sidebar-menu');
  const sidebarVideo = document.getElementById('sidebar-bg-video');

  // Pause on load if on mobile and sidebar is closed
  if (sidebarVideo && window.innerWidth <= 992) {
    sidebarVideo.pause();
  }

  if (menuToggle && sidebar) {
    // Toggle sidebar on button click
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
      
      // Toggle button icon representation
      const icon = menuToggle.querySelector('i');
      if (sidebar.classList.contains('open')) {
        icon.className = 'fa-solid fa-xmark';
        if (sidebarVideo) sidebarVideo.play().catch(err => console.log("Video play error:", err));
      } else {
        icon.className = 'fa-solid fa-bars';
        if (sidebarVideo) sidebarVideo.pause();
      }
    });

    // Close sidebar when clicking on main content area
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('open');
        const icon = menuToggle.querySelector('i');
        icon.className = 'fa-solid fa-bars';
        if (sidebarVideo) sidebarVideo.pause();
      }
    });

    // Handle window resize to play/pause appropriately
    window.addEventListener('resize', () => {
      if (sidebarVideo) {
        if (window.innerWidth > 992) {
          sidebarVideo.play().catch(err => {});
        } else if (!sidebar.classList.contains('open')) {
          sidebarVideo.pause();
        }
      }
    });
  }
}

/* ==========================================================================
   2b. SIDEBAR MENU TEXT TOGGLE
   ========================================================================== */
function initSidebarTextToggle() {
  const toggleBtn = document.getElementById('sidebar-text-toggle');
  const sidebarNav = document.querySelector('.sidebar-nav');

  if (toggleBtn && sidebarNav) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebarNav.classList.toggle('show-text');
      toggleBtn.classList.toggle('active');
    });
  }
}

/* ==========================================================================
   3. HERO CARD 3D FLIP LOGIC
   ========================================================================== */
function initCardFlip() {
  const flipButtons = document.querySelectorAll('.btn-flip-card');
  
  flipButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const card = btn.closest('.member-card');
      if (card) {
        card.classList.toggle('flipped');
      }
    });
  });
}

/* ==========================================================================
   4. ANIMATED CAROUSEL / SLIDER LOGIC
   ========================================================================== */
function initCarousel() {
  const slides = document.querySelectorAll('.carousel-slide');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  
  if (slides.length === 0) return;
  
  let activeCategory = 'diretoria';
  let currentIndex = 0;
  let autoRotateInterval;
  const rotationDelay = 6000; // 6 seconds auto rotate

  // Get filtered slides of the currently active category
  const getFilteredSlides = () => Array.from(document.querySelectorAll(`.carousel-slide[data-category="${activeCategory}"]`));

  // Dynamic dots container
  const indicatorsContainer = document.getElementById('carousel-indicators');

  function rebuildIndicators() {
    if (!indicatorsContainer) return;
    indicatorsContainer.innerHTML = '';
    const filteredSlides = getFilteredSlides();
    filteredSlides.forEach((slide, idx) => {
      const span = document.createElement('span');
      span.className = idx === 0 ? 'indicator active' : 'indicator';
      span.dataset.index = idx;
      span.addEventListener('click', () => {
        showSlide(idx);
        resetAutoRotate();
      });
      indicatorsContainer.appendChild(span);
    });
  }

  function showSlide(index) {
    const filteredSlides = getFilteredSlides();
    if (filteredSlides.length === 0) return;

    // Sanitize index bounds based on active category slides
    if (index >= filteredSlides.length) currentIndex = 0;
    else if (index < 0) currentIndex = filteredSlides.length - 1;
    else currentIndex = index;

    // Reset flips of all cards before changing slide for visual cleanliness
    document.querySelectorAll('.member-card').forEach(card => {
      card.classList.remove('flipped');
    });

    // Hide all slides (from all categories) and reset their inline styles
    const allSlides = document.querySelectorAll('.carousel-slide');
    allSlides.forEach(slide => {
      slide.classList.remove('active');
      slide.style.transform = '';
      slide.style.transition = '';
      
      const card = slide.querySelector('.member-card');
      if (card) {
        card.style.transform = '';
        const photo = card.querySelector('.member-photo-container');
        if (photo) photo.style.transform = '';
      }
    });

    // Show only the correct active slide of the filtered group
    filteredSlides.forEach((slide, idx) => {
      if (idx === currentIndex) {
        slide.classList.add('active');
      }
    });

    // Update indicators dots active state
    if (indicatorsContainer) {
      const indicators = indicatorsContainer.querySelectorAll('.indicator');
      indicators.forEach((indicator, idx) => {
        if (idx === currentIndex) {
          indicator.classList.add('active');
        } else {
          indicator.classList.remove('active');
        }
      });
    }
  }

  function showNextSlide() {
    showSlide(currentIndex + 1);
  }

  function showPrevSlide() {
    showSlide(currentIndex - 1);
  }

  // Categories tabs interaction
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      
      // Re-initialize indicator dots and slides display
      rebuildIndicators();
      currentIndex = 0;
      showSlide(0);
      resetAutoRotate();
    });
  });

  // Bind navigation buttons controls
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showNextSlide();
      resetAutoRotate();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showPrevSlide();
      resetAutoRotate();
    });
  }

  // Start auto rotate
  function startAutoRotate() {
    autoRotateInterval = setInterval(showNextSlide, rotationDelay);
  }

  // Reset auto rotate timer on user interaction
  function resetAutoRotate() {
    clearInterval(autoRotateInterval);
    startAutoRotate();
  }

  // Initial runs
  rebuildIndicators();
  showSlide(0);
  startAutoRotate();

  // Mobile Touch Swipe support
  let touchStartX = 0;
  let touchEndX = 0;
  const carouselContainer = document.querySelector('.carousel-container');

  if (carouselContainer) {
    carouselContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carouselContainer.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    const swipeThreshold = 55; // minimum swipe width in px
    if (touchEndX < touchStartX - swipeThreshold) {
      // Swiped left -> Next slide
      showNextSlide();
      resetAutoRotate();
    } else if (touchEndX > touchStartX + swipeThreshold) {
      // Swiped right -> Previous slide
      showPrevSlide();
      resetAutoRotate();
    }
  }

  // Mouse Drag Slider Support
  let isDragging = false;
  let startX = 0;
  let dragDistance = 0;

  if (carouselContainer) {
    carouselContainer.addEventListener('mousedown', (e) => {
      // Don't drag on button/link clicks
      if (e.target.closest('button') || e.target.closest('a')) return;
      
      e.preventDefault(); // Prevent ghost image drag & text selection
      
      isDragging = true;
      startX = e.clientX;
      dragDistance = 0;
      
      const activeSlide = carouselContainer.querySelector('.carousel-slide.active');
      if (activeSlide) {
        activeSlide.style.transition = 'none';
      }
      
      carouselContainer.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const currentX = e.clientX;
      dragDistance = currentX - startX;
      
      const activeSlide = carouselContainer.querySelector('.carousel-slide.active');
      if (activeSlide) {
        // Translate the slide X with rotation following the mouse
        activeSlide.style.transform = `scale(1) translateX(${dragDistance}px) rotateZ(${dragDistance * 0.02}deg)`;
      }
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      
      carouselContainer.style.cursor = 'default';
      
      const activeSlide = carouselContainer.querySelector('.carousel-slide.active');
      if (activeSlide) {
        // Restore CSS transitions
        activeSlide.style.transition = 'transform var(--transition-medium), opacity var(--transition-medium), visibility var(--transition-medium)';
        
        const swipeThreshold = 80;
        if (dragDistance < -swipeThreshold) {
          // Dragged left -> Next slide
          showNextSlide();
          resetAutoRotate();
        } else if (dragDistance > swipeThreshold) {
          // Dragged right -> Prev slide
          showPrevSlide();
          resetAutoRotate();
        } else {
          // Snap back to center
          activeSlide.style.transform = 'scale(1) translateX(0) rotateZ(0)';
        }
      }
    });
  }
}

/* ==========================================================================
   5. COLEÇÕES & ÁLBUM DE FIGURINHAS SYSTEM
   ========================================================================== */

// Database mapping of the 60 JPG sticker files
const STICKER_FILES = [
  "04744035-d532-4149-acce-0c75a16a274d.jpg",
  "071289b6-26f2-4366-8d54-da874c9f6cee.jpg",
  "0811d606-0b1d-4a8f-b58d-0c3336412859.jpg",
  "08f45aba-82eb-4d48-bb4d-6ce45d2f98c1.jpg",
  "0a713ea5-044b-49ac-9ad8-d807628991b4.jpg",
  "0c23f286-7e0d-4c00-a1d5-c972b414b0b6.jpg",
  "0cbf99eb-5fcc-449f-8b87-dd1e0afbf606.jpg",
  "183a1cce-6e37-4206-8eec-1b7907e9871f.jpg",
  "1adbf0f4-0155-4d09-ac6f-696988bf7106.jpg",
  "1fe401a5-f4cb-4182-9ab7-c12c93893092.jpg",
  "25abb12e-ccf0-4188-831a-90df0ebd64bd.jpg",
  "30161b53-e600-4f80-bbc2-463110ce314c.jpg",
  "33ab1d68-2b43-4451-907d-667b542cb64d.jpg",
  "36d1cb3e-0cc8-4dda-bd0c-b5cba3e95579.jpg",
  "38b23531-0d5e-4c26-a2a9-ebee13e37db0.jpg",
  "38c1a38a-57f2-4ccc-bb49-28f02229930f.jpg",
  "38cea9c8-7ae3-453a-accb-0f97a8b78bf7.jpg",
  "3cab72b6-5c88-421d-8232-518de883bc19.jpg",
  "40b23f4a-b2b6-4982-b355-4ed9484df108.jpg",
  "45d496ad-a17b-4861-8e5b-461a7e047323.jpg",
  "499e633f-7c0d-440d-b8ce-3a7a27553867.jpg",
  "4a117094-fbe2-4317-a542-a08b92aad28b.jpg",
  "4d8c92d8-79a5-4ef8-a6ec-740d40bcbf69.jpg",
  "4e4ed8ca-082d-4961-84fc-b8170a66b159.jpg",
  "5447f23f-f140-4e83-8494-a7b688c872c5.jpg",
  "5c4dd77e-be80-4266-b4dc-2da329a04505.jpg",
  "61f7012b-7add-4f27-afcf-7f3d675a5b1a.jpg",
  "6c48bedf-6434-4b97-b6f3-d47294766c21.jpg",
  "6e2fcecc-f4c7-44ce-af24-224d5d520839.jpg",
  "75ad03bc-136c-4b7c-846d-a6ec0494aeb9.jpg",
  "81b11f7c-dee9-438e-bd00-fa836a1d34e6.jpg",
  "8245c67b-f967-4ab1-a6a7-21269bb5e8bf.jpg",
  "827829f4-9489-4931-bb58-2260095908e0.jpg",
  "855f617e-ba6c-4fe0-a0d4-c36fd1d92996.jpg",
  "85a0cd5d-eda0-4a83-8088-ee8fbc085485.jpg",
  "88042849-e124-45e3-9913-66ec3f9b1853.jpg",
  "8fbdeb86-028b-4542-9e52-fbb348827f21.jpg",
  "909b05b4-d8fe-487f-9052-fa3c590c7097.jpg",
  "957c08e0-90db-4ecd-a8cc-f3cdfca3cfee.jpg",
  "ada2573b-0734-4774-9961-32c2c729d403.jpg",
  "aecb4512-edbb-4cb7-b317-7c927c534768.jpg",
  "b900b892-5929-4b0a-a4ca-a686b7305b78.jpg",
  "c292c449-0b9f-42a6-98cb-01df5f433305.jpg",
  "c674fce4-aaf0-43f0-ac31-7a7f13c8b0b9.jpg",
  "d0859d13-0c1e-431b-8fd3-f9b066a6ab2a.jpg",
  "d0b8805f-e0b5-4b7a-987c-3d9faf003414.jpg",
  "d1c464c2-f9ad-4297-b7a4-408b48bd3352.jpg",
  "d4237ca1-7ad6-475d-978c-3bb7ec4df3f4.jpg",
  "d8ef14e4-13c2-465a-bf88-251551194846.jpg",
  "db9a08e3-329e-4b95-8906-0e644afef2f0.jpg",
  "e1a94963-6faf-4464-8051-7adeecfe8faf.jpg",
  "e1c50810-d4b7-45e1-939f-55d23c109429.jpg",
  "edae1147-0dea-4459-85b1-49ae290b709a.jpg",
  "ef5b57da-8788-42db-9733-649df37a41cc.jpg",
  "f0cd6c0f-de44-47f7-b45d-9e6b7befd96c.jpg",
  "f32c1b46-434f-4292-8cd2-2ba8aaf36251.jpg",
  "f4628c36-e6d4-4f82-aa7b-2f9237d9fdab.jpg",
  "fa059420-5717-4e29-a87c-1e64481afc61.jpg",
  "fa53253c-370c-46d9-845a-e5cd84239f3a.jpg",
  "fd472574-1a40-4545-bca3-fd4f85e9e057.jpg"
];

// Sticker RPG roles and categories
const STICKER_ROLES = [
  "Guardião da Fé",
  "Guerreiro de Oração",
  "Sentinela do Acampamento",
  "Campeão de Amarras",
  "Pioneiro das Regiões",
  "Explorador de Trilhas",
  "Protetor da Natureza",
  "Arauto da Salvação",
  "Líder Escoteiro",
  "Mascote de Elite",
  "Especialista em Sobrevivência",
  "Guia Espiritual",
  "Desbravador Audaz",
  "Defensor do Agster",
  "Mascote de Apoio"
];

// Determine rarity based on ID index
function getStickerRarity(id) {
  if (id % 15 === 0) return "lendaria";
  if (id % 7 === 0) return "epica";
  if (id % 3 === 0) return "rara";
  return "comum";
}

// Generate names dynamically
function getStickerName(id) {
  if (id > 45) {
    const mascots = ["Leão de Judá", "Águia Real", "Falcão Agster", "Lobo Pioneiro", "Urso das Trilhas", "Pantera Negra"];
    return `Mascote ${mascots[id % mascots.length]} #${id}`;
  }
  const role = STICKER_ROLES[id % STICKER_ROLES.length];
  return `${role} #${id}`;
}

// User Sticker State
let userStickers = {
  collected: [],
  duplicates: [],
  lastOpened: null,
  earnedPacks: 0
};

// Active Page index in the book view (0 to 7)
let activePage = 0;

// Drag and drop / Tear variables
let isTearingPack = false;
let tearStartX = 0;
let tearStartY = 0;
const tearThreshold = 100;
let heldSticker = null;
let floatingStickerEl = null;

// Calculate owned copies of a sticker
function getStickerCopiesCount(id) {
  let count = 0;
  if (userStickers.collected.includes(id)) {
    count++;
  }
  count += userStickers.duplicates.filter(dupId => dupId === id).length;
  return count;
}

// Loaded state from LocalStorage
function loadStickerState() {
  const data = localStorage.getItem('clubeagster_sticker_state');
  if (data) {
    try {
      userStickers = JSON.parse(data);
      if (!userStickers.collected) userStickers.collected = [];
      if (!userStickers.duplicates) userStickers.duplicates = [];
      if (userStickers.earnedPacks === undefined) userStickers.earnedPacks = 0;
    } catch (e) {
      console.error("Error loading sticker state", e);
    }
  }
}

// Save state to LocalStorage
function saveStickerState() {
  localStorage.setItem('clubeagster_sticker_state', JSON.stringify(userStickers));
}

// Initialize Album Logic
function initCollections() {
  loadStickerState();
  updateAlbumStats();
  updateTimerCountdown();
  renderAlbumView();

  // Button Hooks
  const openPackBtn = document.getElementById('btn-open-pack');
  const cheatPackBtn = document.getElementById('btn-cheat-pack');
  const prevPageBtn = document.getElementById('album-prev');
  const nextPageBtn = document.getElementById('album-next');
  const packWrapper = document.getElementById('pack-wrapper');
  const albumBook = document.getElementById('album-book');

  // Open button click fallback (triggers automatic tear animation)
  if (openPackBtn) {
    openPackBtn.addEventListener('click', () => {
      if (!canOpenPack()) return;
      openPackBtn.disabled = true;
      if (packWrapper) {
        packWrapper.classList.add('shaking');
        setTimeout(() => {
          packWrapper.classList.remove('shaking');
          packWrapper.classList.add('ripping');
          setTimeout(() => {
            triggerPackRip();
          }, 600);
        }, 500);
      }
    });
  }

  if (cheatPackBtn) cheatPackBtn.addEventListener('click', cheatPack);
  
  if (prevPageBtn) prevPageBtn.addEventListener('click', () => changeBookPage('prev'));
  if (nextPageBtn) nextPageBtn.addEventListener('click', () => changeBookPage('next'));

  // Bind Mouse & Touch dragging gesture to rip pack wrapper
  if (packWrapper) {
    // Mouse Down
    packWrapper.addEventListener('mousedown', (e) => {
      if (!canOpenPack()) return;
      isTearingPack = true;
      tearStartX = e.clientX;
      tearStartY = e.clientY;
      packWrapper.classList.add('shaking');
    });

    // Mouse Move
    document.addEventListener('mousemove', (e) => {
      if (!isTearingPack) return;
      const dx = e.clientX - tearStartX;
      const dy = e.clientY - tearStartY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 30) {
        packWrapper.classList.remove('shaking');
        packWrapper.classList.add('ripping');
      }

      if (dist >= tearThreshold) {
        isTearingPack = false;
        triggerPackRip();
      }
    });

    // Mouse Up
    document.addEventListener('mouseup', () => {
      if (isTearingPack) {
        isTearingPack = false;
        packWrapper.classList.remove('shaking', 'ripping');
      }
    });

    // Touch Start
    packWrapper.addEventListener('touchstart', (e) => {
      if (!canOpenPack()) return;
      isTearingPack = true;
      tearStartX = e.touches[0].clientX;
      tearStartY = e.touches[0].clientY;
      packWrapper.classList.add('shaking');
    }, { passive: true });

    // Touch Move
    document.addEventListener('touchmove', (e) => {
      if (!isTearingPack || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - tearStartX;
      const dy = e.touches[0].clientY - tearStartY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 25) {
        packWrapper.classList.remove('shaking');
        packWrapper.classList.add('ripping');
      }

      if (dist >= tearThreshold) {
        isTearingPack = false;
        triggerPackRip();
      }
    }, { passive: true });

    // Touch End
    document.addEventListener('touchend', () => {
      if (isTearingPack) {
        isTearingPack = false;
        packWrapper.classList.remove('shaking', 'ripping');
      }
    });
  }

  // Bind slot selection click event delegation
  if (albumBook) {
    albumBook.addEventListener('click', (e) => {
      const slot = e.target.closest('.sticker-slot');
      if (!slot) return;
      
      const slotId = parseInt(slot.dataset.id);
      handleSlotClick(slotId, slot);
    });
  }

  // Cancel picking up sticker if ESC is pressed
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && heldSticker) {
      cancelStickerHold();
    }
  });

  // Start checking countdown every second
  setInterval(updateTimerCountdown, 1000);

  // 3D Tilt Hover Effect on Pack Wrapper
  if (packWrapper) {
    packWrapper.addEventListener('mousemove', (e) => {
      if (!canOpenPack()) return;
      const rect = packWrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * 15;
      const rotateY = ((centerX - x) / centerX) * 15;
      packWrapper.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.04)`;
    });
    packWrapper.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    packWrapper.addEventListener('mouseleave', () => {
      packWrapper.style.transform = '';
    });
  }

  // Tic-Tac-Toe modal triggers
  const btnTicTacToe = document.getElementById('btn-tictactoe');
  if (btnTicTacToe) {
    btnTicTacToe.addEventListener('click', openTicTacToeGame);
  }

  // Resize listener to adapt page layout between Desktop (double page) and Mobile (single page)
  window.addEventListener('resize', () => {
    alignActivePageIndex();
    renderAlbumView();
  });
}

// Ensure active index is aligned to even spreads on desktop
function alignActivePageIndex() {
  const isMobile = window.innerWidth <= 768;
  if (!isMobile && activePage % 2 !== 0) {
    activePage -= 1;
  }
}

// Render the active book pages
function renderAlbumView() {
  const leftPageContainer = document.getElementById('album-page-left');
  const rightPageContainer = document.getElementById('album-page-right');
  const pageNumText = document.getElementById('album-page-number');
  const prevBtn = document.getElementById('album-prev');
  const nextBtn = document.getElementById('album-next');

  if (!leftPageContainer || !rightPageContainer) return;

  const isMobile = window.innerWidth <= 768;
  alignActivePageIndex();

  // Render left page (activePage)
  renderPageGrid(activePage, leftPageContainer);
  leftPageContainer.className = "album-page left-page active-page";

  // Render right page (activePage + 1)
  if (!isMobile) {
    renderPageGrid(activePage + 1, rightPageContainer);
    rightPageContainer.className = "album-page right-page active-page";
    pageNumText.innerText = `Páginas ${activePage + 1} e ${activePage + 2} de 8`;
    
    // Enable/disable page triggers
    prevBtn.disabled = activePage === 0;
    nextBtn.disabled = activePage === 6;
  } else {
    pageNumText.innerText = `Página ${activePage + 1} de 8`;
    
    prevBtn.disabled = activePage === 0;
    nextBtn.disabled = activePage === 7;
  }

  // Re-apply highlight to target slot if holding sticker is active
  highlightTargetSlot();
}

// Generate the 8 slots grid for a page
function renderPageGrid(pageIdx, container) {
  container.innerHTML = '';
  const startId = pageIdx * 8 + 1;
  const endId = Math.min((pageIdx + 1) * 8, 60);

  for (let id = startId; id <= endId; id++) {
    const isGlued = userStickers.collected.includes(id);
    const rarity = getStickerRarity(id);
    const file = STICKER_FILES[id - 1];
    const name = getStickerName(id);

    const slot = document.createElement('div');
    slot.className = `sticker-slot ${rarity} ${isGlued ? 'glued' : ''}`;
    slot.dataset.id = id;

    slot.innerHTML = `
      <div class="sticker-slot-back">
        <i class="fa-solid fa-shield-halved"></i>
        <span class="slot-number">#${id}</span>
      </div>
      <img src="/assets/figurinhas/${file}" alt="${name}" class="sticker-img" loading="lazy">
      <div class="sticker-label">
        <h5>${name}</h5>
        <span>${rarity}</span>
      </div>
    `;

    container.appendChild(slot);
  }
}

// Book Page Turning Logic
function changeBookPage(direction) {
  const book = document.getElementById('album-book');
  if (!book) return;

  const isMobile = window.innerWidth <= 768;
  // On mobile, the left-page container is the only one visible. On desktop, select by direction.
  const targetPageClass = isMobile ? 'left-page' : (direction === 'next' ? 'right-page' : 'left-page');
  const targetPage = book.querySelector(`.${targetPageClass}`);
  
  if (targetPage) {
    targetPage.classList.add('page-turning');
  }

  setTimeout(() => {
    const step = isMobile ? 1 : 2;

    if (direction === 'next') {
      activePage = Math.min(activePage + step, isMobile ? 7 : 6);
    } else {
      activePage = Math.max(activePage - step, 0);
    }

    renderAlbumView();

    // Remove flip class after rendering completes
    setTimeout(() => {
      book.querySelectorAll('.album-page').forEach(page => page.classList.remove('page-turning'));
    }, 50);
  }, 800);
}

// Update Duplicates count and Progress Fill
function updateAlbumStats() {
  const totalGlued = userStickers.collected.length;
  const percent = Math.round((totalGlued / 60) * 100);
  
  const fill = document.getElementById('album-progress-fill');
  const text = document.getElementById('album-progress-text');
  const dups = document.getElementById('duplicate-count');

  if (fill) fill.style.width = `${percent}%`;
  if (text) text.innerText = `${totalGlued} / 60 (${percent}%)`;
  if (dups) dups.innerText = userStickers.duplicates.length;
}

// Check if user is eligible to open a pack
function canOpenPack() {
  if (userStickers.earnedPacks > 0) return true;
  if (!userStickers.lastOpened) return true;
  const passed = Date.now() - userStickers.lastOpened;
  return passed >= 24 * 60 * 60 * 1000;
}

// Timer countdown calculator
function updateTimerCountdown() {
  const openPackBtn = document.getElementById('btn-open-pack');
  const timerDiv = document.getElementById('pack-timer');
  const countEl = document.getElementById('timer-countdown');
  const earnedCounter = document.getElementById('earned-packs-counter');
  const earnedCountEl = document.getElementById('earned-count');

  if (!openPackBtn || !timerDiv) return;

  // Update earned count HUD
  const earned = userStickers.earnedPacks || 0;
  if (earnedCounter && earnedCountEl) {
    earnedCountEl.innerText = earned;
    if (earned > 0) {
      earnedCounter.classList.remove('hidden');
    } else {
      earnedCounter.classList.add('hidden');
    }
  }

  if (canOpenPack()) {
    openPackBtn.disabled = false;
    timerDiv.classList.add('hidden');
  } else {
    openPackBtn.disabled = true;
    timerDiv.classList.remove('hidden');

    const remaining = (userStickers.lastOpened + 24 * 60 * 60 * 1000) - Date.now();
    if (remaining <= 0) {
      openPackBtn.disabled = false;
      timerDiv.classList.add('hidden');
      return;
    }

    const hours = Math.floor(remaining / (1000 * 60 * 60)).toString().padStart(2, '0');
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000).toString().padStart(2, '0');

    if (countEl) countEl.innerText = `${hours}:${minutes}:${seconds}`;
  }
}

// Cheat button to skip timer for testing
function cheatPack() {
  userStickers.lastOpened = null;
  saveStickerState();
  updateTimerCountdown();
  
  // Restore pack visual
  const packWrapper = document.getElementById('pack-wrapper');
  if (packWrapper) {
    packWrapper.style.display = 'block';
    packWrapper.style.opacity = '1';
    packWrapper.style.pointerEvents = 'auto';
    packWrapper.className = 'pack-wrapper';
  }
  
  // Cancel holding if any
  cancelStickerHold();

  // Hide revealed area
  document.getElementById('revealed-stickers-container').classList.add('hidden');
}

// Rips pack open, draws exactly 1 sticker and displays the manual drag card
let tempPackStickers = []; // Temporarily stores drawn card before gluing

function triggerPackRip() {
  const packWrapper = document.getElementById('pack-wrapper');
  const openPackBtn = document.getElementById('btn-open-pack');
  const revealedContainer = document.getElementById('revealed-stickers-container');
  
  if (!packWrapper) return;
  
  packWrapper.classList.remove('shaking');
  packWrapper.classList.add('ripping');
  if (openPackBtn) openPackBtn.disabled = true;

  setTimeout(() => {
    // Hide pack visually
    packWrapper.style.opacity = '0';
    packWrapper.style.pointerEvents = 'none';
    
    // Trigger screen flash overlay inside pack area
    const flash = document.getElementById('pack-flash-overlay');
    if (flash) {
      flash.classList.add('active');
      setTimeout(() => flash.classList.remove('active'), 450);
    }

    // Spawn golden collector particles
    createPackParticles(packWrapper);

    // Draw exactly 1 random sticker ID
    const id = Math.floor(Math.random() * 60) + 1;
    
    // Calculate owned copies before updating state
    const ownedCopies = getStickerCopiesCount(id);

    // Temp hold info
    tempPackStickers = [{ id, isNew: ownedCopies === 0 }];
    
    // Render the revealed sticker card in panel
    const grid = document.getElementById('revealed-grid');
    if (grid) {
      grid.innerHTML = '';
      
      const rarity = getStickerRarity(id);
      const name = getStickerName(id);
      const file = STICKER_FILES[id - 1];
      
      const card = document.createElement('div');
      card.className = `revealed-card pickable ${rarity}`;
      card.style.setProperty('--rarity-color', getRarityColor(rarity));
      card.style.setProperty('--rarity-color-glow', getRarityColorGlow(rarity));
      
      card.innerHTML = `
        <div class="revealed-card-inner">
          <div class="revealed-card-front">
            <span class="sticker-status-badge ${ownedCopies === 0 ? 'new' : 'dup'}">
              ${ownedCopies === 0 ? 'Nova!' : 'Repetida'}
            </span>
            <img src="/assets/figurinhas/${file}" alt="${name}" class="revealed-card-img">
            <div class="revealed-card-info">
              <span class="sticker-num">#${id}</span>
              <span class="sticker-name">${name}</span>
              <span class="sticker-copies">
                ${ownedCopies === 0 ? 'Nenhuma cópia possuída.' : `Você possui <strong>${ownedCopies}</strong> ${ownedCopies === 1 ? 'cópia' : 'cópias'}.`}
              </span>
            </div>
          </div>
        </div>
      `;
      
      // Add click listener to pick up
      card.addEventListener('click', () => {
        pickUpSticker(id);
      });
      
      grid.appendChild(card);
    }
    
    // Show revealed panel
    if (revealedContainer) revealedContainer.classList.remove('hidden');

    // Register last opened time or consume earned pack
    if (userStickers.earnedPacks > 0) {
      userStickers.earnedPacks--;
    } else {
      userStickers.lastOpened = Date.now();
    }
    saveStickerState();
    updateTimerCountdown();
  }, 800);
}

// Particle explosion generator for pack opening
function createPackParticles(containerEl) {
  if (!containerEl) return;
  const parent = containerEl.parentElement;
  if (!parent) return;

  const rect = containerEl.getBoundingClientRect();
  const parentRect = parent.getBoundingClientRect();
  
  // Calculate center coordinates of the pack relative to its container parent
  const centerX = (rect.left - parentRect.left) + rect.width / 2;
  const centerY = (rect.top - parentRect.top) + rect.height / 2;

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.className = 'pack-particle';
    
    // Random horizontal and vertical distance variables
    const angle = Math.random() * Math.PI * 2;
    const distance = 80 + Math.random() * 120;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    const tr = -180 + Math.random() * 360;

    particle.style.setProperty('--tx', `${tx}px`);
    particle.style.setProperty('--ty', `${ty}px`);
    particle.style.setProperty('--tr', `${tr}deg`);

    particle.style.left = `${centerX}px`;
    particle.style.top = `${centerY}px`;

    const goldShades = ['#facc15', '#eab308', '#fef08a', '#ffffff'];
    particle.style.backgroundColor = goldShades[Math.floor(Math.random() * goldShades.length)];
    particle.style.boxShadow = `0 0 10px ${particle.style.backgroundColor}`;

    particle.style.animation = `explodeParticle ${0.6 + Math.random() * 0.6}s cubic-bezier(0.1, 0.8, 0.3, 1) forwards`;

    parent.appendChild(particle);

    setTimeout(() => particle.remove(), 1200);
  }
}

// Pick Up sticker to float with cursor
function pickUpSticker(id) {
  if (heldSticker) return; // Already holding a sticker

  const file = STICKER_FILES[id - 1];
  const name = getStickerName(id);
  const rarity = getStickerRarity(id);

  heldSticker = { id, file, name, rarity };

  // Set card in panel as holding
  const cardEl = document.querySelector('.revealed-card');
  if (cardEl) cardEl.classList.add('holding');

  // Create floating element
  floatingStickerEl = document.createElement('div');
  floatingStickerEl.className = `floating-sticker ${rarity}`;
  floatingStickerEl.style.setProperty('--rarity-color', getRarityColor(rarity));
  floatingStickerEl.style.setProperty('--rarity-color-glow', getRarityColorGlow(rarity));
  floatingStickerEl.innerHTML = `<img src="/assets/figurinhas/${file}" alt="${name}">`;
  document.body.appendChild(floatingStickerEl);

  // Position it initially
  floatingStickerEl.style.left = '-200px';
  floatingStickerEl.style.top = '-200px';

  // Bind mouse moves
  document.addEventListener('mousemove', moveFloatingSticker);
  document.addEventListener('touchmove', moveFloatingStickerTouch, { passive: true });

  // Highlight matching slot in album
  highlightTargetSlot();
}

// Move floating sticker following cursor
function moveFloatingSticker(e) {
  if (!floatingStickerEl) return;
  floatingStickerEl.style.left = `${e.clientX}px`;
  floatingStickerEl.style.top = `${e.clientY}px`;
}

function moveFloatingStickerTouch(e) {
  if (!floatingStickerEl || e.touches.length === 0) return;
  floatingStickerEl.style.left = `${e.touches[0].clientX}px`;
  floatingStickerEl.style.top = `${e.touches[0].clientY}px`;
}

// Highlight correct target slot in the album pages
function highlightTargetSlot() {
  document.querySelectorAll('.sticker-slot').forEach(s => s.classList.remove('glue-target'));
  
  if (!heldSticker) return;

  const targetSlot = document.querySelector(`.sticker-slot[data-id="${heldSticker.id}"]`);
  if (targetSlot) {
    targetSlot.classList.add('glue-target');
  }
}

// Handle slot click
function handleSlotClick(slotId, slotEl) {
  if (!heldSticker) return;

  if (slotId !== heldSticker.id) {
    // Shakes wrong slot
    slotEl.classList.add('shaking');
    setTimeout(() => {
      slotEl.classList.remove('shaking');
    }, 400);
    return;
  }

  // CORRECT SLOT! GLUE FIGURINHA!
  glueStickerToSlot(slotEl);
}

// Glue sticker to slot with protective film peeling and slow drop effect
function glueStickerToSlot(slotEl) {
  const { id, file, name, rarity } = heldSticker;

  // 1. Clean up float preview
  if (floatingStickerEl) {
    floatingStickerEl.remove();
    floatingStickerEl = null;
  }
  document.removeEventListener('mousemove', moveFloatingSticker);
  document.removeEventListener('touchmove', moveFloatingStickerTouch);

  // Remove target highlight
  slotEl.classList.remove('glue-target');

  // 2. Add film overlay
  const film = document.createElement('div');
  film.className = 'sticker-peel-film';
  slotEl.appendChild(film);

  // Set slot to glued state, but with landing effect (.slow-dropping)
  slotEl.className = `sticker-slot ${rarity} glued slow-dropping`;
  const imgEl = slotEl.querySelector('.sticker-img');
  if (imgEl) imgEl.src = `/assets/figurinhas/${file}`;

  // 3. Trigger peel off transition after a minor delay
  setTimeout(() => {
    slotEl.classList.add('peeling');
  }, 100);

  // Save changes to state
  const ownedCount = getStickerCopiesCount(id);
  if (ownedCount === 0) {
    userStickers.collected.push(id);
  } else {
    userStickers.duplicates.push(id);
  }
  saveStickerState();

  // 4. Complete dropping after 900ms landing animation ends
  setTimeout(() => {
    film.remove();
    slotEl.classList.remove('slow-dropping', 'peeling');

    // Update stats
    updateAlbumStats();

    // Close panel
    const revealedContainer = document.getElementById('revealed-stickers-container');
    if (revealedContainer) revealedContainer.classList.add('hidden');

    // Restore pack visual
    const packWrapper = document.getElementById('pack-wrapper');
    if (packWrapper) {
      packWrapper.style.display = 'block';
      packWrapper.style.opacity = '1';
      packWrapper.style.pointerEvents = 'auto';
      packWrapper.className = 'pack-wrapper';
    }

    heldSticker = null;
  }, 1000);
}

// Cancel holding sticker
function cancelStickerHold() {
  if (!heldSticker) return;

  if (floatingStickerEl) {
    floatingStickerEl.remove();
    floatingStickerEl = null;
  }
  document.removeEventListener('mousemove', moveFloatingSticker);
  document.removeEventListener('touchmove', moveFloatingStickerTouch);

  // Clear slots highlights
  document.querySelectorAll('.sticker-slot').forEach(s => s.classList.remove('glue-target'));

  // Restore panel card opacity
  const cardEl = document.querySelector('.revealed-card');
  if (cardEl) cardEl.classList.remove('holding');

  heldSticker = null;
}

// Rarity color helpers for JS variables mapping
function getRarityColor(rarity) {
  if (rarity === "lendaria") return "#eab308";
  if (rarity === "epica") return "#2563eb";
  if (rarity === "rara") return "#60a5fa";
  return "#94a3b8";
}

function getRarityColorGlow(rarity) {
  if (rarity === "lendaria") return "rgba(234, 179, 8, 0.55)";
  if (rarity === "epica") return "rgba(37, 99, 235, 0.45)";
  if (rarity === "rara") return "rgba(96, 165, 250, 0.35)";
  return "rgba(148, 163, 184, 0.25)";
}

// Initialize collection logic on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  initCollections();
});

/* ==========================================================================
   6. SCROLL BACKGROUND ANIMATION (LOGO DRAWING)
   ========================================================================== */
function initScrollBackground() {
  const canvas = document.getElementById('home-scroll-canvas');
  if (!canvas) return;

  const context = canvas.getContext('2d');
  const frames = [];
  const totalFrames = 150;
  let loadedFramesCount = 0;
  let currentFrameIndex = 0;
  let isFirstFrameDrawn = false;

  // Generate frame image paths (from 001 to 150)
  const imageUrls = [];
  for (let i = 1; i <= 150; i++) {
    const frameStr = String(i).padStart(3, '0');
    imageUrls.push(`/assets/fundonovoinicio/ezgif-frame-${frameStr}.jpg`);
  }

  // Preload first image and draw immediately
  const firstImg = new Image();
  firstImg.src = imageUrls[0];
  firstImg.onload = () => {
    frames[0] = firstImg;
    loadedFramesCount++;
    if (!isFirstFrameDrawn) {
      drawFrame(0);
      isFirstFrameDrawn = true;
    }
    // Now preload the rest
    preloadRemainingFrames();
  };

  function preloadRemainingFrames() {
    imageUrls.forEach((url, idx) => {
      if (idx === 0) return; // already loaded
      const img = new Image();
      img.src = url;
      img.onload = () => {
        frames[idx] = img;
        loadedFramesCount++;
      };
    });
  }

  function drawFrame(index) {
    const img = frames[index];
    if (!img) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, drawX, drawY;

    if (imgRatio > canvasRatio) {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgRatio;
      drawX = (canvasWidth - drawWidth) / 2;
      drawY = 0;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      drawX = 0;
      drawY = (canvasHeight - drawHeight) / 2;
    }

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }

  function updateStickyLogo(scrollTop) {
    const homeSection = document.getElementById('home');
    if (!homeSection || !homeSection.classList.contains('active')) return;

    const logo = document.querySelector('.home-sticky-logo');
    const desbravadorLogo = document.querySelector('.home-sticky-desbravador-logo');
    const overlay = document.querySelector('.home-logo-fade-overlay');
    const placeholder = document.querySelector('.hero-logo-placeholder');
    const floatingCard = document.getElementById('purposes-hero-floating');
    if (!logo || !placeholder) return;

    const isMobile = window.innerWidth <= 992;
    if (isMobile) {
      logo.style.position = '';
      logo.style.left = '';
      logo.style.top = '';
      logo.style.transform = '';
      logo.style.width = '';
      if (desbravadorLogo) {
        desbravadorLogo.style.position = '';
        desbravadorLogo.style.left = '';
        desbravadorLogo.style.top = '';
        desbravadorLogo.style.transform = '';
        desbravadorLogo.style.width = '';
        desbravadorLogo.style.opacity = '';
      }
      if (overlay) {
        overlay.style.position = '';
        overlay.style.left = '';
        overlay.style.top = '';
        overlay.style.transform = '';
        overlay.style.width = '';
        overlay.style.height = '';
      }
      if (floatingCard) {
        floatingCard.style.opacity = '0';
        floatingCard.style.transform = 'translate(-50%, -50%) scale(0)';
        floatingCard.classList.remove('revealed');
      }
      const extraLogoIasd = document.querySelector('.home-sticky-extra-logo.logo-iasd');
      const extraLogoInfinity = document.querySelector('.home-sticky-extra-logo.logo-infinity');
      if (extraLogoIasd) {
        extraLogoIasd.style.position = '';
        extraLogoIasd.style.left = '';
        extraLogoIasd.style.top = '';
        extraLogoIasd.style.transform = '';
        extraLogoIasd.style.width = '';
        extraLogoIasd.style.opacity = '';
      }
      if (extraLogoInfinity) {
        extraLogoInfinity.style.position = '';
        extraLogoInfinity.style.left = '';
        extraLogoInfinity.style.top = '';
        extraLogoInfinity.style.transform = '';
        extraLogoInfinity.style.width = '';
        extraLogoInfinity.style.opacity = '';
      }
      return;
    }

    const rect = placeholder.getBoundingClientRect();
    const targetStickyY = window.innerHeight * 0.45;
    const placeholderCenterX = rect.left + rect.width / 2;
    const placeholderCenterY = rect.top + rect.height / 2;

    const shrinkProgress = Math.min(1, scrollTop / 300);
    const logoWidth = 240 - shrinkProgress * (240 - 140);
    const logoY = placeholderCenterY * (1 - shrinkProgress) + targetStickyY * shrinkProgress + (window.innerHeight * 0.05);

    logo.style.position = 'fixed';
    logo.style.left = `${placeholderCenterX}px`;
    logo.style.top = `${logoY}px`;
    logo.style.transform = 'translate(-50%, -50%)';
    logo.style.width = `${logoWidth}px`;

    // Apply transparency effect on the logo as it scrolls down
    const logoOpacity = (1 - shrinkProgress * 0.3).toFixed(4);
    logo.style.opacity = logoOpacity;

    if (desbravadorLogo) {
      desbravadorLogo.style.position = 'fixed';
      desbravadorLogo.style.left = `${placeholderCenterX}px`;
      desbravadorLogo.style.top = `${logoY}px`;
      const desbravadorWidth = logoWidth * 0.30; // 30% of the main logo size
      desbravadorLogo.style.width = `${desbravadorWidth}px`;
      desbravadorLogo.style.opacity = logoOpacity;
      // Only override transform if we have scrolled, moving to the left by 0.6% of viewport width (0.6vw)
      if (scrollTop > 0) {
        desbravadorLogo.style.transform = 'translate(calc(-50% - 0.6vw), -50%)';
      }
    }

    if (overlay) {
      const overlaySize = logoWidth * 1.5; // Small fade range: 1.5x the size of the logo
      overlay.style.position = 'fixed';
      overlay.style.left = `${placeholderCenterX}px`;
      overlay.style.top = `${logoY}px`;
      overlay.style.transform = 'translate(-50%, -50%)';
      overlay.style.width = `${overlaySize}px`;
      overlay.style.height = `${overlaySize}px`;
    }

    // Calculate how close we are to the bottom of the page
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const fadeStart = maxScroll - 250;
    let endProgress = 0;
    if (maxScroll > 0 && scrollTop > fadeStart) {
      endProgress = Math.min(1, (scrollTop - fadeStart) / 250);
    }
    const cardRevealFactor = 1 - endProgress;

    // Animate the floating purposes card emerging from behind the logo
    if (floatingCard) {
      // Card animation starts after the logo has fully settled at center (shrinkProgress >= 1)
      // Then continues growing as scroll goes from 300 to 600
      const cardRevealStart = 300;
      const cardRevealEnd = 600;
      let cardProgress = 0;
      if (scrollTop > cardRevealStart) {
        cardProgress = Math.min(1, (scrollTop - cardRevealStart) / (cardRevealEnd - cardRevealStart));
      }

      if (cardProgress > 0) {
        // Eased progress for smooth organic feel
        const easedReveal = cardProgress < 0.5
          ? 4 * cardProgress * cardProgress * cardProgress
          : 1 - Math.pow(-2 * cardProgress + 2, 3) / 2;

        const eased = easedReveal * cardRevealFactor;

        // Card starts at logo center and moves down toward the bottom
        const logoBottomY = logoY + (logoWidth / 2);
        const cardTargetY = window.innerHeight * 0.73; // Near bottom of screen
        const cardCurrentY = logoBottomY + (cardTargetY - logoBottomY) * eased;
        const cardScale = 0.05 + eased * 0.95; // 0.05 → 1.0
        const cardOpacity = eased;

        floatingCard.style.position = 'fixed';
        floatingCard.style.left = `${placeholderCenterX}px`;
        floatingCard.style.top = `${cardCurrentY}px`;
        floatingCard.style.transform = `translate(-50%, -50%) scale(${cardScale.toFixed(4)})`;
        floatingCard.style.opacity = cardOpacity.toFixed(4);
        floatingCard.style.transition = 'none';

        if (eased > 0.8) {
          floatingCard.classList.add('revealed');
        } else {
          floatingCard.classList.remove('revealed');
        }
      } else {
        // Hide the card, position it at logo center for clean emergence
        floatingCard.style.position = 'fixed';
        floatingCard.style.left = `${placeholderCenterX}px`;
        floatingCard.style.top = `${logoY}px`;
        floatingCard.style.transform = 'translate(-50%, -50%) scale(0)';
        floatingCard.style.opacity = '0';
        floatingCard.style.transition = 'none';
        floatingCard.classList.remove('revealed');
      }
    }

    // Extra Logos positioning when reaching the bottom of the page
    const extraLogoIasd = document.querySelector('.home-sticky-extra-logo.logo-iasd');
    const extraLogoInfinity = document.querySelector('.home-sticky-extra-logo.logo-infinity');

    if (extraLogoIasd && extraLogoInfinity) {
      const eased = endProgress * endProgress; // Smooth slide out

      const extraLogoWidth = logoWidth * 0.8;
      const offset = logoWidth * 1.25;

      extraLogoIasd.style.position = 'fixed';
      extraLogoIasd.style.left = `${placeholderCenterX - (offset * eased)}px`;
      extraLogoIasd.style.top = `${logoY}px`;
      extraLogoIasd.style.transform = 'translate(-50%, -50%)';
      extraLogoIasd.style.width = `${extraLogoWidth}px`;
      extraLogoIasd.style.opacity = eased.toFixed(4);

      extraLogoInfinity.style.position = 'fixed';
      extraLogoInfinity.style.left = `${placeholderCenterX + (offset * eased)}px`;
      extraLogoInfinity.style.top = `${logoY}px`;
      extraLogoInfinity.style.transform = 'translate(-50%, -50%)';
      extraLogoInfinity.style.width = `${extraLogoWidth}px`;
      extraLogoInfinity.style.opacity = eased.toFixed(4);
    }
  }

  function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    drawFrame(currentFrameIndex);
    trackPaintCards();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    updateStickyLogo(scrollTop);
  }

  // Resize listener
  window.addEventListener('resize', resizeCanvas);
  
  // Set initial size
  resizeCanvas();

  // Scroll listener
  let ticking = false;
  function onScroll() {
    const homeSection = document.getElementById('home');
    if (!homeSection || !homeSection.classList.contains('active')) return;

    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const scrollFraction = maxScroll > 0 ? scrollTop / maxScroll : 0;
        
        // Map 0-1 to frame indices (0 to totalFrames - 1)
        const frameIdx = Math.min(
          totalFrames - 1,
          Math.floor(scrollFraction * totalFrames)
        );

        if (frameIdx !== currentFrameIndex) {
          currentFrameIndex = frameIdx;
          if (frames[currentFrameIndex]) {
            drawFrame(currentFrameIndex);
          } else {
            // Find closest loaded frame
            let closestIdx = currentFrameIndex;
            for (let i = currentFrameIndex; i >= 0; i--) {
              if (frames[i]) { closestIdx = i; break; }
            }
            if (closestIdx === currentFrameIndex) {
              for (let i = currentFrameIndex; i < totalFrames; i++) {
                if (frames[i]) { closestIdx = i; break; }
              }
            }
            drawFrame(closestIdx);
          }
        }
        
        // Track the purposes section reveal animations
        trackPaintCards();

        // Update floating logo position and size
        updateStickyLogo(scrollTop);
        
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll);
  
  // Support scroll events inside container if layout scrolls separately
  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.addEventListener('scroll', onScroll);
  }
  
  // Initial check once elements are fully rendered
  setTimeout(trackPaintCards, 100);
}

/* ==========================================================================
   7. SCROLL PAINT REVEAL ENGINE (PURPOSES SECTION)
   ========================================================================== */
function trackPaintCards() {
  const cards = document.querySelectorAll('.paint-card');
  if (cards.length === 0) return;

  const viewportHeight = window.innerHeight;

  cards.forEach(card => {
    const rect = card.getBoundingClientRect();
    const elementTop = rect.top;

    // Reveal begins when card enters from the bottom of screen
    // Reveal completes when card reaches 25% of viewport height
    const startOffset = viewportHeight;
    const endOffset = viewportHeight * 0.25;

    let progress = (startOffset - elementTop) / (startOffset - endOffset);
    progress = Math.max(0, Math.min(1, progress));

    card.style.setProperty('--reveal-progress', progress.toFixed(4));
    
    // Laser glows only when the card is in transit (between 0% and 100% revealed)
    const laserOpacity = (progress > 0 && progress < 1) ? 1 : 0;
    card.style.setProperty('--laser-opacity', laserOpacity);

    // Keep the light active as a neon border when fully revealed
    if (progress >= 1) {
      card.classList.add('revealed-neon');
    } else {
      card.classList.remove('revealed-neon');
    }
  });
}

/* ==========================================================================
   8. HISTORY SCROLL BACKGROUND ANIMATION (EARTH DRAWING)
   ========================================================================== */
/* Pool global compartilhado de frames de animação da terra para economia de memória */
let sharedEarthFrames = [];
let sharedEarthFramesLoadedCount = 0;
let sharedEarthFramesLoading = false;
const totalEarthFrames = 208;
let earthImageUrls = [];

// Gerar URLs dos frames (Criacaologoagster) uma única vez
for (let i = 4; i <= 211; i++) {
  const frameStr = String(i).padStart(3, '0');
  earthImageUrls.push(`/assets/Criacaologoagster/ezgif-frame-${frameStr}.jpg`);
}

function preloadSharedEarthFrames(onFirstFrameLoaded) {
  if (sharedEarthFrames.length > 0) {
    if (sharedEarthFrames[0] && onFirstFrameLoaded) {
      onFirstFrameLoaded();
    }
    return;
  }

  if (sharedEarthFramesLoading) {
    // Se já estiver carregando, agenda o callback para quando o primeiro frame estiver pronto
    const interval = setInterval(() => {
      if (sharedEarthFrames[0]) {
        clearInterval(interval);
        if (onFirstFrameLoaded) onFirstFrameLoaded();
      }
    }, 50);
    return;
  }

  sharedEarthFramesLoading = true;

  // Carrega e desenha o primeiro frame imediatamente para dar resposta visual rápida
  const firstImg = new Image();
  firstImg.src = earthImageUrls[0];
  firstImg.onload = () => {
    sharedEarthFrames[0] = firstImg;
    sharedEarthFramesLoadedCount++;
    if (onFirstFrameLoaded) {
      onFirstFrameLoaded();
    }
    // Carrega o restante das imagens em segundo plano
    preloadRemainingSharedFrames();
  };

  function preloadRemainingSharedFrames() {
    earthImageUrls.forEach((url, idx) => {
      if (idx === 0) return;
      const img = new Image();
      img.src = url;
      img.onload = () => {
        sharedEarthFrames[idx] = img;
        sharedEarthFramesLoadedCount++;
      };
    });
  }
}



function initParticiparScrollBackground() {
  const canvas = document.getElementById('participar-scroll-canvas');
  if (!canvas) return;

  let currentFrameIndex = 0;
  let isFirstFrameDrawn = false;

  function drawFrame(index) {
    const img = sharedEarthFrames[index];
    if (!img) return;

    const context = canvas.getContext('2d');
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, drawX, drawY;

    if (imgRatio > canvasRatio) {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgRatio;
      drawX = (canvasWidth - drawWidth) / 2;
      drawY = 0;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      drawX = 0;
      drawY = (canvasHeight - drawHeight) / 2;
    }

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }

  function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    drawFrame(currentFrameIndex);
  }

  preloadSharedEarthFrames(() => {
    if (!isFirstFrameDrawn) {
      drawFrame(0);
      isFirstFrameDrawn = true;
    }
  });

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  let ticking = false;
  function onScroll() {
    const participarSection = document.getElementById('participar');
    if (!participarSection || !participarSection.classList.contains('active')) return;

    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const scrollFraction = maxScroll > 0 ? scrollTop / maxScroll : 0;
        
        const frameIdx = Math.min(
          totalEarthFrames - 1,
          Math.floor(scrollFraction * totalEarthFrames)
        );

        if (frameIdx !== currentFrameIndex) {
          currentFrameIndex = frameIdx;
          if (sharedEarthFrames[currentFrameIndex]) {
            drawFrame(currentFrameIndex);
          } else {
            let closestIdx = currentFrameIndex;
            for (let i = currentFrameIndex; i >= 0; i--) {
              if (sharedEarthFrames[i]) { closestIdx = i; break; }
            }
            if (closestIdx === currentFrameIndex) {
              for (let i = currentFrameIndex; i < totalEarthFrames; i++) {
                if (sharedEarthFrames[i]) { closestIdx = i; break; }
              }
            }
            drawFrame(closestIdx);
          }
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll);
  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.addEventListener('scroll', onScroll);
  }
}

/* ==========================================================================
   SECTION: AGSTER NEWS (NOVIDADES & NOTÍCIAS)
   ========================================================================== */
function initAgsterNews() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('news-search-input');
  const newsCards = document.querySelectorAll('.news-card-item');
  
  function filterNews() {
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    const activeFilter = activeFilterBtn ? activeFilterBtn.dataset.filter : 'all';
    const searchText = searchInput ? searchInput.value.toLowerCase().trim() : '';
    
    newsCards.forEach(card => {
      const category = card.dataset.category;
      const titleEl = card.querySelector('.news-card-title');
      const excerptEl = card.querySelector('.news-card-excerpt');
      
      const title = titleEl ? titleEl.textContent.toLowerCase() : '';
      const excerpt = excerptEl ? excerptEl.textContent.toLowerCase() : '';
      
      const matchesFilter = (activeFilter === 'all' || category === activeFilter);
      const matchesSearch = (title.includes(searchText) || excerpt.includes(searchText));
      
      if (matchesFilter && matchesSearch) {
        card.style.display = 'flex';
        // Reset styles for fade-in animations
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px)';
        requestAnimationFrame(() => {
          card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
      } else {
        card.style.display = 'none';
      }
    });
  }
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterNews();
    });
  });
  
  if (searchInput) {
    searchInput.addEventListener('input', filterNews);
  }
  
  // Newsletter Form handler
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterMessage = document.getElementById('newsletter-message');
  if (newsletterForm && newsletterMessage) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (emailInput) {
        const email = emailInput.value;
        newsletterForm.style.display = 'none';
        newsletterMessage.style.display = 'block';
        newsletterMessage.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--accent-gold); margin-right: 0.5rem; font-size: 1.2rem;"></i> Obrigado por se inscrever, <strong>${email}</strong>! Você agora receberá as atualizações do Agster News.`;
        newsletterMessage.style.color = '#ffffff';
        newsletterMessage.style.padding = '1.25rem';
        newsletterMessage.style.borderRadius = '8px';
        newsletterMessage.style.background = 'rgba(234, 179, 8, 0.08)';
        newsletterMessage.style.border = '1px solid var(--accent-gold)';
        newsletterMessage.style.marginTop = '1rem';
      }
    });
  }

  // Background Video timeupdate for 10s loop and fade-in/fade-out effect
  const newsVideo = document.getElementById('news-bg-video');
  if (newsVideo) {
    newsVideo.addEventListener('timeupdate', () => {
      const time = newsVideo.currentTime;
      
      // Force restart at 10 seconds
      if (time >= 10) {
        newsVideo.currentTime = 0;
        newsVideo.play().catch(e => console.log("Video restart error:", e));
        return;
      }
      
      // Calculate opacity for fade in (0s to 1.5s) and fade out (8.5s to 10s)
      let opacity = 0.14; // target max opacity
      const fadeDuration = 1.5;
      
      if (time < fadeDuration) {
        opacity = (time / fadeDuration) * 0.14;
      } else if (time > (10 - fadeDuration)) {
        opacity = ((10 - time) / fadeDuration) * 0.14;
      }
      
      newsVideo.style.opacity = opacity;
    });
  }
}

/* ==========================================================================
   7. 3D CARD TILT EFFECT (OS INTEGRANTES)
   ========================================================================== */
function initCardTilt() {
  // Listen to mousemove globally on window
  window.addEventListener('mousemove', (e) => {
    // Performance optimization: only tilt if integrantes section is active
    const integrantesSection = document.getElementById('integrantes');
    if (!integrantesSection || !integrantesSection.classList.contains('active')) return;

    // Find the active carousel slide
    const activeSlide = document.querySelector('.carousel-slide.active');
    if (!activeSlide) return;
    
    const card = activeSlide.querySelector('.member-card');
    if (!card) return;
    
    // If card is flipped (showing technical details back), we don't apply photo tilt
    const isFlipped = card.classList.contains('flipped');
    
    const rect = card.getBoundingClientRect();
    
    // Center of the active card
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Vector from center to cursor
    const diffX = e.clientX - centerX;
    const diffY = e.clientY - centerY;
    
    // Normalization factors based on half of viewport size
    const dx = Math.max(-1.2, Math.min(1.2, diffX / (window.innerWidth / 2)));
    const dy = Math.max(-1.2, Math.min(1.2, diffY / (window.innerHeight / 2)));
    
    // Maximum card tilt in degrees
    const maxTiltX = 12;
    const maxTiltY = 12;
    
    const rotateX = -dy * maxTiltX;
    const rotateY = dx * maxTiltY;
    
    card.style.transition = 'transform 0.1s ease-out';
    card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    
    if (!isFlipped) {
      const photo = card.querySelector('.member-photo-container');
      if (photo) {
        const maxPhotoTiltX = 15; // incline degree limit
        const maxPhotoTiltY = 15;
        const maxPhotoOffset = 18; // offset displacement limit in px
        
        const photoRotateX = -dy * maxPhotoTiltX;
        const photoRotateY = dx * maxPhotoTiltY;
        const photoOffsetX = dx * maxPhotoOffset;
        const photoOffsetY = dy * maxPhotoOffset;
        
        photo.style.transition = 'transform 0.1s ease-out';
        // Combine translation, Z-axis popout, scale, and independent X/Y rotation
        photo.style.transform = `translateX(calc(-50% + ${photoOffsetX.toFixed(2)}px)) translateY(${photoOffsetY.toFixed(2)}px) translateZ(60px) rotateX(${photoRotateX.toFixed(2)}deg) rotateY(${photoRotateY.toFixed(2)}deg) scale(1.06)`;
      }
    }
  });

  // Handle document mouseleave to reset transforms smoothly
  document.addEventListener('mouseleave', () => {
    resetActiveCardTransforms();
  });
}

function resetActiveCardTransforms() {
  const activeSlide = document.querySelector('.carousel-slide.active');
  if (!activeSlide) return;
  const card = activeSlide.querySelector('.member-card');
  if (!card) return;
  
  card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
  card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  
  const photo = card.querySelector('.member-photo-container');
  if (photo) {
    photo.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
    photo.style.transform = 'translateX(-50%) translateZ(0px) rotateX(0deg) rotateY(0deg) scale(1)';
  }
}

/* ==========================================================================
   8. 3D LOGO TILT EFFECT (INÍCIO)
   ========================================================================== */


/* ==========================================================================
   8.5. 3D CARD TILT & SPOTLIGHT GLOW FOR HOME PAGE (INÍCIO)
   ========================================================================== */
function initHomeCardEffects() {
  const homeCards = document.querySelectorAll(
    '#home .feature-card, #home .purpose-item-card, #home .activity-card, #home .foundation-card, #home .purposes-header-card'
  );

  homeCards.forEach(card => {
    // Inject spotlight border element if not present
    if (!card.querySelector('.spotlight-border')) {
      const borderEl = document.createElement('div');
      borderEl.className = 'spotlight-border';
      card.appendChild(borderEl);
    }

    // Inject spotlight shine element if not present
    if (!card.querySelector('.spotlight-shine')) {
      const shineEl = document.createElement('div');
      shineEl.className = 'spotlight-shine';
      card.appendChild(shineEl);
    }

    // Determine accent color
    let accentColor = 'var(--accent-gold)';
    if (card.classList.contains('paint-card-b2t') || card.style.getPropertyValue('--card-glow') === 'var(--accent-blue-glow)') {
      accentColor = 'var(--accent-blue)';
    } else if (card.style.getPropertyValue('--card-glow') === 'var(--accent-red-glow)') {
      accentColor = 'var(--accent-red)';
    }
    card.style.setProperty('--card-accent-color', accentColor);

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease-out, box-shadow 0.3s ease';
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Update cursor coordinates for spotlight border glow and specular shine
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      // 3D Tilt calculation
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((centerY - y) / centerY) * 8; // max 8 degrees tilt
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`;
      card.style.boxShadow = `0 15px 35px rgba(0, 0, 0, 0.4), 0 0 15px var(--card-accent-color)`;
    });

    card.addEventListener('mouseleave', () => {
      // Smooth snap back
      card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.5s ease';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      card.style.boxShadow = '';
    });
  });
}

/* ==========================================================================
   8.6. VIEWPORT INTERSECTION OBSERVER FOR ENTRANCE EFFECTS
   ========================================================================== */
function initScrollAnimations() {
  const animElements = document.querySelectorAll('[data-animate]:not(.paint-card)');
  if (animElements.length === 0) return;

  const observerOptions = {
    root: null, // viewport
    rootMargin: '0px 0px -300px 0px', // trigger 300px inside viewport so exit triggers earlier
    threshold: 0.05 // 5% visible
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
  }, observerOptions);

  animElements.forEach(el => {
    observer.observe(el);
  });
}

/* ==========================================================================
   8.7. HOME BACKGROUND LOCALIZED COLOR SPOTLIGHT CONTROLLER
   ========================================================================== */
function initHomeBackgroundSpotlight() {
  const homeSection = document.getElementById('home');
  if (!homeSection) return;

  let currentOpacity = 0;
  let targetOpacity = 0;
  let animationFrameId = null;

  // Set initial variables
  homeSection.style.setProperty('--mouse-bg-x', '50%');
  homeSection.style.setProperty('--mouse-bg-y', '50%');
  homeSection.style.setProperty('--mouse-bg-opacity', '0');

  function updateOpacity() {
    const diff = targetOpacity - currentOpacity;
    if (Math.abs(diff) > 0.005) {
      currentOpacity += diff * 0.08; // lerp factor 8% per frame for smooth organic ease
      homeSection.style.setProperty('--mouse-bg-opacity', currentOpacity.toFixed(4));
      animationFrameId = requestAnimationFrame(updateOpacity);
    } else {
      currentOpacity = targetOpacity;
      homeSection.style.setProperty('--mouse-bg-opacity', currentOpacity);
      animationFrameId = null;
    }
  }

  homeSection.addEventListener('mousemove', (e) => {
    const sidebarWidth = window.innerWidth > 992 ? 280 : 0;
    const x = e.clientX - sidebarWidth;
    const y = e.clientY;

    homeSection.style.setProperty('--mouse-bg-x', `${x}px`);
    homeSection.style.setProperty('--mouse-bg-y', `${y}px`);

    if (targetOpacity !== 1) {
      targetOpacity = 1;
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(updateOpacity);
      }
    }
  });

  homeSection.addEventListener('mouseleave', () => {
    targetOpacity = 0;
    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(updateOpacity);
    }
  });
}



/* ==========================================================================
   9. QG & CONTATO SCROLL BACKGROUND ANIMATION (FUNDOQG DRAWING)
   ========================================================================== */
function initContatoScrollBackground() {
  const canvas = document.getElementById('contato-scroll-canvas');
  if (!canvas) return;

  const context = canvas.getContext('2d');
  const frames = [];
  const totalFrames = 239;
  let loadedFramesCount = 0;
  let currentFrameIndex = totalFrames - 1;
  let isFirstFrameDrawn = false;

  // Generate frame image paths (from 001 to 239)
  const imageUrls = [];
  for (let i = 1; i <= 239; i++) {
    const frameStr = String(i).padStart(3, '0');
    imageUrls.push(`/assets/fundoqg/ezgif-frame-${frameStr}.jpg`);
  }

  // Preload first image (visually the last one because of inversion) and draw immediately
  const initialImg = new Image();
  initialImg.src = imageUrls[totalFrames - 1];
  initialImg.onload = () => {
    frames[totalFrames - 1] = initialImg;
    loadedFramesCount++;
    if (!isFirstFrameDrawn) {
      drawFrame(totalFrames - 1);
      isFirstFrameDrawn = true;
    }
    // Now preload the rest
    preloadRemainingFrames();
  };

  function preloadRemainingFrames() {
    imageUrls.forEach((url, idx) => {
      if (idx === totalFrames - 1) return; // already loaded
      const img = new Image();
      img.src = url;
      img.onload = () => {
        frames[idx] = img;
        loadedFramesCount++;
      };
    });
  }

  function drawFrame(index) {
    const img = frames[index];
    if (!img) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, drawX, drawY;

    if (imgRatio > canvasRatio) {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgRatio;
      drawX = (canvasWidth - drawWidth) / 2;
      drawY = 0;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      drawX = 0;
      drawY = (canvasHeight - drawHeight) / 2;
    }

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }

  function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    drawFrame(currentFrameIndex);
  }

  // Resize listener
  window.addEventListener('resize', resizeCanvas);
  
  // Set initial size
  resizeCanvas();

  // Scroll listener
  let ticking = false;
  function onScroll() {
    const contatoSection = document.getElementById('contato');
    if (!contatoSection || !contatoSection.classList.contains('active')) return;

    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const scrollFraction = maxScroll > 0 ? scrollTop / maxScroll : 0;
        
        // Map 0-1 to frame indices (0 to totalFrames - 1) in reverse
        const frameIdx = (totalFrames - 1) - Math.min(
          totalFrames - 1,
          Math.floor(scrollFraction * totalFrames)
        );

        if (frameIdx !== currentFrameIndex) {
          currentFrameIndex = frameIdx;
          if (frames[currentFrameIndex]) {
            drawFrame(currentFrameIndex);
          } else {
            // Find closest loaded frame
            let closestIdx = currentFrameIndex;
            for (let i = currentFrameIndex; i >= 0; i--) {
              if (frames[i]) { closestIdx = i; break; }
            }
            if (closestIdx === currentFrameIndex) {
              for (let i = currentFrameIndex; i < totalFrames; i++) {
                if (frames[i]) { closestIdx = i; break; }
              }
            }
            drawFrame(closestIdx);
          }
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll);
  
  // Support scroll events inside container if layout scrolls separately
  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.addEventListener('scroll', onScroll);
  }
}

/* ==========================================================================
   10. QG E CONTATO: REGISTRO DE MEMBROS E ALISTAMENTO
   ========================================================================== */
function initContactRegistry() {
  const toggleBtn = document.getElementById('btn-toggle-registry');
  const registryContent = document.getElementById('registry-content');
  if (toggleBtn && registryContent) {
    toggleBtn.addEventListener('click', () => {
      const isHidden = registryContent.classList.contains('hidden');
      if (isHidden) {
        registryContent.classList.remove('hidden');
        toggleBtn.innerHTML = '<i class="fa-solid fa-folder-open"></i> Ocultar Registro Oficial de Membros';
      } else {
        registryContent.classList.add('hidden');
        toggleBtn.innerHTML = '<i class="fa-solid fa-folder-closed"></i> Exibir Registro Oficial de Membros';
      }
    });
  }

  const contactForm = document.getElementById('contact-form');
  const contactSuccess = document.getElementById('contact-success-message');
  if (contactForm && contactSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const role = document.getElementById('role-interest').value;
      
      contactForm.style.display = 'none';
      contactSuccess.style.display = 'block';
      contactSuccess.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-circle-check" style="color: var(--accent-gold); font-size: 3rem; margin-bottom: 1.5rem; filter: drop-shadow(0 0 10px var(--accent-gold-glow));"></i>
          <h4 style="font-family: var(--font-title); font-size: 1.5rem; margin-bottom: 1rem; color: #ffffff;">Alistamento Enviado ao QG!</h4>
          <p style="color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 1.5rem;">
            Saudações, <strong>${name}</strong>! Sua solicitação de recrutamento para o cargo de <strong>${role}</strong> foi registrada em nossos servidores com sucesso.
          </p>
          <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.6;">
            Nossos administradores (ADMs) analisarão sua motivação e entrarão em contato em breve pelo canal informado. Prepare seu lenço de desbravador!
          </p>
          <button class="btn btn-secondary" style="margin-top: 1.5rem;" onclick="location.reload();">
            Enviar Novo Sinal
          </button>
        </div>
      `;
    });
  }
}

/* ==========================================================================
   11. TIC-TAC-TOE MINI-GAME (JOGO DA VELHA)
   ========================================================================== */
let tictactoeBoard = ['', '', '', '', '', '', '', '', ''];
let tictactoeActive = false;
let tictactoeDifficulty = 'normal'; // normal, hard, impossible
let tictactoeTurn = 'X'; // X is player, O is AI (Mascot)

const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function openTicTacToeGame() {
  const modal = document.getElementById('tictactoe-modal');
  if (modal) {
    modal.classList.remove('hidden');
    resetTicTacToeGame();
  }
  
  const closeBtn = document.getElementById('btn-close-game');
  if (closeBtn) {
    closeBtn.onclick = closeTicTacToeGame;
  }
  
  const resetBtn = document.getElementById('btn-reset-game');
  if (resetBtn) {
    resetBtn.onclick = resetTicTacToeGame;
  }

  const diffBtns = document.querySelectorAll('.difficulty-selector .btn-diff');
  diffBtns.forEach(btn => {
    btn.onclick = (e) => {
      diffBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      tictactoeDifficulty = e.target.dataset.diff;
      resetTicTacToeGame();
    };
  });

  const boardEl = document.getElementById('tictactoe-board');
  if (boardEl) {
    boardEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.index = i;
      cell.onclick = handleCellClick;
      boardEl.appendChild(cell);
    }
  }
}

function closeTicTacToeGame() {
  const modal = document.getElementById('tictactoe-modal');
  if (modal) {
    modal.classList.add('hidden');
  }
  tictactoeActive = false;
}

function resetTicTacToeGame() {
  tictactoeBoard = ['', '', '', '', '', '', '', '', ''];
  tictactoeActive = true;
  tictactoeTurn = 'X';
  
  const statusEl = document.getElementById('game-status');
  if (statusEl) {
    statusEl.innerText = 'Sua vez! Você é o X.';
    statusEl.className = 'game-status';
  }

  const cells = document.querySelectorAll('#tictactoe-board .cell');
  cells.forEach(cell => {
    cell.innerHTML = '';
    cell.className = 'cell';
  });
}

function handleCellClick(e) {
  if (!tictactoeActive || tictactoeTurn !== 'X') return;
  const cell = e.target;
  const idx = parseInt(cell.dataset.index);

  if (tictactoeBoard[idx] !== '') return;

  tictactoeBoard[idx] = 'X';
  cell.innerText = 'X';
  cell.classList.add('filled', 'x-mark');

  if (checkGameState()) return;

  tictactoeTurn = 'O';
  const statusEl = document.getElementById('game-status');
  if (statusEl) {
    statusEl.innerText = 'Mascote pensando...';
  }

  setTimeout(makeAIMove, 500);
}

function makeAIMove() {
  if (!tictactoeActive) return;

  let moveIdx = -1;

  if (tictactoeDifficulty === 'impossible') {
    moveIdx = getBestMoveMinimax();
  } else if (tictactoeDifficulty === 'hard') {
    if (Math.random() < 0.15) {
      moveIdx = getRandomMove();
    } else {
      moveIdx = getBestMoveMinimax();
    }
  } else {
    if (Math.random() < 0.4) {
      moveIdx = getRandomMove();
    } else {
      moveIdx = getHeuristicMove();
    }
  }

  if (moveIdx !== -1) {
    tictactoeBoard[moveIdx] = 'O';
    const cell = document.querySelector(`#tictactoe-board .cell[data-index="${moveIdx}"]`);
    if (cell) {
      cell.innerText = 'O';
      cell.classList.add('filled', 'o-mark');
    }
  }

  if (checkGameState()) return;

  tictactoeTurn = 'X';
  const statusEl = document.getElementById('game-status');
  if (statusEl) {
    statusEl.innerText = 'Sua vez! Você é o X.';
  }
}

function checkGameState() {
  const player = tictactoeTurn;
  const winLine = checkWin(tictactoeBoard, player);

  if (winLine) {
    tictactoeActive = false;
    const statusEl = document.getElementById('game-status');
    
    if (player === 'X') {
      statusEl.innerText = 'Você venceu! +1 Pacote de Figurinhas!';
      statusEl.className = 'game-status win';
      awardStickerPack();
    } else {
      statusEl.innerText = 'Mascote venceu. Tente novamente!';
      statusEl.className = 'game-status lose';
    }

    winLine.forEach(idx => {
      const cell = document.querySelector(`#tictactoe-board .cell[data-index="${idx}"]`);
      if (cell) cell.classList.add('win-highlight');
    });
    return true;
  }

  if (checkDraw(tictactoeBoard)) {
    tictactoeActive = false;
    const statusEl = document.getElementById('game-status');
    if (statusEl) {
      statusEl.innerText = 'Empate! Bom jogo.';
      statusEl.className = 'game-status';
    }
    return true;
  }

  return false;
}

function checkWin(board, p) {
  for (let combo of WIN_COMBOS) {
    if (board[combo[0]] === p && board[combo[1]] === p && board[combo[2]] === p) {
      return combo;
    }
  }
  return null;
}

function checkDraw(board) {
  return board.every(cell => cell !== '');
}

function getRandomMove() {
  const avail = [];
  for (let i = 0; i < 9; i++) {
    if (tictactoeBoard[i] === '') avail.push(i);
  }
  if (avail.length === 0) return -1;
  return avail[Math.floor(Math.random() * avail.length)];
}

function getHeuristicMove() {
  for (let i = 0; i < 9; i++) {
    if (tictactoeBoard[i] === '') {
      tictactoeBoard[i] = 'O';
      if (checkWin(tictactoeBoard, 'O')) {
        tictactoeBoard[i] = '';
        return i;
      }
      tictactoeBoard[i] = '';
    }
  }

  for (let i = 0; i < 9; i++) {
    if (tictactoeBoard[i] === '') {
      tictactoeBoard[i] = 'X';
      if (checkWin(tictactoeBoard, 'X')) {
        tictactoeBoard[i] = '';
        return i;
      }
      tictactoeBoard[i] = '';
    }
  }

  if (tictactoeBoard[4] === '') return 4;

  const corners = [0, 2, 6, 8].filter(idx => tictactoeBoard[idx] === '');
  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  const edges = [1, 3, 5, 7].filter(idx => tictactoeBoard[idx] === '');
  if (edges.length > 0) {
    return edges[Math.floor(Math.random() * edges.length)];
  }

  return getRandomMove();
}

function getBestMoveMinimax() {
  let bestVal = -1000;
  let bestMove = -1;

  for (let i = 0; i < 9; i++) {
    if (tictactoeBoard[i] === '') {
      tictactoeBoard[i] = 'O';
      let moveVal = minimaxEval(tictactoeBoard, 0, false);
      tictactoeBoard[i] = '';
      
      if (moveVal > bestVal) {
        bestVal = moveVal;
        bestMove = i;
      }
    }
  }
  return bestMove;
}

function minimaxEval(board, depth, isMaximizing) {
  const winO = checkWin(board, 'O');
  const winX = checkWin(board, 'X');

  if (winO) return 10 - depth;
  if (winX) return depth - 10;
  if (board.every(c => c !== '')) return 0;

  if (isMaximizing) {
    let best = -1000;
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'O';
        best = Math.max(best, minimaxEval(board, depth + 1, false));
        board[i] = '';
      }
    }
    return best;
  } else {
    let best = 1000;
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'X';
        best = Math.min(best, minimaxEval(board, depth + 1, true));
        board[i] = '';
      }
    }
    return best;
  }
}

function awardStickerPack() {
  if (userStickers.earnedPacks === undefined) {
    userStickers.earnedPacks = 0;
  }
  userStickers.earnedPacks++;
  saveStickerState();
  updateTimerCountdown();
}

function initAgradecimentosScroll() {
  const agradecimentos = document.getElementById('agradecimentos');
  if (!agradecimentos) return;

  const imageSlides = document.querySelectorAll('.thanks-image-slide');
  const cardSlides = document.querySelectorAll('.thanks-card-slide');
  const dots = document.querySelectorAll('.indicator-dot');
  if (cardSlides.length === 0) return;

  let currentSlide = 0;
  const totalSlides = cardSlides.length;
  let isTransitioning = false;

  function showSlide(index, direction) {
    if (index < 0 || index >= totalSlides) return;
    isTransitioning = true;
    
    currentSlide = index;

    // Update images
    imageSlides.forEach((img, idx) => {
      img.classList.toggle('active', idx === currentSlide);
    });

    // Update dots
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });

    // Update cards with sliding classes
    cardSlides.forEach((card, idx) => {
      card.classList.remove('active', 'prev', 'next');
      if (idx === currentSlide) {
        card.classList.add('active');
      } else if (idx < currentSlide) {
        card.classList.add('prev');
      } else {
        card.classList.add('next');
      }
    });

    // Release block after transition finishes (1s matching CSS transition duration)
    setTimeout(() => {
      isTransitioning = false;
    }, 1000);
  }

  // Handle scroll events inside the #agradecimentos section
  function handleScroll(e) {
    if (window.innerWidth <= 992) return; // Don't intercept on mobile/tablet

    // Detect scroll direction
    let delta = 0;
    if (e.wheelDelta) {
      delta = e.wheelDelta;
    } else if (e.detail) {
      delta = -e.detail;
    } else if (e.deltaY) {
      delta = -e.deltaY;
    }

    if (isTransitioning) {
      e.preventDefault();
      return;
    }

    if (delta < 0) {
      // Scroll down -> Next slide
      if (currentSlide < totalSlides - 1) {
        e.preventDefault();
        showSlide(currentSlide + 1, 'down');
      }
    } else {
      // Scroll up -> Prev slide
      if (currentSlide > 0) {
        e.preventDefault();
        showSlide(currentSlide - 1, 'up');
      }
    }
  }

  // Add event listeners for desktop scrolling
  agradecimentos.addEventListener('wheel', handleScroll, { passive: false });
  
  // Touch support for desktop touchpads or hybrid screens
  let touchStartY = 0;
  agradecimentos.addEventListener('touchstart', (e) => {
    if (window.innerWidth <= 992) return;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  agradecimentos.addEventListener('touchmove', (e) => {
    if (window.innerWidth <= 992) return;
    if (isTransitioning) {
      e.preventDefault();
      return;
    }

    const touchEndY = e.touches[0].clientY;
    const diffY = touchStartY - touchEndY;

    if (Math.abs(diffY) > 50) { // threshold of 50px swipe
      if (diffY > 0) {
        // Swipe up -> Next slide
        if (currentSlide < totalSlides - 1) {
          e.preventDefault();
          showSlide(currentSlide + 1, 'down');
        }
      } else {
        // Swipe down -> Prev slide
        if (currentSlide > 0) {
          e.preventDefault();
          showSlide(currentSlide - 1, 'up');
        }
      }
    }
  }, { passive: false });

  // Make indicators clickable
  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      if (isTransitioning || idx === currentSlide) return;
      showSlide(idx, idx > currentSlide ? 'down' : 'up');
    });
  });
}

function initTimelineSlider() {
  const container = document.querySelector('.timeline-slider-container');
  if (!container) return;

  const panels = container.querySelectorAll('.timeline-panel');
  const nodes = container.querySelectorAll('.timeline-node');
  const prevArrow = container.querySelector('.prev-arrow');
  const nextArrow = container.querySelector('.next-arrow');
  
  let currentIndex = 0;
  let isTransitioning = false;

  function showSlide(index) {
    if (isTransitioning || index === currentIndex) return;
    isTransitioning = true;

    const currentPanel = panels[currentIndex];
    const targetPanel = panels[index];

    // Add exiting class to old panel to trigger exit animations on texts
    currentPanel.classList.add('exiting');

    setTimeout(() => {
      // Remove active and exiting from current panel
      currentPanel.classList.remove('active', 'exiting');

      // Update index
      currentIndex = index;

      // Update nodes active class
      nodes.forEach((node, idx) => {
        if (idx === currentIndex) {
          node.classList.add('active');
        } else {
          node.classList.remove('active');
        }
      });

      // Show target panel
      targetPanel.classList.add('active');
      isTransitioning = false;
    }, 600); // Matches CSS exit transitions duration (increased from 350ms for smoother slow rotation)
  }

  // Node clicks
  nodes.forEach((node, idx) => {
    node.addEventListener('click', () => {
      showSlide(idx);
    });
  });

  // Previous and Next arrows
  if (prevArrow && nextArrow) {
    prevArrow.addEventListener('click', () => {
      let target = currentIndex - 1;
      if (target < 0) target = panels.length - 1;
      showSlide(target);
    });

    nextArrow.addEventListener('click', () => {
      let target = currentIndex + 1;
      if (target >= panels.length) target = 0;
      showSlide(target);
    });
  }

  // Keep card click toggle expansion (short -> full text)
  const cards = container.querySelectorAll('.comic-panel-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('expanded');
    });
  });
}

function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  if (!cursor) return;

  let mouseX = -100;
  let mouseY = -100;
  let currentX = -100;
  let currentY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Lerp follow loop
  function animateCursor() {
    const dx = mouseX - currentX;
    const dy = mouseY - currentY;
    
    currentX += dx * 0.25;
    currentY += dy * 0.25;
    
    cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Pointer hover selectors
  const pointerSelectors = 'a, button, select, input, textarea, [role="button"], .nav-link, .btn, .tab-btn, .btn-flip-card, .carousel-control, .indicator, .btn-diff, .card-front, .member-card, .sticker-slot, .pack-wrapper, .revealed-card, .pickable, .comic-panel-card';

  document.addEventListener('mouseover', (e) => {
    const target = e.target;
    if (target && typeof target.closest === 'function') {
      if (target.closest(pointerSelectors)) {
        cursor.classList.add('pointer-hover');
      }
    }
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target;
    if (target && typeof target.closest === 'function') {
      if (target.closest(pointerSelectors)) {
        if (!e.relatedTarget || (e.relatedTarget && typeof e.relatedTarget.closest === 'function' && !e.relatedTarget.closest(pointerSelectors))) {
          cursor.classList.remove('pointer-hover');
        }
      }
    }
  });

  // Click state
  window.addEventListener('mousedown', () => {
    cursor.classList.add('clicking');
  });

  window.addEventListener('mouseup', () => {
    cursor.classList.remove('clicking');
  });
  // Hide custom cursor when mouse leaves window, show when it enters
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
  });
}

/* ==========================================================================
   PARTICIPAR SECTION LOGIC (RECRUITMENT - VERTICAL SCROLL LAYOUT)
   ========================================================================== */
function showSuccessState(reg) {
  const credentialCard = document.getElementById('recruit-credential');
  const credDisplayStatus = document.getElementById('cred-display-status');
  const credDisplayName = document.getElementById('cred-display-name');
  const credDisplayClass = document.getElementById('cred-display-class');
  const credentialCode = document.getElementById('credential-code');
  const successCard = document.getElementById('success-card');
  const instructions = document.getElementById('credential-instructions');
  const successCodeVal = document.getElementById('success-code-val');
  const recruitForm = document.getElementById('recruit-form');
  const cardForm = document.querySelector('.participar-card-form');

  // Atualiza campos da credencial
  if (credDisplayName) credDisplayName.textContent = reg.name.toUpperCase();
  if (credDisplayClass) credDisplayClass.textContent = reg.classification;
  if (credentialCode) credentialCode.textContent = reg.credCode;
  if (successCodeVal) successCodeVal.textContent = reg.credCode;

  // Muda status para APROVADO e adiciona classes de estilo
  if (credDisplayStatus) {
    credDisplayStatus.textContent = 'APROVADO';
    credDisplayStatus.classList.add('approved');
  }

  // Adiciona brilho holográfico à credencial
  if (credentialCard) {
    credentialCard.classList.add('approved-glow');
  }

  // Exibe cartão de sucesso no bloco da credencial
  if (successCard) {
    successCard.style.display = 'flex';
    setTimeout(() => {
      successCard.style.opacity = '1';
    }, 50);
  }
  
  if (instructions) {
    instructions.style.display = 'none';
  }

  // Substitui formulário por mensagem de sucesso no bloco Ficha
  if (recruitForm && cardForm) {
    recruitForm.style.transition = 'opacity 0.3s ease';
    recruitForm.style.opacity = '0';
    setTimeout(() => {
      recruitForm.style.display = 'none';
      
      let successMsg = document.getElementById('ficha-success-msg');
      if (!successMsg) {
        successMsg = document.createElement('div');
        successMsg.id = 'ficha-success-msg';
        successMsg.className = 'ficha-success-msg';
        successMsg.style.textAlign = 'center';
        successMsg.style.padding = '2rem 0';
        successMsg.innerHTML = `
          <i class="fa-solid fa-envelope-open-text" style="font-size: 3.5rem; color: var(--accent-gold); margin-bottom: 1.5rem; filter: drop-shadow(0 0 10px var(--accent-gold-glow));"></i>
          <h4 style="font-family: var(--font-title); font-size: 1.3rem; color: #fff; margin-bottom: 0.5rem;">ALISTAMENTO CONCLUÍDO</h4>
          <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.5; margin-bottom: 1.5rem;">Você já aceitou o chamado e seu alistamento está ativo!</p>
          <p style="color: var(--accent-gold); font-size: 0.85rem; font-weight: bold;">Sua credencial de convocação está disponível no bloco logo abaixo.</p>
        `;
        cardForm.appendChild(successMsg);
      }
    }, 300);
  }

  // Atualiza a lista de membros
  renderMembrosList();
}

function renderMembrosList() {
  const grid = document.getElementById('membros-grid');
  if (!grid) return;

  // Lista padrão de recrutas cadastrados
  const defaultMembros = [
    { name: 'GABRIEL SILVA', classification: 'LÍDER EM TREINAMENTO', credCode: 'AGS-19283-A' },
    { name: 'BEATRIZ SANTOS', classification: 'DESBRAVADOR RECRUTA', credCode: 'AGS-84729-K' },
    { name: 'LUCAS OLIVEIRA', classification: 'DESBRAVADOR RECRUTA', credCode: 'AGS-43210-P' }
  ];

  // Recupera membro cadastrado no localStorage
  const savedData = localStorage.getItem('agster_recruit_registration');
  let userMembro = null;
  if (savedData) {
    try {
      const reg = JSON.parse(savedData);
      if (reg.approved) {
        userMembro = {
          name: reg.name.toUpperCase(),
          classification: reg.classification,
          credCode: reg.credCode
        };
      }
    } catch (e) {
      console.error(e);
    }
  }

  // Concatena se houver membro ativo
  const allMembros = userMembro ? [userMembro, ...defaultMembros] : defaultMembros;

  // Renderiza os cartões
  grid.innerHTML = '';
  allMembros.forEach(m => {
    const card = document.createElement('div');
    card.className = 'membro-recruta-card';
    card.innerHTML = `
      <div class="membro-avatar">
        <img src="/assets/avatar_recruta.png" alt="Avatar ${m.name}" onerror="this.src='/assets/avatar_recruta.png'">
      </div>
      <div class="membro-details">
        <span class="membro-name">${m.name}</span>
        <span class="membro-class">${m.classification}</span>
        <span class="membro-code">${m.credCode}</span>
        <span class="membro-status-badge">ATIVO</span>
      </div>
    `;
    grid.appendChild(card);
  });
}

function initRecruitForm() {
  const recruitForm = document.getElementById('recruit-form');
  if (!recruitForm) return;

  const nameInput = document.getElementById('recruit-name');
  const dobInput = document.getElementById('recruit-dob');
  const guardianContainer = document.getElementById('guardian-field-container');
  const guardianInput = document.getElementById('recruit-guardian');
  const credDisplayName = document.getElementById('cred-display-name');
  const credDisplayClass = document.getElementById('cred-display-class');
  const credentialCode = document.getElementById('credential-code');
  const successCodeVal = document.getElementById('success-code-val');
  const cardForm = document.querySelector('.participar-card-form');

  function generateUniqueCode() {
    const numPart = Math.floor(10000 + Math.random() * 90000); // 5 dígitos
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const charPart = letters[Math.floor(Math.random() * letters.length)];
    return `AGS-${numPart}-${charPart}`;
  }

  // Gerar ou carregar dados alistados
  let uniqueCode = '';
  const savedData = localStorage.getItem('agster_recruit_registration');
  if (savedData) {
    try {
      const reg = JSON.parse(savedData);
      uniqueCode = reg.credCode || generateUniqueCode();
      
      if (reg.approved) {
        if (recruitForm) recruitForm.style.display = 'none';
        
        if (cardForm) {
          const successMsg = document.createElement('div');
          successMsg.id = 'ficha-success-msg';
          successMsg.className = 'ficha-success-msg';
          successMsg.style.textAlign = 'center';
          successMsg.style.padding = '2rem 0';
          successMsg.innerHTML = `
            <i class="fa-solid fa-envelope-open-text" style="font-size: 3.5rem; color: var(--accent-gold); margin-bottom: 1.5rem; filter: drop-shadow(0 0 10px var(--accent-gold-glow));"></i>
            <h4 style="font-family: var(--font-title); font-size: 1.3rem; color: #fff; margin-bottom: 0.5rem;">ALISTAMENTO CONCLUÍDO</h4>
            <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.5; margin-bottom: 1.5rem;">Você já aceitou o chamado e seu alistamento está ativo!</p>
            <p style="color: var(--accent-gold); font-size: 0.85rem; font-weight: bold;">Sua credencial de convocação está disponível no bloco logo abaixo.</p>
          `;
          cardForm.appendChild(successMsg);
        }

        showSuccessState({ ...reg, credCode: uniqueCode });
      }
    } catch (e) {
      console.error(e);
      uniqueCode = generateUniqueCode();
    }
  } else {
    uniqueCode = generateUniqueCode();
  }

  // Carrega código único nas credenciais
  if (credentialCode) credentialCode.textContent = uniqueCode;
  if (successCodeVal) successCodeVal.textContent = uniqueCode;

  // Renderiza membros
  renderMembrosList();

  // Escuta alteração do nome
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      const val = nameInput.value.trim();
      if (credDisplayName) {
        credDisplayName.textContent = val ? val.toUpperCase() : 'AGUARDANDO FICHA...';
      }
    });
  }

  // Escuta alteração de data de nascimento
  if (dobInput) {
    dobInput.addEventListener('change', () => {
      const dobValue = dobInput.value;
      if (!dobValue) return;

      const dobDate = new Date(dobValue);
      const today = new Date();
      
      let age = today.getFullYear() - dobDate.getFullYear();
      const m = today.getMonth() - dobDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
        age--;
      }

      // Exibe de forma condicional se menor de 18 anos
      if (age < 18) {
        if (guardianContainer) guardianContainer.style.display = 'flex';
        if (guardianInput) guardianInput.setAttribute('required', 'required');
      } else {
        if (guardianContainer) guardianContainer.style.display = 'none';
        if (guardianInput) {
          guardianInput.removeAttribute('required');
          guardianInput.value = '';
        }
      }

      // Altera classificação na credencial
      if (credDisplayClass) {
        if (age >= 16) {
          credDisplayClass.textContent = 'LÍDER EM TREINAMENTO';
        } else {
          credDisplayClass.textContent = 'DESBRAVADOR RECRUTA';
        }
      }
    });
  }

  // Submissão do Formulário
  recruitForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!recruitForm.checkValidity()) return;

    const name = nameInput ? nameInput.value.trim() : '';
    const dob = dobInput ? dobInput.value : '';
    const guardian = (guardianContainer && guardianContainer.style.display !== 'none' && guardianInput) ? guardianInput.value.trim() : '';
    const phone = document.getElementById('recruit-phone') ? document.getElementById('recruit-phone').value.trim() : '';
    const motivation = document.getElementById('recruit-motivation') ? document.getElementById('recruit-motivation').value : '';

    const dobDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
      age--;
    }
    const classification = age >= 16 ? 'LÍDER EM TREINAMENTO' : 'DESBRAVADOR RECRUTA';

    const registration = {
      name,
      dob,
      guardian,
      phone,
      motivation,
      classification,
      credCode: uniqueCode,
      approved: true
    };

    localStorage.setItem('agster_recruit_registration', JSON.stringify(registration));
    showSuccessState(registration);

    // Rola suavemente até o bloco da credencial para focar no resultado
    const credBlock = document.getElementById('block-credencial');
    if (credBlock) {
      setTimeout(() => {
        credBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 500);
    }
  });
}

function initEspecialidadesCarousel() {
  const container = document.getElementById('especialidades-carousel-container');
  const track = document.getElementById('especialidades-carousel-track');
  if (!container || !track) return;

  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;
  
  // Auto-scroll configuration
  let speed = 0.6; // px per frame
  let baseSpeed = 0.6;
  let hoverSpeed = 2.0;
  let currentSpeed = baseSpeed;
  let animationId = null;

  // Track the actual width of a single set of items
  let loopWidth = track.scrollWidth / 2;

  // Re-calculate loopWidth on window resize
  window.addEventListener('resize', () => {
    loopWidth = track.scrollWidth / 2;
  });

  // Auto-scroll loop
  function updateScroll() {
    if (!isDragging) {
      container.scrollLeft += currentSpeed;

      // Check boundaries for seamless loop
      if (container.scrollLeft >= loopWidth) {
        container.scrollLeft -= loopWidth;
      } else if (container.scrollLeft <= 0) {
        container.scrollLeft += loopWidth;
      }
    }
    animationId = requestAnimationFrame(updateScroll);
  }

  // Hover speed control
  container.addEventListener('mouseenter', () => {
    if (!isDragging) {
      currentSpeed = hoverSpeed;
    }
  });

  container.addEventListener('mouseleave', () => {
    if (!isDragging) {
      currentSpeed = baseSpeed;
    }
  });

  // Dragging start
  function startDrag(e) {
    isDragging = true;
    startX = (e.pageX || e.touches[0].pageX) - container.offsetLeft;
    scrollLeft = container.scrollLeft;
    currentSpeed = 0;
  }

  // Dragging move
  function moveDrag(e) {
    if (!isDragging) return;
    e.preventDefault();
    const x = (e.pageX || e.touches[0].pageX) - container.offsetLeft;
    const walk = (x - startX);
    container.scrollLeft = scrollLeft - walk;

    // Check boundaries during drag
    if (container.scrollLeft >= loopWidth) {
      scrollLeft = scrollLeft - loopWidth;
      startX = x; // adjust anchor
    } else if (container.scrollLeft <= 0) {
      scrollLeft = scrollLeft + loopWidth;
      startX = x; // adjust anchor
    }
  }

  // Dragging end
  function stopDrag() {
    if (!isDragging) return;
    isDragging = false;
    const isHovered = container.matches(':hover');
    currentSpeed = isHovered ? hoverSpeed : baseSpeed;
  }

  // Mouse events
  container.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', moveDrag);
  window.addEventListener('mouseup', stopDrag);

  // Touch events for mobile/tablet
  container.addEventListener('touchstart', startDrag, { passive: true });
  container.addEventListener('touchmove', moveDrag, { passive: false });
  container.addEventListener('touchend', stopDrag);

  // Start auto-scroll after a short delay to ensure layout is computed
  setTimeout(() => {
    loopWidth = track.scrollWidth / 2;
    updateScroll();
  }, 100);
}

function initIlustracoesSlider() {
  const container = document.querySelector('.ilustracoes-slider-container');
  if (!container) return;

  const slides = container.querySelectorAll('.ilustracoes-slide');
  const prevBtn = container.querySelector('.prev-btn');
  const nextBtn = container.querySelector('.next-btn');
  const indicators = container.querySelectorAll('.ilu-indicator');
  
  if (slides.length === 0) return;

  let currentIndex = 0;
  const colors = [
    'var(--accent-gold-glow)',
    'var(--accent-blue-glow)',
    'var(--accent-red-glow)',
    'var(--accent-gold-glow)',
    'var(--accent-blue-glow)',
    'var(--accent-red-glow)'
  ];

  function showSlide(index) {
    if (index >= slides.length) {
      currentIndex = 0;
    } else if (index < 0) {
      currentIndex = slides.length - 1;
    } else {
      currentIndex = index;
    }

    slides.forEach((slide, idx) => {
      const img = slide.querySelector('img');
      if (img) {
        img.style.transform = 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)';
      }
      if (idx === currentIndex) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    indicators.forEach((indicator, idx) => {
      if (idx === currentIndex) {
        indicator.classList.add('active');
      } else {
        indicator.classList.remove('active');
      }
    });

    container.style.setProperty('--slider-glow', colors[currentIndex]);
  }

  prevBtn.addEventListener('click', () => {
    showSlide(currentIndex - 1);
  });

  nextBtn.addEventListener('click', () => {
    showSlide(currentIndex + 1);
  });

  indicators.forEach((indicator, idx) => {
    indicator.addEventListener('click', () => {
      showSlide(idx);
    });
  });

  // Mouse tracking parallax effect for the active slide image - tracks cursor page-wide
  document.addEventListener('mousemove', (e) => {
    const container = document.querySelector('.ilustracoes-slider-container');
    if (!container || container.offsetWidth === 0) return;

    const activeSlide = container.querySelector('.ilustracoes-slide.active');
    if (!activeSlide) return;
    const img = activeSlide.querySelector('img');
    if (!img) return;

    // Get image bounding rect to calculate center coordinates
    const rect = img.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Distance vector from center to mouse position
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;

    // Normalize coordinates based on screen dimension
    const x = deltaX / window.innerWidth;
    const y = deltaY / window.innerHeight;

    // Apply smooth 3D translation & rotation directing the image towards the mouse
    const transX = x * 50; // max translation 25px
    const transY = y * 50;
    const rotX = -y * 22;  // tilt rotation X
    const rotY = x * 22;   // tilt rotation Y

    img.style.transform = `translate3d(${transX}px, ${transY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  // Reset transforms when mouse leaves the page
  document.addEventListener('mouseleave', () => {
    const container = document.querySelector('.ilustracoes-slider-container');
    if (!container) return;
    const activeSlide = container.querySelector('.ilustracoes-slide.active');
    if (!activeSlide) return;
    const img = activeSlide.querySelector('img');
    if (img) {
      img.style.transform = 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)';
    }
  });

  // Keyboard arrow keys controls to switch slides
  document.addEventListener('keydown', (e) => {
    const container = document.querySelector('.ilustracoes-slider-container');
    if (!container || container.offsetWidth === 0) return;

    if (e.key === 'ArrowLeft') {
      showSlide(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      showSlide(currentIndex + 1);
    }
  });

  let startX = 0;
  container.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    const endX = e.changedTouches[0].clientX;
    const diffX = startX - endX;
    if (Math.abs(diffX) > 50) {
      if (diffX > 0) {
        showSlide(currentIndex + 1);
      } else {
        showSlide(currentIndex - 1);
      }
    }
  });

  showSlide(0);
}

function initAcampamentosCarousel() {
  const container = document.querySelector('.acampamentos-carousel-container');
  if (!container) return;

  const slides = container.querySelectorAll('.acamp-slide');
  const prevBtn = container.querySelector('.prev-btn');
  const nextBtn = container.querySelector('.next-btn');
  const indicators = container.querySelectorAll('.acamp-indicator');
  
  if (slides.length === 0) return;

  let currentIndex = 0;

  function showSlide(index) {
    // Pause any playing videos when changing slides
    slides.forEach((slide) => {
      const video = slide.querySelector('video');
      if (video) {
        video.pause();
      }
    });

    if (index >= slides.length) {
      currentIndex = 0;
    } else if (index < 0) {
      currentIndex = slides.length - 1;
    } else {
      currentIndex = index;
    }

    slides.forEach((slide, idx) => {
      if (idx === currentIndex) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    // Update indicators
    indicators.forEach((ind, idx) => {
      if (idx === currentIndex) {
        ind.classList.add('active');
      } else {
        ind.classList.remove('active');
      }
    });
  }

  prevBtn.addEventListener('click', () => {
    showSlide(currentIndex - 1);
  });

  nextBtn.addEventListener('click', () => {
    showSlide(currentIndex + 1);
  });

  // Indicator clicks
  indicators.forEach((indicator, idx) => {
    indicator.addEventListener('click', () => {
      showSlide(idx);
    });
  });

  // Touch swiping support
  let startX = 0;
  container.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    const endX = e.changedTouches[0].clientX;
    const diffX = startX - endX;
    if (Math.abs(diffX) > 50) {
      if (diffX > 0) {
        showSlide(currentIndex + 1);
      } else {
        showSlide(currentIndex - 1);
      }
    }
  });

  showSlide(0);
}

function initClassesRegularesCarousel() {
  const container = document.getElementById('classes-regulares-carousel-container');
  const track = document.getElementById('classes-regulares-carousel-track');
  if (!container || !track) return;

  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;
  
  // Auto-scroll configuration
  let speed = 0.6; // px per frame
  let baseSpeed = 0.6;
  let hoverSpeed = 2.0;
  let currentSpeed = baseSpeed;
  let animationId = null;

  // Track the actual width of a single set of items
  let loopWidth = track.scrollWidth / 2;

  // Re-calculate loopWidth on window resize
  window.addEventListener('resize', () => {
    loopWidth = track.scrollWidth / 2;
  });

  // Auto-scroll loop
  function updateScroll() {
    if (!isDragging) {
      container.scrollLeft += currentSpeed;

      // Check boundaries for seamless loop
      if (container.scrollLeft >= loopWidth) {
        container.scrollLeft -= loopWidth;
      } else if (container.scrollLeft <= 0) {
        container.scrollLeft += loopWidth;
      }
    }
    animationId = requestAnimationFrame(updateScroll);
  }

  // Hover speed control
  container.addEventListener('mouseenter', () => {
    if (!isDragging) {
      currentSpeed = hoverSpeed;
    }
  });

  container.addEventListener('mouseleave', () => {
    if (!isDragging) {
      currentSpeed = baseSpeed;
    }
  });

  // Dragging start
  function startDrag(e) {
    isDragging = true;
    startX = (e.pageX || e.touches[0].pageX) - container.offsetLeft;
    scrollLeft = container.scrollLeft;
    currentSpeed = 0;
  }

  // Dragging move
  function moveDrag(e) {
    if (!isDragging) return;
    e.preventDefault();
    const x = (e.pageX || e.touches[0].pageX) - container.offsetLeft;
    const walk = (x - startX);
    container.scrollLeft = scrollLeft - walk;

    // Check boundaries during drag
    if (container.scrollLeft >= loopWidth) {
      scrollLeft = scrollLeft - loopWidth;
      startX = x; // adjust anchor
    } else if (container.scrollLeft <= 0) {
      scrollLeft = scrollLeft + loopWidth;
      startX = x; // adjust anchor
    }
  }

  // Dragging end
  function stopDrag() {
    if (!isDragging) return;
    isDragging = false;
    const isHovered = container.matches(':hover');
    currentSpeed = isHovered ? hoverSpeed : baseSpeed;
  }

  // Mouse events
  container.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', moveDrag);
  window.addEventListener('mouseup', stopDrag);

  // Touch events for mobile/tablet
  container.addEventListener('touchstart', startDrag, { passive: true });
  container.addEventListener('touchmove', moveDrag, { passive: false });
  container.addEventListener('touchend', stopDrag);

  // Start auto-scroll after a short delay to ensure layout is computed
  setTimeout(() => {
    loopWidth = track.scrollWidth / 2;
    updateScroll();
  }, 100);
}

// Mouse tracking parallax for Colecionáveis and Conquistas cards
window.addEventListener('mousemove', (e) => {
  const cards = document.querySelectorAll('.colecionavel-card, .especial-card');
  cards.forEach(card => {
    if (card.offsetWidth === 0) return;
    
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    
    // Normalize coordinates based on window dimensions
    const x = deltaX / window.innerWidth;
    const y = deltaY / window.innerHeight;
    
    // Apply translate and rotate custom properties
    const transX = x * 30; // max translation 30px
    const transY = y * 30;
    const rotX = -y * 15;  // tilt rotation X
    const rotY = x * 15;   // tilt rotation Y
    
    card.style.setProperty('--tx', `${transX}px`);
    card.style.setProperty('--ty', `${transY}px`);
    card.style.setProperty('--rx', `${rotX}deg`);
    card.style.setProperty('--ry', `${rotY}deg`);
  });
});


/* ==========================================================================
   CYBERPUNK GLITCH TEXT EFFECT
   ========================================================================== */
function initCyberpunkGlitch() {
  // Characters to scramble through (cyberpunk/matrix feel)
  const glitchChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&!?<>[]{}|/\\~^*-_=+';

  // Selectors to target — only main visible titles
  const TITLE_SELECTORS = [
    '.hero-title',
    '.section-title',
    '.desbravadores-hero-title',
    '.sub-section-title',
  ];

  const activeGlitches = new Set();

  /**
   * Blinks the element 3 times quickly, then calls onDone.
   */
  function blinkElement(el, onDone, speedMultiplier = 1) {
    const BLINK_ON  = 70 * speedMultiplier;   // ms visible
    const BLINK_OFF = 60 * speedMultiplier;   // ms invisible
    const BLINKS    = 3;
    let count = 0;

    const savedOpacity    = el.style.opacity;
    const savedVisibility = el.style.visibility;

    function doBlink() {
      if (count >= BLINKS) {
        // Restore and proceed
        el.style.opacity    = savedOpacity;
        el.style.visibility = savedVisibility;
        onDone && onDone();
        return;
      }
      // Hide
      el.style.opacity = '0';
      setTimeout(() => {
        // Show
        el.style.opacity = '1';
        count++;
        setTimeout(doBlink, BLINK_ON);
      }, BLINK_OFF);
    }

    doBlink();
  }

  /**
   * Runs a letter-by-letter scramble effect on a single element.
   * Preserves inner HTML icons (e.g. <i> tags) by operating on text nodes only.
   */
  function glitchElement(el, onDone, speedMultiplier = 1) {
    // Skip if element is inside a hidden section
    const section = el.closest('.page-section');
    if (section && !section.classList.contains('active')) {
      onDone && onDone();
      return;
    }

    // Collect text nodes that have actual content
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeValue.trim().length > 0
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP;
      }
    });

    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      textNodes.push({ node, original: node.nodeValue });
    }

    if (textNodes.length === 0) { onDone && onDone(); return; }

    // Build flat list of all non-space character positions
    const chars = [];
    textNodes.forEach(({ node, original }) => {
      for (let i = 0; i < original.length; i++) {
        if (original[i] !== ' ') {
          chars.push({ node, index: i, original: original[i] });
        }
      }
    });

    if (chars.length === 0) { onDone && onDone(); return; }

    // Track mutable copies of each text node's content
    const nodeCurrentValues = new Map();
    textNodes.forEach(({ node, original }) => {
      nodeCurrentValues.set(node, original.split(''));
    });

    const applyValues = () => {
      nodeCurrentValues.forEach((arr, node) => { node.nodeValue = arr.join(''); });
    };

    const SCRAMBLE_CYCLES = 6;
    const REVEAL_DELAY_MS = 28 * speedMultiplier;

    // Phase 1: scramble all chars simultaneously for a few frames
    let scrambleCycle = 0;
    const scrambleInterval = setInterval(() => {
      chars.forEach(({ node, index }) => {
        const arr = nodeCurrentValues.get(node);
        arr[index] = glitchChars[Math.floor(Math.random() * glitchChars.length)];
      });
      applyValues();
      scrambleCycle++;
      if (scrambleCycle >= SCRAMBLE_CYCLES) {
        clearInterval(scrambleInterval);
        revealChars();
      }
    }, 40 * speedMultiplier);

    // Phase 2: reveal each char left-to-right while scrambling the rest
    function revealChars() {
      let revealIndex = 0;
      const revealInterval = setInterval(() => {
        // Keep scrambling unrevealed chars
        for (let i = revealIndex; i < chars.length; i++) {
          const { node, index } = chars[i];
          const arr = nodeCurrentValues.get(node);
          arr[index] = glitchChars[Math.floor(Math.random() * glitchChars.length)];
        }
        applyValues();

        // Lock in the current char
        if (revealIndex < chars.length) {
          const { node, index, original } = chars[revealIndex];
          nodeCurrentValues.get(node)[index] = original;
          applyValues();
          revealIndex++;
        } else {
          clearInterval(revealInterval);
          // Final restore
          textNodes.forEach(({ node, original }) => { node.nodeValue = original; });
          onDone && onDone();
        }
      }, REVEAL_DELAY_MS);
    }
  }

  /**
   * Picks a random visible title in the active section and glitches it.
   */
  function runGlitchCycle() {
    if (activeGlitches.size > 0) return;

    const activeSection = document.querySelector('.page-section.active');
    if (!activeSection) return;

    const targets = [];
    TITLE_SELECTORS.forEach(sel => {
      activeSection.querySelectorAll(sel).forEach(el => {
        // Only include titles currently visible in the viewport
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          targets.push(el);
        }
      });
    });

    if (targets.length === 0) return;

    const target = targets[Math.floor(Math.random() * targets.length)];
    activeGlitches.add(target);

    // First blink 3 times, then scramble (normal speed)
    blinkElement(target, () => {
      glitchElement(target, () => { activeGlitches.delete(target); });
    });
  }

  // Fire every 7 seconds
  setInterval(runGlitchCycle, 7000);

  // Hover effect: blink + scramble on mouseenter (faster speed)
  TITLE_SELECTORS.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (activeGlitches.has(el)) return;
        activeGlitches.add(el);
        // Run with 0.35 speed multiplier to make it respond/glitch much faster
        blinkElement(el, () => {
          glitchElement(el, () => {
            activeGlitches.delete(el);
          });
        }, 0.35);
      });
    });
  });
}

function initWaterRipple() {
  let rippleToggle = false;
  document.addEventListener('click', (e) => {
    const ripple = document.createElement('div');
    ripple.className = rippleToggle ? 'water-ripple water-ripple--yellow' : 'water-ripple water-ripple--blue';
    rippleToggle = !rippleToggle;
    ripple.style.left = `${e.pageX}px`;
    ripple.style.top = `${e.pageY}px`;
    document.body.appendChild(ripple);
    
    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });
  });
}
