const header = document.querySelector("[data-elevate]");
const revealItems = document.querySelectorAll(".reveal");
const mainArtwork = document.querySelector(".art-main img");
const artThumbs = document.querySelectorAll(".art-thumb");
const workTrack = document.querySelector("[data-work-track]");
const workCarousel = document.querySelector(".work-carousel");
const workPrev = document.querySelector("[data-work-prev]");
const workNext = document.querySelector("[data-work-next]");
const backButton = document.querySelector("[data-back-button]");
const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const lightboxPrev = document.querySelector("[data-lightbox-prev]");
const lightboxNext = document.querySelector("[data-lightbox-next]");
const lightboxTriggers = document.querySelectorAll("[data-lightbox-src]");
const motionSection = document.querySelector("[data-motion-section]");
const videoShowcase = document.querySelector("[data-video-showcase]");
const videoSlot = document.querySelector("[data-video-slot]");
const videoSlots = document.querySelectorAll("[data-video-slot], [data-rail-video]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const coverImageSets = {
  1: [
    "picture/1/portrait_640_N%20(1).webp",
    "picture/1/landscape_640_N.webp",
    "picture/1/still_life_640_N.webp",
    "picture/1/tree_640_N.webp",
    "picture/1/house_640_N.webp",
    "picture/1/hot_cup_of_coffee_640_N.webp",
    "picture/1/street_scene_640_N.webp",
    "picture/1/animal_640_N.webp",
  ],
  2: [
    "picture/2/portrait_640_N.webp",
    "picture/2/landscape_640_N.webp",
    "picture/2/still_life_640_N.webp",
    "picture/2/tree_640_N.webp",
    "picture/2/house_640_N.webp",
    "picture/2/hot_cup_of_coffee_640_N.webp",
    "picture/2/street_scene_640_N.webp",
    "picture/2/animal_640_N.webp",
  ],
  3: [
    "picture/3/portrait_640_N.webp",
    "picture/3/landscape_640_N.webp",
    "picture/3/still_life_640_N.webp",
    "picture/3/tree_640_N.webp",
    "picture/3/house_640_N.webp",
    "picture/3/hot_cup_of_coffee_640_N.webp",
    "picture/3/street_scene_640_N.webp",
    "picture/3/animal_640_N.webp",
  ],
  4: [
    "picture/4/animal_640_N.webp",
    "picture/4/hot_cup_of_coffee_640_N.webp",
    "picture/4/house_640_N.webp",
    "picture/4/landscape_640_N.webp",
    "picture/4/portrait_640_N.webp",
    "picture/4/still_life_640_N.webp",
    "picture/4/street_scene_640_N.webp",
    "picture/4/tree_640_N.webp",
  ],
  5: [
    "picture/5/portrait_640_N.webp",
    "picture/5/landscape_640_N.webp",
    "picture/5/still_life_640_N.webp",
    "picture/5/tree_640_N.webp",
    "picture/5/house_640_N.webp",
    "picture/5/hot_cup_of_coffee_640_N.webp",
    "picture/5/street_scene_640_N.webp",
    "picture/5/animal_640_N.webp",
  ],
  6: [
    "picture/6/portrait_640_N%20(1).webp",
    "picture/6/landscape_640_N.webp",
    "picture/6/still_life_640_N.webp",
    "picture/6/tree_640_N.webp",
    "picture/6/house_640_N.webp",
    "picture/6/hot_cup_of_coffee_640_N.webp",
    "picture/6/street_scene_640_N.webp",
    "picture/6/animal_640_N.webp",
  ],
};
let activeArtIndex = 0;
let activeLightboxIndex = 0;
let artTimer;
let workAnimation;
let workOffset = 0;
let workLoopWidth = 0;
let workStep = 0;
let isWorkPaused = false;
let workClickTimer;
let coverTimer;
let scrollRefreshTimer;
let scheduleCapabilityProgressUpdate;
const coverIndexes = {};

const refreshScrollMotion = () => {
  scheduleCapabilityProgressUpdate?.();

  if (!window.ScrollTrigger) return;

  window.clearTimeout(scrollRefreshTimer);
  scrollRefreshTimer = window.setTimeout(() => {
    window.ScrollTrigger.refresh();
  }, 80);
};

