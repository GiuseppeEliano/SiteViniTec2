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
    // Buscar informações do funcionário logado
    $stmt = $pdo->prepare("SELECT id_filial, id_unidade FROM cadastrofuncionario WHERE email = ?");
    $stmt->execute([$_SESSION['email']]);
    $funcionario = $stmt->fetch();

    if (!$funcionario) {
        echo json_encode(['error' => 'Funcionário não encontrado']);
        exit;
    }

    // Buscar ID da unidade na tabela unidades
    $stmt = $pdo->prepare("SELECT id FROM unidades WHERE id_filial = ? AND id = ?");
    $stmt->execute([$funcionario['id_filial'], $funcionario['id_unidade']]);
    $unidade = $stmt->fetch();

    if (!$unidade) {
        echo json_encode(['error' => 'Unidade não encontrada']);
        exit;
    }

    // Parâmetros da consulta
    $numeroOrdem = isset($_GET['numeroOrdem']) ? trim($_GET['numeroOrdem']) : '';
    $nomeCliente = isset($_GET['nomeCliente']) ? trim($_GET['nomeCliente']) : '';
    $numeroSerie = isset($_GET['numeroSerie']) ? trim($_GET['numeroSerie']) : '';
    $imei = isset($_GET['imei']) ? trim($_GET['imei']) : '';
    $statusAparelho = isset($_GET['statusAparelho']) ? trim($_GET['statusAparelho']) : '';
    $tipoAparelho = isset($_GET['tipoAparelho']) ? trim($_GET['tipoAparelho']) : '';
    $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
    $limit = 2;
    $offset = ($page - 1) * $limit;

    // Validar se pelo menos um campo está preenchido
    if (empty($numeroOrdem) && empty($nomeCliente) && empty($numeroSerie) && 
        empty($imei) && empty($statusAparelho) && empty($tipoAparelho)) {
        echo json_encode(['error' => 'Pelo menos um campo de pesquisa deve ser preenchido']);
        exit;
    }

    // Construir a consulta dinamicamente
    $conditions = [];
    $params = [];

    // Sempre filtrar pela filial e unidade do funcionário
    $conditions[] = "o.id_filial = ?";
    $params[] = $funcionario['id_filial'];
    $conditions[] = "o.id_unidade = ?";
    $params[] = $funcionario['id_unidade'];

    // Condições de busca
    $searchConditions = [];
    if (!empty($numeroOrdem)) {
        $searchConditions[] = "id_os ILIKE ?";
        $params[] = '%' . $numeroOrdem . '%';
    }

    if (!empty($nomeCliente)) {
        $searchConditions[] = "c.nome ILIKE ?";
        $params[] = '%' . $nomeCliente . '%';
    }

    if (!empty($numeroSerie)) {
        $searchConditions[] = "o.serial ILIKE ?";
        $params[] = '%' . $numeroSerie . '%';
    }

    if (!empty($imei)) {
        $searchConditions[] = "o.imei ILIKE ?";
        $params[] = '%' . $imei . '%';
    }

    if (!empty($statusAparelho)) {
        $searchConditions[] = "o.status = ?";
        $params[] = $statusAparelho;
    }

    if (!empty($tipoAparelho)) {
        $searchConditions[] = "o.dispositivo = ?";
        $params[] = $tipoAparelho;
    }

    // Combinar condições de filial/unidade com condições de busca
    if (!empty($searchConditions)) {
        $conditions[] = "(" . implode(' OR ', $searchConditions) . ")";
    }

    $whereClause = implode(' AND ', $conditions);

    // Consulta para contar o total de registros - JOIN para buscar nome do cliente
    $countSql = "SELECT COUNT(*) as total FROM cadastroos o 
                 JOIN cadastrocliente c ON o.cpfcnpj = c.cpfcnpj 
                 LEFT JOIN unidades u ON o.id_filial = u.id_filial AND o.id_unidade = u.id
                 WHERE " . $whereClause;
    $countStmt = $pdo->prepare($countSql);
    $countStmt->execute($params);
    $totalRecords = $countStmt->fetch()['total'];
    $totalPages = ceil($totalRecords / $limit);

    // Consulta principal com paginação - JOIN para buscar nome do cliente
    $sql = "SELECT o.id_os, c.nome, o.serial, o.imei, o.status, o.dispositivo, o.data, o.marca, o.modelo,
                   u.nome as nome_unidade, f.nome as nome_filial
            FROM cadastroos o
            JOIN cadastrocliente c ON o.cpfcnpj = c.cpfcnpj
            LEFT JOIN unidades u ON o.id_filial = u.id_filial AND o.id_unidade = u.id
            LEFT JOIN filiais f ON o.id_filial = f.id
            WHERE " . $whereClause . " 
            ORDER BY o.data DESC 
            LIMIT ? OFFSET ?";

    $params[] = $limit;
    $params[] = $offset;

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Formatar as datas
    foreach ($results as &$result) {
        if ($result['data']) {
            $result['data_formatada'] = date('d/m/Y H:i', strtotime($result['data']));
        }
    }

    echo json_encode([
        'success' => true,
        'data' => $results,
        'pagination' => [
            'current_page' => $page,
            'total_pages' => $totalPages,
            'total_records' => $totalRecords,
            'per_page' => $limit
        ]
    ]);

} catch (PDOException $e) {
    error_log("Erro na consulta OS: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
} catch (Exception $e) {
    error_log("Erro geral na consulta OS: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erro interno: ' . $e->getMessage()]);
}
?>
