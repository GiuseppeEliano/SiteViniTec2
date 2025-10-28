// Função para cadastrar usuário
async function cadastrarUsuario() {
    // Verificar se já está na página de cadastro para evitar duplicação
    if (window.location.hash === '#us#cadastrar' && document.getElementById("usuarioForm")) {
        return;
    }
    
    // Atualizar URL
    window.location.hash = '#us#cadastrar';
    
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Cadastrar Novo Usuário</h2>
            <form id="usuarioForm">
                <div class="consulta-form-group">
                    <div class="form-group-inline">
                        <label for="nomeUsuario">Nome Completo:</label>
                        <input type="text" id="nomeUsuario" required>
                    </div>
                    <div class="form-group-inline">
                        <label for="cpfUsuario">CPF:</label>
                        <input type="text" id="cpfUsuario" required placeholder="000.000.000-00" maxlength="14"
                            oninput="this.value = formatarCPF(this.value)">
                    </div>
                </div>
                <div class="consulta-form-group">
                    <div class="form-group-inline">
                        <label for="emailUsuario">E-mail:</label>
                        <input type="email" id="emailUsuario" required>
                    </div>
                    <div class="form-group-inline">
                        <label for="unidadeUsuario">Unidade:</label>
                        <select id="unidadeUsuario" required>
                            <option value="">Carregando unidades...</option>
                        </select>
                    </div>
                </div>
                <div class="consulta-form-group">
                    <div class="form-group-inline">
                        <label for="cargoUsuario">Cargo:</label>
                        <select id="cargoUsuario" required>
                            <option value="">Selecione o cargo</option>
                            <option value="administrador">Administrador</option>
                            <option value="rh">RH</option>
                            <option value="vendedor">Vendedor</option>
                            <option value="tecnico">Técnico</option>
                        </select>
                    </div>
                    <div class="form-group-inline">
                        <label for="celularUsuario">Celular:</label>
                        <input type="text" id="celularUsuario" required placeholder="(00) 00000-0000" maxlength="15"
                            oninput="formatarTelefone(this)">
                    </div>
                </div>
                <button type="submit">Cadastrar Usuário</button>
            </form>
        </div>
    `;

    document
        .getElementById("usuarioForm")
        .addEventListener("submit", async function (event) {
            event.preventDefault();
            await cadastrarNovoUsuario();
        });

    await carregarUnidades();
}

// Função para consultar usuários
function consultarUsuarios() {
    // Verificar se já está na página de consulta para evitar duplicação
    if (window.location.hash === '#us#consultar' && document.getElementById("tabela-usuarios")) {
        return;
    }
    
    // Atualizar URL
    window.location.hash = '#us#consultar';
    
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Consultar Usuários</h2>
            <div class="filters-container">
                <div class="filter-group">
                    <label for="searchUsuarioInput">Buscar:</label>
                    <input type="text" id="searchUsuarioInput" placeholder="Nome, e-mail ou CPF" disabled>
                </div>
                <div class="filter-group">
                    <label for="unidadeFilterUsuario">Unidade:</label>
                    <select id="unidadeFilterUsuario">
                        <option value="">Todas as Unidades</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="statusFilterUsuario">Status:</label>
                    <select id="statusFilterUsuario">
                        <option value="">Todos os Status</option>
                        <option value="ativo">Ativo</option>
                        <option value="inativo">Inativo</option>
                    </select>
                </div>
                <button class="btn-filter" onclick="consultarUsuariosData(1)">Filtrar</button>
            </div>

            <div class="table-responsive">
                <div id="tabela-usuarios-container">
                    <table id="tabela-usuarios" class="tabela-resultados">
                        <thead>
                            <tr>
                                <th class="col-nome">Nome</th>
                                <th class="col-unidade">Unidade</th>
                                <th class="col-email">E-mail</th>
                                <th class="col-telefone">Telefone</th>
                                <th class="col-cpf">CPF</th>
                                <th class="col-cargo">Cargo</th>
                                <th class="col-status">Status</th>
                                <th class="col-acoes">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="usuarios-body">
                            <!-- Os dados serão carregados aqui -->
                        </tbody>
                    </table>
                    <div id="loading-usuarios" style="display: none;">Carregando usuários...</div>
                </div>
            </div>

            <div id="paginacao-usuarios" class="pagination-container">
                <!-- A paginação será carregada aqui -->
            </div>
        </div>
    `;

    // Carregar dados iniciais e unidades para filtro
    consultarUsuariosData(1);
    carregarUnidadesFiltro();

    // Adicionar event listeners para filtros que devem recarregar a lista
    document.getElementById("searchUsuarioInput").addEventListener(
        "input",
        debounce(function () {
            consultarUsuariosData(1);
        }, 300),
    );
    document
        .getElementById("unidadeFilterUsuario")
        .addEventListener("change", function () {
            consultarUsuariosData(1);
        });
    document
        .getElementById("statusFilterUsuario")
        .addEventListener("change", function () {
            consultarUsuariosData(1);
        });
}

