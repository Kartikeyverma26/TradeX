const API_BASE = TRADEX_CONFIG.API_BASE;
const apiFetch = (url, options = {}) => Auth.api(url.replace(API_BASE, ''), options);

let productsPage = 0;
let productsSize = 5;
let productsSort = 'id,asc';
let productsTotalPages = 1;
let shipmentsPage = 0;
let shipmentsSize = 5;
let shipmentsSort = 'id,asc';
let shipmentsTotalPages = 1;
let allShipments = [];
let shipmentsFilteredList = null;

let allClients = [];
let clientsPage = 0;
let clientsSize = 5;
let clientsFilteredList = null;
let allProducts = [];
let productsFilteredList = null;
const productMap = new Map();
const clientMap = new Map();

let confirmCallback = null;
let currentSection = 'products';

// ——— Utilities ———
function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function debounce(fn, ms = 350) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), ms);
    };
}

function getStatusClass(status) {
    return 'status-' + String(status).toLowerCase().replace(/\s+/g, '-');
}

async function extractErrorMessage(res, fallback) {
    try {
        const text = await res.text();
        if (!text) return fallback;
        const parsed = JSON.parse(text);
        return parsed.error || parsed.message || fallback;
    } catch {
        return fallback;
    }
}

function formatShipmentDate(value) {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? escapeHtml(value) : d.toLocaleDateString('en-IN');
}

/** Normalize Spring / Node page JSON (flat or nested `page` metadata). */
function normalizePageResponse(data) {
    if (!data) {
        return { content: [], number: 0, totalPages: 1, totalElements: 0, last: true, first: true };
    }
    if (Array.isArray(data)) {
        return {
            content: data,
            number: 0,
            totalPages: 1,
            totalElements: data.length,
            last: true,
            first: true,
        };
    }
    const content = Array.isArray(data.content) ? data.content : [];
    const pageMeta = data.page && typeof data.page === 'object' ? data.page : {};
    const number = Number(data.number ?? pageMeta.number ?? data.pageable?.pageNumber ?? 0);
    const totalElements = Number(data.totalElements ?? pageMeta.totalElements ?? content.length);
    const size = Number(data.size ?? pageMeta.size ?? content.length) || 1;
    let totalPages = Number(data.totalPages ?? pageMeta.totalPages);
    if (!Number.isFinite(totalPages) || totalPages < 1) {
        totalPages = Math.max(1, Math.ceil(totalElements / size));
    }
    const last =
        typeof data.last === 'boolean'
            ? data.last
            : typeof pageMeta.last === 'boolean'
              ? pageMeta.last
              : number >= totalPages - 1;
    const first =
        typeof data.first === 'boolean'
            ? data.first
            : typeof pageMeta.first === 'boolean'
              ? pageMeta.first
              : number <= 0;
    return { content, number, totalPages, totalElements, last, first };
}

function setShipmentsPaginationControls(page, totalPages, last) {
    const info = document.getElementById('shipmentsPageInfo');
    const prev = document.getElementById('prevShipments');
    const next = document.getElementById('nextShipments');
    const safeTotal = Math.max(1, Number(totalPages) || 1);
    const safePage = Math.max(0, Number(page) || 0);
    const onLastPage = Boolean(last) || safePage >= safeTotal - 1;
    if (info) info.textContent = `Page ${safePage + 1} of ${safeTotal}`;
    if (prev) prev.disabled = safePage <= 0;
    if (next) {
        next.disabled = onLastPage;
        next.setAttribute('aria-disabled', onLastPage ? 'true' : 'false');
    }
}

function animateCounter(el, end, prefix = '', suffix = '') {
    if (!el) return;
    const target = Number(end) || 0;
    const duration = 500;
    const start = performance.now();
    const from = 0;
    function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const val = Math.round(from + (target - from) * p);
        el.textContent = prefix + val.toLocaleString('en-IN') + suffix;
        if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

// ——— Modals ———
function getModalEl(idOrEl) {
    if (typeof idOrEl === 'string') {
        return document.getElementById(idOrEl.replace(/^#/, ''));
    }
    return idOrEl;
}

function ensureBackdrop(modal) {
    let backdrop = document.querySelector(`.modal-backdrop[data-for="${modal.id}"]`);
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.dataset.for = modal.id;
        backdrop.addEventListener('click', () => closeModal(modal.id));
        document.body.appendChild(backdrop);
    }
    return backdrop;
}

function openModal(idOrEl) {
    const modal = getModalEl(idOrEl);
    if (!modal) return;
    const backdrop = ensureBackdrop(modal);
    backdrop.classList.add('show');
    modal.classList.add('show');
    document.body.classList.add('modal-open');
}

function closeModal(idOrEl) {
    const modal = getModalEl(idOrEl);
    if (!modal) return;
    modal.classList.remove('show');
    const backdrop = document.querySelector(`.modal-backdrop[data-for="${modal.id}"]`);
    if (backdrop) {
        backdrop.classList.remove('show');
        backdrop.remove();
    }
    if (!document.querySelector('.modal.show')) {
        document.body.classList.remove('modal-open');
    }
}

function initModals() {
    document.querySelectorAll('[data-modal-open]').forEach(btn => {
        btn.addEventListener('click', e => {
            const target = btn.getAttribute('data-modal-open');
            if (!target) return;
            if (btn.tagName === 'A') e.preventDefault();
            openModal(target);
        });
    });
    document.querySelectorAll('[data-modal-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) closeModal(modal.id);
        });
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.show').forEach(m => closeModal(m.id));
        }
    });
}

function confirmAction(message, onConfirm) {
    document.getElementById('confirmMessage').textContent = message;
    confirmCallback = onConfirm;
    openModal('confirmModal');
}

document.getElementById('confirmDeleteBtn')?.addEventListener('click', async () => {
    closeModal('confirmModal');
    if (confirmCallback) await confirmCallback();
    confirmCallback = null;
});

// ——— Layout ———
const SECTION_LABELS = {
    dashboard: 'Dashboard',
    products: 'Products',
    clients: 'Clients',
    shipments: 'Shipments',
};

const PRIMARY_ACTIONS = {
    products: {
        label: 'Add Product',
        modal: 'productModal',
        onOpen: () => {
            resetProductForm();
        },
    },
    clients: {
        label: 'Add Client',
        modal: 'clientModal',
        onOpen: () => {
            clearClientForm();
        },
    },
    shipments: {
        label: 'Add Shipment',
        modal: 'shipmentModal',
        onOpen: () => {
            clearShipmentForm();
            populateShipmentDropdowns();
        },
    },
};

// ——— Navigation ———
function switchSection(section) {
    currentSection = section;
    document.querySelectorAll('.dashboard-nav .nav-link[data-section]').forEach(l => {
        const active = l.getAttribute('data-section') === section;
        l.classList.toggle('active', active);
        if (active) l.setAttribute('aria-current', 'page');
        else l.removeAttribute('aria-current');
    });
    const titleEl = document.getElementById('currentPageTitle');
    if (titleEl) titleEl.textContent = SECTION_LABELS[section] || section;

    document.querySelectorAll('.dashboard-section').forEach(s => {
        s.classList.add('hidden');
        s.classList.remove('section-visible');
    });

    const next = document.getElementById(`section-${section}`);
    if (next) {
        next.classList.remove('hidden');
        requestAnimationFrame(() => {
            next.classList.add('section-visible');
        });
    }

    updatePrimaryAction(section);
}

