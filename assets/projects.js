/* Article search and categories work together, including deep links. */
(() => {
    'use strict';
    const input = document.getElementById('searchInput');
    const clear = document.getElementById('clearSearch');
    const result = document.getElementById('searchResult');
    const empty = document.getElementById('emptyMessage');
    const reset = document.getElementById('resetFilters');
    const categoryBar = document.querySelector('.category-bar');
    const buttons = [...document.querySelectorAll('.category-button, .sidebar-category-button')];
    const cards = [...document.querySelectorAll('.article-card')];
    const normalize = value => String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const index = cards.map(card => ({
        card,
        categories: (card.dataset.category || '').split(/\s+/),
        text: normalize(`${card.dataset.search || ''} ${card.textContent}`)
    }));
    let category = 'all';
    const isEnglish = () => document.body.classList.contains('lang-en');

    function applyFilter() {
        const terms = normalize(input.value).split(' ').filter(Boolean);
        let count = 0;
        for (const entry of index) {
            const matches = (category === 'all' || entry.categories.includes(category)) &&
                terms.every(term => entry.text.includes(term));
            entry.card.hidden = !matches;
            entry.card.classList.toggle('hidden', !matches);
            if (matches) count++;
        }
        result.textContent = isEnglish() ? `${count} articles found` : `共找到 ${count} 篇文章`;
        empty.classList.toggle('show', count === 0);
        const hasInput = input.value.length > 0;
        clear.classList.toggle('show', hasInput);
        clear.hidden = !hasInput;
        buttons.forEach(button => {
            const selected = button.dataset.category === category;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
    }

    function resetFilters() {
        input.value = '';
        category = 'all';
        applyFilter();
    }

    function updateLanguage() {
        input.placeholder = isEnglish() ? 'Search titles, tags or article content' : '搜索文章标题、技术关键词或文章内容';
        input.setAttribute('aria-label', isEnglish() ? 'Search technical articles' : '搜索技术文章');
        clear.setAttribute('aria-label', isEnglish() ? 'Clear search' : '清空搜索');
        categoryBar.setAttribute('aria-label', isEnglish() ? 'Article categories' : '文章分类');
        document.querySelectorAll('.article-details').forEach(updateSummary);
        applyFilter();
    }

    function updateSummary(details) {
        const summary = details.querySelector('summary');
        summary.querySelector('.zh').textContent = details.open ? '收起文章' : '展开阅读全文';
        summary.querySelector('.en').textContent = details.open ? 'Collapse Article' : 'Read Full Article';
    }

    input.addEventListener('input', applyFilter);
    input.addEventListener('search', applyFilter);
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); applyFilter(); }
    });
    document.getElementById('searchButton').addEventListener('click', applyFilter);
    clear.addEventListener('click', () => { input.value = ''; applyFilter(); input.focus(); });
    reset.addEventListener('click', () => { resetFilters(); input.focus(); });
    buttons.forEach(button => button.addEventListener('click', () => {
        category = button.dataset.category;
        applyFilter();
    }));
    document.querySelectorAll('.quick-keyword, .hot-tag').forEach(button => {
        button.addEventListener('click', () => { input.value = button.dataset.keyword || ''; applyFilter(); });
    });
    document.querySelectorAll('.article-details').forEach(details => {
        details.addEventListener('toggle', () => updateSummary(details));
    });

    function revealArticle(hash, focus = false) {
        const card = cards.find(item => `#${item.id}` === hash);
        if (!card) return;
        if (card.hidden) resetFilters();
        card.querySelector('details').open = true;
        updateSummary(card.querySelector('details'));
        if (focus) card.querySelector('.article-title').focus({ preventScroll: true });
        card.scrollIntoView({ block: 'start' });
    }
    document.querySelectorAll('a[href^="#article-"]').forEach(link => {
        link.addEventListener('click', () => revealArticle(link.getAttribute('href'), true));
    });
    window.addEventListener('hashchange', () => revealArticle(location.hash));
    document.addEventListener('site:languagechange', updateLanguage);
    updateLanguage();
    if (location.hash) revealArticle(location.hash);
})();
