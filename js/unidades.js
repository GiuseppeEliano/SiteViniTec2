// Gerenciamento de unidades
class UnidadeManager {
    constructor() {
        this.currentUnit = null;
        this.availableUnits = [];
        this.init();
    }

    init() {
        this.loadUnits();
        this.createUnitSelector();
    }

    async loadUnits() {
        try {
            const response = await fetch("/backend/gerenciar_unidades.php");
            const data = await response.json();

            console.log("=== RESPOSTA COMPLETA DA API ===");
            console.log(data);
            console.log("================================");

            if (data.success) {
                this.currentUnit = data.current_unit;
                this.availableUnits = data.units;

                console.log("=== ANÁLISE DOS DADOS ===");
                console.log("Unidade atual do funcionário:", this.currentUnit);
                console.log(
                    "Total de unidades na filial:",
                    this.availableUnits.length,
                );
                console.log("Lista completa de unidades:");
                this.availableUnits.forEach((unit, index) => {
                    console.log(
                        `  ${index + 1}. ID: ${unit.id} | Nome: ${unit.nome} | Filial: ${unit.nome_filial}`,
                    );
                });
                console.log("========================");

                this.updateUnitDisplay();
            } else {
                console.error("Erro na resposta da API:", data.message);
            }
        } catch (error) {
            console.error("Erro ao carregar unidades:", error);
        }
    }

    createUnitSelector() {
        // Adicionar botão de seleção de unidade ao lado do botão SAIR
        const userActions = document.querySelector(".user-actions");
        if (userActions) {
            const unitButton = document.createElement("button");
            unitButton.className = "btn-unit-selector";
            unitButton.innerHTML = '<i class="fas fa-building"></i> Unidade';
            unitButton.onclick = () => this.showUnitModal();

            // Inserir antes do botão de sair
            const logoutButton = userActions.querySelector(".btn-logout");
            if (logoutButton) {
                userActions.insertBefore(unitButton, logoutButton);
            } else {
                userActions.appendChild(unitButton);
            }
        }
    }