const updateHeader = () => {
  header.classList.toggle("is-elevated", window.scrollY > 16);
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const showArtwork = (index, restart = false) => {
  if (!mainArtwork || !artThumbs.length) return;

  const nextIndex = (index + artThumbs.length) % artThumbs.length;
  const nextThumb = artThumbs[nextIndex];
  const nextSrc = nextThumb.dataset.artSrc;
  if (!nextSrc || mainArtwork.src.endsWith(nextSrc)) return;

  activeArtIndex = nextIndex;
  mainArtwork.classList.add("is-fading");

  window.setTimeout(() => {
    mainArtwork.src = nextSrc;
    mainArtwork.classList.remove("is-fading");
    artThumbs.forEach((item) => item.classList.remove("is-active"));
    nextThumb.classList.add("is-active");
  }, 260);

  if (restart) startArtworkRotation();
};

const startArtworkRotation = () => {
  window.clearInterval(artTimer);
  artTimer = window.setInterval(() => {
    showArtwork(activeArtIndex + 1);
  }, 3600);
};

artThumbs.forEach((thumb, index) => {
  thumb.addEventListener("click", () => showArtwork(index, true));
  thumb.addEventListener("mouseenter", () => showArtwork(index, true));
});

startArtworkRotation();

const rotateRandomCovers = () => {
  const groups = new Map();

  document.querySelectorAll("[data-random-cover]").forEach((cover) => {
    const id = cover.dataset.randomCover || "1";
    const image = cover.querySelector("img");
    if (!image || !coverImageSets[id]) return;

    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(image);
  });

  groups.forEach((images, id) => {
    const imageSet = coverImageSets[id];
    if (!imageSet || imageSet.length < 2) return;

    if (coverIndexes[id] === undefined) {
      coverIndexes[id] = Math.max(0, imageSet.indexOf(images[0].getAttribute("src")));
    }

    let nextIndex = coverIndexes[id];
    while (nextIndex === coverIndexes[id]) {
      nextIndex = Math.floor(Math.random() * imageSet.length);
    }

    coverIndexes[id] = nextIndex;
    images.forEach((image) => {
      image.classList.add("is-fading");

      window.setTimeout(() => {
        image.src = imageSet[nextIndex];
        image.classList.remove("is-fading");
      }, 260);
    });
  });
};

const scheduleRandomCovers = (delay = 3000) => {
  window.clearTimeout(coverTimer);

  if (!document.querySelector("[data-random-cover]")) return;

  coverTimer = window.setTimeout(() => {
    if (!isWorkPaused && !workCarousel?.matches(":hover")) {
      rotateRandomCovers();
    }

    scheduleRandomCovers();
  }, delay);
};

const updateWorkTransform = () => {
  if (!workTrack) return;
  workTrack.style.transform = `translate3d(${-workOffset}px, 0, 0)`;
};

const normalizeWorkOffset = () => {
  if (!workLoopWidth) return;
  workOffset %= workLoopWidth;
  if (workOffset < 0) workOffset += workLoopWidth;
};

const measureWorkCarousel = () => {
  if (!workTrack) return;

  const cards = [...workTrack.querySelectorAll(".work-card:not([data-work-clone])")];
  const gap = Number.parseFloat(getComputedStyle(workTrack).gap) || 0;
  const firstCard = cards[0];
  if (!firstCard || !cards.length) return;

  workStep = firstCard.getBoundingClientRect().width + gap;
  workLoopWidth =
    cards.reduce((total, card) => total + card.getBoundingClientRect().width, 0) +
    gap * cards.length;
  workOffset = workLoopWidth ? workOffset % workLoopWidth : 0;
  updateWorkTransform();
};

const setupWorkCarousel = () => {
  if (!workTrack) return;

  const cards = [...workTrack.querySelectorAll(".work-card")];
  cards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.dataset.workClone = "true";
    clone.setAttribute("aria-hidden", "true");
    clone.classList.add("is-visible");
    workTrack.append(clone);
  });

  measureWorkCarousel();
  refreshScrollMotion();
  scheduleRandomCovers();
  workTrack.querySelectorAll("img").forEach((image) => {
    image.addEventListener(
      "load",
      () => {
        measureWorkCarousel();
        refreshScrollMotion();
      },
      { once: true }
    );
  });
  window.addEventListener(
    "resize",
    () => {
      measureWorkCarousel();
      refreshScrollMotion();
    },
    { passive: true }
  );
};

