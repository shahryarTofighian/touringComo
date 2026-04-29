/* =========================================================================
   BELLA TAVOLA — Menu Logic
   - Loads menu.json, manages screens, languages, categories
   - Mobile-first navigation: language → categories → menu
   ========================================================================= */

(() => {
    'use strict';

    // ---------- State ----------
    const state = {
        data: null,
        lang: localStorage.getItem('bt-lang') || null,
        screen: 'lang',          // 'lang' | 'categories' | 'menu'
        category: null,          // 'food' | 'drinks' | 'desserts'
        subcategory: null
    };

    // ---------- DOM ----------
    const $app = document.getElementById('app');

    // ---------- Helpers ----------
    const t = (path) => {
        // Resolve translation by dot-path e.g. "categories.food"
        if (!state.data || !state.lang) return '';
        const parts = path.split('.');
        let cur = state.data.translations[state.lang];
        for (const p of parts) {
            if (cur == null) return '';
            cur = cur[p];
        }
        return cur || '';
    };

    const formatPrice = (price) => {
        const symbol = t('currency') || '€';
        if (typeof price === 'number') {
            return `<span class="currency">${symbol}</span>${price.toFixed(2)}`;
        }
        if (price && typeof price === 'object') {
            return escapeHtml(price[state.lang] || price.en || '');
        }
        return escapeHtml(price ?? '');
    };

    const escapeHtml = (s) => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    // Language meta with flags
    const LANGUAGES = [
        { code: 'en', flag: '🇬🇧', label: 'English' },
        { code: 'it', flag: '🇮🇹', label: 'Italiano' },
        { code: 'es', flag: '🇪🇸', label: 'Español' },
        { code: 'de', flag: '🇩🇪', label: 'Deutsch' },
        { code: 'fr', flag: '🇫🇷', label: 'Français' }
    ];

    // Subcategory ordering by category
    const SUBCATS = {
        food: ['starters', 'pasta', 'risotto', 'secondDishes', 'largeSalads', 'pizza'],
        drinks: [
            'italianClassic',
            'mySelectSignature',
            'martinisTheLegend',
            'pyratParadise',
            'surfinInTheUSA',
            'allNightLong',
            'responsabileDriver',
            'touringSpecialties',
            'ginVodka',
            'laCantina',
            'beer',
            'spiritsLiqueur',
            'juicesSoftDrinks',
            'coffeeHouse'
        ],
        desserts: ['sweetPastry', 'cakesDesserts']
    };

    // ---------- Data loading ----------
    async function loadMenu() {
        try {
            const res = await fetch('data/menu.json');
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            state.data = await res.json();
        } catch (err) {
            console.error('Failed to load menu data:', err);
            $app.innerHTML = `
                <div class="loader" style="flex-direction:column; gap:1rem;">
                    <div>Could not load menu</div>
                    <button class="lang-switch" onclick="location.reload()">Try again</button>
                </div>`;
        }
    }

    // ---------- Renderers ----------
    function renderLanguageScreen() {
        const ornament = `
          <svg class="ornament" viewBox="0 0 120 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M2 18 H45" stroke="#b08a4f" stroke-width="0.8"/>
            <path d="M75 18 H118" stroke="#b08a4f" stroke-width="0.8"/>
            <circle cx="60" cy="18" r="3.5" fill="none" stroke="#b04a2e" stroke-width="0.9"/>
            <path d="M50 18 Q55 12 60 18 Q65 24 70 18" stroke="#b08a4f" stroke-width="0.8" fill="none"/>
            <circle cx="48" cy="18" r="1" fill="#b08a4f"/>
            <circle cx="72" cy="18" r="1" fill="#b08a4f"/>
          </svg>`;

        const langs = LANGUAGES.map(l => `
            <button class="lang-btn" data-lang="${l.code}" type="button">
                <span class="flag" aria-hidden="true">${l.flag}</span>
                <span class="label">${l.label}</span>
                <span class="arrow" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </span>
            </button>`).join('');

        // Use English as default for the language-screen prompt; show all language names natively
        const prompt = state.data.translations.en.chooseLanguage;
        const tagline = state.data.restaurant.tagline.en;

        $app.innerHTML = `
          <section class="screen lang-screen active" id="screen-lang">
            ${ornament}
            <h1 class="brand-name">Bella <em>Tavola</em></h1>
            <p class="brand-tagline">${escapeHtml(tagline)}</p>
            <p class="lang-prompt">${escapeHtml(prompt)}</p>
            <div class="lang-list" role="group" aria-label="Choose language">
              ${langs}
            </div>
          </section>`;

        // Wire up
        $app.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const code = btn.getAttribute('data-lang');
                state.lang = code;
                localStorage.setItem('bt-lang', code);
                state.screen = 'categories';
                renderCategoryScreen();
            });
        });
    }

    function renderCategoryScreen() {
        const welcome = t('welcome');
        const menuLabel = t('menu');
        const tagline = state.data.restaurant.tagline[state.lang];

        const categoryConfigs = [
            { key: 'food', num: '01' },
            { key: 'drinks', num: '02' },
            { key: 'desserts', num: '03' }
        ];

        const cards = categoryConfigs.map(c => `
            <button class="cat-card cat-${c.key}" data-cat="${c.key}" type="button">
              <div class="bg" aria-hidden="true"></div>
              <div class="overlay" aria-hidden="true"></div>
              <div class="content">
                <div class="text">
                  <div class="num">— ${c.num} —</div>
                  <h3>${escapeHtml(t(`categories.${c.key}`))}</h3>
                </div>
                <span class="arrow-circle" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </span>
              </div>
            </button>`).join('');

        $app.innerHTML = `
          <section class="screen cat-screen active" id="screen-categories">
            <div class="welcome-bar">
              <div class="welcome-text"><strong>${escapeHtml(welcome)}</strong></div>
              <button class="lang-switch" id="btn-change-lang" type="button">${state.lang.toUpperCase()}</button>
            </div>
            <h1 class="section-title">Bella <em>Tavola</em></h1>
            <div class="section-sub">${escapeHtml(tagline)}</div>
            <div class="cat-grid">
              ${cards}
            </div>
          </section>`;

        $app.querySelectorAll('.cat-card').forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.getAttribute('data-cat');
                state.category = key;
                state.subcategory = SUBCATS[key][0];
                state.screen = 'menu';
                renderMenuScreen();
            });
        });

        document.getElementById('btn-change-lang').addEventListener('click', () => {
            state.screen = 'lang';
            renderLanguageScreen();
        });
    }

    function renderMenuScreen() {
        const cat = state.category;
        const subcatList = SUBCATS[cat];
        const isMultiSub = subcatList.length > 1;

        // Header crumb + title
        const catLabel = t(`categories.${cat}`);

        // Build chip strip (only if multiple subcats)
        const chipsHtml = isMultiSub ? `
          <nav class="subcat-bar" aria-label="Subcategories">
            <div class="subcat-scroller" id="subcat-scroller">
              ${subcatList.map(sc => `
                <button class="subcat-chip ${sc === state.subcategory ? 'active' : ''}"
                        data-subcat="${sc}" type="button">
                  ${escapeHtml(t(`subcategories.${sc}`))}
                </button>`).join('')}
            </div>
          </nav>` : '';

        // Build sections (we render ALL subcategories so user can also scroll naturally)
        const sectionsHtml = subcatList.map(sc => {
            const items = state.data.menu[cat][sc] || [];
            if (!items.length) return '';
            const itemsHtml = items.map((it, idx) => `
              <article class="item" style="animation-delay:${idx * 40}ms">
                <div class="item-thumb" role="img" aria-label="${escapeHtml(it.name[state.lang])}"
                     style="background-image:url('${it.image}')"></div>
                <div class="item-body">
                  <h3 class="item-name">${escapeHtml(it.name[state.lang])}</h3>
                  <p class="item-ingredients">${escapeHtml(it.ingredients[state.lang])}</p>
                </div>
                <div class="item-price">${formatPrice(it.price)}</div>
              </article>`).join('');

            const sectionLabel = isMultiSub
                ? t(`subcategories.${sc}`)
                : t(`categories.${cat}`);

            return `
              <div id="sec-${sc}" class="subcat-section">
                <div class="label">${escapeHtml(catLabel)}</div>
                <h2>${escapeHtml(sectionLabel)}</h2>
              </div>
              <div class="item-list">${itemsHtml}</div>`;
        }).join('');

        $app.innerHTML = `
          <section class="screen menu-screen active" id="screen-menu">
            <header class="menu-header">
              <button class="btn-back" id="btn-back" type="button" aria-label="${escapeHtml(t('back'))}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              </button>
              <h1 class="header-title">
                <span class="crumb">${escapeHtml(t('menu'))}</span>
                ${escapeHtml(catLabel)}
              </h1>
            </header>
            ${chipsHtml}
            ${sectionsHtml}
            <footer class="menu-footer">
              <div class="ornament-mark">— ❦ —</div>
              <p>Bella Tavola · Buon Appetito</p>
            </footer>
          </section>`;

        // Wire up back
        document.getElementById('btn-back').addEventListener('click', () => {
            state.screen = 'categories';
            renderCategoryScreen();
        });

        // Wire chip clicks → smooth scroll to corresponding section
        if (isMultiSub) {
            const chips = $app.querySelectorAll('.subcat-chip');
            chips.forEach(chip => {
                chip.addEventListener('click', () => {
                    const sc = chip.getAttribute('data-subcat');
                    state.subcategory = sc;
                    chips.forEach(c => c.classList.toggle('active', c === chip));
                    const target = document.getElementById(`sec-${sc}`);
                    if (target) {
                        // account for sticky headers (~120px)
                        const top = target.getBoundingClientRect().top + window.scrollY - 120;
                        window.scrollTo({ top, behavior: 'smooth' });
                    }
                    // Center the chip in the scroller
                    chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                });
            });

            // Update active chip on scroll using IntersectionObserver
            setupScrollSpy(subcatList);
        }

        // Reset scroll
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function setupScrollSpy(subcatList) {
        // Observe each section heading and update the chip
        const sections = subcatList
            .map(sc => document.getElementById(`sec-${sc}`))
            .filter(Boolean);

        if (!sections.length || !('IntersectionObserver' in window)) return;

        const obs = new IntersectionObserver((entries) => {
            // Pick the entry highest on screen that is intersecting
            const visible = entries
                .filter(e => e.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            if (!visible.length) return;
            const id = visible[0].target.id; // sec-xxx
            const sc = id.replace('sec-', '');
            const chips = document.querySelectorAll('.subcat-chip');
            chips.forEach(c => c.classList.toggle('active', c.getAttribute('data-subcat') === sc));
        }, {
            rootMargin: '-130px 0px -60% 0px',
            threshold: 0
        });

        sections.forEach(s => obs.observe(s));
    }

    // ---------- Init ----------
    async function init() {
        $app.innerHTML = `<div class="loader">Bella Tavola</div>`;
        await loadMenu();
        if (!state.data) return;

        // If a saved language exists, skip straight to categories
        if (state.lang && state.data.translations[state.lang]) {
            state.screen = 'categories';
            renderCategoryScreen();
        } else {
            renderLanguageScreen();
        }
    }

    document.addEventListener('DOMContentLoaded', init);
})();
