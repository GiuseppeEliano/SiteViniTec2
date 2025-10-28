// Arquivo para funcionalidades diversas do painel

// Funções de formatação
function formatarTelefone(input) {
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

// Função para mostrar modal de erro com z-index mais alto (sobrepõe outros modais)
function mostrarModalErro(titulo, mensagem) {
    // Criar modal de erro temporário se não existir
    let modalErro = document.getElementById("modalErroTemp");

    if (!modalErro) {
        modalErro = document.createElement("div");
        modalErro.id = "modalErroTemp";
        modalErro.className = "modal";
        modalErro.style.display = "none";
        modalErro.style.zIndex = "4000";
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

// Função para cadastrar nova venda
function cadastrarNovaVenda() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container nova-venda">
            <h2>Nova Venda</h2>

            <!-- Informações do Cliente -->
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label for="clienteCPF">CPF/CNPJ:</label>
                    <input type="text" id="clienteCPF" placeholder="000.000.000-00 ou 00.000.000/0000-00"
                           maxlength="18" oninput="formatarDocumento(this)">
                </div>
                <div class="form-group">
                    <label for="clienteNome">Nome:</label>
                    <input type="text" id="clienteNome" placeholder="" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
                <div class="form-group">
                    <label for="clienteEmail">E-mail:</label>
                    <input type="email" id="clienteEmail" placeholder="" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
                <div class="form-group">
                    <label for="clienteTelefone">Telefone:</label>
                    <input type="text" id="clienteTelefone" placeholder="(00) 00000-0000"
                           maxlength="15" oninput="formatarTelefone(this)" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
                <div class="form-group">
                    <label for="clienteCEP">CEP:</label>
                    <input type="text" id="clienteCEP" placeholder="00000-000" maxlength="9"
                           oninput="formatarCEP(this)" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
                <div class="form-group">
                    <label for="clienteCidade">Cidade:</label>
                    <input type="text" id="clienteCidade" placeholder="" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
                <div class="form-group">
                    <label for="clienteEndereco">Endereço:</label>
                    <input type="text" id="clienteEndereco" placeholder="" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
                <div class="form-group">
                    <label for="clienteBairro">Bairro:</label>
                    <input type="text" id="clienteBairro" placeholder="" disabled style="background-color: #f5f5f5; cursor: not-allowed;">
                </div>
            </div>

            <!-- Seção de Produtos -->
            <div class="card" style="margin-top: 2rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h3>Produtos Adicionados</h3>
                    <button type="button" onclick="abrirModalAdicionarProdutoVenda()" class="btn-success">
                        + Adicionar Produto
                    </button>
                </div>

                <div class="table-responsive" style="overflow-x: auto; width: 100%; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                    <table id="tabelaProdutosVenda" style="width: 100%; min-width: 600px; border-collapse: collapse;">
                        <thead>
                            <tr style="background: var(--bg-secondary);">
                                <th style="padding: 0.75rem; text-align: left; border: 1px solid var(--border-color); white-space: nowrap;">Nome do Produto</th>
                                <th style="padding: 0.75rem; text-align: left; border: 1px solid var(--border-color); white-space: nowrap;">Preço</th>
                                <th style="padding: 0.75rem; text-align: left; border: 1px solid var(--border-color); white-space: nowrap;">Quantidade</th>
                                <th style="padding: 0.75rem; text-align: left; border: 1px solid var(--border-color); white-space: nowrap;">Desconto (%)</th>
                                <th style="padding: 0.75rem; text-align: left; border: 1px solid var(--border-color); white-space: nowrap;">Valor com Desconto</th>
                                <th style="padding: 0.75rem; text-align: left; border: 1px solid var(--border-color); white-space: nowrap;">Ação</th>
                            </tr>
                        </thead>
                        <tbody id="produtosVendaBody">
                            <tr>
                                <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                                    Nenhum produto adicionado
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Método de Pagamento e Pré-venda -->
            <div class="grid grid-cols-3 gap-4" style="margin-top: 2rem;">
                <div class="form-group">
                    <label for="metodoPagamento">Método de Pagamento:</label>
                    <select id="metodoPagamento" onchange="verificarCartaoCredito()" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                        <option value="">Selecione</option>
                        <option value="boleto">Boleto</option>
                        <option value="transferencia">Transferência</option>
                        <option value="pix">PIX</option>
                        <option value="cartao_credito">Cartão de Crédito</option>
                        <option value="cartao_debito">Cartão de Débito</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="preVenda">Pré-venda:</label>
                    <select id="preVenda" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                        <option value="não">Não</option>
                        <option value="sim">Sim</option>
                    </select>
                </div>
                <div class="form-group" id="parcelasContainer" style="display: none;">
                    <label for="parcelas">Parcelas:</label>
                    <select id="parcelas" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                        <option value="1">1x</option>
                        <option value="2">2x</option>
                        <option value="3">3x</option>
                        <option value="4">4x</option>
                        <option value="5">5x</option>
                        <option value="6">6x</option>
                        <option value="7">7x</option>
                        <option value="8">8x</option>
                        <option value="9">9x</option>
                        <option value="10">10x</option>
                        <option value="11">11x</option>
                        <option value="12">12x</option>
                    </select>
                </div>
            </div>

            <!-- Informações da Venda -->
            <div class="card" style="margin-top: 2rem;">
                <h3>Informações da Venda</h3>
                <div class="grid grid-cols-3 gap-4">
                    <div class="form-group">
                        <label for="valorTotal">Valor Total:</label>
                        <input type="text" id="valorTotal" readonly value="R$ 0,00">
                    </div>
                    <div class="form-group">
                        <label for="valorPago">Valor já Pago:</label>
                        <input type="text" id="valorPago" placeholder="0,00" 
                               oninput="calcularFaltaPagarVenda()" onblur="validarValorPago()">
                    </div>
                    <div class="form-group">
                        <label for="faltandoPagar">Faltando a Pagar:</label>
                        <input type="text" id="faltandoPagar" readonly value="R$ 0,00">
                    </div>
                </div>

                <div style="text-align: center; margin-top: 2rem;">
                    <button type="button" onclick="criarVendaCompleta()" class="btn-success" style="padding: 1rem 2rem; font-size: 1.1rem;">
                        Criar Venda
                    </button>
                </div>
            </div>
        </div>

        <!-- Modal para Adicionar Produto -->
        <div id="modalAdicionarProdutoVenda" class="modal" style="display: none;">
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>Adicionar Produto</h2>
                    <button class="modal-close" onclick="fecharModalProdutoVenda()">&times;</button>
                </div>
                <div style="padding: 1rem;">
                    <div class="grid grid-cols-2 gap-4" style="margin-bottom: 1rem;">
                        <div class="form-group">
                            <label for="codigoProduto">Código do Produto:</label>
                            <input type="text" id="codigoProduto" placeholder="Digite o código" 
                                   oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                        </div>
                        <div class="form-group">
                            <label for="nomeProdutoBusca">Nome do Produto:</label>
                            <input type="text" id="nomeProdutoBusca" placeholder="Digite o nome">
                        </div>
                    </div>
                    <div style="text-align: center; margin-bottom: 1rem;">
                        <button type="button" onclick="buscarProdutosVenda()" class="btn-success">Buscar</button>
                    </div>
                    <div id="resultadosProdutos" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                        <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
                            Digite um código ou nome e clique em Buscar
                        </div>
                    </div>
                    <div style="text-align: center; margin-top: 1rem;">
                        <button type="button" onclick="adicionarProdutosSelecionados()" class="btn-success">Adicionar Selecionados</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Adicionar event listener para o campo CPF/CNPJ
    const cpfcnpjInput = document.getElementById("clienteCPF");
    let timeoutId;

    cpfcnpjInput.addEventListener("input", function () {
        clearTimeout(timeoutId); // Limpa o timeout anterior
        const valorLimpo = this.value.replace(/\D/g, ""); // Remove não-números

        // Verifica se o campo está preenchido e se é um CPF/CNPJ válido
        if (valorLimpo.length >= 11 && valorLimpo.length <= 14) {
            timeoutId = setTimeout(() => {
                // Realiza a busca do cliente
                buscarClienteVenda(valorLimpo);
            }, 1000); // Atraso de 1 segundo após a digitação
        } else {
            // Se não for um CPF/CNPJ válido ou preenchido, reseta os campos e desbloqueia
            resetCamposClienteVenda();
            desbloquearCamposClienteVenda();
        }
    });
}

function exibirInputsPagamento() {
    const metodoPagamento = document.getElementById("metodoPagamento").value;
    const parcelasContainer = document.getElementById("parcelasContainer");

    // Limpa o campo valorPagamento (apenas um exemplo de manipulação)
    const valorPagamento = document.getElementById("valorPagamento");
    if (valorPagamento) {
        valorPagamento.value = ""; // Limpa o campo de valor a pagar
    } else {
        console.error("Elemento 'valorPagamento' não encontrado.");
    }

    // Controla a exibição do campo de parcelas
    if (metodoPagamento === "cartao_credito") {
        parcelasContainer.style.display = "block"; // Exibe o campo de parcelas
    } else {
        parcelasContainer.style.display = "none"; // Esconde o campo de parcelas
    }
}

// Função para abrir o modal de adição de produtos
function abrirModalAdicionarProduto() {
    const modal = document.getElementById("modalAdicionarProduto");
    const form = document.querySelector("#produtoForm");

    if (!form) {
        console.error("O elemento 'produtoForm' não foi encontrado no DOM.");
        return;
    }

    form.innerHTML = ""; // Limpa o conteúdo anterior
    form.innerHTML += `
        <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
            <h2 style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">Adicionar Produto à Venda</h2>
            <span class="close" onclick="fecharModal()">&times;</span>
        </div>

        <div class="form-container">
            <div class="form-group" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: end;">
                <div style="flex: 1; min-width: 120px;">
                    <label for="codigoProduto" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Código:</label>
                    <input type="text" id="codigoProduto" placeholder="Código" maxlength="5" style="width: 100%; max-width: 100px; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                </div>
                <div style="flex: 3; min-width: 200px;">
                    <label for="nomeProduto" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Nome do Produto:</label>
                    <input type="text" id="nomeProduto" placeholder="Nome do Produto" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                </div>
                <div style="flex: 0 0 auto;">
                    <button onclick="buscarProduto()" class="botao-buscar" style="padding: 0.75rem 1.5rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease; min-height: 45px;">Buscar</button>
                </div>
            </div>

            <div style="margin-top: 2rem;">
                <h3 style="margin-bottom: 1rem; color: var(--text-primary); font-size: 1.2rem; font-weight: 600;">Produtos encontrados:</h3>
                <div class="table-responsive" style="overflow-x: auto; border-radius: 0.75rem; border: 1px solid var(--border-color);">
                    <table id="tabela-produtos-encontrados" class="tabela-produtos-modal" style="display: none; width: 100%; border-collapse: collapse; background: var(--bg-primary);">
                        <thead>
                            <tr style="background: var(--bg-tertiary);">
                                <th style="padding: 1rem; text-align: left; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">Nome do Produto</th>
                                <th style="padding: 1rem; text-align: left; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600;">Preço</th>
                                <th style="padding: 1rem; text-align: center; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-weight: 600; width: 120px;">Ação</th>
                            </tr>
                        </thead>
                        <tbody id="produtosEncontradosBody">
                            <!-- Os produtos encontrados serão exibidos aqui -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    modal.style.display = "block";

    // Configurar eventos do modal
    window.onclick = function (event) {
        if (event.target === modal) {
            fecharModal();
        }
    };

    // Configurar botão de buscar hover
    const buscarButton = form.querySelector(".botao-buscar");
    if (buscarButton) {
        buscarButton.onmouseover = function () {
            this.style.background = "var(--accent-secondary)";
            this.style.transform = "translateY(-2px)";
            this.style.boxShadow = "var(--shadow-lg)";
        };
        buscarButton.onmouseout = function () {
            this.style.background = "var(--accent-primary)";
            this.style.transform = "translateY(0)";
            this.style.boxShadow = "none";
        };
    }

    // Focar no primeiro input
    const codigoInput = document.getElementById("codigoProduto");
    if (codigoInput) {
        setTimeout(() => codigoInput.focus(), 100);
    }
}

// Função para buscar produtos
function buscarProduto() {
    const codigoProduto = document.getElementById("codigoProduto").value;
    const nomeProduto = document.getElementById("nomeProduto").value;

    const produtosEncontrados = [
        { nome: "Produto 1", preco: 10000 }, // Preço em centavos
        { nome: "Produto 2", preco: 15000 },
    ];

    const tbody = document.querySelector("#produtosEncontradosBody");
    tbody.innerHTML = ""; // Limpa a tabela antes de adicionar novos produtos

    const formatter = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

    produtosEncontrados.forEach((produto) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${produto.nome}</td>
            <td>${formatter.format(produto.preco / 100)}</td> <!-- Formatação para BRL -->
            <td>
                <button onclick="adicionarProdutoVenda('${produto.nome}', ${produto.preco})">Adicionar</button>
            </td>
        `;
        tbody.appendChild(row);
    });

    document.getElementById("tabela-produtos-encontrados").style.display =
        "table";
}