    showUnitModal() {
        console.log("Unidades disponíveis:", this.availableUnits);
        console.log("Quantidade de unidades:", this.availableUnits.length);

        if (this.availableUnits.length <= 1) {
            alert(
                `Não há outras unidades disponíveis para sua filial. Total encontrado: ${this.availableUnits.length}`,
            );
            return;
        }

        const modal = document.createElement("div");
        modal.className = "modal";
        modal.style.display = "block";

        modal.innerHTML = `
            <div class="modal-content" style="max-width: 400px;">
                <div class="modal-header">
                    <h3>Selecionar Unidade</h3>
                    <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
                </div>
                <div class="modal-body">
                    <p>Escolha a unidade para trabalhar:</p>
                    <div class="unit-list">
                        ${this.availableUnits
                            .map(
                                (unit) => `
                            <div class="unit-option ${unit.id === this.currentUnit ? "active" : ""}"
                                 data-unit-id="${unit.id}">
                                <strong>${unit.nome}</strong>
                                <div class="unit-company">${unit.nome_filial}</div>
                                ${unit.id === this.currentUnit ? '<span class="current-badge">Atual</span>' : ""}
                            </div>
                        `,
                            )
                            .join("")}
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn-primary" onclick="unidadeManager.changeUnit()" style="width: 100%;">
                        Confirmar
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Adicionar eventos de clique nas opções
        modal.querySelectorAll(".unit-option").forEach((option) => {
            option.addEventListener("click", () => {
                modal
                    .querySelectorAll(".unit-option")
                    .forEach((opt) => opt.classList.remove("selected"));
                option.classList.add("selected");
            });
        });
    }

    async changeUnit() {
        const selectedOption = document.querySelector(".unit-option.selected");
        if (!selectedOption) {
            alert("Selecione uma unidade.");
            return;
        }

        const newUnitId = parseInt(selectedOption.dataset.unitId);
        if (newUnitId === this.currentUnit) {
            document.querySelector(".modal").remove();
            return;
        }

        try {
            const response = await fetch("/backend/gerenciar_unidades.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    id_unidade: newUnitId,
                }),
            });

            const data = await response.json();

            if (data.success) {
                alert(
                    "Unidade alterada com sucesso! A página será recarregada.",
                );
                window.location.reload();
            } else {
                alert("Erro ao alterar unidade: " + data.message);
            }
        } catch (error) {
            console.error("Erro ao alterar unidade:", error);
            alert("Erro de conexão ao alterar unidade.");
        }

        document.querySelector(".modal").remove();
    }

    updateUnitDisplay() {
        const currentUnitInfo = this.availableUnits.find(
            (unit) => unit.id === this.currentUnit,
        );
        if (currentUnitInfo) {
            // Atualizar display da unidade atual no cabeçalho se existir
            const unitDisplay = document.querySelector(".current-unit-display");
            if (unitDisplay) {
                unitDisplay.textContent = currentUnitInfo.nome;
            }
        }
    }
}

// Inicializar o gerenciador de unidades quando a página carregar
let unidadeManager;
document.addEventListener("DOMContentLoaded", () => {
    unidadeManager = new UnidadeManager();
});

// Também inicializar se o DOM já estiver carregado
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        if (!unidadeManager) {
            unidadeManager = new UnidadeManager();
        }
    });
} else {
    if (!unidadeManager) {
        unidadeManager = new UnidadeManager();
    }
}

// Função para gerenciar unidades
function gerenciarUnidades() {
    // Verificar se já está na página para evitar duplicação
    if (window.location.hash === '#uni#gerenciar' && document.getElementById("cadastroUnidadeForm")) {
        return;
    }
    
    // Atualizar URL
    window.location.hash = '#uni#gerenciar';
    
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Gerenciar Unidades</h2>

            <!-- Formulário para cadastrar nova unidade -->
            <div class="card" style="margin-bottom: 2rem;">
                <h3>Cadastrar Nova Unidade</h3>
                <form id="cadastroUnidadeForm">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label for="nomeUnidade">Nome da Unidade *</label>
                            <input type="text" id="nomeUnidade" name="nome" required>
                        </div>
                        <div class="form-group">
                            <label for="cnpjUnidade">CNPJ *</label>
                            <input type="text" id="cnpjUnidade" name="cnpj" placeholder="00.000.000/0000-00" maxlength="18" required>
                        </div>
                        <div class="form-group">
                            <label for="tokenUnidade">Token NF-e</label>
                            <input type="text" id="tokenUnidade" name="token" placeholder="Token para emissão de NF-e (opcional)">
                        </div>
                        <div class="form-group">
                            <label for="matrizUnidade">Matriz</label>
                            <input type="text" id="matrizUnidade" name="matriz" value="..." readonly disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                        </div>
                        <div class="form-group">
                            <label for="statusMatriz">Status da Matriz</label>
                            <input type="text" id="statusMatriz" name="status_matriz" value="..." readonly disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                        </div>
                    </div>
                    <div style="text-align: center; margin-top: 2rem;">
                        <button type="submit" class="btn-success" id="btnCadastrarUnidade" style="padding: 1rem 2rem; font-size: 1.1rem;">
                            Cadastrar Unidade
                        </button>
                    </div>
                </form>
            </div>

            <!-- Seção de consulta -->
            <div class="card">
                <h3>Unidades Cadastradas</h3>
                
                <!-- Área de resultados -->
                <div id="resultados-unidades">
                    <div id="loading-unidades" style="display: none; text-align: center; margin: 20px 0;">
                        <p>Carregando...</p>
                    </div>

                    <div class="tabela-container" id="tabela-unidades-container">
                        <table class="tabela-resultados">
                            <thead>
                                <tr>
                                    <th class="col-nome">Nome</th>
                                    <th class="col-cnpj">CNPJ</th>
                                    <th class="col-funcionarios">Funcionários</th>
                                    <th class="col-nfe">NF-e</th>
                                    <th class="col-status">Status</th>
                                    <th class="col-acoes">Ações</th>
                                </tr>
                            </thead>
                            <tbody id="unidades-body">
                                <!-- Resultados aparecerão aqui -->
                            </tbody>
                        </table>
                    </div>

                    <!-- Paginação -->
                    <div id="paginacao-unidades" style="text-align: center; margin: 20px 0;">
                        <!-- Controles de paginação aparecerão aqui -->
                    </div>
                </div>
            </div>
        </div>
    `;

    // Carregar informações da filial
    carregarInformacaoFilial();

    // Carregar unidades automaticamente
    consultarUnidades(1);

    // Configurar eventos
    setupUnidadesEventListeners();
}

// Função para carregar informações da filial
async function carregarInformacaoFilial() {
    try {
        const response = await fetch("/backend/buscar_filial_info.php");
        const data = await response.json();

        if (data.success) {
            document.getElementById("matrizUnidade").value = data.filial.nome;
            document.getElementById("statusMatriz").value = data.filial.status;
        } else {
            console.error("Erro ao carregar filial:", data.message);
        }
    } catch (error) {
        console.error("Erro na requisição:", error);
    }
}

// Função para consultar unidades
async function consultarUnidades(page = 1) {
    // Mostrar skeleton loading mantendo o layout
    const loadingDiv = document.getElementById("loading-unidades");
    const tabelaContainer = document.getElementById(
        "tabela-unidades-container",
    );

    if (tabelaContainer) {
        tabelaContainer.style.display = "block";
        mostrarSkeletonTabelaUnidades();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none";
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("timestamp", Date.now());

    try {
        const response = await fetch(
            `/backend/consultar_unidades_gerenciar.php?${params.toString()}`,
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (loadingDiv) loadingDiv.style.display = "none";

        if (data.success) {
            exibirResultadosUnidades(data.unidades);
            exibirPaginacaoUnidades(data.paginacao);
        } else {
            console.error("Erro ao consultar unidades:", data.message);
            const tbody = document.getElementById("unidades-body");
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--accent-danger);">Erro ao carregar unidades: ${data.message}</td></tr>`;
        }
    } catch (error) {
        if (loadingDiv) loadingDiv.style.display = "none";
        console.error("Erro na consulta:", error);
        const tbody = document.getElementById("unidades-body");
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--accent-danger);">Erro ao processar consulta: ${error.message}</td></tr>`;
    }
}

// Função para mostrar skeleton loading da tabela de unidades
function mostrarSkeletonTabelaUnidades() {
    const tbody = document.getElementById("unidades-body");
    if (!tbody) return;

    // Criar linhas de skeleton com mesma altura das linhas reais
    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        skeletonHtml += `
            <tr>
                <td class="col-nome"><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td class="col-cnpj"><div class="skeleton" style="height: 1rem; width: 140px;"></div></td>
                <td class="col-funcionarios"><div class="skeleton" style="height: 1rem; width: 60px;"></div></td>
                <td class="col-nfe"><div class="skeleton" style="height: 1rem; width: 50px;"></div></td>
                <td class="col-status"><div class="skeleton" style="height: 1rem; width: 70px;"></div></td>
                <td class="col-acoes"><div class="skeleton" style="height: 35px; width: 35px; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir os resultados das unidades
function exibirResultadosUnidades(unidades) {
    const tbody = document.getElementById("unidades-body");
    if (!tbody) return;

    if (!unidades || unidades.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                    Nenhuma unidade encontrada
                </td>
            </tr>
        `;
        return;
    }

