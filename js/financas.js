// Variáveis globais para os gráficos
let chartEntradaSaida,
    chartVendedores,
    chartMetodosPagamento,
    chartStatusVendas,
    chartProdutosMaisVendidos;

// Função principal para carregar finanças
function gerenciarFinanceiroReal() {
    // Verificar se já está na página para evitar duplicação
    if (
        window.location.hash === "#fin#gerir" &&
        document.getElementById("unidade-filtro-financas")
    ) {
        return;
    }

    const contentArea = document.getElementById("content-area");

    contentArea.innerHTML = `
        <div class="financas-header">
            <h2>Finanças e Relatórios</h2>
            <div class="filtros-financas">
                <div class="form-group">
                    <label for="unidade-filtro-financas">Unidade:</label>
                    <select id="unidade-filtro-financas" style="width: 10rem" onchange="atualizarGraficosFinancas()">
                        <option value="" disabled selected>Carregando...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="ano-filtro-financas">Ano:</label>
                    <select id="ano-filtro-financas" onchange="atualizarGraficosFinancas()">
                    </select>
                </div>
                <button onclick="atualizarGraficosFinancas()" class="btn-atualizar">
                    🔄 Atualizar Dados
                </button>
            </div>
        </div>

        <div class="graficos-container">
            <!-- Entrada vs Saída Mensal -->
            <div class="grafico-card">
                <div class="grafico-header">
                    <h3>💰 Entrada vs Saída Mensal</h3>
                    <p>Receita vs Custo por mês</p>
                </div>
                <div class="chart-container">
                    <canvas id="chartEntradaSaida"></canvas>
                </div>
            </div>

            <!-- Top Vendedores -->
            <div class="grafico-card">
                <div class="grafico-header">
                    <h3>🏆 Top Vendedores do Mês</h3>
                    <p>Ranking de vendas no mês atual</p>
                </div>
                <div class="chart-container">
                    <canvas id="chartVendedores"></canvas>
                </div>
            </div>

            <!-- Métodos de Pagamento -->
            <div class="grafico-card">
                <div class="grafico-header">
                    <h3>💳 Métodos de Pagamento</h3>
                    <p>Preferências de pagamento dos clientes</p>
                </div>
                <div class="chart-container">
                    <canvas id="chartMetodosPagamento"></canvas>
                </div>
            </div>

            <!-- Status das Vendas -->
            <div class="grafico-card">
                <div class="grafico-header">
                    <h3>📊 Status das Vendas</h3>
                    <p>Situação atual das vendas</p>
                </div>
                <div class="chart-container">
                    <canvas id="chartStatusVendas"></canvas>
                </div>
            </div>

            <!-- Produtos Mais Vendidos -->
            <div class="grafico-card produtos-mais-vendidos">
                <div class="grafico-header">
                    <h3>📦 Produtos Mais Vendidos</h3>
                    <p>Top 10 produtos do mês</p>
                </div>
                <div class="chart-container">
                    <canvas id="chartProdutosMaisVendidos"></canvas>
                </div>
            </div>
        </div>

        <div class="resumo-financeiro">
            <div class="card-resumo" id="resumo-receita">
                <h4>💵 Receita Total</h4>
                <p id="valor-receita-total">R$ 0,00</p>
                <small>Mês atual</small>
            </div>
            <div class="card-resumo" id="resumo-custo">
                <h4>💸 Custo Total</h4>
                <p id="valor-custo-total">R$ 0,00</p>
                <small>Mês atual</small>
            </div>
            <div class="card-resumo" id="resumo-lucro">
                <h4>💰 Lucro Bruto</h4>
                <p id="valor-lucro-total">R$ 0,00</p>
                <small>Mês atual</small>
            </div>
            <div class="card-resumo" id="resumo-vendas">
                <h4>🛍️ Total de Vendas</h4>
                <p id="total-vendas-mes">0</p>
                <small>Mês atual</small>
            </div>
        </div>

        <hr class="separador-financeiro">

        <div class="resumo-adicional">
            <div class="card-resumo" id="resumo-clientes">
                <h4>👥 Total de Clientes</h4>
                <p id="total-clientes-unidade">0</p>
                <small>Da unidade</small>
            </div>
            <div class="card-resumo" id="resumo-servicos">
                <h4>🔧 Serviços Prestados</h4>
                <p id="servicos-prestados-mes">0</p>
                <small>Mês atual</small>
            </div>
        </div>
    `;

    // Adicionar estilos CSS
    adicionarEstilosFinancas();

    // Carregar unidades para o filtro
    carregarUnidadesFiltroFinancas();

    // Carregar anos para o filtro
    carregarAnosFiltroFinancas();

    // Carregar dados iniciais
    setTimeout(() => {
        atualizarGraficosFinancas();
    }, 500);
}

