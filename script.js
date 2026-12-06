// ===== NetFuse Platforms and Software - Main Script =====

(function () {
    'use strict';

    // ===== Constants & Defaults =====
    const STORAGE_KEY = 'netfuse_data';
    const DEFAULT_PASSWORD = 'netfuse2024';

    const DEFAULT_DATA = {
        password: DEFAULT_PASSWORD,
        tagline: 'Innovating Today, Empowering Tomorrow',
        heroDesc: 'Your trusted partner for digital platforms and innovative software solutions that drive smart development and digital transformation.',
        aboutText: 'NetFuse Platforms and Software is dedicated to providing cutting-edge digital platforms and software solutions that enable smart development. We bridge the gap between technology and accessibility by offering reliable channels for software distribution, APK publishing, and file sharing.',
        downloads: [
            {
                id: 'demo1',
                title: 'NetFuse Demo App',
                category: 'apk',
                description: 'Sample Android application demonstrating NetFuse platform capabilities. Replace this with your real APK.',
                url: '#',
                version: '1.0.0',
                size: '12 MB',
                date: new Date().toISOString()
            },
            {
                id: 'demo2',
                title: 'Sample Software Package',
                category: 'software',
                description: 'Example software package for demonstration. Upload your real files via the Admin panel.',
                url: '#',
                version: '2.1',
                size: '45 MB',
                date: new Date().toISOString()
            }
        ]
    };

    // ===== State =====
    let data = loadData();
    let isAdmin = false;
    let currentFilter = 'all';

    // ===== DOM Elements =====
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const adminBtn = document.getElementById('adminBtn');
    const adminModal = document.getElementById('adminModal');
    const closeAdmin = document.getElementById('closeAdmin');
    const adminLoginView = document.getElementById('adminLoginView');
    const adminPanelView = document.getElementById('adminPanelView');
    const adminLoginForm = document.getElementById('adminLoginForm');
    const addDownloadForm = document.getElementById('addDownloadForm');
    const editContentForm = document.getElementById('editContentForm');
    const changePasswordForm = document.getElementById('changePasswordForm');
    const downloadsGrid = document.getElementById('downloadsGrid');
    const emptyState = document.getElementById('emptyState');
    const toast = document.getElementById('toast');
    const contactForm = document.getElementById('contactForm');
    const yearEl = document.getElementById('year');

    // ===== Initialization =====
    function init() {
        if (yearEl) yearEl.textContent = new Date().getFullYear();
        applyContent();
        renderDownloads();
        setupEventListeners();
        updateStats();
    }

    // ===== Data Management =====
    function loadData() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                // Merge with defaults to ensure all keys exist
                return { ...DEFAULT_DATA, ...parsed, downloads: parsed.downloads || DEFAULT_DATA.downloads };
            }
        } catch (e) {
            console.warn('Failed to load data, using defaults.');
        }
        return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }

    function saveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            showToast('Failed to save data. Storage may be full.', 'error');
        }
    }

    // ===== Content Application =====
    function applyContent() {
        const taglineEl = document.getElementById('tagline');
        const heroDescEl = document.getElementById('heroDesc');
        const aboutTextEl = document.getElementById('aboutText');

        if (taglineEl) taglineEl.textContent = data.tagline;
        if (heroDescEl) heroDescEl.textContent = data.heroDesc;
        if (aboutTextEl) aboutTextEl.textContent = data.aboutText;

        // Pre-fill admin content form if open
        const editTagline = document.getElementById('editTagline');
        const editHeroDesc = document.getElementById('editHeroDesc');
        const editAbout = document.getElementById('editAbout');
        if (editTagline) editTagline.value = data.tagline;
        if (editHeroDesc) editHeroDesc.value = data.heroDesc;
        if (editAbout) editAbout.value = data.aboutText;
    }

    // ===== Downloads Rendering =====
    function renderDownloads() {
        if (!downloadsGrid) return;

        const filtered = currentFilter === 'all'
            ? data.downloads
            : data.downloads.filter(d => d.category === currentFilter);

        if (filtered.length === 0) {
            downloadsGrid.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        downloadsGrid.innerHTML = filtered.map(item => `
            <div class="download-card" data-category="${item.category}">
                <span class="download-badge badge-${item.category}">${item.category === 'apk' ? 'APK' : item.category === 'software' ? 'Software' : 'File'}</span>
                <h3>${escapeHtml(item.title)}</h3>
                <p class="desc">${escapeHtml(item.description || 'No description provided.')}</p>
                <div class="download-meta">
                    ${item.version ? `<span>v${escapeHtml(item.version)}</span>` : ''}
                    ${item.size ? `<span>${escapeHtml(item.size)}</span>` : ''}
                </div>
                <a href="${escapeAttr(item.url)}" class="btn btn-primary" ${item.url === '#' ? 'onclick="event.preventDefault(); showToast(\'This is a demo item. Add real download links via Admin.\', \'error\');"' : 'target="_blank" rel="noopener"'} download>
                    Download
                </a>
            </div>
        `).join('');

        updateStats();
    }

    function updateStats() {
        const statEl = document.getElementById('statDownloads');
        if (statEl) statEl.textContent = data.downloads.length;
    }

    function renderAdminDownloads() {
        const list = document.getElementById('adminDownloadsList');
        if (!list) return;

        if (data.downloads.length === 0) {
            list.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No downloads yet. Add one above.</p>';
            return;
        }

        list.innerHTML = data.downloads.map(item => `
            <div class="admin-item">
                <div class="admin-item-info">
                    <h4>${escapeHtml(item.title)}</h4>
                    <span>${item.category.toUpperCase()} ${item.version ? '• v' + escapeHtml(item.version) : ''} ${item.size ? '• ' + escapeHtml(item.size) : ''}</span>
                </div>
                <div class="admin-item-actions">
                    <button class="btn btn-sm btn-secondary" onclick="window._editDownload('${item.id}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="window._deleteDownload('${item.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    // ===== Event Listeners =====
    function setupEventListeners() {
        // Navbar scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // Mobile nav toggle
        if (navToggle) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('open');
            });
        }

        // Close mobile menu on link click
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
            });
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderDownloads();
            });
        });

        // Admin open
        if (adminBtn) {
            adminBtn.addEventListener('click', (e) => {
                e.preventDefault();
                openAdmin();
            });
        }

        // Admin close
        if (closeAdmin) {
            closeAdmin.addEventListener('click', closeAdminModal);
        }
        adminModal.querySelector('.modal-overlay').addEventListener('click', closeAdminModal);

        // Admin login
        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const pwd = document.getElementById('adminPassword').value;
                if (pwd === data.password) {
                    isAdmin = true;
                    adminLoginView.style.display = 'none';
                    adminPanelView.style.display = 'block';
                    renderAdminDownloads();
                    applyContent(); // fill content form
                    showToast('Welcome, Admin!', 'success');
                } else {
                    showToast('Incorrect password.', 'error');
                }
            });
        }

        // Admin tabs
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
            });
        });

        // Add download
        if (addDownloadForm) {
            addDownloadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newItem = {
                    id: 'dl_' + Date.now(),
                    title: document.getElementById('dlTitle').value.trim(),
                    category: document.getElementById('dlCategory').value,
                    description: document.getElementById('dlDesc').value.trim(),
                    url: document.getElementById('dlUrl').value.trim(),
                    version: document.getElementById('dlVersion').value.trim(),
                    size: document.getElementById('dlSize').value.trim(),
                    date: new Date().toISOString()
                };
                data.downloads.unshift(newItem);
                saveData();
                renderDownloads();
                renderAdminDownloads();
                addDownloadForm.reset();
                showToast('Download added successfully!', 'success');
            });
        }

        // Edit content
        if (editContentForm) {
            editContentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                data.tagline = document.getElementById('editTagline').value.trim() || data.tagline;
                data.heroDesc = document.getElementById('editHeroDesc').value.trim() || data.heroDesc;
                data.aboutText = document.getElementById('editAbout').value.trim() || data.aboutText;
                saveData();
                applyContent();
                showToast('Content updated!', 'success');
            });
        }

        // Change password
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newPwd = document.getElementById('newPassword').value;
                const confirm = document.getElementById('confirmPassword').value;
                if (newPwd !== confirm) {
                    showToast('Passwords do not match.', 'error');
                    return;
                }
                if (newPwd.length < 6) {
                    showToast('Password must be at least 6 characters.', 'error');
                    return;
                }
                data.password = newPwd;
                saveData();
                changePasswordForm.reset();
                showToast('Password updated successfully!', 'success');
            });
        }

        // Export data
        document.getElementById('exportData')?.addEventListener('click', () => {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'netfuse-data-backup.json';
            a.click();
            URL.revokeObjectURL(url);
            showToast('Data exported!', 'success');
        });

        // Reset data
        document.getElementById('resetData')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset ALL data to defaults? This cannot be undone.')) {
                data = JSON.parse(JSON.stringify(DEFAULT_DATA));
                saveData();
                applyContent();
                renderDownloads();
                renderAdminDownloads();
                showToast('Data reset to defaults.', 'success');
            }
        });

        // Logout
        document.getElementById('logoutAdmin')?.addEventListener('click', () => {
            isAdmin = false;
            adminPanelView.style.display = 'none';
            adminLoginView.style.display = 'block';
            document.getElementById('adminPassword').value = '';
            closeAdminModal();
            showToast('Logged out.', 'success');
        });

        // Contact form
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('name').value;
                const email = document.getElementById('email').value;
                const message = document.getElementById('message').value;
                // Open mailto as fallback since no backend
                const subject = encodeURIComponent('NetFuse Contact from ' + name);
                const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
                window.location.href = `mailto:gnetfuse@gmail.com?subject=${subject}&body=${body}`;
                showToast('Opening your email client...', 'success');
                contactForm.reset();
            });
        }

        // Escape key closes modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && adminModal.classList.contains('active')) {
                closeAdminModal();
            }
        });
    }

    // ===== Admin Helpers (exposed globally for inline onclick) =====
    window._deleteDownload = function (id) {
        if (!confirm('Delete this download item?')) return;
        data.downloads = data.downloads.filter(d => d.id !== id);
        saveData();
        renderDownloads();
        renderAdminDownloads();
        showToast('Download deleted.', 'success');
    };

    window._editDownload = function (id) {
        const item = data.downloads.find(d => d.id === id);
        if (!item) return;
        document.getElementById('dlTitle').value = item.title;
        document.getElementById('dlCategory').value = item.category;
        document.getElementById('dlDesc').value = item.description || '';
        document.getElementById('dlUrl').value = item.url;
        document.getElementById('dlVersion').value = item.version || '';
        document.getElementById('dlSize').value = item.size || '';
        // Remove old and let user re-add (simple approach)
        data.downloads = data.downloads.filter(d => d.id !== id);
        saveData();
        renderAdminDownloads();
        // Switch to downloads tab
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
        document.querySelector('[data-tab="downloads"]').classList.add('active');
        document.getElementById('tab-downloads').classList.add('active');
        showToast('Item loaded into form. Edit and click Add to save.', 'success');
        document.getElementById('dlTitle').focus();
    };

    // ===== UI Helpers =====
    function openAdmin() {
        adminModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (!isAdmin) {
            adminLoginView.style.display = 'block';
            adminPanelView.style.display = 'none';
        }
    }

    function closeAdminModal() {
        adminModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    function showToast(message, type = '') {
        toast.textContent = message;
        toast.className = 'toast show' + (type ? ' ' + type : '');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3500);
    }

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function escapeAttr(str) {
        if (!str) return '';
        return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // ===== Start =====
    init();
})();
