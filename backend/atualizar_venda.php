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
    $valor_total = $input['valor_total'] ?? 0;
    $valor_pago = $input['valor_pago'] ?? 0;
    $status = trim($input['status'] ?? '');
    $metodo_pagamento = trim($input['metodo_pagamento'] ?? '');
    $parcelas = $input['parcelas'] ?? 1;
    $produtos = $input['produtos'] ?? [];

    // Validar dados obrigatórios
    if (!$id_venda || $valor_total <= 0 || empty($status)) {
        echo json_encode(['success' => false, 'message' => 'Dados obrigatórios não informados']);
        exit;
    }

    // Validar status
    $statusValidos = ['pago_total', 'pago_parcial', 'pendente', 'negociacao', 'cancelado'];
    if (!in_array($status, $statusValidos)) {
        echo json_encode(['success' => false, 'message' => 'Status inválido']);
        exit;
    }

    try {
        $pdo->beginTransaction();

        // Buscar informações do funcionário logado (filial e unidade)
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Buscar dados anteriores da venda para comparação
        $stmt = $pdo->prepare("SELECT * FROM cadastrovendas WHERE id = ?");
        $stmt->execute([$id_venda]);
        $venda_anterior = $stmt->fetch();
        $status_anterior = $venda_anterior['status'] ?? '';
        
        // Buscar produtos anteriores para comparação
        $produtos_anteriores_db = [];
        if (!empty($produtos)) {
            $stmt = $pdo->prepare("SELECT nome_produto, preco_unitario, quantidade, desconto, valor_total FROM itensvendas WHERE id_venda = ?");
            $stmt->execute([$id_venda]);
            $produtos_anteriores_db = $stmt->fetchAll();
        }

        // Buscar quantidades anteriores dos produtos na venda
        $produtos_anteriores = [];
        if (!empty($produtos)) {
            $stmt = $pdo->prepare("SELECT nome_produto, quantidade FROM itensvendas WHERE id_venda = ?");
            $stmt->execute([$id_venda]);
            $itens_anteriores = $stmt->fetchAll();
            
            foreach ($itens_anteriores as $item) {
                $produtos_anteriores[$item['nome_produto']] = $item['quantidade'];
            }
        }

        // Gerenciar estoque baseado na mudança de status e quantidades
        if (!empty($produtos)) {
            // Se estava cancelado e agora não está mais, subtrair do estoque
            if ($status_anterior === 'cancelado' && $status !== 'cancelado') {
                foreach ($produtos as $produto) {
                    if ($produto['quantidade'] > 0) {
                        $stmt = $pdo->prepare("
                            SELECT id_estoque, quantidade 
                            FROM estoque 
                            WHERE nome_produto = ? AND id_filial = ? AND id_unidade = ? AND tipo = 'produto/serviço'
                            LIMIT 1
                        ");
                        $stmt->execute([$produto['nome_produto'], $funcionario['id_filial'], $funcionario['id_unidade']]);
                        $item_estoque = $stmt->fetch();

                        if ($item_estoque) {
                            $quantidade_atual = $item_estoque['quantidade'] ?? 0;
                            $nova_quantidade = max(0, $quantidade_atual - $produto['quantidade']);
                            
                            $stmt = $pdo->prepare("UPDATE estoque SET quantidade = ? WHERE id_estoque = ?");
                            $stmt->execute([$nova_quantidade, $item_estoque['id_estoque']]);
                        }
                    }
                }
            }
            // Se não estava cancelado e agora está, devolver ao estoque
            elseif ($status_anterior !== 'cancelado' && $status === 'cancelado') {
                foreach ($produtos as $produto) {
                    if ($produto['quantidade'] > 0) {
                        $stmt = $pdo->prepare("
                            SELECT id_estoque, quantidade 
                            FROM estoque 
                            WHERE nome_produto = ? AND id_filial = ? AND id_unidade = ? AND tipo = 'produto/serviço'
                            LIMIT 1
                        ");
                        $stmt->execute([$produto['nome_produto'], $funcionario['id_filial'], $funcionario['id_unidade']]);
                        $item_estoque = $stmt->fetch();

                        if ($item_estoque) {
                            $quantidade_atual = $item_estoque['quantidade'] ?? 0;
                            $nova_quantidade = $quantidade_atual + $produto['quantidade'];
                            
                            $stmt = $pdo->prepare("UPDATE estoque SET quantidade = ? WHERE id_estoque = ?");
                            $stmt->execute([$nova_quantidade, $item_estoque['id_estoque']]);
                        }
                    }
                }
            }
            // Se não mudou o status de cancelado, gerenciar diferença de quantidades
            elseif ($status_anterior !== 'cancelado' && $status !== 'cancelado') {
                foreach ($produtos as $produto) {
                    $nome_produto = $produto['nome_produto'];
                    $quantidade_nova = $produto['quantidade'];
                    $quantidade_anterior = $produtos_anteriores[$nome_produto] ?? 0;
                    
                    // Se a quantidade mudou, ajustar o estoque
                    if ($quantidade_nova != $quantidade_anterior) {
                        $diferenca = $quantidade_nova - $quantidade_anterior;
                        
                        $stmt = $pdo->prepare("
                            SELECT id_estoque, quantidade 
                            FROM estoque 
                            WHERE nome_produto = ? AND id_filial = ? AND id_unidade = ? AND tipo = 'produto/serviço'
                            LIMIT 1
                        ");
                        $stmt->execute([$nome_produto, $funcionario['id_filial'], $funcionario['id_unidade']]);
                        $item_estoque = $stmt->fetch();

                        if ($item_estoque) {
                            $quantidade_atual = $item_estoque['quantidade'] ?? 0;
                            // Se diferença é positiva, subtrai do estoque (mais produtos na venda)
                            // Se diferença é negativa, adiciona ao estoque (menos produtos na venda)
                            $nova_quantidade = max(0, $quantidade_atual - $diferenca);
                            
                            $stmt = $pdo->prepare("UPDATE estoque SET quantidade = ? WHERE id_estoque = ?");
                            $stmt->execute([$nova_quantidade, $item_estoque['id_estoque']]);
                        }
                    }
                }
            }
        }

        // Atualizar venda principal
        $stmt = $pdo->prepare("
            UPDATE cadastrovendas 
            SET valor_total = ?, valor_pago = ?, status = ?, metodo_pagamento = ?, parcelas = ?
            WHERE id = ?
        ");
        
        $stmt->execute([
            $valor_total,
            $valor_pago,
            $status,
            $metodo_pagamento,
            $parcelas,
            $id_venda
        ]);

        // Se produtos foram enviados, atualizar a tabela itensvendas
        if (!empty($produtos)) {
            // Primeiro, remover todos os itens existentes da venda
            $stmt = $pdo->prepare("DELETE FROM itensvendas WHERE id_venda = ?");
            $stmt->execute([$id_venda]);

            // Inserir os novos produtos
            foreach ($produtos as $produto) {
                $stmt = $pdo->prepare("
                    INSERT INTO itensvendas (id_venda, nome_produto, preco_unitario, quantidade, desconto, valor_total)
                    VALUES (?, ?, ?, ?, ?, ?)
                ");
                $stmt->execute([
                    $id_venda,
                    $produto['nome_produto'],
                    $produto['preco_unitario'],
                    $produto['quantidade'],
                    $produto['desconto'],
                    $produto['valor_total']
                ]);
            }
        }

        $pdo->commit();
        
        // Registrar log das alterações
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        
        // Verificar mudanças nos dados principais da venda
        $dados_novos = [
            'valor_total' => $valor_total,
            'valor_pago' => $valor_pago,
            'status' => $status,
            'metodo_pagamento' => $metodo_pagamento,
            'parcelas' => $parcelas
        ];
        
        $diferencas_venda = $logHelper->compararArrays($venda_anterior, $dados_novos, ['id', 'data', 'usuario', 'id_filial', 'id_unidade', 'cpfcnpj', 'desconto_total', 'pre_venda']);
        
        // Verificar mudanças nos produtos
        $diferencas_produtos = [];
        if (!empty($produtos)) {
            $diferencas_produtos = $logHelper->compararProdutos($produtos_anteriores_db, $produtos);
        }
        
        // Montar log completo
        $log_parts = [];
        if (!empty($diferencas_venda)) {
            $log_parts[] = "Dados da venda: " . implode(", ", $diferencas_venda);
        }
        if (!empty($diferencas_produtos)) {
            $log_parts[] = "Produtos: " . implode(", ", $diferencas_produtos);
        }
        
        if (!empty($log_parts)) {
            $logHelper->registrarLogVenda("Editou venda ID #{$id_venda}. " . implode(" | ", $log_parts));
        }
        
        echo json_encode([
            'success' => true, 
            'message' => 'Venda atualizada com sucesso'
        ]);

    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao atualizar venda: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
