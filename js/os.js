// Arquivo específico para funcionalidades de Ordem de Serviço

// Função para capturar a página atual das vendas
function capturarPaginaAtualVendas() {
    const paginacaoDiv = document.getElementById("paginacao-vendas");
    if (!paginacaoDiv) return 1;

    const paginaElemento = paginacaoDiv.querySelector(
        ".pagination-controls .active",
    );
    if (paginaElemento) {
        return parseInt(paginaElemento.textContent);
    }
    return 1; // Retorna 1 por padrão se não conseguir capturar
}

// Função para abrir modal de adicionar produto na OS
function abrirModalAdicionarProdutoOS() {
    document.getElementById("modalAdicionarProdutoOS").style.display = "block";
    document.getElementById("codigoProdutoOS").value = "";
    document.getElementById("nomeProdutoBuscaOS").value = "";
    document.getElementById("resultadosProdutosOS").innerHTML =
        '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Digite um código ou nome e clique em Buscar</div>';
}

// Função para fechar modal de produto da OS
function fecharModalProdutoOS() {
    document.getElementById("modalAdicionarProdutoOS").style.display = "none";
}

// Adicionar produtos selecionados na OS
function adicionarProdutosSelecionadosOS() {
    const checkboxes = document.querySelectorAll(
        ".produto-checkbox-os:checked",
    );

    if (checkboxes.length === 0) {
        mostrarModal(
            "Erro",
            "Selecione pelo menos um produto antes de adicionar",
        );
        return;
    }

    // Verificar estoque disponível antes de adicionar
    let produtosComProblema = [];
    checkboxes.forEach((checkbox) => {
        const nome = checkbox.dataset.nome;
        const quantidadeDisponivel = parseInt(checkbox.dataset.quantidade);

        if (!isNaN(quantidadeDisponivel) && quantidadeDisponivel < 1) {
            produtosComProblema.push({
                nome_produto: nome,
                quantidade_disponivel: quantidadeDisponivel,
                quantidade_solicitada: 1,
            });
        }
    });

    if (produtosComProblema.length > 0) {
        mostrarModalEstoqueInsuficienteOS(produtosComProblema, () => {
            prosseguirComAdicaoOS(checkboxes);
        });
        return;
    }

    prosseguirComAdicaoOS(checkboxes);
}

// Função para prosseguir com adição após verificação
function prosseguirComAdicaoOS(checkboxes) {
    // Encontrar o botão adicionar e aplicar efeito de loading
    const adicionarButton = document.querySelector(
        '#modalAdicionarProdutoOS button[onclick="adicionarProdutosSelecionadosOS()"]',
    );
    const originalText = adicionarButton
        ? adicionarButton.textContent
        : "ADICIONAR SELECIONADOS";

    if (adicionarButton) {
        adicionarButton.disabled = true;
        adicionarButton.style.opacity = "0.6";
        adicionarButton.style.cursor = "not-allowed";
        adicionarButton.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                ADICIONANDO...
            </span>
        `;
    }

    // Simular um pequeno delay para mostrar o efeito de loading
    setTimeout(() => {
        const tbody = document.getElementById("produtosOSBody");

        // Se for o primeiro produto, limpar a mensagem "Nenhum produto adicionado"
        if (tbody.rows.length === 1 && tbody.cells.length === 1) {
            tbody.innerHTML = "";
        }

        // Verificar produtos duplicados
        const produtosExistentes = [];
        Array.from(tbody.rows).forEach((row) => {
            if (row.dataset.idProduto) {
                produtosExistentes.push(row.dataset.idProduto);
            }
        });

        let produtosDuplicados = [];

        checkboxes.forEach((checkbox) => {
            const id = checkbox.value;
            const nome = checkbox.dataset.nome;
            const preco = parseFloat(checkbox.dataset.preco);

            // Verificar se o produto já existe por ID ou por nome
            if (produtosExistentes.includes(id)) {
                produtosDuplicados.push(nome);
                return;
            }

            // Verificar se já existe um produto com o mesmo nome
            let produtoComMesmoNome = false;
            Array.from(tbody.rows).forEach((row) => {
                if (row.cells.length > 1) {
                    const nomeExistente = row.cells[0].textContent.trim();
                    if (nomeExistente.toLowerCase() === nome.toLowerCase()) {
                        produtoComMesmoNome = true;
                    }
                }
            });

            if (produtoComMesmoNome) {
                produtosDuplicados.push(nome);
                return;
            }

            const quantidadeDisponivel = parseInt(checkbox.dataset.quantidade);
            const isQuantidadeNull =
                quantidadeDisponivel === null || isNaN(quantidadeDisponivel);
            const quantidadeStyle = isQuantidadeNull
                ? "width: 60px; background-color: #f5f5f5; cursor: not-allowed;"
                : "width: 60px;";
            const quantidadeAtributos = isQuantidadeNull
                ? "readonly disabled"
                : "";

            const row = tbody.insertRow();
            row.innerHTML = `
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);">${nome}</td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);">R$ ${formatarValorMonetarioOS(preco)}</td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);">
                    <input type="number" class="quantidade-input-os" value="1" min="1" step="1"
                           style="${quantidadeStyle}" onchange="atualizarValorComDescontoOS(this)" 
                           oninput="validarQuantidadeMinimaOS(this)"
                           onfocus="armazenarQuantidadeAnteriorOS(this)"
                           onblur="verificarAlteracaoQuantidadeOS(this)"
                           data-preco="${preco}" data-nome-produto="${nome}" ${quantidadeAtributos}>
                </td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);">
                    <input type="number" class="desconto-input-os" value="0" min="0" max="100"
                           style="width: 80px;" onchange="atualizarValorComDescontoOS(this)" placeholder="0">
                </td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);" class="valor-com-desconto-os">R$ ${formatarValorMonetarioOS(preco)}</td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);">
                    <button type="button" onclick="removerProdutoOS(this)" class="btn-delete" title="Remover produto">🗑️</button>
                </td>
            `;
            row.dataset.idProduto = id;
            row.dataset.preco = preco;

            // Adicionar produto à lista global
            produtosSelecionados.push({
                id_estoque: id,
                nome: nome,
                quantidade: 1,
                preco_unitario: preco,
                desconto: 0,
                valor_total: preco,
            });
        });

        // Mostrar erro se houver produtos duplicados
        if (produtosDuplicados.length > 0) {
            const mensagem =
                produtosDuplicados.length === 1
                    ? `O produto "${produtosDuplicados[0]}" já foi adicionado à OS. Sugestão: aumente a quantidade do produto existente.`
                    : `Os seguintes produtos já foram adicionados: ${produtosDuplicados.join(", ")}. Sugestão: aumente a quantidade do produto existente.`;

            mostrarModal("Erro - Produto Duplicado", mensagem);
        }

        atualizarValorTotalOS();
        fecharModalProdutoOS();

        // Restaurar botão ao estado original
        if (adicionarButton) {
            adicionarButton.disabled = false;
            adicionarButton.style.opacity = "1";
            adicionarButton.style.cursor = "pointer";
            adicionarButton.innerHTML = originalText;
        }
    }, 300); // Delay de 300ms para mostrar o efeito de loading
}

// Função para mostrar modal de estoque insuficiente na OS
function mostrarModalEstoqueInsuficienteOS(
    produtosComProblema,
    callbackContinuar,
) {
    const nomesProdutos = produtosComProblema
        .map((p) => p.nome_produto)
        .join(", ");

    const modalHtml = `
        <div id="modal-confirmacao-estoque-os" class="modal" style="display: block; z-index: 4000;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; text-align: center; border: 2px solid #ffa500;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #ffa500; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Estoque Insuficiente</h2>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">
                        Você selecionou mais quantidades do que há disponível para um de seus produtos. Verifique e proceda com cautela.
                    </p>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem; font-style: italic;">
                        <strong>Produto(s) afetado(s):</strong> ${nomesProdutos}
                    </p>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button type="button" onclick="fecharModalConfirmacaoEstoqueOS()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        Cancelar
                    </button>
                    <button type="button" onclick="continuarAtualizacaoEstoqueOS()" style="padding: 0.75rem 1.5rem; background: #ffa500; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        Continuar
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Armazenar callback para uso posterior
    window.callbackContinuarEstoqueOS = callbackContinuar;
}

// Função para fechar modal de confirmação de estoque da OS
function fecharModalConfirmacaoEstoqueOS() {
    const modal = document.getElementById("modal-confirmacao-estoque-os");
    if (modal) {
        modal.remove();
    }
    window.callbackContinuarEstoqueOS = null;
}

// Função para continuar com a atualização após confirmação
function continuarAtualizacaoEstoqueOS() {
    if (window.callbackContinuarEstoqueOS) {
        window.callbackContinuarEstoqueOS();
    }
    fecharModalConfirmacaoEstoqueOS();
}

// Função para validar quantidade mínima em OS
function validarQuantidadeMinimaOS(input) {
    let valor = parseInt(input.value);

    // Se o valor for menor que 1, NaN ou vazio, definir como 1
    if (valor < 1 || isNaN(valor) || input.value === "") {
        input.value = 1;
        // Disparar o evento de mudança para recalcular os valores
        atualizarValorComDescontoOS(input);
    }
}

// Função para armazenar quantidade anterior ao focar no campo (OS)
function armazenarQuantidadeAnteriorOS(input) {
    input.dataset.quantidadeAnterior = input.value;
}

// Função para verificar alteração de quantidade ao perder o foco (OS)
function verificarAlteracaoQuantidadeOS(input) {
    const quantidadeAnterior = parseInt(input.dataset.quantidadeAnterior) || 0;
    const quantidadeAtual = parseInt(input.value) || 1;

    // Só verificar se houve alteração na quantidade
    if (quantidadeAnterior !== quantidadeAtual) {
        console.log(
            `Quantidade alterada de ${quantidadeAnterior} para ${quantidadeAtual} (OS)`,
        );
        verificarEstoqueItemIndividualOS(input);
    }
}

// Variáveis globais para controle de debounce das verificações de estoque na OS
let ultimaVerificacaoEstoqueOS = 0;
let timeoutVerificacaoEstoqueOS = null;
const DELAY_VERIFICACAO_ESTOQUE_OS = 3000; // 3 segundos de delay entre verificações

// Função para verificar estoque de um item individual com debounce (OS)
function verificarEstoqueItemIndividualOS(quantidadeInput) {
    const agora = Date.now();
    const row = quantidadeInput.closest("tr");
    const nomeProduto =
        quantidadeInput.dataset.nomeProduto || row.cells[0].textContent.trim();
    const quantidadeNova = parseInt(quantidadeInput.value) || 1;

    // Verificar se ainda estamos na tela de Cadastrar OS
    const tabelaProdutosOS = document.getElementById("produtosOSBody");
    if (!tabelaProdutosOS) {
        console.log(
            "Não está mais na tela de Cadastrar OS, cancelando verificação",
        );
        return;
    }

    // Para verificação individual durante cadastro, usamos id_os como 0 ou null
    // pois a OS ainda não foi criada
    const idOS = 0;

    // Criar produto objeto para verificação
    const produto = {
        nome_produto: nomeProduto,
        quantidade: quantidadeNova,
    };

    console.log("Solicitação de verificação de estoque para (OS):", produto);

    // Função para executar a verificação
    const executarVerificacao = () => {
        // Verificar novamente se ainda estamos na tela de Cadastrar OS
        const tabelaProdutosOSAtual = document.getElementById("produtosOSBody");
        if (!tabelaProdutosOSAtual) {
            console.log(
                "Saiu da tela de Cadastrar OS antes da verificação, cancelando",
            );
            return;
        }

        console.log("Executando verificação de estoque para (OS):", produto);
        ultimaVerificacaoEstoqueOS = Date.now();

        verificarDisponibilidadeEstoqueOS(
            idOS,
            [produto],
            function (produtosComProblema) {
                // Verificar se ainda está na tela de Cadastrar OS antes de mostrar o alerta
                const aindaNaTelaOS = document.getElementById("produtosOSBody");
                if (!aindaNaTelaOS) {
                    console.log(
                        "Saiu da tela de Cadastrar OS, não mostrando alerta de estoque",
                    );
                    return;
                }

                if (produtosComProblema && produtosComProblema.length > 0) {
                    mostrarModalAvisoEstoqueIndividualOS(
                        produtosComProblema[0],
                        quantidadeInput,
                    );
                }
            },
        );
    };

    // Verificar se devemos fazer debounce
    if (agora - ultimaVerificacaoEstoqueOS < DELAY_VERIFICACAO_ESTOQUE_OS) {
        // Cancelar timeout anterior se existir
        if (timeoutVerificacaoEstoqueOS) {
            clearTimeout(timeoutVerificacaoEstoqueOS);
        }

        // Configurar novo timeout
        const tempoRestante =
            DELAY_VERIFICACAO_ESTOQUE_OS - (agora - ultimaVerificacaoEstoqueOS);
        timeoutVerificacaoEstoqueOS = setTimeout(
            executarVerificacao,
            tempoRestante,
        );
        console.log(
            `Verificação de estoque agendada para ${tempoRestante}ms (OS)`,
        );
    } else {
        // Executar imediatamente
        executarVerificacao();
    }
}

// Função para verificar disponibilidade de estoque na OS
function verificarDisponibilidadeEstoqueOS(idOS, produtos, callback) {
    fetch("/backend/verificar_estoque_os.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            id_os: idOS,
            produtos: produtos,
        }),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                callback(data.produtos_com_problema || []);
            } else {
                console.error("Erro ao verificar estoque:", data.message);
            }
        })
        .catch((error) => {
            console.error(
                "Erro na requisição de verificação de estoque:",
                error,
            );
        });
}

// Função para mostrar modal de aviso de estoque individual (OS)
function mostrarModalAvisoEstoqueIndividualOS(produto, inputElement) {
    // Armazenar o input para uso nos botões
    window.inputElementEstoqueOS = inputElement;

    const modalHtml = `
        <div id="modal-aviso-estoque-os" class="modal" style="display: block; z-index: 4000;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; text-align: center; border: 2px solid #ffa500;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #ffa500; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Estoque Insuficiente</h2>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">
                        O produto <strong>"${produto.nome_produto}"</strong> não possui estoque suficiente.
                    </p>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem;">
                        <strong>Quantidade solicitada:</strong> ${produto.quantidade_solicitada}<br>
                        <strong>Quantidade disponível:</strong> ${produto.quantidade_disponivel}
                    </p>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem; font-style: italic;">
                        Você pode continuar, mas isso pode afetar o controle de estoque.
                    </p>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button type="button" onclick="reverterQuantidadeOS()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        REVERTER
                    </button>
                    <button type="button" onclick="manterQuantidadeOS()" style="padding: 0.75rem 1.5rem; background: #ffa500; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        MANTER MESMO ASSIM
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
}

// Função para fechar modal de aviso de estoque (OS)
function fecharModalAvisoEstoqueOS() {
    const modal = document.getElementById("modal-aviso-estoque-os");
    if (modal) {
        modal.remove();
    }
    // Limpar variável global
    window.inputElementEstoqueOS = null;
}

// Função para reverter a quantidade para a disponível em estoque (OS)
function reverterQuantidadeOS() {
    if (
        window.inputElementEstoqueOS &&
        window.inputElementEstoqueOS.dataset.quantidadeAnterior
    ) {
        window.inputElementEstoqueOS.value =
            window.inputElementEstoqueOS.dataset.quantidadeAnterior;
        // Atualizar valores com desconto após reverter
        atualizarValorComDescontoOS(window.inputElementEstoqueOS);
    }
    fecharModalAvisoEstoqueOS();
}

// Função para manter a quantidade mesmo com estoque insuficiente (OS)
function manterQuantidadeOS() {
    // Simplesmente fecha o modal, mantendo a quantidade atual
    fecharModalAvisoEstoqueOS();
}

// Função para formatar valor monetário para OS
function formatarValorMonetarioOS(valor) {
    return parseFloat(valor).toFixed(2).replace(".", ",");
}

// Função para atualizar valor com desconto na OS
function atualizarValorComDescontoOS(input) {
    const row = input.closest("tr");
    const preco = parseFloat(row.dataset.preco);

    // Obter quantidade e desconto
    let quantidade =
        parseFloat(row.querySelector(".quantidade-input-os").value) || 1;
    const descontoPercent =
        parseFloat(row.querySelector(".desconto-input-os").value) || 0;

    // Garantir que a quantidade seja sempre no mínimo 1
    if (quantidade < 1 || isNaN(quantidade)) {
        quantidade = 1;
        row.querySelector(".quantidade-input-os").value = 1;
    }

    const precoTotal = preco * quantidade;
    const valorDesconto = (precoTotal * descontoPercent) / 100;
    const valorComDesconto = precoTotal - valorDesconto;

    const cell = row.querySelector(".valor-com-desconto-os");
    cell.textContent = `R$ ${formatarValorMonetarioOS(valorComDesconto)}`;

    // Atualizar na lista global de produtos
    const idProduto = row.dataset.idProduto;
    const produtoIndex = produtosSelecionados.findIndex(
        (p) => p.id_estoque == idProduto,
    );
    if (produtoIndex !== -1) {
        produtosSelecionados[produtoIndex].quantidade = quantidade;
        produtosSelecionados[produtoIndex].desconto = descontoPercent;
        produtosSelecionados[produtoIndex].valor_total = valorComDesconto;
    }

    atualizarValorTotalOS();
}

// Função para remover produto da OS
function removerProdutoOS(button) {
    const row = button.closest("tr");
    const idProduto = row.dataset.idProduto;
    const idItem = row.dataset.idItem; // ID do item na tabela itensos

    // Remover da lista global de produtos selecionados (se for um produto recém-adicionado)
    const produtoIndex = produtosSelecionados.findIndex(
        (p) => p.id_estoque == idProduto,
    );
    if (produtoIndex !== -1) {
        produtosSelecionados.splice(produtoIndex, 1);
    }

    // Remover da tabela
    row.remove();

    const tbody = document.getElementById("produtosOSBody");
    if (tbody.rows.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                    Nenhum produto adicionado
                </td>
            </tr>
        `;
    }

    atualizarValorTotalOS();
}

// Função para atualizar valor total da OS
function atualizarValorTotalOS() {
    const tbody = document.getElementById("produtosOSBody");
    let total = 0;

    Array.from(tbody.rows).forEach((row) => {
        if (row.cells.length > 1) {
            const valorComDesconto = row.querySelector(
                ".valor-com-desconto-os",
            ).textContent;
            const valor = parseFloat(
                valorComDesendo.replace("R$", "").replace(",", ".").trim(),
            );
            if (!isNaN(valor)) {
                total += valor;
            }
        }
    });

    // Atualizar campo de valor total se existir
    const valorTotalInput = document.getElementById("valor_total");
    if (valorTotalInput) {
        valorTotalInput.value = total.toFixed(2);
    }

    // Recalcular valor restante
    calcularValorRestanteOS();
}

// Função para calcular valor restante na OS
function calcularValorRestanteOS() {
    const valorTotalInput = document.getElementById("valor_total");
    const valorPagoInput = document.getElementById("valor_pago");
    const valorRestanteInput = document.getElementById("valor_restante");

    if (valorTotalInput && valorPagoInput && valorRestanteInput) {
        const valorTotal = parseFloat(valorTotalInput.value) || 0;
        const valorPago = parseFloat(valorPagoInput.value) || 0;
        const valorRestante = valorTotal - valorPago;
        valorRestanteInput.value = valorRestante.toFixed(2);
    }
}