// Função debounce para evitar chamadas excessivas
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Função para carregar unidades para filtro
async function carregarUnidadesFiltro() {
    try {
        const response = await fetch("/backend/buscar_unidades_filtro.php");
        const data = await response.json();

        const selectUnidade = document.getElementById("unidadeFilterUsuario");

        // Verificar se o elemento existe antes de tentar usá-lo
        if (!selectUnidade) {
            console.warn("Elemento unidadeFilterUsuario não encontrado");
            return;
        }

        if (data.success) {
            data.unidades.forEach((unidade) => {
                const option = document.createElement("option");
                option.value = unidade.id;
                option.textContent = unidade.nome;
                selectUnidade.appendChild(option);
            });
        } else {
            console.error("Erro ao carregar unidades:", data.message);
        }
    } catch (error) {
        console.error("Erro na requisição:", error);
    }
}

// Função de consulta de usuários com paginação
function consultarUsuariosData(page = 1) {
    // Obter valores dos campos
    const busca = document.getElementById("searchUsuarioInput").value.trim();
    const status = document.getElementById("statusFilterUsuario").value.trim();
    const id_unidade = document
        .getElementById("unidadeFilterUsuario")
        .value.trim();

    // Mostrar skeleton loading mantendo o layout
    const loadingDiv = document.getElementById("loading-usuarios");
    const resultadosDiv = document.getElementById("resultados-usuarios"); // Não usado atualmente, mas pode ser útil
    const tabelaContainer = document.getElementById(
        "tabela-usuarios-container",
    );

    if (resultadosDiv) {
        resultadosDiv.style.display = "block";
    }

    if (tabelaContainer) {
        // Manter tabela visível mas mostrar skeleton
        tabelaContainer.style.display = "block";
        mostrarSkeletonTabelaUsuarios();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none"; // Não mostrar loading separado
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    if (busca) params.append("busca", busca);
    if (status) params.append("status", status);
    if (id_unidade) params.append("id_unidade", id_unidade);
    params.append("page", page);
    params.append("timestamp", Date.now()); // Para evitar cache

    // Fazer a requisição
    fetch(`/backend/consultar_usuarios.php?${params.toString()}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (loadingDiv) loadingDiv.style.display = "none";

            if (data.success) {
                exibirResultadosUsuarios(data.data);
                exibirPaginacaoUsuarios(data.pagination);

                // Ativar campo de busca após carregamento inicial
                const searchInput =
                    document.getElementById("searchUsuarioInput");
                if (searchInput && searchInput.disabled) {
                    searchInput.disabled = false;
                    searchInput.style.opacity = "1";
                    searchInput.style.cursor = "text";
                }
            } else {
                mostrarModalErro(
                    "Erro",
                    data.message || "Erro ao consultar usuários.",
                );
            }
        })
        .catch((error) => {
            if (loadingDiv) loadingDiv.style.display = "none";
            console.error("Erro na consulta:", error);
            mostrarModalErro(
                "Erro",
                "Erro ao processar consulta: " + error.message,
            );
        });
}

// Função para mostrar skeleton loading da tabela de usuários
function mostrarSkeletonTabelaUsuarios() {
    const tbody = document.getElementById("usuarios-body");
    if (!tbody) return;

    // Criar linhas de skeleton com mesma altura das linhas reais
    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        // Mostrar 2 linhas de skeleton (mesmo número de itens por página)
        skeletonHtml += `
            <tr>
                <td class="col-nome"><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td class="col-unidade"><div class="skeleton" style="height: 1rem; width: 100px;"></div></td>
                <td class="col-email"><div class="skeleton" style="height: 1rem; width: 150px;"></div></td>
                <td class="col-telefone"><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td class="col-cpf"><div class="skeleton" style="height: 1rem; width: 100px;"></div></td>
                <td class="col-cargo"><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td class="col-status"><div class="skeleton" style="height: 1rem; width: 60px;"></div></td>
                <td class="col-acoes"><div class="skeleton" style="height: 35px; width: 80px; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir os resultados dos usuários
function exibirResultadosUsuarios(usuarios) {
    const tbody = document.getElementById("usuarios-body");
    if (!tbody) return;

    let linhasHtml = "";
    usuarios.forEach((usuario) => {
        // Formatar CPF
        const cpfFormatado = formatarCpfCnpjExibicao(usuario.cpf);

        // Formatar telefone
        const telefoneFormatado = formatarTelefoneExibicao(usuario.telefone);

        linhasHtml += `
            <tr>
                <td class="col-nome">${usuario.nome || "N/A"}</td>
                <td class="col-unidade">${usuario.nome_unidade || "N/A"}</td>
                <td class="col-email">${usuario.email}</td>
                <td class="col-telefone">${usuario.telefone || "N/A"}</td>
                <td class="col-cpf">${formatarCpfCnpjExibicao(usuario.cpfcnpj)}</td>
                <td class="col-cargo">${usuario.cargo}</td>
                <td class="col-status">
                    <span class="status-badge ${getStatusClassUsuario(usuario.status)}">${usuario.status}</span>
                </td>
                <td class="col-acoes">
                    <div class="actions-buttons">
                        <button 
                            type="button" 
                            class="btn-primary btn-edit" 
                            onclick="editarUsuario(${usuario.id})" 
                            title="Editar Usuário"
                            style="width: 35px; height: 35px;">
                            ✏️
                        </button>
                        <button 
                            type="button" 
                            class="btn-primary btn-logs" 
                            onclick="abrirLogs(${usuario.id})" 
                            title="Ver Logs"
                            style="width: 35px; height: 35px;">
                            📄
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    // Insere apenas as linhas no tbody existente
    tbody.innerHTML = linhasHtml;
}

// Função para exibir a paginação de usuários
function exibirPaginacaoUsuarios(pagination) {
    const paginacaoDiv = document.getElementById("paginacao-usuarios");
    if (!paginacaoDiv || !pagination) return;

    const { current_page, total_pages, total_records } = pagination;

    if (total_pages <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_records} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${current_page} de ${total_pages} (${total_records} registros)</p><div class="pagination-controls">`;

    // Botão anterior (só mostra se não estiver na primeira página)
    if (current_page > 1) {
        paginacaoHTML += `<button onclick="consultarUsuariosData(${current_page - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === current_page) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="consultarUsuariosData(${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo (só mostra se não estiver na última página)
    if (current_page < total_pages) {
        paginacaoHTML += `<button onclick="consultarUsuariosData(${current_page + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Função para mapear status de usuários para classes CSS
function getStatusClassUsuario(status) {
    const statusMap = {
        ativo: "status-pago",
        inativo: "status-cancelado",
    };

    return statusMap[status.toLowerCase()] || "status-pendente";
}

// Função para formatar telefone apenas para exibição
function formatarTelefoneExibicao(telefone) {
    if (!telefone) return "";

    // Remove formatação existente
    const apenasNumeros = telefone.replace(/\D/g, "");

    if (apenasNumeros.length === 11) {
        // Celular: (00) 00000-0000
        return apenasNumeros.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
    } else if (apenasNumeros.length === 10) {
        // Telefone fixo: (00) 0000-0000
        return apenasNumeros.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
    }

    return telefone; // Retorna original se não for formato válido
}

// Função para formatar CPF/CNPJ apenas para exibição
function formatarCpfCnpjExibicao(cpfcnpj) {
    if (!cpfcnpj) return "";

    // Remove formatação existente
    const apenasNumeros = cpfcnpj.replace(/\D/g, "");

    if (apenasNumeros.length === 11) {
        // CPF: 000.000.000-00
        return apenasNumeros.replace(
            /(\d{3})(\d{3})(\d{3})(\d{2})/,
            "$1.$2.$3-$4",
        );
    } else if (apenasNumeros.length === 14) {
        // CNPJ: 00.000.000/0000-00
        return apenasNumeros.replace(
            /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
            "$1.$2.$3/$4-$5",
        );
    }

    return cpfcnpj; // Retorna original se não for CPF nem CNPJ válido
}

// Função para abrir logs do usuário
function abrirLogs(idUsuario) {
    // Encontrar o botão que foi clicado
    const botao = document.querySelector(
        `button[onclick="abrirLogs(${idUsuario})"]`,
    );

    // Verificar se já está carregando
    if (botao && botao.classList.contains("loading")) {
        return;
    }

    // Adicionar estado de loading ao botão
    if (botao) {
        botao.classList.add("loading");
        botao.disabled = true;
        botao.style.opacity = "0.5";
        botao.style.cursor = "not-allowed";
        botao.innerHTML = "⏳";
    }

    // Buscar nome do usuário primeiro
    fetch(`/backend/consultar_usuarios.php?id_usuario=${idUsuario}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.data.length > 0) {
                const nomeUsuario = data.data[0].nome;
                abrirModalLogs(idUsuario, nomeUsuario);
            } else {
                mostrarModalErro("Erro", "Usuário não encontrado");
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro("Erro", "Erro ao carregar dados do usuário");
        })
        .finally(() => {
            // Remover estado de loading
            if (botao) {
                botao.classList.remove("loading");
                botao.disabled = false;
                botao.style.opacity = "1";
                botao.style.cursor = "pointer";
                botao.innerHTML = "📄";
            }
        });
}

// Função para abrir modal de logs
function abrirModalLogs(idUsuario, nomeUsuario) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-logs-usuario");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-logs-usuario" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 900px; width: 90vw;">
                <div class="modal-header">
                    <h2>Logs do Usuário: ${nomeUsuario}</h2>
                    <button class="modal-close" onclick="fecharModalLogs()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="filters-container" style="margin-bottom: 1rem;">
                        <div class="filter-group">
                            <label for="secao-filter-logs">Filtrar por seção:</label>
                            <select id="secao-filter-logs" onchange="filtrarLogsPorSecao(${idUsuario})">
                                <option value="">Todas as seções</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="table-responsive">
                        <table id="tabela-logs" class="tabela-resultados">
                            <thead>
                                <tr>
                                    <th class="col-data" style="width: 25%;">Data/Hora</th>
                                    <th class="col-secao" style="width: 20%;">Seção</th>
                                    <th class="col-acao" style="width: 55%;">Ação</th>
                                </tr>
                            </thead>
                            <tbody id="logs-body">
                                <!-- Os dados serão carregados aqui -->
                            </tbody>
                        </table>
                        <div id="loading-logs" style="display: none;">Carregando logs...</div>
                    </div>
                    
                    <div id="paginacao-logs" class="pagination-container">
                        <!-- A paginação será carregada aqui -->
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Carregar logs iniciais
    consultarLogsUsuario(idUsuario, 1);
}

// Função para fechar modal de logs
function fecharModalLogs() {
    const modal = document.getElementById("modal-logs-usuario");
    if (modal) {
        modal.remove();
    }
}

// Função para consultar logs do usuário
function consultarLogsUsuario(idUsuario, page = 1) {
    const loadingDiv = document.getElementById("loading-logs");
    const tbody = document.getElementById("logs-body");

    // Mostrar skeleton loading
    if (tbody) {
        mostrarSkeletonTabelaLogs();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none";
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    params.append("id_usuario", idUsuario);
    params.append("page", page);

    // Adicionar filtro por seção se selecionado
    const secaoFiltro = document.getElementById("secao-filter-logs");
    if (secaoFiltro && secaoFiltro.value) {
        params.append("secao", secaoFiltro.value);
    }

    params.append("timestamp", Date.now());

    // Fazer a requisição
    fetch(`/backend/consultar_logs_usuario.php?${params.toString()}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (loadingDiv) loadingDiv.style.display = "none";

            if (data.success) {
                exibirResultadosLogs(data.data);
                exibirPaginacaoLogs(data.pagination, idUsuario);

                // Atualizar opções do filtro de seção na primeira carga
                if (page === 1 && data.secoes_disponiveis) {
                    atualizarFiltroSecoes(data.secoes_disponiveis);
                }
            } else {
                mostrarModalErro(
                    "Erro",
                    data.message || "Erro ao consultar logs.",
                );
            }
        })
        .catch((error) => {
            if (loadingDiv) loadingDiv.style.display = "none";
            console.error("Erro na consulta:", error);
            mostrarModalErro(
                "Erro",
                "Erro ao processar consulta: " + error.message,
            );
        });
}

// Função para filtrar logs por seção
function filtrarLogsPorSecao(idUsuario) {
    consultarLogsUsuario(idUsuario, 1);
}

// Função para atualizar opções do filtro de seções
function atualizarFiltroSecoes(secoes) {
    const selectSecao = document.getElementById("secao-filter-logs");
    if (!selectSecao) return;

    // Manter a opção "Todas as seções"
    const valorAtual = selectSecao.value;
    selectSecao.innerHTML = '<option value="">Todas as seções</option>';

    // Adicionar seções disponíveis
    secoes.forEach((secao) => {
        const option = document.createElement("option");
        option.value = secao;
        option.textContent = secao;
        if (secao === valorAtual) {
            option.selected = true;
        }
        selectSecao.appendChild(option);
    });
}

// Função para mostrar skeleton loading da tabela de logs
function mostrarSkeletonTabelaLogs() {
    const tbody = document.getElementById("logs-body");
    if (!tbody) return;

    let skeletonHtml = "";
    for (let i = 0; i < 5; i++) {
        // 5 linhas de skeleton
        skeletonHtml += `
            <tr>
                <td class="col-data"><div class="skeleton" style="height: 1rem; width: 140px;"></div></td>
                <td class="col-secao"><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td class="col-acao"><div class="skeleton" style="height: 1rem; width: 300px;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir os resultados dos logs
function exibirResultadosLogs(logs) {
    const tbody = document.getElementById("logs-body");
    if (!tbody) return;

    if (logs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    Nenhum log encontrado para este usuário.
                </td>
            </tr>
        `;
        return;
    }

    let linhasHtml = "";
    logs.forEach((log) => {
        // Formatar data/hora
        const dataFormatada = new Date(log.data).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });

        // Definir cor da badge da seção
        const getSecaoClass = (secao) => {
            const secaoMap = {
                "Ordem de Serviço": "status-pendente",
                "Vendas e Produtos": "status-pago-total",
                Estoque: "status-pago-parcial",
                Usuários: "status-negociacao",
                Unidades: "status-cancelado",
                Sistema: "status-em-andamento",
            };
            return secaoMap[secao] || "status-pendente";
        };

        linhasHtml += `
            <tr>
                <td class="col-data">${dataFormatada}</td>
                <td class="col-secao">
                    <span class="status-badge ${getSecaoClass(log.secao)}">${log.secao || "Sistema"}</span>
                </td>
                <td class="col-acao">${log.log_acao || "N/A"}</td>
            </tr>
        `;
    });

    tbody.innerHTML = linhasHtml;
}

// Função para exibir a paginação de logs
function exibirPaginacaoLogs(pagination, idUsuario) {
    const paginacaoDiv = document.getElementById("paginacao-logs");
    if (!paginacaoDiv || !pagination) return;

    const { current_page, total_pages, total_records } = pagination;

    if (total_pages <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_records} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${current_page} de ${total_pages} (${total_records} registros)</p><div class="pagination-controls">`;

    // Botão anterior
    if (current_page > 1) {
        paginacaoHTML += `<button onclick="consultarLogsUsuario(${idUsuario}, ${current_page - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === current_page) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="consultarLogsUsuario(${idUsuario}, ${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo
    if (current_page < total_pages) {
        paginacaoHTML += `<button onclick="consultarLogsUsuario(${idUsuario}, ${current_page + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Função para editar usuário
function editarUsuario(idUsuario) {
    // Encontrar o botão que foi clicado
    const botao = document.querySelector(
        `button[onclick="editarUsuario(${idUsuario})"]`,
    );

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

    // Buscar dados do usuário
    fetch(`/backend/consultar_usuarios.php?id_usuario=${idUsuario}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.data.length > 0) {
                abrirModalEditarUsuario(data.data[0]);
            } else {
                mostrarModalErro("Erro", "Usuário não encontrado");
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro("Erro", "Erro ao carregar dados do usuário");
        })
        .finally(() => {
            // Remover estado de loading após completar (sucesso ou erro)
            if (botao) {
                botao.classList.remove("loading");
                botao.disabled = false;
                botao.style.opacity = "1";
                botao.style.cursor = "pointer";
                botao.style.width = "35px";
                botao.style.height = "35px";
                botao.style.backgroundColor = "#495057";
                botao.innerHTML = "✏️"; // Voltar ao ícone de lápis
            }
        });
}

// Função para abrir modal de edição de usuário
function abrirModalEditarUsuario(usuarioData) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-editar-usuario");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-editar-usuario" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h2>Editar Usuário</h2>
                    <button class="modal-close" onclick="fecharModalEditarUsuario()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="form-editar-usuario">
                        <input type="hidden" id="edit-id-usuario" value="${usuarioData.id}">

                        <div class="consulta-form-group">
                            <div class="form-group-inline">
                                <label for="edit-nome-usuario">Nome Completo:</label>
                                <input type="text" id="edit-nome-usuario" value="${usuarioData.nome}" required>
                            </div>
                            <div class="form-group-inline">
                                <label for="edit-email-usuario">E-mail:</label>
                                <input type="email" id="edit-email-usuario" value="${usuarioData.email}" required>
                            </div>
                        </div>

                        <div class="consulta-form-group">
                            <div class="form-group-inline">
                                <label for="edit-telefone-usuario">Telefone:</label>
                                <input type="text" id="edit-telefone-usuario" value="${usuarioData.telefone}" required>
                            </div>
                            <div class="form-group-inline">
                                <label for="edit-cargo-usuario">Cargo:</label>
                                <select id="edit-cargo-usuario" required>
                                    <option value="">Selecione o cargo</option>
                                    <option value="administrador" ${usuarioData.cargo === "administrador" ? "selected" : ""}>Administrador</option>
                                    <option value="rh" ${usuarioData.cargo === "rh" ? "selected" : ""}>RH</option>
                                    <option value="vendedor" ${usuarioData.cargo === "vendedor" ? "selected" : ""}>Vendedor</option>
                                    <option value="tecnico" ${usuarioData.cargo === "tecnico" ? "selected" : ""}>Técnico</option>
                                </select>
                            </div>
                        </div>

                        <div class="consulta-form-group">
                            <div class="form-group-inline">
                                <label for="edit-status-usuario">Status:</label>
                                <select id="edit-status-usuario" required>
                                    <option value="ativo" ${usuarioData.status === "ativo" ? "selected" : ""}>Ativo</option>
                                    <option value="inativo" ${usuarioData.status === "inativo" ? "selected" : ""}>Inativo</option>
                                </select>
                            </div>
                            <div class="form-group-inline">
                                <label for="edit-unidade-usuario">Unidade:</label>
                                <select id="edit-unidade-usuario" required>
                                    <option value="">Carregando unidades...</option>
                                </select>
                            </div>
                        </div>

                        <div class="modal-footer">
                            <button type="submit" class="btn-primary">Atualizar</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Adicionar event listener para o formulário
    document
        .getElementById("form-editar-usuario")
        .addEventListener("submit", function (e) {
            e.preventDefault();
            atualizarUsuario();
        });

    // Carregar unidades para o select de edição
    carregarUnidadesParaEdicao(usuarioData.id_unidade);
}

// Função para carregar unidades para edição de usuário
async function carregarUnidadesParaEdicao(idUnidadeAtual) {
    try {
        const response = await fetch("/backend/buscar_unidades_admin.php");
        const data = await response.json();

        const selectUnidade = document.getElementById("edit-unidade-usuario");
        selectUnidade.innerHTML =
            '<option value="">Selecione a unidade</option>';

        if (data.success) {
            data.unidades.forEach((unidade) => {
                const option = document.createElement("option");
                option.value = unidade.id;
                option.textContent = unidade.nome;
                if (unidade.id == idUnidadeAtual) {
                    option.selected = true;
                }
                selectUnidade.appendChild(option);
            });
        } else {
            selectUnidade.innerHTML =
                '<option value="">Erro ao carregar unidades</option>';
            console.error("Erro ao carregar unidades:", data.message);
        }
    } catch (error) {
        console.error("Erro na requisição:", error);
        document.getElementById("edit-unidade-usuario").innerHTML =
            '<option value="">Erro ao carregar unidades</option>';
    }
}

// Função para fechar modal de edição de usuário
function fecharModalEditarUsuario() {
    const modal = document.getElementById("modal-editar-usuario");
    if (modal) {
        modal.remove();
    }
}

// Função para atualizar usuário
function atualizarUsuario() {
    // Encontrar o botão de atualizar
    const botaoAtualizar = document.querySelector(
        '#form-editar-usuario button[type="submit"]',
    );

    // Verificar se o botão já está em loading
    if (botaoAtualizar && botaoAtualizar.disabled) {
        return; // Sai da função se já estiver processando
    }

    // Aplicar estado de loading no botão
    if (botaoAtualizar) {
        botaoAtualizar.disabled = true;
        botaoAtualizar.style.opacity = "0.6";
        botaoAtualizar.style.cursor = "not-allowed";
        botaoAtualizar.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Atualizando...
            </span>
        `;
    }

    // Coletando dados do formulário
    const usuarioData = {
        id: document.getElementById("edit-id-usuario").value,
        nome: document.getElementById("edit-nome-usuario").value,
        email: document.getElementById("edit-email-usuario").value,
        telefone: document.getElementById("edit-telefone-usuario").value,
        cargo: document.getElementById("edit-cargo-usuario").value,
        status: document.getElementById("edit-status-usuario").value,
        id_unidade: document.getElementById("edit-unidade-usuario").value,
    };

    fetch("/backend/atualizar_usuario.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(usuarioData),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                fecharModalEditarUsuario();
                mostrarModalConfirmacaoUsuario(
                    "Sucesso",
                    "Usuário atualizado com sucesso!",
                );
            } else {
                mostrarModalErro(
                    "Erro",
                    data.message || "Erro ao atualizar usuário",
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro("Erro", "Erro ao atualizar usuário");
        })
        .finally(() => {
            // Reabilitar botão independente do resultado
            if (botaoAtualizar) {
                botaoAtualizar.disabled = false;
                botaoAtualizar.style.opacity = "1";
                botaoAtualizar.style.cursor = "pointer";
                botaoAtualizar.innerHTML = "Atualizar";
            }
        });
}

// Função para mostrar modal de confirmação com atualização sem refresh
function mostrarModalConfirmacaoUsuario(titulo, mensagem) {
    const modalHtml = `
        <div id="modal-confirmacao-usuario" class="modal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                    <h2 style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                </div>
                <div style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">
                    <p>${mensagem}</p>
                </div>
                <div style="text-align: center;">
                    <button onclick="confirmarAtualizacaoUsuario()" style="padding: 0.75rem 2rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
}

// Função para confirmar atualização e atualizar lista sem refresh
function confirmarAtualizacaoUsuario() {
    const modal = document.getElementById("modal-confirmacao-usuario");
    if (modal) {
        modal.remove();
    }

    // Obter a página atual da paginação
    const paginacaoAtual = document.querySelector(
        "#paginacao-usuarios .pagination-controls button.active",
    );
    const paginaAtual = paginacaoAtual
        ? parseInt(paginacaoAtual.textContent)
        : 1;

    // Recarregar a lista mantendo a página atual
    consultarUsuariosData(paginaAtual);
}

// Função para filtrar usuários (mantida para compatibilidade, mas consultarUsuariosData é a principal)
function filtrarUsuarios() {
    const searchInput = document.getElementById("searchUsuarioInput");
    const filter = searchInput.value.toLowerCase();
    const table = document.getElementById("tabela-usuarios");
    const rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        const nome = rows[i].getElementsByTagName("td")[0];
        const email = rows[i].getElementsByTagName("td")[1];

        if (nome && email) {
            const nomeText = nome.textContent || nome.innerText;
            const emailText = email.textContent || email.innerText;

            if (
                nomeText.toLowerCase().includes(filter) ||
                emailText.toLowerCase().includes(filter)
            ) {
                rows[i].style.display = "";
            } else {
                rows[i].style.display = "none";
            }
        }
    }
}

// Função para carregar unidades da filial do administrador
async function carregarUnidades() {
    try {
        // Assume que este endpoint retorna um JSON com { success: true, unidades: [{id: 1, nome: 'Unidade A'}, ...] }
        const response = await fetch("/backend/buscar_unidades_admin.php");
        const data = await response.json();

        const selectUnidade = document.getElementById("unidadeUsuario");
        selectUnidade.innerHTML =
            '<option value="">Selecione a unidade</option>';

        if (data.success) {
            data.unidades.forEach((unidade) => {
                const option = document.createElement("option");
                option.value = unidade.id;
                option.textContent = unidade.nome;
                selectUnidade.appendChild(option);
            });
        } else {
            selectUnidade.innerHTML =
                '<option value="">Erro ao carregar unidades</option>';
            console.error("Erro ao carregar unidades:", data.message);
        }
    } catch (error) {
        console.error("Erro na requisição:", error);
        document.getElementById("unidadeUsuario").innerHTML =
            '<option value="">Erro ao carregar unidades</option>';
    }
}

// Função para cadastrar novo usuário
async function cadastrarNovoUsuario() {
    const nome = document.getElementById("nomeUsuario").value;
    const cpf = document.getElementById("cpfUsuario").value.replace(/\D/g, "");
    const email = document.getElementById("emailUsuario").value;
    const celular = document.getElementById("celularUsuario").value;
    const cargo = document.getElementById("cargoUsuario").value;
    const unidade = document.getElementById("unidadeUsuario").value;
    const submitButton = document.querySelector(
        '#usuarioForm button[type="submit"]',
    );

    // Validação básica
    if (!nome || !cpf || !email || !celular || !cargo || !unidade) {
        mostrarModalErro(
            "Erro de Validação",
            "Por favor, preencha todos os campos obrigatórios.",
        );
        return;
    }

    if (cpf.length !== 11) {
        mostrarModalErro("Erro de Validação", "CPF deve ter 11 dígitos.");
        return;
    }

    // Ativar estado de loading no botão
    submitButton.disabled = true;
    submitButton.style.opacity = "0.6";
    submitButton.style.cursor = "not-allowed";
    submitButton.innerHTML = `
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

    try {
        const response = await fetch("/backend/cadastrar_usuario.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                nome: nome,
                cpf: cpf,
                email: email,
                celular: celular,
                cargo: cargo,
                id_unidade: unidade,
            }),
        });

        const data = await response.json();

        if (data.success) {
            mostrarModalSucesso(
                "Sucesso",
                "Usuário cadastrado com sucesso!",
                () => {
                    location.reload();
                },
            );
        } else {
            mostrarModalErro(
                "Erro",
                "Erro ao cadastrar usuário: " + data.message,
            );
        }
    } catch (error) {
        console.error("Erro na requisição:", error);
        mostrarModalErro("Erro", "Erro ao cadastrar usuário. Tente novamente.");
    } finally {
        // Restaurar estado original do botão
        submitButton.disabled = false;
        submitButton.style.opacity = "1";
        submitButton.style.cursor = "pointer";
        submitButton.innerHTML = "Cadastrar Usuário";
    }
}

// Função para mostrar modal de erro
function mostrarModalErro(titulo, mensagem) {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.style.display = "block";
    modal.style.zIndex = "4000";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    modal.style.backdropFilter = "blur(4px)";

    modal.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 10% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; position: relative; border: 1px solid var(--border-color);">
            <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                <h2 style="margin: 0; color: #e74c3c; font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                <span class="close" onclick="this.closest('.modal').remove()" style="color: var(--text-muted); font-size: 28px; font-weight: bold; cursor: pointer;">×</span>
            </div>
            <div style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">${mensagem}</div>
            <div style="text-align: center;">
                <button onclick="this.closest('.modal').remove()" style="padding: 0.75rem 2rem; background: #e74c3c; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// Função para mostrar modal de sucesso
function mostrarModalSucesso(titulo, mensagem, callback) {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.style.display = "block";
    modal.style.zIndex = "3000";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    modal.style.backdropFilter = "blur(4px)";

    modal.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 10% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; position: relative; border: 1px solid var(--border-color);">
            <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                <h2 style="margin: 0; color: #27ae60; font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                <span class="close" onclick="this.closest('.modal').remove(); ${callback ? "callback()" : ""}" style="color: var(--text-muted); font-size: 28px; font-weight: bold; cursor: pointer;">×</span>
            </div>
            <div style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">${mensagem}</div>
            <div style="text-align: center;">
                <button onclick="this.closest('.modal').remove(); ${callback ? "callback()" : ""}" style="padding: 0.75rem 2rem; background: #27ae60; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Armazenar callback para uso nos event listeners
    if (callback) {
        modal.setAttribute("data-callback", "true");
        modal._callback = callback;

        // Adicionar event listeners para executar callback
        modal.querySelector(".close").addEventListener("click", callback);
        modal.querySelector("button").addEventListener("click", callback);
    }
}