const scrollWork = (direction) => {
  if (!workLoopWidth || !workStep) return;

  isWorkPaused = true;
  window.clearTimeout(workClickTimer);
  workOffset = Math.round(workOffset / workStep) * workStep + direction * workStep;
  normalizeWorkOffset();
  updateWorkTransform();
  workClickTimer = window.setTimeout(() => {
    if (!workCarousel?.matches(":hover")) {
      isWorkPaused = false;
    }
  }, 900);
};

const driftWork = () => {
  if (isWorkPaused && workCarousel && !workCarousel.matches(":hover")) {
    isWorkPaused = false;
  }

  if (workLoopWidth && !isWorkPaused) {
    workOffset = (workOffset + 0.42) % workLoopWidth;
    updateWorkTransform();
  }

  workAnimation = window.requestAnimationFrame(driftWork);
};

const startWorkRotation = () => {
  if (workAnimation) return;
  workAnimation = window.requestAnimationFrame(driftWork);
};

workPrev?.addEventListener("click", () => {
  scrollWork(-1);
});

workNext?.addEventListener("click", () => {
  scrollWork(1);
});

setupWorkCarousel();
workCarousel?.addEventListener("mouseenter", () => {
  isWorkPaused = true;
  window.clearTimeout(coverTimer);
});

workCarousel?.addEventListener("mouseleave", () => {
  isWorkPaused = false;
  scheduleRandomCovers();
});

startWorkRotation();

const initVideoSlots = () => {
  if (!videoSlots.length) return;

  videoSlots.forEach((slot) => {
    const holder = slot.closest("[data-video-card], [data-video-showcase]");
    if (!holder) return;

    const hasVideoSource = Boolean(
      slot.getAttribute("src") || slot.currentSrc || slot.querySelector("source[src]")
    );
    holder.classList.toggle("has-video", hasVideoSource);

    if (hasVideoSource) {
      slot.play?.().catch(() => {});
    }

    slot.addEventListener("loadeddata", () => {
      holder.classList.add("has-video");
      slot.play?.().catch(() => {});
    });
  });
};

