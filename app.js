(function() {
  'use strict';

  // Mobile Menu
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

  // Hero Plate Switcher (index.html)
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
      const p = heroPlates[Number(btn.dataset.plate)];
      if (!p || !heroImg) return;
      document.querySelectorAll('.plate-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      heroImg.src = p.src;
      heroImg.alt = p.alt;
      if (heroCap) heroCap.textContent = p.caption;
    });
  });

  // Realistic Lit Limestone & Cedar 3D Architectural Maquette Renderer (uses flat-shaded faceted sunlight + ground shadow)
  const maqCanvas = document.getElementById('maquette-3d-canvas');
  if (maqCanvas) {
    const ctx = maqCanvas.getContext('2d');
    const sunSlider = document.getElementById('sun-hour-slider');
    const sunLabel = document.getElementById('sun-time-readout');
    let yaw = 0.62;
    let pitch = 0.38;
    let sunProgress = 0.32; // 0 morning -> 0.5 afternoon -> 1.0 evening warm cove lighting
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    function boxMesh(cx, cy, cz, w, h, d, baseRgb, opts = {}) {
      const hw = w / 2, hh = h / 2, hd = d / 2;
      const v = [
        [cx - hw, cy - hh, cz - hd], [cx + hw, cy - hh, cz - hd],
        [cx + hw, cy + hh, cz - hd], [cx - hw, cy + hh, cz - hd],
        [cx - hw, cy - hh, cz + hd], [cx + hw, cy - hh, cz + hd],
        [cx + hw, cy + hh, cz + hd], [cx - hw, cy + hh, cz + hd]
      ];
      // Outward faces with vertex indices + local face normals
      const faces = [
        { idx: [0, 3, 2, 1], n: [0, 0, -1] }, // back
        { idx: [4, 5, 6, 7], n: [0, 0, 1] },  // front
        { idx: [0, 1, 5, 4], n: [0, -1, 0] }, // top
        { idx: [3, 7, 6, 2], n: [0, 1, 0] },  // bottom
        { idx: [0, 4, 7, 3], n: [-1, 0, 0] }, // left
        { idx: [1, 2, 6, 5], n: [1, 0, 0] }   // right
      ];
      return { v, faces, baseRgb, opts };
    }

    // Architectural Residence Scale Model Volumes (Limestone, Teak Timber, Infinity Water Court, Dark Steel Columns, Dusk Glow Bays)
    const model = [
      // Bhoomi Plinth Base (travertine sandstone)
      boxMesh(0, 50, 0, 244, 16, 174, [219, 211, 196]),
      // Neer Reflection Water Court
      boxMesh(-46, 40.5, 52, 118, 4, 50, [118, 152, 160], { water: true }),
      // Main Limestone Lower Wing
      boxMesh(24, 16, -24, 146, 52, 92, [238, 232, 220]),
      // Double-Height Smoked Glass Living Atrium
      boxMesh(-46, 17, -14, 76, 50, 74, [42, 48, 52], { glass: true }),
      // Cantilevered Teak Soffit Under-deck
      boxMesh(-6, -12, 14, 184, 7, 106, [154, 112, 74]),
      // Upper Penthouse Travertine Pavilion
      boxMesh(-10, -34, 14, 176, 38, 98, [244, 239, 229]),
      // Upper Recessed Glazed Ribbon Window
      boxMesh(-12, -32, 64, 134, 22, 3, [50, 56, 62], { glass: true }),
      // Crimson Axis Architectural Fin (signature A.I crosshair detail)
      boxMesh(-94, -14, 62, 6, 86, 10, [158, 31, 36]),
      // Slim Bronze Colonnade Supports
      boxMesh(52, 14, 60, 5, 56, 5, [140, 109, 70]),
      boxMesh(-4, 14, 60, 5, 56, 5, [140, 109, 70]),
      // Cantilevered Roof Coping
      boxMesh(-10, -56, 14, 188, 6, 110, [224, 217, 204])
    ];

    function normVec(v) {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }

    function rotY(p, a) {
      const c = Math.cos(a), s = Math.sin(a);
      return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
    }

    function rotX(p, a) {
      const c = Math.cos(a), s = Math.sin(a);
      return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
    }

    function projectPt(pt, vw, vh) {
      const p1 = rotY(pt, yaw);
      const p2 = rotX(p1, pitch);
      const dist = 580;
      const sc = dist / (dist + p2[2]);
      return [vw / 2 + p2[0] * sc, vh / 2 + p2[1] * sc + 8, p2[2]];
    }

    function drawMaquette() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = maqCanvas.getBoundingClientRect();
      if (rect.width > 0 && (maqCanvas.width !== Math.round(rect.width * dpr) || maqCanvas.height !== Math.round(rect.height * dpr))) {
        maqCanvas.width = Math.round(rect.width * dpr);
        maqCanvas.height = Math.round(rect.height * dpr);
      }
      const w = maqCanvas.width;
      const h = maqCanvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.scale(dpr, dpr);
      const vw = w / dpr;
      const vh = h / dpr;

      // Ambient sky/table tint responds smoothly to sunProgress (day -> golden hour -> warm dusk)
      const dusk = Math.max(0, (sunProgress - 0.55) / 0.45);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, vh);
      if (dusk > 0.05) {
        const dr = Math.round(234 - dusk * 185);
        const dg = Math.round(228 - dusk * 182);
        const db = Math.round(217 - dusk * 172);
        bgGrad.addColorStop(0, `rgb(${dr}, ${dg}, ${db})`);
        bgGrad.addColorStop(1, `rgb(${Math.round(222 - dusk * 186)}, ${Math.round(215 - dusk * 182)}, ${Math.round(201 - dusk * 170)})`);
      } else {
        bgGrad.addColorStop(0, '#ebe6dc');
        bgGrad.addColorStop(1, '#ded7c8');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, vw, vh);

      // Sun light travel vector pointing downward (+Y) onto sunlit top planes (-Y normals)
      const sunAz = -1.1 + sunProgress * 2.4;
      const sunEl = 0.48 + Math.sin(sunProgress * Math.PI) * 0.62;
      const lightDir = normVec([Math.cos(sunAz), sunEl, Math.sin(sunAz)]);

      // Draw soft projected plinth shadow on table plane
      const shadowShiftX = lightDir[0] * 34;
      const shadowShiftZ = lightDir[2] * 28;
      const baseFootprint = [
        [-122 + shadowShiftX, 60, -87 + shadowShiftZ],
        [122 + shadowShiftX, 60, -87 + shadowShiftZ],
        [122 + shadowShiftX, 60, 87 + shadowShiftZ],
        [-122 + shadowShiftX, 60, 87 + shadowShiftZ]
      ].map(p => projectPt(p, vw, vh));
      ctx.beginPath();
      ctx.moveTo(baseFootprint[0][0], baseFootprint[0][1]);
      for (let i = 1; i < baseFootprint.length; i++) ctx.lineTo(baseFootprint[i][0], baseFootprint[i][1]);
      ctx.closePath();
      ctx.fillStyle = dusk > 0.4 ? 'rgba(8, 8, 12, 0.42)' : 'rgba(42, 38, 32, 0.16)';
      ctx.fill();

      // Collect visible solid faces with painter's z-sort
      const polys = [];
      model.forEach((box) => {
        const projVerts = box.v.map(pt => projectPt(pt, vw, vh));
        box.faces.forEach((face) => {
          // Rotate face normal into view space for backface culling & shading
          const nWorld = face.n;
          const nView = rotX(rotY(nWorld, yaw), pitch);
          if (nView[2] > 0.08) return; // cull backfacing polygons

          // Directional sunlight shading (dot product world normal vs sun light)
          const rawDot = nWorld[0] * (-lightDir[0]) + nWorld[1] * (-lightDir[1]) + nWorld[2] * (-lightDir[2]);
          const diff = Math.max(0.18, Math.min(1.0, 0.46 + rawDot * 0.54));
          const warmTint = 1 + Math.sin(sunProgress * Math.PI) * 0.08;

          let r = Math.min(255, Math.round(box.baseRgb[0] * diff * warmTint * (1 - dusk * 0.45)));
          let g = Math.min(255, Math.round(box.baseRgb[1] * diff * (1 - dusk * 0.48)));
          let b = Math.min(255, Math.round(box.baseRgb[2] * diff * (1 - dusk * 0.42)));

          // Dusk architectural warm interior lighting inside glass & cove soffit!
          if (box.opts.glass && dusk > 0.18) {
            r = Math.round(r + dusk * 205);
            g = Math.round(g + dusk * 155);
            b = Math.round(b + dusk * 88);
          }
          if (box.opts.water) {
            r = Math.round(r + dusk * 20);
            g = Math.round(g + dusk * 35);
            b = Math.round(b + dusk * 45);
          }

          const pts = face.idx.map(i => projVerts[i]);
          const zAvg = pts.reduce((sum, p) => sum + p[2], 0) / pts.length;
          polys.push({ pts, zAvg, fill: `rgb(${r}, ${g}, ${b})`, stroke: dusk > 0.45 ? 'rgba(20, 18, 16, 0.45)' : 'rgba(20, 18, 16, 0.18)', glass: !!box.opts.glass });
        });
      });

      polys.sort((a, b) => b.zAvg - a.zAvg);
      polys.forEach((poly) => {
        ctx.beginPath();
        ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
        for (let i = 1; i < poly.pts.length; i++) ctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
        ctx.closePath();
        ctx.fillStyle = poly.fill;
        ctx.fill();
        ctx.strokeStyle = poly.stroke;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      });

      // Architectural Scale Bar
      ctx.fillStyle = dusk > 0.45 ? 'rgba(247, 245, 240, 0.72)' : 'rgba(20, 20, 19, 0.6)';
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillText('SCALE 1:100  |  PANCHA-TATVA MASSING', 18, vh - 14);
      ctx.restore();
    }

    function updateSunReadout() {
      if (!sunLabel) return;
      if (sunProgress < 0.25) sunLabel.textContent = '09:00 Morning Sun';
      else if (sunProgress < 0.55) sunLabel.textContent = '13:30 Zenith Light';
      else if (sunProgress < 0.82) sunLabel.textContent = '17:45 Golden Hour';
      else sunLabel.textContent = '20:15 Dusk Illumination';
    }

    let animRunning = true;
    function frame() {
      if (!dragging) yaw += 0.0022;
      drawMaquette();
      if (animRunning) requestAnimationFrame(frame);
    }
    updateSunReadout();
    requestAnimationFrame(frame);

    maqCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      maqCanvas.setPointerCapture(e.pointerId);
    });
    maqCanvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.008;
      pitch = Math.max(0.08, Math.min(0.85, pitch + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    maqCanvas.addEventListener('pointerup', () => { dragging = false; });
    maqCanvas.addEventListener('pointercancel', () => { dragging = false; });

    if (sunSlider) {
      sunSlider.addEventListener('input', () => {
        sunProgress = Number(sunSlider.value) / 100;
        updateSunReadout();
      });
    }

    document.querySelectorAll('.sun-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.sun);
        if (sunSlider) sunSlider.value = String(val);
        sunProgress = val / 100;
        updateSunReadout();
        document.querySelectorAll('.sun-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  // Works Typology Filter (works.html)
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

  // Project Detail Lightbox (index.html + works.html)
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
      modalPhotos.innerHTML = p.photos.map(src => `<img src="${src}" alt="${p.title}">`).join('');
      modal.classList.add('open');
    });
  });

  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // Five Integrated Studios Switcher (studios.html)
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

  // Consultation Brief Form (contact.html)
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
