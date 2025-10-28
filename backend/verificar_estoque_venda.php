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
    $produtos = $input['produtos'] ?? [];

    if (empty($produtos)) {
        echo json_encode(['success' => false, 'message' => 'Produtos não informados']);
        exit;
    }

    try {
        // Debug: Log dos dados recebidos
        error_log("=== DEBUG VERIFICAR ESTOQUE ===");
        error_log("ID Venda: " . $id_venda);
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

        // Buscar quantidades anteriores na venda (se existir)
        $quantidades_anteriores = [];
        if ($id_venda) {
            $stmt = $pdo->prepare("SELECT nome_produto, quantidade FROM itensvendas WHERE id_venda = ?");
            $stmt->execute([$id_venda]);
            $itens_anteriores = $stmt->fetchAll();
            
            foreach ($itens_anteriores as $item) {
                $quantidades_anteriores[$item['nome_produto']] = $item['quantidade'];
            }
        }
        
        error_log("Quantidades anteriores: " . json_encode($quantidades_anteriores));

        $produtos_com_problema = [];

        // Verificar cada produto
        foreach ($produtos as $produto) {
            $nome_produto = $produto['nome_produto'];
            $quantidade_nova = $produto['quantidade'];
            $quantidade_anterior = $quantidades_anteriores[$nome_produto] ?? 0;
            
            // Calcular a diferença (se positiva, precisamos de mais estoque)
            $diferenca = $quantidade_nova - $quantidade_anterior;
            
            error_log("Produto: " . $nome_produto);
            error_log("Quantidade nova: " . $quantidade_nova);
            error_log("Quantidade anterior: " . $quantidade_anterior);
            error_log("Diferença: " . $diferenca);
            
            // Para nova venda (sem id_venda), verificar estoque diretamente
            if (!$id_venda) {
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
                    
                    error_log("Nova venda - Quantidade disponível no estoque: " . $quantidade_disponivel);
                    error_log("Nova venda - Quantidade solicitada: " . $quantidade_nova);
                    
                    if ($quantidade_disponivel < $quantidade_nova) {
                        error_log("PROBLEMA DETECTADO: Estoque insuficiente para nova venda!");
                        $produtos_com_problema[] = [
                            'nome_produto' => $nome_produto,
                            'quantidade_solicitada' => $quantidade_nova,
                            'quantidade_disponivel' => $quantidade_disponivel
                        ];
                    } else {
                        error_log("Estoque suficiente para este produto (nova venda)");
                    }
                } else {
                    // Se o produto não foi encontrado no estoque
                    $produtos_com_problema[] = [
                        'nome_produto' => $nome_produto,
                        'quantidade_solicitada' => $quantidade_nova,
                        'quantidade_disponivel' => 0
                    ];
                }
            }
            // Se precisa de mais estoque, verificar disponibilidade
            else if ($diferenca > 0) {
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
                    error_log("Diferença necessária: " . $diferenca);
                    
                    // Verificar se há estoque suficiente para a diferença
                    if ($quantidade_disponivel < $diferenca) {
                        error_log("PROBLEMA DETECTADO: Estoque insuficiente!");
                        $produtos_com_problema[] = [
                            'nome_produto' => $nome_produto,
                            'quantidade_solicitada' => $diferenca,
                            'quantidade_disponivel' => $quantidade_disponivel
                        ];
                    } else {
                        error_log("Estoque suficiente para este produto");
                    }
                } else {
                    // Se o produto não foi encontrado no estoque
                    $produtos_com_problema[] = [
                        'nome_produto' => $nome_produto,
                        'quantidade_solicitada' => $diferenca,
                        'quantidade_disponivel' => 0
                    ];
                }
            }
            // Verificar também produtos sem quantidade anterior (novos na venda)
            else if ($quantidade_anterior == 0 && $quantidade_nova > 0) {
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
                    
                    if ($quantidade_disponivel < $quantidade_nova) {
                        $produtos_com_problema[] = [
                            'nome_produto' => $nome_produto,
                            'quantidade_solicitada' => $quantidade_nova,
                            'quantidade_disponivel' => $quantidade_disponivel
                        ];
                    }
                } else {
                    $produtos_com_problema[] = [
                        'nome_produto' => $nome_produto,
                        'quantidade_solicitada' => $quantidade_nova,
                        'quantidade_disponivel' => 0
                    ];
                }
            }
        }

        error_log("Produtos com problema final: " . json_encode($produtos_com_problema));
        error_log("=== FIM DEBUG VERIFICAR ESTOQUE ===");
        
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
