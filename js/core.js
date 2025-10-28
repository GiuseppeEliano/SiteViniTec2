function initializeDashboard() {
    // Verificar se elementos existem antes de manipular
    const totalClientes = document.getElementById("total-clientes");
    const totalServicos = document.getElementById("total-servicos");
    const agendamentosPendentes = document.getElementById(
        "agendamentos-pendentes",
    );
    const recentActivityList = document.getElementById("recent-activity-list");

    // Valores simulados para demonstração
    if (totalClientes) {
        totalClientes.textContent = "42";
    }

    if (totalServicos) {
        totalServicos.textContent = "128";
    }

    if (agendamentosPendentes) {
        agendamentosPendentes.textContent = "7";
    }

    if (recentActivityList) {
        recentActivityList.innerHTML = `
            <li>Cliente João Silva cadastrado - 2 horas atrás</li>
            <li>Serviço de reparo concluído - 4 horas atrás</li>
            <li>Novo agendamento para amanhã - 6 horas atrás</li>
        `;
    }
}

function loadDashboardData() {
    // Aqui você pode carregar dados reais do servidor
    console.log("Dados do dashboard carregados");
}

// Função para recarregar dados do dashboard
function carregarDashboard() {
    initializeDashboard();
    loadDashboardData();
}

document.addEventListener("DOMContentLoaded", function () {
    console.log("Painel carregado com sucesso");

    // Inicializar funcionalidades do painel
    initializeDashboard();
    loadDashboardData();
});

// Funções de formatação
function formatarTelefone(input) {
    if (!input || !input.value) return;

    const num = input.value;
    const formatted = num
        .replace(/\D/g, "") // Remove caracteres não numéricos
        .replace(/^(\d{2})(\d)/g, "($1) $2") // Adiciona parênteses
        .replace(/(\d)(\d{4})$/, "$1-$2"); // Adiciona o traço
    input.value = formatted;
}

function formatarCEP(input) {
    const num = input.value;
    const apenasNumeros = num.replace(/\D/g, "");
    let formatted;
    if (apenasNumeros.length <= 5) {
        formatted = apenasNumeros;
    } else if (apenasNumeros.length <= 8) {
        formatted = apenasNumeros.replace(/^(\d{5})(\d)/, "$1-$2");
    } else {
        formatted = apenasNumeros.slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
    }
    input.value = formatted;
}

// Função para formatar CPFc
function formatarCPF(cpf) {
    cpf = cpf.replace(/\D/g, "");
    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    return cpf;
}

function formatarDocumento(input) {
    let num = input.value.replace(/\D/g, "");
    let formatted;

    if (num.length <= 11) {
        // CPF - máximo 11 dígitos
        formatted = num
            .replace(/(\d{3})(\d)/, "$1.$2")
            .replace(/(\d{3})(\d)/, "$1.$2")
            .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
        // CNPJ - máximo 14 dígitos
        num = num.substring(0, 14); // Limita a 14 dígitos
        formatted = num
            .replace(/^(\d{2})(\d)/, "$1.$2")
            .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
            .replace(/\.(\d{3})(\d)/, ".$1/$2")
            .replace(/(\d{4})(\d)/, "$1-$2");
    }
    input.value = formatted;
}

