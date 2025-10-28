<?php
require_once '../conexao.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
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

    $cliente = $input['cliente'];
    $produtos = $input['produtos'];
    $metodo_pagamento = $input['metodo_pagamento'];
    $status = $input['status'] ?? 'pendente';
    $pre_venda = $input['pre_venda'] ?? 'não';
    $valor_pago = $input['valor_pago'] ?? 0;
    $parcelas = $input['parcelas'] ?? 1;

    // Validar dados obrigatórios
    if (empty($cliente['cpfcnpj']) || empty($cliente['nome']) || empty($produtos) || empty($metodo_pagamento)) {
        echo json_encode(['success' => false, 'message' => 'Dados obrigatórios não informados']);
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

        // 1. Verificar se o cliente existe na tabela cadastrocliente
        $cpfcnpj = preg_replace('/[^0-9]/', '', $cliente['cpfcnpj']);
        
        $stmt = $pdo->prepare("SELECT cpfcnpj FROM cadastrocliente WHERE REPLACE(REPLACE(REPLACE(cpfcnpj, '.', ''), '-', ''), '/', '') = ?");
        $stmt->execute([$cpfcnpj]);
        $clienteExiste = $stmt->fetch();

        if ($clienteExiste) {
            // Atualizar cliente existente
            $stmt = $pdo->prepare("
                UPDATE cadastrocliente 
                SET nome = ?, email = ?, celular = ?, cep = ?, cidade = ?, endereco = ?, bairro = ?
                WHERE REPLACE(REPLACE(REPLACE(cpfcnpj, '.', ''), '-', ''), '/', '') = ?
            ");
            $stmt->execute([
                $cliente['nome'],
                $cliente['email'],
                $cliente['celular'],
                $cliente['cep'],
                $cliente['cidade'],
                $cliente['endereco'],
                $cliente['bairro'],
                $cpfcnpj
            ]);
        } else {
            // Inserir novo cliente com senha padrão temporária
            $senhaTemp = password_hash('123456', PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("
                INSERT INTO cadastrocliente (cpfcnpj, nome, email, senha, celular, cep, cidade, endereco, bairro)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $cliente['cpfcnpj'],
                $cliente['nome'],
                $cliente['email'],
                $senhaTemp,
                $cliente['celular'],
                $cliente['cep'],
                $cliente['cidade'],
                $cliente['endereco'],
                $cliente['bairro']
            ]);
        }

        // 2. Calcular valor total da venda
        $valor_total = 0;
        $desconto_total = 0;
        
        foreach ($produtos as $produto) {
            $valor_item = ($produto['preco'] * $produto['quantidade']) - $produto['desconto'];
            $valor_total += $valor_item;
            $desconto_total += $produto['desconto'];
        }

        // 3. Inserir venda principal na tabela cadastrovendas
        $stmt = $pdo->prepare("
            INSERT INTO cadastrovendas (id_filial, id_unidade, cpfcnpj, metodo_pagamento, status, valor_total, valor_pago, desconto_total, pre_venda, parcelas, usuario)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            RETURNING id
        ");
        $stmt->execute([
            $funcionario['id_filial'],
            $funcionario['id_unidade'],
            $cliente['cpfcnpj'],
            $metodo_pagamento,
            $status,
            $valor_total,
            $valor_pago,
            $desconto_total,
            $pre_venda,
            $parcelas,
            $_SESSION['id']
        ]);
        
        $id_venda = $stmt->fetchColumn();

        // 4. Inserir cada produto na tabela itensvendas
        foreach ($produtos as $produto) {
            $quantidade = $produto['quantidade'] ?? 1;
            $valor_item = ($produto['preco'] * $quantidade) - $produto['desconto'];
            
            $stmt = $pdo->prepare("
                INSERT INTO itensvendas (id_venda, nome_produto, preco_unitario, quantidade, desconto, valor_total)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $id_venda,
                $produto['nome'],
                $produto['preco'],
                $quantidade,
                $produto['desconto'],
                $valor_item
            ]);
        }

        // 5. Subtrair quantidades do estoque para produtos/serviços
        foreach ($produtos as $produto) {
            if ($produto['quantidade'] > 0) {
                // Buscar produto no estoque
                $stmt = $pdo->prepare("
                    SELECT id_estoque, quantidade 
                    FROM estoque 
                    WHERE nome_produto = ? AND id_filial = ? AND id_unidade = ? AND tipo = 'produto/serviço'
                    LIMIT 1
                ");
                $stmt->execute([$produto['nome'], $funcionario['id_filial'], $funcionario['id_unidade']]);
                $item_estoque = $stmt->fetch();

                if ($item_estoque) {
                    $quantidade_atual = $item_estoque['quantidade'] ?? 0;
                    $nova_quantidade = max(0, $quantidade_atual - $produto['quantidade']);
                    
                    $stmt = $pdo->prepare("
                        UPDATE estoque 
                        SET quantidade = ? 
                        WHERE id_estoque = ?
                    ");
                    $stmt->execute([$nova_quantidade, $item_estoque['id_estoque']]);
                }
            }
        }

        $pdo->commit();
        
        // Registrar log da criação da venda
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        $produtos_nomes = array_column($produtos, 'nome');
        $logHelper->registrarLogVenda("Criou venda ID #{$id_venda} para cliente {$cliente['nome']} - Valor: R$ {$valor_total} - Produtos: " . implode(", ", $produtos_nomes));
        
        echo json_encode([
            'success' => true, 
            'message' => 'Venda criada com sucesso',
            'id_venda' => $id_venda
        ]);

    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao criar venda: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