// Função para cadastrar nova Ordem de Serviço
function cadastrarOrdemServico() {
    // Atualizar URL
    window.location.hash = "#os#cadastrar";

    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="cadastroOS-container">
            <h2>Cadastrar Ordem de Serviço</h2>
            <form id="cadastroForm" method="POST" action="/backend/ordemdeservico/cadastro_os.php">
                <div class="form-row">
                    <div class="form-group">
                        <label for="cpfcnpj">CPF/CNPJ: *</label>
                        <input type="text" id="cpfcnpj" name="cpfcnpj" required placeholder="000.000.000-00 ou 00.000.000/0000-00" maxlength="18"
                            oninput="formatarDocumento(this)">
                    </div>
                    <div class="form-group">
                        <label for="nome">Nome Completo: *</label>
                        <input type="text" id="nome" name="nome" required readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="email">E-mail: *</label>
                        <input type="email" id="email" name="email" required readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                    <div class="form-group">
                        <label for="celular">Celular: *</label>
                        <input type="text" id="celular" name="celular" required placeholder="(00) 00000-0000" maxlength="15"
                            oninput="formatarTelefone(this)" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="cep">CEP: *</label>
                        <input type="text" id="cep" name="cep" required placeholder="00000-000" maxlength="9"
                            oninput="formatarCEP(this)" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                    <div class="form-group">
                        <label for="cidade">Cidade: *</label>
                        <input type="text" id="cidade" name="cidade" required readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="endereco">Endereço: *</label>
                        <input type="text" id="endereco" name="endereco" required readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                    <div class="form-group">
                        <label for="bairro">Bairro: *</label>
                        <input type="text" id="bairro" name="bairro" required readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="tipo-aparelho">Tipo de Aparelho:</label>
                        <select id="tipo-aparelho" onchange="showAparelhoFields()">
                            <option value="">Selecione</option>
                            <option value="celular">Celular</option>
                            <option value="tablet">Tablet</option>
                            <option value="notebook">Notebook</option>
                            <option value="desktop">Desktop</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Imagens do Aparelho (opcional):</label>
                        <input type="file" id="fileInput" accept=".jpg,.jpeg,.png,.pdf" multiple style="margin-top: 11px;">
                    </div>
                </div>
                <div id="aparelho-info"></div>
                <div class="form-group">
                    <label for="observacao">Observações:</label>
                    <textarea id="observacao" name="observacao" rows="4" placeholder="Digite observações adicionais..."></textarea>
                </div>

                <!-- Seção de Status -->
                <div class="form-row">
                    <div class="form-group">
                        <label for="status">Status:</label>
                        <select id="status" name="status" required>
                            <option value="orcamento">Orçamento</option>
                            <option value="pendente" selected>Pendente</option>
                            <option value="entregue">Entregue</option>
                            <option value="aguardando_peca">Aguardando Peça</option>
                            <option value="tecnica">Técnica</option>
                            <option value="pronto">Pronto</option>
                            <option value="avaliacao_garantia">Avaliação/Garantia</option>
                            <option value="cancelada">Cancelada</option>
                            <option value="aguardando_aprovacao">Aguardando Aprovação</option>
                            <option value="urgente">Urgente</option>
                            <option value="devolucao_com_custo">Devolução com Custo</option>
                            <option value="devolucao_sem_custo">Devolução sem Custo</option>
                            <option value="bancada_tecnico">Bancada Técnico</option>
                            <option value="em_teste">Em Teste</option>
                            <option value="nao_apresentou_defeito">Não Apresentou Defeito</option>
                            <option value="nao_aprovado_devolucao">Não Aprovado/Devolução</option>
                            <option value="rma_defeito">RMA (Defeito)</option>
                            <option value="sem_reparo">Sem Reparo</option>
                            <option value="servico_em_execucao">Serviço em Execução</option>
                            <option value="garantia">Garantia</option>
                            <option value="em_andamento">Em Andamento</option>
                            <option value="concluido">Concluído</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="pago">Pago:</label>
                        <select id="pago" name="pago" required>
                            <option value="a_decidir" selected>A decidir</option>
                            <option value="sim">Sim</option>
                            <option value="nao">Não</option>
                        </select>
                    </div>
                </div>

                <!-- Seção de Produtos -->
                <div class="form-section">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <h3 style="margin: 0;">Produtos Adicionados</h3>
                        <button type="button" onclick="abrirModalAdicionarProdutoOS()" style="background: #52c41a; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">+ADICIONAR PRODUTO</button>
                    </div>
                    <div class="table-responsive">
                        <table style="width: 100%; border-collapse: collapse; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 0.75rem; overflow: hidden; border: 1px solid var(--border-color);">
                            <thead>
                                <tr style="background: var(--bg-tertiary);">
                                    <th style="padding: 0.75rem; text-align: left; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">NOME DO PRODUTO</th>
                                    <th style="padding: 0.75rem; text-align: left; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">PREÇO</th>
                                    <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">QUANTIDADE</th>
                                    <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">DESCONTO (%)</th>
                                    <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">VALOR COM DESCONTO</th>
                                    <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">AÇÃO</th>
                                </tr>
                            </thead>
                            <tbody id="produtosOSBody">
                                <tr>
                                    <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                                        Nenhum produto adicionado
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Informações de Venda (aparecem quando pago = 'nao') -->
                <div id="vendaInfo" style="display: none;">
                    <h3>Informações de Venda</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="metodo_pagamento">Método de Pagamento:</label>
                            <select id="metodo_pagamento" name="metodo_pagamento">
                                <option value="" disabled selected>Selecione...</option>
                                <option value="dinheiro">Dinheiro</option>
                                <option value="pix">PIX</option>
                                <option value="cartao_debito">Cartão de Débito</option>
                                <option value="cartao_credito">Cartão de Crédito</option>
                            </select>
                        </div>
                        <div class="form-group" id="parcelasGroup" style="display: none;">
                            <label for="parcelas">Parcelas:</label>
                            <input type="number" id="parcelas" name="parcelas" min="1" max="12" value="1">
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="valor_total">Valor Total:</label>
                            <input type="number" id="valor_total" name="valor_total" step="0.01" min="0">
                        </div>
                        <div class="form-group">
                            <label for="valor_pago">Valor Pago:</label>
                            <input type="number" id="valor_pago" name="valor_pago" step="0.01" min="0">
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="valor_restante">Faltando Pagar:</label>
                        <input type="number" id="valor_restante" name="valor_restante" step="0.01" min="0" readonly>
                    </div>
                </div>

                <!-- Modal para adicionar produtos -->
                <div id="modalAdicionarProdutoOS" class="modal" style="display: none;">
                    <div class="modal-content" style="max-width: 800px;">
                        <div class="modal-header">
                            <h2>Adicionar Produto</h2>
                            <button class="modal-close" onclick="fecharModalProdutoOS()">&times;</button>
                        </div>
                        <div style="padding: 1rem;">
                            <div class="grid grid-cols-2 gap-4" style="margin-bottom: 1rem;">
                                <div class="form-group">
                                    <label for="codigoProdutoOS">Código do Produto:</label>
                                    <input type="text" id="codigoProdutoOS" placeholder="Digite o código" 
                                           oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                                </div>
                                <div class="form-group">
                                    <label for="nomeProdutoBuscaOS">Nome do Produto:</label>
                                    <input type="text" id="nomeProdutoBuscaOS" placeholder="Digite o nome">
                                </div>
                            </div>
                            <div style="text-align: center; margin-bottom: 1rem;">
                                <button type="button" onclick="buscarProdutosOS()" class="btn-success">Buscar</button>
                            </div>
                            <div id="resultadosProdutosOS" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                                <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
                                    Digite um código ou nome e clique em Buscar
                                </div>
                            </div>
                            <div style="text-align: center; margin-top: 1rem;">
                                <button type="button" onclick="adicionarProdutosSelecionadosOS()" class="btn-success">Adicionar Selecionados</button>
                            </div>
                        </div>
                    </div>
                </div>

                <button type="submit">Criar Ordem de Serviço</button>
            </form>
            <p id="orcamento-message"></p>
        </div>
    `;

    // Adicionar máscara para CPF e Celular
    adicionarMascaras();

    // Controles de pagamento
    setupPaymentControlsOS();

    // Controles de produtos
    setupProductControlsOS();

    // Adicionar event listener para busca de CEP
    const cepInputOS = document.getElementById("cep");
    if (cepInputOS) {
        cepInputOS.addEventListener("blur", function () {
            if (!this.hasAttribute("readonly") && !this.disabled) {
                buscarCEPOS();
            }
        });
    }

    // Adicionar event listener para busca automática de cliente por CPF/CNPJ
    const cpfcnpjInputOS = document.getElementById("cpfcnpj");
    let timeoutIdOS;

    if (cpfcnpjInputOS) {
        cpfcnpjInputOS.addEventListener("input", function () {
            clearTimeout(timeoutIdOS); // Limpa o timeout anterior
            const valorLimpo = this.value.replace(/\D/g, ""); // Remove não-números

            // Verifica se o campo está preenchido e se é um CPF/CNPJ válido
            if (valorLimpo.length >= 11 && valorLimpo.length <= 14) {
                timeoutIdOS = setTimeout(() => {
                    // Realiza a busca do cliente
                    buscarCliente(valorLimpo);
                }, 1000); // Atraso de 1 segundo após a digitação
            } else {
                // Se não for um CPF/CNPJ válido ou preenchido, reseta os campos e desbloqueia
                resetCamposCliente();
                desbloquearCamposCliente();
            }
        });
    }

    // Adicionar event listener ao formulário
    document
        .getElementById("cadastroForm")
        .addEventListener("submit", function (event) {
            event.preventDefault(); // Previne o envio padrão do formulário

            const celular = document
                .getElementById("celular")
                .value.replace(/\D/g, "");
            const cep = document.getElementById("cep").value.replace(/\D/g, "");

            const celularValido = /^[0-9]{10,11}$/.test(celular);
            const cepValido = /^[0-9]{8}$/.test(cep);

            // Validação de todos os campos obrigatórios
            const nome = document.getElementById("nome").value.trim();
            const cpfcnpj = document.getElementById("cpfcnpj").value.trim();
            const email = document.getElementById("email").value.trim();
            const cidade = document.getElementById("cidade").value.trim();
            const endereco = document.getElementById("endereco").value.trim();
            const bairro = document.getElementById("bairro").value.trim();
            const tipoAparelho = document.getElementById("tipo-aparelho").value;
            const marca = document.getElementById("marca")
                ? document.getElementById("marca").value.trim()
                : "";
            const modelo = document.getElementById("modelo")
                ? document.getElementById("modelo").value.trim()
                : "";
            const detalhes = document.getElementById("defeito")
                ? document.getElementById("defeito").value.trim()
                : "";
            const cor = document.getElementById("cor")
                ? document.getElementById("cor").value.trim()
                : "";
            const serie = document.getElementById("numero-serie")
                ? document.getElementById("numero-serie").value.trim()
                : "";
            const imei = document.getElementById("imei")
                ? document.getElementById("imei").value.trim()
                : "";
            const pinAparelho = document.getElementById("pin-aparelho")
                ? document.getElementById("pin-aparelho").value.trim()
                : "";
            const observacao = document.getElementById("observacao")
                ? document.getElementById("observacao").value.trim()
                : "";

            // Verificar se todos os campos obrigatórios estão preenchidos
            if (
                !nome ||
                !cpfcnpj ||
                !email ||
                !celular ||
                !cep ||
                !cidade ||
                !endereco ||
                !bairro
            ) {
                mostrarModal(
                    "Erro",
                    "Por favor, preencha todos os campos obrigatórios.",
                );
                return;
            }

            // Verificar se o tipo de aparelho foi selecionado
            if (!tipoAparelho) {
                mostrarModal(
                    "Erro",
                    "Por favor, selecione um tipo de aparelho.",
                );
                return;
            }

            // Verificar campos específicos do aparelho quando necessário
            if (
                (tipoAparelho === "celular" || tipoAparelho === "notebook") &&
                (!marca || !modelo || !detalhes)
            ) {
                mostrarModal(
                    "Erro",
                    "Por favor, preencha todas as informações do aparelho.",
                );
                return;
            }

            // Verificar campos obrigatórios de fonte e bateria para notebook
            if (tipoAparelho === "notebook") {
                const fonte = document.getElementById("fonte");
                const bateria = document.getElementById("bateria");

                if (!fonte || !fonte.value) {
                    mostrarModal(
                        "Erro",
                        "Por favor, selecione se está sendo enviado com Fonte de Carregamento.",
                    );
                    return;
                }

                if (!bateria || !bateria.value) {
                    mostrarModal(
                        "Erro",
                        "Por favor, selecione se está sendo enviado com Bateria.",
                    );
                    return;
                }
            }

            // Validação de email
            const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            if (!emailValido) {
                mostrarModal("Erro", "Por favor, insira um e-mail válido.");
                return;
            }

            if (!celularValido) {
                mostrarModal(
                    "Erro",
                    "Por favor, insira um número de celular válido com 10 ou 11 dígitos.",
                );
                return;
            }

            if (!cepValido) {
                mostrarModal(
                    "Erro",
                    "Por favor, insira um CEP válido no formato 12345-678 ou 12345678.",
                );
                return;
            }

            // Se chegou até aqui, enviar dados via AJAX
            const formData = new FormData();
            formData.append("nome", nome);
            formData.append("cpfcnpj", cpfcnpj);
            formData.append("email", email);
            formData.append("celular", celular);
            formData.append("cep", cep);
            formData.append("cidade", cidade);
            formData.append("endereco", endereco);
            formData.append("bairro", bairro);
            formData.append("tipoAparelho", tipoAparelho);
            formData.append("marca", marca);
            formData.append("modelo", modelo);
            formData.append("detalhes", detalhes);
            formData.append("cor", cor);
            formData.append("serie", serie);
            formData.append("imei", imei);
            formData.append("pin", pinAparelho);
            formData.append("observacao", observacao);

            // Adicionar campos de fonte e bateria se existirem
            const fonte = document.getElementById("fonte");
            const bateria = document.getElementById("bateria");
            if (fonte && fonte.value) formData.append("fonte", fonte.value);
            if (bateria && bateria.value)
                formData.append("bateria", bateria.value);

            // Adicionar dados de pagamento
            const statusSelect = document.getElementById("status");
            const pagoSelect = document.getElementById("pago");
            const metodoSelect = document.getElementById("metodo_pagamento");
            const parcelasInput = document.getElementById("parcelas");
            const valorTotalInput = document.getElementById("valor_total");
            const valorPagoInput = document.getElementById("valor_pago");
            const valorRestanteInput =
                document.getElementById("valor_restante");

            if (statusSelect && statusSelect.value)
                formData.append("status", statusSelect.value);
            if (pagoSelect && pagoSelect.value)
                formData.append("pago", pagoSelect.value);
            if (metodoSelect && metodoSelect.value)
                formData.append("metodo_pagamento", metodoSelect.value);
            if (parcelasInput && parcelasInput.value)
                formData.append("parcelas", parcelasInput.value);
            if (valorTotalInput && valorTotalInput.value)
                formData.append("valor_total", valorTotalInput.value);
            if (valorPagoInput && valorPagoInput.value)
                formData.append("valor_pago", valorPagoInput.value);
            if (valorRestanteInput && valorRestanteInput.value)
                formData.append("valor_restante", valorRestanteInput.value);

            // Adicionar produtos selecionados
            if (produtosSelecionados && produtosSelecionados.length > 0) {
                formData.append("itens", JSON.stringify(produtosSelecionados));
            }

            const fileInput = document.getElementById("fileInput");
            // Anexar arquivos se existirem
            if (fileInput && fileInput.files.length > 0) {
                console.log("Arquivos encontrados:", fileInput.files.length);
                for (let i = 0; i < fileInput.files.length; i++) {
                    formData.append("arquivos[]", fileInput.files[i]);
                    console.log("Arquivo anexado:", fileInput.files[i].name);
                }
            } else {
                console.log("Nenhum arquivo encontrado");
            }

            fetch("/backend/ordemdeservico/cadastro_os.php", {
                method: "POST",
                body: formData,
            })
                .then((response) => response.text())
                .then((data) => {
                    if (data.trim() === "success") {
                        mostrarModalSucessoOS(
                            "Sucesso",
                            "Ordem de serviço cadastrada com sucesso!",
                        );
                    } else {
                        mostrarModal("Erro", data);
                    }
                })
                .catch((error) => {
                    mostrarModal(
                        "Erro",
                        "Erro ao processar solicitação: " + error.message,
                    );
                });
        });
}

// Função para buscar CEP na OS
function buscarCEPOS() {
    const cepInput = document.getElementById("cep");
    const cep = cepInput.value.replace(/\D/g, "");

    // Verificar se já está carregando
    if (isLoadingCEPOS) {
        return;
    }

    // Limpar mensagem de erro anterior se existir
    cepInput.setCustomValidity("");

    if (cep.length === 8) {
        // Marcar como carregando
        isLoadingCEPOS = true;

        // Adicionar efeito de loading no campo CEP
        adicionarEfeitoLoadingCEPOS(cepInput);

        fetch(`https://viacep.com.br/ws/${cep}/json/`)
            .then((response) => response.json())
            .then((data) => {
                if (data.erro) {
                    mostrarModalErro("Erro", "CEP não encontrado");
                } else {
                    document.getElementById("endereco").value =
                        data.logradouro || "";
                    document.getElementById("bairro").value = data.bairro || "";
                    document.getElementById("cidade").value =
                        data.localidade || "";
                }
            })
            .catch((error) => {
                console.error("Erro ao buscar CEP:", error);
                mostrarModalErro("Erro", "Erro ao buscar CEP");
            })
            .finally(() => {
                // Remover efeito de loading e desmarcar carregamento
                removerEfeitoLoadingCEPOS(cepInput);
                isLoadingCEPOS = false;
            });
    } else if (cep.length > 0 && cep.length < 8) {
        // Não mostrar erro se o CEP ainda está sendo digitado
        return;
    } else if (cep.length === 0) {
        // CEP foi limpo, limpar campos relacionados
        document.getElementById("endereco").value = "";
        document.getElementById("bairro").value = "";
        document.getElementById("cidade").value = "";
    }
}

