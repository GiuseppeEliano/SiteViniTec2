<?php
require_once '../conexao.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Verificar se o usuário está logado
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    try {
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $id_unidade = $_GET['id_unidade'] ?? $funcionario['id_unidade'];
        $ano = $_GET['ano'] ?? date('Y');

        // 1. Gráfico de Entrada vs Saída por mês
        $stmt = $pdo->prepare("
            SELECT 
                EXTRACT(MONTH FROM v.data) as mes,
                SUM(iv.preco_unitario * iv.quantidade) as receita_total,
                SUM(e.custo * iv.quantidade) as custo_total
            FROM cadastrovendas v
            JOIN itensvendas iv ON v.id = iv.id_venda
            JOIN estoque e ON iv.nome_produto = e.nome_produto 
                AND v.id_filial = e.id_filial 
                AND v.id_unidade = e.id_unidade
            WHERE v.id_filial = ? 
                AND v.id_unidade = ? 
                AND EXTRACT(YEAR FROM v.data) = ?
                AND v.status NOT IN ('cancelado')
            GROUP BY EXTRACT(MONTH FROM v.data)
            ORDER BY mes
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade, $ano]);
        $dadosMensais = $stmt->fetchAll();

        // 2. Top vendedores do mês atual
        $stmt = $pdo->prepare("
            SELECT 
                cf.nome as vendedor,
                COUNT(v.id) as total_vendas,
                SUM(v.valor_total) as valor_total_vendido
            FROM cadastrovendas v
            JOIN cadastrofuncionario cf ON v.usuario = cf.id
            WHERE v.id_filial = ? 
                AND v.id_unidade = ? 
                AND EXTRACT(MONTH FROM v.data) = EXTRACT(MONTH FROM CURRENT_DATE)
                AND EXTRACT(YEAR FROM v.data) = EXTRACT(YEAR FROM CURRENT_DATE)
                AND v.status NOT IN ('cancelado')
            GROUP BY cf.nome, cf.id
            ORDER BY total_vendas DESC, valor_total_vendido DESC
            LIMIT 10
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade]);
        $topVendedores = $stmt->fetchAll();

        // 3. Métodos de pagamento mais usados
        $stmt = $pdo->prepare("
            SELECT 
                metodo_pagamento,
                COUNT(*) as quantidade_vendas,
                SUM(valor_total) as valor_total
            FROM cadastrovendas
            WHERE id_filial = ? 
                AND id_unidade = ? 
                AND EXTRACT(MONTH FROM data) = EXTRACT(MONTH FROM CURRENT_DATE)
                AND EXTRACT(YEAR FROM data) = EXTRACT(YEAR FROM CURRENT_DATE)
                AND status NOT IN ('cancelado')
                AND metodo_pagamento IS NOT NULL
            GROUP BY metodo_pagamento
            ORDER BY quantidade_vendas DESC
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade]);
        $metodosPagamento = $stmt->fetchAll();

        // 4. Status das vendas (gráfico adicional)
        $stmt = $pdo->prepare("
            SELECT 
                status,
                COUNT(*) as quantidade,
                SUM(valor_total) as valor_total
            FROM cadastrovendas
            WHERE id_filial = ? 
                AND id_unidade = ? 
                AND EXTRACT(MONTH FROM data) = EXTRACT(MONTH FROM CURRENT_DATE)
                AND EXTRACT(YEAR FROM data) = EXTRACT(YEAR FROM CURRENT_DATE)
            GROUP BY status
            ORDER BY quantidade DESC
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade]);
        $statusVendas = $stmt->fetchAll();

        // 5. Produtos mais vendidos (gráfico adicional)
        $stmt = $pdo->prepare("
            SELECT 
                iv.nome_produto,
                SUM(iv.quantidade) as quantidade_total,
                SUM(iv.valor_total) as receita_total
            FROM cadastrovendas v
            JOIN itensvendas iv ON v.id = iv.id_venda
            WHERE v.id_filial = ? 
                AND v.id_unidade = ? 
                AND EXTRACT(MONTH FROM v.data) = EXTRACT(MONTH FROM CURRENT_DATE)
                AND EXTRACT(YEAR FROM v.data) = EXTRACT(YEAR FROM CURRENT_DATE)
                AND v.status NOT IN ('cancelado')
            GROUP BY iv.nome_produto
            ORDER BY quantidade_total DESC
            LIMIT 10
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade]);
        $produtosMaisVendidos = $stmt->fetchAll();

        // 6. Total de clientes da unidade
        $stmt = $pdo->prepare("
            SELECT COUNT(DISTINCT cpfcnpj) as total_clientes
            FROM cadastrovendas
            WHERE id_filial = ? AND id_unidade = ?
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade]);
        $totalClientes = $stmt->fetch();

        // 7. Serviços prestados no mês atual (contando ordens de serviço)
        $stmt = $pdo->prepare("
            SELECT COUNT(*) as servicos_prestados
            FROM cadastroos
            WHERE id_filial = ? 
                AND id_unidade = ? 
                AND EXTRACT(MONTH FROM data) = EXTRACT(MONTH FROM CURRENT_DATE)
                AND EXTRACT(YEAR FROM data) = EXTRACT(YEAR FROM CURRENT_DATE)
                AND status IN ('concluido', 'entregue')
        ");
        $stmt->execute([$funcionario['id_filial'], $id_unidade]);
        $servicosPrestados = $stmt->fetch();

        echo json_encode([
            'success' => true,
            'dados' => [
                'entrada_saida_mensal' => $dadosMensais,
                'top_vendedores' => $topVendedores,
                'metodos_pagamento' => $metodosPagamento,
                'status_vendas' => $statusVendas,
                'produtos_mais_vendidos' => $produtosMaisVendidos,
                'total_clientes' => $totalClientes['total_clientes'] ?? 0,
                'servicos_prestados' => $servicosPrestados['servicos_prestados'] ?? 0
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar dados financeiros: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