// Função para adicionar estilos CSS específicos das finanças
function adicionarEstilosFinancas() {
    if (!document.getElementById("financas-styles")) {
        const styleElement = document.createElement("style");
        styleElement.id = "financas-styles";
        styleElement.textContent = `
            .financas-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
                flex-wrap: wrap;
                gap: 1rem;
            }

            .filtros-financas {
                display: flex;
                gap: 1rem;
                align-items: end;
                flex-wrap: wrap;
            }

            .filtros-financas .form-group {
                margin-bottom: 0;
            }

            .btn-atualizar {
                padding: 0.5rem 1rem;
                background: var(--accent-primary);
                color: white;
                border: none;
                border-radius: 0.5rem;
                cursor: pointer;
                font-weight: 600;
                transition: all 0.3s ease;
                white-space: nowrap;
            }

            .btn-atualizar:hover {
                background: var(--accent-secondary);
                transform: translateY(-2px);
            }

            .graficos-container {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
                gap: 2rem;
                margin-bottom: 2rem;
            }

            .grafico-card {
                background: var(--bg-secondary);
                border-radius: 1rem;
                padding: 1.5rem;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                border: 1px solid var(--border-color);
                transition: all 0.3s ease;
            }

            .grafico-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            }

            .produtos-mais-vendidos {
                grid-column: 1 / -1;
            }

            .grafico-header {
                margin-bottom: 1rem;
                text-align: center;
            }

            .grafico-header h3 {
                margin: 0 0 0.5rem 0;
                color: var(--text-primary);
                font-size: 1.2rem;
            }

            .grafico-header p {
                margin: 0;
                color: var(--text-secondary);
                font-size: 0.9rem;
            }

            .chart-container {
                position: relative;
                height: 300px;
                width: 100%;
                overflow-x: auto;
                overflow-y: hidden;
            }

            .produtos-mais-vendidos .chart-container {
                height: 400px;
            }

            .resumo-financeiro {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 1rem;
                margin-top: 2rem;
            }

            .separador-financeiro {
                margin: 2rem 0;
                border: none;
                height: 2px;
                background: linear-gradient(90deg, transparent, var(--border-color), transparent);
            }

            .resumo-adicional {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 1rem;
                margin-bottom: 2rem;
            }

            .card-resumo {
                background: linear-gradient(135deg, var(--accent-primary), var(--accent-primary-dark));
                color: white;
                padding: 1.5rem;
                border-radius: 1rem;
                text-align: center;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                transition: transform 0.3s ease;
            }

            .card-resumo:hover {
                transform: translateY(-3px);
            }

            .card-resumo h4 {
                margin: 0 0 0.5rem 0;
                font-size: 0.9rem;
                opacity: 0.9;
            }

            .card-resumo p {
                margin: 0 0 0.5rem 0;
                font-size: 1.5rem;
                font-weight: bold;
            }

            .card-resumo small {
                opacity: 0.8;
                font-size: 0.8rem;
            }

            #resumo-custo {
                background: linear-gradient(135deg, #e74c3c, #c0392b);
            }

            #resumo-lucro {
                background: linear-gradient(135deg, #27ae60, #229954);
            }

            #resumo-receita {
                background: linear-gradient(135deg, #3498db, #2980b9);
            }

            #resumo-vendas {
                background: linear-gradient(135deg, #f39c12, #e67e22);
            }

            #resumo-clientes {
                background: linear-gradient(135deg, #9b59b6, #8e44ad);
            }

            #resumo-servicos {
                background: linear-gradient(135deg, #1abc9c, #16a085);
            }

            /* Responsividade */
            @media (max-width: 768px) {
                .graficos-container {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                }

                .grafico-card {
                    min-width: auto;
                    margin: 0 -0.5rem;
                    border-radius: 0.5rem;
                }

                .financas-header {
                    flex-direction: column;
                    align-items: stretch;
                }

                .filtros-financas {
                    justify-content: center;
                }

                .chart-container {
                    height: 250px;
                    overflow-x: auto;
                    overflow-y: hidden;
                    min-width: 320px;
                }

                .chart-container canvas {
                    min-width: 320px !important;
                }

                .produtos-mais-vendidos .chart-container {
                    height: 350px;
                    min-width: 400px;
                }

                .produtos-mais-vendidos .chart-container canvas {
                    min-width: 400px !important;
                }
            }

            @media (max-width: 480px) {
                .grafico-card {
                    margin: 0 -1rem;
                    padding: 1rem;
                    border-radius: 0;
                }

                .chart-container {
                    height: 200px;
                    overflow-x: auto;
                    overflow-y: hidden;
                    min-width: 300px;
                    -webkit-overflow-scrolling: touch;
                }

                .chart-container canvas {
                    min-width: 300px !important;
                }

                .produtos-mais-vendidos .chart-container {
                    height: 280px;
                    min-width: 350px;
                }

                .produtos-mais-vendidos .chart-container canvas {
                    min-width: 350px !important;
                }

                /* Estilizar scrollbar para mobile */
                .chart-container::-webkit-scrollbar {
                    height: 4px;
                }

                .chart-container::-webkit-scrollbar-track {
                    background: var(--bg-secondary);
                    border-radius: 2px;
                }

                .chart-container::-webkit-scrollbar-thumb {
                    background: var(--accent-primary);
                    border-radius: 2px;
                }
            }
        `;
        document.head.appendChild(styleElement);
    }
}