function updatePrimaryAction(section) {
    const cfg = PRIMARY_ACTIONS[section];
    const btn = document.getElementById('primaryActionBtn');
    const label = document.getElementById('primaryActionLabel');
    if (!btn || !label) return;
    if (!cfg) {
        btn.classList.add('hidden');
        return;
    }
    btn.classList.remove('hidden');

    btn.setAttribute('aria-label', cfg.label);
    label.classList.add('is-swapping');
    btn.classList.add('is-updating');

    window.setTimeout(() => {
        label.textContent = cfg.label;
        label.classList.remove('is-swapping');
        btn.classList.remove('is-updating');
    }, 160);
}

function initPrimaryAction() {
    document.getElementById('primaryActionBtn')?.addEventListener('click', () => {
        const cfg = PRIMARY_ACTIONS[currentSection];
        if (!cfg) return;
        cfg.onOpen?.();
        openModal(cfg.modal);
    });
}

function getSectionFromLocation() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (SECTION_LABELS[hash]) return hash;
    const param = new URLSearchParams(window.location.search).get('section')?.toLowerCase();
    if (param && SECTION_LABELS[param]) return param;
    return 'dashboard';
}

function initNavigation() {
    document.querySelectorAll('.dashboard-nav .nav-link[data-section]').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            if (section && window.location.hash !== `#${section}`) {
                history.replaceState(null, '', `#${section}`);
            }
            switchSection(section);
        });
    });
    window.addEventListener('hashchange', () => {
        const section = getSectionFromLocation();
        if (section !== currentSection) switchSection(section);
    });
}

// ——— Quick find ———
let quickFindLoad = null;
let quickFindReady = false;
let quickFindReturnFocus = null;

function openQuickFind() {
    const modal = document.getElementById('quickFindModal');
    const input = document.getElementById('quickFindInput');
    if (!modal || !input) return;
    quickFindReturnFocus = document.activeElement?.id === 'quickFindTrigger'
        ? document.getElementById('userMenuTrigger')
        : document.activeElement;
    document.getElementById('userMenu')?.classList.add('hidden');
    modal.hidden = false;
    document.body.classList.add('quick-find-open');
    input.value = '';
    renderQuickFindResults('');
    window.setTimeout(() => input.focus(), 30);
}

function closeQuickFind() {
    const modal = document.getElementById('quickFindModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('quick-find-open');
    quickFindReturnFocus?.focus?.();
}

async function loadQuickFindData() {
    if (!quickFindLoad) {
        quickFindLoad = Promise.all([refreshCaches(), refreshShipmentsCache()]).then(() => {
            quickFindReady = true;
        });
    }
    await quickFindLoad;
}

function renderQuickFindResults(rawQuery) {
    const resultsEl = document.getElementById('quickFindResults');
    if (!resultsEl) return;
    const query = String(rawQuery || '').trim().toLowerCase();
    if (!query) {
        resultsEl.innerHTML = `
            <p class="quick-find-label">Jump to a section</p>
            ${[
                ['dashboard', 'Dashboard', 'Review your trade activity', 'fa-chart-line'],
                ['products', 'Products', 'Browse your export catalog', 'fa-boxes-stacked'],
                ['clients', 'Clients', 'Find buyers and partner contacts', 'fa-address-book'],
                ['shipments', 'Shipments', 'Review shipment progress', 'fa-truck-fast'],
            ].map(([section, title, detail, icon]) => `
                <button class="quick-find-result" type="button" data-find-section="${section}" data-find-query="">
                    <span class="quick-find-result__icon"><i class="fas ${icon}" aria-hidden="true"></i></span>
                    <span class="quick-find-result__copy"><strong>${title}</strong><small>${detail}</small></span>
                    <i class="fas fa-arrow-up-right-from-square quick-find-result__arrow" aria-hidden="true"></i>
                </button>`).join('')}
        `;
        return;
    }

    if (!quickFindReady) {
        resultsEl.innerHTML = '<p class="quick-find-state"><i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Searching your records…</p>';
        loadQuickFindData().then(() => {
            if (!document.getElementById('quickFindModal')?.hidden) {
                renderQuickFindResults(document.getElementById('quickFindInput')?.value || '');
            }
        });
        return;
    }

    const matches = [
        ...allProducts
            .filter(item => [item.name, item.category, item.destination, item.id].join(' ').toLowerCase().includes(query))
            .slice(0, 5)
            .map(item => ({ section: 'products', query: item.name, title: item.name, detail: [item.category, item.destination].filter(Boolean).join(' · ') || 'Product', icon: 'fa-box-open' })),
        ...allClients
            .filter(item => [item.name, item.companyName, item.email, item.country, item.id].join(' ').toLowerCase().includes(query))
            .slice(0, 5)
            .map(item => ({ section: 'clients', query: item.name, title: item.name, detail: [item.companyName, item.country].filter(Boolean).join(' · ') || item.email || 'Client', icon: 'fa-address-card' })),
        ...allShipments
            .filter(item => shipmentMatchesQuery(item, query))
            .slice(0, 5)
            .map(item => ({ section: 'shipments', query: String(item.id), title: `Shipment #${item.id}`, detail: `${resolveProductName(item.productId)} · ${item.status || 'Status pending'}`, icon: 'fa-truck-fast' })),
    ].slice(0, 12);

    if (!matches.length) {
        resultsEl.innerHTML = `<div class="quick-find-empty"><span><i class="fas fa-magnifying-glass" aria-hidden="true"></i></span><strong>No matching records</strong><small>Try another name, company, country, or shipment ID.</small></div>`;
        return;
    }

    resultsEl.innerHTML = `
        <p class="quick-find-label">${matches.length} matching record${matches.length === 1 ? '' : 's'}</p>
        ${matches.map(item => `
            <button class="quick-find-result" type="button" data-find-section="${item.section}" data-find-query="${escapeHtml(item.query)}">
                <span class="quick-find-result__icon"><i class="fas ${item.icon}" aria-hidden="true"></i></span>
                <span class="quick-find-result__copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)}</small></span>
                <span class="quick-find-result__type">${SECTION_LABELS[item.section]}</span>
            </button>`).join('')}
    `;
}

function openQuickFindResult(section, query) {
    closeQuickFind();
    if (!SECTION_LABELS[section]) return;
    if (window.location.hash !== `#${section}`) history.replaceState(null, '', `#${section}`);
    switchSection(section);
    const searchIds = { products: 'productSearch', clients: 'clientSearch', shipments: 'shipmentSearch' };
    const search = document.getElementById(searchIds[section]);
    if (search && query) {
        search.value = query;
        search.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

function initQuickFind() {
    document.getElementById('quickFindTrigger')?.addEventListener('click', openQuickFind);
    document.querySelectorAll('[data-quick-find-close]').forEach(control => control.addEventListener('click', closeQuickFind));
    document.getElementById('quickFindInput')?.addEventListener('input', event => renderQuickFindResults(event.target.value));
    document.getElementById('quickFindResults')?.addEventListener('click', event => {
        const result = event.target.closest('[data-find-section]');
        if (result) openQuickFindResult(result.dataset.findSection, result.dataset.findQuery || '');
    });
    document.getElementById('quickFindInput')?.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            const result = document.querySelector('#quickFindResults [data-find-section]');
            if (result) openQuickFindResult(result.dataset.findSection, result.dataset.findQuery || '');
        }
    });
    document.addEventListener('keydown', event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            openQuickFind();
        } else if (event.key === 'Escape') {
            closeQuickFind();
        }
    });
}

