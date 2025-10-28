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
        // Buscar informações do funcionário logado (filial e unidade)
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $codigo = trim($_GET['codigo'] ?? '');
        $nome = trim($_GET['nome'] ?? '');

        if (empty($codigo) && empty($nome)) {
            echo json_encode(['success' => false, 'message' => 'Código ou nome deve ser informado']);
            exit;
        }

        $whereConditions = [];
        $params = [$funcionario['id_filial'], $funcionario['id_unidade']];

        if (!empty($codigo)) {
            $whereConditions[] = "id_estoque = ?";
            $params[] = $codigo;
        }

        if (!empty($nome)) {
            $whereConditions[] = "nome_produto ILIKE ?";
            $params[] = "%$nome%";
        }

        $whereClause = implode(' OR ', $whereConditions);

        $sql = "SELECT id_estoque, nome_produto, preco, quantidade, tipo 
                FROM estoque 
                WHERE id_filial = ? AND id_unidade = ? AND ($whereClause)
                ORDER BY nome_produto
                LIMIT 20";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $produtos = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'data' => $produtos,
            'produtos' => $produtos  // Para compatibilidade com diferentes partes do código
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao buscar produtos: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
