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

    try {
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        $id_usuario = $input['id'] ?? null;
        $nome = trim($input['nome'] ?? '');
        $email = trim($input['email'] ?? '');
        $telefone = trim($input['telefone'] ?? '');
        $cargo = trim($input['cargo'] ?? '');
        $status = trim($input['status'] ?? '');
        $id_unidade = $input['id_unidade'] ?? null;

        if (!$id_usuario || !$nome || !$email || !$telefone || !$cargo || !$status || !$id_unidade) {
            echo json_encode(['success' => false, 'message' => 'Todos os campos são obrigatórios']);
            exit;
        }

        // Verificar se o usuário a ser editado pertence à mesma filial e buscar dados antigos
        $stmt = $pdo->prepare("SELECT * FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$id_usuario]);
        $dados_antigos = $stmt->fetch();

        if (!$dados_antigos || $dados_antigos['id_filial'] != $funcionario['id_filial']) {
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado ou não autorizado']);
            exit;
        }

        // Verificar se a unidade pertence à filial
        $stmt = $pdo->prepare("SELECT id FROM unidades WHERE id = ? AND id_filial = ?");
        $stmt->execute([$id_unidade, $funcionario['id_filial']]);
        $unidade_valida = $stmt->fetch();

        if (!$unidade_valida) {
            echo json_encode(['success' => false, 'message' => 'Unidade inválida']);
            exit;
        }

        // Verificar se o email já existe para outro usuário
        $stmt = $pdo->prepare("SELECT id FROM cadastrofuncionario WHERE email = ? AND id != ? AND id_filial = ?");
        $stmt->execute([$email, $id_usuario, $funcionario['id_filial']]);
        $email_existente = $stmt->fetch();

        if ($email_existente) {
            echo json_encode(['success' => false, 'message' => 'Este email já está sendo usado por outro usuário']);
            exit;
        }

        // Atualizar o usuário
        $stmt = $pdo->prepare("
            UPDATE cadastrofuncionario 
            SET nome = ?, email = ?, telefone = ?, cargo = ?, status = ?, id_unidade = ?
            WHERE id = ? AND id_filial = ?
        ");
        
        $stmt->execute([
            $nome,
            $email,
            $telefone,
            $cargo,
            $status,
            $id_unidade,
            $id_usuario,
            $funcionario['id_filial']
        ]);

        if ($stmt->rowCount() > 0) {
            // Registrar log das alterações
            require_once 'log_helper.php';
            $logHelper = new LogHelper($pdo, $_SESSION['id']);
            
            $dados_novos = [
                'nome' => $nome,
                'email' => $email,
                'telefone' => $telefone,
                'cargo' => $cargo,
                'status' => $status,
                'id_unidade' => $id_unidade
            ];
            
            $logHelper->registrarEdicao('usuário', $id_usuario, $dados_antigos, $dados_novos, ['id', 'senha', 'cpfcnpj', 'twofa', 'twofa_code', 'id_filial'], 'Usuários');
            
            echo json_encode(['success' => true, 'message' => 'Usuário atualizado com sucesso']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Nenhuma alteração foi feita']);
        }

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao atualizar usuário: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