// Função para buscar cliente por CPF/CNPJ
function buscarCliente(cpfcnpj, isCPF) {
    const cpfcnpjInput = document.getElementById("cpfcnpj");

    // Adicionar efeito de loading no campo CPF/CNPJ
    adicionarEfeitoLoadingCPFCNPJ(cpfcnpjInput);

    fetch(`/backend/buscar_cliente.php?cpfcnpj=${cpfcnpj}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            console.log("Resposta do backend:", data); // Debug
            if (data.success && data.cliente) {
                // Cliente encontrado, preenche os campos e os torna editáveis
                preencherCamposCliente(data.cliente);
                desbloquearCamposCliente();
            } else {
                // Cliente não encontrado, limpa os campos e os mantém desbloqueados para preenchimento
                limparCamposCliente();
                desbloquearCamposCliente();
                mostrarModalInformativo(
                    "Cliente não encontrado",
                    "Este CPF/CNPJ não está cadastrado no sistema. Por favor, preencha os dados do cliente nos campos abaixo para continuar com o cadastro da ordem de serviço.",
                );
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar cliente:", error);
            mostrarModal("Erro", "Ocorreu um erro ao buscar o cliente.");
            limparCamposCliente();
            desbloquearCamposCliente();
        })
        .finally(() => {
            // Remover efeito de loading
            removerEfeitoLoadingCPFCNPJ(cpfcnpjInput);
        });
}

// Preenche os campos do formulário com os dados do cliente
function preencherCamposCliente(cliente) {
    document.getElementById("nome").value = cliente.nome || "";
    document.getElementById("email").value = cliente.email || "";

    // Formatar telefone
    const celularInput = document.getElementById("celular");
    celularInput.value = cliente.celular || "";
    if (celularInput.value) formatarTelefone(celularInput);

    // Formatar CEP
    const cepInput = document.getElementById("cep");
    cepInput.value = cliente.cep || "";
    if (cepInput.value) formatarCEP(cepInput);

    document.getElementById("cidade").value = cliente.cidade || "";
    document.getElementById("endereco").value = cliente.endereco || "";
    document.getElementById("bairro").value = cliente.bairro || "";
}

// Desbloqueia os campos do formulário para edição
function desbloquearCamposCliente() {
    document.getElementById("nome").removeAttribute("readonly");
    document.getElementById("email").removeAttribute("readonly");
    document.getElementById("celular").removeAttribute("readonly");
    document.getElementById("cep").removeAttribute("readonly");
    document.getElementById("cidade").removeAttribute("readonly");
    document.getElementById("endereco").removeAttribute("readonly");
    document.getElementById("bairro").removeAttribute("readonly");

    // Remove estilos de bloqueio
    document.getElementById("nome").style.backgroundColor = "";
    document.getElementById("nome").style.cursor = "";
    document.getElementById("email").style.backgroundColor = "";
    document.getElementById("email").style.cursor = "";
    document.getElementById("celular").style.backgroundColor = "";
    document.getElementById("celular").style.cursor = "";
    document.getElementById("cep").style.backgroundColor = "";
    document.getElementById("cep").style.cursor = "";
    document.getElementById("cidade").style.backgroundColor = "";
    document.getElementById("cidade").style.cursor = "";
    document.getElementById("endereco").style.backgroundColor = "";
    document.getElementById("endereco").style.cursor = "";
    document.getElementById("bairro").style.backgroundColor = "";
    document.getElementById("bairro").style.cursor = "";
}

// Limpa os campos relacionados ao cliente
function limparCamposCliente() {
    document.getElementById("nome").value = "";
    document.getElementById("email").value = "";
    document.getElementById("celular").value = "";
    document.getElementById("cep").value = "";
    document.getElementById("cidade").value = "";
    document.getElementById("endereco").value = "";
    document.getElementById("bairro").value = "";
}

// Reseta os campos para o estado inicial bloqueado
function resetCamposCliente() {
    limparCamposCliente();
    bloquearCamposCliente();
}

// Bloqueia os campos do formulário para edição
function bloquearCamposCliente() {
    document.getElementById("nome").setAttribute("readonly", true);
    document.getElementById("email").setAttribute("readonly", true);
    document.getElementById("celular").setAttribute("readonly", true);
    document.getElementById("cep").setAttribute("readonly", true);
    document.getElementById("cidade").setAttribute("readonly", true);
    document.getElementById("endereco").setAttribute("readonly", true);
    document.getElementById("bairro").setAttribute("readonly", true);

    // Aplica estilos de bloqueio
    document.getElementById("nome").style.backgroundColor = "#f5f5f5";
    document.getElementById("nome").style.cursor = "not-allowed";
    document.getElementById("email").style.backgroundColor = "#f5f5f5";
    document.getElementById("email").style.cursor = "not-allowed";
    document.getElementById("celular").style.backgroundColor = "#f5f5f5";
    document.getElementById("celular").style.cursor = "not-allowed";
    document.getElementById("cep").style.backgroundColor = "#f5f5f5";
    document.getElementById("cep").style.cursor = "not-allowed";
    document.getElementById("cidade").style.backgroundColor = "#f5f5f5";
    document.getElementById("cidade").style.cursor = "not-allowed";
    document.getElementById("endereco").style.backgroundColor = "#f5f5f5";
    document.getElementById("endereco").style.cursor = "not-allowed";
    document.getElementById("bairro").style.backgroundColor = "#f5f5f5";
    document.getElementById("bairro").style.cursor = "not-allowed";
}

function showAparelhoFields() {
    const tipoAparelho = document.getElementById("tipo-aparelho").value;
    let aparelhoInfoHTML = "";

    if (tipoAparelho === "celular" || tipoAparelho === "tablet") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="marca">Marca do Aparelho:</label>
                    <input type="text" id="marca">
                </div>
                <div class="form-group">
                    <label for="modelo">Modelo:</label>
                    <input type="text" id="modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="cor">Cor:</label>
                    <input type="text" id="cor">
                </div>
                <div class="form-group">
                    <label for="numero-serie">Número de Série:</label>
                    <input type="text" id="numero-serie">
                </div>
            </div>
            ${
                tipoAparelho === "celular"
                    ? `
            <div class="form-row">
                <div class="form-group">
                    <label for="imei">IMEI:</label>
                    <input type="text" id="imei" required placeholder="Digite os 15 números do IMEI" maxlength="15"
                    oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                </div>
                <div class="form-group">
                    <label for="pin-aparelho">PIN (Senha):</label>
                    <input type="text" id="pin-aparelho" placeholder="Digite o PIN do aparelho">
                </div>
            </div>`
                    : `
            <div class="form-row">
                <div class="form-group">
                    <label for="pin-aparelho">PIN (Senha):</label>
                    <input type="text" id="pin-aparelho" placeholder="Digite o PIN do aparelho">
                </div>
                <div class="form-group"></div>
            </div>`
            }
            <div class="form-group">
                <label for="defeito">Defeito do Aparelho:</label>
                <textarea id="defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
        `;
    } else if (tipoAparelho === "notebook") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="marca">Marca do Aparelho:</label>
                    <input type="text" id="marca">
                </div>
                <div class="form-group">
                    <label for="modelo">Modelo:</label>
                    <input type="text" id="modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="cor">Cor:</label>
                    <input type="text" id="cor">
                </div>
                <div class="form-group">
                    <label for="numero-serie">Número de Série:</label>
                    <input type="text" id="numero-serie">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="pin-aparelho">PIN (Senha):</label>
                    <input type="text" id="pin-aparelho" placeholder="Digite o PIN do aparelho">
                </div>
                <div class="form-group"></div>
            </div>
            <div class="form-group">
                <label for="defeito">Defeito do Aparelho:</label>
                <textarea id="defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="fonte">Está sendo enviado com Fonte de Carregamento? *</label>
                    <select id="fonte" name="fonte" required>
                        <option value="">Selecione</option>
                        <option value="sim">Sim</option>
                        <option value="nao">Não</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="bateria">Está sendo enviado com Bateria? *</label>
                    <select id="bateria" name="bateria" required>
                        <option value="">Selecione</option>
                        <option value="sim">Sim</option>
                        <option value="nao">Não</option>
                    </select>
                </div>
            </div>
        `;
    } else if (tipoAparelho === "desktop") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="marca">Marca do Aparelho:</label>
                    <input type="text" id="marca">
                </div>
                <div class="form-group">
                    <label for="modelo">Modelo:</label>
                    <input type="text" id="modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="cor">Cor:</label>
                    <input type="text" id="cor">
                </div>
                <div class="form-group">
                    <label for="numero-serie">Número de Série:</label>
                    <input type="text" id="numero-serie">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="pin-aparelho">PIN (Senha):</label>
                    <input type="text" id="pin-aparelho" placeholder="Digite o PIN do aparelho">
                </div>
                <div class="form-group"></div>
            </div>
            <div class="form-group">
                <label for="defeito">Defeito do Aparelho:</label>
                <textarea id="defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
        `;
    }

    document.getElementById("aparelho-info").innerHTML = aparelhoInfoHTML;
}

function consultarOrdemServico() {
    // Atualizar URL
    window.location.hash = "#os#consultar";

    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Consultar Ordens de Serviço</h2>
            <div class="consulta-form-group">
                <div class="form-group-inline">
                    <label for="ordem-servico">Número da Ordem:</label>
                    <input type="text" id="ordem-servico" placeholder="0000000" maxlength="15">
                </div>
                <div class="form-group-inline">
                    <label for="nome-cliente">Nome do Cliente:</label>
                    <input type="text" id="nome-cliente" placeholder="Digite o Nome">
                </div>
            </div>

            <div class="consulta-form-group">
                <div class="form-group-inline">
                    <label for="numero-serie">Número de Série:</label>
                    <input type="text" id="numero-serie" placeholder="Digite o número de série">
                </div>
                <div class="form-group-inline">
                    <label for="imei">IMEI:</label>
                    <input type="text" id="imei" placeholder="Digite o IMEI" maxlength="15">
                </div>
            </div>

            <div class="consulta-form-group">
                <div class="form-group-inline">
                    <label for="status-aparelho">Status do Aparelho:</label>
                    <select id="status-aparelho">
                        <option value="">Selecione o status</option>
                        <option value="orcamento">Orçamento</option>
                        <option value="pendente">Pendente</option>
                        <option value="entregue">Entregue</option>
                        <option value="aguardando_peca">Aguardando Peça</option>
                        <option value="tecnica">Técnica</option>
                        <option value="pronto">Pronto</option>
                        <option value="avaliacao_garantia">Avaliação/Garantia</option>
                        <option value="cancelada">Cancelada</option>
                        <option value="aguardando_aprovacao">Aguardando Aprovação</option>
                        <option value="urgente">Urgente</option>
                        <option value="devolucao_com_custo">Devolução com Custo</option>
                        <option value="devolucao_sem_custo">Devolução sem Custo</option>
                        <option value="bancada_tecnico">Bancada Técnico</option>
                        <option value="em_teste">Em Teste</option>
                        <option value="nao_apresentou_defeito">Não Apresentou Defeito</option>
                        <option value="nao_aprovado_devolucao">Não Aprovado/Devolução</option>
                        <option value="rma_defeito">RMA (Defeito)</option>
                        <option value="sem_reparo">Sem Reparo</option>
                        <option value="servico_em_execucao">Serviço em Execução</option>
                        <option value="garantia">Garantia</option>
                        <option value="em_andamento">Em Andamento</option>
                        <option value="concluido">Concluído</option>
                    </select>
                </div>
                <div class="form-group-inline">
                    <label for="tipo-aparelho">Tipo de Aparelho:</label>
                    <select id="tipo-aparelho">
                        <option value="">Selecione o tipo</option>
                        <option value="celular">Celular</option>
                        <option value="tablet">Tablet</option>
                        <option value="notebook">Notebook</option>
                        <option value="desktop">Desktop</option>
                    </select>
                </div>
            </div>

            <div style="text-align: center; margin: 20px 0;">
                <button onclick="consultarStatus(1)" class="button-standard">Consultar</button>
            </div>

            <!-- Área de resultados -->
            <div id="resultados-consulta" style="display: none;">
                <h3>Resultados da Consulta</h3>
                <div id="loading" style="modalMessage: none; text-align: center; margin: 20px 0;">
                    <p>Carregando...</p>
                </div>

                <div class="tabela-container" id="tabela-container" style="display: none;">
                    <div class="table-responsive" style="overflow-x: auto; width: 100%; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                        <table class="tabela-resultados" style="min-width: 800px;">
                            <thead>
                                <tr>
                                    <th class="col-ordem" style="white-space: nowrap;">Nº OS</th>
                                    <th class="col-cliente" style="white-space: nowrap;">Cliente</th>
                                    <th class="col-tipo" style="white-space: nowrap;">Tipo</th>
                                    <th class="col-marca" style="white-space: nowrap;">Modelo</th>
                                    <th class="col-serie" style="white-space: nowrap;">Nº Série</th>
                                    <th class="col-imei" style="white-space: nowrap;">IMEI</th>
                                    <th class="col-status" style="white-space: nowrap;">Status</th>
                                    <th class="col-acoes" style="white-space: nowrap;">Ações</th>
                                </tr>
                            </thead>
                            <tbody id="resultados-body">
                                <!-- Resultados aparecerão aqui -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Paginação -->
                <div id="paginacao" style="text-align: center; margin: 20px 0;">
                    <!-- Controles de paginação aparecerão aqui -->
                </div>
            </div>
        </div>
    `;
}

// Função para visualizar detalhes da OS
function visualizarDetalhesOS(id_os) {
    // Encontrar o botão que foi clicado
    const botao = document.querySelector(
        `button[onclick="visualizarDetalhesOS('${id_os}')"]`,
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

    // Buscar dados da OS
    fetch(`/backend/ordemdeservico/visualizar_os.php?id_os=${id_os}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                abrirModalVisualizarOS(data.data);
            } else {
                mostrarModal("Erro", data.error || "Erro ao carregar OS");
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModal("Erro", "Erro ao carregar dados da OS");
        })
        .finally(() => {
            // Remover estado de loading após completar (sucesso ou erro)
            if (botao) {
                botao.classList.remove("loading");
                botao.disabled = false;
                botao.style.opacity = "1";
                botao.style.cursor = "pointer";
                botao.innerHTML = "✏️"; // Voltar ao ícone de lápis
            }
        });
}

// Variável global para armazenar os dados da OS atual
let currentOSData = null;