// Função para carregar unidades no filtro
function carregarUnidadesFiltroFinancas() {
    fetch("backend/buscar_unidades_filtro.php")
        .then((response) => response.json())
        .then((data) => {
            const select = document.getElementById("unidade-filtro-financas");

            if (data.success && data.unidades.length > 0) {
                // Limpar o select
                select.innerHTML = "";

                data.unidades.forEach((unidade, index) => {
                    const option = document.createElement("option");
                    option.value = unidade.id;
                    option.textContent = unidade.nome;

                    // Selecionar a primeira unidade automaticamente
                    if (index === 0) {
                        option.selected = true;
                    }

                    select.appendChild(option);
                });
            } else {
                select.innerHTML =
                    '<option value="">Nenhuma unidade encontrada</option>';
            }
        })
        .catch((error) => {
            console.error("Erro ao carregar unidades:", error);
            const select = document.getElementById("unidade-filtro-financas");
            select.innerHTML = '<option value="">Erro ao carregar</option>';
        });
}

// Função para carregar anos no filtro
function carregarAnosFiltroFinancas() {
    const select = document.getElementById("ano-filtro-financas");
    const anoAtual = new Date().getFullYear();

    // Gerar 3 anos: ano atual, ano anterior e ano retrasado
    for (let i = 0; i < 3; i++) {
        const ano = anoAtual - i;
        const option = document.createElement("option");
        option.value = ano;
        option.textContent = ano;

        // Selecionar o ano atual por padrão
        if (i === 0) {
            option.selected = true;
        }

        select.appendChild(option);
    }
}

