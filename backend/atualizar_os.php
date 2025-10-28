// Gerenciar itens se fornecidos
        if (isset($input['itens']) && is_array($input['itens'])) {
            // Buscar itens antigos para comparação nos logs
            $stmt = $pdo->prepare("
                SELECT i.*, e.nome_produto, e.tipo
                FROM itensos i
                JOIN estoque e ON i.id_estoque = e.id
                WHERE i.id_os = ?
            ");
            $stmt->execute([$id_os]);
            $itens_antigos_completos = $stmt->fetchAll();

            // Primeiro, devolver ao estoque os itens que serão removidos (apenas produtos/serviços)
            $stmt = $pdo->prepare("
                SELECT i.id_estoque, i.quantidade, e.tipo 
                FROM itensos i
                JOIN estoque e ON i.id_estoque = e.id
                WHERE i.id_os = ?
            ");
            $stmt->execute([$id_os]);
            $itens_antigos = $stmt->fetchAll();

            foreach ($itens_antigos as $item_antigo) {
                if ($item_antigo['id_estoque'] && $item_antigo['tipo'] === 'produto/serviço') {
                    $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade + ? WHERE id = ?");
                    $stmt->execute([$item_antigo['quantidade'], $item_antigo['id_estoque']]);
                }
            }

            // Remover todos os itens antigos
            $stmt = $pdo->prepare("DELETE FROM itensos WHERE id_os = ?");
            $stmt->execute([$id_os]);

            // Preparar array de novos itens para comparação
            $itens_novos_completos = [];

            // Inserir novos itens
            foreach ($input['itens'] as $item) {
                // Validar se id_estoque e quantidade estão presentes e são válidos
                if (isset($item['id_estoque']) && isset($item['quantidade']) && $item['id_estoque'] > 0 && $item['quantidade'] > 0) {
                    $stmt = $pdo->prepare("INSERT INTO itensos (id_os, id_estoque, quantidade, preco_unitario, desconto, valor_total) VALUES (?, ?, ?, ?, ?, ?)");
                    $stmt->execute([
                        $id_os,
                        $item['id_estoque'],
                        $item['quantidade'],
                        floatval($item['preco_unitario'] ?? 0),
                        floatval($item['desconto'] ?? 0),
                        floatval($item['valor_total'] ?? 0)
                    ]);

                    // Buscar informações do produto para o log e verificação de tipo
                    $stmt = $pdo->prepare("SELECT nome_produto, tipo FROM estoque WHERE id = ?");
                    $stmt->execute([$item['id_estoque']]);
                    $produto_info = $stmt->fetch();

                    if ($produto_info) {
                        // Adicionar ao array para comparação
                        $itens_novos_completos[] = [
                            'nome_produto' => $produto_info['nome_produto'],
                            'quantidade' => $item['quantidade'],
                            'preco_unitario' => floatval($item['preco_unitario'] ?? 0),
                            'desconto' => floatval($item['desconto'] ?? 0),
                            'valor_total' => floatval($item['valor_total'] ?? 0),
                            'tipo' => $produto_info['tipo']
                        ];

                        // Atualizar estoque apenas para produtos/serviços
                        if ($produto_info['tipo'] === 'produto/serviço') {
                            $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade - ? WHERE id = ?");
                            $stmt->execute([$item['quantidade'], $item['id_estoque']]);
                        }
                    }
                }
            }

            // Gerar log das mudanças nos itens
            if (!empty($itens_antigos_completos) || !empty($itens_novos_completos)) {
                require_once '../log_helper.php';
                $logHelper = new LogHelper($pdo, $funcionario['id']);
                $diferencas_itens = $logHelper->compararProdutos($itens_antigos_completos, $itens_novos_completos);

                if (!empty($diferencas_itens)) {
                    $logHelper->registrarLogOS("Editou itens da OS ID #{$id_os}. Alterações: " . implode(", ", $diferencas_itens));
                }
            }
        }

        // Verificar se houve mudança de status e gerenciar estoque se necessário
        if (isset($input['status'])) {
            $novo_status = $input['status'];
            $status_anterior = $dados_anteriores['status'] ?? '';
            
            // Status que devolvem produtos ao estoque
            $status_devolucao = ['cancelada', 'devolucao_com_custo', 'devolucao_sem_custo', 'nao_apresentou_defeito', 'nao_aprovado_devolucao'];
            
            // Se mudou para um status de devolução e não estava antes
            if (in_array($novo_status, $status_devolucao) && !in_array($status_anterior, $status_devolucao)) {
                // Devolver produtos ao estoque
                $stmt = $pdo->prepare("
                    SELECT i.quantidade, e.nome_produto, e.tipo
                    FROM itensos i
                    JOIN estoque e ON i.id_estoque = e.id
                    WHERE i.id_os = ? AND e.tipo = 'produto/serviço'
                ");
                $stmt->execute([$id_os]);
                $itens_para_devolver = $stmt->fetchAll();

                $produtos_devolvidos = [];
                foreach ($itens_para_devolver as $item) {
                    $produtos_devolvidos[] = [
                        'nome_produto' => $item['nome_produto'],
                        'quantidade' => $item['quantidade']
                    ];
                }

                if (!empty($produtos_devolvidos)) {
                    // Usar o sistema de gerenciamento de estoque
                    $dados_gestao = [
                        'operacao' => 'devolver',
                        'produtos' => $produtos_devolvidos,
                        'id_os' => $id_os
                    ];
                    
                    // Simular requisição interna
                    $_SESSION['temp_user_id'] = $_SESSION['id'];
                    
                    // Chamar função de gerenciamento de estoque
                    $ch = curl_init();
                    curl_setopt($ch, CURLOPT_URL, $_SERVER['HTTP_HOST'] . '/backend/gerenciar_estoque_os.php');
                    curl_setopt($ch, CURLOPT_POST, true);
                    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($dados_gestao));
                    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                    curl_setopt($ch, CURLOPT_COOKIE, session_name() . '=' . session_id());
                    $response = curl_exec($ch);
                    curl_close($ch);
                }
            }
            // Se saiu de um status de devolução para um status normal
            elseif (!in_array($novo_status, $status_devolucao) && in_array($status_anterior, $status_devolucao)) {
                // Subtrair produtos do estoque novamente
                $stmt = $pdo->prepare("
                    SELECT i.quantidade, e.nome_produto, e.tipo
                    FROM itensos i
                    JOIN estoque e ON i.id_estoque = e.id
                    WHERE i.id_os = ? AND e.tipo = 'produto/serviço'
                ");
                $stmt->execute([$id_os]);
                $itens_para_subtrair = $stmt->fetchAll();

                $produtos_subtraidos = [];
                foreach ($itens_para_subtrair as $item) {
                    $produtos_subtraidos[] = [
                        'nome_produto' => $item['nome_produto'],
                        'quantidade' => $item['quantidade']
                    ];
                }

                if (!empty($produtos_subtraidos)) {
                    // Usar o sistema de gerenciamento de estoque
                    $dados_gestao = [
                        'operacao' => 'subtrair',
                        'produtos' => $produtos_subtraidos,
                        'id_os' => $id_os
                    ];
                    
                    // Chamar função de gerenciamento de estoque
                    $ch = curl_init();
                    curl_setopt($ch, CURLOPT_URL, $_SERVER['HTTP_HOST'] . '/backend/gerenciar_estoque_os.php');
                    curl_setopt($ch, CURLOPT_POST, true);
                    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($dados_gestao));
                    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                    curl_setopt($ch, CURLOPT_COOKIE, session_name() . '=' . session_id());
                    $response = curl_exec($ch);
                    curl_close($ch);
                }
            }
        }