// ——— Toasts ———
const toastIcons = {
    success: 'fa-check',
    danger: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info',
};

const toastStyles = {
    success: 'border-blue-200 bg-blue-50 text-blue-800',
    danger: 'border-red-200 bg-red-50 text-red-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
    info: 'border-sky-200 bg-sky-50 text-sky-800',
};

function showAlert(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg animate-slide-up ${toastStyles[type] || toastStyles.info}`;
    toast.innerHTML = `
        <i class="fas ${toastIcons[type] || toastIcons.info} mt-0.5"></i>
        <span class="flex-1 text-sm font-medium">${escapeHtml(message)}</span>
        <button type="button" class="opacity-60 hover:opacity-100 text-lg leading-none" aria-label="Close">&times;</button>`;
    toast.querySelector('button').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}

// ——— Loading & empty states ———
const EMPTY_COPY = {
    products: {
        icon: 'fa-box',
        title: 'No products added yet',
        sub: 'Your product catalog is empty. Add items to track inventory and exports.',
        action: 'products',
        actionLabel: 'Add your first product',
    },
    productsFilter: {
        icon: 'fa-magnifying-glass',
        title: 'No products found',
        sub: 'Nothing matches your search or filter. Try different keywords or clear filters.',
        action: null,
    },
    clients: {
        icon: 'fa-users',
        title: 'No clients added yet',
        sub: 'Add international buyers and partners to link them with shipments.',
        action: 'clients',
        actionLabel: 'Add your first client',
    },
    clientsFilter: {
        icon: 'fa-magnifying-glass',
        title: 'No clients found',
        sub: 'No client matches your search. Try another name, company, or country.',
        action: null,
    },
    shipments: {
        icon: 'fa-truck-fast',
        title: 'No shipments added yet',
        sub: 'Create shipments to track orders from pending to delivered.',
        action: 'shipments',
        actionLabel: 'Add your first shipment',
    },
    shipmentsFilter: {
        icon: 'fa-magnifying-glass',
        title: 'No shipments found',
        sub: 'Nothing matches your search. Try shipment ID, product, client, or status.',
        action: null,
    },
};

function showSkeleton(elementId, cols = 6, rows = 5) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.innerHTML = Array(rows)
        .fill(0)
        .map(
            () => `<tr class="skeleton-row">${Array(cols)
                .fill('<td class="px-4 py-3"><div class="skeleton"></div></td>')
                .join('')}</tr>`
        )
        .join('');
}

function emptyStateHtml(key) {
    const c = EMPTY_COPY[key] || EMPTY_COPY.products;
    const cta = c.action
        ? `<button type="button" class="empty-cta" data-empty-action="${c.action}"><i class="fas fa-plus"></i>${escapeHtml(c.actionLabel)}</button>`
        : '';
    return `<tr><td colspan="6" class="empty-state-cell">
        <div class="empty-state-wrap">
            <div class="empty-state-icon"><i class="fas ${c.icon}"></i></div>
            <h3 class="empty-state-title">${escapeHtml(c.title)}</h3>
            <p class="empty-state-sub">${escapeHtml(c.sub)}</p>
            ${cta}
        </div>
    </td></tr>`;
}

function renderEmptyTable(bodyId, emptyKey) {
    const tbody = document.getElementById(bodyId);
    if (!tbody) return;
    tbody.innerHTML = emptyStateHtml(emptyKey);
    tbody.querySelectorAll('[data-empty-action]').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.getAttribute('data-empty-action');
            if (section) {
                switchSection(section);
                const cfg = PRIMARY_ACTIONS[section];
                if (cfg) {
                    cfg.onOpen?.();
                    openModal(cfg.modal);
                }
            }
        });
    });
}

function showEmptyForTab(tab, variant = 'default') {
    const key = variant === 'filter' ? `${tab}Filter` : tab;
    const bodyMap = {
        products: 'productsBody',
        clients: 'clientsBody',
        shipments: 'shipmentsBody',
    };
    renderEmptyTable(bodyMap[tab], key);
    if (tab === 'products') {
        animateCounter(document.getElementById('totalProducts'), 0);
        animateCounter(document.getElementById('totalQuantity'), 0);
        const priceEl = document.getElementById('averagePrice');
        if (priceEl) animateCounter(priceEl, 0, '₹');
        animateCounter(document.getElementById('totalCategories'), 0);
        const countEl = document.getElementById('productsCount');
        if (countEl) countEl.textContent = '0 products';
    }
    if (tab === 'clients') {
        animateCounter(document.getElementById('totalClients'), 0);
        animateCounter(document.getElementById('clientCountries'), 0);
        animateCounter(document.getElementById('clientCompanies'), 0);
        animateCounter(document.getElementById('activeClients'), 0);
        const countEl = document.getElementById('clientsCount');
        if (countEl) countEl.textContent = '0 clients';
    }
    if (tab === 'shipments') {
        applyShipmentStats({ totalShipments: 0, pendingShipments: 0, transitShipments: 0, deliveredShipments: 0 });
        allShipments = [];
        shipmentsFilteredList = null;
        shipmentsPage = 0;
        shipmentsTotalPages = 1;
        setShipmentsPaginationControls(0, 1, true);
        updateShipmentsCountLabel(0, false);
    }
}

// ——— Products ———
async function reloadProductsAfterMutation() {
    await refreshCaches();
    updateCategoryFilterFromAll();
    await loadProductStats();
    const searchQ = document.getElementById('productSearch')?.value.trim() || '';
    const cat = document.getElementById('categoryFilter')?.value || '';
    if (cat) {
        productsFilteredList = allProducts.filter(
            p => String(p.category || '').toLowerCase() === cat.toLowerCase()
        );
        if (productsPage >= Math.ceil(productsFilteredList.length / productsSize)) {
            productsPage = Math.max(0, Math.ceil(productsFilteredList.length / productsSize) - 1);
        }
        displayProductsPageClient();
    } else {
        productsFilteredList = null;
        loadProducts(productsPage, productsSize, productsSort, searchQ);
    }
}

async function loadProducts(page = productsPage, size = productsSize, sort = productsSort, query = '') {
    if (isProductsClientMode()) return;
    try {
        showSkeleton('productsBody');
        const url = query
            ? `${API_BASE}/products/search?name=${encodeURIComponent(query)}&page=${page}&size=${size}`
            : `${API_BASE}/products/page?page=${page}&size=${size}&sort=${encodeURIComponent(sort)}`;

        const res = await apiFetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const pageData = normalizePageResponse(data);
        productsTotalPages = pageData.totalPages;
        productsPage = pageData.number;

        renderProductsTable(pageData.content);
        updatePagination('products', pageData);

        const countEl = document.getElementById('productsCount');
        if (countEl) {
            const total = pageData.totalElements;
            countEl.textContent = `${total} product${total === 1 ? '' : 's'}`;
        }
    } catch (error) {
        console.error('Error loading products:', error);
        showEmptyForTab('products');
    }
}

function renderProductsTable(products) {
    const tbody = document.getElementById('productsBody');
    if (!products?.length) {
        const q = document.getElementById('productSearch')?.value.trim();
        const cat = document.getElementById('categoryFilter')?.value;
        const variant = q || cat ? 'filter' : 'default';
        renderEmptyTable('productsBody', variant === 'filter' ? 'productsFilter' : 'products');
        return;
    }

    products.forEach(p => productMap.set(p.id, p));

    tbody.innerHTML = products
        .map(
            p => `
        <tr class="row-animate">
            <td><span class="fw-bold">${escapeHtml(p.name)}</span></td>
            <td><span class="badge">${escapeHtml(p.category)}</span></td>
            <td><span class="fw-bold text-success">₹${Math.round(parseFloat(p.price) || 0).toLocaleString('en-IN')}</span></td>
            <td>${escapeHtml(p.quantity)}</td>
            <td><i class="fas fa-flag me-1"></i>${escapeHtml(p.destinationCountry)}</td>
            <td><div class="table-actions">
                <button class="action-btn view" data-view-product="${p.id}" title="View"><i class="fas fa-eye"></i></button>
                <button class="action-btn edit" data-edit-product="${p.id}" title="Edit"><i class="fas fa-pen-to-square"></i></button>
                <button class="action-btn delete" data-delete-product="${p.id}" title="Delete"><i class="fas fa-trash-can"></i></button>
            </div></td>
        </tr>`
        )
        .join('');

    tbody.querySelectorAll('[data-view-product]').forEach(btn => {
        btn.addEventListener('click', () => {
            const p = productMap.get(parseInt(btn.dataset.viewProduct, 10));
            if (p) viewProduct(p);
        });
    });
    tbody.querySelectorAll('[data-edit-product]').forEach(btn => {
        btn.addEventListener('click', () => {
            const p = productMap.get(parseInt(btn.dataset.editProduct, 10));
            if (p) editProduct(p);
        });
    });
    tbody.querySelectorAll('[data-delete-product]').forEach(btn => {
        btn.addEventListener('click', () => deleteProduct(parseInt(btn.dataset.deleteProduct, 10)));
    });
}

function isProductsClientMode() {
    return productsFilteredList !== null;
}

async function loadProductStats() {
    try {
        const res = await apiFetch(`${API_BASE}/products/stats`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const stats = await res.json();
        animateCounter(document.getElementById('totalProducts'), stats.totalProducts ?? 0);
        animateCounter(document.getElementById('totalQuantity'), stats.totalQuantity ?? 0);
        const priceEl = document.getElementById('averagePrice');
        if (priceEl) animateCounter(priceEl, Math.round(Number(stats.averagePrice) || 0), '₹');
        animateCounter(document.getElementById('totalCategories'), stats.uniqueCategories ?? 0);
    } catch (error) {
        console.warn('Product stats failed, using cached list', error);
        if (!allProducts.length) return;
        const qty = allProducts.reduce((s, p) => s + (p.quantity || 0), 0);
        const avg = allProducts.reduce((s, p) => s + (parseFloat(p.price) || 0), 0) / allProducts.length;
        animateCounter(document.getElementById('totalProducts'), allProducts.length);
        animateCounter(document.getElementById('totalQuantity'), qty);
        const priceEl = document.getElementById('averagePrice');
        if (priceEl) animateCounter(priceEl, Math.round(avg), '₹');
        animateCounter(document.getElementById('totalCategories'), new Set(allProducts.map(p => p.category)).size);
    }
}

function updateCategoryFilterFromAll() {
    const categories = [...new Set(allProducts.map(p => p.category).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
    );
    const filter = document.getElementById('categoryFilter');
    const current = filter?.value;
    if (filter) {
        filter.innerHTML =
            '<option value="">All categories</option>' +
            categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
        if (current && categories.includes(current)) filter.value = current;
    }
}

function sortProductsList(list) {
    const [field, dir] = (productsSort || 'id,asc').split(',');
    const mult = dir?.toLowerCase() === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
        if (field === 'name') return mult * String(a.name || '').localeCompare(String(b.name || ''));
        if (field === 'price') return mult * ((parseFloat(a.price) || 0) - (parseFloat(b.price) || 0));
        return mult * ((Number(a.id) || 0) - (Number(b.id) || 0));
    });
}

function updateProductsPaginationClient(totalItems) {
    const totalPages = Math.max(1, Math.ceil(totalItems / productsSize));
    if (productsPage >= totalPages) productsPage = totalPages - 1;
    const info = document.getElementById('productsPageInfo');
    const prev = document.getElementById('prevProducts');
    const next = document.getElementById('nextProducts');
    if (info) info.textContent = `Page ${productsPage + 1} of ${totalPages}`;
    if (prev) prev.disabled = productsPage <= 0;
    if (next) next.disabled = productsPage >= totalPages - 1;
    productsTotalPages = totalPages;
}

function displayProductsPageClient() {
    const list = sortProductsList(productsFilteredList ?? []);
    const countEl = document.getElementById('productsCount');
    if (!list.length) {
        const cat = document.getElementById('categoryFilter')?.value;
        renderEmptyTable('productsBody', cat ? 'productsFilter' : 'products');
        updateProductsPaginationClient(0);
        if (countEl) countEl.textContent = '0 products';
        return;
    }
    const start = productsPage * productsSize;
    const pageItems = list.slice(start, start + productsSize);
    renderProductsTable(pageItems);
    updateProductsPaginationClient(list.length);
    if (countEl) {
        countEl.textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
    }
}

async function applyCategoryFilter() {
    const selected = document.getElementById('categoryFilter')?.value || '';
    const searchQ = document.getElementById('productSearch')?.value.trim() || '';
    if (!selected) {
        productsFilteredList = null;
        productsPage = 0;
        loadProducts(0, productsSize, productsSort, searchQ);
        return;
    }
    if (!allProducts.length) await refreshCaches();
    productsFilteredList = allProducts.filter(
        p => String(p.category || '').toLowerCase() === selected.toLowerCase()
    );
    productsPage = 0;
    if (!productsFilteredList.length) {
        showAlert(`No products in category: ${selected}`, 'info');
    }
    displayProductsPageClient();
}

function viewProduct(p) {
    document.getElementById('productDetailBody').innerHTML = `
        <div class="detail-grid">
            <div class="detail-item"><label>Name</label><span>${escapeHtml(p.name)}</span></div>
            <div class="detail-item"><label>Category</label><span>${escapeHtml(p.category)}</span></div>
            <div class="detail-item"><label>Price</label><span>₹${Math.round(parseFloat(p.price) || 0).toLocaleString('en-IN')}</span></div>
            <div class="detail-item"><label>Quantity</label><span>${escapeHtml(p.quantity)}</span></div>
            <div class="detail-item"><label>Destination</label><span>${escapeHtml(p.destinationCountry)}</span></div>
        </div>`;
    openModal('productDetailModal');
}

// ——— Clients ———
function updateClientStats(clients = allClients) {
    const list = Array.isArray(clients) ? clients : [];
    const countries = new Set(list.map(c => c.country).filter(Boolean)).size;
    const companies = new Set(list.map(c => c.companyName).filter(Boolean)).size;

    animateCounter(document.getElementById('totalClients'), list.length);
    animateCounter(document.getElementById('clientCountries'), countries);
    animateCounter(document.getElementById('clientCompanies'), companies);
    animateCounter(document.getElementById('activeClients'), list.length);
}

function getClientsListForView() {
    return clientsFilteredList !== null ? clientsFilteredList : allClients;
}

function updateClientsPagination(totalItems) {
    const totalPages = Math.max(1, Math.ceil(totalItems / clientsSize));
    if (clientsPage >= totalPages) clientsPage = totalPages - 1;
    const info = document.getElementById('clientsPageInfo');
    const prev = document.getElementById('prevClients');
    const next = document.getElementById('nextClients');
    if (info) info.textContent = `Page ${clientsPage + 1} of ${totalPages}`;
    if (prev) prev.disabled = clientsPage <= 0;
    if (next) next.disabled = clientsPage >= totalPages - 1;
}

function hasActiveClientFilters() {
    return Boolean(
        document.getElementById('clientSearch')?.value.trim() ||
            document.getElementById('clientCountryFilter')?.value
    );
}

function updateClientCountryFilter() {
    const countries = [...new Set(allClients.map(c => c.country).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
    );
    const filter = document.getElementById('clientCountryFilter');
    const current = filter?.value;
    if (filter) {
        filter.innerHTML =
            '<option value="">All countries</option>' +
            countries.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
        if (current && countries.includes(current)) filter.value = current;
    }
}

function applyClientFilters() {
    clientsPage = 0;
    const q = document.getElementById('clientSearch')?.value.trim().toLowerCase() || '';
    const country = document.getElementById('clientCountryFilter')?.value || '';

    if (!q && !country) {
        clientsFilteredList = null;
        displayClientsPage();
        return;
    }

    let list = allClients;
    if (country) list = list.filter(c => c.country === country);
    if (q) {
        list = list.filter(
            c =>
                c.name?.toLowerCase().includes(q) ||
                c.companyName?.toLowerCase().includes(q) ||
                c.email?.toLowerCase().includes(q) ||
                c.country?.toLowerCase().includes(q)
        );
    }
    clientsFilteredList = list;
    displayClientsPage();
}

function displayClientsPage() {
    const list = getClientsListForView();
    const countEl = document.getElementById('clientsCount');
    if (!list.length) {
        const key = hasActiveClientFilters() && allClients.length > 0 ? 'clientsFilter' : 'clients';
        renderEmptyTable('clientsBody', key);
        updateClientsPagination(0);
        if (countEl) countEl.textContent = '0 clients';
        return;
    }
    const start = clientsPage * clientsSize;
    const pageItems = list.slice(start, start + clientsSize);
    renderClientsTable(pageItems);
    updateClientsPagination(list.length);
    if (countEl) {
        const label = clientsFilteredList !== null ? 'matching' : 'total';
        countEl.textContent = `${list.length} ${label} client${list.length === 1 ? '' : 's'}`;
    }
}

async function loadClients() {
    try {
        showSkeleton('clientsBody');
        const res = await apiFetch(`${API_BASE}/clients`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        allClients = await res.json();
        clientMap.clear();
        allClients.forEach(c => clientMap.set(c.id, c));
        clientsFilteredList = null;
        clientsPage = 0;
        updateClientStats(allClients);
        updateClientCountryFilter();
        displayClientsPage();
        renderDashboardOverview();
    } catch (error) {
        console.error('Error loading clients:', error);
        allClients = [];
        clientsFilteredList = null;
        showEmptyForTab('clients');
    }
}

function renderClientsTable(clients) {
    const tbody = document.getElementById('clientsBody');
    if (!clients?.length) {
        const key = hasActiveClientFilters() && allClients.length > 0 ? 'clientsFilter' : 'clients';
        renderEmptyTable('clientsBody', key);
        return;
    }
    tbody.innerHTML = clients
        .map(
            c => `
        <tr class="row-animate">
            <td><span class="fw-bold">${escapeHtml(c.name)}</span></td>
            <td>${escapeHtml(c.companyName)}</td>
            <td><i class="fas fa-flag me-1"></i>${escapeHtml(c.country)}</td>
            <td><a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a></td>
            <td><span class="status-badge status-active">Active</span></td>
            <td><div class="table-actions">
                <button class="action-btn edit" data-edit-client="${c.id}" title="Edit"><i class="fas fa-pen-to-square"></i></button>
                <button class="action-btn delete" data-delete-client="${c.id}" title="Delete"><i class="fas fa-trash-can"></i></button>
            </div></td>
        </tr>`
        )
        .join('');

    tbody.querySelectorAll('[data-edit-client]').forEach(btn => {
        btn.addEventListener('click', () => {
            const c = clientMap.get(parseInt(btn.dataset.editClient, 10));
            if (c) editClient(c);
        });
    });
    tbody.querySelectorAll('[data-delete-client]').forEach(btn => {
        btn.addEventListener('click', () => deleteClient(parseInt(btn.dataset.deleteClient, 10)));
    });
}

// ——— Shipments ———
function hasActiveShipmentFilters() {
    return Boolean(
        document.getElementById('shipmentSearch')?.value.trim() ||
            document.getElementById('shipmentStatusFilter')?.value
    );
}

function isShipmentsClientMode() {
    return hasActiveShipmentFilters();
}

async function refreshShipmentsCache() {
    try {
        const res = await apiFetch(`${API_BASE}/shipments/all`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        allShipments = await res.json();
        renderDashboardOverview();
    } catch (error) {
        console.warn('Shipments cache refresh failed', error);
    }
}

function shipmentMatchesQuery(s, q) {
    const idLabel = `shp-${String(s.id).padStart(3, '0')}`;
    const haystack = [
        idLabel,
        String(s.id),
        resolveProductName(s.productId),
        resolveClientName(s.clientId),
        s.status,
        s.shipmentDate,
    ]
        .join(' ')
        .toLowerCase();
    return haystack.includes(q);
}

function sortShipmentsList(list) {
    const [field, dir] = (shipmentsSort || 'id,asc').split(',');
    const mult = dir?.toLowerCase() === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
        if (field === 'shipmentDate') {
            return mult * String(a.shipmentDate || '').localeCompare(String(b.shipmentDate || ''));
        }
        if (field === 'status') return mult * String(a.status || '').localeCompare(String(b.status || ''));
        return mult * ((Number(a.id) || 0) - (Number(b.id) || 0));
    });
}

function updateShipmentsCountLabel(listLength, filtered) {
    const countEl = document.getElementById('shipmentsCount');
    if (!countEl) return;
    if (!listLength) {
        countEl.textContent = '0 shipments';
        return;
    }
    const label = filtered ? 'matching' : 'total';
    countEl.textContent = `${listLength} ${label} shipment${listLength === 1 ? '' : 's'}`;
}

function displayShipmentsPageClient() {
    const list = sortShipmentsList(shipmentsFilteredList ?? []);
    if (!list.length) {
        renderEmptyTable(
            'shipmentsBody',
            hasActiveShipmentFilters() && allShipments.length > 0 ? 'shipmentsFilter' : 'shipments'
        );
        setShipmentsPaginationControls(0, 1, true);
        updateShipmentsCountLabel(0, hasActiveShipmentFilters());
        return;
    }
    const totalPages = Math.max(1, Math.ceil(list.length / shipmentsSize));
    if (shipmentsPage >= totalPages) shipmentsPage = totalPages - 1;
    shipmentsTotalPages = totalPages;
    const start = shipmentsPage * shipmentsSize;
    const pageItems = list.slice(start, start + shipmentsSize);
    renderShipmentsTable(pageItems);
    setShipmentsPaginationControls(shipmentsPage, totalPages, shipmentsPage >= totalPages - 1);
    updateShipmentsCountLabel(list.length, true);
}

async function applyShipmentFilters() {
    shipmentsPage = 0;
    const q = document.getElementById('shipmentSearch')?.value.trim().toLowerCase() || '';
    const status = document.getElementById('shipmentStatusFilter')?.value || '';

    if (!q && !status) {
        shipmentsFilteredList = null;
        loadShipments(0);
        return;
    }

    if (!allShipments.length) await refreshShipmentsCache();

    let list = allShipments;
    if (status) list = list.filter(s => s.status === status);
    if (q) list = list.filter(s => shipmentMatchesQuery(s, q));

    shipmentsFilteredList = list;
    displayShipmentsPageClient();
}

async function loadShipments(page = shipmentsPage, size = shipmentsSize, sort = shipmentsSort) {
    if (isShipmentsClientMode()) return;
    try {
        showSkeleton('shipmentsBody');
        const res = await apiFetch(`${API_BASE}/shipments?page=${page}&size=${size}&sort=${encodeURIComponent(sort)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const pageData = normalizePageResponse(data);
        shipmentsTotalPages = pageData.totalPages;
        shipmentsPage = pageData.number;

        renderShipmentsTable(pageData.content);
        setShipmentsPaginationControls(pageData.number, pageData.totalPages, pageData.last);
        updateShipmentsCountLabel(pageData.totalElements, false);
        refreshShipmentsCache();
    } catch (error) {
        console.error('Error loading shipments:', error);
        showEmptyForTab('shipments');
    }
}

