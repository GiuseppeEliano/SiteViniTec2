<?php
require_once '../conexao.php';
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

    $id = $input['id'] ?? 0;
    $nome_produto = trim($input['nome_produto'] ?? '');
    $tipo = trim($input['tipo'] ?? '');
    $custo = $input['custo'] ?? 0;
    $preco = $input['preco'] ?? 0;
    $quantidade = $input['quantidade'] ?? null;
    $imei = trim($input['imei'] ?? '') ?: null;

    // Validações
    if (!$id || $id <= 0) {
        echo json_encode(['success' => false, 'message' => 'ID inválido']);
        exit;
    }

    if (empty($nome_produto)) {
        echo json_encode(['success' => false, 'message' => 'Nome do produto é obrigatório']);
        exit;
    }

    if (empty($tipo)) {
        echo json_encode(['success' => false, 'message' => 'Tipo é obrigatório']);
        exit;
    }

    if ($custo <= 0 || $preco <= 0) {
        echo json_encode(['success' => false, 'message' => 'Custo e preço devem ser maiores que zero']);
        exit;
    }

    // Validações específicas por tipo
    if ($tipo === 'produto/serviço') {
        if ($quantidade === null || $quantidade < 0) {
            echo json_encode(['success' => false, 'message' => 'Quantidade é obrigatória para produtos/serviços']);
            exit;
        }
        $imei = null; // Produtos/serviços não têm IMEI
    } else if ($tipo === 'aparelho') {
        if (empty($imei)) {
            echo json_encode(['success' => false, 'message' => 'IMEI é obrigatório para aparelhos']);
            exit;
        }
        $quantidade = null; // Aparelhos não têm quantidade
    }

    try {
        // Verificar se o item existe e buscar dados antigos
        $stmt = $pdo->prepare("SELECT * FROM estoque WHERE id_estoque = ?");
        $stmt->execute([$id]);
        $dados_antigos = $stmt->fetch();
        
        if (!$dados_antigos) {
            echo json_encode(['success' => false, 'message' => 'Item não encontrado']);
            exit;
        }

        // Atualizar item
        $sql = "UPDATE estoque SET 
                nome_produto = ?, 
                tipo = ?, 
                custo = ?, 
                preco = ?, 
                quantidade = ?, 
                imei = ?
                WHERE id_estoque = ?";

        $stmt = $pdo->prepare($sql);
        $resultado = $stmt->execute([
            $nome_produto,
            $tipo,
            $custo,
            $preco,
            $quantidade,
            $imei,
            $id
        ]);

        if ($resultado) {
            // Registrar log das alterações
            require_once 'log_helper.php';
            $logHelper = new LogHelper($pdo, $_SESSION['id']);
            
            $dados_novos = [
                'nome_produto' => $nome_produto,
                'tipo' => $tipo,
                'custo' => $custo,
                'preco' => $preco,
                'quantidade' => $quantidade,
                'imei' => $imei
            ];
            
            $logHelper->registrarEdicao('item do estoque', $id, $dados_antigos, $dados_novos, ['id', 'data', 'usuario', 'id_filial', 'id_unidade'], 'Estoque');
            
            echo json_encode([
                'success' => true, 
                'message' => 'Item atualizado com sucesso'
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erro ao atualizar item']);
        }

    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Erro ao atualizar item: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