    let linhasHtml = "";
    unidades.forEach((unidade) => {
        const nfeStatus = unidade.token ? "✅" : "❌";
        const nfeTitle = unidade.token ? "NF-e configurada" : "NF-e não configurada";
        
        linhasHtml += `
            <tr>
                <td class="col-nome">${unidade.nome}</td>
                <td class="col-cnpj">${unidade.cnpj}</td>
                <td class="col-funcionarios">${unidade.total_funcionarios}</td>
                <td class="col-nfe" title="${nfeTitle}">${nfeStatus}</td>
                <td class="col-status">
                    <span class="status-badge ${getStatusClassUnidade(unidade.status)}">${unidade.status === "ativa" ? "ATIVO" : "INATIVO"}</span>
                </td>
                <td class="col-acoes">
                    <div class="actions-buttons">
                        <button 
                            class="btn-visualizar" 
                            onclick="editarUnidade(${unidade.id}, event)" 
                            title="Editar Unidade">
                            ✏️
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = linhasHtml;
}

// Função para exibir a paginação de unidades
function exibirPaginacaoUnidades(paginacao) {
    const paginacaoDiv = document.getElementById("paginacao-unidades");
    if (!paginacaoDiv || !paginacao) return;

    const { pagina_atual, total_paginas, total_registros } = paginacao;

    if (total_paginas <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_registros} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${pagina_atual} de ${total_paginas} (${total_registros} registros)</p><div class="pagination-controls">`;

    // Botão anterior (só mostra se não estiver na primeira página)
    if (pagina_atual > 1) {
        paginacaoHTML += `<button onclick="consultarUnidades(${pagina_atual - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, pagina_atual - 2);
    const endPage = Math.min(total_paginas, pagina_atual + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === pagina_atual) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="consultarUnidades(${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo (só mostra se não estiver na última página)
    if (pagina_atual < total_paginas) {
        paginacaoHTML += `<button onclick="consultarUnidades(${pagina_atual + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Função para mapear status de unidades para classes CSS
function getStatusClassUnidade(status) {
    const statusMap = {
        ativa: "status-pago",
        inativa: "status-cancelado",
    };

    return statusMap[status.toLowerCase()] || "status-pendente";
}

// Função para configurar eventos da página de unidades
function setupUnidadesEventListeners() {
    // Evento de submit do formulário
    const form = document.getElementById("cadastroUnidadeForm");
    if (form) {
        form.addEventListener("submit", cadastrarUnidade);
    }

    // Máscara para CNPJ
    const cnpjInput = document.getElementById("cnpjUnidade");
    if (cnpjInput) {
        cnpjInput.addEventListener("input", function (e) {
            let value = e.target.value.replace(/\D/g, "");
            value = value.replace(/^(\d{2})(\d)/, "$1.$2");
            value = value.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
            value = value.replace(/\.(\d{3})(\d)/, ".$1/$2");
            value = value.replace(/(\d{4})(\d)/, "$1-$2");
            e.target.value = value;
        });
    }
}

// Função para cadastrar unidade
async function cadastrarUnidade(event) {
    event.preventDefault();

    const botao = document.getElementById("btnCadastrarUnidade");

    if (botao && botao.disabled) {
        return;
    }

    // Desabilitar botão e mostrar loading
    if (botao) {
        botao.disabled = true;
        botao.style.opacity = "0.6";
        botao.style.cursor = "not-allowed";
        botao.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Cadastrando...
            </span>
        `;

        // Adicionar CSS de animação se não existir
        if (!document.getElementById("loading-spinner-style")) {
            const style = document.createElement("style");
            style.id = "loading-spinner-style";
            style.textContent = `
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    try {
        const formData = new FormData(event.target);
        const dados = Object.fromEntries(formData.entries());

        const response = await fetch("/backend/cadastrar_unidade.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dados),
        });

        const data = await response.json();

        if (data.success) {
            mostrarModal("Sucesso", data.message);
            event.target.reset();
            carregarInformacaoFilial();
            consultarUnidades(1);
        } else {
            mostrarModalErro("Erro", data.message);
        }
    } catch (error) {
        console.error("Erro:", error);
        mostrarModalErro("Erro", "Erro de conexão ao cadastrar unidade");
    } finally {
        // Reabilitar botão independente do resultado
        if (botao) {
            botao.disabled = false;
            botao.style.opacity = "1";
            botao.style.cursor = "pointer";
            botao.innerHTML = "Cadastrar Unidade";
        }
    }
}

// Função para editar unidade
async function editarUnidade(idUnidade, event) {
    // Encontrar o botão que foi clicado
    const botao = event ? event.target : document.querySelector(`button[onclick*="editarUnidade(${idUnidade})"]`);
    
    // Verificar se já está carregando
    if (botao && botao.classList.contains("loading")) {
        return; // Sai da função se já estiver carregando
    }

    // Adicionar estado de loading ao botão
    if (botao) {
        botao.classList.add("loading");
        botao.disabled = true;
        botao.style.opacity = "0.5";
        botao.style.cursor = "not-allowed";
        botao.innerHTML = "⏳"; // Emoji de ampulheta
    }

    try {
        // Buscar dados da unidade
        const response = await fetch(
            `/backend/consultar_unidades_gerenciar.php?page=1`,
        );
        const data = await response.json();

        if (!data.success) {
            mostrarModalErro("Erro", "Erro ao carregar dados da unidade");
            return;
        }

        const unidade = data.unidades.find((u) => u.id == idUnidade);
        if (!unidade) {
            mostrarModalErro("Erro", "Unidade não encontrada");
            return;
        }

        // Criar modal de edição
        const modal = document.createElement("div");
        modal.className = "modal";
        modal.style.display = "block";
        modal.id = "modalEditarUnidade";

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Editar Unidade</h3>
                    <span class="close" onclick="fecharModalEditarUnidade()">&times;</span>
                </div>
                <div class="modal-body">
                    <form id="formEditarUnidade">
                        <input type="hidden" id="editIdUnidade" value="${unidade.id}">

                        <div class="form-group">
                            <label for="editNomeUnidade">Nome da Unidade *</label>
                            <input type="text" id="editNomeUnidade" value="${unidade.nome}" required>
                        </div>

                        <div class="form-group">
                            <label for="editCnpjUnidade">CNPJ *</label>
                            <input type="text" id="editCnpjUnidade" value="${unidade.cnpj}" maxlength="18" required>
                        </div>

                        <div class="form-group">
                            <label for="editTokenUnidade">Token NF-e</label>
                            <input type="text" id="editTokenUnidade" value="${unidade.token || ''}" placeholder="Token para emissão de NF-e">
                        </div>

                        <div class="form-group">
                            <label for="editStatusUnidade">Status *</label>
                            <select id="editStatusUnidade" required>
                                <option value="ativa" ${unidade.status === "ativa" ? "selected" : ""}>Ativa</option>
                                <option value="inativa" ${unidade.status === "inativa" ? "selected" : ""}>Inativa</option>
                            </select>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn-primary" id="btnAtualizarUnidade" onclick="atualizarUnidade()" style="width: 100%;">Atualizar</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Configurar máscara CNPJ no modal
        const cnpjEditInput = document.getElementById("editCnpjUnidade");
        cnpjEditInput.addEventListener("input", function (e) {
            let value = e.target.value.replace(/\D/g, "");
            value = value.replace(/^(\d{2})(\d)/, "$1.$2");
            value = value.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
            value = value.replace(/\.(\d{3})(\d)/, ".$1/$2");
            value = value.replace(/(\d{4})(\d)/, "$1-$2");
            e.target.value = value;
        });

        // Fechar modal ao clicar fora
        modal.onclick = function (event) {
            if (event.target === modal) {
                fecharModalEditarUnidade();
            }
        };

    } catch (error) {
        console.error("Erro:", error);
        mostrarModalErro("Erro", "Erro ao carregar dados da unidade");
    } finally {
        // Remover estado de loading após completar (sucesso ou erro)
        if (botao) {
            botao.classList.remove("loading");
            botao.disabled = false;
            botao.style.opacity = "1";
            botao.style.cursor = "pointer";
            botao.innerHTML = "✏️"; // Voltar ao ícone de lápis
        }
    }
}

// Função para fechar modal de editar unidade
function fecharModalEditarUnidade() {
    const modal = document.getElementById("modalEditarUnidade");
    if (modal) {
        modal.remove();
    }
}

// Função para atualizar unidade
async function atualizarUnidade() {
    const botao = document.getElementById("btnAtualizarUnidade");
    const dadosOriginais = {
        disabled: botao.disabled,
        innerHTML: botao.innerHTML,
    };

    // Desabilitar botão e mostrar loading
    botao.disabled = true;
    botao.innerHTML = `
        <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
            <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            Atualizando...
        </span>
    `;

    try {
        const dados = {
            id: document.getElementById("editIdUnidade").value,
            nome: document.getElementById("editNomeUnidade").value,
            cnpj: document.getElementById("editCnpjUnidade").value,
            token: document.getElementById("editTokenUnidade").value,
            status: document.getElementById("editStatusUnidade").value,
        };

        const response = await fetch("/backend/atualizar_unidade.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dados),
        });

        const data = await response.json();

        if (data.success) {
            mostrarModalSucesso("Sucesso", data.message);
            fecharModalEditarUnidade();
            consultarUnidades();
        } else {
            mostrarModalErro("Erro", data.message);
        }
    } catch (error) {
        console.error("Erro:", error);
        mostrarModalErro("Erro", "Erro de conexão ao atualizar unidade");
    } finally {
        // Restaurar botão
        botao.disabled = dadosOriginais.disabled;
        botao.innerHTML = dadosOriginais.innerHTML;
    }
}
