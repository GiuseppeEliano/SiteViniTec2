<?php
require_once __DIR__ . '/../conexao.php';

class NFEHelper {
    private $pdo;
    private $usuario_id;

    public function __construct($pdo, $usuario_id) {
        $this->pdo = $pdo;
        $this->usuario_id = $usuario_id;
    }

    /**
     * Emitir NF-e para uma venda
     */
    public function emitirNFEVenda($id_venda) {
        try {
            // Buscar dados da venda
            $stmt = $this->pdo->prepare("
                SELECT v.*, c.nome, c.email, c.celular, c.endereco, c.bairro, c.cidade, c.cep,
                       u.token, u.cnpj as cnpj_unidade, u.nome as nome_unidade
                FROM cadastrovendas v
                JOIN cadastrocliente c ON v.cpfcnpj = c.cpfcnpj
                JOIN unidades u ON v.id_unidade = u.id AND v.id_filial = u.id_filial
                WHERE v.id = ? AND v.status = 'pago_total'
            ");
            $stmt->execute([$id_venda]);
            $venda = $stmt->fetch();

            if (!$venda) {
                return ['success' => false, 'message' => 'Venda não encontrada ou não está paga'];
            }

            if (empty($venda['token'])) {
                return ['success' => false, 'message' => 'Token NF-e não configurado para esta unidade'];
            }

            // Buscar itens da venda
            $stmt = $this->pdo->prepare("SELECT * FROM itensvendas WHERE id_venda = ?");
            $stmt->execute([$id_venda]);
            $itens = $stmt->fetchAll();

            // Chamar API de NF-e
            return $this->chamarAPIEmissao($venda, $itens, 'venda');

        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erro ao processar NF-e: ' . $e->getMessage()];
        }
    }

    /**
     * Emitir NF-e para uma ordem de serviço
     */
    public function emitirNFEOrdemServico($id_os) {
        try {
            // Buscar dados da OS
            $stmt = $this->pdo->prepare("
                SELECT o.*, c.nome, c.email, c.celular, c.endereco, c.bairro, c.cidade, c.cep,
                       u.token, u.cnpj as cnpj_unidade, u.nome as nome_unidade
                FROM cadastroos o
                JOIN cadastrocliente c ON o.cpfcnpj = c.cpfcnpj
                JOIN unidades u ON o.id_unidade = u.id AND o.id_filial = u.id_filial
                WHERE o.id = ? AND o.status = 'concluido'
            ");
            $stmt->execute([$id_os]);
            $os = $stmt->fetch();

            if (!$os) {
                return ['success' => false, 'message' => 'Ordem de serviço não encontrada ou não está concluída'];
            }

            if (empty($os['token'])) {
                return ['success' => false, 'message' => 'Token NF-e não configurado para esta unidade'];
            }

            // Buscar itens da OS
            $stmt = $this->pdo->prepare("
                SELECT ios.quantidade, ios.preco_unitario, ios.desconto, ios.valor_total,
                       e.nome_produto
                FROM itensos ios
                JOIN estoque e ON ios.id_estoque = e.id
                WHERE ios.id_os = ?
            ");
            $stmt->execute([$id_os]);
            $itens_os = $stmt->fetchAll();

            // Se não houver itens específicos, criar item de serviço baseado na OS
            if (empty($itens_os)) {
                $valor_servico = $os['valor_total'] > 0 ? $os['valor_total'] : 100.00;
                $itens = [[
                    'nome_produto' => 'Serviço técnico - ' . $os['dispositivo'] . ' ' . $os['marca'] . ' ' . $os['modelo'],
                    'preco_unitario' => $valor_servico,
                    'quantidade' => 1,
                    'desconto' => 0,
                    'valor_total' => $valor_servico
                ]];
            } else {
                // Usar itens reais da OS
                $itens = [];
                foreach ($itens_os as $item) {
                    $itens[] = [
                        'nome_produto' => $item['nome_produto'],
                        'preco_unitario' => $item['preco_unitario'],
                        'quantidade' => $item['quantidade'],
                        'desconto' => $item['desconto'],
                        'valor_total' => $item['valor_total']
                    ];
                }
            }

            // Chamar API de NF-e
            return $this->chamarAPIEmissao($os, $itens, 'servico');

        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erro ao processar NF-e: ' . $e->getMessage()];
        }
    }

    /**
     * Chamar API de emissão (WebMania como exemplo)
     */
    private function chamarAPIEmissao($dados, $itens, $tipo) {
        try {
            $url = 'https://webmaniabr.com/api/1/nfe/emissao/';

            // Preparar dados dos produtos/serviços
            $pedido = [];
            foreach ($itens as $item) {
                $pedido[] = [
                    'codigo' => $item['nome_produto'],
                    'descricao' => $item['nome_produto'],
                    'ncm' => $tipo === 'servico' ? '' : '00000000', // NCM padrão
                    'cfop' => $tipo === 'servico' ? '5933' : '5102', // CFOP para serviço ou venda
                    'unidade_comercial' => 'UN',
                    'quantidade_comercial' => $item['quantidade'],
                    'valor_unitario_comercial' => number_format($item['preco_unitario'], 2, '.', ''),
                    'valor_bruto_produtos' => number_format($item['valor_total'], 2, '.', ''),
                    'unidade_tributavel' => 'UN',
                    'quantidade_tributavel' => $item['quantidade'],
                    'valor_unitario_tributavel' => number_format($item['preco_unitario'], 2, '.', ''),
                    'origem' => '0',
                    'ICMS' => [
                        'situacao_tributaria' => '102',
                        'aliquota' => '0.00'
                    ]
                ];
            }

            $dados_nfe = [
                'token' => $dados['token'],
                'natureza_operacao' => $tipo === 'servico' ? 'Prestação de serviços' : 'Venda',
                'modelo' => '55', // NF-e
                'serie' => '1',
                'numero_nfe' => '', // Auto incremento
                'data_emissao' => date('Y-m-d'),
                'data_entrada_saida' => date('Y-m-d'),
                'tipo_documento' => '1', // Saída
                'finalidade_emissao' => '1', // Normal
                'consumidor_final' => '1',
                'presenca_comprador' => '9', // Operação não presencial

                // Dados do destinatário
                'destinatario' => [
                    'cpf_cnpj' => preg_replace('/[^0-9]/', '', $dados['cpfcnpj']),
                    'razao_social' => $dados['nome'],
                    'endereco' => $dados['endereco'],
                    'bairro' => $dados['bairro'],
                    'cidade' => $dados['cidade'],
                    'uf' => 'BA',
                    'cep' => preg_replace('/[^0-9]/', '', $dados['cep']),
                    'telefone' => preg_replace('/[^0-9]/', '', $dados['celular']),
                    'email' => $dados['email']
                ],

                'pedido' => $pedido
            ];

            // Fazer requisição cURL
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($dados_nfe));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json'
            ]);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_TIMEOUT, 60);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($response === false) {
                return ['success' => false, 'message' => 'Erro de conexão com a API'];
            }

            $resultado = json_decode($response, true);

            if ($httpCode === 200 && isset($resultado['status']) && $resultado['status'] === 'success') {
                // Registrar log de sucesso
                require_once 'log_helper.php';
                $logHelper = new LogHelper($this->pdo, $this->usuario_id);
                $logHelper->registrarLog("NF-e emitida com sucesso para " . ($tipo === 'servico' ? "OS #{$dados['id_os']}" : "venda #{$dados['id']}") . " - Número: " . ($resultado['nfe']['numero'] ?? 'N/A'));

                return [
                    'success' => true, 
                    'message' => 'NF-e emitida com sucesso',
                    'dados' => $resultado
                ];
            } else {
                // Registrar log de erro
                require_once 'log_helper.php';
                $logHelper = new LogHelper($this->pdo, $this->usuario_id);
                $logHelper->registrarLog("Erro ao emitir NF-e para " . ($tipo === 'servico' ? "OS #{$dados['id_os']}" : "venda #{$dados['id']}") . " - Erro: " . ($resultado['message'] ?? 'Erro desconhecido'));

                return [
                    'success' => false, 
                    'message' => 'Erro na API: ' . ($resultado['message'] ?? 'Erro desconhecido')
                ];
            }

        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erro interno: ' . $e->getMessage()];
        }
    }

    /**
     * Buscar vendas elegíveis para NF-e (status pago_total há mais de 24h)
     */
    public function buscarVendasElegiveis() {
        $stmt = $this->pdo->prepare("
            SELECT v.id, v.valor_total, c.nome, u.nome as nome_unidade
            FROM cadastrovendas v
            JOIN cadastrocliente c ON v.cpfcnpj = c.cpfcnpj
            JOIN unidades u ON v.id_unidade = u.id AND v.id_filial = u.id_filial
            WHERE v.status = 'pago_total' 
                AND v.data <= NOW() - INTERVAL '24 hours'
                AND u.token IS NOT NULL 
                AND u.token != ''
            ORDER BY v.data ASC
        ");
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Buscar OS elegíveis para NF-e (status concluido há mais de 24h)
     */
    public function buscarOSElegiveis() {
        $stmt = $this->pdo->prepare("
            SELECT o.id_os, o.dispositivo, o.marca, o.modelo, c.nome, u.nome as nome_unidade
            FROM cadastroos o
            JOIN cadastrocliente c ON o.cpfcnpj = c.cpfcnpj
            JOIN unidades u ON o.id_unidade = u.id AND o.id_filial = u.id_filial
            WHERE o.status = 'concluido' 
                AND o.data <= NOW() - INTERVAL '24 hours'
                AND u.token IS NOT NULL 
                AND u.token != ''
            ORDER BY o.data ASC
        ");
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
?>