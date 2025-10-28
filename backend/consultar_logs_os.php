<?php
session_start();
require_once '../conexao.php';

// Verificar se o usuário está logado
if (!isset($_SESSION['email'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE email = ?");
        $stmt->execute([$_SESSION['email']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = 10; // 10 logs por página
        $offset = ($page - 1) * $limit;
        $id_os = trim($_GET['id_os'] ?? '');

        if (empty($id_os)) {
            echo json_encode(['success' => false, 'message' => 'ID da OS não informado']);
            exit;
        }

        // Verificar se a OS pertence à mesma filial do funcionário
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastroos WHERE id_os = ?");
        $stmt->execute([$id_os]);
        $os = $stmt->fetch();

        if (!$os) {
            echo json_encode(['success' => false, 'message' => 'OS não encontrada']);
            exit;
        }

        if ($os['id_filial'] != $funcionario['id_filial']) {
            echo json_encode(['success' => false, 'message' => 'Acesso negado']);
            exit;
        }

        // Consultar total de registros - buscar por qualquer referência ao ID da OS
        $countSql = "SELECT COUNT(*) FROM logs WHERE (log_acao LIKE ? OR log_acao LIKE ?) AND secao = 'Ordem de Serviço'";
        $stmt = $pdo->prepare($countSql);
        $stmt->execute(["%OS ID #{$id_os}%", "%ordem de serviço ID #{$id_os}%"]);
        $total = $stmt->fetchColumn();

        // Consultar logs da OS (mais recentes primeiro) - buscar por qualquer referência ao ID da OS
        $sql = "SELECT l.log_acao, l.data, l.usuario, f.nome as nome_funcionario, f.email as email_funcionario
                FROM logs l
                LEFT JOIN cadastrofuncionario f ON l.usuario = f.id
                WHERE (l.log_acao LIKE ? OR l.log_acao LIKE ?) AND l.secao = 'Ordem de Serviço'
                ORDER BY l.data DESC 
                LIMIT $limit OFFSET $offset";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute(["%OS ID #{$id_os}%", "%ordem de serviço ID #{$id_os}%"]);
        $logs = $stmt->fetchAll();

        $totalPages = ceil($total / $limit);

        echo json_encode([
            'success' => true,
            'data' => $logs,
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