async function reloadShipmentsAfterMutation() {
    await refreshShipmentsCache();
    await loadShipmentStats();
    if (hasActiveShipmentFilters()) {
        await applyShipmentFilters();
        if (shipmentsFilteredList && shipmentsPage >= Math.ceil(shipmentsFilteredList.length / shipmentsSize)) {
            shipmentsPage = Math.max(0, Math.ceil(shipmentsFilteredList.length / shipmentsSize) - 1);
            displayShipmentsPageClient();
        }
    } else {
        shipmentsFilteredList = null;
        loadShipments(shipmentsPage);
    }
}

async function loadShipmentStats() {
    try {
        const res = await apiFetch(`${API_BASE}/shipments/stats`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const stats = await res.json();
        applyShipmentStats(stats);
    } catch (error) {
        console.warn('Shipment stats failed', error);
    }
}

function applyShipmentStats(stats) {
    animateCounter(document.getElementById('totalShipments'), stats.totalShipments ?? 0);
    animateCounter(document.getElementById('pendingShipments'), stats.pendingShipments ?? 0);
    animateCounter(document.getElementById('transitShipments'), stats.transitShipments ?? 0);
    animateCounter(document.getElementById('deliveredShipments'), stats.deliveredShipments ?? 0);
}

function resolveProductName(id) {
    return productMap.get(id)?.name || `Product #${id}`;
}

function resolveClientName(id) {
    return clientMap.get(id)?.name || `Client #${id}`;
}

function renderShipmentsTable(shipments) {
    const tbody = document.getElementById('shipmentsBody');
    if (!shipments?.length) {
        const key = hasActiveShipmentFilters() && allShipments.length > 0 ? 'shipmentsFilter' : 'shipments';
        renderEmptyTable('shipmentsBody', key);
        return;
    }
    const shipmentCache = new Map(shipments.map(s => [s.id, s]));

    tbody.innerHTML = shipments
        .map(
            s => `
        <tr class="row-animate">
            <td><span class="fw-bold">SHP-${String(s.id).padStart(3, '0')}</span></td>
            <td>${escapeHtml(resolveProductName(s.productId))}</td>
            <td>${escapeHtml(resolveClientName(s.clientId))}</td>
            <td><i class="fas fa-calendar me-1"></i>${formatShipmentDate(s.shipmentDate)}</td>
            <td><span class="status-badge ${getStatusClass(s.status)}">${escapeHtml(s.status)}</span></td>
            <td><div class="table-actions">
                <button class="action-btn edit" data-edit-shipment="${s.id}" title="Edit"><i class="fas fa-pen-to-square"></i></button>
                <button class="action-btn delete" data-delete-shipment="${s.id}" title="Delete"><i class="fas fa-trash-can"></i></button>
            </div></td>
        </tr>`
        )
        .join('');

    tbody.querySelectorAll('[data-edit-shipment]').forEach(btn => {
        btn.addEventListener('click', () => {
            const s = shipmentCache.get(parseInt(btn.dataset.editShipment, 10));
            if (s) editShipment(s);
        });
    });
    tbody.querySelectorAll('[data-delete-shipment]').forEach(btn => {
        btn.addEventListener('click', () => deleteShipment(parseInt(btn.dataset.deleteShipment, 10)));
    });
}

function updatePagination(type, data) {
    const pageData = normalizePageResponse(data);
    const page = pageData.number;
    const total = pageData.totalPages;
    const onLastPage = pageData.last || page >= total - 1;

    if (type === 'products') {
        document.getElementById('productsPageInfo').textContent = `Page ${page + 1} of ${total}`;
        document.getElementById('prevProducts').disabled = page <= 0;
        document.getElementById('nextProducts').disabled = onLastPage;
    }
}

// ——— CRUD: Products ———
function resetProductForm() {
    clearProductForm();
    document.getElementById('productModalTitle').textContent = 'Add Product';
}

document.getElementById('saveProduct')?.addEventListener('click', async () => {
    const form = document.getElementById('productForm');
    if (!form.reportValidity()) return;

    const id = document.getElementById('productId').value;
    const priceVal = parseFloat(document.getElementById('productPrice').value);
    const qtyVal = parseInt(document.getElementById('productQuantity').value, 10);

    if (!Number.isFinite(priceVal) || !Number.isFinite(qtyVal)) {
        showAlert('Enter valid numbers for price and quantity.', 'warning');
        return;
    }

    const payload = {
        name: document.getElementById('productName').value.trim(),
        category: document.getElementById('productCategory').value.trim(),
        price: priceVal,
        quantity: qtyVal,
        destinationCountry: document.getElementById('productDestination').value.trim(),
    };

    const isUpdate = Boolean(id);
    const method = isUpdate ? 'PUT' : 'POST';
    const url = isUpdate ? `${API_BASE}/products/${id}` : `${API_BASE}/products`;

    try {
        const res = await apiFetch(url, { method, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to save product.'));
        closeModal('productModal');
        clearProductForm();
        await reloadProductsAfterMutation();
        showAlert(isUpdate ? 'Product updated.' : 'Product added.', 'success');
    } catch (e) {
        console.error(e);
        showAlert(e.message || 'Failed to save product.', 'danger');
    }
});

function editProduct(p) {
    document.getElementById('productId').value = p.id || '';
    document.getElementById('productName').value = p.name;
    document.getElementById('productCategory').value = p.category;
    document.getElementById('productPrice').value = p.price;
    document.getElementById('productQuantity').value = p.quantity;
    document.getElementById('productDestination').value = p.destinationCountry;
    document.getElementById('productModalTitle').textContent = 'Edit Product';
    openModal('productModal');
}

function deleteProduct(id) {
    confirmAction('Delete this product permanently?', async () => {
        try {
            const res = await apiFetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error();
            await reloadProductsAfterMutation();
            showAlert('Product deleted.', 'success');
        } catch {
            showAlert('Failed to delete product.', 'danger');
        }
    });
}

function clearProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
}

// ——— CRUD: Clients ———
document.getElementById('saveClient')?.addEventListener('click', async () => {
    const form = document.getElementById('clientForm');
    if (!form.reportValidity()) return;

    const id = document.getElementById('clientId').value;
    const payload = {
        name: document.getElementById('clientName').value.trim(),
        companyName: document.getElementById('clientCompany').value.trim(),
        email: document.getElementById('clientEmail').value.trim(),
        country: document.getElementById('clientCountry').value.trim(),
    };
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/clients/${id}` : `${API_BASE}/clients`;
    try {
        const res = await apiFetch(url, { method, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to save client.'));
        closeModal('clientModal');
        clearClientForm();
        await loadClients();
        await refreshCaches();
        showAlert(id ? 'Client updated.' : 'Client added.', 'success');
    } catch (e) {
        showAlert(e.message || 'Failed to save client.', 'danger');
    }
});

function editClient(c) {
    document.getElementById('clientId').value = c.id || '';
    document.getElementById('clientName').value = c.name;
    document.getElementById('clientCompany').value = c.companyName;
    document.getElementById('clientEmail').value = c.email;
    document.getElementById('clientCountry').value = c.country;
    document.getElementById('clientModalTitle').textContent = 'Edit Client';
    openModal('clientModal');
}

function deleteClient(id) {
    confirmAction('Delete this client permanently?', async () => {
        try {
            const res = await apiFetch(`${API_BASE}/clients/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error();
            loadClients();
            await refreshCaches();
            showAlert('Client deleted.', 'success');
        } catch {
            showAlert('Failed to delete client.', 'danger');
        }
    });
}

