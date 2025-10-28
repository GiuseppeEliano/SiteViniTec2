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

    $id_venda = $_GET['id_venda'] ?? null;
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = 10;
    $offset = ($page - 1) * $limit;

    if (!$id_venda) {
        echo json_encode(['success' => false, 'message' => 'ID da venda não informado']);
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

        // Verificar se a venda pertence à filial/unidade do usuário
        $stmt = $pdo->prepare("SELECT id FROM cadastrovendas WHERE id = ? AND id_filial = ? AND id_unidade = ?");
        $stmt->execute([$id_venda, $funcionario['id_filial'], $funcionario['id_unidade']]);
        $venda = $stmt->fetch();

        if (!$venda) {
            echo json_encode(['success' => false, 'message' => 'Venda não encontrada ou sem permissão de acesso']);
            exit;
        }

        // Consultar total de registros - buscar por qualquer referência ao ID da venda
        $countSql = "SELECT COUNT(*) FROM logs WHERE (log_acao LIKE ? OR log_acao LIKE ?) AND secao = 'Vendas e Produtos'";
        $stmt = $pdo->prepare($countSql);
        $stmt->execute(["%venda ID #{$id_venda}%", "%Venda #{$id_venda}%"]);
        $total = $stmt->fetchColumn();

        // Consultar logs da venda (mais recentes primeiro) - buscar por qualquer referência ao ID da venda
        $sql = "SELECT l.log_acao, l.data, l.usuario, f.nome as nome_funcionario, f.email as email_funcionario
                FROM logs l
                LEFT JOIN cadastrofuncionario f ON l.usuario = f.id
                WHERE (l.log_acao LIKE ? OR l.log_acao LIKE ?) AND l.secao = 'Vendas e Produtos'
                ORDER BY l.data DESC 
                LIMIT $limit OFFSET $offset";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute(["%venda ID #{$id_venda}%", "%Venda #{$id_venda}%"]);
        $logs = $stmt->fetchAll();

        $totalPages = ceil($total / $limit);

        echo json_encode([
            'success' => true,
            'logs' => $logs,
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
