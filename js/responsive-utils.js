// Utilitários para responsividade e interatividade

// Classe para utilitários responsivos
class ResponsiveUtils {
    constructor() {
        this.init();
    }

    // Inicializa os utilitários
    init() {
        this.bindEvents();
        this.checkScreenSize();
    }

    // Vincula eventos
    bindEvents() {
        const debouncedResize = this.debounce(() => {
            this.checkScreenSize();
        }, 250);

        window.addEventListener('resize', debouncedResize);

        // Event listener para fechar modais com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
        });
    }

    // Detecta o tamanho da tela
    checkScreenSize() {
        const isMobile = window.innerWidth <= 768;
        const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;
        const isDesktop = window.innerWidth > 1024;

        document.body.classList.toggle('mobile', isMobile);
        document.body.classList.toggle('tablet', isTablet);
        document.body.classList.toggle('desktop', isDesktop);

        return { isMobile, isTablet, isDesktop };
    }

    // Fecha todos os modais abertos
    closeModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
            }
        });
    }

    // Função para debounce de eventos
    debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }

    // Toast notifications
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 100);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, duration);
    }

    // Função para loading states
    setLoading(element, isLoading) {
        if (isLoading) {
            element.classList.add('loading');
            element.disabled = true;

            const spinner = element.querySelector('.spinner');
            if (spinner) {
                spinner.style.display = 'inline-block';
            }
        } else {
            element.classList.remove('loading');
            element.disabled = false;

            const spinner = element.querySelector('.spinner');
            if (spinner) {
                spinner.style.display = 'none';
            }
        }
    }

    // Funcionalidade do menu mobile
    handleMobileMenu() {
        document.addEventListener('click', (e) => {
            const sidebar = document.querySelector('.sidebar');
            const mobileToggle = document.querySelector('.mobile-menu-toggle');

            // Fechar sidebar ao clicar fora (apenas em mobile)
            if (window.innerWidth <= 768 && 
                sidebar && 
                sidebar.classList.contains('show') &&
                !sidebar.contains(e.target) && 
                !mobileToggle?.contains(e.target)) {
                sidebar.classList.remove('show');
            }
        });
    }

    // Melhorar funcionalidade dos submenus
    handleSubmenuToggle() {
        const menuOptions = document.querySelectorAll('.menu-option');

        menuOptions.forEach(option => {
            const submenu = option.querySelector('.submenu');
            if (submenu) {
                option.addEventListener('mouseenter', () => {
                    submenu.classList.add('show');
                });

                option.addEventListener('mouseleave', () => {
                    setTimeout(() => {
                        if (!option.matches(':hover')) {
                            submenu.classList.remove('show');
                        }
                    }, 100);
                });
            }
        });
    }

    // Validação em tempo real dos formulários
    handleFormValidation() {
        const inputs = document.querySelectorAll('input[required], textarea[required]');

        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });

            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    this.validateField(input);
                }
            });
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const isValid = field.checkValidity() && value !== '';

        field.classList.toggle('error', !isValid);
        field.classList.toggle('success', isValid);

        // Remover mensagens de erro anteriores
        const errorMsg = field.parentNode.querySelector('.field-error');
        if (errorMsg) errorMsg.remove();

        if (!isValid) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'field-error';
            errorDiv.style.cssText = `
                color: var(--accent-danger);
                font-size: 0.75rem;
                margin-top: 0.25rem;
                font-weight: 500;
            `;

            if (field.type === 'email' && !field.validity.valid) {
                errorDiv.textContent = 'Por favor, insira um e-mail válido';
            } else if (value === '') {
                errorDiv.textContent = 'Este campo é obrigatório';
            } else {
                errorDiv.textContent = 'Valor inválido';
            }

            field.parentNode.appendChild(errorDiv);
        }
    }

    // Tornar tabelas responsivas
    handleTableResponsive() {
        const tables = document.querySelectorAll('table');

        tables.forEach(table => {
            if (!table.parentNode.classList.contains('table-responsive')) {
                const wrapper = document.createElement('div');
                wrapper.className = 'table-responsive';
                wrapper.style.cssText = `
                    overflow-x: auto;
                    margin: 1rem 0;
                    border-radius: 0.75rem;
                    border: 1px solid var(--border-color);
                `;

                table.parentNode.insertBefore(wrapper, table);
                wrapper.appendChild(table);
            }
        });
    }

    // Melhorar comportamento dos modais
    handleModalResponsive() {
        const modals = document.querySelectorAll('.modal');

        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });
    }

    closeModal(modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    showModal(modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Adicionar estilos para animações e estados
const additionalStyles = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }

    .field-error {
        animation: fadeIn 0.3s ease-out;
    }

    input.error, textarea.error, select.error {
        border-color: var(--accent-danger) !important;
        box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.1) !important;
    }

    input.success, textarea.success, select.success {
        border-color: var(--accent-success) !important;
        box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.1) !important;
    }

    .toast {
        opacity: 0;
        transition: opacity 0.3s ease-out;
        position: fixed;
        top: 2rem;
        right: 2rem;
        background: var(--bg-primary);
        color: var(--text-primary);
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        border-left: 4px solid var(--accent-primary);
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        max-width: 300px;
        font-weight: 500;
    }

    .toast.show {
        opacity: 1;
    }
`;

// Injetar estilos adicionais
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new ResponsiveUtils();
});

// Exportar para uso global
window.ResponsiveUtils = ResponsiveUtils;