// Função para abrir modal de visualização/edição da OS
function abrirModalVisualizarOS(osData) {
    // Armazenar dados da OS globalmente
    currentOSData = osData;

    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-visualizar-os");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-visualizar-os" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 1200px; width: 95%; max-height: 89vh; overflow-y: auto;">
                <div class="modal-header">
                    <h2>Detalhes da OS ${osData.id_os}</h2>
                    <button class="modal-close" onclick="fecharModalVisualizarOS()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="form-editar-os">
                        <input type="hidden" id="edit-id-os" value="${osData.id_os}">

                        <div class="form-row">
                            <div class="form-group">
                                <label for="edit-nome">Nome Completo:</label>
                                <input type="text" id="edit-nome" value="${osData.nome || ""}" readonly style="background-color: #f5f5f5; cursor: pointer;" title="Clique para editar dados do cliente">
                            </div>
                            <div class="form-group">
                                <label for="edit-email">E-mail:</label>
                                <input type="email" id="edit-email" value="${osData.email || ""}" readonly style="background-color: #f5f5f5; cursor: pointer;" title="Clique para editar dados do cliente">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="edit-dispositivo">Tipo de Aparelho:</label>
                                <select id="edit-dispositivo" required onchange="showAparelhoFieldsModal()">
                                    <option value="">Selecione</option>
                                    <option value="celular" ${osData.dispositivo === "celular" ? "selected" : ""}>Celular</option>
                                    <option value="tablet" ${osData.dispositivo === "tablet" ? "selected" : ""}>Tablet</option>
                                    <option value="notebook" ${osData.dispositivo === "notebook" ? "selected" : ""}>Notebook</option>
                                    <option value="desktop" ${osData.dispositivo === "desktop" ? "selected" : ""}>Desktop</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="edit-aparelho-liga">Aparelho Liga:</label>
                                <select id="edit-aparelho-liga">
                                    <option value="sim" ${osData.aparelho_liga === "sim" ? "selected" : ""}>Sim</option>
                                    <option value="não" ${osData.aparelho_liga === "não" ? "selected" : ""}>Não</option>
                                </select>
                            </div>
                        </div>

                        <div id="aparelho-info-modal">
                            <!-- Campos dinâmicos do aparelho aparecerão aqui -->
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="edit-status">Status:</label>
                                <select id="edit-status" required>
                                    <option value="orcamento" ${osData.status === "orcamento" ? "selected" : ""}>Orçamento</option>
                                    <option value="pendente" ${osData.status === "pendente" ? "selected" : ""}>Pendente</option>
                                    <option value="entregue" ${osData.status === "entregue" ? "selected" : ""}>Entregue</option>
                                    <option value="aguardando_peca" ${osData.status === "aguardando_peca" ? "selected" : ""}>Aguardando Peça</option>
                                    <option value="tecnica" ${osData.status === "tecnica" ? "selected" : ""}>Técnica</option>
                                    <option value="pronto" ${osData.status === "pronto" ? "selected" : ""}>Pronto</option>
                                    <option value="avaliacao_garantia" ${osData.status === "avaliacao_garantia" ? "selected" : ""}>Avaliação/Garantia</option>
                                    <option value="cancelada" ${osData.status === "cancelada" ? "selected" : ""}>Cancelada</option>
                                    <option value="aguardando_aprovacao" ${osData.status === "aguardando_aprovacao" ? "selected" : ""}>Aguardando Aprovação</option>
                                    <option value="urgente" ${osData.status === "urgente" ? "selected" : ""}>Urgente</option>
                                    <option value="devolucao_com_custo" ${osData.status === "devolucao_com_custo" ? "selected" : ""}>Devolução com Custo</option>
                                    <option value="devolucao_sem_custo" ${osData.status === "devolucao_sem_custo" ? "selected" : ""}>Devolução sem Custo</option>
                                    <option value="bancada_tecnico" ${osData.status === "bancada_tecnico" ? "selected" : ""}>Bancada Técnico</option>
                                    <option value="em_teste" ${osData.status === "em_teste" ? "selected" : ""}>Em Teste</option>
                                    <option value="nao_apresentou_defeito" ${osData.status === "nao_apresentou_defeito" ? "selected" : ""}>Não Apresentou Defeito</option>
                                    <option value="nao_aprovado_devolucao" ${osData.status === "nao_aprovado_devolucao" ? "selected" : ""}>Não Aprovado/Devolução</option>
                                    <option value="rma_defeito" ${osData.status === "rma_defeito" ? "selected" : ""}>RMA (Defeito)</option>
                                    <option value="sem_reparo" ${osData.status === "sem_reparo" ? "selected" : ""}>Sem Reparo</option>
                                    <option value="servico_em_execucao" ${osData.status === "servico_em_execucao" ? "selected" : ""}>Serviço em Execução</option>
                                    <option value="garantia" ${osData.status === "garantia" ? "selected" : ""}>Garantia</option>
                                    <option value="em_andamento" ${osData.status === "em_andamento" ? "selected" : ""}>Em Andamento</option>
                                    <option value="concluido" ${osData.status === "concluido" ? "selected" : ""}>Concluído</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="edit-pago">Pago:</label>
                                <select id="edit-pago" name="pago" onchange="toggleVendaInfoModal()">
                                    <option value="a_decidir" ${osData.pago === "a_decidir" || !osData.pago ? "selected" : ""}>A decidir</option>
                                    <option value="sim" ${osData.pago === "sim" ? "selected" : ""}>Sim</option>
                                    <option value="nao" ${osData.pago === "nao" ? "selected" : ""}>Não</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="edit-diagnostico">Diagnóstico:</label>
                                <textarea id="edit-diagnostico" rows="3">${osData.diagnostico || ""}</textarea>
                            </div>
                            <div class="form-group">
                                <label for="edit-observacao">Observações:</label>
                                <textarea id="edit-observacao" rows="3">${osData.observacao || ""}</textarea>
                            </div>
                        </div>

                        ${
                            osData.fotos && osData.fotos.trim()
                                ? `
                        <div class="form-group">
                            <label>Fotos do Dispositivo:</label>
                            <div class="fotos-container">
                                ${osData.fotos
                                    .split(",")
                                    .map(
                                        (foto) => `
                                    <img src="fotos/${foto.trim()}" alt="Foto do Dispositivo" class="foto-aparelho" onclick="abrirFotoModal('fotos/${foto.trim()}')">
                                `,
                                    )
                                    .join("")}
                            </div>
                        </div>`
                                : ""
                        }

                        <!-- Seção de Produtos -->
                        <div class="form-section" id="secao-produtos-os-edit">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                <h3 style="margin: 0;">Produtos Adicionados</h3>
                                <button type="button" onclick="abrirModalAdicionarProdutoOSEdit(${osData.id_os})" style="background: #52c41a; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">+ADICIONAR PRODUTO</button>
                            </div>
                            <div class="modal-table-container">
                                <table id="tabela-produtos-os-edit" style="width: 100%; min-width: 700px; border-collapse: separate; border-spacing: 0; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 0.5rem; overflow: hidden;">
                                    <thead>
                                        <tr style="background: var(--bg-tertiary);">
                                            <th style="padding: 0.75rem; text-align: left; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 200px;">NOME DO PRODUTO</th>
                                            <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 100px;">PREÇO UNIT.</th>
                                            <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 100px;">QUANTIDADE</th>
                                            <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 110px;">DESCONTO (%)</th>
                                            <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 120px;">VALOR FINAL</th>
                                            <th style="padding: 0.75rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 80px;">AÇÃO</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tbody-produtos-os-edit">
                                        <tr>
                                            <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                                                Nenhum produto adicionado
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- Informações de Venda -->
                        <div id="venda-info-modal" style="display: none;">
                            <h3>Informações de Venda</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="edit-metodo-pagamento">Método de Pagamento:</label>
                                    <select id="edit-metodo-pagamento" name="metodo_pagamento" onchange="toggleParcelasModal()">
                                        <option value="" disabled ${!osData.metodo_pagamento ? "selected" : ""}>Selecione...</option>
                                        <option value="dinheiro" ${osData.metodo_pagamento === "dinheiro" ? "selected" : ""}>Dinheiro</option>
                                        <option value="pix" ${osData.metodo_pagamento === "pix" ? "selected" : ""}>PIX</option>
                                        <option value="cartao_debito" ${osData.metodo_pagamento === "cartao_debito" ? "selected" : ""}>Cartão de Débito</option>
                                        <option value="cartao_credito" ${osData.metodo_pagamento === "cartao_credito" ? "selected" : ""}>Cartão de Crédito</option>
                                    </select>
                                </div>
                                <div class="form-group" id="parcelas-group-modal" style="display: ${osData.metodo_pagamento === "cartao_credito" ? "block" : "none"};">
                                    <label for="edit-parcelas">Parcelas:</label>
                                    <input type="number" id="edit-parcelas" name="parcelas" min="1" max="12" value="${osData.parcelas || 1}">
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label for="edit-valor-total">Valor Total:</label>
                                    <input type="number" id="edit-valor-total" name="valor_total" step="0.01" min="0" value="${osData.valor_total && osData.valor_total > 0 ? osData.valor_total : "0"}">
                                </div>
                                <div class="form-group">
                                    <label for="edit-valor-pago">Valor Pago:</label>
                                    <input type="number" id="edit-valor-pago" name="valor_pago" step="0.01" min="0" value="${osData.valor_pago && osData.valor_pago > 0 ? osData.valor_pago : "0"}" onchange="calcularValorRestanteModal()">
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="edit-valor-restante">Faltando Pagar:</label>
                                <input type="number" id="edit-valor-restante" name="valor_restante" step="1" min="0" value="${osData.valor_restante && osData.valor_restante > 0 ? osData.valor_restante : "0"}" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                            </div>
                        </div>

                        <div class="modal-footer">
                            <button type="submit" class="btn-primary">Atualizar Ordem de Serviço</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- Modal para editar dados do cliente -->
        <div id="modal-editar-cliente" class="modal" style="display: none; z-index: 3000;">
            <div class="modal-content" style="max-width: 600px; background: var(--bg-primary); margin: 5% auto; max-height: 89vh; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); border: 1px solid var(--border-color);">
                <div class="modal-header">
                    <h2>Dados do Cliente</h2>
                    <button class="modal-close" onclick="fecharModalEditarCliente()">&times;</button>
                </div>
                <div style="padding: 1rem 0;">
                    <form id="form-editar-cliente">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="cliente-cpfcnpj">CPF/CNPJ:</label>
                                <input type="text" id="cliente-cpfcnpj" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                            </div>
                            <div class="form-group">
                                <label for="cliente-nome">Nome:</label>
                                <input type="text" id="cliente-nome" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="cliente-email">E-mail:</label>
                                <input type="email" id="cliente-email" required>
                            </div>
                            <div class="form-group">
                                <label for="cliente-celular">Celular:</label>
                                <input type="text" id="cliente-celular" placeholder="(00) 00000-0000" maxlength="15" oninput="formatarTelefone(this)" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="cliente-cep">CEP:</label>
                                <input type="text" id="cliente-cep" placeholder="00000-000" maxlength="9" oninput="formatarCEP(this)" onblur="buscarCEPCliente()" required>
                            </div>
                            <div class="form-group">
                                <label for="cliente-cidade">Cidade:</label>
                                <input type="text" id="cliente-cidade" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="cliente-endereco">Endereço:</label>
                                <input type="text" id="cliente-endereco" required>
                            </div>
                            <div class="form-group">
                                <label for="cliente-bairro">Bairro:</label>
                                <input type="text" id="cliente-bairro" required>
                            </div>
                        </div>
                        <div class="modal-footer" style="text-align: center; margin-top: 0.3rem;">
                            <button type="button" onclick="fecharModalEditarCliente()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; margin-right: 1rem;">Cancelar</button>
                            <button type="submit" style="padding: 0.75rem 1.5rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600;">Atualizar Cliente</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- Modal para adicionar produtos na OS -->
        <div id="modal-adicionar-produto-os-edit" class="modal" style="display: none; z-index: 2500;">
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>Adicionar Produto à OS</h2>
                    <button class="modal-close" onclick="fecharModalAdicionarProdutoOSEdit()">&times;</button>
                </div>
                <div style="padding: 1rem;">
                    <div class="grid grid-cols-2 gap-4" style="margin-bottom: 1rem;">
                        <div class="form-group">
                            <label for="codigo-produto-os-edit">Código do Produto:</label>
                            <input type="text" id="codigo-produto-os-edit" placeholder="Digite o código" 
                                   oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                        </div>
                        <div class="form-group">
                            <label for="nome-produto-os-edit">Nome do Produto:</label>
                            <input type="text" id="nome-produto-os-edit" placeholder="Digite o nome">
                        </div>
                    </div>
                    <div style="text-align: center; margin-bottom: 1rem;">
                        <button type="button" onclick="buscarProdutosOSEdit()" class="btn-success">Buscar</button>
                    </div>
                    <div id="resultados-produtos-os-edit" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                        <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
                            Digite um código ou nome e clique em Buscar
                        </div>
                    </div>
                    <div style="text-align: center; margin-top: 1rem;">
                        <button type="button" onclick="adicionarProdutosSelecionadosOSEdit()" class="btn-success">Adicionar Selecionados</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Inicializar os campos dinâmicos com os dados atuais
    // Preencher campos básicos
    // Formatar CPF/CNPJ para exibição
    let cpfcnpjFormatado = "";
    if (osData.cpfcnpj) {
        const cpfcnpjLimpo = osData.cpfcnpj.replace(/\D/g, "");
        if (cpfcnpjLimpo.length === 11) {
            // CPF
            cpfcnpjFormatado = cpfcnpjLimpo.replace(
                /(\d{3})(\d{3})(\d{3})(\d{2})/,
                "$1.$2.$3-$4",
            );
        } else if (cpfcnpjLimpo.length === 14) {
            // CNPJ
            cpfcnpjFormatado = cpfcnpjLimpo.replace(
                /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
                "$1.$2.$3/$4-$5",
            );
        } else {
            cpfcnpjFormatado = osData.cpfcnpj;
        }
    }

    document.getElementById("edit-nome").value =
        `${osData.nome || ""} ${cpfcnpjFormatado ? `(${cpfcnpjFormatado})` : ""}`;
    document.getElementById("edit-email").value = osData.email || "";
    document.getElementById("edit-dispositivo").value =
        osData.dispositivo || "";
    document.getElementById("edit-status").value = osData.status || "";
    document.getElementById("edit-diagnostico").value =
        osData.diagnostico || "";
    document.getElementById("edit-observacao").value = osData.observacao || "";
    document.getElementById("edit-aparelho-liga").value =
        osData.aparelho_liga || "sim";
    document.getElementById("edit-pago").value = osData.pago || "a_decidir";

    // Inicializar campos de pagamento
    if (document.getElementById("edit-metodo-pagamento")) {
        document.getElementById("edit-metodo-pagamento").value =
            osData.metodo_pagamento || "";
    }
    if (document.getElementById("edit-parcelas")) {
        document.getElementById("edit-parcelas").value = osData.parcelas || 1;
    }
    if (document.getElementById("edit-valor-total")) {
        document.getElementById("edit-valor-total").value =
            osData.valor_total || 0;
    }
    if (document.getElementById("edit-valor-pago")) {
        document.getElementById("edit-valor-pago").value =
            osData.valor_pago || 0;
    }
    if (document.getElementById("edit-valor-restante")) {
        document.getElementById("edit-valor-restante").value =
            osData.valor_restante || 0;
    }

    // Mostrar/ocultar seções baseado no status de pagamento
    toggleVendaInfoModal();
    toggleParcelasModal();

    // Gerar campos dinâmicos
    showAparelhoFieldsModal();

    // Carregar produtos da OS
    carregarProdutosOS(osData.id_os);

    // Preencher campos específicos do aparelho após gerar os campos dinâmicos
    setTimeout(() => {
        if (document.getElementById("edit-marca")) {
            document.getElementById("edit-marca").value = osData.marca || "";
        }
        if (document.getElementById("edit-modelo")) {
            document.getElementById("edit-modelo").value = osData.modelo || "";
        }
        if (document.getElementById("edit-cor")) {
            document.getElementById("edit-cor").value = osData.cor || "";
        }
        if (document.getElementById("edit-serial")) {
            document.getElementById("edit-serial").value = osData.serial || "";
        }
        if (document.getElementById("edit-imei")) {
            document.getElementById("edit-imei").value = osData.imei || "";
        }
        if (document.getElementById("edit-defeito")) {
            document.getElementById("edit-defeito").value =
                osData.defeito || "";
        }
        if (document.getElementById("edit-pin")) {
            document.getElementById("edit-pin").value = osData.pin || "";
        }

        // Preencher campos de fonte e bateria
        if (document.getElementById("edit-fonte")) {
            document.getElementById("edit-fonte").value = osData.fonte || "";
        }
        if (document.getElementById("edit-bateria")) {
            document.getElementById("edit-bateria").value =
                osData.bateria || "";
        }
    }, 100);

    // Adicionar evento de submit ao formulário
    document
        .getElementById("form-editar-os")
        .addEventListener("submit", function (e) {
            e.preventDefault();
            atualizarOS();
        });

    // Adicionar event listeners para campos readonly com efeito de loading
    const nomeFieldOS = document.getElementById("edit-nome");
    const emailFieldOS = document.getElementById("edit-email");

    if (nomeFieldOS) {
        nomeFieldOS.addEventListener("click", function () {
            abrirModalEditarCliente();
        });
    }

    if (emailFieldOS) {
        emailFieldOS.addEventListener("click", function () {
            abrirModalEditarCliente();
        });
    }

    // Adicionar evento de submit ao formulário de edição de cliente
    document
        .getElementById("form-editar-cliente")
        .addEventListener("submit", function (e) {
            e.preventDefault();
            atualizarDadosCliente();
        });
}

// Função para mostrar campos dinâmicos no modal de edição
function showAparelhoFieldsModal() {
    const tipoAparelho = document.getElementById("edit-dispositivo").value;
    const aparelhoInfoContainer = document.getElementById(
        "aparelho-info-modal",
    );

    if (!aparelhoInfoContainer) return;

    let aparelhoInfoHTML = "";

    if (tipoAparelho === "celular") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-marca">Marca do Aparelho:</label>
                    <input type="text" id="edit-marca">
                </div>
                <div class="form-group">
                    <label for="edit-modelo">Modelo:</label>
                    <input type="text" id="edit-modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-cor">Cor:</label>
                    <input type="text" id="edit-cor">
                </div>
                <div class="form-group">
                    <label for="edit-serial">Número de Série:</label>
                    <input type="text" id="edit-serial">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-imei">IMEI:</label>
                    <input type="text" id="edit-imei" required placeholder="Digite os 15 números do IMEI" maxlength="15"
                    oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                </div>
                <div class="form-group">
                    <label for="edit-pin">PIN (Senha):</label>
                    <input type="text" id="edit-pin" placeholder="Digite o PIN do aparelho">
                </div>
            </div>
            <div class="form-group">
                <label for="edit-defeito">Defeito do Aparelho:</label>
                <textarea id="edit-defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
        `;
    } else if (tipoAparelho === "tablet") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-marca">Marca do Aparelho:</label>
                    <input type="text" id="edit-marca">
                </div>
                <div class="form-group">
                    <label for="edit-modelo">Modelo:</label>
                    <input type="text" id="edit-modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-cor">Cor:</label>
                    <input type="text" id="edit-cor">
                </div>
                <div class="form-group">
                    <label for="edit-serial">Número de Série:</label>
                    <input type="text" id="edit-serial">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-pin">PIN (Senha):</label>
                    <input type="text" id="edit-pin" placeholder="Digite o PIN do aparelho">
                </div>
                <div class="form-group"></div>
            </div>
            <div class="form-group">
                <label for="edit-defeito">Defeito do Aparelho:</label>
                <textarea id="edit-defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
        `;
    } else if (tipoAparelho === "notebook") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-marca">Marca do Aparelho:</label>
                    <input type="text" id="edit-marca">
                </div>
                <div class="form-group">
                    <label for="edit-modelo">Modelo:</label>
                    <input type="text" id="edit-modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-cor">Cor:</label>
                    <input type="text" id="edit-cor">
                </div>
                <div class="form-group">
                    <label for="edit-serial">Número de Série:</label>
                    <input type="text" id="edit-serial">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-pin">PIN (Senha):</label>
                    <input type="text" id="edit-pin" placeholder="Digite o PIN do aparelho">
                </div>
                <div class="form-group"></div>
            </div>
            <div class="form-group">
                <label for="edit-defeito">Defeito do Aparelho:</label>
                <textarea id="edit-defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-fonte">Está sendo enviado com Fonte de Carregamento? *</label>
                    <select id="edit-fonte" name="fonte" required>
                        <option value="">Selecione</option>
                        <option value="sim" ${currentOSData && currentOSData.fonte === "sim" ? "selected" : ""}>Sim</option>
                        <option value="não" ${currentOSData && (currentOSData.fonte === "não" || currentOSData.fonte === "nao") ? "selected" : ""}>Não</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="edit-bateria">Está sendo enviado com Bateria? *</label>
                    <select id="edit-bateria" name="bateria" required>
                        <option value="">Selecione</option>
                        <option value="sim" ${currentOSData && currentOSData.bateria === "sim" ? "selected" : ""}>Sim</option>
                        <option value="não" ${currentOSData && (currentOSData.bateria === "não" || currentOSData.bateria === "nao") ? "selected" : ""}>Não</option>
                    </select>
                </div>
            </div>
        `;
    } else if (tipoAparelho === "desktop") {
        aparelhoInfoHTML += `
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-marca">Marca do Aparelho:</label>
                    <input type="text" id="edit-marca">
                </div>
                <div class="form-group">
                    <label for="edit-modelo">Modelo:</label>
                    <input type="text" id="edit-modelo">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-cor">Cor:</label>
                    <input type="text" id="edit-cor">
                </div>
                <div class="form-group">
                    <label for="edit-serial">Número de Série:</label>
                    <input type="text" id="edit-serial">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-pin">PIN (Senha):</label>
                    <input type="text" id="edit-pin" placeholder="Digite o PIN do aparelho">
                </div>
                <div class="form-group"></div>
            </div>
            <div class="form-group">
                <label for="edit-defeito">Defeito do Aparelho:</label>
                <textarea id="edit-defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
        `;
    }

    aparelhoInfoContainer.innerHTML = aparelhoInfoHTML;
}

// Variáveis para controle de loading na OS
let isLoadingClienteOS = false;
let isLoadingCEPOS = false;

// Função para adicionar efeito de loading nos campos readonly da OS
function adicionarEfeitoLoadingCampoOS(elemento) {
    if (!elemento) return;

    elemento.style.background =
        "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)";
    elemento.style.backgroundSize = "200% 100%";
    elemento.style.animation = "loading 1.5s infinite";
    elemento.style.cursor = "wait";

    // Adicionar CSS de animação se não existir
    if (!document.getElementById("loading-cliente-os-style")) {
        const style = document.createElement("style");
        style.id = "loading-cliente-os-style";
        style.textContent = `
            @keyframes loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Função para remover efeito de loading dos campos readonly da OS
function removerEfeitoLoadingCampoOS(elemento) {
    if (!elemento) return;

    elemento.style.background = "#f5f5f5";
    elemento.style.backgroundSize = "auto";
    elemento.style.animation = "none";
    elemento.style.cursor = "pointer";
}

