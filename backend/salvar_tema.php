<?php
require_once '../conexao.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Verificar se o usuário está logado
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
        exit;
    }

    $tema = $input['tema'] ?? '';

    // Validar tema
    if (!in_array($tema, ['claro', 'escuro', 'auto'])) {
        echo json_encode(['success' => false, 'message' => 'Tema inválido']);
        exit;
    }

    try {
        // Atualizar tema do usuário
        $stmt = $pdo->prepare("UPDATE cadastrofuncionario SET tema = ? WHERE id = ?");
        $stmt->execute([$tema, $_SESSION['id']]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(['success' => true, 'message' => 'Tema salvo com sucesso']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Nenhuma alteração foi feita']);
        }

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao salvar tema: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
