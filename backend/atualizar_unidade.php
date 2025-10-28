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
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Validar campos obrigatórios
        if (empty($input['id']) || empty($input['nome']) || empty($input['cnpj']) || empty($input['status'])) {
            echo json_encode(['success' => false, 'message' => 'ID, nome, CNPJ e status são obrigatórios']);
            exit;
        }

        // Verificar se a unidade pertence à filial do funcionário e buscar dados antigos
        $stmt = $pdo->prepare("SELECT * FROM unidades WHERE id = ? AND id_filial = ?");
        $stmt->execute([$input['id'], $funcionario['id_filial']]);
        $dados_antigos = $stmt->fetch();
        
        if (!$dados_antigos) {
            echo json_encode(['success' => false, 'message' => 'Unidade não encontrada ou não autorizada']);
            exit;
        }

        // Verificar se já existe outra unidade com o mesmo CNPJ na filial
        $stmt = $pdo->prepare("SELECT id FROM unidades WHERE cnpj = ? AND id_filial = ? AND id != ?");
        $stmt->execute([$input['cnpj'], $funcionario['id_filial'], $input['id']]);
        
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Já existe outra unidade com este CNPJ']);
            exit;
        }

        // Atualizar unidade
        $stmt = $pdo->prepare("
            UPDATE unidades 
            SET nome = ?, cnpj = ?, token = ?, status = ?
            WHERE id = ? AND id_filial = ?
        ");
        
        $stmt->execute([
            $input['nome'],
            $input['cnpj'],
            $input['token'] ?? null,
            $input['status'],
            $input['id'],
            $funcionario['id_filial']
        ]);

        // Registrar log das alterações
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        
        $dados_novos = [
            'nome' => $input['nome'],
            'cnpj' => $input['cnpj'],
            'token' => $input['token'] ?? null,
            'status' => $input['status']
        ];
        
        $logHelper->registrarEdicao('unidade', $input['id'], $dados_antigos, $dados_novos, ['id', 'data', 'id_filial'], 'Unidades');
        
        echo json_encode(['success' => true, 'message' => 'Unidade atualizada com sucesso']);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao atualizar unidade: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