function clearClientForm() {
    document.getElementById('clientForm').reset();
    document.getElementById('clientId').value = '';
    document.getElementById('clientModalTitle').textContent = 'Add Client';
}

// ——— CRUD: Shipments ———
document.getElementById('saveShipment')?.addEventListener('click', async () => {
    const form = document.getElementById('shipmentForm');
    if (!form.reportValidity()) return;

    const id = document.getElementById('shipmentId').value;
    const productId = parseInt(document.getElementById('shipmentProduct').value, 10);
    const clientId = parseInt(document.getElementById('shipmentClient').value, 10);
    if (!Number.isFinite(productId) || !Number.isFinite(clientId)) {
        showAlert('Please select both a product and a client.', 'warning');
        return;
    }

    const payload = {
        productId,
        clientId,
        shipmentDate: document.getElementById('shipmentDate').value,
        status: document.getElementById('shipmentStatus').value,
    };
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/shipments/${id}` : `${API_BASE}/shipments`;
    try {
        const res = await apiFetch(url, { method, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to save shipment.'));
        closeModal('shipmentModal');
        clearShipmentForm();
        await reloadShipmentsAfterMutation();
        showAlert(id ? 'Shipment updated.' : 'Shipment added.', 'success');
    } catch (e) {
        showAlert(e.message || 'Failed to save shipment.', 'danger');
    }
});

function editShipment(s) {
    populateShipmentDropdowns().then(() => {
        document.getElementById('shipmentId').value = s.id || '';
        document.getElementById('shipmentProduct').value = s.productId;
        document.getElementById('shipmentClient').value = s.clientId;
        document.getElementById('shipmentDate').value = s.shipmentDate;
        document.getElementById('shipmentStatus').value = s.status;
        document.getElementById('shipmentModalTitle').textContent = 'Edit Shipment';
        openModal('shipmentModal');
    });
}

function deleteShipment(id) {
    confirmAction('Delete this shipment permanently?', async () => {
        try {
            const res = await apiFetch(`${API_BASE}/shipments/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error();
            await reloadShipmentsAfterMutation();
            showAlert('Shipment deleted.', 'success');
        } catch {
            showAlert('Failed to delete shipment.', 'danger');
        }
    });
}