// Função para adicionar efeito de loading no campo CEP da OS
function adicionarEfeitoLoadingCEPOS(elemento) {
    if (!elemento) return;

    elemento.style.background =
        "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)";
    elemento.style.backgroundSize = "200% 100%";
    elemento.style.animation = "loading 1.5s infinite";
    elemento.style.cursor = "wait";

    // Adicionar CSS de animação se não existir
    if (!document.getElementById("loading-cep-os-style")) {
        const style = document.createElement("style");
        style.id = "loading-cep-os-style";
        style.textContent = `
            @keyframes loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Função para remover efeito de loading do campo CEP da OS
function removerEfeitoLoadingCEPOS(elemento) {
    if (!elemento) return;

    elemento.style.background = "";
    elemento.style.backgroundSize = "auto";
    elemento.style.animation = "none";
    elemento.style.cursor = "";
}

// Função para adicionar efeito de loading no campo CPF/CNPJ
function adicionarEfeitoLoadingCPFCNPJ(elemento) {
    if (!elemento) return;

    elemento.style.background =
        "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)";
    elemento.style.backgroundSize = "200% 100%";
    elemento.style.animation = "loading 1.5s infinite";
    elemento.style.cursor = "wait";

    // Adicionar CSS de animação se não existir
    if (!document.getElementById("loading-cpfcnpj-style")) {
        const style = document.createElement("style");
        style.id = "loading-cpfcnpj-style";
        style.textContent = `
            @keyframes loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Função para remover efeito de loading do campo CPF/CNPJ
function removerEfeitoLoadingCPFCNPJ(elemento) {
    if (!elemento) return;

    elemento.style.background = "";
    elemento.style.backgroundSize = "auto";
    elemento.style.animation = "none";
    elemento.style.cursor = "";
}

// Função para abrir modal de edição de cliente
function abrirModalEditarCliente() {
    if (!currentOSData) {
        mostrarModal("Erro", "Dados da OS não encontrados");
        return;
    }

    // Verificar se já está carregando
    if (isLoadingClienteOS) {
        return;
    }

    // Marcar como carregando
    isLoadingClienteOS = true;

    // Adicionar efeito de loading nos campos
    const nomeField = document.getElementById("edit-nome");
    const emailField = document.getElementById("edit-email");

    adicionarEfeitoLoadingCampoOS(nomeField);
    adicionarEfeitoLoadingCampoOS(emailField);

    const modal = document.getElementById("modal-editar-cliente");
    if (modal) {
        modal.style.display = "block";

        // Buscar dados completos do cliente
        const cpfcnpj = currentOSData.cpfcnpj;
        if (cpfcnpj) {
            buscarDadosCompletoCliente(cpfcnpj).finally(() => {
                // Remover efeito de loading e desmarcar carregamento
                removerEfeitoLoadingCampoOS(nomeField);
                removerEfeitoLoadingCampoOS(emailField);
                isLoadingClienteOS = false;
            });
        } else {
            mostrarModal("Erro", "CPF/CNPJ do cliente não encontrado");
            // Remover efeito de loading em caso de erro
            removerEfeitoLoadingCampoOS(nomeField);
            removerEfeitoLoadingCampoOS(emailField);
            isLoadingClienteOS = false;
        }
    }
}

// Função para fechar modal de edição de cliente
function fecharModalEditarCliente() {
    const modal = document.getElementById("modal-editar-cliente");
    if (modal) {
        modal.style.display = "none";
    }
}

// Função para buscar dados completos do cliente
function buscarDadosCompletoCliente(cpfcnpj) {
    return fetch(
        `/backend/buscar_cliente.php?cpfcnpj=${encodeURIComponent(cpfcnpj)}`,
    )
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.cliente) {
                preencherModalCliente(data.cliente);
            } else {
                mostrarModal("Erro", "Erro ao carregar dados do cliente");
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar cliente:", error);
            mostrarModal("Erro", "Erro ao carregar dados do cliente");
        });
}

// Função para preencher modal com dados do cliente
function preencherModalCliente(cliente) {
    // Formatar CPF/CNPJ para exibição usando o CPF/CNPJ original dos dados da OS
    let cpfcnpjFormatado = "";
    const cpfcnpjOriginal = currentOSData.cpfcnpj || cliente.cpfcnpj;

    if (cpfcnpjOriginal) {
        const cpfcnpjLimpo = cpfcnpjOriginal.replace(/\D/g, "");
        if (cpfcnpjLimpo.length === 11) {
            // CPF
            cpfcnpjFormatado = cpfcnpjLimpo.replace(
                /(\d{3})(\d{3})(\d{3})(\d{2})/,
                "$1.$2.$3-$4",
            );
        } else if (cpfcnpjLimpo.length === 14) {
            // CNPJ
            cpfcnpjFormatado = cpfcnpjLimpo.replace(
                /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
                "$1.$2.$3/$4-$5",
            );
        } else {
            cpfcnpjFormatado = cpfcnpjOriginal;
        }
    }

    document.getElementById("cliente-cpfcnpj").value = cpfcnpjFormatado;
    document.getElementById("cliente-nome").value = cliente.nome || "";
    document.getElementById("cliente-email").value = cliente.email || "";

    // Formatar celular
    const celularInput = document.getElementById("cliente-celular");
    celularInput.value = cliente.celular || "";
    if (celularInput.value) {
        formatarTelefone(celularInput);
    }

    // Formatar CEP
    const cepInput = document.getElementById("cliente-cep");
    cepInput.value = cliente.cep || "";
    if (cepInput.value) {
        formatarCEP(cepInput);
    }

    document.getElementById("cliente-cidade").value = cliente.cidade || "";
    document.getElementById("cliente-endereco").value = cliente.endereco || "";
    document.getElementById("cliente-bairro").value = cliente.bairro || "";
}

// Função para buscar CEP no modal de cliente
function buscarCEPCliente() {
    const cepInput = document.getElementById("cliente-cep");
    const cep = cepInput.value.replace(/\D/g, "");

    // Verificar se já está carregando
    if (isLoadingCEPOS) {
        return;
    }

    // Limpar mensagem de erro anterior se existir
    cepInput.setCustomValidity("");

    if (cep.length === 8) {
        // Marcar como carregando
        isLoadingCEPOS = true;

        // Adicionar efeito de loading no campo CEP
        adicionarEfeitoLoadingCEPOS(cepInput);

        fetch(`https://viacep.com.br/ws/${cep}/json/`)
            .then((response) => response.json())
            .then((data) => {
                if (data.erro) {
                    mostrarModalErro("Erro", "CEP não encontrado");
                } else {
                    document.getElementById("cliente-endereco").value =
                        data.logradouro || "";
                    document.getElementById("cliente-bairro").value =
                        data.bairro || "";
                    document.getElementById("cliente-cidade").value =
                        data.localidade || "";
                }
            })
            .catch((error) => {
                console.error("Erro ao buscar CEP:", error);
                mostrarModalErro("Erro", "Erro ao buscar CEP");
            })
            .finally(() => {
                // Remover efeito de loading e desmarcar carregamento
                removerEfeitoLoadingCEPOS(cepInput);
                isLoadingCEPOS = false;
            });
    } else if (cep.length > 0 && cep.length < 8) {
        // Não mostrar erro se o CEP ainda está sendo digitado
        return;
    } else if (cep.length === 0) {
        // CEP foi limpo, limpar campos relacionados
        document.getElementById("cliente-endereco").value = "";
        document.getElementById("cliente-bairro").value = "";
        document.getElementById("cliente-cidade").value = "";
    }
}

// Função para fechar modal de visualização
function fecharModalVisualizarOS(event) {
    if (event && event.target !== event.currentTarget) return;

    const modal = document.getElementById("modal-visualizar-os");
    if (modal) {
        modal.remove();
    }
}

// Função para atualizar OS
function atualizarOS() {
    // Encontrar o botão de atualizar
    const botaoAtualizar = document.querySelector(
        '#form-editar-os button[type="submit"]',
    );

    // Verificar se já está em estado de loading
    if (botaoAtualizar && botaoAtualizar.disabled) {
        return; // Sai da função se já estiver processando
    }

    // Adicionar estado de loading ao botão
    if (botaoAtualizar) {
        botaoAtualizar.disabled = true;
        botaoAtualizar.style.opacity = "0.6";
        botaoAtualizar.style.cursor = "not-allowed";
        botaoAtualizar.innerHTML = "⏳ Atualizando...";
    }

    // Coletando dados do formulário
    const formData = new FormData();
    formData.append("id_os", document.getElementById("edit-id-os").value);
    formData.append("nome", currentOSData.nome); // Usar dados originais já que o campo é readonly
    formData.append("email", currentOSData.email); // Usar dados originais já que o campo é readonly
    formData.append("cpfcnpj", currentOSData.cpfcnpj); // CPF/CNPJ não editável, mas necessário para identificar o cliente
    formData.append(
        "dispositivo",
        document.getElementById("edit-dispositivo").value,
    );
    formData.append(
        "marca",
        document.getElementById("edit-marca")?.value || "",
    );
    formData.append(
        "modelo",
        document.getElementById("edit-modelo")?.value || "",
    );
    formData.append("cor", document.getElementById("edit-cor")?.value || "");
    formData.append(
        "serial",
        document.getElementById("edit-serial")?.value || "",
    );
    formData.append("imei", document.getElementById("edit-imei")?.value || "");
    formData.append("pin", document.getElementById("edit-pin")?.value || "");
    formData.append(
        "defeito",
        document.getElementById("edit-defeito")?.value || "",
    );
    formData.append("status", document.getElementById("edit-status").value);
    formData.append(
        "diagnostico",
        document.getElementById("edit-diagnostico")?.value || "",
    );
    formData.append(
        "observacao",
        document.getElementById("edit-observacao")?.value || "",
    );
    formData.append(
        "aparelho_liga",
        document.getElementById("edit-aparelho-liga")?.value || "sim",
    );

    // Capturar fonte e bateria dos selects
    const fonteSelect = document.getElementById("edit-fonte");
    const bateriaSelect = document.getElementById("edit-bateria");
    let fonteValue = fonteSelect ? fonteSelect.value : "não";
    let bateriaValue = bateriaSelect ? bateriaSelect.value : "não";

    // Corrigir valores para serem compatíveis com o banco
    if (fonteValue === "nao") fonteValue = "não";
    if (bateriaValue === "nao") bateriaValue = "não";

    formData.append("fonte", fonteValue);
    formData.append("bateria", bateriaValue);

    // Adicionar produtos atualizados
    const produtosAtualizados = [];
    const tbodyEdit = document.getElementById("tbody-produtos-os-edit");
    if (tbodyEdit) {
        Array.from(tbodyEdit.rows).forEach((row) => {
            // Verificar se a linha tem dados válidos (não é a mensagem "Nenhum produto adicionado")
            if (row.cells.length > 1 && row.dataset.idProduto) {
                const idProduto = row.dataset.idProduto;
                const idItem = row.dataset.idItem; // ID do item na tabela itensos

                // Verificar se os elementos existem antes de acessar suas propriedades
                const quantidadeElement = row.querySelector(
                    ".quantidade-input-os-edit",
                );
                const descontoElement = row.querySelector(
                    ".desconto-input-os-edit",
                );

                if (quantidadeElement && descontoElement) {
                    const quantidade = quantidadeElement.value;
                    const desconto = descontoElement.value;
                    const precoUnitario = row.dataset.preco;

                    produtosAtualizados.push({
                        id_estoque: idProduto,
                        id_item_os: idItem, // Incluir ID do item para atualização
                        quantidade: quantidade,
                        desconto: desconto,
                        preco_unitario: precoUnitario,
                    });
                }
            }
        });
    }
    formData.append("itens_atualizados", JSON.stringify(produtosAtualizados));

    fetch("/backend/ordemdeservico/atualizar_os.php", {
        method: "POST",
        body: formData,
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                fecharModalVisualizarOS();
                mostrarModalSucessoOS("Sucesso", "OS atualizada com sucesso!");
                // Recarregar apenas a tabela mantendo os filtros
                recarregarTabelaOS();
            } else {
                mostrarModal("Erro", data.error || "Erro ao atualizar OS");
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModal("Erro", "Erro ao atualizar OS");
        })
        .finally(() => {
            // Restaurar estado original do botão após completar (sucesso ou erro)
            if (botaoAtualizar) {
                botaoAtualizar.disabled = false;
                botaoAtualizar.style.opacity = "1";
                botaoAtualizar.style.cursor = "pointer";
                botaoAtualizar.innerHTML = "Atualizar";
            }
        });
}

// Função para mostrar modal de sucesso específico para OS
function mostrarModalSucessoOS(titulo, mensagem) {
    const modalHtml = `
        <div id="modal-sucesso-os" class="modal" style="display: block; z-index: 3000;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 450px; text-align: center; border: 2px solid #52c41a;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #52c41a; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">✓</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">${titulo}</h2>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">${mensagem}</p>
                </div>
                <div style="text-align: center;">
                    <button type="button" onclick="fecharModalSucessoOS()" style="padding: 0.75rem 2rem; background: #52c41a; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
}

// Função para fechar modal de sucesso da OS
function fecharModalSucessoOS() {
    const modal = document.getElementById("modal-sucesso-os");
    if (modal) {
        modal.remove();
    }
}

// Função para recarregar apenas a tabela mantendo os filtros
function recarregarTabelaOS() {
    // Verificar se estamos na página de consulta de OS
    const tabelaContainer = document.getElementById("tabela-container");
    if (tabelaContainer && tabelaContainer.style.display !== "none") {
        // Capturar página atual se existe paginação
        const paginacaoAtual = document.querySelector(
            ".pagination-controls .active",
        );
        const paginaAtual = paginacaoAtual
            ? parseInt(paginacaoAtual.textContent)
            : 1;

        // Fazer nova consulta mantendo os filtros
        consultarStatus(paginaAtual);
    }
}

// Função para atualizar dados do cliente
function atualizarDadosCliente() {
    const formData = new FormData();
    formData.append("cpfcnpj", currentOSData.cpfcnpj); // CPF original sem formatação
    formData.append("nome", document.getElementById("cliente-nome").value);
    formData.append("email", document.getElementById("cliente-email").value);
    formData.append(
        "celular",
        document.getElementById("cliente-celular").value.replace(/\D/g, ""),
    );
    formData.append(
        "cep",
        document.getElementById("cliente-cep").value.replace(/\D/g, ""),
    );
    formData.append("cidade", document.getElementById("cliente-cidade").value);
    formData.append(
        "endereco",
        document.getElementById("cliente-endereco").value,
    );
    formData.append("bairro", document.getElementById("cliente-bairro").value);

    fetch("/backend/atualizar_cliente.php", {
        method: "POST",
        body: formData,
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                fecharModalEditarCliente();
                mostrarModal(
                    "Sucesso",
                    "Dados do cliente atualizados com sucesso!",
                );

                // Atualizar os campos no modal principal
                const cpfcnpjLimpo = currentOSData.cpfcnpj.replace(/\D/g, "");
                let cpfcnpjFormatado = "";
                if (cpfcnpjLimpo.length === 11) {
                    cpfcnpjFormatado = cpfcnpjLimpo.replace(
                        /(\d{3})(\d{3})(\d{3})(\d{2})/,
                        "$1.$2.$3-$4",
                    );
                } else if (cpfcnpjLimpo.length === 14) {
                    cpfcnpjFormatado = cpfcnpjLimpo.replace(
                        /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
                        "$1.$2.$3/$4-$5",
                    );
                } else {
                    cpfcnpjFormatado = currentOSData.cpfcnpj;
                }

                document.getElementById("edit-nome").value =
                    `${document.getElementById("cliente-nome").value} ${cpfcnpjFormatado ? `(${cpfcnpjFormatado})` : ""}`;
                document.getElementById("edit-email").value =
                    document.getElementById("cliente-email").value;
            } else {
                mostrarModal(
                    "Erro",
                    data.error || "Erro ao atualizar dados do cliente",
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModal("Erro", "Erro ao atualizar dados do cliente");
        });
}

// Funções para controle do modal de edição de OS

// Toggle para mostrar/ocultar informações de venda no modal
function toggleVendaInfoModal() {
    const pagoSelect = document.getElementById("edit-pago");
    const vendaInfo = document.getElementById("venda-info-modal");

    if (pagoSelect && vendaInfo) {
        if (pagoSelect.value === "nao") {
            vendaInfo.style.display = "block";
        } else {
            vendaInfo.style.display = "none";
        }
    }
}

// Toggle para mostrar/ocultar parcelas no modal
function toggleParcelasModal() {
    const metodoSelect = document.getElementById("edit-metodo-pagamento");
    const parcelasGroup = document.getElementById("parcelas-group-modal");

    if (metodoSelect && parcelasGroup) {
        if (metodoSelect.value === "cartao_credito") {
            parcelasGroup.style.display = "block";
        } else {
            parcelasGroup.style.display = "none";
            const parcelasInput = document.getElementById("edit-parcelas");
            if (parcelasInput) parcelasInput.value = 1;
        }
    }
}

// Calcular valor restante no modal
function calcularValorRestanteModal() {
    const valorTotalInput = document.getElementById("edit-valor-total");
    const valorPagoInput = document.getElementById("edit-valor-pago");
    const valorRestanteInput = document.getElementById("edit-valor-restante");

    if (valorTotalInput && valorPagoInput && valorRestanteInput) {
        const valorTotal = parseFloat(valorTotalInput.value) || 0;
        const valorPago = parseFloat(valorPagoInput.value) || 0;
        const valorRestante = valorTotal - valorPago;
        valorRestanteInput.value = valorRestante.toFixed(2);
    }
}

// Abrir modal para adicionar produto à OS em edição
function abrirModalAdicionarProdutoOSEdit(idOS) {
    const modal = document.getElementById("modal-adicionar-produto-os-edit");
    if (modal) {
        modal.style.display = "block";
        document.getElementById("codigo-produto-os-edit").value = "";
        document.getElementById("nome-produto-os-edit").value = "";
        document.getElementById("resultados-produtos-os-edit").innerHTML =
            '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Digite um código ou nome e clique em Buscar</div>';
    }
}

// Fechar modal de adicionar produto na OS
function fecharModalAdicionarProdutoOSEdit() {
    const modal = document.getElementById("modal-adicionar-produto-os-edit");
    if (modal) {
        modal.style.display = "none";
    }
}

// Buscar produtos para adicionar na OS em edição
async function buscarProdutosOSEdit() {
    const codigoElement = document.getElementById("codigo-produto-os-edit");
    const nomeElement = document.getElementById("nome-produto-os-edit");

    if (!codigoElement || !nomeElement) {
        mostrarModal("Erro", "Elementos do formulário não encontrados");
        return;
    }

    const codigo = codigoElement.value.trim();
    const nome = nomeElement.value.trim();

    if (!codigo && !nome) {
        mostrarModal("Erro", "Digite um código ou nome do produto para buscar");
        return;
    }

    // Encontrar o botão buscar e desativá-lo com efeito de loading
    const buscarButton = document.querySelector(
        '#modal-adicionar-produto-os-edit button[onclick="buscarProdutosOSEdit()"]',
    );
    const originalText = buscarButton ? buscarButton.textContent : "BUSCAR";

    if (buscarButton) {
        buscarButton.disabled = true;
        buscarButton.style.opacity = "0.6";
        buscarButton.style.cursor = "not-allowed";
        buscarButton.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                BUSCANDO...
            </span>
        `;
    }

    const params = new URLSearchParams();
    if (codigo) params.append("codigo", codigo);
    if (nome) params.append("nome", nome);

    try {
        const response = await fetch(`backend/buscar_produtos.php?${params}`);
        const data = await response.json();

        const container = document.getElementById(
            "resultados-produtos-os-edit",
        );
        const produtos = data.produtos || data.data || [];

        if (data.success && produtos.length > 0) {
            let html = '<div style="padding: 1rem;">';
            produtos.forEach((produto) => {
                html += `
                    <div style="padding: 0.75rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${produto.nome_produto}</strong><br>
                            <small>Código: ${produto.id_estoque} | Preço: R$ ${parseFloat(produto.preco).toFixed(2).replace(".", ",")} | Quantidade: ${produto.quantidade ?? "—"}</small>
                        </div>
                        <input type="checkbox" value="${produto.id_estoque}" data-nome="${produto.nome_produto}" data-preco="${produto.preco}" data-quantidade="${produto.quantidade}" class="produto-checkbox-os-edit">
                    </div>
                `;
            });
            html += "</div>";
            container.innerHTML = html;
        } else {
            container.innerHTML =
                '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Nenhum produto encontrado</div>';
        }
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        document.getElementById("resultados-produtos-os-edit").innerHTML =
            '<div style="padding: 2rem; text-align: center; color: var(--accent-danger);">Erro ao buscar produtos</div>';
    } finally {
        if (buscarButton) {
            buscarButton.disabled = false;
            buscarButton.style.opacity = "1";
            buscarButton.style.cursor = "pointer";
            buscarButton.innerHTML = originalText;
        }
    }
}