// Função para adicionar produto à venda
function adicionarProdutoVenda(nomeProduto, precoProduto) {
    const tbody = document.querySelector("#produtosAdicionadosBody");
    const formatter = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

    const row = document.createElement("tr");
    row.innerHTML = `
        <td>${nomeProduto}</td>
        <td>${formatter.format(precoProduto / 100)}</td>
        <td>
            <input type="text" class="desconto-input" placeholder="R$ 0,00" style="width: 60px;" oninput="atualizarValorComDesconto(this)">
        </td>
        <td>
            <span class="valor-com-desconto">${formatter.format(precoProduto / 100)}</span> <!-- Valor com desconto -->
        </td>
        <td><button class="botao_remover" onclick="removerProdutoVenda(this)">Remover</button></td>
    `;

    tbody.appendChild(row);
    calcularTotal(); // Recalcula o total após adicionar o produto
}

// Função para atualizar o valor com desconto
function atualizarValorComDesconto(input) {
    const row = input.closest("tr");
    const precoText = row.cells[1].innerText
        .replace("R$", "")
        .replace(".", "")
        .replace(",", ".");
    const precoProduto = parseFloat(precoText) || 0; // Converte preço para número
    const descontoText = input.value
        .replace("R$", "")
        .replace(".", "")
        .replace(",", ".");
    const desconto = parseFloat(descontoText) || 0; // Converte desconto para número

    const valorComDesconto = precoProduto - desconto; // Calcula o valor com desconto
    const formatter = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

    row.querySelector(".valor-com-desconto").innerText =
        formatter.format(valorComDesconto); // Atualiza o valor com desconto
}

// Função para remover produto da venda
function removerProdutoVenda(button) {
    const row = button.parentElement.parentElement; // Obtém a linha onde o botão está
    row.parentElement.removeChild(row); // Remove a linha
    calcularTotal(); // Atualiza o total após remover o produto
}

// Função para calcular o total
function calcularTotal() {
    const tbody = document.querySelector("#produtosAdicionadosBody");
    let total = 0;

    // Loop por cada linha da tabela
    Array.from(tbody.rows).forEach((row) => {
        // Obter o preço com desconto da quarta célula (índice 3)
        const valorComDescontoText = row.cells[3].innerText
            .replace("R$", "")
            .replace(".", "")
            .replace(",", ".");
        const valorComDesconto = parseFloat(valorComDescontoText) || 0; // Converte para float

        // Soma o valor com desconto ao total
        total += valorComDesconto;
    });

    // Atualiza o valor total na interface
    const formatter = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

    document.getElementById("valorTotal").value = formatter.format(total);
    calcularFaltaPagar(); // Atualiza o faltando a pagar quando o total muda
}

// Função para calcular quanto falta pagar
function calcularFaltaPagar() {
    const total = document
        .getElementById("valorTotal")
        .value.replace("R$", "")
        .replace(".", "")
        .replace(",", ".");
    const valorPagoText = document.getElementById("valorPago").value || "0";

    const valorPago =
        parseFloat(valorPagoText.replace(".", "").replace(",", ".")) || 0; // Corrige a conversão para float

    const totalValue = parseFloat(total) || 0;
    const faltandoPagar = totalValue - valorPago;

    // Se o valor faltando for negativo, ajusta para zero
    const adjustedFaltando = faltandoPagar < 0 ? 0 : faltandoPagar;

    // Atualiza o valor faltando a pagar na interface
    const formatter = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

    document.getElementById("faltandoPagar").value =
        formatter.format(adjustedFaltando);
}

// Função para formatar o valor a pagar (sem formatação)
function formatarValorPago() {
    const input = document.getElementById("valorPago");
    // Remover R$, pois não usaremos esse campo formatado
    let value = input.value
        .replace("R$", "")
        .replace(".", "")
        .replace(",", "."); // Remove o prefixo e formata
    let parsedValue = parseFloat(value); // Converte para float

    // Se o valor for um número válido, atualiza o campo
    if (!isNaN(parsedValue)) {
        // Não inclui formatação, mantendo como texto simples
        input.value = parsedValue.toFixed(2).replace(".", ","); // Mantém duas casas decimais
    } else {
        input.value = ""; // Limpa o campo se o valor não for válido
    }

    calcularFaltaPagar(); // Atualiza faltando a pagar
}

// Função para buscar cliente na venda
function buscarClienteVenda(cpfcnpj) {
    fetch(`backend/buscar_cliente.php?cpfcnpj=${encodeURIComponent(cpfcnpj)}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.cliente) {
                // Cliente encontrado, preenche os campos e os torna editáveis
                preencherCamposClienteVenda(data.cliente);
                desbloquearCamposClienteVenda();
            } else {
                // Cliente não encontrado, limpa os campos e os mantém desbloqueados para preenchimento
                limparCamposClienteVenda();
                desbloquearCamposClienteVenda();
                mostrarModal(
                    "Informação",
                    "Cliente não encontrado. Por favor, preencha os dados.",
                );
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar cliente:", error);
            mostrarModal("Erro", "Ocorreu um erro ao buscar o cliente.");
            limparCamposClienteVenda();
            desbloquearCamposClienteVenda();
        });
}

// Preenche os campos do formulário com os dados do cliente
function preencherCamposClienteVenda(cliente) {
    document.getElementById("clienteNome").value = cliente.nome || "";
    document.getElementById("clienteEmail").value = cliente.email || "";

    // Formatar telefone
    const celularInput = document.getElementById("clienteTelefone");
    celularInput.value = cliente.celular || "";
    if (celularInput.value) formatarTelefone(celularInput);

    // Formatar CEP
    const cepInput = document.getElementById("clienteCEP");
    cepInput.value = cliente.cep || "";
    if (cepInput.value) formatarCEP(cepInput);

    document.getElementById("clienteCidade").value = cliente.cidade || "";
    document.getElementById("clienteEndereco").value = cliente.endereco || "";
    document.getElementById("clienteBairro").value = cliente.bairro || "";
}

// Desbloqueia os campos do formulário para edição
function desbloquearCamposClienteVenda() {
    const campos = [
        "clienteNome",
        "clienteEmail",
        "clienteTelefone",
        "clienteCEP",
        "clienteCidade",
        "clienteEndereco",
        "clienteBairro",
    ];

    campos.forEach((id) => {
        const campo = document.getElementById(id);
        campo.removeAttribute("readonly");
        campo.disabled = false;
        campo.style.backgroundColor = "";
        campo.style.cursor = "";
    });
}

// Limpa os campos relacionados ao cliente
function limparCamposClienteVenda() {
    document.getElementById("clienteNome").value = "";
    document.getElementById("clienteEmail").value = "";
    document.getElementById("clienteTelefone").value = "";
    document.getElementById("clienteCEP").value = "";
    document.getElementById("clienteCidade").value = "";
    document.getElementById("clienteEndereco").value = "";
    document.getElementById("clienteBairro").value = "";
}

// Reseta os campos para o estado inicial bloqueado
function resetCamposClienteVenda() {
    limparCamposClienteVenda();
    bloquearCamposClienteVenda();
}

// Bloqueia os campos do formulário para edição
function bloquearCamposClienteVenda() {
    const campos = [
        "clienteNome",
        "clienteEmail",
        "clienteTelefone",
        "clienteCEP",
        "clienteCidade",
        "clienteEndereco",
        "clienteBairro",
    ];

    campos.forEach((id) => {
        const campo = document.getElementById(id);
        campo.setAttribute("readonly", true);
        campo.disabled = true;
        campo.style.backgroundColor = "#f5f5f5";
        campo.style.cursor = "not-allowed";
    });
}

// Função para abrir modal de adicionar produto
function abrirModalAdicionarProdutoVenda() {
    document.getElementById("modalAdicionarProdutoVenda").style.display =
        "block";
    document.getElementById("codigoProduto").value = "";
    document.getElementById("nomeProdutoBusca").value = "";
    document.getElementById("resultadosProdutos").innerHTML =
        '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Digite um código ou nome e clique em Buscar</div>';
}

// Função para fechar modal de produto
function fecharModalProdutoVenda() {
    document.getElementById("modalAdicionarProdutoVenda").style.display =
        "none";
}

// Função para buscar produtos
function buscarProdutosVenda() {
    const codigo = document.getElementById("codigoProduto").value;
    const nome = document.getElementById("nomeProdutoBusca").value;

    if (!codigo && !nome) {
        mostrarModalErro(
            "Erro",
            "Digite um código ou nome do produto para buscar",
        );
        return;
    }

    // Encontrar o botão buscar e desativá-lo
    const buscarButton = document.querySelector(
        '#modalAdicionarProdutoVenda button[onclick="buscarProdutosVenda()"]',
    );
    const originalText = buscarButton ? buscarButton.textContent : "Buscar";

    if (buscarButton) {
        buscarButton.disabled = true;
        buscarButton.textContent = "Buscando...";
        buscarButton.style.opacity = "0.6";
        buscarButton.style.cursor = "not-allowed";
    }

    const params = new URLSearchParams();
    if (codigo) params.append("codigo", codigo);
    if (nome) params.append("nome", nome);

    fetch(`backend/buscar_produtos.php?${params}`)
        .then((response) => response.json())
        .then((data) => {
            const container = document.getElementById("resultadosProdutos");

            if (data.success && data.produtos.length > 0) {
                let html = '<div style="padding: 1rem;">';
                data.produtos.forEach((produto) => {
                    html += `
                        <div style="padding: 0.75rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <strong>${produto.nome_produto}</strong><br>
                                <small>Código: ${produto.id_estoque} | Preço: R$ ${parseFloat(produto.preco).toFixed(2).replace(".", ",")} | Quantidade: ${produto.quantidade}</small>
                            </div>
                            <input type="checkbox" value="${produto.id_estoque}" data-nome="${produto.nome_produto}" data-preco="${produto.preco}" class="produto-checkbox">
                        </div>
                    `;
                });
                html += "</div>";
                container.innerHTML = html;
            } else {
                container.innerHTML =
                    '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Nenhum produto encontrado</div>';
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar produtos:", error);
            document.getElementById("resultadosProdutos").innerHTML =
                '<div style="padding: 2rem; text-align: center; color: var(--accent-danger);">Erro ao buscar produtos</div>';
        })
        .finally(() => {
            // Reativar o botão independente do resultado
            if (buscarButton) {
                buscarButton.disabled = false;
                buscarButton.textContent = originalText;
                buscarButton.style.opacity = "1";
                buscarButton.style.cursor = "pointer";
            }
        });
}

// Função para adicionar produtos selecionados
function adicionarProdutosSelecionados() {
    const checkboxes = document.querySelectorAll(".produto-checkbox:checked");

    if (checkboxes.length === 0) {
        mostrarModalErro(
            "Erro",
            "Selecione pelo menos um produto antes de adicionar",
        );
        return;
    }

    const tbody = document.getElementById("produtosVendaBody");

    // Se for o primeiro produto, limpar a mensagem "Nenhum produto adicionado"
    if (tbody.rows.length === 1 && tbody.rows[0].cells.length === 1) {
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
            const nomeProduto = row.cells[0].textContent.trim();
            if (nomeProduto && nomeProduto !== "Nenhum produto adicionado") {
                nomesExistentes.push(nomeProduto.toLowerCase());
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

        const row = tbody.insertRow();
        row.innerHTML = `
            <td style="padding: 0.75rem; border: 1px solid var(--border-color);">${nome}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color);">R$ ${formatarValorMonetario(preco)}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color);">
                <input type="number" class="quantidade-input" value="1" min="1" step="1"
                       style="width: 60px;" onchange="atualizarValorComDesconto(this)" 
                       onblur="validarQuantidadeMinima(this)" data-preco="${preco}">
            </td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color);">
                <input type="number" class="desconto-input" value="" min="0" max="100" step="1"
                       style="width: 80px;" onchange="atualizarValorComDesconto(this)" data-preco="${preco}" placeholder="0">
            </td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color);" class="valor-com-desconto">R$ ${formatarValorMonetario(preco)}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color);">
                <button type="button" onclick="removerProdutoVenda(this)" class="btn-delete" title="Remover produto">🗑️</button>
            </td>
        `;
        row.dataset.idProduto = id;
        row.dataset.preco = preco;
    });

    // Mostrar erro se houver produtos duplicados
    if (produtosDuplicados.length > 0) {
        const mensagem =
            produtosDuplicados.length === 1
                ? `O produto "${produtosDuplicados[0]}" já foi adicionado à venda. Sugestão: aumente a quantidade do produto existente.`
                : `Os seguintes produtos já foram adicionados à venda: ${produtosDuplicados.join(", ")}. Sugestão: aumente a quantidade dos produtos existentes.`;

        mostrarModal("Erro - Produto Duplicado", mensagem);
    }

    atualizarValorTotalVenda();
    fecharModalProdutoVenda();
}

// Função para atualizar valor com desconto
function atualizarValorComDesconto(input) {
    const row = input.closest("tr");
    const preco = parseFloat(input.dataset.preco);

    // Obter a quantidade e garantir que seja pelo menos 1
    let quantidade =
        parseFloat(row.querySelector(".quantidade-input").value) || 1;

    // Se a quantidade for 0 ou menor, definir como 1
    if (quantidade <= 0) {
        quantidade = 1;
        row.querySelector(".quantidade-input").value = 1;
    }

    const descontoPercent =
        parseFloat(row.querySelector(".desconto-input").value) || 0;

    const precoTotal = preco * quantidade;
    const valorDesconto = (precoTotal * descontoPercent) / 100;
    const valorComDesconto = precoTotal - valorDesconto;

    const cell = row.querySelector(".valor-com-desconto");
    cell.textContent = `R$ ${formatarValorMonetario(valorComDesconto)}`;

    atualizarValorTotalVenda();
}

// Função para remover produto da venda
function removerProdutoVenda(button) {
    const row = button.closest("tr");
    row.remove();

    const tbody = document.getElementById("produtosVendaBody");
    if (tbody.rows.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                    Nenhum produto adicionado
                </td>
            </tr>
        `;
    }

    atualizarValorTotalVenda();
}

