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

    try {
        // Buscar informações do funcionário logado (filial e unidade)
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Gerar próximo ID do estoque para a unidade
        $stmt = $pdo->prepare("SELECT COALESCE(MAX(id_estoque), 0) + 1 as proximo_id FROM estoque WHERE id_filial = ? AND id_unidade = ?");
        $stmt->execute([$funcionario['id_filial'], $funcionario['id_unidade']]);
        $resultado_id = $stmt->fetch();
        $id_estoque = $resultado_id['proximo_id'];

        $stmt = $pdo->prepare("
            INSERT INTO estoque (id_estoque, id_filial, id_unidade, nome_produto, custo, preco, quantidade, imei, data, usuario, tipo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?)
        ");
        
        $stmt->execute([
            $id_estoque,
            $funcionario['id_filial'],
            $funcionario['id_unidade'],
            $input['nome_produto'],
            $input['custo'],
            $input['preco'],
            $input['quantidade'],
            $input['imei'],
            $_SESSION['id'],
            $input['tipo']
        ]);

        // Registrar log da criação do item no estoque
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        $logHelper->registrarLogEstoque("Adicionou item ao estoque ID #{$id_estoque}: {$input['nome_produto']} - Tipo: {$input['tipo']} - Preço: R$ {$input['preco']}");
        
        echo json_encode(['success' => true, 'message' => 'Item adicionado com sucesso']);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao adicionar item: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