// Adicionar produtos selecionados na OS em edição
function adicionarProdutosSelecionadosOSEdit() {
    const checkboxes = document.querySelectorAll(
        ".produto-checkbox-os-edit:checked",
    );

    if (checkboxes.length === 0) {
        mostrarModal(
            "Erro",
            "Selecione pelo menos um produto antes de adicionar",
        );
        return;
    }

    // Verificar estoque disponível antes de adicionar
    let produtosComProblema = [];
    checkboxes.forEach((checkbox) => {
        const nome = checkbox.dataset.nome;
        const quantidadeDisponivel = parseInt(checkbox.dataset.quantidade);

        if (!isNaN(quantidadeDisponivel) && quantidadeDisponivel < 1) {
            produtosComProblema.push({
                nome_produto: nome,
                quantidade_disponivel: quantidadeDisponivel,
                quantidade_solicitada: 1,
            });
        }
    });

    if (produtosComProblema.length > 0) {
        mostrarModalEstoqueInsuficienteOSEdit(produtosComProblema, () => {
            prosseguirComAdicaoOSEdit(checkboxes);
        });
        return;
    }

    prosseguirComAdicaoOSEdit(checkboxes);
}

// Função para prosseguir com adição após verificação na OS Edit
function prosseguirComAdicaoOSEdit(checkboxes) {
    const adicionarButton = document.querySelector(
        '#modal-adicionar-produto-os-edit button[onclick="adicionarProdutosSelecionadosOSEdit()"]',
    );
    const originalText = adicionarButton
        ? adicionarButton.textContent
        : "ADICIONAR SELECIONADOS";

    if (adicionarButton) {
        adicionarButton.disabled = true;
        adicionarButton.style.opacity = "0.6";
        adicionarButton.style.cursor = "not-allowed";
        adicionarButton.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                ADICIONANDO...
            </span>
        `;
    }

    setTimeout(() => {
        const tbody = document.getElementById("tbody-produtos-os-edit");

        // Se for o primeiro produto, limpar a mensagem "Nenhum produto adicionado"
        if (tbody.rows.length === 1 && tbody.cells.length === 1) {
            tbody.innerHTML = "";
        }

        // Verificar produtos duplicados por ID e por nome
        const produtosExistentes = [];
        const nomesExistentes = [];
        Array.from(tbody.rows).forEach((row) => {
            if (row.dataset.idProduto) {
                produtosExistentes.push(row.dataset.idProduto);
            }
            // Verificar também por nome do produto (primeira célula)
            if (row.cells.length > 1) {
                const nomeExistente = row.cells[0].textContent.trim();
                if (
                    nomeExistente &&
                    nomeExistente !== "Nenhum produto adicionado"
                ) {
                    nomesExistentes.push(nomeExistente.toLowerCase());
                }
            }
        });

        let produtosDuplicados = [];

        checkboxes.forEach((checkbox) => {
            const id = checkbox.value;
            const nome = checkbox.dataset.nome;
            const preco = parseFloat(checkbox.dataset.preco);

            // Verificar se o produto já existe por ID ou por nome
            if (
                produtosExistentes.includes(id) ||
                nomesExistentes.includes(nome.toLowerCase())
            ) {
                produtosDuplicados.push(nome);
                return; // Pula este produto
            }

            const quantidadeDisponivel = parseInt(checkbox.dataset.quantidade);
            const isQuantidadeNull =
                quantidadeDisponivel === null || isNaN(quantidadeDisponivel);
            const quantidadeStyle = isQuantidadeNull
                ? "width: 70px; text-align: center; background-color: #f5f5f5; cursor: not-allowed;"
                : "width: 70px; text-align: center;";
            const quantidadeAtributos = isQuantidadeNull
                ? "readonly disabled"
                : "";

            const row = tbody.insertRow();
            row.innerHTML = `
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);">${nome}</td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">R$ ${formatarValorMonetarioOS(preco)}</td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                    <input type="number" class="quantidade-input-os-edit" value="1" min="1" step="1"
                           style="${quantidadeStyle}" onchange="atualizarValorProdutoOSEdit(this)" 
                           oninput="validarQuantidadeMinimaOSEdit(this)"
                           onfocus="armazenarQuantidadeAnteriorOSEdit(this)"
                           onblur="verificarAlteracaoQuantidadeOSEdit(this)"
                           data-preco="${preco}" data-nome-produto="${nome}" ${quantidadeAtributos}>
                </td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                    <input type="number" class="desconto-input-os-edit" value="0" min="0" max="100"
                           style="width: 70px; text-align: center;" onchange="atualizarValorProdutoOSEdit(this)" placeholder="0">
                </td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;" class="valor-final-os-edit">R$ ${formatarValorMonetarioOS(preco)}</td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                    <button type="button" onclick="removerProdutoOSEdit(this)" class="btn-delete" style="width: 32px; height: 32px; font-size: 0.8rem;" title="Remover produto">🗑️</button>
                </td>
            `;
            row.dataset.idProduto = id;
            row.dataset.preco = preco;
        });

        // Mostrar erro se houver produtos duplicados
        if (produtosDuplicados.length > 0) {
            const mensagem =
                produtosDuplicados.length === 1
                    ? `O produto "${produtosDuplicados[0]}" já foi adicionado à OS. Sugestão: aumente a quantidade do produto existente.`
                    : `Os seguintes produtos já foram adicionados à OS: ${produtosDuplicados.join(", ")}. Sugestão: aumente a quantidade dos produtos existentes.`;

            mostrarModal("Erro - Produto Duplicado", mensagem);
        }

        atualizarValorTotalOSEdit();
        fecharModalAdicionarProdutoOSEdit();

        if (adicionarButton) {
            adicionarButton.disabled = false;
            adicionarButton.style.opacity = "1";
            adicionarButton.style.cursor = "pointer";
            adicionarButton.innerHTML = originalText;
        }
    }, 300);
}

// Função para mostrar modal de estoque insuficiente na OS Edit
function mostrarModalEstoqueInsuficienteOSEdit(
    produtosComProblema,
    callbackContinuar,
) {
    const nomesProdutos = produtosComProblema
        .map((p) => p.nome_produto)
        .join(", ");

    const modalHtml = `
        <div id="modal-confirmacao-estoque-os-edit" class="modal" style="display: block; z-index: 4500;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; text-align: center; border: 2px solid #ffa500;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #ffa500; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Estoque Insuficiente</h2>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">
                        Você selecionou mais quantidades do que há disponível para um de seus produtos. Verifique e proceda com cautela.
                    </p>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem; font-style: italic;">
                        <strong>Produto(s) afetado(s):</strong> ${nomesProdutos}
                    </p>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button type="button" onclick="fecharModalConfirmacaoEstoqueOSEdit()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        Cancelar
                    </button>
                    <button type="button" onclick="continuarAtualizacaoEstoqueOSEdit()" style="padding: 0.75rem 1.5rem; background: #ffa500; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        CONTINUAR
                    </button>                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Armazenar callback para uso posterior
    window.callbackContinuarEstoqueOSEdit = callbackContinuar;
}

// Função para fechar modal de confirmação de estoque da OS Edit
function fecharModalConfirmacaoEstoqueOSEdit() {
    const modal = document.getElementById("modal-confirmacao-estoque-os-edit");
    if (modal) {
        modal.remove();
    }
    window.callbackContinuarEstoqueOSEdit = null;

    // Desmarcar produtos afetados
    const checkboxes = document.querySelectorAll(
        ".produto-checkbox-os-edit:checked",
    );
    checkboxes.forEach((checkbox) => {
        const quantidadeDisponivel = parseInt(checkbox.dataset.quantidade);
        if (!isNaN(quantidadeDisponivel) && quantidadeDisponivel < 1) {
            checkbox.checked = false;
        }
    });
}

// Função para continuar com a atualização após confirmação na OS Edit
function continuarAtualizacaoEstoqueOSEdit() {
    if (window.callbackContinuarEstoqueOSEdit) {
        window.callbackContinuarEstoqueOSEdit();
    }
    fecharModalConfirmacaoEstoqueOSEdit();
}

// Variáveis globais para controle de debounce das verificações de estoque na OS Edit
let ultimaVerificacaoEstoqueOSEdit = 0;
let timeoutVerificacaoEstoqueOSEdit = null;
const DELAY_VERIFICACAO_ESTOQUE_OS_EDIT = 3000; // 3 segundos de delay entre verificações

// Função para armazenar quantidade anterior ao focar no campo (OS Edit)
function armazenarQuantidadeAnteriorOSEdit(input) {
    input.dataset.quantidadeAnterior = input.value;
}

// Função para verificar alteração de quantidade ao perder o foco (OS Edit)
function verificarAlteracaoQuantidadeOSEdit(input) {
    const quantidadeAnterior = parseInt(input.dataset.quantidadeAnterior) || 0;
    const quantidadeAtual = parseInt(input.value) || 1;

    // Só verificar se houve alteração na quantidade
    if (quantidadeAnterior !== quantidadeAtual) {
        console.log(
            `Quantidade alterada de ${quantidadeAnterior} para ${quantidadeAtual} (OS Edit)`,
        );
        verificarEstoqueItemIndividualOSEdit(input);
    }
}

// Função para verificar estoque de um item individual com debounce (OS Edit)
function verificarEstoqueItemIndividualOSEdit(quantidadeInput) {
    const agora = Date.now();
    const row = quantidadeInput.closest("tr");
    const nomeProduto =
        quantidadeInput.dataset.nomeProduto || row.cells[0].textContent.trim();
    const quantidadeNova = parseInt(quantidadeInput.value) || 1;

    // Verificar se ainda estamos na tela de Editar OS
    const tabelaProdutosOSEdit = document.getElementById(
        "tbody-produtos-os-edit",
    );
    if (!tabelaProdutosOSEdit) {
        console.log(
            "Não está mais na tela de Editar OS, cancelando verificação",
        );
        return;
    }

    // Para verificação individual durante edição, usar o ID da OS atual
    const idOS = document.getElementById("edit-id-os")?.value || 0;

    // Criar produto objeto para verificação
    const produto = {
        nome_produto: nomeProduto,
        quantidade: quantidadeNova,
    };

    console.log(
        "Solicitação de verificação de estoque para (OS Edit):",
        produto,
    );

    // Função para executar a verificação
    const executarVerificacao = () => {
        // Verificar novamente se ainda estamos na tela de Editar OS
        const tabelaProdutosOSEditAtual = document.getElementById(
            "tbody-produtos-os-edit",
        );
        if (!tabelaProdutosOSEditAtual) {
            console.log(
                "Saiu da tela de Editar OS antes da verificação, cancelando",
            );
            return;
        }

        console.log(
            "Executando verificação de estoque para (OS Edit):",
            produto,
        );
        ultimaVerificacaoEstoqueOSEdit = Date.now();

        verificarDisponibilidadeEstoqueOSEdit(
            idOS,
            [produto],
            function (produtosComProblema) {
                // Verificar se ainda está na tela de Editar OS antes de mostrar o alerta
                const aindaNaTelaOSEdit = document.getElementById(
                    "tbody-produtos-os-edit",
                );
                if (!aindaNaTelaOSEdit) {
                    console.log(
                        "Saiu da tela de Editar OS, não mostrando alerta de estoque",
                    );
                    return;
                }

                if (produtosComProblema && produtosComProblema.length > 0) {
                    mostrarModalAvisoEstoqueIndividualOSEdit(
                        produtosComProblema[0],
                        quantidadeInput,
                    );
                }
            },
        );
    };

    // Verificar se devemos fazer debounce
    if (
        agora - ultimaVerificacaoEstoqueOSEdit <
        DELAY_VERIFICACAO_ESTOQUE_OS_EDIT
    ) {
        // Cancelar timeout anterior se existir
        if (timeoutVerificacaoEstoqueOSEdit) {
            clearTimeout(timeoutVerificacaoEstoqueOSEdit);
        }

        // Configurar novo timeout
        const tempoRestante =
            DELAY_VERIFICACAO_ESTOQUE_OS_EDIT -
            (agora - ultimaVerificacaoEstoqueOSEdit);
        timeoutVerificacaoEstoqueOSEdit = setTimeout(
            executarVerificacao,
            tempoRestante,
        );
        console.log(
            `Verificação de estoque agendada para ${tempoRestante}ms (OS Edit)`,
        );
    } else {
        // Executar imediatamente
        executarVerificacao();
    }
}

// Função para verificar disponibilidade de estoque na OS Edit
function verificarDisponibilidadeEstoqueOSEdit(idOS, produtos, callback) {
    fetch("/backend/verificar_estoque_os.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            id_os: idOS,
            produtos: produtos,
        }),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                callback(data.produtos_com_problema || []);
            } else {
                console.error("Erro ao verificar estoque:", data.message);
            }
        })
        .catch((error) => {
            console.error(
                "Erro na requisição de verificação de estoque:",
                error,
            );
        });
}

// Função para mostrar modal de aviso de estoque individual (OS Edit)
function mostrarModalAvisoEstoqueIndividualOSEdit(produto, inputElement) {
    // Armazenar o input para uso nos botões
    window.inputElementEstoqueOSEdit = inputElement;

    const modalHtml = `
        <div id="modal-aviso-estoque-os-edit" class="modal" style="display: block; z-index: 4500;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; text-align: center; border: 2px solid #ffa500;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #ffa500; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Estoque Insuficiente</h2>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">
                        O produto <strong>"${produto.nome_produto}"</strong> não possui estoque suficiente.
                    </p>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem;">
                        <strong>Quantidade solicitada:</strong> ${produto.quantidade_solicitada}<br>
                        <strong>Quantidade disponível:</strong> ${produto.quantidade_disponivel}
                    </p>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem; font-style: italic;">
                        Você pode continuar, mas isso pode afetar o controle de estoque.
                    </p>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button type="button" onclick="reverterQuantidadeOSEdit()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        REVERTER
                    </button>
                    <button type="button" onclick="manterQuantidadeOSEdit()" style="padding: 0.75rem 1.5rem; background: #ffa500; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        MANTER MESMO ASSIM
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
}

// Função para fechar modal de aviso de estoque (OS Edit)
function fecharModalAvisoEstoqueOSEdit() {
    const modal = document.getElementById("modal-aviso-estoque-os-edit");
    if (modal) {
        modal.remove();
    }
    // Limpar variável global
    window.inputElementEstoqueOSEdit = null;
}

// Função para reverter a quantidade para a disponível em estoque (OS Edit)
function reverterQuantidadeOSEdit() {
    if (
        window.inputElementEstoqueOSEdit &&
        window.inputElementEstoqueOSEdit.dataset.quantidadeAnterior
    ) {
        window.inputElementEstoqueOSEdit.value =
            window.inputElementEstoqueOSEdit.dataset.quantidadeAnterior;
        // Atualizar valores com desconto após reverter
        atualizarValorProdutoOSEdit(window.inputElementEstoqueOSEdit);
    }
    fecharModalAvisoEstoqueOSEdit();
}

// Função para manter a quantidade mesmo com estoque insuficiente (OS Edit)
function manterQuantidadeOSEdit() {
    // Simplesmente fecha o modal, mantendo a quantidade atual
    fecharModalAvisoEstoqueOSEdit();
}

// Validar quantidade mínima na OS em edição
function validarQuantidadeMinimaOSEdit(input) {
    let valor = parseInt(input.value);
    if (valor < 1 || isNaN(valor) || input.value === "") {
        input.value = 1;
        // Disparar o evento de mudança para recalcular os valores
        atualizarValorProdutoOSEdit(input);
    }
}

// Atualizar valor do produto na OS em edição
function atualizarValorProdutoOSEdit(input) {
    const row = input.closest("tr");
    const preco = parseFloat(row.dataset.preco);

    let quantidade =
        parseFloat(row.querySelector(".quantidade-input-os-edit").value) || 1;
    const descontoPercent =
        parseFloat(row.querySelector(".desconto-input-os-edit").value) || 0;

    if (quantidade < 1 || isNaN(quantidade)) {
        quantidade = 1;
        row.querySelector(".quantidade-input-os-edit").value = 1;
    }

    const precoTotal = preco * quantidade;
    const valorDesconto = (precoTotal * descontoPercent) / 100;
    const valorFinal = precoTotal - valorDesconto;

    const cell = row.querySelector(".valor-final-os-edit");
    cell.textContent = `R$ ${formatarValorMonetarioOS(valorFinal)}`;

    atualizarValorTotalOSEdit();
}

// Remover produto da OS em edição
function removerProdutoOSEdit(button) {
    const row = button.closest("tr");
    const nomeProduto = row.cells[0].textContent.trim();

    // Mostrar modal de confirmação
    mostrarModalConfirmacaoExclusaoOS(nomeProduto, () => {
        const idProduto = row.dataset.idProduto;
        const idItem = row.dataset.idItem; // ID do item na tabela itensos

        // Se é um item que já existe no banco (tem idItem), fazer chamada ao backend
        if (idItem) {
            // Adicionar loading ao botão de remoção
            const botaoRemover = button;
            botaoRemover.disabled = true;
            botaoRemover.innerHTML = "⏳";
            botaoRemover.style.opacity = "0.5";

            const idOS = document.getElementById("edit-id-os").value;

            // Fazer chamada ao backend para excluir o item
            fetch("/backend/excluir_item_os.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    id_item: idItem,
                    id_os: idOS,
                }),
            })
                .then((response) => response.json())
                .then((data) => {
                    if (data.success) {
                        // Remover da tabela
                        row.remove();

                        const tbody = document.getElementById(
                            "tbody-produtos-os-edit",
                        );
                        if (tbody.rows.length === 0) {
                            tbody.innerHTML = `
                            <tr>
                                <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                                    Nenhum produto adicionado
                                </td>
                            </tr>
                        `;
                        }

                        atualizarValorTotalOSEdit();
                    } else {
                        mostrarModal(
                            "Erro",
                            data.message || "Erro ao remover item",
                        );
                        // Restaurar botão em caso de erro
                        botaoRemover.disabled = false;
                        botaoRemover.innerHTML = "🗑️";
                        botaoRemover.style.opacity = "1";
                    }
                })
                .catch((error) => {
                    console.error("Erro ao remover item:", error);
                    mostrarModal("Erro", "Erro ao comunicar com o servidor");
                    // Restaurar botão em caso de erro
                    botaoRemover.disabled = false;
                    botaoRemover.innerHTML = "🗑️";
                    botaoRemover.style.opacity = "1";
                });
        } else {
            // Se é um item novo (sem idItem), apenas remover da interface
            // Remover da lista global de produtos selecionados
            const produtoIndex = produtosSelecionados.findIndex(
                (p) => p.id_estoque == idProduto,
            );
            if (produtoIndex !== -1) {
                produtosSelecionados.splice(produtoIndex, 1);
            }

            // Remover da tabela
            row.remove();

            const tbody = document.getElementById("tbody-produtos-os-edit");
            if (tbody.rows.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                            Nenhum produto adicionado
                        </td>
                    </tr>
                `;
            }

            atualizarValorTotalOSEdit();
        }
    });
}

