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

    $id_venda = trim($_GET['id_venda'] ?? '');

    if (empty($id_venda)) {
        echo json_encode(['success' => false, 'message' => 'ID da venda não informado']);
        exit;
    }

    try {
        // Consultar itens da venda
        $sql = "SELECT * FROM itensvendas WHERE id_venda = ? ORDER BY id";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$id_venda]);
        $itens = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'data' => $itens,
            'itens' => $itens  // Compatibilidade com código existente
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar itens: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