// Função para atualizar todos os gráficos
function atualizarGraficosFinancas() {
    const idUnidade = document.getElementById("unidade-filtro-financas").value;
    const ano = document.getElementById("ano-filtro-financas").value;
    const btnAtualizar = document.querySelector(".btn-atualizar");

    // Adicionar loading ao botão
    if (btnAtualizar) {
        btnAtualizar.disabled = true;
        btnAtualizar.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <div style="width: 16px; height: 16px; border: 2px solid #ffffff; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                Carregando...
            </span>
        `;

        // Adicionar CSS de animação se não existir
        if (!document.getElementById("loading-spinner-style-financas")) {
            const style = document.createElement("style");
            style.id = "loading-spinner-style-financas";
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
    if (idUnidade) params.append("id_unidade", idUnidade);
    if (ano) params.append("ano", ano);

    fetch(`backend/consultar_financas.php?${params}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                criarGraficoEntradaSaida(data.dados.entrada_saida_mensal);
                criarGraficoVendedores(data.dados.top_vendedores);
                criarGraficoMetodosPagamento(data.dados.metodos_pagamento);
                criarGraficoStatusVendas(data.dados.status_vendas);
                criarGraficoProdutosMaisVendidos(
                    data.dados.produtos_mais_vendidos,
                );
                atualizarResumoFinanceiro(data.dados);
            } else {
                mostrarModalErro(
                    "Erro",
                    "Erro ao carregar dados financeiros: " + data.message,
                );
            }
        })
        .catch((error) => {
            console.error("Erro:", error);
            mostrarModalErro("Erro", "Erro ao carregar dados financeiros.");
        })
        .finally(() => {
            // Restaurar botão
            if (btnAtualizar) {
                btnAtualizar.disabled = false;
                btnAtualizar.innerHTML = "🔄 Atualizar Dados";
            }
        });
}

// Gráfico de Entrada vs Saída Mensal
function criarGraficoEntradaSaida(dados) {
    const ctx = document.getElementById("chartEntradaSaida");

    if (chartEntradaSaida) {
        chartEntradaSaida.destroy();
    }

    const meses = [
        "Jan",
        "Fev",
        "Mar",
        "Abr",
        "Mai",
        "Jun",
        "Jul",
        "Ago",
        "Set",
        "Out",
        "Nov",
        "Dez",
    ];
    const dadosOrganizados = Array(12)
        .fill(null)
        .map((_, index) => {
            const mesData = dados.find((d) => parseInt(d.mes) === index + 1);
            return mesData || { receita_total: 0, custo_total: 0 };
        });

    chartEntradaSaida = new Chart(ctx, {
        type: "line",
        data: {
            labels: meses,
            datasets: [
                {
                    label: "Receita",
                    data: dadosOrganizados.map((d) =>
                        parseFloat(d.receita_total || 0),
                    ),
                    borderColor: "#27ae60",
                    backgroundColor: "rgba(39, 174, 96, 0.1)",
                    tension: 0.4,
                    fill: true,
                },
                {
                    label: "Custo",
                    data: dadosOrganizados.map((d) =>
                        parseFloat(d.custo_total || 0),
                    ),
                    borderColor: "#e74c3c",
                    backgroundColor: "rgba(231, 76, 60, 0.1)",
                    tension: 0.4,
                    fill: true,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return "R$ " + value.toFixed(2);
                        },
                    },
                },
                x: {
                    ticks: {
                        maxRotation: window.innerWidth < 768 ? 45 : 0,
                        minRotation: window.innerWidth < 768 ? 45 : 0,
                    },
                },
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return (
                                context.dataset.label +
                                ": R$ " +
                                parseFloat(context.parsed.y).toFixed(2)
                            );
                        },
                    },
                },
                legend: {
                    display: window.innerWidth > 480,
                },
            },
        },
    });
}

