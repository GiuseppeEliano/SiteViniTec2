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

        // Buscar ID da unidade na tabela unidades
        $stmt = $pdo->prepare("SELECT id FROM unidades WHERE id_filial = ? AND id = ?");
        $stmt->execute([$funcionario['id_filial'], $funcionario['id_unidade']]);
        $unidade = $stmt->fetch();

        if (!$unidade) {
            echo json_encode(['success' => false, 'message' => 'Unidade não encontrada']);
            exit;
        }

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = 2;
        $offset = ($page - 1) * $limit;

        // Filtros opcionais
        $busca = trim($_GET['busca'] ?? '');
        $status = trim($_GET['status'] ?? '');
        $id_venda = trim($_GET['id_venda'] ?? '');

        $whereConditions = [];
        $params = [];

        // Sempre filtrar pela filial e unidade do funcionário
        $whereConditions[] = "v.id_filial = ?";
        $params[] = $funcionario['id_filial'];
        $whereConditions[] = "v.id_unidade = ?";
        $params[] = $funcionario['id_unidade'];

        if (!empty($id_venda)) {
            $whereConditions[] = "v.id = ?";
            $params[] = $id_venda;
        } elseif (!empty($busca)) {
            $whereConditions[] = "(CAST(v.id AS TEXT) ILIKE ? OR c.nome ILIKE ?)";
            $params[] = "%$busca%";
            $params[] = "%$busca%";
        }

        if (!empty($status) && empty($id_venda)) {
            $whereConditions[] = "v.status = ?";
            $params[] = $status;
        }

        $whereClause = 'WHERE ' . implode(' AND ', $whereConditions);

        // Consultar total de registros
        $countSql = "SELECT COUNT(*) FROM cadastrovendas v 
                     LEFT JOIN cadastrocliente c ON v.cpfcnpj = c.cpfcnpj 
                     LEFT JOIN unidades u ON v.id_filial = u.id_filial AND v.id_unidade = u.id
                     $whereClause";
        $stmt = $pdo->prepare($countSql);
        $stmt->execute($params);
        $total = $stmt->fetchColumn();

        // Consultar registros da página atual
        $sql = "SELECT v.*, c.nome as nome_cliente, c.email as email_cliente, cf.email as funcionario_email,
                       u.nome as nome_unidade
                FROM cadastrovendas v 
                LEFT JOIN cadastrocliente c ON v.cpfcnpj = c.cpfcnpj 
                LEFT JOIN cadastrofuncionario cf ON v.usuario = cf.id 
                LEFT JOIN unidades u ON v.id_filial = u.id_filial AND v.id_unidade = u.id
                $whereClause 
                ORDER BY v.data DESC 
                LIMIT $limit OFFSET $offset";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $vendas = $stmt->fetchAll();

        $totalPages = ceil($total / $limit);

        echo json_encode([
            'success' => true,
            'data' => $vendas,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => $totalPages,
                'total_records' => $total,
                'limit' => $limit
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar vendas: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
