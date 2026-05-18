const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pills = document.querySelectorAll("[data-motion-pill]");
const pillText = document.querySelectorAll("[data-motion-pill] span");
const copyItems = document.querySelectorAll("[data-motion-copy]");
const media = document.querySelector("[data-feature-media]");
const shell = document.querySelector(".demo-shell");

const showStatic = () => {
  const items = [...pills, ...pillText, ...copyItems, media].filter(Boolean);

  items.forEach((item) => {
    item.style.opacity = "1";
    item.style.visibility = "visible";
    item.style.transform = "";
    item.style.clipPath = "";
  });
};

const initMotion = () => {
  if (prefersReducedMotion.matches) {
    document.documentElement.classList.add("is-static");
    showStatic();
    return;
  }

  if (!window.gsap) {
    showStatic();
    return;
  }

  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" },
  });

  gsap.set(pills, {
    autoAlpha: 0,
    clipPath: "inset(0 100% 0 0 round 10px)",
    x: -30,
    y: 18,
    rotate: -2,
  });

  gsap.set(pillText, {
    x: -22,
  });

  gsap.set(copyItems, {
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

  timeline
    .to(media, {
      autoAlpha: 1,
      y: 0,
      x: 0,
      scale: 1,
      rotate: 0,
      duration: 0.78,
    })
    .to(
      pills,
      {
        autoAlpha: 1,
        clipPath: "inset(0 0% 0 0 round 10px)",
        x: 0,
        y: 0,
        rotate: 0,
        duration: 0.68,
        stagger: 0.12,
      },
      "<+=0.04"
    )
    .to(
      pillText,
      {
        x: 0,
        duration: 0.72,
        stagger: 0.12,
      },
      "<"
    )
    .to(
      copyItems,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.08,
      },
      "-=0.34"
    );

  if (window.ScrollTrigger && shell) {
    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      animation: timeline,
      trigger: shell,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.45,
    });

    return;
  }

  const updateTimelineFromScroll = () => {
    if (!shell) return;

    const maxScroll = shell.offsetHeight - window.innerHeight;
    const progress = maxScroll <= 0 ? 1 : Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    timeline.progress(progress);
  };

  updateTimelineFromScroll();
  window.addEventListener("scroll", updateTimelineFromScroll, { passive: true });
  window.addEventListener("resize", updateTimelineFromScroll, { passive: true });
};

window.addEventListener("load", initMotion);