// Gráfico de Top Vendedores
function criarGraficoVendedores(dados) {
    const ctx = document.getElementById("chartVendedores");

    if (chartVendedores) {
        chartVendedores.destroy();
    }

    if (dados.length === 0) {
        ctx.getContext("2d").clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    chartVendedores = new Chart(ctx, {
        type: "bar",
        data: {
            labels: dados.map((d) => d.vendedor),
            datasets: [
                {
                    label: "Vendas",
                    data: dados.map((d) => parseInt(d.total_vendas)),
                    backgroundColor: [
                        "#3498db",
                        "#e74c3c",
                        "#f39c12",
                        "#27ae60",
                        "#9b59b6",
                        "#1abc9c",
                        "#34495e",
                        "#e67e22",
                        "#2ecc71",
                        "#95a5a6",
                    ],
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
            },
            scales: {
                y: {
                    beginAtZero: true,
                },
                x: {
                    ticks: {
                        maxRotation: window.innerWidth < 768 ? 45 : 0,
                        minRotation: window.innerWidth < 768 ? 45 : 0,
                    },
                },
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        afterLabel: function (context) {
                            const vendedor = dados[context.dataIndex];
                            return (
                                "Valor: R$ " +
                                parseFloat(
                                    vendedor.valor_total_vendido,
                                ).toFixed(2)
                            );
                        },
                    },
                },
                legend: {
                    display: window.innerWidth > 480,
                },
            },
        },
    });
}

// Gráfico de Métodos de Pagamento
function criarGraficoMetodosPagamento(dados) {
    const ctx = document.getElementById("chartMetodosPagamento");

    if (chartMetodosPagamento) {
        chartMetodosPagamento.destroy();
    }

    if (dados.length === 0) {
        ctx.getContext("2d").clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    // Formatação dos métodos de pagamento
    const formatarMetodoPagamento = (metodo) => {
        const formatos = {
            dinheiro: "Dinheiro",
            cartao_credito: "Cartão de Crédito",
            cartao_debito: "Cartão de Débito",
            pix: "PIX",
            transferencia: "Transferência",
            cheque: "Cheque",
        };
        return formatos[metodo] || metodo;
    };

    chartMetodosPagamento = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: dados.map((d) =>
                formatarMetodoPagamento(d.metodo_pagamento),
            ),
            datasets: [
                {
                    data: dados.map((d) => parseInt(d.quantidade_vendas)),
                    backgroundColor: [
                        "#3498db",
                        "#e74c3c",
                        "#f39c12",
                        "#27ae60",
                        "#9b59b6",
                        "#1abc9c",
                        "#34495e",
                        "#e67e22",
                        "#2ecc71",
                        "#95a5a6",
                    ],
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        afterLabel: function (context) {
                            const metodo = dados[context.dataIndex];
                            return (
                                "Valor: R$ " +
                                parseFloat(metodo.valor_total).toFixed(2)
                            );
                        },
                    },
                },
            },
        },
    });
}

// Gráfico de Status das Vendas
function criarGraficoStatusVendas(dados) {
    const ctx = document.getElementById("chartStatusVendas");

    if (chartStatusVendas) {
        chartStatusVendas.destroy();
    }

    if (dados.length === 0) {
        ctx.getContext("2d").clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    // Formatação dos status
    const formatarStatus = (status) => {
        const formatos = {
            pago_total: "Pago Total",
            pago_parcial: "Pago Parcial",
            pendente: "Pendente",
            negociacao: "Negociação",
            cancelado: "Cancelado",
        };
        return formatos[status] || status;
    };

    const cores = {
        pago_total: "#27ae60",
        pago_parcial: "#f39c12",
        pendente: "#3498db",
        negociacao: "#9b59b6",
        cancelado: "#e74c3c",
    };

    chartStatusVendas = new Chart(ctx, {
        type: "pie",
        data: {
            labels: dados.map((d) => formatarStatus(d.status)),
            datasets: [
                {
                    data: dados.map((d) => parseInt(d.quantidade)),
                    backgroundColor: dados.map(
                        (d) => cores[d.status] || "#95a5a6",
                    ),
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        afterLabel: function (context) {
                            const status = dados[context.dataIndex];
                            return (
                                "Valor: R$ " +
                                parseFloat(status.valor_total).toFixed(2)
                            );
                        },
                    },
                },
            },
        },
    });
}

