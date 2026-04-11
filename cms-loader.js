/**
 * CMS Loader - Loads YAML data from Decap CMS and populates HTML pages
 */

(function () {
  'use strict';

  // Data store
  const cmsData = {};

  // Simple markdown to HTML converter
  function markdownToHtml(md) {
    if (!md) return '';
    let html = md;
    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // Line breaks to <br>
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  // Load a single YAML file
  async function loadYaml(filePath) {
    try {
      const response = await fetch(filePath);
      if (!response.ok) {
        console.warn(`CMS: Could not load ${filePath} (${response.status})`);
        return null;
      }
      const text = await response.text();
      return jsyaml.load(text);
    } catch (err) {
      console.warn(`CMS: Failed to load ${filePath}:`, err.message);
      return null;
    }
  }

  // Portfolio file list (update this when adding/removing portfolio items)
  const PORTFOLIO_FILES = [
    'psa-unair-hc.yml',
    'press-release-batik-air.yml',
    'feature-news-taman-fisip.yml'
  ];

  // Load all portfolio items
  async function loadPortfolioItems() {
    const items = [];
    for (const file of PORTFOLIO_FILES) {
      const data = await loadYaml('data/portfolio/' + file);
      if (data) items.push(data);
    }
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    return items;
  }

  // Apply CMS data to the page
  function applyCmsData() {
    // Apply text fields
    document.querySelectorAll('[data-field]').forEach(el => {
      const field = el.getAttribute('data-field');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.textContent = cmsData[collection][key];
      }
    });

    // Apply markdown fields
    document.querySelectorAll('[data-field-md]').forEach(el => {
      const field = el.getAttribute('data-field-md');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.innerHTML = markdownToHtml(cmsData[collection][key]);
      }
    });

    // Apply links
    document.querySelectorAll('[data-field-link]').forEach(el => {
      const field = el.getAttribute('data-field-link');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.setAttribute('href', cmsData[collection][key]);
      }
      // Also apply text if data-field-text is set
      const textField = el.getAttribute('data-field-text');
      if (textField) {
        const [tc, tk] = textField.split('.');
        if (cmsData[tc] && cmsData[tc][tk] !== undefined) {
          el.textContent = cmsData[tc][tk];
        }
      }
    });

    // Apply email links
    document.querySelectorAll('[data-field-link-email]').forEach(el => {
      const field = el.getAttribute('data-field-link-email');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.setAttribute('href', 'mailto:' + cmsData[collection][key]);
      }
      const textField = el.getAttribute('data-field-text');
      if (textField) {
        const [tc, tk] = textField.split('.');
        if (cmsData[tc] && cmsData[tc][tk] !== undefined) {
          el.textContent = cmsData[tc][tk];
        }
      }
    });

    // Apply images
    document.querySelectorAll('[data-field-img]').forEach(el => {
      const field = el.getAttribute('data-field-img');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.setAttribute('src', cmsData[collection][key]);
      }
    });

    // Apply PDF sources
    document.querySelectorAll('[data-field-pdf]').forEach(el => {
      const field = el.getAttribute('data-field-pdf');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.setAttribute('src', cmsData[collection][key]);
      }
    });

    // Apply PDF download links
    document.querySelectorAll('[data-field-pdf-link]').forEach(el => {
      const field = el.getAttribute('data-field-pdf-link');
      const [collection, key] = field.split('.');
      if (cmsData[collection] && cmsData[collection][key] !== undefined) {
        el.setAttribute('href', cmsData[collection][key]);
      }
    });
  }

  // Render portfolio cards
  function renderPortfolio(items) {
    const grid = document.getElementById('portfolio-grid');
    if (!grid) return;

    if (!items || items.length === 0) {
      grid.innerHTML = '<p class="loading-message">No portfolio items yet.</p>';
      return;
    }

    grid.innerHTML = items.map((item, index) => {
      const num = String(index + 1).padStart(2, '0');
      const link = item.link || '#';
      return `
        <a href="${link}" class="portfolio-card-link">
          <div class="portfolio-card">
            <span class="card-number">${num}</span>
            <h3>${item.title || 'Untitled'}</h3>
            <p>${item.description || ''}</p>
            <span class="card-tag">${item.tag || ''}</span>
          </div>
        </a>
      `;
    }).join('');

    // Re-observe new cards for scroll animations
    if (typeof initScrollAnimations === 'function') {
      initScrollAnimations();
    }
  }

  // Initialize
  async function init() {
    // Load core data files
    const [settings, hero, about, press] = await Promise.all([
      loadYaml('data/settings.yml'),
      loadYaml('data/hero.yml'),
      loadYaml('data/about.yml'),
      loadYaml('data/press.yml')
    ]);

    if (settings) cmsData.settings = settings;
    if (hero) cmsData.hero = hero;
    if (about) cmsData.about = about;
    if (press) cmsData.press = press;

    // Apply data to page
    applyCmsData();

    // Load and render portfolio items (always on index.html now)
    const items = await loadPortfolioItems();
    renderPortfolio(items);

    // Re-init scroll animations after content is loaded
    setTimeout(() => {
      if (typeof initScrollAnimations === 'function') {
        initScrollAnimations();
      }
    }, 100);
  }

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
