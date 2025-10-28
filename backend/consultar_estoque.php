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

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = 2;
        $offset = ($page - 1) * $limit;

        // Filtros opcionais
        $nome_produto = trim($_GET['nome_produto'] ?? '');
        $tipo = trim($_GET['tipo'] ?? '');
        $id_estoque = trim($_GET['id_estoque'] ?? '');

        $whereConditions = [];
        $params = [];

        // Sempre filtrar pela filial e unidade do funcionário
        $whereConditions[] = "e.id_filial = ?";
        $params[] = $funcionario['id_filial'];
        $whereConditions[] = "e.id_unidade = ?";
        $params[] = $funcionario['id_unidade'];

        // Debug para verificar filtros
        error_log("=== DEBUG CONSULTAR ESTOQUE ===");
        error_log("ID Funcionário: " . $_SESSION['id']);
        error_log("Filial do funcionário: " . $funcionario['id_filial']);
        error_log("Unidade do funcionário: " . $funcionario['id_unidade']);
        error_log("Parâmetros de filtro: " . print_r($params, true));

        if (!empty($nome_produto)) {
            $whereConditions[] = "nome_produto ILIKE ?";
            $params[] = "%$nome_produto%";
        }

        if (!empty($tipo)) {
            $whereConditions[] = "tipo = ?";
            $params[] = $tipo;
        }

        if (!empty($id_estoque)) {
            $whereConditions[] = "id_estoque = ?";
            $params[] = $id_estoque;
        }

        $whereClause = 'WHERE ' . implode(' AND ', $whereConditions);

        // Consultar total de registros
        $countSql = "SELECT COUNT(*) FROM estoque e $whereClause";
        $stmt = $pdo->prepare($countSql);
        $stmt->execute($params);
        $total = $stmt->fetchColumn();

        error_log("Total de registros encontrados: " . $total);
        error_log("SQL COUNT: " . $countSql);

        // Consultar registros da página atual
        $sql = "SELECT e.*, cf.email as funcionario_email 
                FROM estoque e 
                LEFT JOIN cadastrofuncionario cf ON e.usuario = cf.id 
                $whereClause 
                ORDER BY e.id DESC 
                LIMIT $limit OFFSET $offset";
        
        error_log("SQL PRINCIPAL: " . $sql);
        error_log("=== FIM DEBUG ===");
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $estoque = $stmt->fetchAll();

        $totalPages = ceil($total / $limit);

        echo json_encode([
            'success' => true,
            'data' => $estoque,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => $totalPages,
                'total_records' => $total,
                'limit' => $limit
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar estoque: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
