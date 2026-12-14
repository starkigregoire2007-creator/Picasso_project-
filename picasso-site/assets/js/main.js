/* ============================================================
   PICASSO — L'art du goût | Interactions & motion design
   Preloader, curseur, reveals, parallaxe, compteurs, tilt,
   magnétisme, showreel, scroll horizontal GSAP, horaires du jour
   ============================================================ */
(function () {
  "use strict";

  var docEl = document.documentElement;
  docEl.classList.add("js");
  var isTouch = window.matchMedia("(hover:none),(pointer:coarse)").matches;
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ================= PRELOADER ================= */
  var preloader = document.getElementById("preloader");
  var fill = document.getElementById("preloaderFill");
  var count = document.getElementById("preloaderCount");
  var progress = 0;
  var preTimer = setInterval(function () {
    progress += Math.random() * 14 + 6;
    if (progress >= 100) {
      progress = 100;
      clearInterval(preTimer);
      finishPreload();
    }
    if (fill) fill.style.width = progress + "%";
    if (count) count.textContent = Math.floor(progress) + "%";
  }, 90);

  function finishPreload() {
    setTimeout(function () {
      if (preloader) preloader.classList.add("is-done");
      revealHero();
    }, 250);
  }
  // Sécurité : si le preloader bloque, on force la sortie
  setTimeout(function () {
    if (preloader && !preloader.classList.contains("is-done")) {
      preloader.classList.add("is-done");
      revealHero();
    }
  }, 4500);

  /* ================= TITRE HERO : lettres ================= */
  var heroTitle = document.getElementById("heroTitle");
  if (heroTitle) {
    var text = heroTitle.textContent.trim();
    heroTitle.textContent = "";
    text.split("").forEach(function (ch) {
      var s = document.createElement("span");
      s.className = "char";
      s.textContent = ch;
      heroTitle.appendChild(s);
    });
  }

  function revealHero() {
    var chars = document.querySelectorAll(".hero-title .char");
    chars.forEach(function (c, i) {
      setTimeout(function () {
        c.style.opacity = "1";
        c.style.transform = "none";
      }, 60 * i);
    });
    document.querySelectorAll(".hero-kicker, .hero-sub, .hero-cta, .hero-meta, .scroll-hint").forEach(function (el, i) {
      el.style.transition = "opacity .9s ease " + (0.3 + i * 0.12) + "s, transform .9s ease " + (0.3 + i * 0.12) + "s";
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  /* ================= CURSEUR PERSONNALISÉ ================= */
  var dot = document.getElementById("cursorDot");
  var ring = document.getElementById("cursorRing");
  if (!isTouch && dot && ring) {
    var rx = -100, ry = -100, tx = -100, ty = -100;
    document.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      dot.style.left = tx + "px";
      dot.style.top = ty + "px";
    });
    (function loopRing() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.left = rx + "px";
      ring.style.top = ry + "px";
      requestAnimationFrame(loopRing);
    })();
    document.querySelectorAll("a, button, [data-hover]").forEach(function (el) {
      el.addEventListener("mouseenter", function () { ring.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { ring.classList.remove("is-hover"); });
    });
  } else if (dot && ring) {
    dot.style.display = "none";
    ring.style.display = "none";
  }

  /* ================= NAVIGATION ================= */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("navBurger");
  var mobileMenu = document.getElementById("mobileMenu");
  window.addEventListener("scroll", function () {
    if (window.scrollY > 60) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  }, { passive: true });
  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      burger.classList.toggle("is-open");
      mobileMenu.classList.toggle("is-open");
      document.body.style.overflow = mobileMenu.classList.contains("is-open") ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        burger.classList.remove("is-open");
        mobileMenu.classList.remove("is-open");
        document.body.style.overflow = "";
      });
    });
  }

  /* ================= REVEALS AU SCROLL ================= */
  var revealTargets = document.querySelectorAll(
    ".section-head, .section-intro, .histoire-text > *, .stat, .dish, .xp-panel, .quote, .avis-summary, .avis-quotes, .reel-frame, .reel-side, .gs-item, .contact-info > *, .contact-map"
  );
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var delay = (parseInt(el.dataset.revealIndex || 0, 10) % 6) * 60;
          setTimeout(function () { el.classList.add("is-in"); }, delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach(function (el, i) {
      el.dataset.revealIndex = i % 6;
      io.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ================= COMPTEURS STATS ================= */
  function animateCount(el) {
    var end = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var suffix = el.dataset.suffix || "";
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var statNums = document.querySelectorAll(".stat-num");
  if ("IntersectionObserver" in window) {
    var ioStats = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          animateCount(en.target);
          ioStats.unobserve(en.target);
        }
      });
    }, { threshold: 0.5 });
    statNums.forEach(function (s) { ioStats.observe(s); });
  } else {
    statNums.forEach(function (s) { s.textContent = s.dataset.count + (s.dataset.suffix || ""); });
  }

  /* ================= BARRES D'AVIS ================= */
  var barsWrap = document.getElementById("avisBars");
  if (barsWrap && "IntersectionObserver" in window) {
    var ioBars = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          barsWrap.querySelectorAll(".ab-fill").forEach(function (f, i) {
            setTimeout(function () { f.style.width = f.dataset.w + "%"; }, i * 120);
          });
          ioBars.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    ioBars.observe(barsWrap);
  } else if (barsWrap) {
    barsWrap.querySelectorAll(".ab-fill").forEach(function (f) { f.style.width = f.dataset.w + "%"; });
  }

  /* ================= PARALLAXE IMAGES ================= */
  if (hasST && !prefersReduced) {
    document.querySelectorAll(".parallax").forEach(function (el) {
      var speed = parseFloat(el.dataset.speed || "0.08");
      gsap.fromTo(el,
        { y: 40 * speed * 10 },
        {
          y: -40 * speed * 10,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 }
        }
      );
    });
    gsap.to(".hero-content", {
      y: 120, opacity: 0.25, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* ================= SCROLL HORIZONTAL — EXPÉRIENCE ================= */
  var xpTrack = document.getElementById("xpTrack");
  if (hasST && !prefersReduced && xpTrack && window.innerWidth >= 768) {
    var getAmount = function () { return Math.max(0, xpTrack.scrollWidth - window.innerWidth + 80); };
    gsap.to(xpTrack, {
      x: function () { return -getAmount(); },
      ease: "none",
      scrollTrigger: {
        trigger: ".experience",
        start: "top top",
        end: function () { return "+=" + getAmount(); },
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1
      }
    });
  }

  /* ================= TILT DES PLATS ================= */
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 7) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ================= BOUTONS MAGNÉTIQUES ================= */
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + x * 0.18 + "px," + y * 0.28 + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ================= SHOWREEL (galerie en mouvement) ================= */
  var reel = document.getElementById("reel");
  if (reel) {
    var slides = reel.querySelectorAll(".reel-slide");
    var caption = document.getElementById("reelCaption");
    var progressFill = document.getElementById("reelProgress");
    var captions = [
      "La façade néon — « Picasso, L'art du goût »",
      "La salle bleue — lumières dorées & végétal suspendu",
      "Le yakisoba signature — le plat le plus cité",
      "Le brownie sundae — servi brûlant en fonte"
    ];
    var idx = 0;
    var DUR = 3800;
    function showSlide(i) {
      slides.forEach(function (s, j) { s.classList.toggle("is-active", i === j); });
      if (caption) caption.textContent = captions[i % captions.length];
      if (progressFill) {
        progressFill.style.transition = "none";
        progressFill.style.width = "0%";
        void progressFill.offsetWidth;
        progressFill.style.transition = "width " + DUR + "ms linear";
        progressFill.style.width = "100%";
      }
    }
    showSlide(0);
    var reelTimer = setInterval(function () {
      idx = (idx + 1) % slides.length;
      showSlide(idx);
    }, DUR);
    // Pause quand hors écran
    if ("IntersectionObserver" in window) {
      var ioReel = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            if (!reelTimer) reelTimer = setInterval(function () {
              idx = (idx + 1) % slides.length;
              showSlide(idx);
            }, DUR);
          } else {
            clearInterval(reelTimer);
            reelTimer = null;
          }
        });
      }, { threshold: 0.2 });
      ioReel.observe(reel);
    }
  }

  /* ================= HORAIRES DU JOUR ================= */
  var today = new Date().getDay(); // 0 = dimanche
  var liToday = document.querySelector('.hours li[data-day="' + today + '"]');
  if (liToday) liToday.classList.add("today");
  var hoursToday = document.getElementById("hoursToday");
  if (hoursToday && liToday) {
    var isClosed = liToday.classList.contains("closed");
    var label = liToday.querySelector("span:last-child").textContent;
    hoursToday.textContent = isClosed
      ? "Aujourd'hui : fermé — réservez pour demain au +228 91 87 97 87."
      : "Aujourd'hui : " + label.toLowerCase() + ". Réservation conseillée.";
  }

  /* ================= ANNÉE ================= */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
