// Attendre que le DOM soit complètement chargé
document.addEventListener("DOMContentLoaded", function () {
  var menuToggle = document.getElementById("menu-toggle");
  var mainNav = document.getElementById("main-nav");
  var navLinks = document.querySelectorAll(".nav-link");
  var brandLink = document.querySelector(".brand");
  var sections = document.querySelectorAll(".page-section");

  // ==========================================================================
  // Génération du champ d'étoiles Pixel Art organique et aléatoire
  // ==========================================================================
  var pixelSpaceBg = document.querySelector(".pixel-space-bg");
  if (pixelSpaceBg) {
    pixelSpaceBg.innerHTML = "";

    // Générateur pseudo-aléatoire (Mulberry32) pour casser tout alignement régulier
    var seed = 48271;
    function rand() {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    // Étoiles principales et moyennes avec léger décalage aléatoire
    var featuredStars = [
      { x: 65, y: 28, type: "star-flare-hero" },
      { x: 33, y: 13, type: "star-medium-blue" },
      { x: 73, y: 14, type: "star-medium-cyan" },
      { x: 51, y: 49, type: "star-medium-cyan" },
      { x: 82, y: 46, type: "star-medium-blue" },
      { x: 18, y: 63, type: "star-medium-violet" },
      { x: 76, y: 70, type: "star-medium-gold" },
      { x: 89, y: 85, type: "star-medium-violet" },
      { x: 21, y: 23, type: "star-medium-violet" },
      { x: 11, y: 43, type: "star-medium-blue" }
    ];

    featuredStars.forEach(function (cfg) {
      var s = document.createElement("span");
      s.className = "pixel-star " + cfg.type;
      var jx = cfg.x + (rand() - 0.5) * 4;
      var jy = cfg.y + (rand() - 0.5) * 4;
      s.style.left = jx.toFixed(2) + "%";
      s.style.top = jy.toFixed(2) + "%";
      s.style.animationDuration = (1.6 + rand() * 1.4).toFixed(2) + "s";
      s.style.animationDelay = (-rand() * 3.0).toFixed(2) + "s";
      pixelSpaceBg.appendChild(s);
    });

    // Micro-pixels dispersés de façon vraiment aléatoire (distribution gaussienne pour les amas)
    function randCluster(center, spread) {
      var u = (rand() + rand() + rand() - 1.5) * spread;
      return Math.max(1.5, Math.min(98.5, center + u));
    }

    var dotColors = ["", "", "dot-blue", "dot-violet", "dot-cyan", "dot-gold", "dot-dim", "dot-dim"];
    var totalDots = 115;

    for (var i = 0; i < totalDots; i++) {
      var dot = document.createElement("span");
      var colorClass = dotColors[Math.floor(rand() * dotColors.length)];
      var sizeClass = rand() < 0.45 ? " dot-tiny" : "";
      dot.className = "pixel-star" + (colorClass ? " " + colorClass : "") + sizeClass;

      var x, y;
      var zoneRoll = rand();
      if (zoneRoll < 0.28) {
        // Amas nébuleux gauche (organique, sans grille)
        x = randCluster(13, 14);
        y = randCluster(46, 18);
      } else if (zoneRoll < 0.56) {
        // Amas nébuleux droite (organique, sans grille)
        x = randCluster(81, 16);
        y = randCluster(68, 22);
      } else {
        // Dispersion totalement aléatoire sur tout le fond
        x = 1.5 + rand() * 97;
        y = 1.5 + rand() * 97;
      }

      dot.style.left = x.toFixed(2) + "%";
      dot.style.top = y.toFixed(2) + "%";
      dot.style.animationDuration = (0.9 + rand() * 2.4).toFixed(2) + "s";
      dot.style.animationDelay = (-rand() * 4.0).toFixed(2) + "s";
      pixelSpaceBg.appendChild(dot);
    }
  }

  // ==========================================================================
  // Gestion du menu mobile
  // ==========================================================================
  menuToggle.addEventListener("click", function () {
    var isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.textContent = isOpen ? "Fermer" : "Menu";
  });

  function closeMobileMenu() {
    if (mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "Menu";
    }
  }

  // ==========================================================================
  // Défilement lisse garanti vers la section ciblée
  // ==========================================================================
  function smoothScrollTo(targetId) {
    var targetSection = document.getElementById(targetId);
    if (!targetSection) return;

    var startPosition = window.pageYOffset;
    var targetPosition = targetSection.getBoundingClientRect().top + startPosition;
    var distance = targetPosition - startPosition;
    var duration = 650;
    var startTime = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function animationStep(currentTime) {
      if (startTime === null) startTime = currentTime;
      var timeElapsed = currentTime - startTime;
      var progress = Math.min(timeElapsed / duration, 1);
      var run = startPosition + distance * easeInOutCubic(progress);

      window.scrollTo(0, run);

      if (timeElapsed < duration) {
        requestAnimationFrame(animationStep);
      }
    }

    requestAnimationFrame(animationStep);
  }

  function handleNavClick(event) {
    var targetId = this.getAttribute("data-target");
    if (targetId && document.getElementById(targetId)) {
      event.preventDefault();
      closeMobileMenu();
      smoothScrollTo(targetId);
    }
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", handleNavClick);
  });

  if (brandLink) {
    brandLink.addEventListener("click", handleNavClick);
  }

  // ==========================================================================
  // Mise en évidence du lien correspondant à la section affichée (Scrollspy)
  // ==========================================================================
  function updateActiveNav() {
    var scrollPosition = window.scrollY + window.innerHeight * 0.35;

    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 20) {
      navLinks.forEach(function (link) {
        link.classList.remove("active");
        if (link.getAttribute("data-target") === "contact") {
          link.classList.add("active");
        }
      });
      return;
    }

    sections.forEach(function (section) {
      var sectionTop = section.offsetTop;
      var sectionHeight = section.offsetHeight;
      var sectionId = section.getAttribute("id");

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        navLinks.forEach(function (link) {
          link.classList.remove("active");
          if (link.getAttribute("data-target") === sectionId) {
            link.classList.add("active");
          }
        });
      }
    });
  }

  window.addEventListener("scroll", updateActiveNav);
  updateActiveNav();

  // ==========================================================================
  // Parallaxe au défilement : personnage (position v18) + flare (2x plus rapide)
  // ==========================================================================
  var heroSectionEl = document.getElementById("accueil");
  var heroCharWrap = document.querySelector(".hero-character-wrap");
  var parallaxTicking = false;

  function updateHeroParallax() {
    parallaxTicking = false;
    if (!heroSectionEl || !heroCharWrap) return;

    var scrollY = window.pageYOffset || document.documentElement.scrollTop;
    var heroHeight = heroSectionEl.offsetHeight || window.innerHeight;

    if (scrollY <= heroHeight * 1.2) {
      var charOffset = scrollY * 0.16;
      // Le conteneur .hero-char-box descend de charOffset, et le flare à l'intérieur ajoute charOffset (= 2x au total)
      heroCharWrap.style.setProperty("--char-parallax", charOffset.toFixed(1) + "px");
      heroCharWrap.style.setProperty("--flare-parallax", charOffset.toFixed(1) + "px");
    }
  }

  window.addEventListener("scroll", function () {
    if (!parallaxTicking) {
      window.requestAnimationFrame(updateHeroParallax);
      parallaxTicking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateHeroParallax);
  updateHeroParallax();


  // ==========================================================================
  // Gestion des vidéos interactives (Hover/Touch & Double vidéo loupe cercle)
  // ==========================================================================
  function ensureMuted(video) {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
  }

  function safePlay(video) {
    if (!video) return;
    ensureMuted(video);
    var p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () {});
    }
  }

  function initVideoBehaviors(root) {
    var scope = root || document;

    scope.querySelectorAll('video:not([data-video-mode="hover"])').forEach(function (vid) {
      ensureMuted(vid);
      if (vid.hasAttribute("autoplay") && vid.paused) {
        safePlay(vid);
      }
    });

    scope.querySelectorAll('video[data-video-mode="hover"]').forEach(function (video) {
      ensureMuted(video);
      if (video.dataset.hoverBound) return;
      video.dataset.hoverBound = "true";

      video.removeAttribute("autoplay");
      video.pause();

      var container = video.parentElement;

      function startHoverPlay() {
        safePlay(video);
        if (container) container.classList.add("is-playing");
      }

      function stopHoverPlay() {
        video.pause();
        if (container) container.classList.remove("is-playing");
      }

      var targetZone = container || video;
      targetZone.addEventListener("mouseenter", startHoverPlay);
      targetZone.addEventListener("mouseleave", stopHoverPlay);

      targetZone.addEventListener("touchstart", function () {
        if (video.paused) {
          startHoverPlay();
        } else {
          stopHoverPlay();
        }
      }, { passive: true });
    });

    scope.querySelectorAll(".dual-video-stack").forEach(function (stack) {
      var topVid = stack.querySelector(".dual-video-top");
      var botVid = stack.querySelector(".dual-video-bottom");
      ensureMuted(topVid);
      ensureMuted(botVid);
      safePlay(topVid);
      safePlay(botVid);

      if (stack.dataset.dualBound) return;
      stack.dataset.dualBound = "true";

      function updateLens(clientX, clientY) {
        var rect = stack.getBoundingClientRect();
        var x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        var y = Math.max(0, Math.min(rect.height, clientY - rect.top));
        var radius = Math.max(55, Math.min(rect.width, rect.height) * 0.24);

        stack.style.setProperty("--lens-x", x + "px");
        stack.style.setProperty("--lens-y", y + "px");
        stack.style.setProperty("--lens-r", radius + "px");
      }

      function activateLens(clientX, clientY) {
        updateLens(clientX, clientY);
        stack.classList.add("lens-active");
        if (topVid && botVid) {
          ensureMuted(topVid);
          ensureMuted(botVid);
          if (Math.abs(topVid.currentTime - botVid.currentTime) > 0.15) {
            botVid.currentTime = topVid.currentTime;
          }
          safePlay(topVid);
          safePlay(botVid);
        }
      }

      function deactivateLens() {
        stack.classList.remove("lens-active");
        stack.style.setProperty("--lens-r", "0px");
      }

      stack.addEventListener("mouseenter", function (e) {
        activateLens(e.clientX, e.clientY);
      });

      stack.addEventListener("mousemove", function (e) {
        if (!stack.classList.contains("lens-active")) {
          activateLens(e.clientX, e.clientY);
        } else {
          updateLens(e.clientX, e.clientY);
        }
      });

      stack.addEventListener("mouseleave", deactivateLens);

      stack.addEventListener("touchstart", function (e) {
        if (e.target && e.target.classList.contains("dual-zoom-btn")) return;
        if (e.touches && e.touches[0]) {
          activateLens(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      stack.addEventListener("touchmove", function (e) {
        if (e.touches && e.touches[0]) {
          e.preventDefault();
          updateLens(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: false });

      stack.addEventListener("touchend", deactivateLens);
      stack.addEventListener("touchcancel", deactivateLens);
    });
  }

  initVideoBehaviors(document);
  window.addEventListener("load", function () {
    initVideoBehaviors(document);
  });

  // ==========================================================================
  // Protection anti-bot de l'adresse e-mail
  // ==========================================================================
  var emailContainer = document.getElementById("email-protected");
  if (emailContainer) {
    var u = emailContainer.getAttribute("data-u");
    var d = emailContainer.getAttribute("data-d");
    if (u && d) {
      var fullAddr = u + String.fromCharCode(64) + d;
      emailContainer.removeAttribute("data-u");
      emailContainer.removeAttribute("data-d");

      var mailAnchor = document.createElement("a");
      mailAnchor.className = "email-link";
      mailAnchor.href = "#";
      mailAnchor.textContent = fullAddr;
      mailAnchor.addEventListener("click", function (e) {
        e.preventDefault();
        window.location.href = "mai" + "lto:" + fullAddr;
      });

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "copy-email-btn";
      copyBtn.textContent = "Copier";
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullAddr).then(function () {
            copyBtn.textContent = "Copié ✓";
            copyBtn.classList.add("copied");
            setTimeout(function () {
              copyBtn.textContent = "Copier";
              copyBtn.classList.remove("copied");
            }, 2000);
          });
        }
      });

      emailContainer.innerHTML = "";
      emailContainer.appendChild(mailAnchor);
      emailContainer.appendChild(copyBtn);
    }
  }

  // ==========================================================================
  // Lightbox plein écran pour les images et vidéos (délégation d'événements)
  // ==========================================================================
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxVideo = document.getElementById("lightbox-video");
  var lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(mediaElement) {
    var isVideo = mediaElement.tagName.toLowerCase() === "video";
    var src = mediaElement.getAttribute("src");

    if (isVideo) {
      lightboxImg.classList.remove("active");
      lightboxImg.src = "";

      lightboxVideo.src = src;
      lightboxVideo.classList.add("active");
      safePlay(lightboxVideo);
    } else {
      lightboxVideo.pause();
      lightboxVideo.classList.remove("active");
      lightboxVideo.src = "";

      lightboxImg.src = src;
      lightboxImg.alt = mediaElement.getAttribute("alt") || "";
      lightboxImg.classList.add("active");
    }

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (lightbox.classList.contains("open")) {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");

      lightboxImg.classList.remove("active");
      lightboxImg.src = "";

      lightboxVideo.pause();
      lightboxVideo.classList.remove("active");
      lightboxVideo.src = "";

      document.body.style.overflow = "";
    }
  }

  document.addEventListener("click", function (event) {
    if (event.target && event.target.classList.contains("lightbox-trigger")) {
      openLightbox(event.target);
    } else if (event.target && event.target.classList.contains("dual-zoom-btn")) {
      var stack = event.target.closest(".dual-video-stack");
      if (stack) {
        var topVid = stack.querySelector(".dual-video-top");
        if (topVid) openLightbox(topVid);
      }
    }
  });

  lightbox.addEventListener("click", closeLightbox);
  lightboxClose.addEventListener("click", closeLightbox);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeLightbox();
    }
  });

  // ==========================================================================
  // MODE ADMIN LOCAL (uniquement actif sur file:// ou localhost)
  // ==========================================================================
  var isLocal = (
    window.location.protocol === "file:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  );

  if (!isLocal) {
    return;
  }

  var adminActive = false;
  var sessionMediaFiles = {};

  var adminDock = document.createElement("div");
  adminDock.className = "admin-dock";

  var toggleAdminBtn = document.createElement("button");
  toggleAdminBtn.type = "button";
  toggleAdminBtn.className = "admin-dock-btn";
  toggleAdminBtn.textContent = "Mode admin";

  var exportZipBtn = document.createElement("button");
  exportZipBtn.type = "button";
  exportZipBtn.className = "admin-dock-btn export-btn";
  exportZipBtn.textContent = "Exporter le site (.zip)";

  adminDock.appendChild(toggleAdminBtn);
  adminDock.appendChild(exportZipBtn);
  document.body.appendChild(adminDock);

  var adminModal = document.createElement("div");
  adminModal.className = "admin-modal";
  adminModal.innerHTML =
    '<div class="admin-modal-box">' +
      '<h3 class="admin-modal-title" id="admin-modal-title">Édition</h3>' +
      '<div id="admin-modal-fields"></div>' +
      '<div class="admin-modal-actions">' +
        '<button type="button" class="admin-ctx-btn" id="admin-modal-cancel">Annuler</button>' +
        '<button type="button" class="admin-dock-btn" id="admin-modal-save">Valider</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(adminModal);

  var modalTitle = document.getElementById("admin-modal-title");
  var modalFields = document.getElementById("admin-modal-fields");
  var modalCancel = document.getElementById("admin-modal-cancel");
  var modalSave = document.getElementById("admin-modal-save");
  var currentSaveCallback = null;

  function openAdminModal(title, fieldsHtml, onSave) {
    modalTitle.textContent = title;
    modalFields.innerHTML = fieldsHtml;
    currentSaveCallback = onSave;
    adminModal.classList.add("open");
  }

  function closeAdminModal() {
    adminModal.classList.remove("open");
    modalFields.innerHTML = "";
    currentSaveCallback = null;
  }

  modalCancel.addEventListener("click", closeAdminModal);
  modalSave.addEventListener("click", function () {
    if (currentSaveCallback) {
      currentSaveCallback();
    }
  });

  function readFileAsUint8Array(file, callback) {
    var reader = new FileReader();
    reader.onload = function (e) {
      callback(new Uint8Array(e.target.result));
    };
    reader.readAsArrayBuffer(file);
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "projet";
  }

  function isVideoFilename(name) {
    return /\.(mp4|webm|ogg)$/i.test(name);
  }

  function buildMediaDomElement(config, altText) {
    if (config.mode === "dual") {
      var stack = document.createElement("div");
      stack.className = "dual-video-stack";

      var vidTop = document.createElement("video");
      vidTop.src = config.blobUrl;
      vidTop.setAttribute("data-export-src", config.relPath);
      vidTop.className = "dual-video-top";
      vidTop.autoplay = true;
      vidTop.muted = true;
      vidTop.loop = true;
      vidTop.playsInline = true;

      var vidBot = document.createElement("video");
      vidBot.src = config.secondBlobUrl;
      vidBot.setAttribute("data-export-src", config.secondRelPath);
      vidBot.className = "dual-video-bottom";
      vidBot.autoplay = true;
      vidBot.muted = true;
      vidBot.loop = true;
      vidBot.playsInline = true;

      var ring = document.createElement("div");
      ring.className = "dual-lens-ring";
      ring.setAttribute("aria-hidden", "true");

      var zoomBtn = document.createElement("button");
      zoomBtn.type = "button";
      zoomBtn.className = "dual-zoom-btn";
      zoomBtn.textContent = "⤢";
      zoomBtn.title = "Plein écran";

      stack.appendChild(vidTop);
      stack.appendChild(vidBot);
      stack.appendChild(ring);
      stack.appendChild(zoomBtn);

      return stack;
    }

    var el = document.createElement(config.isVid ? "video" : "img");
    el.src = config.blobUrl;
    el.setAttribute("data-export-src", config.relPath);
    el.className = "lightbox-trigger";

    if (config.isVid) {
      el.muted = true;
      el.loop = true;
      el.playsInline = true;
      if (config.mode === "hover") {
        el.setAttribute("data-video-mode", "hover");
      } else {
        el.setAttribute("data-video-mode", "loop");
        el.autoplay = true;
      }
    } else {
      el.alt = altText || "";
    }

    return el;
  }

  function clearAdminControls() {
    document.querySelectorAll(
      ".admin-toolbar, .admin-add-project-bar, .admin-media-overlay, .admin-add-card"
    ).forEach(function (el) {
      el.remove();
    });
  }

  function renderAdminControls() {
    clearAdminControls();
    if (!adminActive) return;

    var projectsList = document.getElementById("projects-list");
    if (!projectsList) return;

    var addProjBar = document.createElement("div");
    addProjBar.className = "admin-add-project-bar";
    var addProjBtn = document.createElement("button");
    addProjBtn.type = "button";
    addProjBtn.className = "admin-dock-btn";
    addProjBtn.textContent = "+ Ajouter un projet";
    addProjBtn.addEventListener("click", promptAddProject);
    addProjBar.appendChild(addProjBtn);
    projectsList.parentNode.insertBefore(addProjBar, projectsList);

    var projectBlocks = projectsList.querySelectorAll(".project-block");
    projectBlocks.forEach(function (block, index) {
      var toolbar = document.createElement("div");
      toolbar.className = "admin-toolbar";

      var btnEdit = createCtxBtn("Modifier infos", function () {
        promptEditProject(block);
      });
      var btnUp = createCtxBtn("↑ Monter", function () {
        if (block.previousElementSibling) {
          projectsList.insertBefore(block, block.previousElementSibling);
          renderAdminControls();
        }
      });
      var btnDown = createCtxBtn("↓ Descendre", function () {
        if (block.nextElementSibling) {
          projectsList.insertBefore(block.nextElementSibling, block);
          renderAdminControls();
        }
      });
      var btnDel = createCtxBtn("Supprimer projet", function () {
        if (confirm("Supprimer ce projet de la galerie ?")) {
          block.remove();
          renderAdminControls();
        }
      }, true);

      toolbar.appendChild(btnEdit);
      if (index > 0) toolbar.appendChild(btnUp);
      if (index < projectBlocks.length - 1) toolbar.appendChild(btnDown);
      toolbar.appendChild(btnDel);

      block.insertBefore(toolbar, block.firstChild);

      var mainMedia = block.querySelector(".project-main-media");
      if (mainMedia) {
        var mainOverlay = document.createElement("div");
        mainOverlay.className = "admin-media-overlay";

        var mainVid = mainMedia.querySelector("video:not(.dual-video-bottom)");
        if (mainVid && !mainMedia.querySelector(".dual-video-stack")) {
          var btnMainMode = createCtxBtn(
            mainVid.getAttribute("data-video-mode") === "hover" ? "Mode: Survol" : "Mode: Boucle",
            function () {
              toggleSingleVideoMode(mainMedia, mainVid);
              renderAdminControls();
            }
          );
          mainOverlay.appendChild(btnMainMode);
        }

        var btnReplaceMain = createCtxBtn("Remplacer visuel principal", function () {
          promptMediaSelection(block, function (config) {
            mainMedia.innerHTML = "";
            var alt = block.querySelector(".project-title").textContent + " — Rendu principal";
            var node = buildMediaDomElement(config, alt);
            mainMedia.appendChild(node);
            initVideoBehaviors(mainMedia);
            renderAdminControls();
          });
        });
        mainOverlay.appendChild(btnReplaceMain);
        mainMedia.appendChild(mainOverlay);
      }

      var breakdownGrid = block.querySelector(".project-breakdown");
      if (breakdownGrid) {
        breakdownGrid.querySelectorAll(".breakdown-item").forEach(function (item) {
          var overlay = document.createElement("div");
          overlay.className = "admin-media-overlay";

          var itemVid = item.querySelector("video:not(.dual-video-bottom)");
          if (itemVid && !item.querySelector(".dual-video-stack")) {
            var btnItemMode = createCtxBtn(
              itemVid.getAttribute("data-video-mode") === "hover" ? "Mode: Survol" : "Mode: Boucle",
              function () {
                toggleSingleVideoMode(item, itemVid);
                renderAdminControls();
              }
            );
            overlay.appendChild(btnItemMode);
          }

          var btnRemoveItem = createCtxBtn("✕", function () {
            item.remove();
          }, true);
          overlay.appendChild(btnRemoveItem);
          item.appendChild(overlay);
        });

        var addCard = document.createElement("button");
        addCard.type = "button";
        addCard.className = "admin-add-card";
        addCard.innerHTML = "<span>+ Ajouter</span><span>Image / Vidéo</span>";
        addCard.addEventListener("click", function () {
          promptMediaSelection(block, function (config) {
            var fig = document.createElement("figure");
            fig.className = "breakdown-item";
            var alt = block.querySelector(".project-title").textContent;
            var node = buildMediaDomElement(config, alt);
            fig.appendChild(node);
            breakdownGrid.insertBefore(fig, addCard);
            initVideoBehaviors(fig);
            renderAdminControls();
          });
        });
        breakdownGrid.appendChild(addCard);
      }
    });
  }

  function toggleSingleVideoMode(container, videoEl) {
    var current = videoEl.getAttribute("data-video-mode") || "loop";
    var next = current === "loop" ? "hover" : "loop";
    videoEl.setAttribute("data-video-mode", next);
    delete videoEl.dataset.hoverBound;

    container.classList.remove("is-playing");

    if (next === "loop") {
      videoEl.autoplay = true;
      safePlay(videoEl);
    } else {
      initVideoBehaviors(container);
    }
  }

  function createCtxBtn(label, onClick, isDanger) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "admin-ctx-btn" + (isDanger ? " danger" : "");
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
  }

  function promptEditProject(block) {
    var titleEl = block.querySelector(".project-title");
    var metaEl = block.querySelector(".project-meta");
    var creditsEl = block.querySelector(".project-credits");

    var html =
      '<div class="admin-field">' +
        '<label>Titre du projet</label>' +
        '<input type="text" id="edit-proj-title" value="' + escapeAttr(titleEl ? titleEl.textContent : "") + '">' +
      '</div>' +
      '<div class="admin-field">' +
        '<label>Outils (ex: Zbrush, Blender)</label>' +
        '<input type="text" id="edit-proj-meta" value="' + escapeAttr(metaEl ? metaEl.textContent : "") + '">' +
      '</div>' +
      '<div class="admin-field">' +
        '<label>Crédits (laisser vide si aucun)</label>' +
        '<input type="text" id="edit-proj-credits" value="' + escapeAttr(creditsEl ? creditsEl.textContent.trim() : "") + '">' +
      '</div>';

    openAdminModal("Modifier le projet", html, function () {
      var newTitle = document.getElementById("edit-proj-title").value.trim();
      var newMeta = document.getElementById("edit-proj-meta").value.trim();
      var newCredits = document.getElementById("edit-proj-credits").value.trim();

      if (titleEl && newTitle) titleEl.textContent = newTitle;
      if (metaEl) metaEl.textContent = newMeta;

      var footerEl = block.querySelector(".project-footer");
      if (newCredits) {
        if (!footerEl) {
          footerEl = document.createElement("div");
          footerEl.className = "project-footer";
          var p = document.createElement("p");
          p.className = "project-credits";
          footerEl.appendChild(p);
          block.appendChild(footerEl);
        }
        footerEl.querySelector(".project-credits").textContent = newCredits;
      } else if (footerEl) {
        footerEl.remove();
      }

      closeAdminModal();
    });
  }

  function getMediaFormFieldsHtml(defaultFolder) {
    return (
      '<div class="admin-field">' +
        '<label>Fichier principal (Image ou Vidéo)</label>' +
        '<input type="file" id="modal-media-file" accept="image/*,video/mp4,video/webm">' +
      '</div>' +
      '<div class="admin-field" id="video-mode-group">' +
        '<label>Comportement vidéo (si vidéo sélectionnée)</label>' +
        '<select id="modal-video-mode">' +
          '<option value="loop">Boucle automatique en continu</option>' +
          '<option value="hover">Lecture au survol souris / appui téléphone</option>' +
          '<option value="dual">Double vidéo superposée (loupe cercle au survol / toucher)</option>' +
        '</select>' +
      '</div>' +
      '<div class="admin-field" id="second-video-group" style="display:none;">' +
        '<label>2e vidéo (révélée dans le cercle en dessous, ex: Clay / Wireframe)</label>' +
        '<input type="file" id="modal-second-video-file" accept="video/mp4,video/webm">' +
        '<small>Idéal pour comparer deux passes vidéo synchronisées.</small>' +
      '</div>' +
      '<div class="admin-field">' +
        '<label>Dossier de destination dans media/</label>' +
        '<input type="text" id="modal-media-folder" value="' + escapeAttr(defaultFolder) + '">' +
        '<small>Les fichiers seront rangés dans ce sous-dossier lors de l’export ZIP.</small>' +
      '</div>'
    );
  }

  function bindMediaFormInteractions() {
    var modeSelect = document.getElementById("modal-video-mode");
    var secondGroup = document.getElementById("second-video-group");
    if (modeSelect && secondGroup) {
      modeSelect.addEventListener("change", function () {
        secondGroup.style.display = modeSelect.value === "dual" ? "flex" : "none";
      });
    }
  }

  function processMediaFormSelection(folderOverride, onReady) {
    var fileInput = document.getElementById("modal-media-file");
    var folderInput = document.getElementById("modal-media-folder");
    var modeSelect = document.getElementById("modal-video-mode");
    var secondFileInput = document.getElementById("modal-second-video-file");

    var folder = (folderInput ? folderInput.value.trim() : folderOverride).replace(/\/+$/, "");
    var mode = modeSelect ? modeSelect.value : "loop";

    if (!fileInput.files || !fileInput.files[0]) {
      alert("Veuillez sélectionner un fichier principal.");
      return;
    }

    var file = fileInput.files[0];
    var relPath = (folder ? folder + "/" : "media/") + file.name;
    var isVid = isVideoFilename(file.name);

    if (mode === "dual") {
      if (!isVid) {
        alert("Le mode double vidéo nécessite une première vidéo (.mp4 ou .webm).");
        return;
      }
      if (!secondFileInput || !secondFileInput.files || !secondFileInput.files[0]) {
        alert("Veuillez sélectionner la 2e vidéo à révéler dans le cercle.");
        return;
      }
      var secondFile = secondFileInput.files[0];
      var secondRelPath = (folder ? folder + "/" : "media/") + secondFile.name;

      readFileAsUint8Array(file, function (bytes1) {
        sessionMediaFiles[relPath] = bytes1;
        var blobUrl1 = URL.createObjectURL(file);

        readFileAsUint8Array(secondFile, function (bytes2) {
          sessionMediaFiles[secondRelPath] = bytes2;
          var blobUrl2 = URL.createObjectURL(secondFile);

          onReady({
            mode: "dual",
            isVid: true,
            relPath: relPath,
            blobUrl: blobUrl1,
            secondRelPath: secondRelPath,
            secondBlobUrl: blobUrl2
          });
        });
      });
      return;
    }

    readFileAsUint8Array(file, function (bytes) {
      sessionMediaFiles[relPath] = bytes;
      var blobUrl = URL.createObjectURL(file);
      onReady({
        mode: isVid ? mode : "image",
        isVid: isVid,
        relPath: relPath,
        blobUrl: blobUrl
      });
    });
  }

  function promptAddProject() {
    var html =
      '<div class="admin-field">' +
        '<label>Titre du nouveau projet</label>' +
        '<input type="text" id="new-proj-title" placeholder="Ex: Guerrière Cyber">' +
      '</div>' +
      '<div class="admin-field">' +
        '<label>Outils</label>' +
        '<input type="text" id="new-proj-meta" placeholder="Ex: Zbrush, Blender, Substance painter">' +
      '</div>' +
      getMediaFormFieldsHtml("media/projet-nouveau") +
      '<div class="admin-field">' +
        '<label>Crédits (optionnel)</label>' +
        '<input type="text" id="new-proj-credits" placeholder="Laisser vide si création originale">' +
      '</div>';

    openAdminModal("Nouveau projet", html, function () {
      var title = document.getElementById("new-proj-title").value.trim() || "Nouveau Projet";
      var meta = document.getElementById("new-proj-meta").value.trim();
      var credits = document.getElementById("new-proj-credits").value.trim();
      var folderInput = document.getElementById("modal-media-folder");
      if (folderInput && folderInput.value === "media/projet-nouveau") {
        folderInput.value = "media/projet-" + slugify(title);
      }

      processMediaFormSelection("media/projet-" + slugify(title), function (config) {
        var article = document.createElement("article");
        article.className = "project-block";

        var header = document.createElement("header");
        header.className = "project-header";
        var h3 = document.createElement("h3");
        h3.className = "project-title";
        h3.textContent = title;
        var pMeta = document.createElement("p");
        pMeta.className = "project-meta";
        pMeta.textContent = meta;
        header.appendChild(h3);
        header.appendChild(pMeta);
        article.appendChild(header);

        var figMain = document.createElement("figure");
        figMain.className = "project-main-media";
        var mediaNode = buildMediaDomElement(config, title + " — Rendu principal");
        figMain.appendChild(mediaNode);
        article.appendChild(figMain);

        var breakdown = document.createElement("div");
        breakdown.className = "project-breakdown";
        article.appendChild(breakdown);

        if (credits) {
          var footer = document.createElement("div");
          footer.className = "project-footer";
          var pCred = document.createElement("p");
          pCred.className = "project-credits";
          pCred.textContent = credits;
          footer.appendChild(pCred);
          article.appendChild(footer);
        }

        var projectsList = document.getElementById("projects-list");
        projectsList.appendChild(article);
        initVideoBehaviors(article);

        closeAdminModal();
        renderAdminControls();
      });
    });

    bindMediaFormInteractions();
    var titleInput = document.getElementById("new-proj-title");
    var folderInput = document.getElementById("modal-media-folder");
    if (titleInput && folderInput) {
      titleInput.addEventListener("input", function () {
        folderInput.value = "media/projet-" + slugify(titleInput.value);
      });
    }
  }

  function promptMediaSelection(block, onReady) {
    var title = block.querySelector(".project-title").textContent;
    var defaultFolder = "media/projet-" + slugify(title);

    var html = getMediaFormFieldsHtml(defaultFolder);

    openAdminModal("Ajouter / Remplacer un média", html, function () {
      processMediaFormSelection(defaultFolder, function (config) {
        closeAdminModal();
        onReady(config);
      });
    });

    bindMediaFormInteractions();
  }

  function escapeAttr(str) {
    return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  toggleAdminBtn.addEventListener("click", function () {
    adminActive = !adminActive;
    toggleAdminBtn.classList.toggle("active", adminActive);
    toggleAdminBtn.textContent = adminActive ? "Quitter admin" : "Mode admin";
    renderAdminControls();
  });

  // ==========================================================================
  // EXPORT COMPLET EN UN SEUL ZIP (index.html + css + js + media/)
  // ==========================================================================
  exportZipBtn.addEventListener("click", function () {
    var html =
      '<div class="admin-field">' +
        '<label>Sélectionnez votre dossier actuel du portfolio (pour inclure tous vos médias existants dans le ZIP)</label>' +
        '<input type="file" id="export-folder-input" webkitdirectory directory multiple>' +
        '<small>Sélectionnez le dossier racine contenant index.html, css/, js/ et media/. Les nouveaux médias ajoutés en mode admin seront automatiquement fusionnés.</small>' +
      '</div>';

    openAdminModal("Exporter le portfolio complet (.zip)", html, function () {
      var folderInput = document.getElementById("export-folder-input");
      var selectedFiles = folderInput.files ? Array.from(folderInput.files) : [];

      exportZipBtn.textContent = "Génération ZIP...";
      closeAdminModal();

      buildFullSiteZip(selectedFiles, function () {
        exportZipBtn.textContent = "Exporter le site (.zip)";
      });
    });
  });

  function generateCleanIndexHtml() {
    var cloneDoc = document.documentElement.cloneNode(true);

    cloneDoc.querySelectorAll(
      ".admin-dock, .admin-modal, .admin-toolbar, .admin-add-project-bar, .admin-media-overlay, .admin-add-card"
    ).forEach(function (el) {
      el.remove();
    });

    var clonedSpaceBg = cloneDoc.querySelector(".pixel-space-bg");
    if (clonedSpaceBg) {
      clonedSpaceBg.innerHTML = "";
    }

    cloneDoc.querySelectorAll(".is-playing").forEach(function (el) {
      el.classList.remove("is-playing");
    });

    cloneDoc.querySelectorAll(".dual-video-stack").forEach(function (stack) {
      stack.classList.remove("lens-active");
      stack.removeAttribute("style");
      delete stack.dataset.dualBound;
    });

    cloneDoc.querySelectorAll("video").forEach(function (vid) {
      delete vid.dataset.hoverBound;
    });

    cloneDoc.querySelectorAll("[data-export-src]").forEach(function (el) {
      el.setAttribute("src", el.getAttribute("data-export-src"));
      el.removeAttribute("data-export-src");
    });

    var lb = cloneDoc.querySelector("#lightbox");
    if (lb) {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
    }

    var projectsList = cloneDoc.querySelector("#projects-list");
    if (projectsList) {
      var blocks = Array.from(projectsList.querySelectorAll(".project-block"));
      blocks.forEach(function (block) {
        var titleEl = block.querySelector(".project-title");
        var label = titleEl ? titleEl.textContent.trim().toUpperCase() : "PROJET";
        var startComment = document.createComment(" DÉBUT PROJET : " + label + " ");
        var endComment = document.createComment(" FIN PROJET : " + label + " ");
        projectsList.insertBefore(startComment, block);
        if (block.nextSibling) {
          projectsList.insertBefore(endComment, block.nextSibling);
        } else {
          projectsList.appendChild(endComment);
        }
      });
    }

    return "<!DOCTYPE html>\n" + cloneDoc.outerHTML;
  }

  function buildFullSiteZip(folderFiles, onComplete) {
    var zipEntries = {};
    var encoder = new TextEncoder();

    var cleanHtml = generateCleanIndexHtml();
    zipEntries["index.html"] = encoder.encode(cleanHtml);

    var cssText = extractLoadedCss();
    if (cssText) {
      zipEntries["css/style.css"] = encoder.encode(cssText);
    }

    var pending = folderFiles.length;

    function finalizeZip() {
      Object.keys(sessionMediaFiles).forEach(function (relPath) {
        zipEntries[relPath] = sessionMediaFiles[relPath];
      });

      var zipBlob = createZipBlob(zipEntries);
      var downloadUrl = URL.createObjectURL(zipBlob);
      var a = document.createElement("a");
      a.href = downloadUrl;
      a.download = "portfolio-jeanne-duval.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(downloadUrl);
      }, 2000);

      if (onComplete) onComplete();
    }

    if (pending === 0) {
      finalizeZip();
      return;
    }

    folderFiles.forEach(function (file) {
      var rel = file.webkitRelativePath || file.name;
      var slashIdx = rel.indexOf("/");
      var innerPath = slashIdx !== -1 ? rel.substring(slashIdx + 1) : rel;

      if (!innerPath || innerPath === "index.html" || innerPath.indexOf(".") === 0 || innerPath.indexOf("/.") !== -1) {
        pending--;
        if (pending === 0) finalizeZip();
        return;
      }

      readFileAsUint8Array(file, function (bytes) {
        zipEntries[innerPath] = bytes;
        pending--;
        if (pending === 0) finalizeZip();
      });
    });
  }

  function extractLoadedCss() {
    try {
      for (var i = 0; i < document.styleSheets.length; i++) {
        var sheet = document.styleSheets[i];
        if (sheet.href && sheet.href.indexOf("style.css") !== -1) {
          var rules = Array.from(sheet.cssRules).map(function (r) {
            return r.cssText;
          });
          return rules.join("\n");
        }
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  // ==========================================================================
  // Générateur d'archive ZIP natif en JavaScript pur (sans bibliothèque)
  // ==========================================================================
  var crcTable = (function () {
    var table = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c;
    }
    return table;
  })();

  function crc32(uint8) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < uint8.length; i++) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ uint8[i]) & 0xFF];
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function createZipBlob(filesMap) {
    var encoder = new TextEncoder();
    var fileNames = Object.keys(filesMap);
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    fileNames.forEach(function (name) {
      var data = filesMap[name];
      var nameBytes = encoder.encode(name);
      var checksum = crc32(data);
      var size = data.length;

      var localHeader = new ArrayBuffer(30 + nameBytes.length);
      var lv = new DataView(localHeader);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x0021, true);
      lv.setUint32(14, checksum, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(localHeader, 30).set(nameBytes);

      localParts.push(new Uint8Array(localHeader));
      localParts.push(data);

      var centralHeader = new ArrayBuffer(46 + nameBytes.length);
      var cv = new DataView(centralHeader);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x0021, true);
      cv.setUint32(16, checksum, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(centralHeader, 46).set(nameBytes);

      centralParts.push(new Uint8Array(centralHeader));
      offset += localHeader.byteLength + size;
    });

    var centralSize = centralParts.reduce(function (acc, p) {
      return acc + p.length;
    }, 0);

    var eocd = new ArrayBuffer(22);
    var ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, fileNames.length, true);
    ev.setUint16(10, fileNames.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    var allParts = localParts.concat(centralParts, [new Uint8Array(eocd)]);
    return new Blob(allParts, { type: "application/zip" });
  }
});
