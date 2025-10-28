// Lógica do menu lateral - Desktop e Mobile

// Função para alternar a exibição dos sub-menus
function toggleSubmenu(menuId) {
    const submenu = document.getElementById(menuId);
    if (!submenu) return;

    const isVisible = submenu.classList.contains("show");

    // Primeiro, fecha todos os outros submenus
    hideAllSubmenus();

    // Se o submenu clicado não estava visível, abre ele
    if (!isVisible) {
        submenu.classList.add("show");
    }
}

// Função para esconder todos os submenus
function hideAllSubmenus() {
    const submenus = document.querySelectorAll(".submenu");
    submenus.forEach((submenu) => {
        submenu.classList.remove("show");
    });
}

// Função para alternar o menu mobile
function toggleMobileMenu() {
    const sidebar = document.querySelector(".sidebar");
    const overlay = document.querySelector(".mobile-overlay");
    const menuToggle = document.querySelector(".mobile-menu-toggle");

    if (!sidebar || !overlay || !menuToggle) return;

    const isOpen = sidebar.classList.contains("show");

    if (isOpen) {
        sidebar.classList.remove("show");
        overlay.classList.remove("show");
        menuToggle.classList.remove("active");
        document.body.style.overflow = "";
    } else {
        sidebar.classList.add("show");
        overlay.classList.remove("show");
        menuToggle.classList.add("active");
        document.body.style.overflow = "hidden";
    }
}

// Fecha o menu mobile quando a tela for redimensionada para desktop
window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
        const sidebar = document.querySelector(".sidebar");
        const overlay = document.querySelector(".mobile-overlay");
        const menuToggle = document.querySelector(".mobile-menu-toggle");

        if (sidebar && overlay && menuToggle) {
            sidebar.classList.remove("show");
            overlay.classList.remove("show");
            menuToggle.classList.remove("active");
            document.body.style.overflow = "";
        }
    }
});

// Função para manter o submenu visível ao passar o mouse
function keepSubmenuVisible(menuId) {
    const submenu = document.getElementById(menuId);
    if (submenu) {
        submenu.style.display = "block"; // Mantém o submenu visível
    }
}

// Função para gerenciar finanças
function gerenciarFinanceiro() {
    console.log("Abrindo gestão financeira...");

    // Verificar se já está na página para evitar duplicação
    if (
        window.location.hash === "#fin#gerir" &&
        document.getElementById("unidade-filtro-financas")
    ) {
        return;
    }

    // Atualizar URL
    window.location.hash = "#fin#gerir";

    // Carregar Chart.js se não estiver carregado
    if (typeof Chart === "undefined") {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/chart.js";
        script.onload = function () {
            // Aguardar um pouco para garantir que o Chart.js está completamente carregado
            setTimeout(() => {
                // Chama a função real implementada em financas.js
                if (typeof window.gerenciarFinanceiroReal === "function") {
                    window.gerenciarFinanceiroReal();
                } else {
                    // Fallback - chama diretamente a função do financas.js
                    eval("gerenciarFinanceiroReal()");
                }
            }, 100);
        };
        document.head.appendChild(script);
    } else {
        // Chart.js já está carregado, chamar a função diretamente
        if (typeof window.gerenciarFinanceiroReal === "function") {
            window.gerenciarFinanceiroReal();
        } else {
            // Fallback - chama diretamente a função do financas.js
            eval("gerenciarFinanceiroReal()");
        }
    }
}

// Função para voltar à tela principal (Home)
function voltarHome() {
    // Limpar hash da URL
    window.location.hash = "";

    // Restaurar conteúdo principal
    const contentArea = document.getElementById("content-area");
    if (contentArea) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 60vh; text-align: center;">
                <h2 style="margin-bottom: 1rem;">Visão Geral do Painel</h2>
                <p style="font-size: 1.25rem; color: var(--text-secondary);">Bem-vindo ao painel administrativo de ${getProjectName ? getProjectName() : "ViniTec"}</p>
            </div>`;

        // Recarregar dados do dashboard
        setTimeout(() => {
            if (typeof carregarDashboard === "function") {
                carregarDashboard();
            } else {
                // Fallback: carregar dados diretamente
                initializeDashboard();
                loadDashboardData();
            }
        }, 100);
    }

    // Fechar todos os submenus
    hideAllSubmenus();
}

// Função para gerenciar perfil
function gerenciarPerfil() {
    console.log("Abrindo gestão de perfil...");

    // Atualizar URL
    window.location.hash = "#ct#perfil";

    if (typeof window.gerenciarPerfil !== "undefined") {
        // Chama a função real implementada em perfil.js
        window.gerenciarPerfil();
    }
}
