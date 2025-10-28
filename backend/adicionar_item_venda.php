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

    $id_venda = $input['id_venda'] ?? null;
    $nome_produto = trim($input['nome_produto'] ?? '');
    $preco_unitario = $input['preco_unitario'] ?? 0;
    $quantidade = $input['quantidade'] ?? 1;
    $desconto = $input['desconto'] ?? 0;

    // Validar dados obrigatórios
    if (!$id_venda || empty($nome_produto) || $preco_unitario <= 0) {
        echo json_encode(['success' => false, 'message' => 'Dados obrigatórios não informados']);
        exit;
    }

    try {
        $pdo->beginTransaction();

        // Calcular valor total do item
        $valor_total = ($preco_unitario * $quantidade) - $desconto;

        // Inserir item na venda
        $stmt = $pdo->prepare("
            INSERT INTO itensvendas (id_venda, nome_produto, preco_unitario, quantidade, desconto, valor_total)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $id_venda,
            $nome_produto,
            $preco_unitario,
            $quantidade,
            $desconto,
            $valor_total
        ]);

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
        echo json_encode([
            'success' => true, 
            'message' => 'Item adicionado com sucesso'
        ]);

    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao adicionar item: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