const initCapabilityMotion = () => {
  if (!motionSection) return;

  initVideoSlots();

  const motionPills = motionSection.querySelectorAll("[data-motion-pill]");
  const motionPillText = motionSection.querySelectorAll("[data-motion-pill] span");
  const motionLead = motionSection.querySelector("[data-motion-lead]");
  const motionCopy = motionSection.querySelectorAll("[data-motion-copy]");
  const media = motionSection.querySelector("[data-feature-media]");
  const videoRail = motionSection.querySelector("[data-video-rail]");
  const videoRailViewport = motionSection.querySelector("[data-video-rail-viewport]");
  const videoRailTrack = motionSection.querySelector("[data-video-rail-track]");
  const videoRailCards = motionSection.querySelectorAll("[data-video-card]");
  const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);
  let railPointer = null;
  let hoveredRailCard = null;

  const getStableRailMetrics = () => {
    if (!videoRailTrack || !videoRailViewport || !videoRailCards.length) return null;

    const cardRects = [...videoRailCards].map((card) => card.getBoundingClientRect());
    const baseCardWidth = Math.min(...cardRects.map((rect) => rect.width).filter(Boolean));
    if (!Number.isFinite(baseCardWidth)) return null;

    const trackStyles = window.getComputedStyle(videoRailTrack);
    const railGap = Number.parseFloat(trackStyles.columnGap || trackStyles.gap || "0") || 0;
    const baseTrackWidth = baseCardWidth * videoRailCards.length + railGap * (videoRailCards.length - 1);
    const baseTravel = Math.max(baseTrackWidth - videoRailViewport.clientWidth, 0);

    return {
      baseCardWidth,
      baseTravel,
      railGap,
      trackLeft: videoRailTrack.getBoundingClientRect().left,
    };
  };

  const setHoveredRailCard = (nextCard) => {
    if (hoveredRailCard === nextCard) return;

    videoRailCards.forEach((card) => {
      card.classList.remove("is-hovered");
    });
    hoveredRailCard = nextCard;

    if (!hoveredRailCard) return;

    hoveredRailCard.classList.add("is-hovered");
  };

  const updateRailHoverState = () => {
    if (!railPointer || !videoRailViewport || !videoRailCards.length) return;

    const viewportRect = videoRailViewport.getBoundingClientRect();
    const isInsideViewport =
      railPointer.x >= viewportRect.left &&
      railPointer.x <= viewportRect.right &&
      railPointer.y >= viewportRect.top &&
      railPointer.y <= viewportRect.bottom;

    if (!isInsideViewport) {
      setHoveredRailCard(null);
      return;
    }

    const railMetrics = getStableRailMetrics();
    if (!railMetrics) {
      setHoveredRailCard(null);
      return;
    }

    const nextCard = [...videoRailCards].find((card, index) => {
      const rect = card.getBoundingClientRect();
      const hitLeft = railMetrics.trackLeft + index * (railMetrics.baseCardWidth + railMetrics.railGap);
      const hitRight = hitLeft + railMetrics.baseCardWidth;
      return (
        railPointer.x >= hitLeft &&
        railPointer.x <= hitRight &&
        railPointer.y >= rect.top &&
        railPointer.y <= rect.bottom
      );
    });

    setHoveredRailCard(nextCard || null);
  };

  const showCapabilityStatic = () => {
    const items = [
      motionLead,
      ...motionPills,
      ...motionPillText,
      ...motionCopy,
      media,
      videoRail,
      videoRailTrack,
      ...videoRailCards,
    ].filter(Boolean);

    items.forEach((item) => {
      item.style.opacity = "1";
      item.style.visibility = "visible";
      item.style.transform = "";
      item.style.clipPath = "";
    });
  };

  if (prefersReducedMotion.matches || !window.gsap) {
    showCapabilityStatic();
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  gsap.registerPlugin(ScrollTrigger);

  const scrubTimeline = gsap.timeline({
    paused: true,
    defaults: { ease: "none" },
  });

  gsap.set(motionLead, {
    autoAlpha: 0,
    y: 34,
  });

  gsap.set(motionPills, {
    autoAlpha: 0,
    clipPath: "inset(0 100% 0 0 round 8px)",
    x: -30,
    y: 18,
    rotate: -2,
  });

  gsap.set(motionPillText, {
    x: -22,
  });

  gsap.set(motionCopy, {
    autoAlpha: 0,
    y: 22,
  });

  gsap.set(media, {
    autoAlpha: 0,
    y: 34,
    x: 18,
    scale: 0.96,
    rotate: -1.4,
  });

  gsap.set(videoRail, {
    autoAlpha: 0,
    y: 32,
  });

  gsap.set(videoRailCards, {
    autoAlpha: 0,
    y: 22,
    scale: 0.96,
  });

  scrubTimeline
    .to(motionLead, {
      autoAlpha: 1,
      y: 0,
      duration: 0.88,
    })
    .to(media, {
      autoAlpha: 1,
      y: 0,
      x: 0,
      scale: 1,
      rotate: 0,
      duration: 0.78,
    }, "<+=0.12")
    .to(
      motionPills,
      {
        autoAlpha: 1,
        clipPath: "inset(0 0% 0 0 round 8px)",
        x: 0,
        y: 0,
        rotate: 0,
        duration: 0.68,
        stagger: 0.12,
      },
      "<+=0.1"
    )
    .to(
      motionPillText,
      {
        x: 0,
        duration: 0.72,
        stagger: 0.12,
      },
      "<"
    )
    .to(
      motionCopy,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.08,
      },
      "<+=0.2"
    );

  let capabilityFrame;
  const updateCapabilityProgress = () => {
    const sectionTop = motionSection.getBoundingClientRect().top + window.scrollY;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const startScroll = sectionTop - viewportHeight * 0.72;
    const endScroll = sectionTop + motionSection.offsetHeight - viewportHeight;
    const range = Math.max(endScroll - startScroll, 1);
    const progress = clamp((window.scrollY - startScroll) / range);
    const upperMotionEnd = 0.72;
    const introProgress = clamp(progress / upperMotionEnd);
    const mediaRevealProgress = clamp((introProgress - 0.115) / 0.75);
    const railProgress = clamp((progress - upperMotionEnd) / (1 - upperMotionEnd));
    const railTravel = getStableRailMetrics()?.baseTravel || 0;

    scrubTimeline.progress(introProgress);

    if (videoRail && videoRailTrack) {
      gsap.set(videoRail, {
        autoAlpha: mediaRevealProgress,
        y: (1 - mediaRevealProgress) * 34,
      });
      gsap.set(videoRailTrack, {
        x: progress < upperMotionEnd ? 0 : -railTravel * railProgress,
      });
    }

    if (videoRailCards.length) {
      videoRailCards.forEach((card, index) => {
        const cardProgress = mediaRevealProgress;
        gsap.set(card, {
          autoAlpha: cardProgress,
          y: (1 - cardProgress) * 22,
          scale: 0.96 + cardProgress * 0.04,
        });
      });
    }

    updateRailHoverState();
  };

  const scheduleCapabilityProgress = () => {
    window.cancelAnimationFrame(capabilityFrame);
    capabilityFrame = window.requestAnimationFrame(updateCapabilityProgress);
  };

  scheduleCapabilityProgressUpdate = scheduleCapabilityProgress;
  scheduleCapabilityProgress();
  window.addEventListener("scroll", scheduleCapabilityProgress, { passive: true });
  window.addEventListener("resize", scheduleCapabilityProgress, { passive: true });
  window.addEventListener("load", scheduleCapabilityProgress);
  window.addEventListener("hashchange", scheduleCapabilityProgress);
  videoRailViewport?.addEventListener("pointerenter", (event) => {
    railPointer = { x: event.clientX, y: event.clientY };
    updateRailHoverState();
  });
  videoRailViewport?.addEventListener("pointermove", (event) => {
    railPointer = { x: event.clientX, y: event.clientY };
    updateRailHoverState();
  });
  videoRailViewport?.addEventListener("pointerleave", () => {
    railPointer = null;
    setHoveredRailCard(null);
  });
  document.fonts?.ready?.then(scheduleCapabilityProgress);
};

