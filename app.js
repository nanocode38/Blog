/* ============================================================
   Blog App - Main Application Logic
   ============================================================ */

(function () {
    'use strict';

    // ---- State ----
    const state = {
        posts: [],
        categories: [],
        currentView: 'home',
        currentPost: null,
        selectedCategory: '',
        selectedTag: '',
        searchQuery: '',
    };

    // ---- Config ----
    const TYPING_TEXT = "Nanocode38's Blog";
    const TYPING_SPEED = 80;

    // ============================================================
    // Initialization
    // ============================================================
    function init() {
        loadData();
        setupMarked();
        setupRouting();
        setupScrollEffects();
        setupMobileNav();
        renderAll();
        startTypingEffect();
    }

    // ============================================================
    // Data Loading
    // ============================================================
    function loadData() {
        if (window.__BLOG_DATA__) {
            state.posts = window.__BLOG_DATA__.posts || [];
            state.categories = window.__BLOG_DATA__.categories || [];
        } else {
            console.warn('Blog data not found. Run "python build.py" first.');
            state.posts = [];
            state.categories = [];
        }
    }

    // ============================================================
    // Marked.js Configuration
    // ============================================================
    function setupMarked() {
        if (typeof marked === 'undefined') return;
        marked.setOptions({
            highlight: function (code, lang) {
                if (typeof hljs !== 'undefined' && lang && hljs.getLanguage(lang)) {
                    try { return hljs.highlight(code, { language: lang }).value; }
                    catch (e) { }
                }
                if (typeof hljs !== 'undefined') {
                    try { return hljs.highlightAuto(code).value; }
                    catch (e) { }
                }
                return code;
            },
            breaks: true,
            gfm: true,
        });
    }

    // ============================================================
    // Routing (Hash-based)
    // ============================================================
    function setupRouting() {
        window.addEventListener('hashchange', handleRoute);
        handleRoute();
    }

    function handleRoute() {
        const hash = location.hash.slice(1) || '/';

        if (hash.startsWith('/post/')) {
            const idx = parseInt(hash.replace('/post/', ''));
            if (!isNaN(idx) && idx >= 0 && idx < state.posts.length) {
                showView('post');
                state.currentPost = idx;
                renderPost(idx);
            } else {
                showView('home');
                renderHome();
            }
        } else if (hash === '/categories') {
            showView('categories');
            renderCategoriesView();
        } else if (hash.startsWith('/category/')) {
            const cat = decodeURIComponent(hash.replace('/category/', ''));
            state.selectedCategory = cat;
            state.selectedTag = '';
            showView('home');
            renderHome();
            updateSidebarActive();
        } else {
            showView('home');
            state.selectedCategory = '';
            state.selectedTag = '';
            renderHome();
            updateSidebarActive();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function navigate(path) {
        location.hash = path;
    }

    function showView(name) {
        state.currentView = name;
        document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
        const el = document.getElementById('view-' + name);
        if (el) {
            el.style.display = '';
            // Re-trigger animation
            el.style.animation = 'none';
            el.offsetHeight; // force reflow
            el.style.animation = '';
        }

        // Update nav active state
        document.querySelectorAll('.nav-link[data-view]').forEach(link => {
            link.classList.toggle('active', link.dataset.view === name);
        });
    }

    // ============================================================
    // Rendering
    // ============================================================
    function renderAll() {
        renderHome();
        updateStats();
    }

    function renderHome() {
        renderSidebar();
        renderPostList();
        updateStats();
    }

    // ---- Stats ----
    function updateStats() {
        const allTags = new Set();
        state.posts.forEach(p => (p.tags || []).forEach(t => allTags.add(t)));

        animateNumber('statPosts', state.posts.length);
        animateNumber('statCategories', countLeafCategories(state.categories));
        animateNumber('statTags', allTags.size);

        const footerCount = document.getElementById('footerPostCount');
        if (footerCount) footerCount.textContent = `${state.posts.length} articles`;
    }

    function countLeafCategories(cats) {
        let count = 0;
        function walk(nodes) {
            for (const n of nodes) {
                if (n.children && n.children.length > 0) {
                    walk(n.children);
                } else {
                    count++;
                }
            }
        }
        walk(cats);
        return count || cats.length;
    }

    function animateNumber(id, target) {
        const el = document.getElementById(id);
        if (!el) return;
        const start = parseInt(el.textContent) || 0;
        if (start === target) { el.textContent = target; return; }
        const duration = 600;
        const startTime = performance.now();

        function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(start + (target - start) * eased);
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // ---- Sidebar ----
    function renderSidebar() {
        renderCategoryTree();
        renderTagCloud();
        setupSearch();
    }

    function renderCategoryTree() {
        const container = document.getElementById('categoryTree');
        if (!container) return;

        let html = `<div class="cat-node">
            <div class="cat-label cat-all ${!state.selectedCategory ? 'active' : ''}"
                 onclick="app.selectCategory('')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                全部
                <span class="cat-count">${state.posts.length}</span>
            </div>
        </div>`;

        html += renderCategoryNodes(state.categories);
        container.innerHTML = html;
    }

    function renderCategoryNodes(nodes) {
        if (!nodes || nodes.length === 0) return '';
        let html = '';

        for (const node of nodes) {
            const count = getPostCount(node.path);
            const hasChildren = node.children && node.children.length > 0;
            const isActive = state.selectedCategory === node.path;
            const isExpanded = state.selectedCategory.startsWith(node.path);

            html += `<div class="cat-node">
                <div class="cat-label ${isActive ? 'active' : ''}"
                     onclick="app.selectCategory('${node.path}')">`;

            if (hasChildren) {
                html += `<span class="cat-toggle ${isExpanded ? 'expanded' : ''}"
                          onclick="event.stopPropagation(); app.toggleCategory(this)">▶</span>`;
            } else {
                html += `<span style="width:18px;display:inline-block"></span>`;
            }

            html += `<span>${formatCategoryName(node.name)}</span>
                    <span class="cat-count">${count}</span>
                </div>`;

            if (hasChildren) {
                html += `<div class="cat-children ${isExpanded ? 'expanded' : ''}">`;
                html += renderCategoryNodes(node.children);
                html += `</div>`;
            }

            html += `</div>`;
        }

        return html;
    }

    function getPostCount(categoryPath) {
        return state.posts.filter(p =>
            p.category === categoryPath || p.category.startsWith(categoryPath + '/')
        ).length;
    }

    function formatCategoryName(name) {
        return name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    }

    function renderTagCloud() {
        const container = document.getElementById('tagCloud');
        if (!container) return;

        const tagCounts = {};
        state.posts.forEach(p => {
            (p.tags || []).forEach(t => {
                tagCounts[t] = (tagCounts[t] || 0) + 1;
            });
        });

        const tags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);

        if (tags.length === 0) {
            container.innerHTML = '<span style="color:var(--text-muted);font-size:0.85rem">暂无标签</span>';
            return;
        }

        container.innerHTML = tags.map(([tag, count]) =>
            `<span class="tag-item ${state.selectedTag === tag ? 'active' : ''}"
                   onclick="app.selectTag('${tag}')">${tag}</span>`
        ).join('');
    }

    function setupSearch() {
        const input = document.getElementById('searchInput');
        if (!input) return;

        input.value = state.searchQuery;
        let debounce;
        input.addEventListener('input', () => {
            clearTimeout(debounce);
            debounce = setTimeout(() => {
                state.searchQuery = input.value.trim();
                renderPostList();
            }, 250);
        });
    }

    // ---- Post List ----
    function renderPostList() {
        const container = document.getElementById('postList');
        if (!container) return;

        let filtered = getFilteredPosts();

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="empty-state glass-card">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10 9 9 9 8 9"/>
                    </svg>
                    <h3>没有找到文章</h3>
                    <p>${state.searchQuery ? '试试其他搜索关键词' : '在 Blog 目录中添加 Markdown 文件来开始写作'}</p>
                </div>`;
            return;
        }

        container.innerHTML = filtered.map((post, i) => {
            const globalIdx = state.posts.indexOf(post);
            const dateStr = formatDate(post.date);
            const categoryLabel = post.category
                ? post.category.split('/').pop()
                : '';

            return `<div class="post-card glass-card" onclick="app.navigate('/post/${globalIdx}')"
                         style="animation-delay:${i * 0.05}s">
                ${categoryLabel ? `<div class="post-card-category">${formatCategoryName(categoryLabel)}</div>` : ''}
                <h2 class="post-card-title">${escapeHtml(post.title)}</h2>
                <p class="post-card-summary">${escapeHtml(post.summary || '')}</p>
                <div class="post-card-meta">
                    <span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        ${dateStr}
                    </span>
                    ${(post.tags || []).length ? `
                    <span class="post-card-tags">
                        ${post.tags.slice(0, 3).map(() => '<span class="tag-dot"></span>').join('')}
                    </span>` : ''}
                </div>
            </div>`;
        }).join('');
    }

    function getFilteredPosts() {
        let posts = [...state.posts];

        // Category filter
        if (state.selectedCategory) {
            posts = posts.filter(p =>
                p.category === state.selectedCategory ||
                p.category.startsWith(state.selectedCategory + '/')
            );
        }

        // Tag filter
        if (state.selectedTag) {
            posts = posts.filter(p =>
                (p.tags || []).includes(state.selectedTag)
            );
        }

        // Search filter
        if (state.searchQuery) {
            const q = state.searchQuery.toLowerCase();
            posts = posts.filter(p =>
                p.title.toLowerCase().includes(q) ||
                (p.summary || '').toLowerCase().includes(q) ||
                (p.tags || []).some(t => t.toLowerCase().includes(q))
            );
        }

        return posts;
    }

    // ---- Post View ----
    function renderPost(idx) {
        const post = state.posts[idx];
        if (!post) return;

        // Title
        document.getElementById('postTitle').textContent = post.title;

        // Meta
        const metaEl = document.getElementById('postMeta');
        let metaHtml = `<span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            ${formatDate(post.date)}
        </span>`;

        if (post.category) {
            metaHtml += `<span class="meta-category">${formatCategoryName(post.category.replace(/\//g, ' / '))}</span>`;
        }

        if (post.tags && post.tags.length) {
            metaHtml += post.tags.map(t =>
                `<span class="tag-item" onclick="app.selectTag('${t}'); app.navigate('/')"
                       style="cursor:pointer">${t}</span>`
            ).join('');
        }

        metaEl.innerHTML = metaHtml;

        // Content
        const contentEl = document.getElementById('postContent');
        contentEl.innerHTML = post.content;

        // Apply syntax highlighting
        contentEl.querySelectorAll('pre code').forEach(block => {
            if (typeof hljs !== 'undefined') {
                hljs.highlightElement(block);
            }
        });

        // Footer - navigation between posts
        const footerEl = document.getElementById('postFooter');
        let footerHtml = '';
        if (idx < state.posts.length - 1) {
            const prev = state.posts[idx + 1]; // posts are sorted newest first
            footerHtml += `<a href="#/post/${idx + 1}" onclick="app.navigate('/post/${idx + 1}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                ${escapeHtml(prev.title)}
            </a>`;
        } else {
            footerHtml += '<span></span>';
        }
        if (idx > 0) {
            const next = state.posts[idx - 1];
            footerHtml += `<a href="#/post/${idx - 1}" onclick="app.navigate('/post/${idx - 1}')">
                ${escapeHtml(next.title)}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
            </a>`;
        }
        footerEl.innerHTML = footerHtml;

        // Update page title
        document.title = `${post.title} - Nanocode38's Blog`;
    }

    // ---- Categories View ----
    function renderCategoriesView() {
        const container = document.getElementById('categoriesGrid');
        if (!container) return;

        if (state.categories.length === 0) {
            container.innerHTML = `
                <div class="empty-state glass-card" style="grid-column: 1/-1">
                    <h3>暂无分类</h3>
                    <p>在 Blog 目录下创建子目录来添加分类</p>
                </div>`;
            return;
        }

        container.innerHTML = state.categories.map(cat => {
            const count = getPostCount(cat.path);
            const children = cat.children || [];

            return `<div class="category-card glass-card"
                         onclick="app.navigate('/category/${cat.path}')">
                <div class="category-card-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                    </svg>
                </div>
                <div class="category-card-name">${formatCategoryName(cat.name)}</div>
                <div class="category-card-count">${count} 篇文章</div>
                ${children.length > 0 ? `
                <div class="category-card-children">
                    ${children.map(c => `<span class="child-tag">${formatCategoryName(c.name)}</span>`).join('')}
                </div>` : ''}
            </div>`;
        }).join('');
    }

    // ============================================================
    // Interactions
    // ============================================================
    function selectCategory(path) {
        if (state.selectedCategory === path) {
            state.selectedCategory = '';
            navigate('/');
        } else {
            state.selectedCategory = path;
            navigate('/category/' + path);
        }
        state.selectedTag = '';
        renderHome();
        updateSidebarActive();
    }

    function selectTag(tag) {
        if (state.selectedTag === tag) {
            state.selectedTag = '';
        } else {
            state.selectedTag = tag;
        }
        renderHome();
        renderTagCloud();
    }

    function toggleCategory(el) {
        el.classList.toggle('expanded');
        const children = el.closest('.cat-node').querySelector('.cat-children');
        if (children) {
            children.classList.toggle('expanded');
        }
    }

    function updateSidebarActive() {
        document.querySelectorAll('.cat-label').forEach(el => {
            el.classList.remove('active');
        });
        // Re-render to update active states
        renderCategoryTree();
    }

    // ============================================================
    // Scroll Effects
    // ============================================================
    function setupScrollEffects() {
        const navbar = document.getElementById('navbar');
        const scrollTop = document.getElementById('scrollTop');
        const progressBar = document.getElementById('progressBar');

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

            // Navbar
            navbar.classList.toggle('scrolled', scrollY > 50);

            // Progress bar
            if (progressBar) progressBar.style.width = progress + '%';

            // Scroll to top button
            scrollTop.classList.toggle('visible', scrollY > 400);
        });

        scrollTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Scroll reveal
        setupScrollReveal();
    }

    function setupScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

        // Re-observe when content changes
        const mutationObserver = new MutationObserver(() => {
            document.querySelectorAll('.reveal:not(.visible)').forEach(el => observer.observe(el));
        });
        mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    // ============================================================
    // Mobile Navigation
    // ============================================================
    function setupMobileNav() {
        const toggle = document.getElementById('navToggle');
        const links = document.querySelector('.nav-links');

        if (toggle && links) {
            toggle.addEventListener('click', () => {
                links.classList.toggle('open');
                toggle.classList.toggle('active');
            });

            // Close on link click
            links.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    links.classList.remove('open');
                    toggle.classList.remove('active');
                });
            });
        }
    }

    // ============================================================
    // Typing Effect
    // ============================================================
    function startTypingEffect() {
        const el = document.getElementById('heroTitle');
        if (!el) return;

        let i = 0;
        function type() {
            if (i < TYPING_TEXT.length) {
                el.textContent += TYPING_TEXT.charAt(i);
                i++;
                setTimeout(type, TYPING_SPEED);
            }
        }
        setTimeout(type, 500);
    }

    // ============================================================
    // Utilities
    // ============================================================
    function formatDate(dateStr) {
        if (!dateStr) return '';
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return dateStr;
            return d.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateStr;
        }
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ============================================================
    // Public API (exposed for inline event handlers)
    // ============================================================
    window.app = {
        navigate,
        selectCategory,
        selectTag,
        toggleCategory,
    };

    // ============================================================
    // Boot
    // ============================================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