// Gráfico de Produtos Mais Vendidos
function criarGraficoProdutosMaisVendidos(dados) {
    const ctx = document.getElementById("chartProdutosMaisVendidos");

    if (chartProdutosMaisVendidos) {
        chartProdutosMaisVendidos.destroy();
    }

    if (dados.length === 0) {
        ctx.getContext("2d").clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    chartProdutosMaisVendidos = new Chart(ctx, {
        type: "bar",
        data: {
            labels: dados.map((d) =>
                d.nome_produto.length > 20
                    ? d.nome_produto.substring(0, 20) + "..."
                    : d.nome_produto,
            ),
            datasets: [
                {
                    label: "Quantidade Vendida",
                    data: dados.map((d) => parseInt(d.quantidade_total)),
                    backgroundColor: "#3498db",
                    borderColor: "#2980b9",
                    borderWidth: 1,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: "y",
            interaction: {
                intersect: false,
            },
            scales: {
                x: {
                    beginAtZero: true,
                },
                y: {
                    ticks: {
                        font: {
                            size: window.innerWidth < 768 ? 10 : 12,
                        },
                    },
                },
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        title: function (context) {
                            return dados[context[0].dataIndex].nome_produto;
                        },
                        afterLabel: function (context) {
                            const produto = dados[context.dataIndex];
                            return (
                                "Receita: R$ " +
                                parseFloat(produto.receita_total).toFixed(2)
                            );
                        },
                    },
                },
                legend: {
                    display: window.innerWidth > 480,
                },
            },
        },
    });
}

// Função para atualizar resumo financeiro
function atualizarResumoFinanceiro(dados) {
    let receitaTotal = 0;
    let custoTotal = 0;
    let totalVendas = 0;

    // Calcular totais do mês atual
    dados.entrada_saida_mensal.forEach((mes) => {
        const mesAtual = new Date().getMonth() + 1;
        if (parseInt(mes.mes) === mesAtual) {
            receitaTotal += parseFloat(mes.receita_total || 0);
            custoTotal += parseFloat(mes.custo_total || 0);
        }
    });

    dados.top_vendedores.forEach((vendedor) => {
        totalVendas += parseInt(vendedor.total_vendas || 0);
    });

    const lucroTotal = receitaTotal - custoTotal;

    // Atualizar elementos financeiros principais
    document.getElementById("valor-receita-total").textContent =
        "R$ " + receitaTotal.toFixed(2).replace(".", ",");
    document.getElementById("valor-custo-total").textContent =
        "R$ " + custoTotal.toFixed(2).replace(".", ",");
    document.getElementById("valor-lucro-total").textContent =
        "R$ " + lucroTotal.toFixed(2).replace(".", ",");
    document.getElementById("total-vendas-mes").textContent = totalVendas;

    // Atualizar novos elementos
    document.getElementById("total-clientes-unidade").textContent =
        dados.total_clientes || 0;
    document.getElementById("servicos-prestados-mes").textContent =
        dados.servicos_prestados || 0;

    // Alterar cor do lucro baseado no valor
    const elementoLucro = document.getElementById("resumo-lucro");
    if (lucroTotal > 0) {
        elementoLucro.style.background =
            "linear-gradient(135deg, #27ae60, #229954)";
    } else if (lucroTotal < 0) {
        elementoLucro.style.background =
            "linear-gradient(135deg, #e74c3c, #c0392b)";
    } else {
        elementoLucro.style.background =
            "linear-gradient(135deg, #95a5a6, #7f8c8d)";
    }
}

// Carregar Chart.js se não estiver carregado
function carregarChartJS() {
    return new Promise((resolve, reject) => {
        if (typeof Chart !== "undefined") {
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/chart.js";
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Inicialização quando a página carrega
document.addEventListener("DOMContentLoaded", function () {
    carregarChartJS().catch((error) => {
        console.error("Erro ao carregar Chart.js:", error);
        mostrarModalErro("Erro", "Erro ao carregar biblioteca de gráficos");
    });
});
