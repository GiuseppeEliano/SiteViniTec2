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
        $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo json_encode(['success' => false, 'message' => 'Funcionário não encontrado']);
            exit;
        }

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = 2;
        $offset = ($page - 1) * $limit;

        // Filtros opcionais
        $busca = trim($_GET['busca'] ?? '');
        $status = trim($_GET['status'] ?? '');
        $id_unidade = trim($_GET['id_unidade'] ?? '');
        $id_usuario = trim($_GET['id_usuario'] ?? '');

        $whereConditions = [];
        $params = [];

        // Sempre filtrar pela filial do funcionário
        $whereConditions[] = "cf.id_filial = ?";
        $params[] = $funcionario['id_filial'];

        if (!empty($id_usuario)) {
            $whereConditions[] = "cf.id = ?";
            $params[] = $id_usuario;
        } elseif (!empty($busca)) {
            // Remover formatação para busca de CPF/CNPJ
            $buscaSemFormatacao = preg_replace('/[^0-9]/', '', $busca);
            
            // Se a busca contém números (possível CPF/CNPJ), buscar de ambas as formas
            if (!empty($buscaSemFormatacao) && strlen($buscaSemFormatacao) >= 3) {
                $whereConditions[] = "(cf.nome ILIKE ? OR cf.email ILIKE ? OR cf.cpfcnpj ILIKE ? OR REPLACE(REPLACE(REPLACE(cf.cpfcnpj, '.', ''), '-', ''), '/', '') ILIKE ?)";
                $params[] = "%$busca%";
                $params[] = "%$busca%";
                $params[] = "%$busca%";
                $params[] = "%$buscaSemFormatacao%";
            } else {
                $whereConditions[] = "(cf.nome ILIKE ? OR cf.email ILIKE ? OR cf.cpfcnpj ILIKE ?)";
                $params[] = "%$busca%";
                $params[] = "%$busca%";
                $params[] = "%$busca%";
            }
        }

        if (!empty($status) && empty($id_usuario)) {
            $whereConditions[] = "cf.status = ?";
            $params[] = $status;
        }

        if (!empty($id_unidade) && empty($id_usuario)) {
            $whereConditions[] = "cf.id_unidade = ?";
            $params[] = $id_unidade;
        }

        $whereClause = 'WHERE ' . implode(' AND ', $whereConditions);

        // Consultar total de registros
        $countSql = "SELECT COUNT(*) FROM cadastrofuncionario cf 
                     LEFT JOIN unidades u ON cf.id_unidade = u.id
                     $whereClause";
        $stmt = $pdo->prepare($countSql);
        $stmt->execute($params);
        $total = $stmt->fetchColumn();

        // Consultar registros da página atual
        $sql = "SELECT cf.*, u.nome as nome_unidade
                FROM cadastrofuncionario cf 
                LEFT JOIN unidades u ON cf.id_unidade = u.id
                $whereClause 
                ORDER BY cf.nome ASC 
                LIMIT $limit OFFSET $offset";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $usuarios = $stmt->fetchAll();

        $totalPages = ceil($total / $limit);

        echo json_encode([
            'success' => true,
            'data' => $usuarios,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => $totalPages,
                'total_records' => $total,
                'limit' => $limit
            ]
        ]);

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao consultar usuários: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
