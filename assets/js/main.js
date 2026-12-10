/**
 * FEATURE TOGGLES — Flip any flag to false if client asks to revert behavior
 */
const SITE_CONFIG = {
  enableDrawerMenu: true,
  enableGalleryScrollSpy: true,
  enableLiteYouTube: true,
  fastPreloader: true
};

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const body = document.body;

  /* 1. Fast Preloader Dismissal (No waiting on 90+ lazy gallery images) */
  const preloader = document.getElementById("preloaderV2") || document.getElementById("preloader");
  if (preloader) {
    const hidePreloader = () => {
      preloader.classList.add("hide");
      setTimeout(() => preloader.remove(), 400);
    };
    if (SITE_CONFIG.fastPreloader) {
      requestAnimationFrame(() => setTimeout(hidePreloader, 450));
    } else {
      window.addEventListener("load", hidePreloader);
    }
  }

  /* 2. Header Scroll State & Scroll-Top Button */
  const scrollTopBtn = document.getElementById("scroll-top");
  const handleScroll = () => {
    const y = window.scrollY;
    body.classList.toggle("scrolled", y > 80);
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("active", y > 120);
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* 3. V2 Slide-Over Menu Drawer */
  if (SITE_CONFIG.enableDrawerMenu && body.classList.contains("v2-navbar")) {
    const openBtn = document.getElementById("menuToggleBtn");
    const closeBtn = document.getElementById("menuCloseBtn");
    const backdrop = document.getElementById("navBackdrop");
    const navLinks = document.querySelectorAll("#navmenu a");

    const toggleDrawer = (open) => {
      body.classList.toggle("drawer-open", open);
      if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    };

    openBtn?.addEventListener("click", () => toggleDrawer(true));
    closeBtn?.addEventListener("click", () => toggleDrawer(false));
    backdrop?.addEventListener("click", () => toggleDrawer(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && body.classList.contains("drawer-open")) {
        toggleDrawer(false);
      }
    });
    navLinks.forEach((link) => {
      link.addEventListener("click", () => toggleDrawer(false));
    });
  }

  /* 4. AOS Animation Init */
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 550,
      easing: "ease-out",
      once: true,
      mirror: false
    });
  }

  /* 5. Hero Swiper Slider */
  if (typeof Swiper !== "undefined" && document.querySelector(".swiper")) {
    new Swiper(".swiper", {
      loop: true,
      autoplay: {
        delay: 3500,
        disableOnInteraction: false
      },
      pagination: {
        el: ".swiper-pagination",
        clickable: true
      },
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      }
    });
  }

  /* 6. Single GLightbox Initialization (Fixes duplicate image slide glitches) */
  if (typeof GLightbox !== "undefined") {
    GLightbox({
      selector: ".glightbox",
      touchNavigation: true,
      loop: true,
      openEffect: "fade",
      closeEffect: "fade"
    });
  }

  /* 7. Sticky Gallery Quick-Jump & Active Pill Highlight on Scroll */
  const galleryBtns = document.querySelectorAll("#galleryStickyNav .mg-btn");
  const galleryBlocks = document.querySelectorAll(".gallery-category-block");

  if (SITE_CONFIG.enableGalleryScrollSpy && galleryBtns.length && galleryBlocks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            galleryBtns.forEach((btn) => {
              const isMatch = btn.getAttribute("data-target") === id;
              btn.classList.toggle("active", isMatch);
              if (isMatch && window.innerWidth <= 768) {
                btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
              }
            });
          }
        });
      },
      { rootMargin: "-160px 0px -65% 0px", threshold: 0 }
    );
    galleryBlocks.forEach((block) => observer.observe(block));
  }

  /* 8. Lite YouTube Facade (Loads heavy YouTube player only when clicked) */
  if (SITE_CONFIG.enableLiteYouTube) {
    document.querySelectorAll(".yt-lite-card").forEach((card) => {
      card.addEventListener("click", () => {
        const videoId = card.dataset.videoId;
        const title = card.dataset.title || "NB World Video";
        if (!videoId) return;
        card.innerHTML = `<iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
      });
    });
  }

  /* 9. Reviews Slider */
  const sliderWrapper = document.querySelector(".review-slider-wrapper");
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");
  const slider = document.querySelector(".review-slider");

  if (sliderWrapper && prevBtn && nextBtn && slider) {
    let currentIndex = 0;
    let autoplayInterval;

    const getStep = () => {
      const firstCard = sliderWrapper.querySelector(".review-card");
      return firstCard ? firstCard.offsetWidth + 20 : 320;
    };

    const getMaxIndex = () => {
      const step = getStep();
      const visible = Math.max(1, Math.floor(slider.offsetWidth / step));
      return Math.max(0, sliderWrapper.children.length - visible);
    };

    const updateSlider = () => {
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      sliderWrapper.style.transform = `translateX(-${currentIndex * getStep()}px)`;
    };

    const nextSlide = () => {
      const maxIndex = getMaxIndex();
      currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
      updateSlider();
    };

    const prevSlide = () => {
      const maxIndex = getMaxIndex();
      currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
      updateSlider();
    };

    const startAutoplay = () => {
      clearInterval(autoplayInterval);
      autoplayInterval = setInterval(nextSlide, 4000);
    };

    const stopAutoplay = () => clearInterval(autoplayInterval);

    prevBtn.addEventListener("click", () => {
      stopAutoplay();
      prevSlide();
      startAutoplay();
    });

    nextBtn.addEventListener("click", () => {
      stopAutoplay();
      nextSlide();
      startAutoplay();
    });

    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);
    window.addEventListener("resize", updateSlider);

    updateSlider();
    startAutoplay();
  }
});