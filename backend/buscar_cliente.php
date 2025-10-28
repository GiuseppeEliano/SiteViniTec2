<?php
require_once '../conexao.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $cpfcnpj = $_GET['cpfcnpj'] ?? '';

    // Remover formatação do CPF/CNPJ
    $cpfcnpj = preg_replace('/[^0-9]/', '', $cpfcnpj);

    if (empty($cpfcnpj)) {
        echo json_encode(['success' => false, 'message' => 'CPF/CNPJ não informado']);
        exit;
    }

    try {
        // Primeiro tenta buscar com CPF/CNPJ sem formatação
        $stmt = $pdo->prepare("SELECT nome, email, celular, cep, cidade, endereco, bairro FROM cadastrocliente WHERE REPLACE(REPLACE(REPLACE(cpfcnpj, '.', ''), '-', ''), '/', '') = ?");
        $stmt->execute([$cpfcnpj]);
        $cliente = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($cliente) {
            echo json_encode(['success' => true, 'cliente' => $cliente]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Cliente não encontrado']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro na consulta: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
