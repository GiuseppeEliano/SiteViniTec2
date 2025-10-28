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

    $id_os = $input['id_os'] ?? null;
    $id_estoque = $input['id_estoque'] ?? null;
    $quantidade = $input['quantidade'] ?? 1;
    $preco_unitario = $input['preco_unitario'] ?? 0;
    $desconto = $input['desconto'] ?? 0;

    // Validar dados obrigatórios
    if (!$id_os || !$id_estoque || $quantidade <= 0) {
        echo json_encode(['success' => false, 'message' => 'Dados obrigatórios não informados']);
        exit;
    }

    try {
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Verificar se a OS pertence à mesma filial
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastroos WHERE id = ?");
        $stmt->execute([$id_os]);
        $os = $stmt->fetch();

        if (!$os || $os['id_filial'] != $funcionario['id_filial']) {
            echo json_encode(['success' => false, 'message' => 'OS não encontrada ou acesso negado']);
            exit;
        }

        // Buscar informações do produto no estoque
        $stmt = $pdo->prepare("
            SELECT nome_produto, quantidade, tipo 
            FROM estoque 
            WHERE id = ? AND id_filial = ? AND id_unidade = ?
        ");
        $stmt->execute([$id_estoque, $funcionario['id_filial'], $funcionario['id_unidade']]);
        $produto = $stmt->fetch();

        if (!$produto) {
            echo json_encode(['success' => false, 'message' => 'Produto não encontrado no estoque']);
            exit;
        }

        // Verificar estoque disponível para produtos/serviços
        if ($produto['tipo'] === 'produto/serviço') {
            $quantidade_disponivel = $produto['quantidade'] ?? 0;
            if ($quantidade_disponivel < $quantidade) {
                echo json_encode([
                    'success' => false, 
                    'message' => 'Estoque insuficiente',
                    'estoque_insuficiente' => true,
                    'produto' => $produto['nome_produto'],
                    'quantidade_solicitada' => $quantidade,
                    'quantidade_disponivel' => $quantidade_disponivel
                ]);
                exit;
            }
        }

        $pdo->beginTransaction();

        // Calcular valor total do item
        $valor_total = ($preco_unitario * $quantidade) - $desconto;

        // Inserir item na OS
        $stmt = $pdo->prepare("
            INSERT INTO itensos (id_os, id_estoque, quantidade, preco_unitario, desconto, valor_total)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $id_os,
            $id_estoque,
            $quantidade,
            $preco_unitario,
            $desconto,
            $valor_total
        ]);

        // Atualizar estoque apenas para produtos/serviços
        if ($produto['tipo'] === 'produto/serviço') {
            $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade - ? WHERE id = ?");
            $stmt->execute([$quantidade, $id_estoque]);
        }

        // Atualizar valor total da OS
        $stmt = $pdo->prepare("
            UPDATE cadastroos 
            SET valor_total = (
                SELECT COALESCE(SUM(valor_total), 0) 
                FROM itensos 
                WHERE id_os = ?
            )
            WHERE id = ?
        ");
        $stmt->execute([$id_os, $id_os]);

        $pdo->commit();

        // Registrar log
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        $logHelper->registrarLogOS("Adicionou item '{$produto['nome_produto']}' (Qtd: {$quantidade}, Preço: R$ {$preco_unitario}) na OS ID #{$id_os}");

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
