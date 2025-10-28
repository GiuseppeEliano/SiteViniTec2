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

    $id_item = $input['id_item'] ?? null;
    $id_os = $input['id_os'] ?? null;

    // Validar dados obrigatórios
    if (!$id_item || !$id_os) {
        echo json_encode(['success' => false, 'message' => 'Dados obrigatórios não informados']);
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

        // Verificar se a OS pertence à mesma filial
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastroos WHERE id = ?");
        $stmt->execute([$id_os]);
        $os = $stmt->fetch();

        if (!$os || $os['id_filial'] != $funcionario['id_filial']) {
            echo json_encode(['success' => false, 'message' => 'OS não encontrada ou acesso negado']);
            exit;
        }

        $pdo->beginTransaction();

        // Buscar informações do item antes de excluir (para log e devolver estoque)
        $stmt = $pdo->prepare("
            SELECT i.*, e.nome_produto 
            FROM itensos i
            JOIN estoque e ON i.id_estoque = e.id
            WHERE i.id = ? AND i.id_os = ?
        ");
        $stmt->execute([$id_item, $id_os]);
        $item = $stmt->fetch();

        if (!$item) {
            echo json_encode(['success' => false, 'message' => 'Item não encontrado']);
            exit;
        }

        // Devolver quantidade ao estoque
        $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade + ? WHERE id = ?");
        $stmt->execute([$item['quantidade'], $item['id_estoque']]);

        // Excluir item
        $stmt = $pdo->prepare("DELETE FROM itensos WHERE id = ? AND id_os = ?");
        $stmt->execute([$id_item, $id_os]);

        if ($stmt->rowCount() > 0) {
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
            $logHelper->registrarLogOS("Removeu item '{$item['nome_produto']}' (Qtd: {$item['quantidade']}) da OS ID #{$id_os}");

            echo json_encode([
                'success' => true, 
                'message' => 'Item removido com sucesso'
            ]);
        } else {
            $pdo->rollBack();
            echo json_encode(['success' => false, 'message' => 'Erro ao remover item']);
        }

    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Erro ao remover item: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
