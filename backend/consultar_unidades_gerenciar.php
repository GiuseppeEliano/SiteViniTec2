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
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Parâmetros de paginação
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $itemsPorPagina = 2;
        $offset = ($page - 1) * $itemsPorPagina;

        // Contar total de unidades da filial
        $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM unidades WHERE id_filial = ?");
        $stmt->execute([$funcionario['id_filial']]);
        $totalUnidades = $stmt->fetch()['total'];

        // Calcular informações de paginação
        $totalPaginas = ceil($totalUnidades / $itemsPorPagina);

        // Buscar unidades com contagem de funcionários
        $stmt = $pdo->prepare("
            SELECT 
                u.id,
                u.nome,
                u.cnpj,
                u.token,
                u.status,
                COUNT(cf.id) as total_funcionarios
            FROM unidades u
            LEFT JOIN cadastrofuncionario cf ON u.id = cf.id_unidade
            WHERE u.id_filial = ?
            GROUP BY u.id, u.nome, u.cnpj, u.token, u.status
            ORDER BY u.id
            LIMIT ? OFFSET ?
        ");
        
        $stmt->execute([$funcionario['id_filial'], $itemsPorPagina, $offset]);
        $unidades = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'unidades' => $unidades,
            'paginacao' => [
                'pagina_atual' => $page,
                'total_paginas' => $totalPaginas,
                'total_registros' => $totalUnidades,
                'itens_por_pagina' => $itemsPorPagina
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar unidades: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