function clearShipmentForm() {
    document.getElementById('shipmentForm').reset();
    document.getElementById('shipmentId').value = '';
    document.getElementById('shipmentModalTitle').textContent = 'Add Shipment';
}

async function refreshCaches() {
    try {
        const [pr, cr] = await Promise.all([
            apiFetch(`${API_BASE}/products`),
            apiFetch(`${API_BASE}/clients`)
        ]);
        if (pr.ok) {
            allProducts = await pr.json();
            productMap.clear();
            allProducts.forEach(p => productMap.set(p.id, p));
            updateCategoryFilterFromAll();
        }
        if (cr.ok) {
            allClients = await cr.json();
            clientMap.clear();
            allClients.forEach(c => clientMap.set(c.id, c));
            updateClientCountryFilter();
        }
    } catch (e) {
        console.warn('Cache refresh failed', e);
    }
    renderDashboardOverview();
}

function renderDashboardOverview() {
    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = Number(value || 0).toLocaleString('en-IN');
    };
    const lowStockThreshold = 10;
    const statusCounts = { Pending: 0, 'In Transit': 0, Delivered: 0 };
    allShipments.forEach(shipment => {
        const status = String(shipment.status || 'Pending');
        statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    setText('overviewProducts', allProducts.length);
    setText('overviewClients', allClients.length);
    setText('overviewShipments', allShipments.length);
    setText('overviewStock', allProducts.reduce((sum, product) => sum + (Number(product.quantity) || 0), 0));
    setText('overviewLowStock', allProducts.filter(product => (Number(product.quantity) || 0) <= lowStockThreshold).length);
    setText('overviewPending', statusCounts.Pending || 0);

    const chart = document.getElementById('overviewShipmentChart');
    if (chart) {
        const total = allShipments.length;
        chart.innerHTML = total
            ? Object.entries(statusCounts).map(([status, count]) => {
                const width = Math.round(count / total * 100);
                const color = status === 'Delivered' ? 'bg-emerald-500' : status === 'In Transit' ? 'bg-sky-500' : 'bg-amber-500';
                return `<div><div class="mb-1.5 flex justify-between text-sm"><span class="text-slate-600">${escapeHtml(status)}</span><strong class="text-slate-800">${count}</strong></div><div class="h-2 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full ${color}" style="width:${width}%"></div></div></div>`;
            }).join('')
            : '<p class="text-sm text-slate-500">No shipment records yet.</p>';
    }

    const recent = document.getElementById('overviewRecentShipments');
    const latest = [...allShipments].sort((a, b) =>
        String(b.shipmentDate || '').localeCompare(String(a.shipmentDate || '')) || Number(b.id) - Number(a.id)
    ).slice(0, 5);
    if (recent) {
        recent.innerHTML = latest.length
            ? latest.map(shipment => `<tr class="border-b border-slate-50"><td class="py-3 pr-3 font-semibold text-slate-800">SHP-${String(shipment.id).padStart(3, '0')}</td><td class="py-3 pr-3 text-slate-600">${escapeHtml(resolveClientName(shipment.clientId))}</td><td class="py-3 text-slate-600">${escapeHtml(shipment.status || 'Pending')}</td></tr>`).join('')
            : '<tr><td colspan="3" class="py-4 text-slate-500">No shipment activity yet.</td></tr>';
    }

    const lowStock = [...allProducts]
        .filter(product => (Number(product.quantity) || 0) <= lowStockThreshold)
        .sort((a, b) => (Number(a.quantity) || 0) - (Number(b.quantity) || 0))
        .slice(0, 5);
    const lowStockList = document.getElementById('overviewLowStockList');
    if (lowStockList) {
        lowStockList.innerHTML = lowStock.length
            ? lowStock.map(product => `<div class="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-3 py-2.5"><span class="min-w-0 truncate text-sm font-medium text-slate-700">${escapeHtml(product.name)}</span><span class="shrink-0 text-xs font-semibold text-amber-700">${Number(product.quantity) || 0} left</span></div>`).join('')
            : '<p class="text-sm text-slate-500">No products are at or below the 10 unit alert threshold.</p>';
    }

    const activity = document.getElementById('overviewRecentActivity');
    if (activity) {
        activity.innerHTML = latest.length
            ? latest.map(shipment => `<div class="flex items-start gap-3 border-b border-slate-100 pb-3 last:border-0"><span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><i class="fas fa-truck-fast" aria-hidden="true"></i></span><div class="min-w-0"><p class="text-sm font-medium text-slate-800">Shipment SHP-${String(shipment.id).padStart(3, '0')} · ${escapeHtml(shipment.status || 'Pending')}</p><p class="text-xs text-slate-500">${escapeHtml(resolveClientName(shipment.clientId))}${shipment.shipmentDate ? ` · ${formatShipmentDate(shipment.shipmentDate)}` : ''}</p></div></div>`).join('')
            : '<p class="text-sm text-slate-500">No shipment activity is recorded yet.</p>';
    }
}

async function populateShipmentDropdowns() {
    await refreshCaches();
    const prodSelect = document.getElementById('shipmentProduct');
    const clientSelect = document.getElementById('shipmentClient');
    if (prodSelect) {
        prodSelect.innerHTML =
            '<option value="">Select a product</option>' +
            allProducts.map(p => `<option value="${p.id}">${escapeHtml(p.name)} (#${p.id})</option>`).join('');
    }
    if (clientSelect) {
        clientSelect.innerHTML =
            '<option value="">Select a client</option>' +
            allClients.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (#${c.id})</option>`).join('');
    }
}

// ——— Event bindings ———
const debouncedProductSearch = debounce(q => {
    productsFilteredList = null;
    productsPage = 0;
    loadProducts(0, productsSize, productsSort, q);
}, 400);

document.getElementById('productSearch')?.addEventListener('input', e => {
    debouncedProductSearch(e.target.value.trim());
});

const debouncedClientSearch = debounce(() => {
    applyClientFilters();
}, 400);

document.getElementById('clientSearch')?.addEventListener('input', () => {
    debouncedClientSearch();
});

document.getElementById('clientCountryFilter')?.addEventListener('change', () => {
    applyClientFilters();
});

const debouncedShipmentSearch = debounce(() => {
    applyShipmentFilters();
}, 400);

document.getElementById('shipmentSearch')?.addEventListener('input', () => {
    debouncedShipmentSearch();
});

document.getElementById('shipmentStatusFilter')?.addEventListener('change', () => {
    applyShipmentFilters();
});

document.getElementById('prevClients')?.addEventListener('click', () => {
    if (clientsPage > 0) {
        clientsPage -= 1;
        displayClientsPage();
    }
});

document.getElementById('nextClients')?.addEventListener('click', () => {
    const list = getClientsListForView();
    const totalPages = Math.ceil(list.length / clientsSize) || 1;
    if (clientsPage < totalPages - 1) {
        clientsPage += 1;
        displayClientsPage();
    }
});

document.getElementById('productSort')?.addEventListener('change', e => {
    productsSort = e.target.value;
    productsPage = 0;
    if (isProductsClientMode()) {
        displayProductsPageClient();
    } else {
        loadProducts(0, productsSize, productsSort, document.getElementById('productSearch')?.value.trim() || '');
    }
});

document.getElementById('filterBtn')?.addEventListener('click', () => {
    applyCategoryFilter();
});

document.getElementById('prevProducts')?.addEventListener('click', () => {
    if (productsPage <= 0) return;
    if (isProductsClientMode()) {
        productsPage -= 1;
        displayProductsPageClient();
        return;
    }
    loadProducts(productsPage - 1, productsSize, productsSort, document.getElementById('productSearch')?.value.trim() || '');
});

document.getElementById('nextProducts')?.addEventListener('click', () => {
    if (isProductsClientMode()) {
        if (productsPage < productsTotalPages - 1) {
            productsPage += 1;
            displayProductsPageClient();
        }
        return;
    }
    if (productsPage < productsTotalPages - 1) {
        loadProducts(productsPage + 1, productsSize, productsSort, document.getElementById('productSearch')?.value.trim() || '');
    }
});

document.getElementById('prevShipments')?.addEventListener('click', () => {
    if (shipmentsPage <= 0) return;
    if (isShipmentsClientMode()) {
        shipmentsPage -= 1;
        displayShipmentsPageClient();
        return;
    }
    loadShipments(shipmentsPage - 1);
});

document.getElementById('nextShipments')?.addEventListener('click', () => {
    const nextBtn = document.getElementById('nextShipments');
    if (nextBtn?.disabled) return;
    if (isShipmentsClientMode()) {
        if (shipmentsPage < shipmentsTotalPages - 1) {
            shipmentsPage += 1;
            displayShipmentsPageClient();
        }
        return;
    }
    if (shipmentsPage < shipmentsTotalPages - 1) loadShipments(shipmentsPage + 1);
});

document.getElementById('refreshAll')?.addEventListener('click', async () => {
    const btn = document.getElementById('refreshAll');
    btn?.classList.add('loading');
    await refreshCaches();
    await loadProductStats();
    if (isProductsClientMode()) {
        const cat = document.getElementById('categoryFilter')?.value || '';
        productsFilteredList = cat
            ? allProducts.filter(p => String(p.category || '').toLowerCase() === cat.toLowerCase())
            : null;
        if (productsFilteredList) displayProductsPageClient();
        else loadProducts(productsPage, productsSize, productsSort, document.getElementById('productSearch')?.value.trim() || '');
    } else {
        await loadProducts(productsPage, productsSize, productsSort, document.getElementById('productSearch')?.value.trim() || '');
    }
    await refreshShipmentsCache();
    if (hasActiveShipmentFilters()) {
        await applyShipmentFilters();
    } else {
        shipmentsFilteredList = null;
        await loadShipments(shipmentsPage);
    }
    await Promise.all([loadClients(), loadShipmentStats()]);
    showAlert('Data refreshed.', 'info');
    btn?.classList.remove('loading');
});

document.getElementById('exportCsvBtn')?.addEventListener('click', async () => {
    try {
        const response = await apiFetch(`${API_BASE}/exports/${currentSection}.csv`);
        if (!response.ok) {
            showAlert('CSV export failed.', 'danger');
            return;
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${currentSection}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showAlert(`Exported ${currentSection}.csv`, 'success');
    } catch {
        showAlert('CSV export failed.', 'danger');
    }
});

document.getElementById('exportPdfBtn')?.addEventListener('click', () => {
    const previousTitle = document.title;
    const sectionName = SECTION_LABELS[currentSection] || 'Dashboard';
    document.title = `TradeX - ${sectionName} report`;
    window.addEventListener('afterprint', () => {
        document.title = previousTitle;
    }, { once: true });
    window.print();
});

// ——— Init ———
document.addEventListener('DOMContentLoaded', async () => {
    const verifiedUser = await window.tradeXAuthCheck;
    if (!verifiedUser) return;
    document.body.classList.remove('auth-pending');
    document.querySelector('.auth-gate-message')?.remove();
    Auth.applyUserToDashboard();
    Auth.initUserMenu();
    initModals();
    initNavigation();
    initQuickFind();
    initPrimaryAction();
    switchSection(getSectionFromLocation());
    await refreshCaches();
    await refreshShipmentsCache();
    await Promise.all([loadProductStats(), loadProducts(), loadClients(), loadShipmentStats(), loadShipments()]);
    populateShipmentDropdowns();
});
