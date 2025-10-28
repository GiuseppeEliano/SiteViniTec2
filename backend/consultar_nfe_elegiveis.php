<?php
require_once '../conexao.php';
require_once 'nfe_helper.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Verificar se o usuário está logado
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    try {
        $nfeHelper = new NFEHelper($pdo, $_SESSION['id']);
        
        $vendas = $nfeHelper->buscarVendasElegiveis();
        $ordensServico = $nfeHelper->buscarOSElegiveis();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'vendas' => $vendas,
                'ordens_servico' => $ordensServico
            ]
        ]);

    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar dados: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
