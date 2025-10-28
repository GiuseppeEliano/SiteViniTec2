<?php
require_once '../conexao.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Verificar se o usuário está logado
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    try {
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $id_os = trim($_GET['id_os'] ?? '');

        if (empty($id_os)) {
            echo json_encode(['success' => false, 'message' => 'ID da OS não informado']);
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

        // Consultar itens da OS
        $sql = "
            SELECT 
                ios.id,
                ios.id_estoque,
                ios.quantidade,
                ios.preco_unitario,
                ios.desconto,
                ios.valor_total,
                e.nome_produto,
                e.quantidade as quantidade_estoque
            FROM itensos ios
            LEFT JOIN estoque e ON ios.id_estoque = e.id
            WHERE ios.id_os = ?
        ";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([$id_os]);
        $itens = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'data' => $itens
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar itens: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>