initCapabilityMotion();

window.addEventListener("load", refreshScrollMotion);
window.addEventListener("hashchange", refreshScrollMotion);
document.fonts?.ready?.then(refreshScrollMotion);

backButton?.addEventListener("click", () => {
  if (window.history.length > 1) {
    window.history.back();
    return;
  }

  window.location.href = "index.html#work";
});

const closeLightbox = () => {
  if (!lightbox || !lightboxImage) return;
  lightbox.hidden = true;
  lightboxImage.src = "";
};

const showLightboxImage = (index) => {
  if (!lightboxImage || !lightboxTriggers.length) return;

  activeLightboxIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
  lightboxImage.src = lightboxTriggers[activeLightboxIndex].dataset.lightboxSrc;
};

lightboxTriggers.forEach((trigger, index) => {
  trigger.addEventListener("click", () => {
    if (!lightbox || !lightboxImage) return;
    showLightboxImage(index);
    lightbox.hidden = false;
  });
});

lightboxPrev?.addEventListener("click", (event) => {
  event.stopPropagation();
  showLightboxImage(activeLightboxIndex - 1);
});

lightboxNext?.addEventListener("click", (event) => {
  event.stopPropagation();
  showLightboxImage(activeLightboxIndex + 1);
});

lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

window.addEventListener("keydown", (event) => {
  if (!lightbox || lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showLightboxImage(activeLightboxIndex - 1);
  if (event.key === "ArrowRight") showLightboxImage(activeLightboxIndex + 1);
});

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
