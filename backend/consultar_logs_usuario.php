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

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = 10; // 10 logs por página
        $offset = ($page - 1) * $limit;
        $id_usuario = trim($_GET['id_usuario'] ?? '');
        $secao_filtro = trim($_GET['secao'] ?? '');

        if (empty($id_usuario)) {
            echo json_encode(['success' => false, 'message' => 'ID do usuário não informado']);
            exit;
        }

        // Verificar se o usuário pertence à mesma filial
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$id_usuario]);
        $usuario_target = $stmt->fetch();

        if (!$usuario_target) {
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
            exit;
        }

        if ($usuario_target['id_filial'] != $funcionario['id_filial']) {
            echo json_encode(['success' => false, 'message' => 'Acesso negado']);
            exit;
        }

        // Construir WHERE clause com filtro de seção opcional
        $whereClause = "WHERE usuario = ?";
        $params = [$id_usuario];
        
        if (!empty($secao_filtro)) {
            $whereClause .= " AND secao = ?";
            $params[] = $secao_filtro;
        }

        // Consultar total de registros
        $countSql = "SELECT COUNT(*) FROM logs " . $whereClause;
        $stmt = $pdo->prepare($countSql);
        $stmt->execute($params);
        $total = $stmt->fetchColumn();

        // Consultar logs do usuário (mais recentes primeiro)
        $sql = "SELECT log_acao, secao, data 
                FROM logs 
                " . $whereClause . " 
                ORDER BY data DESC 
                LIMIT $limit OFFSET $offset";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $logs = $stmt->fetchAll();

        $totalPages = ceil($total / $limit);

        // Buscar seções disponíveis para este usuário
        $secoesSql = "SELECT DISTINCT secao FROM logs WHERE usuario = ? ORDER BY secao";
        $stmt = $pdo->prepare($secoesSql);
        $stmt->execute([$id_usuario]);
        $secoes_disponiveis = $stmt->fetchAll(PDO::FETCH_COLUMN);

        echo json_encode([
            'success' => true,
            'data' => $logs,
            'secoes_disponiveis' => $secoes_disponiveis,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => $totalPages,
                'total_records' => $total,
                'limit' => $limit
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar logs: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>

