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

    $produtos = $input['produtos'] ?? [];

    if (empty($produtos)) {
        echo json_encode(['success' => false, 'message' => 'Nenhum produto informado']);
        exit;
    }

    try {
        // Debug: Log dos dados recebidos
        error_log("=== DEBUG VERIFICAR ESTOQUE OS (CADASTRAR) ===");
        error_log("Produtos recebidos: " . json_encode($produtos));
        
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }
        
        error_log("Funcionário - Filial: " . $funcionario['id_filial'] . ", Unidade: " . $funcionario['id_unidade']);

        $produtos_com_problema = [];

        // Verificar cada produto
        foreach ($produtos as $produto) {
            $nome_produto = $produto['nome_produto'];
            $quantidade_solicitada = $produto['quantidade'];
            
            error_log("Produto: " . $nome_produto);
            error_log("Quantidade solicitada: " . $quantidade_solicitada);
            
            // Verificar disponibilidade no estoque
            $stmt = $pdo->prepare("
                SELECT quantidade 
                FROM estoque 
                WHERE nome_produto = ? AND id_filial = ? AND id_unidade = ? AND tipo = 'produto/serviço'
                LIMIT 1
            ");
            $stmt->execute([$nome_produto, $funcionario['id_filial'], $funcionario['id_unidade']]);
            $item_estoque = $stmt->fetch();

            if ($item_estoque) {
                $quantidade_disponivel = $item_estoque['quantidade'] ?? 0;
                
                error_log("Quantidade disponível no estoque: " . $quantidade_disponivel);
                
                // Verificar se há estoque suficiente
                if ($quantidade_disponivel < $quantidade_solicitada) {
                    error_log("PROBLEMA DETECTADO: Estoque insuficiente!");
                    $produtos_com_problema[] = [
                        'nome_produto' => $nome_produto,
                        'quantidade_solicitada' => $quantidade_solicitada,
                        'quantidade_disponivel' => $quantidade_disponivel
                    ];
                } else {
                    error_log("Estoque suficiente para este produto");
                }
            } else {
                // Se o produto não foi encontrado no estoque
                error_log("Produto não encontrado no estoque");
                $produtos_com_problema[] = [
                    'nome_produto' => $nome_produto,
                    'quantidade_solicitada' => $quantidade_solicitada,
                    'quantidade_disponivel' => 0
                ];
            }
        }

        error_log("Produtos com problema final: " . json_encode($produtos_com_problema));
        error_log("=== FIM DEBUG VERIFICAR ESTOQUE OS (CADASTRAR) ===");
        
        echo json_encode([
            'success' => true,
            'produtos_com_problema' => $produtos_com_problema
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao verificar estoque: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
