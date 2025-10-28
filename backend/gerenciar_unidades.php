<?php
require_once '../conexao.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Verificar se o usuário está logado
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    try {
        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        // Buscar TODAS as unidades da filial do funcionário
        $stmt = $pdo->prepare("
            SELECT u.id, u.nome, f.nome as nome_filial, u.status 
            FROM unidades u
            JOIN filiais f ON u.id_filial = f.id
            WHERE u.id_filial = ? AND u.status = 'ativa' 
            ORDER BY u.id
        ");
        $stmt->execute([$funcionario['id_filial']]);
        $unidades = $stmt->fetchAll();

        // Debug detalhado
        error_log("=== DEBUG UNIDADES ===");
        error_log("ID do funcionário logado: " . $_SESSION['id']);
        error_log("Filial do funcionário: " . $funcionario['id_filial']);
        error_log("Unidade atual do funcionário: " . $funcionario['id_unidade']);
        error_log("Total de unidades encontradas para a filial: " . count($unidades));
        
        foreach ($unidades as $unidade) {
            error_log("Unidade encontrada - ID: " . $unidade['id'] . " | Nome: " . $unidade['nome'] . " | Filial: " . $unidade['nome_filial'] . " | Status: " . $unidade['status']);
        }
        error_log("=== FIM DEBUG ===");

        echo json_encode([
            'success' => true,
            'current_unit' => $funcionario['id_unidade'],
            'units' => $unidades
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar unidades: ' . $e->getMessage()]);
    }

} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Alterar unidade do funcionário
    if (!isset($_SESSION['id'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado']);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true);
    $nova_unidade = $input['id_unidade'] ?? null;

    if (!$nova_unidade) {
        echo json_encode(['success' => false, 'message' => 'ID da unidade não informado']);
        exit;
    }

    try {
        // Verificar se a nova unidade pertence à mesma filial do funcionário
        $stmt = $pdo->prepare("
            SELECT f.id_filial, u.id 
            FROM cadastrofuncionario f
            JOIN unidades u ON f.id_filial = u.id_filial
            WHERE f.id = ? AND u.id = ? AND u.status = 'ativa'
        ");
        $stmt->execute([$_SESSION['id'], $nova_unidade]);
        
        if (!$stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Unidade inválida ou não pertence à sua filial']);
            exit;
        }

        // Atualizar a unidade do funcionário
        $stmt = $pdo->prepare("UPDATE cadastrofuncionario SET id_unidade = ? WHERE id = ?");
        $stmt->execute([$nova_unidade, $_SESSION['id']]);

        echo json_encode(['success' => true, 'message' => 'Unidade alterada com sucesso']);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao alterar unidade: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
