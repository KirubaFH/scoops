/* =========================================
   SITE ROOT (works at domain root, GitHub Pages
   subpaths, and nested pages like /catering/)
========================================= */
var SITE_ROOT = (function () {
  var scripts = document.getElementsByTagName("script");
  for (var i = 0; i < scripts.length; i++) {
    var src = scripts[i].src;
    var idx = src.indexOf("assets/js/script.js");
    if (idx !== -1) return src.slice(0, idx);
  }
  return "/";
})();

function resolveSiteUrl(path) {
  if (!path) return path;
  if (/^(#|https?:|mailto:|tel:|sms:|javascript:)/i.test(path)) return path;
  return SITE_ROOT + path;
}

function rewriteSiteLinks($container) {
  $container.find("[href], [src]").each(function () {
    var attr = this.hasAttribute("href") ? "href" : "src";
    var val = this.getAttribute(attr);
    if (!val || /^(https?:)?\/\/|^(#|mailto:|tel:|sms:|javascript:)/i.test(val)) return;
    this.setAttribute(attr, resolveSiteUrl(val));
  });
}

/* =========================================
   SMOOTH SCROLL (LENIS)
========================================= */
let lenis = null;

if (typeof Lenis !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  lenis = new Lenis({
    lerp: 0.1,
    anchors: true,
    autoRaf: true
  });
}


/* =========================================
   VIDEO PLAY / PAUSE TOGGLE
========================================= */
jQuery(function () {

  const wrapper = document.querySelector(".video-custom-play");
  if (!wrapper) return;

  const video = wrapper.querySelector("video");
  const icon = wrapper.querySelector(".video-play-icon");

  let timer;

  function showIcon(type) {
    // change icon
    icon.classList.remove("fa-play", "fa-pause");
    icon.classList.add(type === "play" ? "fa-play" : "fa-pause");

    // show
    wrapper.classList.add("show-icon");

    clearTimeout(timer);

    // hide after 2 sec
    timer = setTimeout(() => {
      wrapper.classList.remove("show-icon");
    }, 2000);
  }

  // 🎬 INITIAL LOAD
  window.addEventListener("load", () => {
    showIcon("pause");
    wrapper.classList.add("is-video-playing");
  });

  // 👆 CLICK HANDLER
  wrapper.addEventListener("click", function () {

    if (video.paused) {
      video.play();
      wrapper.classList.add("is-video-playing");
      showIcon("pause");
    } else {
      video.pause();
      wrapper.classList.remove("is-video-playing");
      showIcon("play");
    }

  });

});


/* =========================================
   SHOW MORE / SHOW LESS
========================================= */
function showMore(btn) {
  const parent = btn.closest('.tab-list-details');
  const items = parent.querySelectorAll('.toppings');

  items.forEach(item => {
    item.classList.toggle('show');
  });

  btn.innerHTML = btn.innerHTML === 'Show More'
    ? 'Show Less'
    : 'Show More';
}


/* =========================================
   COPY EMAIL WITH TOAST
========================================= */
function copyEmail(email = "wholesale@scoopdeville.com") {
  navigator.clipboard.writeText(email).then(() => {
    const toast = document.getElementById("copyToast");

    if (!toast) {
      alert("Email copied!");
      return;
    }

    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  });
}


/* =========================================
   BOOTSTRAP TAB NAVIGATION
========================================= */
document.addEventListener('DOMContentLoaded', function () {

  const tabs = document.querySelectorAll('#myTab .nav-link');

  // ✅ CORRECT SCROLL CONTAINER
  const scrollContainer = document.querySelector('.tab-scroll');

  let currentTab = 0;

  function centerTab(tab) {
    if (!scrollContainer || !tab) return;

    const tabRect = tab.getBoundingClientRect();
    const containerRect = scrollContainer.getBoundingClientRect();

    const scrollLeft = scrollContainer.scrollLeft;

    const offset = tabRect.left - containerRect.left;

    const scrollTo = scrollLeft + offset - (containerRect.width / 2) + (tabRect.width / 2);

    scrollContainer.scrollTo({
      left: scrollTo,
      behavior: "smooth"
    });
  }

  /* =========================
     TAB CHANGE
  ========================= */
  tabs.forEach((tab, index) => {

    tab.addEventListener('shown.bs.tab', function () {
      currentTab = index;
      centerTab(tab);
    });

  });

  /* =========================
     INITIAL LOAD
  ========================= */
  window.addEventListener("load", () => {
    const activeTab = document.querySelector("#myTab .nav-link.active");
    if (activeTab) {
      centerTab(activeTab);
    }
  });

});


/* =========================================
   HEADER + MOBILE MENU INIT
========================================= */
$(document).ready(function () {

  /* Load Header */
  $("#header").load(SITE_ROOT + "includes/header.html", function () {

    rewriteSiteLinks($(this));

    // fill shop order links from assets/data/locations.json
    if (window.ScoopLocations) ScoopLocations.apply(this);

    const $menu = $("header .menu");
  
    // wait until images inside header are loaded
    const images = $menu.find("img");
    let loaded = 0;
  
    if (!images.length) {
      initSticky();
    } else {
      images.on("load", function () {
        loaded++;
        if (loaded === images.length) {
          initSticky();
        }
      });
    }
  
    function initSticky() {
      $menu.sticky({ topSpacing: 0 });

      // Expose the header bar height to CSS (used to fit the homepage video to the screen).
      // The bar keeps the same height when sticky (only the logo is scaled), so one value fits.
      function setHeaderHeight() {
        document.documentElement.style.setProperty("--header-h", $menu.outerHeight() + "px");
      }
      setHeaderHeight();
      $(window).on("resize", setHeaderHeight);

      // 🔑 force height refresh
      setTimeout(function () {
        $(window).trigger("resize");
      }, 50);
    }
  
  });
  
  /* Load Mobile Menu */
  $("#mobile-menu").attr("data-lenis-prevent", "").load(SITE_ROOT + "includes/mobilemenu.html", function () {
    rewriteSiteLinks($(this));
    if (window.ScoopLocations) ScoopLocations.apply(this);
  });


  // sticky 
  $("header .menu").sticky({ topSpacing: 0 });

  /* Mobile Menu Toggle (SINGLE HANDLER) */
  $(document).off("click.mobileMenu")
    .on("click.mobileMenu", ".m-menu", function (e) {
      e.preventDefault();

      $(this).toggleClass("open");
      $(".mobile-menu").toggleClass("slow");
      $("body").toggleClass("over mobile-menu-open");

      // pause page smooth scroll while the menu is open
      if (lenis) {
        $("body").hasClass("over") ? lenis.stop() : lenis.start();
      }

      // wait for slide animation
      setTimeout(setAccordionHeight, 80);
    });

  /* Recalculate on resize / rotate */
  $(window).on("resize orientationchange", function () {
    if ($(".mobile-menu").hasClass("slow")) {
      setAccordionHeight();
    }
  });

});


/* =========================================
   MOBILE ACCORDION DROPDOWN
========================================= */
$(document).on("click", "#accordian > ul > li > span", function (e) {
  e.preventDefault();

  const $icon = $(this);
  const $li = $icon.closest("li");
  const $accordion = $("#accordian");
  const $content = $li.children("ul");

  // If already open → close it
  if ($li.hasClass("active")) {
    $content.stop(true, true).slideUp(300);
    $li.removeClass("active");
    return;
  }

  // Close other open items
  $accordion.find("li.active > ul")
    .stop(true, true)
    .slideUp(300)
    .parent()
    .removeClass("active");

  // Open clicked item
  $li.addClass("active");
  $content.stop(true, true).slideDown(300, function () {

    // 🔑 Smooth scroll inside accordion container
    const liTop = $li.position().top;
    const currentScroll = $accordion.scrollTop();

    $accordion.stop(true).animate(
      {
        scrollTop: currentScroll + liTop - 20
      },
      400
    );
  });
});


/* =========================================
 funraising show more sections
========================================= */
function showMoreSections(btn) {

  const hiddenSections = document.querySelectorAll(".hidden-section");

  hiddenSections.forEach(section => {
    section.style.display = "block";
  });

  // 🔥 remove button (no show less)
  btn.style.display = "none";
}


/* =========================================
   DESKTOP MEGA MENU
========================================= */
$(document)
  .on('mouseenter', '.megamenu-sec ul li.has-mega-menu', function () {
    $(this).addClass("selected");
    $('body').addClass('overlay');
    $('header').addClass('megamenu-open');
  })
  .on('mouseleave', '.megamenu-sec ul li.has-mega-menu', function () {
    $(this).removeClass("selected");
    $('body').removeClass('overlay');

    if (!$('.megamenu-sec ul li.has-mega-menu.selected').length) {
      $('header').removeClass('megamenu-open');
    }
  });

/* =========================================
  Footer section
========================================= */
$("#footer").load(SITE_ROOT + "includes/footer.html", function () {
  rewriteSiteLinks($(this));

  // Per-page override of the pinned mobile button (e.g. catering/index.html → "Get a Catering Quote")
  const body = document.body;
  const ctaText = body.dataset.bottomCtaText;
  const ctaHref = body.dataset.bottomCtaHref;
  const ctaSubtext = body.dataset.bottomCtaSubtext;
  if (ctaSubtext) {
    $(this).find(".bottom-bar-note").html(ctaSubtext).addClass("active");
  }
  if (ctaText || ctaHref) {
    const $btn = $(this).find(".bottom-bar .order-btn").first();
    if (ctaText) $btn.text(ctaText);
    if (ctaHref) $btn.attr("href", resolveSiteUrl(ctaHref));

    // In-page target: scroll to it without adding "#..." to the address bar
    if (ctaHref && ctaHref.charAt(0) === "#") {
      $btn.on("click", function (e) {
        const target = document.querySelector(ctaHref);
        if (!target) return;
        e.preventDefault();
        e.stopPropagation();
        if (lenis) {
          lenis.scrollTo(target);
        } else {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }
});

/* =========================================
   FAQ ACCORDION (smooth open + close)
========================================= */
(function () {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  class FaqAccordion {
    constructor(el) {
      this.el = el;
      this.summary = el.querySelector("summary");
      this.content = el.querySelector(".faq-answer");
      this.animation = null;
      this.isClosing = false;
      this.isExpanding = false;
      this.summary.addEventListener("click", (e) => this.onClick(e));
    }

    onClick(e) {
      e.preventDefault();
      this.el.style.overflow = "hidden";
      if (this.isClosing || !this.el.open) {
        this.open();
      } else if (this.isExpanding || this.el.open) {
        this.shrink();
      }
    }

    shrink() {
      this.isClosing = true;
      const startHeight = `${this.el.offsetHeight}px`;
      const endHeight = `${this.summary.offsetHeight}px`;
      if (this.animation) this.animation.cancel();
      this.animation = this.el.animate(
        { height: [startHeight, endHeight] },
        { duration: 300, easing: "ease-out" }
      );
      this.animation.onfinish = () => this.onAnimationFinish(false);
      this.animation.oncancel = () => (this.isClosing = false);
    }

    open() {
      this.el.style.height = `${this.el.offsetHeight}px`;
      this.el.open = true;
      requestAnimationFrame(() => this.expand());
    }

    expand() {
      this.isExpanding = true;
      const startHeight = `${this.el.offsetHeight}px`;
      const endHeight = `${this.summary.offsetHeight + this.content.offsetHeight}px`;
      if (this.animation) this.animation.cancel();
      this.animation = this.el.animate(
        { height: [startHeight, endHeight] },
        { duration: 300, easing: "ease-out" }
      );
      this.animation.onfinish = () => this.onAnimationFinish(true);
      this.animation.oncancel = () => (this.isExpanding = false);
    }

    onAnimationFinish(open) {
      this.el.open = open;
      this.animation = null;
      this.isClosing = false;
      this.isExpanding = false;
      this.el.style.height = this.el.style.overflow = "";
    }
  }

  items.forEach((el) => new FaqAccordion(el));
})();

