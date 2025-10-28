<?php
require_once '../conexao.php';
require_once 'nfe_helper.php';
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

    try {
        $nfeHelper = new NFEHelper($pdo, $_SESSION['id']);
        
        if (isset($input['id_venda'])) {
            // Emitir NF-e para venda
            $resultado = $nfeHelper->emitirNFEVenda($input['id_venda']);
            echo json_encode($resultado);
        } elseif (isset($input['id_os'])) {
            // Emitir NF-e para ordem de serviço
            $resultado = $nfeHelper->emitirNFEOrdemServico($input['id_os']);
            echo json_encode($resultado);
        } else {
            echo json_encode(['success' => false, 'message' => 'ID da venda ou OS não informado']);
        }

    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao processar solicitação: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
