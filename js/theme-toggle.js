// Funcionalidade de alternância de tema
class ThemeManager {
    constructor() {
        this.init();
    }

    init() {
        this.createToggleButton();
        this.loadSavedTheme();
        this.bindEvents();
    }

    createToggleButton() {
        // Remove botão existente se houver
        const existingButton = document.querySelector('.theme-toggle');
        if (existingButton) {
            existingButton.remove();
        }

        const toggleButton = document.createElement('button');
        toggleButton.className = 'theme-toggle';
        toggleButton.innerHTML = '🌙';
        toggleButton.setAttribute('aria-label', 'Alternar tema');
        toggleButton.title = 'Alternar entre tema claro e escuro';

        document.body.appendChild(toggleButton);

        toggleButton.addEventListener('click', () => this.toggleTheme());
    }

    loadSavedTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        
        // Se for 'auto', detectar preferência do sistema
        if (savedTheme === 'auto') {
            const prefereDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefereDark ? 'dark' : 'light');
            
            const toggleButton = document.querySelector('.theme-toggle');
            if (toggleButton) {
                toggleButton.innerHTML = prefereDark ? '☀️' : '🌙';
                toggleButton.title = prefereDark 
                    ? 'Alternar para tema claro' 
                    : 'Alternar para tema escuro';
            }
        } else {
            this.setTheme(savedTheme);
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);

        const toggleButton = document.querySelector('.theme-toggle');
        if (toggleButton) {
            toggleButton.innerHTML = theme === 'dark' ? '☀️' : '🌙';
            toggleButton.title = theme === 'dark' 
                ? 'Alternar para tema claro' 
                : 'Alternar para tema escuro';
        }

        // Atualizar seletor no perfil se existir
        const temaSelector = document.getElementById('tema-selector');
        if (temaSelector) {
            temaSelector.value = theme;
        }

        // Animação suave na transição
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    // Placeholder for bindEvents - assuming it will be added or is already defined elsewhere
    bindEvents() {
        // If bindEvents was intended to be part of this class, define it here.
        // Example:
        // document.querySelector('.some-element').addEventListener('click', () => console.log('Event bound'));
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new ThemeManager();
});

// Detectar preferência do sistema
if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    // Aplicar tema baseado na preferência do sistema se não houver tema salvo
    if (!localStorage.getItem('theme')) {
        const themeManager = new ThemeManager();
        themeManager.setTheme(mediaQuery.matches ? 'dark' : 'light');
    }

    // Escutar mudanças na preferência do sistema
    mediaQuery.addListener((e) => {
        if (!localStorage.getItem('theme')) {
            const themeManager = new ThemeManager();
            themeManager.setTheme(e.matches ? 'dark' : 'light');
        }
    });
}