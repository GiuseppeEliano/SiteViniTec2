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
        // Buscar informações do administrador logado (para pegar id_filial)
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $admin = $stmt->fetch();

        if (!$admin) {
            echo json_encode(['success' => false, 'message' => 'Administrador não encontrado']);
            exit;
        }

        // Verificar se a unidade pertence à filial do administrador
        $stmt = $pdo->prepare("SELECT id FROM unidades WHERE id = ? AND id_filial = ? AND status = 'ativa'");
        $stmt->execute([$input['id_unidade'], $admin['id_filial']]);
        
        if (!$stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Unidade inválida ou não pertence à sua filial']);
            exit;
        }

        // Verificar se CPF já existe
        $stmt = $pdo->prepare("SELECT id FROM cadastrofuncionario WHERE cpfcnpj = ?");
        $stmt->execute([$input['cpf']]);
        
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'CPF já cadastrado no sistema']);
            exit;
        }

        // Verificar se email já existe
        $stmt = $pdo->prepare("SELECT id FROM cadastrofuncionario WHERE email = ?");
        $stmt->execute([$input['email']]);
        
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'E-mail já cadastrado no sistema']);
            exit;
        }

        // Gerar senha padrão hashada
        $senhaHash = password_hash('123456', PASSWORD_DEFAULT);

        // Inserir novo funcionário
        $stmt = $pdo->prepare("
            INSERT INTO cadastrofuncionario (id_filial, id_unidade, cpfcnpj, email, cargo, senha, telefone, twofa)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'não')
        ");
        
        $stmt->execute([
            $admin['id_filial'],
            $input['id_unidade'],
            $input['cpf'],
            $input['email'],
            $input['cargo'],
            $senhaHash,
            $input['celular']
        ]);

        // Registrar log do cadastro de usuário
        require_once 'log_helper.php';
        $logHelper = new LogHelper($pdo, $_SESSION['id']);
        $logHelper->registrarLogUsuario("Cadastrou usuário: {$input['email']} - Cargo: {$input['cargo']} - CPF: {$input['cpf']}");
        
        echo json_encode(['success' => true, 'message' => 'Usuário cadastrado com sucesso']);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao cadastrar usuário: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
