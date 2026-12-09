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
        railFill.style.width = (total > 0 ? (y / total) * 100 : 0) + '%';
        floatingNav.classList.toggle('scrolled', y > 40);
        ticking = false;
      }
      window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(scrollTick); ticking = true; }
      }, { passive: true });
      scrollTick();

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
      const projectsList = document.getElementById('projectsList');
      const projectsStatus = document.getElementById('projectsStatus');

      function createProjectCard(project, rank, index) {
        const card = document.createElement('article');
        card.className = 'proj reveal';
        card.dataset.dir = index % 2 === 0 ? 'left' : 'right';
        card.tabIndex = 0;
        card.setAttribute('role', 'group');
        card.setAttribute('aria-label', `${project.name} — ${rank.label}; বিস্তারিত দেখতে কার্ডে ক্লিক করুন`);
        card.setAttribute('aria-expanded', 'false');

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
        const rankBadge = document.createElement('span');
        rankBadge.className = `proj__num rank-${project.rank}`;
        rankBadge.textContent = rank.label;
        top.append(category, rankBadge);

        const title = document.createElement('h3');
        title.textContent = project.name;
        const description = document.createElement('p');
        description.textContent = project.description;

        const details = document.createElement('div');
        details.className = 'proj__rank-details';
        details.hidden = true;
        const detailsTitle = document.createElement('h4');
        detailsTitle.textContent = `${rank.label} প্যাকেজে যা থাকছে`;
        const featureList = document.createElement('ul');
        rank.features.forEach((feature) => {
          const item = document.createElement('li');
          item.textContent = feature;
          featureList.append(item);
        });
        details.append(detailsTitle, featureList);

        const demoLink = document.createElement('a');
        demoLink.className = 'proj__link';
        demoLink.href = project.url;
        demoLink.target = '_blank';
        demoLink.rel = 'noopener noreferrer';
        demoLink.hidden = true;
        demoLink.innerHTML = 'ডেমো ওয়েবসাইট ঘুরে দেখুন <span class="circ"><i class="fa-solid fa-arrow-up-right-from-square"></i></span>';

        body.append(top, title, description, details, demoLink);
        card.append(chrome, imageFrame, body);

        const selectCard = () => {
          const isSelected = card.classList.toggle('is-selected');
          card.setAttribute('aria-expanded', String(isSelected));
          details.hidden = !isSelected;
          demoLink.hidden = !isSelected;
        };
        card.addEventListener('click', (event) => {
          if (event.target.closest('a, button')) return;
          selectCard();
        });
        card.addEventListener('keydown', (event) => {
          if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
          event.preventDefault();
          selectCard();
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
            const projectUrl = new URL(project.url);
            const thumbnailUrl = new URL(project.thumbnail);
            if (!['http:', 'https:'].includes(projectUrl.protocol) || !['http:', 'https:'].includes(thumbnailUrl.protocol)) {
              throw new Error(`Invalid URL in project: ${project.name}`);
            }
            return createProjectCard(project, rank, index);
          });
          projectsList.replaceChildren(...cards);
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