// Função para mostrar modal de confirmação de exclusão na OS
function mostrarModalConfirmacaoExclusaoOS(nomeProduto, callbackConfirmar) {
    const modalHtml = `
        <div id="modal-confirmacao-exclusao-os" class="modal" style="display: block; z-index: 4000;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; text-align: center; border: 2px solid #dc3545;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #dc3545; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Confirmar Exclusão</h2>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">
                        Tem certeza que deseja remover o produto da OS?
                    </p>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem; font-style: italic;">
                        <strong>Produto:</strong> ${nomeProduto}
                    </p>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button type="button" onclick="fecharModalConfirmacaoExclusaoOS()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        Cancelar
                    </button>
                    <button type="button" onclick="confirmarExclusaoOS()" style="padding: 0.75rem 1.5rem; background: #dc3545; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        Remover
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Armazenar callback para uso posterior
    window.callbackConfirmarExclusaoOS = callbackConfirmar;
}

// Função para fechar modal de confirmação de exclusão da OS
function fecharModalConfirmacaoExclusaoOS() {
    const modal = document.getElementById("modal-confirmacao-exclusao-os");
    if (modal) {
        modal.remove();
    }
    window.callbackConfirmarExclusaoOS = null;
}

// Função para confirmar a exclusão após confirmação
function confirmarExclusaoOS() {
    if (window.callbackConfirmarExclusaoOS) {
        window.callbackConfirmarExclusaoOS();
    }
    fecharModalConfirmacaoExclusaoOS();
}

// Atualizar valor total na OS em edição
function atualizarValorTotalOSEdit() {
    const tbody = document.getElementById("tbody-produtos-os-edit");
    let total = 0;

    Array.from(tbody.rows).forEach((row) => {
        if (row.cells.length > 1) {
            const valorFinal = row.querySelector(".valor-final-os-edit");
            if (valorFinal) {
                const valor = parseFloat(
                    valorFinal.textContent
                        .replace("R$", "")
                        .replace(",", ".")
                        .trim(),
                );
                if (!isNaN(valor)) {
                    total += valor;
                }
            }
        }
    });

    const valorTotalInput = document.getElementById("edit-valor-total");
    if (valorTotalInput) {
        valorTotalInput.value = total.toFixed(2);
    }

    calcularValorRestanteModal();
}

// Carregar produtos existentes da OS
function carregarProdutosOS(idOS) {
    const tbody = document.getElementById("tbody-produtos-os-edit");

    // Mostrar skeleton loading
    mostrarSkeletonProdutosOS();

    fetch(`/backend/consultar_itens_os.php?id_os=${idOS}`)
        .then((response) => response.json())
        .then((data) => {
            tbody.innerHTML = "";

            const itens = data.data || data.itens || [];

            if (data.success && Array.isArray(itens) && itens.length > 0) {
                itens.forEach((item) => {
                    const row = tbody.insertRow();
                    const desconto = item.desconto || 0;
                    const quantidade = item.quantidade || 1;
                    const precoUnitario = parseFloat(item.preco_unitario) || 0;
                    const valorTotal = parseFloat(item.valor_total) || 0;

                    // Verificar se a quantidade do estoque é null para desabilitar o input
                    const quantidadeEstoque = item.quantidade_estoque;
                    const isQuantidadeNull =
                        quantidadeEstoque === null || isNaN(quantidadeEstoque);
                    const quantidadeStyle = isQuantidadeNull
                        ? "width: 70px; text-align: center; background-color: #f5f5f5; cursor: not-allowed;"
                        : "width: 70px; text-align: center;";
                    const quantidadeAtributos = isQuantidadeNull
                        ? "readonly disabled"
                        : "";

                    row.innerHTML = `
                        <td style="padding: 0.75rem; border: 1px solid var(--border-color);">${item.nome_produto || "Produto não encontrado"}</td>
                        <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">R$ ${formatarValorMonetarioOS(precoUnitario)}</td>
                        <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                            <input type="number" class="quantidade-input-os-edit" value="${quantidade}" min="1" step="1"
                                   style="${quantidadeStyle}" onchange="atualizarValorProdutoOSEdit(this)" 
                                   oninput="validarQuantidadeMinimaOSEdit(this)"
                                   data-preco="${precoUnitario}" ${quantidadeAtributos}>
                        </td>
                        <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                            <input type="number" class="desconto-input-os-edit" value="${desconto}" min="0" max="100"
                                   style="width: 70px; text-align: center;" onchange="atualizarValorProdutoOSEdit(this)" placeholder="0">
                        </td>
                        <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;" class="valor-final-os-edit">R$ ${formatarValorMonetarioOS(valorTotal)}</td>
                        <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                            <button type="button" onclick="removerProdutoOSEdit(this)" class="btn-delete" style="width: 32px; height: 32px; font-size: 0.8rem;" title="Remover produto">🗑️</button>
                        </td>
                    `;
                    row.dataset.idProduto = item.id_estoque;
                    row.dataset.idItem = item.id; // ID do item na tabela itensos
                    row.dataset.preco = precoUnitario;
                });
            } else {
                tbody.innerHTML = `<tr><td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">Nenhum produto adicionado</td></tr>`;
            }
        })
        .catch((error) => {
            console.error("Erro ao carregar produtos da OS:", error);
            tbody.innerHTML = `<tr><td colspan="6" style="padding: 2rem; text-align: center; color: var(--accent-danger);">Erro ao carregar produtos</td></tr>`;
        });
}

// Mostrar skeleton loading dos produtos da OS
function mostrarSkeletonProdutosOS() {
    const tbody = document.getElementById("tbody-produtos-os-edit");
    if (!tbody) return;

    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        skeletonHtml += `
            <tr>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);"><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);"><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);"><div class="skeleton" style="height: 2rem; width: 70px; border-radius: 0.25rem;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);"><div class="skeleton" style="height: 2rem; width: 70px; border-radius: 0.25rem;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);"><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color);"><div class="skeleton" style="height: 32px; width: 32px; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para abrir foto em modal
function abrirFotoModal(src) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-foto");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-foto" class="modal-foto-overlay">
            <div class="modal-foto-container">
                <div class="modal-foto-header">
                    <h3>Foto do Dispositivo</h3>
                    <button class="modal-foto-close" onclick="fecharFotoModal()">&times;</button>
                </div>
                <div class="modal-foto-body">
                    <img src="${src}" alt="Foto do dispositivo" class="modal-foto-img">
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Adicionar evento para fechar ao clicar fora
    const modalOverlay = document.getElementById("modal-foto");
    modalOverlay.addEventListener("click", function (e) {
        if (e.target === modalOverlay) {
            fecharFotoModal();
        }
    });
}

// Função para fechar modal de foto
function fecharFotoModal() {
    const modal = document.getElementById("modal-foto");
    if (modal) {
        modal.remove();
    }
}

// Função para mostrar modal informativo específico para cliente não encontrado
function mostrarModalInformativo(titulo, mensagem) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-informativo");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-informativo" class="modal" style="display: block; z-index: 4500;">
            <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; text-align: center; border: 2px solid #17a2b8;">
                <div style="margin-bottom: 1.5rem;">
                    <div style="width: 60px; height: 60px; background: #17a2b8; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">ℹ️</div>
                    <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">${titulo}</h2>
                    <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">
                        ${mensagem}
                    </p>
                </div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button type="button" onclick="fecharModalInformativo()" style="padding: 0.75rem 1.5rem; background: #17a2b8; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        Entendi
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
}

// Função para fechar modal informativo
function fecharModalInformativo() {
    const modal = document.getElementById("modal-informativo");
    if (modal) {
        modal.remove();
    }
}

// Função de consulta de ordem de serviço com paginação
function consultarStatus(page = 1) {
    // Obter valores dos campos
    const numeroOrdem = document.getElementById("ordem-servico").value.trim();
    const nomeCliente = document.getElementById("nome-cliente").value.trim();
    const numeroSerie = document.getElementById("numero-serie").value.trim();
    const imei = document.getElementById("imei").value.trim();
    const statusAparelho = document.getElementById("status-aparelho").value;
    const tipoAparelho = document.getElementById("tipo-aparelho").value;

    // Validar se pelo menos um campo está preenchido
    if (
        !numeroOrdem &&
        !nomeCliente &&
        !numeroSerie &&
        !imei &&
        !statusAparelho &&
        !tipoAparelho
    ) {
        mostrarModal(
            "Erro",
            "Pelo menos um campo de pesquisa deve ser preenchido.",
        );
        return;
    }

    // Mostrar skeleton loading mantendo o layout
    const loadingDiv = document.getElementById("loading");
    const resultadosDiv = document.getElementById("resultados-consulta");
    const tabelaContainer = document.getElementById("tabela-container");

    if (resultadosDiv) {
        resultadosDiv.style.display = "block";
    }

    if (tabelaContainer) {
        // Manter tabela visível mas mostrar skeleton
        tabelaContainer.style.display = "block";
        mostrarSkeletonTabela();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none"; // Não mostrar loading separado
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    if (numeroOrdem) params.append("numeroOrdem", numeroOrdem);
    if (nomeCliente) params.append("nomeCliente", nomeCliente);
    if (numeroSerie) params.append("numeroSerie", numeroSerie);
    if (imei) params.append("imei", imei);
    if (statusAparelho) params.append("statusAparelho", statusAparelho);
    if (tipoAparelho) params.append("tipoAparelho", tipoAparelho);
    params.append("page", page);
    params.append("timestamp", Date.now()); // Para evitar cache

    // Fazer a requisição
    fetch(`/backend/ordemdeservico/consultar_os.php?${params.toString()}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (loadingDiv) loadingDiv.style.display = "none";

            if (data.success) {
                exibirResultados(data.data);
                exibirPaginacao(data.pagination);
            } else {
                mostrarModal(
                    "Erro",
                    data.error || "Erro ao consultar ordens de serviço.",
                );
            }
        })
        .catch((error) => {
            if (loadingDiv) loadingDiv.style.display = "none";
            console.error("Erro na consulta:", error);
            mostrarModal(
                "Erro",
                "Erro ao processar consulta: " + error.message,
            );
        });
}

