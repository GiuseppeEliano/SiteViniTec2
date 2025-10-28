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

    $acao = $input['acao'] ?? '';

    if (!in_array($acao, ['ativar', 'desativar'])) {
        echo json_encode(['success' => false, 'message' => 'Ação inválida']);
        exit;
    }

    try {
        $novoStatus = $acao === 'ativar' ? 'sim' : 'não';

        // Atualizar status 2FA
        $stmt = $pdo->prepare("UPDATE cadastrofuncionario SET twofa = ? WHERE id = ?");
        $stmt->execute([$novoStatus, $_SESSION['id']]);

        if ($stmt->rowCount() > 0) {
            $mensagem = $acao === 'ativar' ? '2FA ativado com sucesso' : '2FA desativado com sucesso';
            
            echo json_encode([
                'success' => true, 
                'message' => $mensagem
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erro ao alterar status do 2FA']);
        }

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao alterar 2FA: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
