<?php
require_once '../conexao.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
        exit;
    }

    // Verificar se o usuário está logado
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    $id = $input['id'] ?? 0;

    // Validar ID
    if (!$id || $id <= 0) {
        echo json_encode(['success' => false, 'message' => 'ID inválido']);
        exit;
    }

    try {
        // Verificar se o item existe
        $stmt = $pdo->prepare("SELECT id, nome_produto FROM estoque WHERE id_estoque = ?");
        $stmt->execute([$id]);
        $item = $stmt->fetch();

        if (!$item) {
            echo json_encode(['success' => false, 'message' => 'Item não encontrado']);
            exit;
        }

        // Excluir item
        $stmt = $pdo->prepare("DELETE FROM estoque WHERE id_estoque = ?");
        $resultado = $stmt->execute([$id]);

        if ($resultado) {
            // Registrar log da exclusão
            require_once 'log_helper.php';
            $logHelper = new LogHelper($pdo, $_SESSION['id']);
            $logHelper->registrarLogEstoque("Excluiu item do estoque ID #{$id}: {$item['nome_produto']}");
            
            echo json_encode([
                'success' => true, 
                'message' => 'Item "' . $item['nome_produto'] . '" excluído com sucesso'
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erro ao excluir item']);
        }

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao excluir item: ' . $e->getMessage()]);
    }
}
?>