// Função para mostrar modal com mensagem
function mostrarModal(titulo, mensagem) {
    const modal = document.getElementById("messageModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalMessage = document.getElementById("modalMessage");

    if (modalTitle && modalMessage && modal) {
        modalTitle.innerText = titulo;
        modalMessage.innerText = mensagem;
        modal.style.display = "block";
        modal.style.zIndex = "2500"; // Força z-index alto
        modal.style.position = "fixed"; // Garante position fixed
    } else {
        console.error("Elementos do modal não encontrados!");
    }
}

// Função para mostrar modal de erro com z-index mais alto (sobrepõe outros modais)
function mostrarModalErro(titulo, mensagem) {
    // Criar modal de erro temporário se não existir
    let modalErro = document.getElementById("modalErroTemp");

    if (!modalErro) {
        modalErro = document.createElement("div");
        modalErro.id = "modalErroTemp";
        modalErro.className = "modal";
        modalErro.style.display = "none";
        modalErro.style.zIndex = "5000";
        modalErro.style.position = "fixed";
        modalErro.style.top = "0";
        modalErro.style.left = "0";
        modalErro.style.width = "100%";
        modalErro.style.height = "100%";
        modalErro.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
        modalErro.style.backdropFilter = "blur(4px)";

        modalErro.innerHTML = `
            <div class="modal-content" style="background: var(--bg-primary); margin: 2% auto; padding: 1.8rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; max-height: 93.5vh; overflow-y: auto; position: relative; border: 1px solid var(--border-color);">
                <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                    <h2 id="modalErroTitulo" style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                    <span class="close" onclick="fecharModalErro()">&times;</span>
                </div>
                <div id="modalErroMensagem" style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">${mensagem}</div>
                <div style="text-align: center;">
                    <button onclick="fecharModalErro()" style="padding: 0.75rem 2rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                </div>
            </div>
        `;

        document.body.appendChild(modalErro);
    } else {
        // Atualizar conteúdo se modal já existe
        document.getElementById("modalErroTitulo").innerText = titulo;
        document.getElementById("modalErroMensagem").innerText = mensagem;
    }

    modalErro.style.display = "block";
}

// Função para fechar modal de erro
function fecharModalErro() {
    const modalErro = document.getElementById("modalErroTemp");
    if (modalErro) {
        modalErro.style.display = "none";
    }
}

// Função para fechar o modal de mensagem
function fecharModalMensagem() {
    const modal = document.getElementById("messageModal");
    if (modal) {
        modal.style.display = "none";
        // Se for uma mensagem de sucesso relacionada ao estoque, recarrega apenas a listagem
        const titulo = document.getElementById("modalTitle").innerText;
        if (titulo === "Sucesso") {
            // Verificar se estamos na página de estoque
            const tabelaEstoque = document.getElementById("tabelaEstoque");
            if (tabelaEstoque) {
                // Estamos na página de estoque, recarregar apenas a listagem
                // carregarEstoque();
            } else {
                // Não estamos na página de estoque, fazer reload normal
                location.reload();
            }
        }
    }
}

// Fechar modal ao clicar fora da área de conteúdo
window.onclick = function (event) {
    const modal = document.getElementById("myModal");
    if (event.target === modal) {
        fecharModal();
    }
};

// Função para fechar o modal
function fecharModal() {
    const modal = document.getElementById("myModal");
    if (modal) {
        modal.style.display = "none"; // Fecha o modal
    }
}

// Função para logout (se necessário)
function logout() {
    if (confirm("Tem certeza que deseja sair?")) {
        window.location.href = "/logout.php";
    }
}

// Função para buscar CEP
function buscarCEP() {
    const cepInput = document.getElementById("cep");
    if (!cepInput) return;

    const cep = cepInput.value.replace(/\D/g, "");

    if (cep.length === 8) {
        fetch(`https://viacep.com.br/ws/${cep}/json/`)
            .then((response) => response.json())
            .then((data) => {
                if (data.erro) {
                    // Só mostrar erro se o campo teve foco e perdeu
                    if (document.activeElement !== cepInput) {
                        mostrarModalErro("Erro", "CEP não encontrado");
                    }
                } else {
                    const enderecoEl = document.getElementById("endereco");
                    const bairroEl = document.getElementById("bairro");
                    const cidadeEl = document.getElementById("cidade");

                    if (enderecoEl) enderecoEl.value = data.logradouro || "";
                    if (bairroEl) bairroEl.value = data.bairro || "";
                    if (cidadeEl) cidadeEl.value = data.localidade || "";
                }
            })
            .catch((error) => {
                // Só mostrar erro se o campo teve foco e perdeu
                if (document.activeElement !== cepInput) {
                    mostrarModalErro("Erro", "Erro ao buscar CEP");
                }
            });
    } else if (cep.length > 0 && cep.length < 8) {
        // Não mostrar erro se o CEP ainda está sendo digitado
        return;
    } else if (cep.length === 0) {
        // CEP foi limpo, limpar campos relacionados
        const enderecoEl = document.getElementById("endereco");
        const bairroEl = document.getElementById("bairro");
        const cidadeEl = document.getElementById("cidade");

        if (enderecoEl) enderecoEl.value = "";
        if (bairroEl) bairroEl.value = "";
        if (cidadeEl) cidadeEl.value = "";
    }
}
