(() => {
  'use strict';

  const state = {
    categories: [],
    projects: [],
    activeCategory: '全部',
    filteredProjects: [],
    activeModalIndex: -1,
    activePhotoIndex: 0,
    lastFocusedElement: null,
  };

  const els = {
    featuredGrid: document.getElementById('featured-grid'),
    filterBar: document.getElementById('filter-bar'),
    portfolioGrid: document.getElementById('portfolio-grid'),
    menuToggle: document.getElementById('menu-toggle'),
    mobileDrawer: document.getElementById('mobile-drawer'),
    navLinks: Array.from(document.querySelectorAll('.desktop-nav .nav-link')),
    mobileLinks: Array.from(document.querySelectorAll('.mobile-nav-link')),
    contactForm: document.getElementById('contact-form'),
    formError: document.getElementById('form-error'),
    formFeedback: document.getElementById('form-feedback'),
    feedbackSummary: document.getElementById('feedback-summary'),
    formResetBtn: document.getElementById('form-reset-btn'),
    projectTypeSelect: document.getElementById('project-type'),
    modal: document.getElementById('project-modal'),
    modalBackdrop: document.getElementById('modal-backdrop'),
    modalClose: document.getElementById('modal-close'),
    modalPrev: document.getElementById('modal-prev'),
    modalNext: document.getElementById('modal-next'),
    modalCode: document.getElementById('modal-code'),
    modalCounter: document.getElementById('modal-counter'),
    modalImage: document.getElementById('modal-image'),
    modalPhotoPrev: document.getElementById('modal-photo-prev'),
    modalPhotoNext: document.getElementById('modal-photo-next'),
    modalPhotoCaption: document.getElementById('modal-photo-caption'),
    modalPhotoCounter: document.getElementById('modal-photo-counter'),
    modalThumbs: document.getElementById('modal-thumbs'),
    modalTitleEn: document.getElementById('modal-title-en'),
    modalTitle: document.getElementById('modal-title'),
    modalSummary: document.getElementById('modal-summary'),
    modalSpecs: document.getElementById('modal-specs'),
    modalDescription: document.getElementById('modal-description'),
    modalHighlights: document.getElementById('modal-highlights'),
    modalInquireBtn: document.getElementById('modal-inquire-btn'),
  };

  function createWorkCard(project, isFeatured = false) {
    const article = document.createElement('article');
    article.className = isFeatured
      ? 'featured-card'
      : `work-card aspect-${project.aspect || 'standard'}`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'work-trigger';
    button.setAttribute('aria-label', `查看 ${project.title} 大图与详情`);

    const media = document.createElement('div');
    media.className = 'work-media';

    const img = document.createElement('img');
    img.src = project.cover;
    img.alt = `${project.title} 空间设计图`;
    img.loading = isFeatured ? 'eager' : 'lazy';
    media.appendChild(img);

    const caption = document.createElement('div');
    caption.className = 'work-caption';

    const metaLine = document.createElement('div');
    metaLine.className = 'work-meta-line';

    const leftMeta = document.createElement('span');
    leftMeta.textContent = `${project.code} · ${project.category}`;

    const rightMeta = document.createElement('span');
    rightMeta.className = 'tabular';
    rightMeta.textContent = `${project.area} · ${project.year}`;

    metaLine.append(leftMeta, rightMeta);

    const title = document.createElement('h3');
    title.className = 'work-title';
    title.textContent = project.title;

    const summary = document.createElement('p');
    summary.className = 'work-summary';
    summary.textContent = project.summary;

    caption.append(metaLine, title, summary);
    button.append(media, caption);

    button.addEventListener('click', () => {
      openProjectModal(project.id, button);
    });

    article.appendChild(button);
    return article;
  }

  function renderFeatured() {
    if (!els.featuredGrid) return;
    els.featuredGrid.innerHTML = '';
    const featured = state.projects.filter((p) => p.featured).slice(0, 4);
    featured.forEach((project) => {
      els.featuredGrid.appendChild(createWorkCard(project, true));
    });
  }

  function renderFilterBar() {
    if (!els.filterBar) return;
    els.filterBar.innerHTML = '';

    state.categories.forEach((category) => {
      const count =
        category === '全部'
          ? state.projects.length
          : state.projects.filter((p) => p.category === category).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      const isActive = category === state.activeCategory;
      if (isActive) btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', String(isActive));

      const labelSpan = document.createElement('span');
      labelSpan.textContent = category;

      const countSpan = document.createElement('span');
      countSpan.className = 'filter-count';
      countSpan.textContent = `(${String(count).padStart(2, '0')})`;

      btn.append(labelSpan, countSpan);
      btn.addEventListener('click', () => {
        if (state.activeCategory === category) return;
        state.activeCategory = category;
        renderFilterBar();
        renderPortfolio();
      });

      els.filterBar.appendChild(btn);
    });
  }

  function renderPortfolio() {
    if (!els.portfolioGrid) return;
    els.portfolioGrid.innerHTML = '';

    state.filteredProjects =
      state.activeCategory === '全部'
        ? [...state.projects]
        : state.projects.filter((p) => p.category === state.activeCategory);

    if (state.filteredProjects.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = '当前分类下暂无项目。';
      els.portfolioGrid.appendChild(empty);
      return;
    }

    state.filteredProjects.forEach((project) => {
      els.portfolioGrid.appendChild(createWorkCard(project, false));
    });
  }

  function getModalPool() {
    return state.filteredProjects.length > 0 ? state.filteredProjects : state.projects;
  }

  function getProjectGallery(project) {
    if (Array.isArray(project.gallery) && project.gallery.length > 0) {
      return project.gallery;
    }
    return [{ src: project.cover, caption: project.title }];
  }

  function renderModalPhoto(project, photoIndex) {
    const gallery = getProjectGallery(project);
    const total = gallery.length;
    const idx = ((photoIndex % total) + total) % total;
    state.activePhotoIndex = idx;

    const item = gallery[idx];
    const caption = item.caption || project.title;

    els.modalImage.src = item.src;
    els.modalImage.alt = `${project.title} — ${caption}`;
    if (els.modalPhotoCaption) {
      els.modalPhotoCaption.textContent = caption;
    }
    if (els.modalPhotoCounter) {
      els.modalPhotoCounter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }

    const hasMultiple = total > 1;
    if (els.modalPhotoPrev) els.modalPhotoPrev.hidden = !hasMultiple;
    if (els.modalPhotoNext) els.modalPhotoNext.hidden = !hasMultiple;
    if (els.modalThumbs) els.modalThumbs.hidden = !hasMultiple;

    if (els.modalThumbs && hasMultiple) {
      const thumbButtons = els.modalThumbs.querySelectorAll('.modal-thumb-btn');
      thumbButtons.forEach((btn, i) => {
        const isActive = i === idx;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        if (isActive) {
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    }
  }

  function stepModalPhoto(delta) {
    const pool = getModalPool();
    const project = pool[state.activeModalIndex];
    if (!project) return;
    renderModalPhoto(project, state.activePhotoIndex + delta);
  }

  function renderModalContent(project, index, total) {
    els.modalCode.textContent = project.code;
    els.modalCounter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    const gallery = getProjectGallery(project);
    if (els.modalThumbs) {
      els.modalThumbs.innerHTML = '';
      gallery.forEach((item, i) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'modal-thumb-btn';
        thumbBtn.setAttribute('role', 'option');
        thumbBtn.setAttribute('aria-selected', String(i === 0));
        thumbBtn.setAttribute('aria-label', `查看第 ${i + 1} 张图片：${item.caption || project.title}`);

        const thumbImg = document.createElement('img');
        thumbImg.src = item.src;
        thumbImg.alt = item.caption || `${project.title} 缩略图 ${i + 1}`;
        thumbImg.loading = 'lazy';

        thumbBtn.appendChild(thumbImg);
        thumbBtn.addEventListener('click', () => {
          renderModalPhoto(project, i);
        });
        els.modalThumbs.appendChild(thumbBtn);
      });
    }

    renderModalPhoto(project, 0);

    els.modalTitleEn.textContent = project.titleEn || '';
    els.modalTitle.textContent = project.title;
    els.modalSummary.textContent = project.summary;

    const specs = [
      ['项目类型', project.category],
      ['项目地点', project.location],
      ['建筑面积', project.area],
      ['完成年份', project.year],
      ['业主单位', project.client],
      ['服务范围', project.scope],
    ];

    els.modalSpecs.innerHTML = '';
    specs.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'modal-spec-row';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      els.modalSpecs.appendChild(row);
    });

    els.modalDescription.innerHTML = '';
    (project.description || []).forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      els.modalDescription.appendChild(p);
    });

    els.modalHighlights.innerHTML = '';
    (project.highlights || []).forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      els.modalHighlights.appendChild(li);
    });
  }

  function openProjectModal(projectId, triggerEl = null) {
    let pool = getModalPool();
    let idx = pool.findIndex((p) => p.id === projectId);
    if (idx === -1) {
      pool = state.projects;
      state.activeCategory = '全部';
      renderFilterBar();
      renderPortfolio();
      idx = pool.findIndex((p) => p.id === projectId);
    }
    if (idx === -1) return;

    state.activeModalIndex = idx;
    state.lastFocusedElement = triggerEl || document.activeElement;

    renderModalContent(pool[idx], idx, pool.length);
    els.modal.hidden = false;
    document.body.classList.add('modal-open');
    els.modalClose.focus();
  }

  function closeProjectModal() {
    if (els.modal.hidden) return;
    els.modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function stepProjectModal(delta) {
    const pool = getModalPool();
    if (pool.length === 0) return;
    state.activeModalIndex = (state.activeModalIndex + delta + pool.length) % pool.length;
    renderModalContent(pool[state.activeModalIndex], state.activeModalIndex, pool.length);
  }

  function toggleMobileDrawer(forceOpen = null) {
    if (!els.menuToggle || !els.mobileDrawer) return;
    const isOpen = forceOpen !== null ? forceOpen : !els.mobileDrawer.classList.contains('is-open');
    els.mobileDrawer.classList.toggle('is-open', isOpen);
    els.mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    els.menuToggle.setAttribute('aria-expanded', String(isOpen));
    els.menuToggle.setAttribute('aria-label', isOpen ? '关闭菜单' : '打开菜单');
    document.body.classList.toggle('modal-open', isOpen);
  }

  function setupScrollObserver() {
    if (!('IntersectionObserver' in window)) return;
    const sections = ['portfolio', 'about', 'services', 'team', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          els.navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.section === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  function setupContactForm() {
    if (!els.contactForm) return;

    els.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      els.formError.textContent = '';

      const formData = new FormData(els.contactForm);
      const name = String(formData.get('name') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const projectType = String(formData.get('projectType') || '').trim();
      const message = String(formData.get('message') || '').trim();

      if (!name) {
        els.formError.textContent = '请填写您的姓名。';
        els.contactForm.querySelector('#client-name')?.focus();
        return;
      }
      if (!contact) {
        els.formError.textContent = '请填写电话或邮箱，以便我们回复。';
        els.contactForm.querySelector('#client-contact')?.focus();
        return;
      }
      if (!message) {
        els.formError.textContent = '请简要描述您的项目需求。';
        els.contactForm.querySelector('#project-brief')?.focus();
        return;
      }

      els.feedbackSummary.textContent = `已收到 ${name} 提交的「${projectType}」咨询信息，上海枫鸟建筑室内设计有限公司（FND-ART DESIGN）已记录您的需求（当前为本地演示状态，未接入邮件发送）。`;
      els.contactForm.hidden = true;
      els.formFeedback.hidden = false;
    });

    els.formResetBtn?.addEventListener('click', () => {
      els.contactForm.reset();
      els.formError.textContent = '';
      els.formFeedback.hidden = true;
      els.contactForm.hidden = false;
      els.contactForm.querySelector('#client-name')?.focus();
    });
  }

  function setupEvents() {
    els.menuToggle?.addEventListener('click', () => toggleMobileDrawer());
    els.mobileLinks.forEach((link) => {
      link.addEventListener('click', () => toggleMobileDrawer(false));
    });

    els.modalClose?.addEventListener('click', closeProjectModal);
    els.modalBackdrop?.addEventListener('click', closeProjectModal);
    els.modalPrev?.addEventListener('click', () => stepProjectModal(-1));
    els.modalNext?.addEventListener('click', () => stepProjectModal(1));
    els.modalPhotoPrev?.addEventListener('click', () => stepModalPhoto(-1));
    els.modalPhotoNext?.addEventListener('click', () => stepModalPhoto(1));

    els.modalInquireBtn?.addEventListener('click', () => {
      const pool = getModalPool();
      const current = pool[state.activeModalIndex];
      closeProjectModal();
      if (current && els.projectTypeSelect) {
        const optionExists = Array.from(els.projectTypeSelect.options).some(
          (opt) => opt.value === current.category
        );
        if (optionExists) {
          els.projectTypeSelect.value = current.category;
        }
      }
      const contactSection = document.getElementById('contact');
      contactSection?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        document.getElementById('client-name')?.focus();
      }, 450);
    });

    document.addEventListener('keydown', (e) => {
      if (!els.modal.hidden) {
        if (e.key === 'Escape') closeProjectModal();
        if (e.key === 'ArrowLeft') stepModalPhoto(-1);
        if (e.key === 'ArrowRight') stepModalPhoto(1);
        return;
      }
      if (e.key === 'Escape' && els.mobileDrawer?.classList.contains('is-open')) {
        toggleMobileDrawer(false);
      }
    });
  }

  async function init() {
    setupEvents();
    setupScrollObserver();
    setupContactForm();

    try {
      const response = await fetch('./data/projects.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      state.categories = Array.isArray(data.categories) ? data.categories : ['全部'];
      state.projects = Array.isArray(data.projects) ? data.projects : [];

      renderFeatured();
      renderFilterBar();
      renderPortfolio();
    } catch (err) {
      if (els.portfolioGrid) {
        els.portfolioGrid.innerHTML =
          '<p>作品数据加载失败，请通过本地服务器或线上站点访问（data/projects.json）。</p>';
      }
      console.error('Failed to load projects.json:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
