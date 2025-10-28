<?php
require_once '../conexao.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $cpfcnpj = $_POST['cpfcnpj'] ?? '';
    $nome = $_POST['nome'] ?? '';
    $email = $_POST['email'] ?? '';
    $celular = $_POST['celular'] ?? '';
    $cep = $_POST['cep'] ?? '';
    $cidade = $_POST['cidade'] ?? '';
    $endereco = $_POST['endereco'] ?? '';
    $bairro = $_POST['bairro'] ?? '';

    // Validar campos obrigatórios
    if (empty($cpfcnpj) || empty($nome) || empty($email) || empty($celular) || empty($cep) || empty($cidade) || empty($endereco) || empty($bairro)) {
        echo json_encode(['success' => false, 'error' => 'Todos os campos são obrigatórios']);
        exit;
    }

    // Remover formatação do CPF/CNPJ
    $cpfcnpj = preg_replace('/[^0-9]/', '', $cpfcnpj);

    try {
        // Verificar se o cliente existe
        $stmt = $pdo->prepare("SELECT id FROM cadastrocliente WHERE REPLACE(REPLACE(REPLACE(cpfcnpj, '.', ''), '-', ''), '/', '') = ?");
        $stmt->execute([$cpfcnpj]);
        $cliente = $stmt->fetch();

        if (!$cliente) {
            echo json_encode(['success' => false, 'error' => 'Cliente não encontrado']);
            exit;
        }

        // Atualizar dados do cliente
        $stmt = $pdo->prepare("
            UPDATE cadastrocliente 
            SET nome = ?, email = ?, celular = ?, cep = ?, cidade = ?, endereco = ?, bairro = ? 
            WHERE REPLACE(REPLACE(REPLACE(cpfcnpj, '.', ''), '-', ''), '/', '') = ?
        ");
        
        $stmt->execute([$nome, $email, $celular, $cep, $cidade, $endereco, $bairro, $cpfcnpj]);

        echo json_encode(['success' => true, 'message' => 'Cliente atualizado com sucesso']);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Erro na base de dados: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Método não permitido']);
}
?>
