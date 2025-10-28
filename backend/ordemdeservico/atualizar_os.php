<?php
require_once '../../conexao.php';
session_start();

// Verificar se o usuário está logado
if (!isset($_SESSION['email'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}

header('Content-Type: application/json');

// Função para buscar dados do funcionário logado
function get_logged_in_user_data($pdo, $email) {
    $stmt = $pdo->prepare("SELECT * FROM cadastrofuncionario WHERE email = ?");
    $stmt->execute([$email]);
    return $stmt->fetch();
}

// Função para obter o ID da filial do funcionário
function get_filial_id_for_user($pdo, $user_id) {
    $stmt = $pdo->prepare("SELECT id_filial FROM cadastrofuncionario WHERE id = ?");
    $stmt->execute([$user_id]);
    $result = $stmt->fetch();
    return $result ? $result['id_filial'] : null;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Capturar dados do POST
    $input = $_POST;

    try {
        $id_os = $input['id_os'] ?? '';

        // Obter dados do usuário logado
        $funcionario = get_logged_in_user_data($pdo, $_SESSION['email']);
        if (!$funcionario) {
            http_response_code(401);
            echo json_encode(['error' => 'Usuário não encontrado']);
            exit;
        }
        $id_filial_logada = get_filial_id_for_user($pdo, $funcionario['id']);

        // Dados da OS (campos que existem na tabela cadastroos)
        $dispositivo = trim($input['dispositivo'] ?? '');
        $marca = trim($input['marca'] ?? '');
        $modelo = trim($input['modelo'] ?? '');
        $cor = trim($input['cor'] ?? '');
        $pin = trim($input['pin'] ?? '');
        $serial = trim($input['serial'] ?? '');
        $imei = trim($input['imei'] ?? '');
        $aparelho_liga = trim($input['aparelho_liga'] ?? '');
        $fonte = trim($input['fonte'] ?? '');
        $bateria = trim($input['bateria'] ?? '');
        $defeito = trim($input['defeito'] ?? '');
        $observacao = trim($input['observacao'] ?? '');
        $status = trim($input['status'] ?? '');

        if (empty($id_os)) {
            echo json_encode(['error' => 'ID da OS é obrigatório']);
            exit;
        }

        // Buscar dados antigos da OS para comparação
        $stmt = $pdo->prepare("SELECT * FROM cadastroos WHERE id_os = ?");
        $stmt->execute([$id_os]);
        $dados_antigos = $stmt->fetch();

        if (!$dados_antigos) {
            echo json_encode(['error' => 'OS não encontrada']);
            exit;
        }

        // Verificar se a OS pertence à filial do usuário logado
        if ($dados_antigos['id_filial'] != $id_filial_logada) {
            http_response_code(403);
            echo json_encode(['error' => 'Você não tem permissão para editar esta OS']);
            exit;
        }

        // Receber dados de pagamento
        $pago = $input['pago'] ?? 'a_decidir';
        $metodo_pagamento = $input['metodo_pagamento'] ?? null;
        $parcelas = $input['parcelas'] ?? 1;
        $valor_total = floatval($input['valor_total'] ?? 0);
        $valor_pago = floatval($input['valor_pago'] ?? 0);
        $valor_restante = $valor_total - $valor_pago;

        // Corrigir valores para serem compatíveis com o banco
        if ($fonte === "nao") $fonte = "não";
        if ($bateria === "nao") $bateria = "não";

        // Atualizar dados da OS na tabela cadastroos (apenas campos que existem)
        $stmt = $pdo->prepare("UPDATE cadastroos SET dispositivo = ?, marca = ?, modelo = ?, cor = ?, pin = ?, serial = ?, imei = ?, aparelho_liga = ?, fonte = ?, bateria = ?, defeito = ?, observacao = ?, status = ?, pago = ?, metodo_pagamento = ?, parcelas = ?, valor_total = ?, valor_pago = ?, valor_restante = ? WHERE id_os = ? AND id_filial = ?");

        $stmt->execute([
            $dispositivo,
            $marca,
            $modelo,
            $cor,
            $pin,
            $serial,
            $imei,
            $aparelho_liga,
            $fonte,
            $bateria,
            $defeito,
            $observacao,
            $status,
            $pago,
            $metodo_pagamento,
            $parcelas,
            $valor_total,
            $valor_pago,
            $valor_restante,
            $id_os,
            $id_filial_logada
        ]);

        // Gerenciar itens atualizados se fornecidos
        if (isset($input['itens_atualizados'])) {
            // Decodificar JSON se necessário
            $itens_atualizados = is_string($input['itens_atualizados']) 
                ? json_decode($input['itens_atualizados'], true) 
                : $input['itens_atualizados'];
            
            if (is_array($itens_atualizados) && !empty($itens_atualizados)) {
                // Primeiro, buscar todos os itens atuais da OS
                $stmt = $pdo->prepare("SELECT id, id_estoque, quantidade FROM itensos WHERE id_os = ?");
                $stmt->execute([$id_os]);
                $itens_atuais = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                // Criar mapa dos itens atuais por ID
                $itens_atuais_map = [];
                foreach ($itens_atuais as $item) {
                    $itens_atuais_map[$item['id']] = $item;
                }
                
                // Processar itens atualizados
                $itens_processados = [];
                foreach ($itens_atualizados as $item_atualizado) {
                    $id_item = $item_atualizado['id_item_os'] ?? null;
                    $id_estoque = $item_atualizado['id_estoque'];
                    $quantidade_nova = intval($item_atualizado['quantidade']);
                    $preco_unitario = floatval($item_atualizado['preco_unitario']);
                    $desconto = floatval($item_atualizado['desconto']);
                    $valor_total_item = ($preco_unitario * $quantidade_nova) * (1 - $desconto / 100);
                    
                    if ($id_item && isset($itens_atuais_map[$id_item])) {
                        // Item existente - atualizar
                        $item_atual = $itens_atuais_map[$id_item];
                        $quantidade_antiga = intval($item_atual['quantidade']);
                        $diferenca_quantidade = $quantidade_nova - $quantidade_antiga;
                        
                        // Atualizar item na tabela itensos
                        $stmt = $pdo->prepare("UPDATE itensos SET quantidade = ?, preco_unitario = ?, desconto = ?, valor_total = ? WHERE id = ?");
                        $stmt->execute([$quantidade_nova, $preco_unitario, $desconto, $valor_total_item, $id_item]);
                        
                        // Ajustar estoque se houve mudança na quantidade
                        if ($diferenca_quantidade != 0) {
                            // Buscar o id_estoque (campo de referência) baseado no ID real
                            $stmt = $pdo->prepare("SELECT id_estoque FROM estoque WHERE id = ?");
                            $stmt->execute([$id_estoque]);
                            $estoque_ref = $stmt->fetch();
                            
                            if ($estoque_ref) {
                                $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade - ? WHERE id_estoque = ? AND id_filial = ? AND id_unidade = ?");
                                $stmt->execute([$diferenca_quantidade, $estoque_ref['id_estoque'], $id_filial_logada, $funcionario['id_unidade']]);
                            }
                        }
                        
                        $itens_processados[] = $id_item;
                    } else {
                        // Item novo - inserir
                        // Primeiro, buscar o ID correto (chave primária) baseado no id_estoque
                        $stmt = $pdo->prepare("SELECT id FROM estoque WHERE id_estoque = ? AND id_filial = ? AND id_unidade = ?");
                        $stmt->execute([$id_estoque, $id_filial_logada, $funcionario['id_unidade']]);
                        $produto_estoque = $stmt->fetch();
                        
                        if (!$produto_estoque) {
                            throw new Exception("Produto com ID {$id_estoque} não encontrado no estoque da sua unidade");
                        }
                        
                        $id_estoque_real = $produto_estoque['id']; // Usar o ID correto (chave primária)
                        
                        $stmt = $pdo->prepare("INSERT INTO itensos (id_os, id_estoque, quantidade, preco_unitario, desconto, valor_total) VALUES (?, ?, ?, ?, ?, ?)");
                        $stmt->execute([$id_os, $id_estoque_real, $quantidade_nova, $preco_unitario, $desconto, $valor_total_item]);
                        
                        // Debitar do estoque usando id_estoque (campo de referência)
                        $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade - ? WHERE id_estoque = ? AND id_filial = ? AND id_unidade = ?");
                        $stmt->execute([$quantidade_nova, $id_estoque, $id_filial_logada, $funcionario['id_unidade']]);
                    }
                }
                
                // Remover itens que não estão mais na lista (foram excluídos)
                foreach ($itens_atuais_map as $id_item => $item_atual) {
                    if (!in_array($id_item, $itens_processados)) {
                        // Buscar o id_estoque (campo de referência) baseado no ID real
                        $stmt = $pdo->prepare("SELECT id_estoque FROM estoque WHERE id = ?");
                        $stmt->execute([$item_atual['id_estoque']]);
                        $estoque_ref = $stmt->fetch();
                        
                        if ($estoque_ref) {
                            // Devolver ao estoque
                            $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade + ? WHERE id_estoque = ? AND id_filial = ? AND id_unidade = ?");
                            $stmt->execute([$item_atual['quantidade'], $estoque_ref['id_estoque'], $id_filial_logada, $funcionario['id_unidade']]);
                        }
                        
                        // Remover da tabela itensos
                        $stmt = $pdo->prepare("DELETE FROM itensos WHERE id = ?");
                        $stmt->execute([$id_item]);
                    }
                }
                
                // Atualizar valor total da OS
                $stmt = $pdo->prepare("UPDATE cadastroos SET valor_total = (SELECT COALESCE(SUM(valor_total), 0) FROM itensos WHERE id_os = ?) WHERE id_os = ?");
                $stmt->execute([$id_os, $id_os]);
            }
        }

        // Registrar log das alterações
        if (!empty($input['itens_atualizados'])) {
            require_once '../log_helper.php';
            $logHelper = new LogHelper($pdo, $funcionario['id']);

            $dados_novos = [
                'dispositivo' => $dispositivo,
                'marca' => $marca,
                'modelo' => $modelo,
                'cor' => $cor,
                'pin' => $pin,
                'serial' => $serial,
                'imei' => $imei,
                'aparelho_liga' => $aparelho_liga,
                'fonte' => $fonte,
                'bateria' => $bateria,
                'defeito' => $defeito,
                'observacao' => $observacao,
                'status' => $status,
                'pago' => $pago,
                'metodo_pagamento' => $metodo_pagamento,
                'parcelas' => $parcelas,
                'valor_total' => $valor_total,
                'valor_pago' => $valor_pago,
                'valor_restante' => $valor_restante
            ];

            $campos_ignorados = ['id', 'data', 'usuario', 'fotos', 'id_filial', 'id_unidade', 'cpfcnpj', 'checklist', 'diagnostico'];

            $logHelper->registrarEdicao('ordem de serviço', $id_os, $dados_antigos, $dados_novos, $campos_ignorados, 'Ordem de Serviço');
        }

        echo json_encode(['success' => true, 'message' => 'OS atualizada com sucesso']);

    } catch (PDOException $e) {
        error_log("Erro ao atualizar OS: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
    } catch (Exception $e) {
        error_log("Erro geral ao processar a requisição: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Erro geral no servidor: ' . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
}
?>