// Função para mostrar skeleton loading da tabela
function mostrarSkeletonTabela() {
    const tbody = document.getElementById("resultados-body");
    if (!tbody) return;

    // Criar linhas de skeleton com mesma altura das linhas reais
    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        // Mostrar 2 linhas de skeleton (mesmo número de itens por página)
        skeletonHtml += `
            <tr>
                <td class="col-ordem"><div class="skeleton" style="height: 1rem; width: 60px;"></div></td>
                <td class="col-cliente"><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td class="col-tipo"><div class="skeleton" style="height: 1rem; width: 70px;"></div></td>
                <td class="col-marca"><div class="skeleton" style="height: 1rem; width: 90px;"></div></td>
                <td class="col-serie"><div class="skeleton" style="height: 1rem; width: 85px;"></div></td>
                <td class="col-imei"><div class="skeleton" style="height: 1rem; width: 85px;"></div></td>
                <td class="col-status"><div class="skeleton" style="height: 1rem; width: 70px;"></div></td>
                <td class="col-acoes"><div class="skeleton" style="height: 35px; width: 35px; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir os resultados na tabela
function exibirResultados(resultados) {
    const tbody = document.getElementById("resultados-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    // Função para capitalizar primeira letra de cada palavra
    function capitalizarPalavras(str) {
        if (!str) return "-";
        return str.toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
    }

    // Função para capitalizar primeira letra
    function capitalizarPrimeira(str) {
        if (!str) return "-";
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    // Função para truncar texto
    function truncarTexto(str, maxLength) {
        if (!str) return "-";
        return str.length > maxLength
            ? str.substring(0, maxLength) + "..."
            : str;
    }

    // Gerar apenas as linhas da tabela
    let linhasHtml = "";

    resultados.forEach((os) => {
        const marcaModelo = `${os.marca || ""} ${os.modelo || ""}`.trim();

        linhasHtml += `
            <tr>
                <td class="col-ordem">${os.id_os || "-"}</td>
                <td class="col-cliente">
                    <span class="capitalize-words">${capitalizarPalavras(os.nome)}</span>
                </td>
                <td class="col-tipo">
                    <span class="capitalize-first">${capitalizarPrimeira(os.dispositivo)}</span>
                </td>
                <td class="col-marca">
                    <span class="texto-truncado" title="${marcaModelo}">
                        ${truncarTexto(marcaModelo, 14)}
                    </span>
                </td>
                <td class="col-serie">
                    <span class="texto-truncado" title="${os.serial || ""}">
                        ${os.serial || "-"}
                    </span>
                </td>
                <td class="col-imei">
                    <span class="texto-truncado" title="${os.imei || ""}">
                        ${os.imei || "-"}
                    </span>
                </td>
                <td class="col-status">
                    <span class="status-badge status-${os.status}">${os.status || "Indefinido"}</span>
                </td>
                <td class="col-acoes">
                    <div class="actions-buttons">
                        <button 
                            class="btn-visualizar" 
                            onclick="visualizarDetalhesOS('${os.id_os}')" 
                            title="Editar OS">
                            ✏️
                        </button>
                        <button type="button" class="btn-primary btn-logs" onclick="abrirLogsOS('${os.id_os}')" title="Ver Logs" style="width: 35px; height: 35px;">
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

// Função para exibir a paginação
function exibirPaginacao(pagination) {
    const paginacaoDiv = document.getElementById("paginacao");
    if (!paginacaoDiv || !pagination) return;

    const { current_page, total_pages, total_records } = pagination;

    if (total_pages <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_records} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${current_page} de ${total_pages} (${total_records} registros)</p><div class="pagination-controls">`;

    // Botão anterior (só mostra se não estiver na primeira página)
    if (current_page > 1) {
        paginacaoHTML += `<button onclick="consultarStatus(${current_page - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === current_page) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="consultarStatus(${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo (só mostra se não estiver na última página)
    if (current_page < total_pages) {
        paginacaoHTML += `<button onclick="consultarStatus(${current_page + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Função para abrir modal de logs da OS
function abrirLogsOS(idOS) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-logs-os");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-logs-os" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 900px; width: 90vw;">
                <div class="modal-header">
                    <h2>Logs da OS #${idOS}</h2>
                    <button class="modal-close" onclick="fecharModalLogsOS()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="table-responsive">
                        <table id="tabela-logs-os" class="tabela-resultados">
                            <thead>
                                <tr>
                                    <th class="col-data" style="width: 25%;">Data/Hora</th>
                                    <th class="col-autor" style="width: 30%;">Autor</th>
                                    <th class="col-acao" style="width: 45%;">Ação</th>
                                </tr>
                            </thead>
                            <tbody id="logs-os-body">
                                <!-- Os dados serão carregados aqui -->
                            </tbody>
                        </table>
                        <div id="loading-logs-os" style="display: none;">Carregando logs...</div>
                    </div>

                    <div id="paginacao-logs-os" class="pagination-container">
                        <!-- A paginação será carregada aqui -->
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Carregar logs iniciais
    consultarLogsOS(idOS, 1);
}

// Função para fechar modal de logs da OS
function fecharModalLogsOS() {
    const modal = document.getElementById("modal-logs-os");
    if (modal) {
        modal.remove();
    }
}

// Função para consultar logs da OS
function consultarLogsOS(idOS, page = 1) {
    const loadingDiv = document.getElementById("loading-logs-os");
    const tbody = document.getElementById("logs-os-body");

    // Mostrar skeleton loading
    if (tbody) {
        mostrarSkeletonTabelaLogsOS();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none";
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    params.append("id_os", idOS);
    params.append("page", page);
    params.append("timestamp", Date.now());

    // Fazer a requisição
    fetch(`/backend/consultar_logs_os.php?${params.toString()}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (loadingDiv) loadingDiv.style.display = "none";

            if (data.success) {
                exibirResultadosLogsOS(data.data);
                exibirPaginacaoLogsOS(data.pagination, idOS);
            } else {
                mostrarModalErro(
                    "Erro",
                    data.message || "Erro ao consultar logs da OS.",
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

// Função para mostrar skeleton loading da tabela de logs da OS
function mostrarSkeletonTabelaLogsOS() {
    const tbody = document.getElementById("logs-os-body");
    if (!tbody) return;

    let skeletonHtml = "";
    for (let i = 0; i < 5; i++) {
        skeletonHtml += `
            <tr>
                <td class="col-data"><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td class="col-autor"><div class="skeleton" style="height: 1rem; width: 200px;"></div></td>
                <td class="col-acao"><div class="skeleton" style="height: 1rem; width: 300px;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir os resultados dos logs da OS
function exibirResultadosLogsOS(logs) {
    const tbody = document.getElementById("logs-os-body");
    if (!tbody) return;

    if (logs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    Nenhum log encontrado para esta OS.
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

        // Formatar autor (nome e email)
        const autorFormatado =
            log.nome_funcionario && log.email_funcionario
                ? `${log.nome_funcionario} (${log.email_funcionario})`
                : log.nome_funcionario || log.email_funcionario || "Sistema";

        linhasHtml += `
            <tr>
                <td class="col-data">${dataFormatada}</td>
                <td class="col-autor">${autorFormatado}</td>
                <td class="col-acao">${log.log_acao || "N/A"}</td>
            </tr>
        `;
    });

    tbody.innerHTML = linhasHtml;
}

// Função para exibir a paginação de logs da OS
function exibirPaginacaoLogsOS(pagination, idOS) {
    const paginacaoDiv = document.getElementById("paginacao-logs-os");
    if (!paginacaoDiv || !pagination) return;

    const { current_page, total_pages, total_records } = pagination;

    if (total_pages <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_records} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${current_page} de ${total_pages} (${total_records} registros)</p><div class="pagination-controls">`;

    // Botão anterior
    if (current_page > 1) {
        paginacaoHTML += `<button onclick="consultarLogsOS(${idOS}, ${current_page - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === current_page) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="consultarLogsOS(${idOS}, ${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo
    if (current_page < total_pages) {
        paginacaoHTML += `<button onclick="consultarLogsOS(${idOS}, ${current_page + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Listas globais
let listaOS = [];
let currentPage = 1;
const itemsPerPage = 10;

// Lista de produtos selecionados para a OS
let produtosSelecionados = [];

// Configurar controles de pagamento para OS
function setupPaymentControlsOS() {
    const pagoSelect = document.getElementById("pago");
    const metodoSelect = document.getElementById("metodo_pagamento");
    const parcelasGroup = document.getElementById("parcelasGroup");
    const vendaInfo = document.getElementById("vendaInfo");
    const valorPagoInput = document.getElementById("valor_pago");
    const valorTotalInput = document.getElementById("valor_total");
    const valorRestanteInput = document.getElementById("valor_restante");

    if (!pagoSelect) return;

    // Mostrar/ocultar informações de venda
    pagoSelect.addEventListener("change", function () {
        if (this.value === "nao") {
            vendaInfo.style.display = "block";
        } else {
            vendaInfo.style.display = "none";
        }
    });

    if (!metodoSelect) return;

    // Mostrar/ocultar parcelas
    metodoSelect.addEventListener("change", function () {
        if (this.value === "cartao_credito") {
            parcelasGroup.style.display = "block";
        } else {
            parcelasGroup.style.display = "none";
            const parcelasInput = document.getElementById("parcelas");
            if (parcelasInput) parcelasInput.value = 1;
        }
    });

    if (!valorPagoInput || !valorTotalInput || !valorRestanteInput) return;

    // Calcular valor restante
    valorPagoInput.addEventListener("input", function () {
        calcularValorRestanteOS();
    });
}

// Configurar controles de produtos para OS
function setupProductControlsOS() {
    const buscarBtn = document.getElementById("btn_buscar_produto");
    const buscarInput = document.getElementById("buscar_produto");

    if (!buscarBtn || !buscarInput) return;

    buscarBtn.addEventListener("click", buscarProdutosOS);
    buscarInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            buscarProdutosOS();
        }
    });
}

// Buscar produtos para OS
async function buscarProdutosOS() {
    const codigoElement = document.getElementById("codigoProdutoOS");
    const nomeElement = document.getElementById("nomeProdutoBuscaOS");

    if (!codigoElement || !nomeElement) {
        console.error("Elementos não encontrados:", {
            codigoElement: !!codigoElement,
            nomeElement: !!nomeElement,
        });
        mostrarModal("Erro", "Elementos do formulário não encontrados");
        return;
    }

    const codigo = codigoElement.value.trim();
    const nome = nomeElement.value.trim();

    if (!codigo && !nome) {
        mostrarModal("Erro", "Digite um código ou nome do produto para buscar");
        return;
    }

    // Encontrar o botão buscar e desativá-lo com efeito de loading
    const buscarButton = document.querySelector(
        '#modalAdicionarProdutoOS button[onclick="buscarProdutosOS()"]',
    );
    const originalText = buscarButton ? buscarButton.textContent : "BUSCAR";

    if (buscarButton) {
        buscarButton.disabled = true;
        buscarButton.style.opacity = "0.6";
        buscarButton.style.cursor = "not-allowed";
        buscarButton.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                BUSCANDO...
            </span>
        `;

        // Adicionar CSS de animação se não existir
        if (!document.getElementById("loading-spinner-style-os")) {
            const style = document.createElement("style");
            style.id = "loading-spinner-style-os";
            style.textContent = `
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    const params = new URLSearchParams();
    if (codigo) params.append("codigo", codigo);
    if (nome) params.append("nome", nome);

    try {
        const response = await fetch(`backend/buscar_produtos.php?${params}`);
        const data = await response.json();

        console.log("Resposta completa:", data); // Debug

        const container = document.getElementById("resultadosProdutosOS");

        // Aceitar ambos os formatos: data.produtos ou data.data
        const produtos = data.produtos || data.data || [];

        if (data.success && produtos.length > 0) {
            let html = '<div style="padding: 1rem;">';
            produtos.forEach((produto) => {
                html += `
                    <div style="padding: 0.75rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${produto.nome_produto}</strong><br>
                            <small>Código: ${produto.id_estoque} | Preço: R$ ${parseFloat(produto.preco).toFixed(2).replace(".", ",")} | Quantidade: ${produto.quantidade ?? "—"}</small>
                        </div>
                        <input type="checkbox" value="${produto.id_estoque}" data-nome="${produto.nome_produto}" data-preco="${produto.preco}" data-quantidade="${produto.quantidade}" class="produto-checkbox-os">
                    </div>
                `;
            });
            html += "</div>";
            container.innerHTML = html;
        } else {
            container.innerHTML =
                '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Nenhum produto encontrado</div>';
        }
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        document.getElementById("resultadosProdutosOS").innerHTML =
            '<div style="padding: 2rem; text-align: center; color: var(--accent-danger);">Erro ao buscar produtos</div>';
    } finally {
        // Reativar o botão independente do resultado
        if (buscarButton) {
            buscarButton.disabled = false;
            buscarButton.style.opacity = "1";
            buscarButton.style.cursor = "pointer";
            buscarButton.innerHTML = originalText;
        }
    }
}

// Mostrar produtos disponíveis para OS
function mostrarProdutosDisponiveisOS(produtos) {
    const container = document.getElementById("produtos_disponiveis");
    const tbody = document.querySelector("#tabela_produtos tbody");

    if (!container || !tbody) return;

    tbody.innerHTML = "";

    if (produtos.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="5">Nenhum produto encontrado</td></tr>';
    } else {
        produtos.forEach((produto) => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${produto.id_estoque}</td>
                <td>${produto.nome_produto}</td>
                <td>R$ ${parseFloat(produto.preco).toFixed(2)}</td>
                <td>${produto.quantidade}</td>
                <td>
                    <button type="button" class="button-standard" onclick="adicionarProdutoOS(${produto.id_estoque}, '${produto.nome_produto.replace(/'/g, "\\'")}', ${produto.preco}, ${produto.quantidade})">
                        Adicionar
                    </button>
                </td>
            `;
        });
    }

    container.style.display = "block";
}

// Adicionar produto à seleção para OS
function adicionarProdutoOS(id, nome, preco, estoque) {
    // Verificar se já foi adicionado
    const existe = produtosSelecionados.find((p) => p.id_estoque === id);
    if (existe) {
        mostrarModal("Erro", "Produto já foi adicionado");
        return;
    }

    const produto = {
        id_estoque: id,
        nome: nome,
        quantidade: 1,
        preco_unitario: parseFloat(preco),
        desconto: 0,
        valor_total: parseFloat(preco),
        estoque_disponivel: estoque,
    };

    produtosSelecionados.push(produto);
    atualizarTabelaSelecionadosOS();
    calcularTotalVendaOS();
    mostrarModal("Sucesso", "Produto adicionado com sucesso!");
}

// Atualizar tabela de produtos selecionados para OS
function atualizarTabelaSelecionadosOS() {
    const tbody = document.querySelector("#tabela_selecionados tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    produtosSelecionados.forEach((produto, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${produto.nome}</td>
            <td>
                <input type="number" value="${produto.quantidade}" min="1" max="${produto.estoque_disponivel}" 
                       onchange="atualizarQuantidadeOS(${index}, this.value)">
            </td>
            <td>
                <input type="number" value="${produto.preco_unitario.toFixed(2)}" step="0.01" min="0" 
                       onchange="atualizarPrecoOS(${index}, this.value)">
            </td>
            <td>
                <input type="number" value="${produto.desconto}" step="0.01" min="0" max="100" 
                       onchange="atualizarDescontoOS(${index}, this.value)">
            </td>
            <td>R$ ${produto.valor_total.toFixed(2)}</td>
            <td>
                <button type="button" class="button-standard" onclick="removerProdutoOS(${index})">
                    Remover
                </button>
            </td>
        `;
    });
}

// Atualizar quantidade do produto para OS
function atualizarQuantidadeOS(index, novaQuantidade) {
    const produto = produtosSelecionados[index];
    const qtd = parseInt(novaQuantidade);

    if (qtd > produto.estoque_disponivel) {
        mostrarModal(
            "Erro",
            "Quantidade não pode ser maior que o estoque disponível",
        );
        // Restaurar valor anterior
        const input = event.target;
        input.value = produto.quantidade;
        return;
    }

    produto.quantidade = qtd;
    calcularTotalProdutoOS(index);
}

// Atualizar preço do produto para OS
function atualizarPrecoOS(index, novoPreco) {
    produtosSelecionados[index].preco_unitario = parseFloat(novoPreco);
    calcularTotalProdutoOS(index);
}

// Atualizar desconto do produto para OS
function atualizarDescontoOS(index, novoDesconto) {
    produtosSelecionados[index].desconto = parseFloat(novoDesconto);
    calcularTotalProdutoOS(index);
}

// Calcular total do produto para OS
function calcularTotalProdutoOS(index) {
    const produto = produtosSelecionados[index];
    const subtotal = produto.quantidade * produto.preco_unitario;
    const desconto = subtotal * (produto.desconto / 100);
    produto.valor_total = subtotal - desconto;

    atualizarTabelaSelecionadosOS();
    calcularTotalVendaOS();
}

// Calcular total da venda para OS
function calcularTotalVendaOS() {
    const total = produtosSelecionados.reduce(
        (sum, produto) => sum + produto.valor_total,
        0,
    );
    const valorTotalInput = document.getElementById("valor_total");
    if (valorTotalInput) {
        valorTotalInput.value = total.toFixed(2);
    }

    // Recalcular valor restante
    const valorPagoInput = document.getElementById("valor_pago");
    const valorRestanteInput = document.getElementById("valor_restante");
    if (valorPagoInput && valorRestanteInput) {
        const valorPago = parseFloat(valorPagoInput.value) || 0;
        valorRestanteInput.value = (total - valorPago).toFixed(2);
    }
}

// Função para cadastrar OS com produtos e pagamento
async function cadastrarOS(event) {
    event.preventDefault();

    const formData = new FormData(event.target);

    // Adicionar produtos selecionados
    const dadosOS = {
        nome: formData.get("nome"),
        email: formData.get("email"),
        celular: formData.get("celular"),
        cpf: formData.get("cpf"),
        cep: formData.get("cep"),
        endereco: formData.get("endereco"),
        bairro: formData.get("bairro"),
        cidade: formData.get("cidade"),
        uf: formData.get("uf"),
        complemento: formData.get("complemento"),
        dispositivo: formData.get("dispositivo"),
        marca: formData.get("marca"),
        modelo: formData.get("modelo"),
        senha: formData.get("senha"),
        defeito: formData.get("defeito"),
        observacao: formData.get("observacao"),
        orcamento_aprovado: formData.get("orcamento_aprovado"),
        status: formData.get("status"),
        pago: formData.get("pago"),
        metodo_pagamento: formData.get("metodo_pagamento"),
        parcelas: formData.get("parcelas"),
        valor_total: formData.get("valor_total"),
        valor_pago: formData.get("valor_pago"),
        valor_restante: formData.get("valor_restante"),
        itens: produtosSelecionados,
    };

    try {
        // Primeiro, enviar os dados básicos
        const response = await fetch("backend/ordemdeservico/cadastro_os.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dadosOS),
        });

        const data = await response.json();

        if (data.success) {
            mostrarModal("Sucesso", "Ordem de serviço cadastrada com sucesso!");
            // Resetar formulário e produtos
            event.target.reset();
            produtosSelecionados = [];
            atualizarTabelaSelecionadosOS();
            document.getElementById("produtos_disponiveis").style.display =
                "none";
            document.getElementById("vendaInfo").style.display = "none";
        } else {
            mostrarModal("Erro", data.message || "Erro ao cadastrar OS");
        }
    } catch (error) {
        console.error("Erro:", error);
        mostrarModal("Erro", "Erro ao processar solicitação");
    }
}

// Função para mostrar a tela de consulta de OS
function mostrarConsultaOS() {
    const form = document.getElementById("content");
    form.innerHTML = `
        <div class="form-container">
            <h2>Consultar Ordens de Serviço</h2>

            <div class="filters-container">
                <div class="form-row">
                    <div class="form-group">
                        <label for="filtroStatus">Status do Aparelho:</label>
                        <select id="filtroStatus">
                            <option value="">Todos</option>
                            <option value="orcamento">Orçamento</option>
                            <option value="pendente">Pendente</option>
                            <option value="entregue">Entregue</option>
                            <option value="aguardando_peca">Aguardando Peça</option>
                            <option value="tecnica">Técnica</option>
                            <option value="pronto">Pronto</option>
                            <option value="avaliacao_garantia">Avaliação/Garantia</option>
                            <option value="cancelada">Cancelada</option>
                            <option value="aguardando_aprovacao">Aguardando Aprovação</option>
                            <option value="urgente">Urgente</option>
                            <option value="devolucao_com_custo">Devolução com Custo</option>
                            <option value="devolucao_sem_custo">Devolução sem Custo</option>
                            <option value="bancada_tecnico">Bancada Técnico</option>
                            <option value="em_teste">Em Teste</option>
                            <option value="nao_apresentou_defeito">Não Apresentou Defeito</option>
                            <option value="nao_aprovado_devolucao">Não Aprovado/Devolução</option>
                            <option value="rma_defeito">RMA (Defeito)</option>
                            <option value="sem_reparo">Sem Reparo</option>
                            <option value="servico_em_execucao">Serviço em Execução</option>
                            <option value="garantia">Garantia</option>
                            <option value="em_andamento">Em Andamento</option>
                            <option value="concluido">Concluído</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <button type="button" onclick="consultarOS()" class="btn-primary">Buscar</button>
                    </div>
                </div>
            </div>

            <div id="loading" class="skeleton-container" style="display: none;">
                ${gerarSkeletonTabela()}
            </div>

            <div class="table-section">
                <h2>Ordens de Serviço</h2>
                <div class="table-responsive">
                    <table id="tabela-resultados">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Cliente</th>
                                <th>Dispositivo</th>
                                <th>Status</th>
                                <th>Data Cadastro</th>
                                <th>Funcionário</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- Dados serão inseridos aqui -->
                        </tbody>
                    </table>
                </div>

                <div class="pagination-controls">
                    <button onclick="paginaAnterior()" id="btnAnterior">Anterior</button>
                    <span id="paginaAtual">Página 1</span>
                    <button onclick="proximaPagina()" id="btnProximo">Próximo</button>
                </div>
            </div>
        </div>
    `;

    // Carregar dados automaticamente
    consultarOS();
}

// Função para formatar o status com cores
function formatarStatus(status) {
    const statusMap = {
        orcamento: { texto: "Orçamento", cor: "#6f42c1" },
        pendente: { texto: "Pendente", cor: "#ffc107" },
        entregue: { texto: "Entregue", cor: "#28a745" },
        aguardando_peca: { texto: "Aguardando Peça", cor: "#fd7e14" },
        tecnica: { texto: "Técnica", cor: "#20c997" },
        pronto: { texto: "Pronto", cor: "#28a745" },
        avaliacao_garantia: { texto: "Avaliação/Garantia", cor: "#6610f2" },
        cancelada: { texto: "Cancelada", cor: "#dc3545" },
        aguardando_aprovacao: { texto: "Aguardando Aprovação", cor: "#ffc107" },
        urgente: { texto: "Urgente", cor: "#dc3545" },
        devolucao_com_custo: { texto: "Devolução com Custo", cor: "#e83e8c" },
        devolucao_sem_custo: { texto: "Devolução sem Custo", cor: "#fd7e14" },
        bancada_tecnico: { texto: "Bancada Técnico", cor: "#17a2b8" },
        em_teste: { texto: "Em Teste", cor: "#20c997" },
        nao_apresentou_defeito: {
            texto: "Não Apresentou Defeito",
            cor: "#6c757d",
        },
        nao_aprovado_devolucao: {
            texto: "Não Aprovado/Devolução",
            cor: "#dc3545",
        },
        rma_defeito: { texto: "RMA (Defeito)", cor: "#e83e8c" },
        sem_reparo: { texto: "Sem Reparo", cor: "#6c757d" },
        servico_em_execucao: { texto: "Serviço em Execução", cor: "#17a2b8" },
        garantia: { texto: "Garantia", cor: "#6f42c1" },
        em_andamento: { texto: "Em Andamento", cor: "#17a2b8" },
        concluido: { texto: "Concluído", cor: "#28a745" },
    };

    const statusInfo = statusMap[status] || { texto: status, cor: "#6c757d" };

    return `<span style="background-color: ${statusInfo.cor}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${statusInfo.texto}</span>`;
}

function formatarTelefone(el) {
    el.value = el.value
        .replace(/\D/g, "")
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4,5})(\d{4})/, "$1-$2");
}

function formatarCEP(el) {
    el.value = el.value.replace(/\D/g, "").replace(/(\d{5})(\d{3})/, "$1-$2");
}

function adicionarMascaras() {
    const inputs = document.querySelectorAll("input[type='text']");
    inputs.forEach((input) => {
        if (input.id === "cpfcnpj") {
            input.addEventListener("input", function () {
                formatarDocumento(this);
            });
        } else if (input.id === "celular") {
            input.addEventListener("input", function () {
                formatarTelefone(this);
            });
        } else if (input.id === "cep") {
            input.addEventListener("input", function () {
                formatarCEP(this);
            });
            //input.addEventListener("blur", buscarCEP);
        }
    });
}

// Placeholder for skeleton generation if not defined
function gerarSkeletonTabela() {
    return `
        <div class="skeleton-row">
            <div class="skeleton" style="width: 50px; height: 20px;"></div>
            <div class="skeleton" style="width: 150px; height: 20px;"></div>
            <div class="skeleton" style="width: 100px; height: 20px;"></div>
            <div class="skeleton" style="width: 80px; height: 20px;"></div>
            <div class="skeleton" style="width: 120px; height: 20px;"></div>
            <div class="skeleton" style="width: 80px; height: 20px;"></div>
            <div class="skeleton" style="width: 60px; height: 20px;"></div>
        </div>
        <div class="skeleton-row">
            <div class="skeleton" style="width: 50px; height: 20px;"></div>
            <div class="skeleton" style="width: 150px; height: 20px;"></div>
            <div class="skeleton" style="width: 100px; height: 20px;"></div>
            <div class="skeleton" style="width: 80px; height: 20px;"></div>
            <div class="skeleton" style="width: 120px; height: 20px;"></div>
            <div class="skeleton" style="width: 80px; height: 20px;"></div>
            <div class="skeleton" style="width: 60px; height: 20px;"></div>
        </div>
    `;
}

// Placeholder for pagination functions
function consultarOS() {
    console.log("Consultando OS...");
    // Simulating data fetch
    const resultados = [
        {
            id_os: "0001",
            nome: "João Silva",
            dispositivo: "Celular",
            status: "pendente",
            data_cadastro: "2023-10-26",
            funcionario: "Maria",
        },
        {
            id_os: "0002",
            nome: "Maria Oliveira",
            dispositivo: "Notebook",
            status: "em_andamento",
            data_cadastro: "2023-10-25",
            funcionario: "Carlos",
        },
    ];
    const tbody = document
        .getElementById("tabela-resultados")
        .querySelector("tbody");
    tbody.innerHTML = "";
    resultados.forEach((os) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${os.id_os}</td>
            <td>${os.nome}</td>
            <td>${os.dispositivo}</td>
            <td>${formatarStatus(os.status)}</td>
            <td>${os.data_cadastro}</td>
            <td>${os.funcionario}</td>
            <td><button onclick="visualizarDetalhesOS('${os.id_os}')">Editar</button></td>
        `;
    });
    document.getElementById("loading").style.display = "none";
    document.getElementById("tabela-resultados").style.display = "table";
    document.querySelector(".pagination-controls").style.display = "flex";
}

function paginaAnterior() {
    if (currentPage > 1) {
        currentPage--;
        consultarOS();
        document.getElementById("paginaAtual").textContent =
            `Página ${currentPage}`;
    }
}

function proximaPagina() {
    currentPage++;
    consultarOS();
    document.getElementById("paginaAtual").textContent =
        `Página ${currentPage}`;
}

// Função para formatar documento (CPF/CNPJ)
function formatarDocumento(el) {
    el.value = el.value
        .replace(/\D/g, "")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    // CNPJ
    if (el.value.length > 14) {
        el.value = el.value.replace(
            /^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d{1,2})/,
            "$1.$2.$3/$4-$5",
        );
    }
}
