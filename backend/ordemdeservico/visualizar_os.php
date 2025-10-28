<?php
session_start();
require_once '../../conexao.php';

// Verificar se o usuário está logado
if (!isset($_SESSION['email'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}

header('Content-Type: application/json');

try {
    if (!isset($_GET['id_os'])) {
        echo json_encode(['error' => 'ID da OS não fornecido']);
        exit;
    }

    $id_os = $_GET['id_os'];

    // Buscar dados da OS com nome e email do cliente
    $sql = "SELECT o.*, c.nome, c.email FROM cadastroos o JOIN cadastrocliente c ON o.cpfcnpj = c.cpfcnpj WHERE o.id_os = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_os]);
    $os = $stmt->fetch(PDO::FETCH_ASSOC);

    // Garantir que observacao não seja null
    if ($os && !isset($os['observacao'])) {
        $os['observacao'] = '';
    }

    if (!$os) {
        echo json_encode(['error' => 'OS não encontrada']);
        exit;
    }

    echo json_encode(['success' => true, 'data' => $os]);

} catch (PDOException $e) {
    error_log("Erro ao buscar OS: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erro no servidor']);
}
?>
