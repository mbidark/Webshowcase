    (function () {
      'use strict';

      /* ===== YEAR ===== */
      document.getElementById('year').textContent = new Date().getFullYear();

      /* ===== SCROLL PROGRESS + NAV SHRINK ===== */
      const railFill = document.getElementById('railFill');
      const floatingNav = document.getElementById('floatingNav');
      let ticking = false;

      function scrollTick() {
        const y = window.scrollY;
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const progress = total > 0 ? Math.max(0, Math.min(y / total, 1)) : 0;
        railFill.style.transform = `scaleX(${progress})`;
        floatingNav.classList.toggle('scrolled', y > 40);
        ticking = false;
      }
      window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(scrollTick); ticking = true; }
      }, { passive: true });
      scrollTick();

      /* ===== GLASS POINTER GLOW ===== */
      let pointerFrame = 0;
      let pointerTarget = null;
      let pointerX = 0;
      let pointerY = 0;

      function updatePointerGlow() {
        pointerFrame = 0;
        if (!(pointerTarget instanceof Element)) return;
        const card = pointerTarget.closest('.proj, .rank-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${pointerX - rect.left}px`);
        card.style.setProperty('--my', `${pointerY - rect.top}px`);
      }

      function schedulePointerGlow(event) {
        pointerTarget = event.target;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointerGlow);
      }

      const projectsList = document.getElementById('projectsList');
      const projectsStatus = document.getElementById('projectsStatus');
      const rankCards = document.getElementById('rankCards');
      projectsList.addEventListener('pointermove', schedulePointerGlow, { passive: true });
      rankCards.addEventListener('pointermove', schedulePointerGlow, { passive: true });

      /* ===== REVEAL ON SCROLL ===== */
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('on');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

      /* ===== PROJECTS FROM JSON ===== */
      function createRankCard(rankKey, rank, index) {
        const card = document.createElement('article');
        card.className = `rank-card rank-card--${rankKey} reveal`;
        card.dataset.dir = 'scale';
        card.style.transitionDelay = `${index * 0.08}s`;

        const head = document.createElement('div');
        head.className = 'rank-card__head';
        const label = document.createElement('span');
        label.className = 'rank-card__label';
        label.textContent = rank.label;
        const orb = document.createElement('span');
        orb.className = 'rank-card__orb';
        orb.innerHTML = '<i class="fa-solid fa-crown"></i>';
        head.append(label, orb);

        const price = document.createElement('div');
        price.className = 'rank-card__price';
        price.textContent = rank.price;
        const priceNote = document.createElement('span');
        priceNote.className = 'rank-card__price-note';
        priceNote.textContent = 'থেকে শুরু';

        const bestFor = document.createElement('p');
        bestFor.className = 'rank-card__best-for';
        bestFor.textContent = rank.bestFor;

        const list = document.createElement('ul');
        list.className = 'rank-card__features';
        rank.features.forEach((feature) => {
          const item = document.createElement('li');
          const icon = document.createElement('i');
          icon.className = 'fa-solid fa-check';
          const text = document.createElement('span');
          text.textContent = feature;
          item.append(icon, text);
          list.append(item);
        });

        const link = document.createElement('a');
        link.className = 'rank-card__link';
        link.href = `https://wa.me/8801317460865?text=${encodeURIComponent(`আসসালামু আলাইকুম, ${rank.label} প্যাকেজ নিয়ে জানতে চাই।`)}`;
        link.target = '_blank';
        link.rel = 'noopener';
        link.innerHTML = 'কথা বলুন <i class="fa-solid fa-arrow-right"></i>';

        price.append(priceNote);
        card.append(head, price, bestFor, list, link);
        io.observe(card);
        return card;
      }

      function createProjectCard(project, index) {
        const card = document.createElement('article');
        card.className = 'proj reveal';
        card.dataset.dir = index % 2 === 0 ? 'left' : 'right';
        card.tabIndex = 0;
        card.setAttribute('role', 'link');
        card.setAttribute('aria-label', `${project.name} ওয়েবসাইটটি নতুন ট্যাবে খুলুন`);

        const chrome = document.createElement('div');
        chrome.className = 'proj__chrome';
        chrome.innerHTML = '<i></i><i></i><i></i>';
        const address = document.createElement('span');
        address.className = 'bar';
        address.textContent = new URL(project.url).host;
        chrome.append(address);

        const imageFrame = document.createElement('div');
        imageFrame.className = 'proj__img';
        const image = document.createElement('img');
        image.src = project.thumbnail;
        image.alt = `${project.name} ওয়েবসাইট প্রিভিউ`;
        image.loading = 'lazy';
        imageFrame.append(image);

        const body = document.createElement('div');
        body.className = 'proj__body';
        const top = document.createElement('div');
        top.className = 'proj__top';
        const category = document.createElement('span');
        category.className = 'proj__cat';
        category.textContent = 'ওয়েবসাইট প্রজেক্ট';
        top.append(category);

        const title = document.createElement('h3');
        title.textContent = project.name;
        const description = document.createElement('p');
        description.textContent = project.description;
        const openText = document.createElement('span');
        openText.className = 'proj__open';
        openText.innerHTML = 'ওয়েবসাইট দেখুন <i class="fa-solid fa-arrow-up-right-from-square"></i>';
        body.append(top, title, description, openText);
        card.append(chrome, imageFrame, body);

        const openProject = () => window.open(project.url, '_blank', 'noopener,noreferrer');
        card.addEventListener('click', openProject);
        card.addEventListener('keydown', (event) => {
          if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
          event.preventDefault();
          openProject();
        });
        io.observe(card);
        return card;
      }

      fetch('projects.json')
        .then((response) => {
          if (!response.ok) throw new Error(`Could not load projects.json (${response.status})`);
          return response.json();
        })
        .then((data) => {
          if (!Array.isArray(data.projects) || !data.ranks) {
            throw new Error('projects.json must include projects and ranks');
          }
          const cards = data.projects.map((project, index) => {
            const rank = data.ranks[project.rank];
            if (!rank || !Array.isArray(rank.features)) {
              throw new Error(`Unknown project rank: ${project.rank}`);
            }
            if (typeof rank.price !== 'string' || typeof rank.bestFor !== 'string') {
              throw new Error(`Incomplete package details for rank: ${project.rank}`);
            }
            const projectUrl = new URL(project.url);
            const thumbnailUrl = new URL(project.thumbnail);
            if (!['http:', 'https:'].includes(projectUrl.protocol) || !['http:', 'https:'].includes(thumbnailUrl.protocol)) {
              throw new Error(`Invalid URL in project: ${project.name}`);
            }
            return createProjectCard(project, index);
          });
          projectsList.replaceChildren(...cards);
          if (rankCards) {
            const rankOrder = ['pro', 'vip', 'ultra'];
            const rankCardElements = rankOrder
              .filter((key) => data.ranks[key])
              .map((key, index) => createRankCard(key, data.ranks[key], index));
            rankCards.replaceChildren(...rankCardElements);
          }
          projectsStatus.hidden = true;
        })
        .catch((error) => {
          console.error('Unable to load project data:', error);
          projectsStatus.textContent = 'প্রজেক্ট লোড করা যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।';
          projectsStatus.classList.add('projects__status--error');
        });

      /* ===== SMOOTH ANCHOR SCROLL ===== */
      document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
          const id = a.getAttribute('href');
          if (id === '#' || id.length < 2) return;
          const target = document.querySelector(id);
          if (!target) return;
          e.preventDefault();
          const top = target.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top, behavior: 'smooth' });
        });
      });

      /* ===== PREFERS REDUCED MOTION ===== */
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.blob').forEach((b) => { b.style.animation = 'none'; });
      }

    })();
