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
        if (empty($input['nome']) || empty($input['cnpj'])) {
            echo json_encode(['success' => false, 'message' => 'Nome e CNPJ são obrigatórios']);
            exit;
        }

        // Verificar se já existe unidade com o mesmo CNPJ na filial
        $stmt = $pdo->prepare("SELECT id FROM unidades WHERE cnpj = ? AND id_filial = ?");
        $stmt->execute([$input['cnpj'], $funcionario['id_filial']]);
        
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Já existe uma unidade com este CNPJ']);
            exit;
        }

        // Inserir nova unidade
        $stmt = $pdo->prepare("
            INSERT INTO unidades (nome, cnpj, token, id_filial, status)
            VALUES (?, ?, ?, ?, 'ativa')
        ");
        
        $stmt->execute([
            $input['nome'],
            $input['cnpj'],
            $input['token'] ?? null,
            $funcionario['id_filial']
        ]);

        // Registrar log do cadastro de unidade
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        $logHelper->registrarLogUnidade("Cadastrou unidade: {$input['nome']} - CNPJ: {$input['cnpj']}");
        
        echo json_encode(['success' => true, 'message' => 'Unidade cadastrada com sucesso']);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao cadastrar unidade: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
