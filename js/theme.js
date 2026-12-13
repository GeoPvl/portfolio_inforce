(function (window) {
    'use strict';

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const btn = document.getElementById('theme-toggle');
        if (btn) {
            const label = btn.querySelector('.theme-text');
            if (label) {
                label.textContent = theme === 'dark' ? 'Тема: Тъмна' : 'Тема: Светла';
            }
        }
    }

    function initThemeController() {
        const savedTheme = window.PortfolioStorage.getTheme();
        applyTheme(savedTheme);

        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', function () {
                const current = document.documentElement.getAttribute('data-theme');
                const next = current === 'dark' ? 'light' : 'dark';
                window.PortfolioStorage.setTheme(next);
                applyTheme(next);
            });
        }
    }

    document.addEventListener('DOMContentLoaded', initThemeController);
})(window);
