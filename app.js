(function() {
  'use strict';

  // Mobile menu
  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.textContent = open ? 'Close' : 'Menu';
    });
    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.textContent = 'Menu';
      });
    });
  }

  // Hero Plate Switcher
  const heroPlates = [
    {
      src: 'assets/banner-1.webp',
      alt: 'Cantilevered Limestone Pavilion and Infinity Pool by Architecture Plus Interiors',
      caption: 'Plate 01 — Cantilevered Pavilion & Infinity Water Court · Natural Stone, Glazing & Site Integration'
    },
    {
      src: 'assets/proj-4a.webp',
      alt: 'Yojna Vihar Illuminated Colonnade Facade',
      caption: 'Plate 02 — Yojna Vihar Residence · Symmetrical Limestone Colonnade & Double-Height Foyer Light'
    },
    {
      src: 'assets/proj-2a.webp',
      alt: 'Sky-Villa Penthouse Master Suite Gurugram',
      caption: 'Plate 03 — Sky-Villa Penthouse, Gurugram · Curved Split-Stone Wall & Fluted Bronze Joinery'
    }
  ];

  const heroImg = document.getElementById('hero-plate-img');
  const heroCap = document.getElementById('hero-plate-caption');
  document.querySelectorAll('.plate-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.plate);
      const p = heroPlates[idx];
      if (!p || !heroImg) return;
      document.querySelectorAll('.plate-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      heroImg.src = p.src;
      heroImg.alt = p.alt;
      if (heroCap) heroCap.textContent = p.caption;
    });
  });

  // Portfolio Typology Filtering
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.work-card').forEach((card) => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Project Detail Modal
  const projects = {
    'preet-vihar': {
      meta: 'Delhi · 2025 · Architecture & Turnkey Build',
      title: 'Preet Vihar Residence',
      photos: ['assets/proj-1a.webp', 'assets/proj-1b.webp'],
      desc: 'Four-level Neo-Classical limestone residence anchored by an arched double-height portico chandelier, wrought-iron terraces, and continuous exterior cornice illumination.'
    },
    'sky-villa': {
      meta: 'Gurugram · 2025 · Penthouse Interiors & Joinery',
      title: 'Sky-Villa Penthouse',
      photos: ['assets/proj-2a.webp', 'assets/proj-2b.webp'],
      desc: 'Sculpted curved limestone feature walls paired with fluted metallic bronze wardrobe shutters, custom brass lighting installations, and recessed ceiling coves.'
    },
    'emerald-hills': {
      meta: 'Gurugram · 2025 · Villa Architecture & Landscape',
      title: 'Villa In Emerald Hills',
      photos: ['assets/proj-3a.webp', 'assets/proj-3b.webp'],
      desc: 'Veined black Saint-Laurent marble monolith walls transitioning seamlessly onto warm teak porticoes and manicured subtropical courtyard greenery.'
    },
    'yojna-vihar': {
      meta: 'Delhi · 2025 · Independent Kothi',
      title: 'Yojna Vihar Estate',
      photos: ['assets/proj-4a.webp', 'assets/banner-4.webp'],
      desc: 'Symmetrical stone residence framing an illuminated helical foyer chandelier, double-height arched glazing, and precision CNC metal facade screening.'
    },
    'galactic-city': {
      meta: 'Noida · 2025 · Commercial Urbanism',
      title: 'Galactic City Plaza',
      photos: ['assets/proj-5a.webp', 'assets/banner-3.webp'],
      desc: 'Arrival water-curtain portal encircling a suspended obsidian glass sphere and sculpted botanical medians designed for high footfall commercial presence.'
    },
    'm3m-penthouse': {
      meta: 'Gurugram · 2024 · Penthouse Interior & In-House Furniture',
      title: 'M3M Penthouse',
      photos: ['assets/proj-6a.webp', 'assets/banner-2.webp'],
      desc: 'Open-plan veined marble salon complemented by custom walnut architectural bookcases, brushed metal framing, and in-house upholstered seating.'
    }
  };

  const modal = document.getElementById('project-modal');
  const modalMeta = document.getElementById('modal-meta');
  const modalTitle = document.getElementById('modal-title');
  const modalPhotos = document.getElementById('modal-photos');
  const modalDesc = document.getElementById('modal-desc');

  function closeModal() {
    if (modal) modal.classList.remove('open');
  }

  document.querySelectorAll('.work-card').forEach((card) => {
    card.addEventListener('click', () => {
      const p = projects[card.dataset.id];
      if (!p || !modal) return;
      modalMeta.textContent = p.meta;
      modalTitle.textContent = p.title;
      modalDesc.textContent = p.desc;
      modalPhotos.innerHTML = p.photos.map(src => `<img src="${src}" alt="${p.title}" loading="lazy">`).join('');
      modal.classList.add('open');
    });
  });

  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-inquire')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // Five Integrated Studios Switcher
  const studios = [
    {
      kicker: '01 · Architectural Design',
      title: 'Architectural Design',
      img: 'assets/banner-3.webp',
      copy: 'Concept-to-execution structural architecture for independent kothis, farmhouses, penthouses, and landmark commercial developments across Gurugram and Delhi NCR.'
    },
    {
      kicker: '02 · Luxury Interiors',
      title: 'Luxury Interior Design',
      img: 'assets/banner-2.webp',
      copy: 'Tactile luxury interiors uniting Italian stone, fluted timber, brushed brass, and Indian craft heritage tailored room-by-room for residential living.'
    },
    {
      kicker: '03 · Turnkey Execution',
      title: 'Turnkey Design & Build',
      img: 'assets/founders.webp',
      copy: 'Single-point delivery from structural engineering and civil MEP execution through stone commissioning, lighting scenes, and final handover.'
    },
    {
      kicker: '04 · Exterior Environment',
      title: 'Landscaping Architecture',
      img: 'assets/proj-3a.webp',
      copy: 'Integrated outdoor sanctuaries combining courtyard water channels, lush subtropical greenery, pergolas, and evening exterior illumination.'
    },
    {
      kicker: '05 · Custom Fabrication',
      title: 'In-House Furniture Atelier',
      img: 'assets/proj-6a.webp',
      copy: 'Bespoke beds, dining tables, walnut cabinetry, and upholstered seating crafted in-house so joinery tolerances align cleanly with site architecture.'
    }
  ];

  const discImg = document.getElementById('disc-img');
  const discKicker = document.getElementById('disc-kicker');
  const discHeading = document.getElementById('disc-heading');
  const discCopy = document.getElementById('disc-copy');

  document.querySelectorAll('.discipline-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = studios[Number(btn.dataset.cap)];
      if (!s) return;
      document.querySelectorAll('.discipline-btn').forEach((b) => {
        b.classList.remove('active');
        const st = b.querySelector('.disc-state');
        if (st) st.textContent = 'View';
      });
      btn.classList.add('active');
      const curState = btn.querySelector('.disc-state');
      if (curState) curState.textContent = 'Active';
      if (discImg) { discImg.src = s.img; discImg.alt = s.title; }
      if (discKicker) discKicker.textContent = s.kicker;
      if (discHeading) discHeading.textContent = s.title;
      if (discCopy) discCopy.textContent = s.copy;
    });
  });

  // Consultation Form Brief Builder
  document.querySelectorAll('[data-group]').forEach((group) => {
    group.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });
  });

  function buildBrief() {
    const typology = document.querySelector('[data-group="typology"] .selected')?.dataset.val || 'Luxury Residence';
    const area = document.querySelector('[data-group="area"] .selected')?.dataset.val || '4,500 - 10,000 sq. ft.';
    const scope = document.querySelector('[data-group="scope"] .selected')?.dataset.val || 'Turnkey Design & Build';
    const name = (document.getElementById('client-name')?.value || 'Client').trim();
    const loc = (document.getElementById('client-location')?.value || 'Delhi NCR').trim();
    return `Private Brief for Architecture Plus Interiors (A.I):\nName: ${name}\nSite: ${loc}\nTypology: ${typology}\nApprox Area: ${area}\nScope: ${scope}`;
  }

  document.getElementById('consult-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = encodeURIComponent(buildBrief());
    window.open(`https://wa.me/919899101166?text=${txt}`, '_blank', 'noopener,noreferrer');
  });

  document.getElementById('email-brief-btn')?.addEventListener('click', () => {
    const s = encodeURIComponent('New Commission Inquiry — Architecture Plus Interiors');
    const b = encodeURIComponent(buildBrief());
    window.location.href = `mailto:info@architectureplusinteriors.in?subject=${s}&body=${b}`;
  });
})();