// Função para atualizar valor total
function atualizarValorTotalVenda() {
    const tbody = document.getElementById("produtosVendaBody");
    let total = 0;

    Array.from(tbody.rows).forEach((row) => {
        if (row.cells.length > 1) {
            const valorComDesconto = row.querySelector(
                ".valor-com-desconto",
            ).textContent;
            const valor = parseFloat(
                valorComDesconto.replace("R$", "").replace(",", ".").trim(),
            );
            total += valor;
        }
    });

    document.getElementById("valorTotal").value =
        `R$ ${total.toFixed(2).replace(".", ",")}`;
    calcularFaltaPagarVenda();
}

// Função para verificar se é cartão de crédito
function verificarCartaoCredito() {
    const metodo = document.getElementById("metodoPagamento").value;
    const container = document.getElementById("parcelasContainer");

    if (metodo === "cartao_credito") {
        container.style.display = "inherit";
    } else {
        container.style.display = "none";
    }
}

// Função para calcular faltando pagar
function calcularFaltaPagarVenda() {
    const valorTotalStr = document.getElementById("valorTotal").value;
    const valorPagoStr = document.getElementById("valorPago").value;

    const valorTotal =
        parseFloat(valorTotalStr.replace("R$", "").replace(",", ".").trim()) ||
        0;
    const valorPago = parseFloat(valorPagoStr.replace(",", ".")) || 0;

    const faltando = valorTotal - valorPago;
    document.getElementById("faltandoPagar").value =
        `R$ ${faltando.toFixed(2).replace(".", ",")}`;
}

// Função para validar quantidade mínima
function validarQuantidadeMinima(input) {
    const quantidade = parseInt(input.value) || 0;
    if (quantidade <= 0) {
        input.value = 1;
        atualizarValorComDesconto(input);
    }
}

// Função para validar valor já pago
function validarValorPago() {
    const valorTotalStr = document.getElementById("valorTotal").value;
    const valorPagoStr = document.getElementById("valorPago").value;

    if (!valorTotalStr || !valorPagoStr) return;

    const valorTotal =
        parseFloat(valorTotalStr.replace("R$", "").replace(",", ".").trim()) ||
        0;
    const valorPago = parseFloat(valorPagoStr.replace(",", ".")) || 0;

    if (valorPago > valorTotal && valorTotal > 0) {
        document.getElementById("valorPago").value = "0";
        calcularFaltaPagarVenda();
        mostrarModalErro(
            "Erro",
            "O valor já pago não pode ultrapassar o valor total. Campo definido para 0",
        );
    }
}

// Função para criar venda completa
function criarVendaCompleta() {
    // Encontrar o botão e verificar se já está processando
    const botaoCriarVenda = document.querySelector(
        'button[onclick="criarVendaCompleta()"]',
    );

    if (botaoCriarVenda && botaoCriarVenda.disabled) {
        return; // Já está processando, não fazer nada
    }

    // Validar campos obrigatórios
    const cpfcnpj = document.getElementById("clienteCPF").value;
    const nome = document.getElementById("clienteNome").value;
    const metodoPagamento = document.getElementById("metodoPagamento").value;
    if (!metodoPagamento) {
        mostrarModalErro("Erro", "Selecione um método de pagamento");
        return;
    }

    // Obter pré-venda
    const preVenda = document.getElementById("preVenda").value;

    if (!cpfcnpj || !nome || !metodoPagamento) {
        mostrarModalErro(
            "Erro",
            "Preencha todos os campos obrigatórios: CPF/CNPJ, Nome e Método de Pagamento",
        );
        return;
    }

    const tbody = document.getElementById("produtosVendaBody");
    if (
        tbody.rows.length === 0 ||
        (tbody.rows.length === 1 && tbody.rows[0].cells.length === 1)
    ) {
        mostrarModalErro("Erro", "Adicione pelo menos um produto à venda");
        return;
    }

    // Desabilitar botão e mostrar loading
    if (botaoCriarVenda) {
        botaoCriarVenda.disabled = true;
        botaoCriarVenda.style.opacity = "0.6";
        botaoCriarVenda.style.cursor = "not-allowed";
        botaoCriarVenda.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Criando Venda...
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

    // Coletar dados do cliente
    const cliente = {
        cpfcnpj: cpfcnpj,
        nome: nome,
        email: document.getElementById("clienteEmail").value,
        celular: document.getElementById("clienteTelefone").value,
        cep: document.getElementById("clienteCEP").value,
        cidade: document.getElementById("clienteCidade").value,
        endereco: document.getElementById("clienteEndereco").value,
        bairro: document.getElementById("clienteBairro").value,
    };

    // Coletar dados dos produtos
    const produtos = [];
    Array.from(tbody.rows).forEach((row) => {
        if (row.cells.length > 1) {
            const quantidade =
                parseFloat(row.querySelector(".quantidade-input").value) || 1;
            const desconto =
                parseFloat(row.querySelector(".desconto-input").value) || 0;
            produtos.push({
                id_estoque: row.dataset.idProduto,
                nome: row.cells[0].textContent,
                preco: parseFloat(row.dataset.preco),
                quantidade: quantidade,
                desconto: desconto,
            });
        }
    });

    // Obter valor pago
    const valorPagoStr = document.getElementById("valorPago").value || "0";
    const valorPago = parseFloat(valorPagoStr.replace(",", ".")) || 0;

    // Dados da venda
    const dadosVenda = {
        cliente: cliente,
        produtos: produtos,
        metodo_pagamento: metodoPagamento,
        pre_venda: preVenda,
        valor_pago: valorPago,
    };

    // Enviar para o servidor
    fetch("backend/criar_venda.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosVenda),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                mostrarModal("Sucesso", "Venda criada com sucesso!");
            } else {
                mostrarModalErro(
                    "Erro",
                    "Erro ao criar venda: " + data.message,
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro("Erro", "Erro ao criar venda. Tente novamente.");
        })
        .finally(() => {
            // Reabilitar botão independente do resultado
            if (botaoCriarVenda) {
                botaoCriarVenda.disabled = false;
                botaoCriarVenda.style.opacity = "1";
                botaoCriarVenda.style.cursor = "pointer";
                botaoCriarVenda.innerHTML = "Criar Venda";
            }
        });
}

function criarVenda() {
    // Coletar dados dos inputs
    const clienteNome = document.getElementById("clienteNome").value;
    const clienteCPF = document.getElementById("clienteCPF").value;
    const clienteTelefone = document.getElementById("clienteTelefone").value;
    const clienteEmail = document.getElementById("clienteEmail").value;
    const clienteEndereco = document.getElementById("clienteEndereco").value;

    // Coletar dados dos produtos adicionados
    const produtosAdicionados = [];
    const tbody = document.getElementById("produtosAdicionadosBody");
    for (const row of tbody.rows) {
        const nomeProduto = row.cells[0].innerText; // Nome do produto
        const precoProduto = row.cells[1].innerText
            .replace("R$", "")
            .replace(".", "")
            .replace(",", "."); // Preço do produto
        const desconto = row.cells[2].querySelector(".desconto-input").value; // Desconto
        produtosAdicionados.push({
            nome: nomeProduto,
            preco: parseFloat(precoProduto),
            desconto: parseFloat(
                desconto.replace("R$", "").replace(".", "").replace(",", "."),
            ),
        });
    }

    // Informações da venda
    const venda = {
        cliente: {
            nome: clienteNome,
            cpf: clienteCPF,
            telefone: clienteTelefone,
            email: clienteEmail,
            endereco: clienteEndereco,
        },
        produtos: produtosAdicionados,
        valorTotal: document.getElementById("valorTotal").value,
        valorPago: document.getElementById("valorPago").value,
        faltandoPagar: document.getElementById("faltandoPagar").value,
        metodoPagamento: document.getElementById("metodoPagamento").value,
        parcelas: document.getElementById("parcelas")
            ? document.getElementById("parcelas").value
            : 1,
    };

    console.log(venda); // Exibe os dados da venda no console (substitua isso pela chamada à sua API)

    // Aqui você poderia usar fetch ou AJAX para enviar os dados sobre venda para o servidor
    /* fetch('/sua-endpoint', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(venda)
    }).then(response => {
        // Lidar com a resposta
    }); */
}

// painel.php - Script principal do painel administrativo

document.addEventListener("DOMContentLoaded", function () {
    console.log("Painel carregado com sucesso");

    // Inicializar funcionalidades do painel
    initializeDashboard();
    loadDashboardData();
});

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

// Função para consultar vendas
function consultarVenda() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Consultar Vendas</h2>

            <div class="search-container" style="display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: end;">
                <div style="flex: 1; min-width: 200px;">
                    <label for="searchVendaInput" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Buscar:</label>
                    <input type="text" id="searchVendaInput" placeholder="Nome do cliente ou número da venda" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                </div>
                <div style="min-width: 150px;">
                    <label for="statusFilter" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Status:</label>
                    <select id="statusFilter" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                        <option value="">Todos</option>
                        <option value="pendente">Pendente</option>
                        <option value="pago">Pago</option>
                        <option value="cancelado">Cancelado</option>
                    </select>
                </div>
                <div style="flex: 0 0 auto;">
                    <button onclick="consultarVendas(1)" style="padding: 0.75rem 1.5rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease; min-height: 45px;">Buscar</button>
                </div>
            </div>

            <!-- Área de resultados -->
            <div id="resultados-vendas" style="display: none;">
                <h3>Resultados da Consulta</h3>
                <div id="loading-vendas" style="display: none; text-align: center; margin: 20px 0;">
                    <p>Carregando...</p>
                </div>

                <div class="tabela-container" id="tabela-vendas-container" style="display: none;">
                    <table class="tabela-resultados">
                        <thead>
                            <tr>
                                <th class="col-data">Data</th>
                                <th class="col-numero">Nº Venda</th>
                                <th class="col-cliente">Cliente</th>
                                <th class="col-valor">Valor Total</th>
                                <th class="col-status">Status</th>
                                <th class="col-acoes">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="vendas-body">
                            <!-- Resultados aparecerão aqui -->
                        </tbody>
                    </table>
                </div>

                <!-- Paginação -->
                <div id="paginacao-vendas" style="text-align: center; margin: 20px 0;">
                    <!-- Controles de paginação aparecerão aqui -->
                </div>
            </div>
        </div>
    `;

    // Carregar vendas automaticamente
    consultarVendas(1);
}

// Função para cadastrar usuário
function cadastrarUsuario() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Cadastrar Novo Usuário</h2>
            <form id="usuarioForm">
                <div class="form-group">
                    <label for="nomeUsuario">Nome Completo:</label>
                    <input type="text" id="nomeUsuario" required>
                </div>
                <div class="form-group">
                    <label for="cpfUsuario">CPF:</label>
                    <input type="text" id="cpfUsuario" required placeholder="000.000.000-00" maxlength="14"
                        oninput="this.value = formatarDoc(this.value)">
                </div>
                <div class="form-group">
                    <label for="emailUsuario">E-mail:</label>
                    <input type="email" id="emailUsuario" required>
                </div>
                <div class="form-group">
                    <label for="senhaUsuario">Senha:</label>
                    <input type="password" id="senhaUsuario" required>
                </div>
                <div class="form-group">
                    <label for="cargoUsuario">Cargo:</label>
                    <select id="cargoUsuario" required>
                        <option value="">Selecione o cargo</option>
                        <option value="tecnico">Técnico</option>
                        <option value="atendente">Atendente</option>
                        <option value="gerente">Gerente</option>
                        <option value="admin">Administrador</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="celularUsuario">Celular:</label>
                    <input type="text" id="celularUsuario" required placeholder="(00) 00000-0000" maxlength="15"
                        oninput="this.value = formatarTelefone(this.value)">
                </div>
                <button type="submit">Cadastrar Usuário</button>
            </form>
        </div>
    `;

    document
        .getElementById("usuarioForm")
        .addEventListener("submit", function (event) {
            event.preventDefault();
            alert("Usuário cadastrado com sucesso!");
            // Aqui seria implementada a lógica de cadastro no banco de dados
        });
}

