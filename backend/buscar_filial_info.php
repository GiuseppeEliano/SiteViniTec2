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
        // Buscar informações da filial do funcionário logado
        $stmt = $pdo->prepare("
            SELECT f.nome, f.status 
            FROM filiais f
            JOIN cadastrofuncionario cf ON f.id = cf.id_filial
            WHERE cf.id = ?
        ");
        $stmt->execute([$_SESSION['id']]);
        $filial = $stmt->fetch();

        if (!$filial) {
            echo json_encode(['success' => false, 'message' => 'Filial não encontrada']);
            exit;
        }

        echo json_encode([
            'success' => true,
            'filial' => $filial
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao buscar filial: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
