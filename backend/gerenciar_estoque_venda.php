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

    $operacao = $input['operacao'] ?? ''; // 'subtrair' ou 'devolver'
    $produtos = $input['produtos'] ?? [];
    $id_venda = $input['id_venda'] ?? null;

    if (empty($operacao) || empty($produtos)) {
        echo json_encode(['success' => false, 'message' => 'Operação e produtos são obrigatórios']);
        exit;
    }

    try {
        // Buscar informações do funcionário logado (filial e unidade)
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $pdo->beginTransaction();

        foreach ($produtos as $produto) {
            $nome_produto = $produto['nome_produto'] ?? '';
            $quantidade_usada = $produto['quantidade'] ?? 0;

            if (empty($nome_produto) || $quantidade_usada <= 0) {
                continue; // Pula produtos inválidos
            }

            // Buscar produto no estoque pela filial e unidade do funcionário
            $stmt = $pdo->prepare("
                SELECT id_estoque, quantidade, tipo 
                FROM estoque 
                WHERE nome_produto = ? AND id_filial = ? AND id_unidade = ? AND tipo = 'produto/serviço'
                LIMIT 1
            ");
            $stmt->execute([$nome_produto, $funcionario['id_filial'], $funcionario['id_unidade']]);
            $item_estoque = $stmt->fetch();

            if (!$item_estoque) {
                // Se o produto não existir no estoque, continua para o próximo
                continue;
            }

            $quantidade_atual = $item_estoque['quantidade'] ?? 0;

            if ($operacao === 'subtrair') {
                // Subtrair quantidade do estoque
                $nova_quantidade = max(0, $quantidade_atual - $quantidade_usada);
                
                $stmt = $pdo->prepare("
                    UPDATE estoque 
                    SET quantidade = ? 
                    WHERE id_estoque = ?
                ");
                $stmt->execute([$nova_quantidade, $item_estoque['id_estoque']]);

            } elseif ($operacao === 'devolver') {
                // Devolver quantidade ao estoque
                $nova_quantidade = $quantidade_atual + $quantidade_usada;
                
                $stmt = $pdo->prepare("
                    UPDATE estoque 
                    SET quantidade = ? 
                    WHERE id_estoque = ?
                ");
                $stmt->execute([$nova_quantidade, $item_estoque['id_estoque']]);
            }
        }

        $pdo->commit();
        
        $mensagem = $operacao === 'subtrair' ? 'Estoque atualizado (quantidades subtraídas)' : 'Estoque restaurado (quantidades devolvidas)';
        echo json_encode(['success' => true, 'message' => $mensagem]);

    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao gerenciar estoque: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