// Função para consultar usuários
function consultarUsuarios() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Consultar Usuários</h2>
            <input type="text" id="searchUsuarioInput" placeholder="Buscar por nome ou e-mail" onkeyup="filtrarUsuarios()" style="width: 100%; padding: 10px; margin-bottom: 15px;">

            <table id="tabela-usuarios">
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Cargo</th>
                        <th>Status</th>
                        <th>Ação</th>
                    </tr>
                </thead>
                <tbody id="usuariosBody">
                    <tr>
                        <td>Funcionário Teste</td>
                        <td>funcionario@vinitec.com</td>
                        <td>Técnico</td>
                        <td>Ativo</td>
                        <td>
                            <button class="button-standard">Editar</button>
                            <button class="botao_remover">Desativar</button>
                        </td>
                    </tr>
                    <tr>
                        <td>Maria Costa</td>
                        <td>maria@vinitec.com</td>
                        <td>Atendente</td>
                        <td>Ativo</td>
                        <td>
                            <button class="button-standard">Editar</button>
                            <button class="botao_remover">Desativar</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

// Função de consulta de vendas com paginação
function consultarVendas(page = 1) {
    // Obter valores dos campos
    const busca = document.getElementById("searchVendaInput").value.trim();
    const status = document.getElementById("statusFilter").value.trim();

    // Mostrar skeleton loading mantendo o layout
    const loadingDiv = document.getElementById("loading-vendas");
    const resultadosDiv = document.getElementById("resultados-vendas");
    const tabelaContainer = document.getElementById("tabela-vendas-container");

    if (resultadosDiv) {
        resultadosDiv.style.display = "block";
    }

    if (tabelaContainer) {
        // Manter tabela visível mas mostrar skeleton
        tabelaContainer.style.display = "block";
        mostrarSkeletonTabelaVendas();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none"; // Não mostrar loading separado
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    if (busca) params.append("busca", busca);
    if (status) params.append("status", status);
    params.append("page", page);
    params.append("timestamp", Date.now()); // Para evitar cache

    // Fazer a requisição
    fetch(`/backend/consultar_vendas.php?${params.toString()}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (loadingDiv) loadingDiv.style.display = "none";

            if (data.success) {
                exibirResultadosVendas(data.data);
                exibirPaginacaoVendas(data.pagination);
            } else {
                mostrarModal(
                    "Erro",
                    data.message || "Erro ao consultar vendas.",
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

// Função para mostrar skeleton loading da tabela de vendas
function mostrarSkeletonTabelaVendas() {
    const tbody = document.getElementById("vendas-body");
    if (!tbody) return;

    // Criar linhas de skeleton com mesma altura das linhas reais
    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        // Mostrar 2 linhas de skeleton (mesmo número de itens por página)
        skeletonHtml += `
            <tr>
                <td class="col-data"><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td class="col-numero"><div class="skeleton" style="height: 1rem; width: 60px;"></div></td>
                <td class="col-cliente"><div class="skeleton" style="height: 1rem; width: 100px;"></div></td>
                <td class="col-valor"><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td class="col-status"><div class="skeleton" style="height: 1rem; width: 70px;"></div></td>
                <td class="col-acoes"><div class="skeleton" style="height: 35px; width: 35px; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir os resultados das vendas
function exibirResultadosVendas(vendas) {
    const tbody = document.getElementById("vendas-body");
    if (!tbody) return;

    let linhasHtml = "";
    vendas.forEach((venda) => {
        // const statusClass = venda.status === "concluida" ? "status-concluida" : "status-pendente";

        // Formatar a data
        const dataFormatada = new Date(venda.data).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });

        linhasHtml += `
            <tr>
                <td class="col-data">${dataFormatada}</td>
                <td class="col-numero">#${venda.id}</td>
                <td class="col-cliente">${venda.nome_cliente || "Cliente não encontrado"}</td>
                <td class="col-valor">R$ ${parseFloat(venda.valor_total).toFixed(2)}</td>
                <td class="col-status">
                    <span class="status-badge ${getStatusClass(venda.status)}">${venda.status}</span>
                </td>
                <td class="col-acoes">
                    <button 
                        class="btn-visualizar" 
                        onclick="editarVenda(${venda.id})" 
                        title="Editar Venda">
                        ✏️
                    </button>
                </td>
            </tr>
        `;
    });

    // Insere apenas as linhas no tbody existente
    tbody.innerHTML = linhasHtml;
}

// Função para exibir a paginação de vendas
function exibirPaginacaoVendas(pagination) {
    const paginacaoDiv = document.getElementById("paginacao-vendas");
    if (!paginacaoDiv || !pagination) return;

    const { current_page, total_pages, total_records } = pagination;

    if (total_pages <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_records} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${current_page} de ${total_pages} (${total_records} registros)</p><div class="pagination-controls">`;

    // Botão anterior (só mostra se não estiver na primeira página)
    if (current_page > 1) {
        paginacaoHTML += `<button onclick="consultarVendas(${current_page - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === current_page) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="consultarVendas(${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo (só mostra se não estiver na última página)
    if (current_page < total_pages) {
        paginacaoHTML += `<button onclick="consultarVendas(${current_page + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Função para filtrar usuários
function filtrarUsuarios() {
    const input = document
        .getElementById("searchUsuarioInput")
        .value.toLowerCase();
    const tbody = document.querySelector("#usuariosBody");
    const rows = tbody.getElementsByTagName("tr");

    for (let i = 0; i < rows.length; i++) {
        const nome = rows[i]
            .getElementsByTagName("td")[0]
            .textContent.toLowerCase();
        const email = rows[i]
            .getElementsByTagName("td")[1]
            .textContent.toLowerCase();
        if (nome.indexOf(input) > -1 || email.indexOf(input) > -1) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

// Função para gerenciar estoque
function gerenciarEstoque() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Gerenciamento de Estoque</h2>

            <!-- Formulário para adicionar item ao estoque -->
            <div class="card" style="margin-bottom: 2rem;">
                <h3>Adicionar Item ao Estoque</h3>
                <form id="formEstoque">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label for="nomeItem">Nome do Produto/Serviço/Aparelho:</label>
                            <input type="text" id="nomeItem" placeholder="Digite o nome" required>
                        </div>
                        <div class="form-group">
                            <label for="tipoItem">Tipo:</label>
                            <select id="tipoItem" onchange="alterarCamposPorTipo()" required style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                                <option value="">Selecione o tipo</option>
                                <option value="produto/serviço">Produto/Serviço</option>
                                <option value="aparelho">Aparelho</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="custoItem">Custo (R$):</label>
                            <input type="text" id="custoItem" placeholder="0,00" oninput="formatarMoeda(this)" required>
                        </div>
                        <div class="form-group">
                            <label for="precoItem">Preço de Venda (R$):</label>
                            <input type="text" id="precoItem" placeholder="0,00" oninput="formatarMoeda(this)" required>
                        </div>
                        <div class="form-group" id="quantidadeContainer" style="display: none;">
                            <label for="quantidadeItem">Quantidade:</label>
                            <input type="number" id="quantidadeItem" min="0" step="1">
                        </div>
                        <div class="form-group" id="imeiContainer" style="display: none;">
                            <label for="imeiItem">IMEI:</label>
                            <input type="text" id="imeiItem" placeholder="Digite o IMEI">
                        </div>
                    </div>
                    <div style="text-align: center; margin-top: 2rem;">
                        <button type="button" onclick="adicionarItemEstoque()" class="btn-success" style="padding: 1rem 2rem; font-size: 1.1rem;">
                            Adicionar ao Estoque
                        </button>
                    </div>
                </form>
            </div>

            <!-- Seção de busca e filtros -->
            <div class="card" style="margin-bottom: 2rem;">
                <h3>Consultar Estoque</h3>
                <div class="grid grid-cols-3 gap-4" style="margin-bottom: 1rem;">
                    <div class="form-group">
                        <label for="buscarNome">Buscar por Nome:</label>
                        <input type="text" id="buscarNome" placeholder="Digite o nome" oninput="filtrarEstoque()">
                    </div>
                    <div class="form-group">
                        <label for="filtroTipo">Filtrar por Tipo:</label>
                        <select id="filtroTipo" onchange="filtrarEstoque()" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                            <option value="">Todos</option>
                            <option value="produto/serviço">Produto/Serviço</option>
                            <option value="aparelho">Aparelho</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="buscarId">Buscar por ID:</label>
                        <input type="text" id="buscarId" placeholder="Digite o ID" oninput="filtrarEstoque()">
                    </div>
                </div>
                <div style="text-align: center;">
                    <button type="button" onclick="carregarEstoque(1)" class="btn-success">
                        Atualizar Listagem
                    </button>
                </div>
            </div>

            <!-- Tabela do estoque -->
            <div class="card">
                <h3>Itens em Estoque</h3>
                <div class="table-responsive" style="overflow-x: auto; width: 100%; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                    <table id="tabelaEstoque" style="width: 100%; min-width: 800px; border-collapse: collapse;">
                        <thead>
                            <tr style="background: var(--bg-secondary);">
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">ID</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Nome</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Tipo</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Custo</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Preço</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Qnt</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">IMEI</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Data</th>
                                <th style="padding: 0.75rem; text-align: center; border: 1px solid var(--border-color); white-space: nowrap;">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="estoqueTableBody">
                            <tr>
                                <td colspan="9" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                                    Carregue a listagem para visualizar o estoque
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Paginação -->
                <div id="paginacao-estoque" style="text-align: center; margin: 20px 0;">
                    <!-- Controles de paginação aparecerão aqui -->
                </div>
            </div>
        </div>
    `;

    // Carregar estoque automaticamente
    carregarEstoque();
}

// Função para alterar campos baseado no tipo selecionado
function alterarCamposPorTipo() {
    const tipo = document.getElementById("tipoItem").value;
    const quantidadeContainer = document.getElementById("quantidadeContainer");
    const imeiContainer = document.getElementById("imeiContainer");
    const quantidadeInput = document.getElementById("quantidadeItem");
    const imeiInput = document.getElementById("imeiItem");

    if (tipo === "produto/serviço") {
        quantidadeContainer.style.display = "block";
        imeiContainer.style.display = "none";
        quantidadeInput.setAttribute("required", "required");
        imeiInput.removeAttribute("required");
        imeiInput.value = "";
    } else if (tipo === "aparelho") {
        quantidadeContainer.style.display = "none";
        imeiContainer.style.display = "block";
        quantidadeInput.removeAttribute("required");
        quantidadeInput.value = "";
        imeiInput.setAttribute("required", "required");
    } else {
        quantidadeContainer.style.display = "none";
        imeiContainer.style.display = "none";
        quantidadeInput.removeAttribute("required");
        imeiInput.removeAttribute("required");
        quantidadeInput.value = "";
        imeiInput.value = "";
    }
}

// Função para formatar campos de moeda
function formatarMoeda(input) {
    let value = input.value.replace(/\D/g, "");
    if (value === "") {
        input.value = "";
        return;
    }

    value = (parseFloat(value) / 100).toFixed(2);
    value = value.replace(".", ",");
    input.value = value;
}

// Função para adicionar item ao estoque
function adicionarItemEstoque() {
    const botaoAdicionar = document.querySelector(
        'button[onclick="adicionarItemEstoque()"]',
    );

    if (botaoAdicionar && botaoAdicionar.disabled) {
        return;
    }

    // Validar campos obrigatórios
    const nome = document.getElementById("nomeItem").value.trim();
    const tipo = document.getElementById("tipoItem").value;
    const custo = document.getElementById("custoItem").value.trim();
    const preco = document.getElementById("precoItem").value.trim();

    if (!nome || !tipo || !custo || !preco) {
        mostrarModalErro("Erro", "Preencha todos os campos obrigatórios");
        return;
    }

    // Validar campos específicos por tipo
    if (tipo === "produto/serviço") {
        const quantidade = document
            .getElementById("quantidadeItem")
            .value.trim();
        if (!quantidade || parseInt(quantidade) < 0) {
            mostrarModalErro(
                "Erro",
                "Quantidade deve ser um número válido maior ou igual a 0",
            );
            return;
        }
    } else if (tipo === "aparelho") {
        const imei = document.getElementById("imeiItem").value.trim();
        if (!imei) {
            mostrarModalErro("Erro", "IMEI é obrigatório para aparelhos");
            return;
        }
    }

    // Desabilitar botão durante processamento
    if (botaoAdicionar) {
        botaoAdicionar.disabled = true;
        botaoAdicionar.style.opacity = "0.6";
        botaoAdicionar.style.cursor = "not-allowed";
        botaoAdicionar.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Adicionando...
            </span>
        `;
    }

    // Preparar dados para envio
    const dadosItem = {
        nome_produto: nome,
        tipo: tipo,
        custo: parseFloat(custo.replace(",", ".")),
        preco: parseFloat(preco.replace(",", ".")),
        quantidade:
            tipo === "produto/serviço"
                ? parseInt(document.getElementById("quantidadeItem").value)
                : null,
        imei:
            tipo === "aparelho"
                ? document.getElementById("imeiItem").value.trim()
                : null,
    };

    // Simular envio (aqui você deve criar o backend/adicionar_estoque.php)
    fetch("backend/adicionar_estoque.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosItem),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                mostrarModalErro(
                    "Sucesso",
                    "Item adicionado ao estoque com sucesso!",
                );
                limparFormularioEstoque();
                carregarEstoque();
            } else {
                mostrarModalErro(
                    "Erro",
                    "Erro ao adicionar item: " +
                        (data.message || "Erro desconhecido"),
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro(
                "Erro",
                "Erro ao conectar com o servidor. Tente novamente.",
            );
        })
        .finally(() => {
            if (botaoAdicionar) {
                botaoAdicionar.disabled = false;
                botaoAdicionar.style.opacity = "1";
                botaoAdicionar.style.cursor = "pointer";
                botaoAdicionar.innerHTML = "Adicionar ao Estoque";
            }
        });
}

// Função para limpar formulário
function limparFormularioEstoque() {
    document.getElementById("nomeItem").value = "";
    document.getElementById("tipoItem").value = "";
    document.getElementById("custoItem").value = "";
    document.getElementById("precoItem").value = "";
    document.getElementById("quantidadeItem").value = "";
    document.getElementById("imeiItem").value = "";
    alterarCamposPorTipo();
}

// Função para carregar estoque do servidor
function carregarEstoque(page = 1) {
    const tbody = document.getElementById("estoqueTableBody");

    // Mostrar skeleton loading
    mostrarSkeletonEstoque();

    // Obter filtros se existirem
    const nome_produto = document.getElementById("buscarNome")
        ? document.getElementById("buscarNome").value.trim()
        : "";
    const tipo = document.getElementById("filtroTipo")
        ? document.getElementById("filtroTipo").value
        : "";
    const id_estoque = document.getElementById("buscarId")
        ? document.getElementById("buscarId").value.trim()
        : "";

    // Construir parâmetros
    const params = new URLSearchParams();
    if (nome_produto) params.append("nome_produto", nome_produto);
    if (tipo) params.append("tipo", tipo);
    if (id_estoque) params.append("id_estoque", id_estoque);
    params.append("page", page);
    params.append("timestamp", Date.now());

    fetch(`backend/consultar_estoque.php?${params.toString()}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.data && data.data.length > 0) {
                exibirEstoque(data.data);
                exibirPaginacaoEstoque(data.pagination);
            } else {
                tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                        Nenhum item encontrado no estoque
                    </td>
                </tr>
            `;
                document.getElementById("paginacao-estoque").innerHTML = "";
            }
        })
        .catch((error) => {
            console.error("Erro ao carregar estoque:", error);
            tbody.innerHTML = `
            <tr>
                <td colspan="9" style="padding: 2rem; text-align: center; color: var(--accent-danger);">
                    Erro ao carregar estoque. Tente novamente.
                </td>
            </tr>
        `;
            document.getElementById("paginacao-estoque").innerHTML = "";
        });
}

// Função para exibir estoque na tabela
function exibirEstoque(estoque) {
    const tbody = document.getElementById("estoqueTableBody");

    if (!estoque || estoque.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                    Nenhum item encontrado no estoque
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = "";

    estoque.forEach((item) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">${item.id_estoque}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">${item.nome_produto}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">${item.tipo}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">R$ ${parseFloat(item.custo).toFixed(2).replace(".", ",")}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">R$ ${parseFloat(item.preco).toFixed(2).replace(".", ",")}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">${item.quantidade || "-"}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">${item.imei || "-"}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">${formatarDataHora(item.data)}</td>
            <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;">
                <div style="display: flex; gap: 0.5rem; justify-content: center; align-items: center;">
                    <button class="btn-visualizar" onclick="editarItemEstoque(${item.id_estoque})" title="Editar">✏️</button>
                    <button type="button" class="btn-delete" onclick="excluirItemEstoque(${item.id_estoque})" title="Excluir">🗑️</button>
                </div>
            </td>
        `;
    });
}

// Função para filtrar estoque
function filtrarEstoque() {
    // Sempre filtrar a partir da página 1
    carregarEstoque(1);
}

// Função para mostrar skeleton loading do estoque
function mostrarSkeletonEstoque() {
    const tbody = document.getElementById("estoqueTableBody");
    if (!tbody) return;

    // Criar linhas de skeleton com mesma altura das linhas reais
    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        skeletonHtml += `
            <tr>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 40px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 120px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 80px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 70px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 70px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 30px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 80px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 1rem; width: 90px; margin: 0 auto;"></div></td>
                <td style="padding: 0.75rem; border: 1px solid var(--border-color); text-align: center;"><div class="skeleton" style="height: 35px; width: 120px; margin: 0 auto; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para exibir paginação do estoque
function exibirPaginacaoEstoque(pagination) {
    const paginacaoDiv = document.getElementById("paginacao-estoque");
    if (!paginacaoDiv || !pagination) return;

    const { current_page, total_pages, total_records } = pagination;

    if (total_pages <= 1) {
        paginacaoDiv.innerHTML = `<p>Total: ${total_records} registro(s)</p>`;
        return;
    }

    let paginacaoHTML = `<p>Página ${current_page} de ${total_pages} (${total_records} registros)</p><div class="pagination-controls">`;

    // Botão anterior
    if (current_page > 1) {
        paginacaoHTML += `<button onclick="carregarEstoque(${current_page - 1})" class="button-standard">« Anterior</button>`;
    }

    // Calcular range de páginas: 2 antes, página atual, 2 depois
    const startPage = Math.max(1, current_page - 2);
    const endPage = Math.min(total_pages, current_page + 2);

    // Mostrar páginas no range
    for (let i = startPage; i <= endPage; i++) {
        if (i === current_page) {
            paginacaoHTML += `<button class="button-standard active" disabled>${i}</button>`;
        } else {
            paginacaoHTML += `<button onclick="carregarEstoque(${i})" class="button-standard">${i}</button>`;
        }
    }

    // Botão próximo
    if (current_page < total_pages) {
        paginacaoHTML += `<button onclick="carregarEstoque(${current_page + 1})" class="button-standard">Próximo »</button>`;
    }

    paginacaoHTML += `</div>`;
    paginacaoDiv.innerHTML = paginacaoHTML;
}

// Função para formatar data e hora
function formatarDataHora(dataString) {
    const data = new Date(dataString);
    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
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

// Função para editar item do estoque
function editarItemEstoque(id) {
    // Encontrar o botão que foi clicado
    const botao = document.querySelector(
        `button[onclick="editarItemEstoque(${id})"]`,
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

    // Buscar dados do item para preencher o modal usando o id do estoque
    fetch(`backend/consultar_estoque.php?id_estoque=${id}&page=1`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.data && data.data.length > 0) {
                const item = data.data[0];
                abrirModalEditarEstoque(item);
            } else {
                mostrarModalErro("Erro", "Item não encontrado");
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar item:", error);
            mostrarModalErro("Erro", "Erro ao carregar dados do item");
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

// Função para abrir modal de edição
function abrirModalEditarEstoque(item) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modalEditarEstoque");
    if (modalExistente) {
        modalExistente.remove();
    }

    // Criar modal
    const modal = document.createElement("div");
    modal.id = "modalEditarEstoque";
    modal.className = "modal";
    modal.style.display = "block";
    modal.style.zIndex = "2500";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    modal.style.backdropFilter = "blur(4px)";

    modal.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 2% auto; padding: 1.8rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto; position: relative; border: 1px solid var(--border-color);">
            <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                <h2 style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">Editar Item do Estoque</h2>
                <button class="modal-close" onclick="fecharModalEditarEstoque()">×</button>
            </div>

            <form id="formEditarEstoque">
                <input type="hidden" id="editId" value="${item.id_estoque}">

                <div class="grid grid-cols-2 gap-4" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div class="form-group">
                        <label for="editNomeItem" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Nome do Produto/Serviço/Aparelho:</label>
                        <input type="text" id="editNomeItem" value="${item.nome_produto}" required style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                    </div>
                    <div class="form-group">
                        <label for="editTipoItem" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Tipo:</label>
                        <select id="editTipoItem" onchange="alterarCamposPorTipoEdicao()" required style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                            <option value="">Selecione o tipo</option>
                            <option value="produto/serviço" ${item.tipo === "produto/serviço" ? "selected" : ""}>Produto/Serviço</option>
                            <option value="aparelho" ${item.tipo === "aparelho" ? "selected" : ""}>Aparelho</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="editCustoItem" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Custo (R$):</label>
                        <input type="text" id="editCustoItem" value="${parseFloat(item.custo).toFixed(2).replace(".", ",")}" oninput="formatarMoedaEdicao(this)" required style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                    </div>
                    <div class="form-group">
                        <label for="editPrecoItem" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Preço de Venda (R$):</label>
                        <input type="text" id="editPrecoItem" value="${parseFloat(item.preco).toFixed(2).replace(".", ",")}" oninput="formatarMoedaEdicao(this)" required style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                    </div>
                    <div class="form-group" id="editQuantidadeContainer" style="display: ${item.tipo === "produto/serviço" ? "block" : "none"};">
                        <label for="editQuantidadeItem" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">Quantidade:</label>
                        <input type="number" id="editQuantidadeItem" value="${item.quantidade || ""}" min="0" step="1" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                    </div>
                    <div class="form-group" id="editImeiContainer" style="display: ${item.tipo === "aparelho" ? "block" : "none"};">
                        <label for="editImeiItem" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-secondary);">IMEI:</label>
                        <input type="text" id="editImeiItem" value="${item.imei || ""}" placeholder="Digite o IMEI" style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 0.5rem; background: var(--bg-primary); color: var(--text-primary);">
                    </div>
                </div>

                <div class="modal-footer">
                    <button type="button" onclick="atualizarItemEstoque()" class="btn-primary">Atualizar</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    // Configurar evento para fechar modal ao clicar fora
    modal.onclick = function (event) {
        if (event.target === modal) {
            fecharModalEditarEstoque();
        }
    };
}

// Função para fechar modal de edição
function fecharModalEditarEstoque() {
    const modal = document.getElementById("modalEditarEstoque");
    if (modal) {
        modal.remove();
    }
}

// Função para alterar campos baseado no tipo selecionado (edição)
function alterarCamposPorTipoEdicao() {
    const tipo = document.getElementById("editTipoItem").value;
    const quantidadeContainer = document.getElementById(
        "editQuantidadeContainer",
    );
    const imeiContainer = document.getElementById("editImeiContainer");
    const quantidadeInput = document.getElementById("editQuantidadeItem");
    const imeiInput = document.getElementById("editImeiItem");

    if (tipo === "produto/serviço") {
        quantidadeContainer.style.display = "block";
        imeiContainer.style.display = "none";
        quantidadeInput.setAttribute("required", "required");
        imeiInput.removeAttribute("required");
        imeiInput.value = "";
    } else if (tipo === "aparelho") {
        quantidadeContainer.style.display = "none";
        imeiContainer.style.display = "block";
        quantidadeInput.removeAttribute("required");
        quantidadeInput.value = "";
        imeiInput.setAttribute("required", "required");
    } else {
        quantidadeContainer.style.display = "none";
        imeiContainer.style.display = "none";
        quantidadeInput.removeAttribute("required");
        imeiInput.removeAttribute("required");
        quantidadeInput.value = "";
        imeiInput.value = "";
    }
}

// Função para formatar moeda na edição
function formatarMoedaEdicao(input) {
    let value = input.value.replace(/\D/g, "");
    if (value === "") {
        input.value = "";
        return;
    }

    value = (parseFloat(value) / 100).toFixed(2);
    value = value.replace(".", ",");
    input.value = value;
}

// Função para atualizar item do estoque
function atualizarItemEstoque() {
    const botaoAtualizar = document.querySelector(
        'button[onclick="atualizarItemEstoque()"]',
    );

    if (botaoAtualizar && botaoAtualizar.disabled) {
        return;
    }

    // Validar campos obrigatórios
    const id = document.getElementById("editId").value;
    const nome = document.getElementById("editNomeItem").value.trim();
    const tipo = document.getElementById("editTipoItem").value;
    const custo = document.getElementById("editCustoItem").value.trim();
    const preco = document.getElementById("editPrecoItem").value.trim();

    if (!nome || !tipo || !custo || !preco) {
        mostrarModalErro("Erro", "Preencha todos os campos obrigatórios");
        return;
    }

    // Validar campos específicos por tipo
    if (tipo === "produto/serviço") {
        const quantidade = document
            .getElementById("editQuantidadeItem")
            .value.trim();
        if (!quantidade || parseInt(quantidade) < 0) {
            mostrarModalErro(
                "Erro",
                "Quantidade deve ser um número válido maior ou igual a 0",
            );
            return;
        }
    } else if (tipo === "aparelho") {
        const imei = document.getElementById("editImeiItem").value.trim();
        if (!imei) {
            mostrarModalErro("Erro", "IMEI é obrigatório para aparelhos");
            return;
        }
    }

    // Desabilitar botão durante processamento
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

    // Preparar dados para envio
    const dadosItem = {
        id: parseInt(id),
        nome_produto: nome,
        tipo: tipo,
        custo: parseFloat(custo.replace(",", ".")),
        preco: parseFloat(preco.replace(",", ".")),
        quantidade:
            tipo === "produto/serviço"
                ? parseInt(document.getElementById("editQuantidadeItem").value)
                : null,
        imei:
            tipo === "aparelho"
                ? document.getElementById("editImeiItem").value.trim()
                : null,
    };

    // Enviar para o servidor
    fetch("backend/atualizar_estoque.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosItem),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                mostrarModal("Sucesso", "Item atualizado com sucesso!");
                fecharModalEditarEstoque();
                // Capturar página atual e recarregar na mesma página
                setTimeout(() => {
                    const paginaAtual = capturarPaginaAtual();
                    carregarEstoque(paginaAtual);
                }, 500);
            } else {
                mostrarModalErro(
                    "Erro",
                    "Erro ao atualizar item: " +
                        (data.message || "Erro desconhecido"),
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro(
                "Erro",
                "Erro ao conectar com o servidor. Tente novamente.",
            );
        })
        .finally(() => {
            if (botaoAtualizar) {
                botaoAtualizar.disabled = false;
                botaoAtualizar.style.opacity = "1";
                botaoAtualizar.style.cursor = "pointer";
                botaoAtualizar.innerHTML = "Atualizar Item";
            }
        });
}

// Função para excluir item do estoque
function excluirItemEstoque(id) {
    // Criar modal de confirmação
    const modalConfirmacao = document.createElement("div");
    modalConfirmacao.id = "modalConfirmacaoExclusao";
    modalConfirmacao.className = "modal";
    modalConfirmacao.style.display = "block";
    modalConfirmacao.style.zIndex = "3000";
    modalConfirmacao.style.position = "fixed";
    modalConfirmacao.style.top = "0";
    modalConfirmacao.style.left = "0";
    modalConfirmacao.style.width = "100%";
    modalConfirmacao.style.height = "100%";
    modalConfirmacao.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
    modalConfirmacao.style.backdropFilter = "blur(6px)";

    modalConfirmacao.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 450px; text-align: center; border: 2px solid var(--accent-danger);">
            <div style="margin-bottom: 1.5rem;">
                <div style="width: 60px; height: 60px; background: #dc3545; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Confirmar Exclusão</h2>
                <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">Tem certeza que deseja excluir este item do estoque? Esta ação não pode ser desfeita.</p>
            </div>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button type="button" onclick="fecharModalConfirmacaoExclusao()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                    Cancelar
                </button>
                <button type="button" onclick="confirmarExclusaoItem(${id})" style="padding: 0.75rem 1.5rem; background: #dc3545; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                    Confirmar Exclusão
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modalConfirmacao);

    // Fechar modal ao clicar fora
    modalConfirmacao.onclick = function (event) {
        if (event.target === modalConfirmacao) {
            fecharModalConfirmacaoExclusao();
        }
    };
}

// Função para fechar modal de confirmação de exclusão
function fecharModalConfirmacaoExclusao() {
    const modal = document.getElementById("modalConfirmacaoExclusao");
    if (modal) {
        modal.remove();
    }
}

// Função para confirmar exclusão do item
function confirmarExclusaoItem(id) {
    const botaoConfirmar = document.querySelector(
        'button[onclick="confirmarExclusaoItem(' + id + ')"]',
    );

    if (botaoConfirmar && botaoConfirmar.disabled) {
        return;
    }

    // Desabilitar botão durante processamento
    if (botaoConfirmar) {
        botaoConfirmar.disabled = true;
        botaoConfirmar.style.opacity = "0.6";
        botaoConfirmar.style.cursor = "not-allowed";
        botaoConfirmar.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Excluindo...
            </span>
        `;
    }

    // Enviar requisição para excluir
    fetch("backend/excluir_estoque.php", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            action: "delete",
            id: id,
        }),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                mostrarModal(
                    "Sucesso",
                    data.message || "Item excluído com sucesso!",
                );
                fecharModalConfirmacaoExclusao();
                // Capturar página atual e recarregar na mesma página
                setTimeout(() => {
                    carregarEstoque();
                }, 500);
            } else {
                mostrarModalErro(
                    "Erro",
                    "Erro ao excluir item: " +
                        (data.message || "Erro desconhecido"),
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro(
                "Erro",
                "Erro ao conectar com o servidor. Tente novamente.",
            );
        })
        .finally(() => {
            if (botaoConfirmar) {
                botaoConfirmar.disabled = false;
                botaoConfirmar.style.opacity = "1";
                botaoConfirmar.style.cursor = "pointer";
                botaoConfirmar.innerHTML = "Confirmar Exclusão";
            }
        });
}

