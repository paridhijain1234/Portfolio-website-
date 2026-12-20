(() => {
  const topNav = document.getElementById("top-nav");
  const heroHeadline = document.getElementById("hero-headline");
  const headlineWords = Array.from(document.querySelectorAll(".hl-scroll"));
  const heroCharacter = document.getElementById("hero-character");
  const characterInner = document.getElementById("character-inner");
  const heroBottom = document.getElementById("hero-bottom");

  const aboutSection = document.getElementById("about");
  const aboutHeading = document.getElementById("about-heading");
  const aboutFill = document.getElementById("about-fill");
  const stickers = Array.from(document.querySelectorAll(".sticker"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  // =========================================================
  // 1. Expressive Whole-Character Cursor Follow & 3D Tilt
  // =========================================================
  let targetNormX = 0;
  let targetNormY = 0;
  let currentNormX = 0;
  let currentNormY = 0;

  window.addEventListener(
    "mousemove",
    (e) => {
      if (heroCharacter) {
        const rect = heroCharacter.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.44;
        const dx = (e.clientX - cx) / (window.innerWidth * 0.5);
        const dy = (e.clientY - cy) / (window.innerHeight * 0.5);
        targetNormX = Math.max(-1, Math.min(1, dx));
        targetNormY = Math.max(-1, Math.min(1, dy));
      }
    },
    { passive: true }
  );

  // =========================================================
  // 2. ABOUT ME Cursor-Fill Heading Effect
  // =========================================================
  if (aboutHeading && aboutFill) {
    aboutHeading.addEventListener("mousemove", (e) => {
      const rect = aboutHeading.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      aboutFill.style.setProperty("--mx", `${x.toFixed(1)}px`);
      aboutFill.style.setProperty("--my", `${y.toFixed(1)}px`);
      aboutFill.style.setProperty("--fill-r", "125px");
    });

    aboutHeading.addEventListener("mouseleave", () => {
      aboutFill.style.setProperty("--fill-r", "0px");
    });
  }

  // =========================================================
  // 3. Smooth Animation Loop (Cursor Ring, Eyes, Stickers, Scroll)
  // =========================================================
  function updateScrollAnimations(time) {
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || 800;

    if (topNav) {
      topNav.classList.toggle("is-scrolled", scrollY > 36);
    }

    if (scrollY < vh * 1.3) {
      const p = Math.min(1, scrollY / vh);
      if (heroHeadline && headlineWords.length > 0) {
        const op = Math.max(0, 1 - p * 1.25);
        heroHeadline.style.opacity = op.toFixed(3);

        for (let i = 0; i < headlineWords.length; i++) {
          const w = headlineWords[i];
          const dir = parseFloat(w.dataset.dir || "0");
          const tx = dir * p * 135;
          const ty = dir === 0 ? p * 34 : (dir < 0 ? -p * 26 : p * 48);
          const rot = dir * p * 7.5;
          const sc = dir === 0 ? 1 + p * 0.24 : 1 + p * 0.08;
          const blur = Math.max(0, (p - 0.35) * 6);

          w.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          w.style.filter = blur > 0.1 ? `blur(${blur.toFixed(1)}px)` : "none";
        }
      }
      if (heroCharacter) {
        const y = scrollY * 0.1;
        const scale = 1 + p * 0.06;
        heroCharacter.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      }
      if (heroBottom) {
        const y = scrollY * -0.05;
        const op = Math.max(0, 1 - p * 1.4);
        heroBottom.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        heroBottom.style.opacity = op.toFixed(3);
      }
    }

    // Scattered 3D stickers: continuous float + scroll parallax + rotation
    if (aboutSection && stickers.length > 0) {
      const rect = aboutSection.getBoundingClientRect();
      const offset = rect.top + rect.height * 0.5 - vh * 0.5;
      const t = time * 0.0015;
      for (let i = 0; i < stickers.length; i++) {
        const el = stickers[i];
        const speed = parseFloat(el.dataset.speed || "0.14");
        const baseRot = parseFloat(el.dataset.rot || "0");
        const bobY = Math.sin(t + i * 1.3) * 10;
        const bobX = Math.cos(t * 0.8 + i) * 6;
        const y = offset * speed + bobY;
        const rot = baseRot + offset * 0.03 + Math.sin(t + i) * 4;
        el.style.transform = `translate3d(${bobX.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      }
    }

    // Sticky stacking project cards depth-scale
    for (let i = 0; i < projectCards.length - 1; i++) {
      const card = projectCards[i];
      const nextCard = projectCards[i + 1];
      const gap = nextCard.getBoundingClientRect().top - card.getBoundingClientRect().top;
      const overlap = Math.min(1, Math.max(0, 1 - (gap - 26) / 280));
      card.style.transform = `scale(${(1 - overlap * 0.045).toFixed(3)})`;
    }
  }

  function animate(time) {
    // Smoothly lerp whole-character 3D tilt + position toward cursor
    currentNormX += (targetNormX - currentNormX) * 0.1;
    currentNormY += (targetNormY - currentNormY) * 0.1;

    if (characterInner) {
      const moveX = currentNormX * 22;
      const moveY = currentNormY * 14;
      const rotY = currentNormX * 12;
      const rotX = -currentNormY * 9;
      characterInner.style.transform = `perspective(950px) translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    updateScrollAnimations(time);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

  // =========================================================
  // 4. Scroll Reveal Observer
  // =========================================================
  const animatedEls = document.querySelectorAll(
    ".reveal-up, .reveal-title, .reveal-scale, .line-reveal, .reveal-row"
  );

  if (animatedEls.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    animatedEls.forEach((el) => observer.observe(el));
  } else {
    animatedEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
