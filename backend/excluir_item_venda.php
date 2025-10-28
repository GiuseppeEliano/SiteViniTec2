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

    $id_item = $input['id_item'] ?? null;
    $id_venda = $input['id_venda'] ?? null;

    // Validar dados obrigatórios
    if (!$id_item || !$id_venda) {
        echo json_encode(['success' => false, 'message' => 'Dados obrigatórios não informados']);
        exit;
    }

    try {
        $pdo->beginTransaction();

        // Primeiro, buscar dados do item antes de excluir para devolver ao estoque
        $stmt = $pdo->prepare("
            SELECT iv.nome_produto, iv.quantidade, e.id_estoque, e.quantidade as estoque_atual
            FROM itensvendas iv
            LEFT JOIN estoque e ON iv.nome_produto = e.nome_produto
            WHERE iv.id = ? AND iv.id_venda = ?
        ");
        $stmt->execute([$id_item, $id_venda]);
        $itemData = $stmt->fetch();

        if (!$itemData) {
            $pdo->rollBack();
            echo json_encode(['success' => false, 'message' => 'Item não encontrado']);
            exit;
        }

        // Devolver quantidade ao estoque se o produto existir na tabela estoque e tiver quantidade
        if ($itemData['id_estoque'] && $itemData['quantidade'] !== null) {
            $stmt = $pdo->prepare("
                UPDATE estoque 
                SET quantidade = quantidade + ? 
                WHERE id_estoque = ?
            ");
            $stmt->execute([$itemData['quantidade'], $itemData['id_estoque']]);
        }

        // Excluir item da venda
        $stmt = $pdo->prepare("DELETE FROM itensvendas WHERE id = ? AND id_venda = ?");
        $stmt->execute([$id_item, $id_venda]);

        if ($stmt->rowCount() > 0) {
            // Atualizar valor total da venda
            $stmt = $pdo->prepare("
                UPDATE cadastrovendas 
                SET valor_total = (
                    SELECT COALESCE(SUM(valor_total), 0) 
                    FROM itensvendas 
                    WHERE id_venda = ?
                )
                WHERE id = ?
            ");
            $stmt->execute([$id_venda, $id_venda]);

            $pdo->commit();
            
            $mensagem = 'Item removido com sucesso';
            if ($itemData['id_estoque'] && $itemData['quantidade'] !== null) {
                $mensagem .= ' e quantidade devolvida ao estoque';
            }
            
            echo json_encode([
                'success' => true, 
                'message' => $mensagem
            ]);
        } else {
            $pdo->rollBack();
            echo json_encode(['success' => false, 'message' => 'Item não encontrado']);
        }

    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao remover item: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
