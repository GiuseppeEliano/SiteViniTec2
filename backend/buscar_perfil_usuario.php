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
        // Buscar informações completas do funcionário logado
        $stmt = $pdo->prepare("
            SELECT 
                cf.nome, 
                cf.email, 
                cf.telefone, 
                cf.cargo, 
                cf.twofa,
                cf.tema,
                f.nome as filial_nome,
                u.nome as unidade_nome
            FROM cadastrofuncionario cf
            INNER JOIN filiais f ON cf.id_filial = f.id
            INNER JOIN unidades u ON cf.id_unidade = u.id
            WHERE cf.id = ?
        ");
        $stmt->execute([$_SESSION['id']]);
        $usuario = $stmt->fetch();

        if (!$usuario) {
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado']);
            exit;
        }

        // Capitalizar cargo para exibição
        $usuario['cargo'] = ucfirst($usuario['cargo']);

        echo json_encode([
            'success' => true,
            'usuario' => [
                'nome' => $usuario['nome'],
                'email' => $usuario['email'],
                'telefone' => $usuario['telefone'],
                'cargo' => $usuario['cargo'],
                'filial' => $usuario['filial_nome'],
                'unidade' => $usuario['unidade_nome'],
                'twofa' => $usuario['twofa'],
                'tema' => $usuario['tema'] ?? 'claro'
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao buscar dados do perfil: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
