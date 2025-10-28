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
        // Buscar informações do administrador logado
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Buscar todas as unidades da filial do administrador
        $stmt = $pdo->prepare("
            SELECT id, nome 
            FROM unidades 
            WHERE id_filial = ? AND status = 'ativa' 
            ORDER BY nome
        ");
        $stmt->execute([$funcionario['id_filial']]);
        $unidades = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'unidades' => $unidades
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar unidades: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
