/* ═══════════════════════════════════════════════════════
   ClickCraft — Portfolio App Logic
   Handles: navbar, portfolio grid, category filtering,
   lightbox, scroll reveal, and contact form.
   ═══════════════════════════════════════════════════════ */

/* ---------- PORTFOLIO DATA ---------- */
const portfolioData = {
  gaming: [
    { src: 'assets/gaming_1.png', title: 'Impossible Challenge' },
    { src: 'assets/gaming_2.png', title: 'World Record Run' },
    { src: 'assets/gaming_3.png', title: 'Secret Found' },
  ],
  podcast: [
    { src: 'assets/podcast_1.png', title: 'He Said What?!' },
    { src: 'assets/podcast_2.png', title: 'The Truth' },
    { src: 'assets/podcast_3.png', title: 'Life Changing Advice' },
  ],
  commentary: [
    { src: 'assets/commentary_1.png', title: 'This Is Insane' },
    { src: 'assets/commentary_2.png', title: 'Exposed' },
    { src: 'assets/commentary_3.png', title: 'What Happened?' },
  ],
  documentary: [
    { src: 'assets/documentary_1.png', title: 'The Untold Story' },
    { src: 'assets/documentary_2.png', title: 'Rise and Fall' },
    { src: 'assets/documentary_3.png', title: 'Hidden Truth' },
  ],
  finance: [
    { src: 'assets/finance_1.png', title: 'Millionaire Strategy' },
    { src: 'assets/finance_2.png', title: 'Money Secrets' },
    { src: 'assets/finance_3.png', title: "Don't Do This" },
  ],
  tech: [
    { src: 'assets/tech_1.png', title: 'AI Will Replace You' },
    { src: 'assets/tech_2.png', title: 'The Future Is Here' },
  ],
};

const categoryLabels = {
  gaming: 'Gaming',
  podcast: 'Podcast Clips',
  commentary: 'Commentary',
  documentary: 'Documentary',
  finance: 'Finance',
  tech: 'AI / Tech',
};

/* Build flat array for lightbox navigation */
let allThumbnails = [];
function buildFlatList(filter) {
  allThumbnails = [];
  const cats = filter === 'all' ? Object.keys(portfolioData) : [filter];
  cats.forEach(cat => {
    portfolioData[cat].forEach(item => {
      allThumbnails.push({ ...item, category: cat });
    });
  });
}

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initPortfolio();
  initLightbox();
  initScrollReveal();
  initContactForm();
});

/* ---------- NAVBAR ---------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('menu-toggle');
  const links = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });

  /* Close mobile menu on link click */
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

/* ---------- PORTFOLIO GRID ---------- */
let currentFilter = 'all';

function initPortfolio() {
  renderPortfolio('all');

  document.getElementById('portfolio-tabs').addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    currentFilter = btn.dataset.category;
    renderPortfolio(currentFilter);
  });
}

function renderPortfolio(filter) {
  const grid = document.getElementById('portfolio-grid');
  grid.innerHTML = '';
  buildFlatList(filter);

  const categories = filter === 'all' ? Object.keys(portfolioData) : [filter];

  categories.forEach(cat => {
    const items = portfolioData[cat];
    if (!items || items.length === 0) return;

    /* Category section wrapper */
    const section = document.createElement('div');
    section.className = 'category-section reveal';

    /* Category heading with line */
    const title = document.createElement('h3');
    title.className = 'category-title';
    title.textContent = categoryLabels[cat] || cat;
    section.appendChild(title);

    /* Thumbnail grid */
    const thumbGrid = document.createElement('div');
    thumbGrid.className = 'thumb-grid';

    items.forEach((item, idx) => {
      const thumbItem = document.createElement('div');
      thumbItem.className = 'thumb-item';
      thumbItem.style.animationDelay = `${idx * 0.08}s`;

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title;
      img.loading = 'lazy';

      const overlay = document.createElement('div');
      overlay.className = 'thumb-overlay';
      overlay.innerHTML = `<span>${item.title}</span>`;

      thumbItem.appendChild(img);
      thumbItem.appendChild(overlay);

      /* Click → open lightbox */
      const globalIdx = allThumbnails.findIndex(t => t.src === item.src);
      thumbItem.addEventListener('click', () => openLightbox(globalIdx));

      thumbGrid.appendChild(thumbItem);
    });

    section.appendChild(thumbGrid);
    grid.appendChild(section);
  });

  /* Animate in the new sections */
  requestAnimationFrame(() => {
    grid.querySelectorAll('.category-section').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      setTimeout(() => {
        el.style.transition = 'opacity .6s cubic-bezier(.4,0,.2,1), transform .6s cubic-bezier(.4,0,.2,1)';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, i * 100);
    });
  });
}

/* ---------- LIGHTBOX ---------- */
let lightboxIndex = 0;

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', e => { e.stopPropagation(); navigateLightbox(-1); });
  nextBtn.addEventListener('click', e => { e.stopPropagation(); navigateLightbox(1); });

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });
}

function openLightbox(index) {
  lightboxIndex = index;
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  img.src = allThumbnails[index].src;
  img.alt = allThumbnails[index].title;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function navigateLightbox(dir) {
  lightboxIndex = (lightboxIndex + dir + allThumbnails.length) % allThumbnails.length;
  const img = document.getElementById('lightbox-img');
  img.style.opacity = '0';
  img.style.transform = 'scale(.95)';
  setTimeout(() => {
    img.src = allThumbnails[lightboxIndex].src;
    img.alt = allThumbnails[lightboxIndex].title;
    img.style.opacity = '';
    img.style.transform = '';
  }, 150);
}

/* ---------- SCROLL REVEAL ---------- */
function initScrollReveal() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ---------- CONTACT FORM ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    const originalText = btn.textContent;

    btn.textContent = '✓ Message Sent!';
    btn.style.background = '#1a7a5c';

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      form.reset();
    }, 3000);
  });
}
