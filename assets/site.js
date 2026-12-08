/* Shared navigation, language preference. */
(() => {
    'use strict';
    const root = document.documentElement;
    const body = document.body;
    const languageToggle = document.getElementById('languageToggle');
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    const mobile = window.matchMedia('(max-width: 900px)');
    let savedLanguage = 'zh';
    try { savedLanguage = localStorage.getItem('homepage-language') || 'zh'; } catch (_) { /* Private browsing. */ }

    const isEnglish = () => body.classList.contains('lang-en');
    const translate = (zh, en) => isEnglish() ? en : zh;

    function updateMenuLabel() {
        const open = mainNav.classList.contains('open');
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open
            ? translate('收起导航菜单', 'Close navigation menu')
            : translate('展开导航菜单', 'Open navigation menu'));
        menuToggle.textContent = open ? '×' : '☰';
    }

    function closeMenu(restoreFocus = false) {
        mainNav.classList.remove('open');
        updateMenuLabel();
        if (restoreFocus) menuToggle.focus();
    }

    function setLanguage(language) {
        const english = language === 'en';
        body.classList.toggle('lang-en', english);
        root.lang = english ? 'en' : 'zh-CN';
        languageToggle.textContent = english ? '中' : 'EN';
        languageToggle.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English');
        mainNav.setAttribute('aria-label', translate('主导航', 'Main navigation'));
        document.querySelectorAll('.email-link').forEach(link => {
            link.title = translate('发送邮件至 ', 'Email ') + '1289423102@qq.com';
        });
        document.title = translate(body.dataset.titleZh, body.dataset.titleEn);
        updateMenuLabel();
        document.dispatchEvent(new CustomEvent('site:languagechange'));
    }

    setLanguage(savedLanguage);
    languageToggle.addEventListener('click', () => {
        const language = isEnglish() ? 'zh' : 'en';
        setLanguage(language);
        try { localStorage.setItem('homepage-language', language); } catch (_) { /* Keep the current page usable. */ }
    });
    menuToggle.addEventListener('click', () => {
        mainNav.classList.toggle('open');
        updateMenuLabel();
    });
    mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
    document.addEventListener('click', event => {
        if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && mainNav.classList.contains('open')) closeMenu(true);
    });
    document.addEventListener('focusin', event => {
        if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
    mobile.addEventListener('change', () => {
        const focusWouldBeHidden = mobile.matches && mainNav.contains(document.activeElement);
        closeMenu(focusWouldBeHidden);
    });

    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
    root.classList.add('js');
})();