// Função para capturar a página atual
function capturarPaginaAtual() {
    const paginacaoDiv = document.getElementById("paginacao-estoque");
    if (!paginacaoDiv) return 1;

    const paginaElemento = paginacaoDiv.querySelector(
        ".pagination-controls .active",
    );
    if (paginaElemento) {
        return parseInt(paginaElemento.textContent);
    }
    return 1; // Retorna 1 por padrão se não conseguir capturar
}

// Função para editar venda
function editarVenda(idVenda) {
    // Encontrar o botão que foi clicado
    const botao = document.querySelector(
        `button[onclick="editarVenda(${idVenda})"]`,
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

    // Buscar dados da venda
    fetch(`/backend/consultar_vendas.php?id_venda=${idVenda}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success && data.data.length > 0) {
                abrirModalEditarVenda(data.data[0]);
            } else {
                mostrarModal("Erro", "Erro ao carregar dados da venda");
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModal("Erro", "Erro ao carregar dados da venda");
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

// Função para abrir modal de edição de venda
function abrirModalEditarVenda(vendaData) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById("modal-editar-venda");
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-editar-venda" class="modal" style="display: block;">
            <div class="modal-content modal-content-large">
                <div class="modal-header">
                    <h2>Editar Venda #${vendaData.id}</h2>
                    <button class="modal-close" onclick="fecharModalEditarVenda()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="form-editar-venda">
                        <input type="hidden" id="edit-id-venda" value="${vendaData.id}">

                        <div class="form-group">
                            <label for="edit-cliente-nome">Cliente:</label>
                            <input type="text" id="edit-cliente-nome" value="${vendaData.nome_cliente || ""}${vendaData.cpfcnpj ? " (" + formatarCpfCnpjExibicao(vendaData.cpfcnpj) + ")" : ""}" readonly style="background-color: #f5f5f5;">
                        </div>

                        <div class="form-group">
                            <label for="edit-valor-total">Valor Total:</label>
                            <input type="number" id="edit-valor-total" value="${vendaData.valor_total || 0}" step="0.01" min="0" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                        </div>

                        <div class="form-group">
                            <label for="edit-valor-pago">Valor Pago:</label>
                            <input type="number" id="edit-valor-pago" value="${vendaData.valor_pago || 0}" step="0.01" min="0">
                        </div>

                        <div class="form-group">
                            <label for="edit-status-venda">Status:</label>
                            <select id="edit-status-venda" required>
                                <option value="pendente" ${vendaData.status === "pendente" ? "selected" : ""}>Pendente</option>
                                <option value="pago" ${vendaData.status === "pago" ? "selected" : ""}>Pago</option>
                                <option value="cancelado" ${vendaData.status === "cancelado" ? "selected" : ""}>Cancelado</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="edit-metodo-pagamento">Método de Pagamento:</label>
                            <select id="edit-metodo-pagamento">
                                <option value="">Selecione</option>
                                <option value="dinheiro" ${vendaData.metodo_pagamento === "dinheiro" ? "selected" : ""}>Dinheiro</option>
                                <option value="cartao_credito" ${vendaData.metodo_pagamento === "cartao_credito" ? "selected" : ""}>Cartão de Crédito</option>
                                <option value="cartao_debito" ${vendaData.metodo_pagamento === "cartao_debito" ? "selected" : ""}>Cartão de Débito</option>
                                <option value="pix" ${vendaData.metodo_pagamento === "pix" ? "selected" : ""}>PIX</option>
                                <option value="transferencia" ${vendaData.metodo_pagamento === "transferencia" ? "selected" : ""}>Transferência</option>
                                <option value="boleto" ${vendaData.metodo_pagamento === "boleto" ? "selected" : ""}>Boleto</option>
                            </select>
                        </div>



                        <div class="section-produtos-edit">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                <h3 style="margin: 0;">Produtos Adicionados</h3>
                                <button type="button" class="btn-success" onclick="abrirModalAdicionarProdutoParaVendaEdit(${vendaData.id})" style="background: #52c41a; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">+ ADICIONAR PRODUTO</button>
                            </div>
                            <table id="tabela-produtos-edit" class="tabela-produtos-modal">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Preço Unit.</th>
                                        <th>Quantidade</th>
                                        <th>Desconto (%)</th>
                                        <th>Valor Final</th>
                                        <th>Ação</th>
                                    </tr>
                                </thead>
                                <tbody id="produtos-edit-body">
                                    <!-- Produtos serão carregados aqui -->
                                </tbody>
                            </table>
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
        .getElementById("form-editar-venda")
        .addEventListener("submit", function (e) {
            e.preventDefault();
            atualizarVenda();
        });

    // Carregar produtos da venda
    carregarProdutosVenda(vendaData.id);
}

// Função para fechar modal de edição de venda
function fecharModalEditarVenda(event) {
    if (event && event.target !== event.currentTarget) return;

    const modal = document.getElementById("modal-editar-venda");
    if (modal) {
        modal.remove();
    }
}

// Função para atualizar venda
function atualizarVenda() {
    // Encontrar o botão de atualizar
    const botaoAtualizar = document.querySelector(
        '#form-editar-venda button[type="submit"]',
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
    const vendaData = {
        id_venda: document.getElementById("edit-id-venda").value,
        valor_total: parseFloat(
            document.getElementById("edit-valor-total").value,
        ),
        valor_pago: parseFloat(
            document.getElementById("edit-valor-pago").value || 0,
        ),
        status: document.getElementById("edit-status-venda").value,
        metodo_pagamento: document.getElementById("edit-metodo-pagamento")
            .value,
    };

    // Coletar dados dos produtos da tabela
    const tbody = document.getElementById("produtos-edit-body");
    const produtos = [];

    if (tbody && tbody.rows.length > 0) {
        Array.from(tbody.rows).forEach((row) => {
            // Verificar se a linha tem produtos válidos (não é a mensagem de "nenhum produto")
            if (row.cells.length > 1) {
                const nomeProduto = row.cells[0].textContent;
                const precoUnitario = parseFloat(
                    row.cells[1].textContent
                        .replace("R$", "")
                        .replace(",", ".")
                        .trim(),
                );
                const quantidadeInput = row.querySelector(
                    ".quantidade-input-edit",
                );
                const descontoInput = row.querySelector(".desconto-input-edit");

                if (quantidadeInput && descontoInput) {
                    const quantidade = parseInt(quantidadeInput.value) || 1;
                    const desconto = parseFloat(descontoInput.value) || 0;
                    const valorFinalText =
                        row.querySelector(".valor-final-edit").textContent;
                    const valorFinal = parseFloat(
                        valorFinalText
                            .replace("R$", "")
                            .replace(",", ".")
                            .trim(),
                    );

                    produtos.push({
                        nome_produto: nomeProduto,
                        preco_unitario: precoUnitario,
                        quantidade: quantidade,
                        desconto: desconto,
                        valor_total: valorFinal,
                    });
                }
            }
        });
    }

    // Adicionar produtos aos dados da venda
    vendaData.produtos = produtos;

    fetch("/backend/atualizar_venda.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(vendaData),
    })
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                fecharModalEditarVenda();
                mostrarModalConfirmacaoVenda(
                    "Sucesso",
                    "Venda atualizada com sucesso!",
                );
            } else {
                mostrarModal("Erro", data.message || "Erro ao atualizar venda");
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModal("Erro", "Erro ao atualizar venda");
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
function mostrarModalConfirmacaoVenda(titulo, mensagem) {
    const modalHtml = `
        <div id="modal-confirmacao-venda" class="modal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                    <h2 style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                </div>
                <div style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">
                    <p>${mensagem}</p>
                </div>
                <div style="text-align: center;">
                    <button onclick="confirmarAtualizacaoVenda()" style="padding: 0.75rem 2rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
}

// Função para confirmar atualização e atualizar lista sem refresh
function confirmarAtualizacaoVenda() {
    const modal = document.getElementById("modal-confirmacao-venda");
    if (modal) {
        modal.remove();
    }

    // Obter a página atual da paginação
    const paginacaoAtual = document.querySelector(
        ".pagination-controls button.active",
    );
    const paginaAtual = paginacaoAtual
        ? parseInt(paginacaoAtual.textContent)
        : 1;

    // Recarregar a lista mantendo a página atual
    consultarVendas(paginaAtual);
}

// Função para logout (se necessário)
function logout() {
    if (confirm("Tem certeza que deseja sair?")) {
        window.location.href = "/logout.php";
    }
}

// Nova função para carregar produtos associados a uma venda específica
function carregarProdutosVenda(idVenda) {
    const tbody = document.getElementById("produtos-edit-body");

    // Mostrar skeleton loading
    mostrarSkeletonProdutosVenda();

    fetch(`/backend/consultar_itens_venda.php?id_venda=${idVenda}`)
        .then((response) => response.json())
        .then((data) => {
            tbody.innerHTML = ""; // Limpa o corpo da tabela

            // Verificar se data.success existe e se há itens (data.data ou data.itens)
            const itens = data.data || data.itens || [];

            if (data.success && Array.isArray(itens) && itens.length > 0) {
                itens.forEach((item) => {
                    const row = tbody.insertRow();
                    const desconto = item.desconto || 0;
                    row.innerHTML = `
                        <td>${item.nome_produto}</td>
                        <td>R$ ${formatarValorMonetario(parseFloat(item.preco_unitario))}</td>
                        <td>
                            <input type="number" class="quantidade-input-edit" value="${item.quantidade}" min="1" 
                                   onchange="atualizarItemVenda(this, ${item.id})" 
                                   data-preco="${item.preco_unitario}">
                        </td>
                        <td>
                            <input type="number" class="desconto-input-edit" value="${desconto === 0 ? "" : desconto}" min="0" max="100" 
                                   onchange="atualizarItemVenda(this, ${item.id})" 
                                   data-preco="${item.preco_unitario}" 
                                   data-quantidade="${item.quantidade}">
                        </td>
                        <td class="valor-final-edit">R$ ${formatarValorMonetario(parseFloat(item.valor_total || item.valor_final || 0))}</td>
                        <td>
                            <button type="button" class="btn-delete" onclick="excluirItemVenda(${item.id})">🗑️</button>
                        </td>
                    `;
                });
            } else {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">Nenhum produto encontrado para esta venda.</td></tr>`;
            }
        })
        .catch((error) => {
            console.error("Erro ao carregar produtos da venda:", error);
            const tbody = document.getElementById("produtos-edit-body");
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: red;">Erro ao carregar produtos.</td></tr>`;
        });
}

// Função para mostrar skeleton loading dos produtos da venda
function mostrarSkeletonProdutosVenda() {
    const tbody = document.getElementById("produtos-edit-body");
    if (!tbody) return;

    // Criar linhas de skeleton com mesma estrutura da tabela de produtos
    let skeletonHtml = "";
    for (let i = 0; i < 2; i++) {
        skeletonHtml += `
            <tr>
                <td><div class="skeleton" style="height: 1rem; width: 120px;"></div></td>
                <td><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td><div class="skeleton" style="height: 2rem; width: 60px; border-radius: 0.25rem;"></div></td>
                <td><div class="skeleton" style="height: 2rem; width: 80px; border-radius: 0.25rem;"></div></td>
                <td><div class="skeleton" style="height: 1rem; width: 80px;"></div></td>
                <td><div class="skeleton" style="height: 35px; width: 35px; border-radius: 0.25rem;"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Função para abrir modal para adicionar produto a uma venda existente
function abrirModalAdicionarProdutoParaVendaEdit(idVenda) {
    // Remover modal existente se houver
    const modalExistente = document.getElementById(
        "modal-adicionar-produto-edit",
    );
    if (modalExistente) {
        modalExistente.remove();
    }

    const modalHtml = `
        <div id="modal-adicionar-produto-edit" class="modal" style="display: block; z-index: 3000;">
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>Adicionar Produto à Venda</h2>
                    <button class="modal-close" onclick="fecharModalAdicionarProdutoEdit()">&times;</button>
                </div>
                <div style="padding: 1rem;">
                    <div class="grid grid-cols-2 gap-4" style="margin-bottom: 1rem;">
                        <div class="form-group">
                            <label for="codigo-produto-edit">Código do Produto:</label>
                            <input type="text" id="codigo-produto-edit" placeholder="Digite o código" 
                                   oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                        </div>
                        <div class="form-group">
                            <label for="nome-produto-busca-edit">Nome do Produto:</label>
                            <input type="text" id="nome-produto-busca-edit" placeholder="Digite o nome">
                        </div>
                    </div>
                    <div style="text-align: center; margin-bottom: 1rem;">
                        <button type="button" onclick="buscarProdutosVendaEdit()" class="btn-success">Buscar</button>
                    </div>
                    <div id="resultados-produtos-edit" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 0.5rem;">
                        <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
                            Digite um código ou nome e clique em Buscar
                        </div>
                    </div>
                    <div style="text-align: center; margin-top: 1rem;">
                        <button type="button" onclick="adicionarProdutosSelecionadosEdit(${idVenda})" class="btn-success">Adicionar Selecionados</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Adicionar evento para fechar ao clicar fora
    const modal = document.getElementById("modal-adicionar-produto-edit");
    modal.onclick = function (event) {
        if (event.target === modal) {
            fecharModalAdicionarProdutoEdit();
        }
    };
}

// Função para fechar modal de adicionar produto
function fecharModalAdicionarProdutoEdit() {
    const modal = document.getElementById("modal-adicionar-produto-edit");
    if (modal) {
        modal.remove();
    }
}

// Função para buscar produtos para venda existente
function buscarProdutosVendaEdit() {
    const codigo = document.getElementById("codigo-produto-edit").value;
    const nome = document.getElementById("nome-produto-busca-edit").value;

    if (!codigo && !nome) {
        mostrarModalErro(
            "Erro",
            "Digite um código ou nome do produto para buscar",
        );
        return;
    }

    // Encontrar o botão buscar e desativá-lo
    const buscarButton = document.querySelector(
        '#modal-adicionar-produto-edit button[onclick="buscarProdutosVendaEdit()"]',
    );
    const originalText = buscarButton ? buscarButton.textContent : "Buscar";

    if (buscarButton) {
        buscarButton.disabled = true;
        buscarButton.textContent = "Buscando...";
        buscarButton.style.opacity = "0.6";
        buscarButton.style.cursor = "not-allowed";
    }

    const params = new URLSearchParams();
    if (codigo) params.append("codigo", codigo);
    if (nome) params.append("nome", nome);

    fetch(`backend/buscar_produtos.php?${params}`)
        .then((response) => response.json())
        .then((data) => {
            const container = document.getElementById(
                "resultados-produtos-edit",
            );

            if (data.success && data.produtos.length > 0) {
                let html = '<div style="padding: 1rem;">';
                data.produtos.forEach((produto) => {
                    html += `
                        <div style="padding: 0.75rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <strong>${produto.nome_produto}</strong><br>
                                <small>Código: ${produto.id_estoque} | Preço: R$ ${parseFloat(produto.preco).toFixed(2).replace(".", ",")}</small>
                            </div>
                            <input type="checkbox" value="${produto.id_estoque}" data-nome="${produto.nome_produto}" data-preco="${produto.preco}" class="produto-checkbox-edit">
                        </div>
                    `;
                });
                html += "</div>";
                container.innerHTML = html;
            } else {
                container.innerHTML =
                    '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Nenhum produto encontrado</div>';
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar produtos:", error);
            document.getElementById("resultados-produtos-edit").innerHTML =
                '<div style="padding: 2rem; text-align: center; color: var(--accent-danger);">Erro ao buscar produtos</div>';
        })
        .finally(() => {
            // Reativar o botão independente do resultado
            if (buscarButton) {
                buscarButton.disabled = false;
                buscarButton.textContent = originalText;
                buscarButton.style.opacity = "1";
                buscarButton.style.cursor = "pointer";
            }
        });
}

// Função para adicionar produtos selecionados à venda existente
function adicionarProdutosSelecionadosEdit(idVenda) {
    const checkboxes = document.querySelectorAll(
        ".produto-checkbox-edit:checked",
    );

    if (checkboxes.length === 0) {
        mostrarModalErro(
            "Erro",
            "Selecione pelo menos um produto antes de adicionar",
        );
        return;
    }

    const tbody = document.getElementById("produtos-edit-body");

    // Verificar produtos duplicados por ID e por nome
    const produtosExistentes = [];
    const nomesExistentes = [];
    Array.from(tbody.rows).forEach((row) => {
        if (row.dataset && row.dataset.idProduto) {
            produtosExistentes.push(row.dataset.idProduto);
        }
        // Verificar também por nome do produto (primeira célula)
        if (row.cells.length > 1) {
            const nomeProduto = row.cells[0].textContent.trim();
            if (
                nomeProduto &&
                nomeProduto !== "Nenhum produto encontrado para esta venda."
            ) {
                nomesExistentes.push(nomeProduto.toLowerCase());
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

        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${nome}</td>
            <td>R$ ${formatarValorMonetario(preco)}</td>
            <td>
                <input type="number" class="quantidade-input-edit" value="1" min="1" step="1"
                       style="width: 60px;" onchange="atualizarItemVenda(this, null)" 
                       data-preco="${preco}">
            </td>
            <td>
                <input type="number" class="desconto-input-edit" value="0" min="0" max="100" 
                       onchange="atualizarItemVenda(this, null)" 
                       data-preco="${preco}" 
                       data-quantidade="${1}">
            </td>
            <td class="valor-final-edit">R$ ${formatarValorMonetario(preco)}</td>
            <td>
                <button type="button" class="btn-delete" onclick="removerProdutoEdit(this)">🗑️</button>
            </td>
        `;
        row.dataset.idProduto = id;
        row.dataset.preco = preco;
    });

    // Mostrar erro se houver produtos duplicados
    if (produtosDuplicados.length > 0) {
        const mensagem =
            produtosDuplicados.length === 1
                ? `O produto "${produtosDuplicados[0]}" já foi adicionado à venda. Sugestão: aumente a quantidade do produto existente.`
                : `Os seguintes produtos já foram adicionados à venda: ${produtosDuplicados.join(", ")}. Sugestão: aumente a quantidade dos produtos existentes.`;

        mostrarModal("Erro - Produto Duplicado", mensagem);
    }

    calcularTotalVendaEdit();
    fecharModalAdicionarProdutoEdit();
}

// Função para remover produto na edição
function removerProdutoEdit(button) {
    const row = button.closest("tr");
    row.remove();

    const tbody = document.getElementById("produtos-edit-body");
    if (tbody.rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">Nenhum produto encontrado para esta venda.</td></tr>`;
    }

    calcularTotalVendaEdit();
}

// Função para formatar valor monetário sem arredondamento desnecessário
function formatarValorMonetario(valor) {
    if (valor % 1 === 0) {
        // Se for número inteiro, não mostrar decimais
        return valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    } else {
        // Se tiver decimais, mostrar com vírgula
        return valor
            .toFixed(2)
            .replace(".", ",")
            .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
}

// Função para atualizar um item específico na venda (quantidade ou desconto)
function atualizarItemVenda(inputElement, idItemVenda) {
    const row = inputElement.closest("tr");
    const precoUnitario = parseFloat(inputElement.dataset.preco);
    let quantidade = parseInt(
        row.querySelector(".quantidade-input-edit").value,
    );
    let desconto =
        parseFloat(row.querySelector(".desconto-input-edit").value) || 0;

    // Garante que quantidade seja pelo menos 1
    if (quantidade < 1) {
        quantidade = 1;
        row.querySelector(".quantidade-input-edit").value = 1;
    }
    // Garante que desconto seja entre 0 e 100
    if (desconto < 0) desconto = 0;
    if (desconto > 100) desconto = 100;
    row.querySelector(".desconto-input-edit").value = desconto;

    const precoTotal = precoUnitario * quantidade;
    const valorComDesconto = precoTotal * (1 - desconto / 100);

    row.querySelector(".valor-final-edit").textContent =
        `R$ ${formatarValorMonetario(valorComDesconto)}`;

    calcularTotalVendaEdit(); // Recalcula o total geral da venda
}

// Função para excluir um item da venda
function excluirItemVenda(idItemVenda) {
    // Criar modal de confirmação
    const modalConfirmacao = document.createElement("div");
    modalConfirmacao.id = "modalConfirmacaoExclusaoItem";
    modalConfirmacao.className = "modal";
    modalConfirmacao.style.display = "block";
    modalConfirmacao.style.zIndex = "3500";
    modalConfirmacao.style.position = "fixed";
    modalConfirmacao.style.top = "0";
    modalConfirmacao.style.left = "0";
    modalConfirmacao.style.width = "100%";
    modalConfirmacao.style.height = "100%";
    modalConfirmacao.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
    modalConfirmacao.style.backdropFilter = "blur(6px)";

    modalConfirmacao.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 450px; text-align: center; border: 2px solid var(--accent-danger);">
            <div style="margin-bottom: 1.5rem;">
                <div style="width: 60px; height: 60px; background: #dc3545; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">⚠️</div>
                <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">Confirmar Exclusão</h2>
                <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">Tem certeza que deseja remover este item da venda?</p>
            </div>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button type="button" onclick="fecharModalConfirmacaoExclusaoItem()" style="padding: 0.75rem 1.5rem; background: var(--bg-secondary); color: var(--text-primary); border: 2px solid var(--border-color); border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                    Cancelar
                </button>
                <button type="button" onclick="confirmarExclusaoItemVenda(${idItemVenda})" style="padding: 0.75rem 1.5rem; background: #dc3545; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                    Confirmar Exclusão
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modalConfirmacao);

    // Fechar modal ao clicar fora
    modalConfirmacao.onclick = function (event) {
        if (event.target === modalConfirmacao) {
            fecharModalConfirmacaoExclusaoItem();
        }
    };
}

// Função para fechar modal de confirmação de exclusão de item
function fecharModalConfirmacaoExclusaoItem() {
    const modal = document.getElementById("modalConfirmacaoExclusaoItem");
    if (modal) {
        modal.remove();
    }
}

// Função para confirmar exclusão do item da venda
function confirmarExclusaoItemVenda(idItemVenda) {
    const botaoConfirmar = document.querySelector(
        'button[onclick="confirmarExclusaoItemVenda(' + idItemVenda + ')"]',
    );

    if (botaoConfirmar && botaoConfirmar.disabled) {
        return;
    }

    // Desabilitar botão durante processamento
    if (botaoConfirmar) {
        botaoConfirmar.disabled = true;
        botaoConfirmar.style.opacity = "0.6";
        botaoConfirmar.style.cursor = "not-allowed";
        botaoConfirmar.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Removendo...
            </span>
        `;
    }

    // Encontrar a linha correspondente e removê-la do DOM
    const allRows = document.querySelectorAll("#produtos-edit-body tr");
    let rowToRemove = null;

    allRows.forEach((row) => {
        const deleteButton = row.querySelector(
            `button[onclick="excluirItemVenda(${idItemVenda})"]`,
        );
        if (deleteButton) {
            rowToRemove = row;
        }
    });

    if (rowToRemove) {
        // Simular um pequeno delay para mostrar o loading
        setTimeout(() => {
            rowToRemove.remove();

            // Verificar se ainda há produtos na tabela
            const tbody = document.getElementById("produtos-edit-body");
            if (tbody.rows.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">Nenhum produto encontrado para esta venda.</td></tr>`;
            }

            // Recalcular o total após remover
            calcularTotalVendaEdit();

            // Fechar modal de confirmação
            fecharModalConfirmacaoExclusaoItem();

            // Enviar requisição para o backend para excluir o item da venda (se necessário)
            fetch("/backend/excluir_item_venda.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_item_venda: idItemVenda }),
            })
                .then((response) => response.json())
                .then((data) => {
                    if (data.success) {
                        console.log("Item removido do backend com sucesso");
                    } else {
                        console.warn("Aviso do backend:", data.message);
                    }
                })
                .catch((error) => {
                    console.error("Erro ao remover item do backend:", error);
                    // Não mostrar erro para o usuário, pois visualmente já foi removido
                });
        }, 500);
    } else {
        fecharModalConfirmacaoExclusaoItem();
        mostrarModalErro("Erro", "Item não encontrado para exclusão");
    }
}

// Função para recalcular o total da venda no modal de edição
function calcularTotalVendaEdit() {
    let total = 0;
    const tbody = document.getElementById("produtos-edit-body");

    if (tbody && tbody.rows.length > 0) {
        Array.from(tbody.rows).forEach((row) => {
            // Verificar se a linha tem produtos válidos (não é a mensagem de "nenhum produto")
            if (row.cells.length > 1) {
                const valorFinalCell = row.querySelector(".valor-final-edit");
                if (valorFinalCell) {
                    const valorFinalText =
                        valorFinalCell.textContent || valorFinalCell.innerText;
                    // Limpar formatação e converter para número
                    const valorLimpo = valorFinalText
                        .replace("R$", "")
                        .replace(/\./g, "")
                        .replace(",", ".")
                        .trim();
                    const valorFinal = parseFloat(valorLimpo);
                    if (!isNaN(valorFinal) && valorFinal > 0) {
                        total += valorFinal;
                    }
                }
            }
        });
    }

    // Atualizar o campo de valor total no modal de edição
    const valorTotalInput = document.getElementById("edit-valor-total");
    if (valorTotalInput) {
        // Se não há produtos, definir como 0
        if (total <= 0) {
            valorTotalInput.value = "0.00";
        } else {
            valorTotalInput.value = total.toFixed(2);
        }
    }
}

// Função para mapear status de vendas para classes CSS
function getStatusClass(status) {
    const statusMap = {
        pendente: "status-pendente",
        pago: "status-pago",
        cancelado: "status-cancelado",
    };

    return statusMap[status.toLowerCase()] || "status-pendente";
}

// Função para buscar vendas
function buscarVendas(page = 1) {
    // Obter valores dos campos
    const busca = document.getElementById("searchVendaInput").value.trim();
    const status = document.getElementById("statusFilter").value.trim();

    // Mostrar skeleton loading mantendo o layout
    const loadingDiv = document.getElementById("loading-vendas");
    const resultadosDiv = document.getElementById("resultados-vendas");
    const tabelaContainer = document.getElementById("tabela-vendas-container");

    if (resultadosDiv) {
        resultadosDiv.style.display = "block";
    }

    if (tabelaContainer) {
        // Manter tabela visível mas mostrar skeleton
        tabelaContainer.style.display = "block";
        mostrarSkeletonTabelaVendas();
    }

    if (loadingDiv) {
        loadingDiv.style.display = "none"; // Não mostrar loading separado
    }

    // Construir parâmetros da URL
    const params = new URLSearchParams();
    if (busca) params.append("busca", busca);
    if (status) params.append("status", status);
    params.append("page", page);
    params.append("timestamp", Date.now()); // Para evitar cache

    // Fazer a requisição
    fetch(`/backend/consultar_vendas.php?${params.toString()}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (loadingDiv) loadingDiv.style.display = "none";

            if (data.success) {
                exibirResultadosVendas(data.data);
                exibirPaginacaoVendas(data.pagination);
            } else {
                mostrarModal(
                    "Erro",
                    data.message || "Erro ao consultar vendas.",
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
