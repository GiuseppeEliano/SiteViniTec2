<?php
require_once __DIR__ . '/../conexao.php';

class LogHelper {
    private $pdo;
    private $usuario_id;
    
    public function __construct($pdo, $usuario_id) {
        $this->pdo = $pdo;
        $this->usuario_id = $usuario_id;
    }
    
    /**
     * Registra um log simples no sistema
     */
    public function registrarLog($acao, $secao = 'Sistema') {
        try {
            $stmt = $this->pdo->prepare("INSERT INTO logs (log_acao, secao, usuario, data) VALUES (?, ?, ?, NOW())");
            $stmt->execute([$acao, $secao, $this->usuario_id]);
        } catch (PDOException $e) {
            error_log("Erro ao registrar log: " . $e->getMessage());
        }
    }
    
    /**
     * Registra log de ordem de serviço
     */
    public function registrarLogOS($acao) {
        $this->registrarLog($acao, 'Ordem de Serviço');
    }
    
    /**
     * Registra log de vendas
     */
    public function registrarLogVenda($acao) {
        $this->registrarLog($acao, 'Vendas e Produtos');
    }
    
    /**
     * Registra log de estoque
     */
    public function registrarLogEstoque($acao) {
        $this->registrarLog($acao, 'Estoque');
    }
    
    /**
     * Registra log de usuários
     */
    public function registrarLogUsuario($acao) {
        $this->registrarLog($acao, 'Usuários');
    }
    
    /**
     * Registra log de unidades
     */
    public function registrarLogUnidade($acao) {
        $this->registrarLog($acao, 'Unidades');
    }
    
    /**
     * Compara dois arrays e retorna as diferenças formatadas
     */
    public function compararArrays($dados_antigos, $dados_novos, $campos_excluir = []) {
        $diferencas = [];
        
        // Verificar campos alterados
        foreach ($dados_novos as $campo => $valor_novo) {
            if (in_array($campo, $campos_excluir)) continue;
            
            $valor_antigo = $dados_antigos[$campo] ?? null;
            
            if ($valor_antigo != $valor_novo) {
                $diferencas[] = "{$campo} ({$valor_antigo} → {$valor_novo})";
            }
        }
        
        return $diferencas;
    }
    
    /**
     * Formata uma ação de edição com as diferenças
     */
    public function registrarEdicao($tipo, $id, $dados_antigos, $dados_novos, $campos_excluir = [], $secao = 'Sistema') {
        $diferencas = $this->compararArrays($dados_antigos, $dados_novos, $campos_excluir);
        
        if (!empty($diferencas)) {
            $acao = "Editou {$tipo} ID #{$id}. Alterações: " . implode(", ", $diferencas);
            $this->registrarLog($acao, $secao);
        }
    }
    
    /**
     * Formata diferenças de produtos/itens para logs de venda
     */
    public function compararProdutos($produtos_antigos, $produtos_novos) {
        $diferencas = [];
        
        // Converter arrays para facilitar comparação
        $antigos_map = [];
        foreach ($produtos_antigos as $produto) {
            $antigos_map[$produto['nome_produto']] = $produto;
        }
        
        $novos_map = [];
        foreach ($produtos_novos as $produto) {
            $novos_map[$produto['nome_produto']] = $produto;
        }
        
        // Verificar produtos removidos
        foreach ($antigos_map as $nome => $produto) {
            if (!isset($novos_map[$nome])) {
                $diferencas[] = "Removido produto: {$nome}";
            }
        }
        
        // Verificar produtos adicionados e alterados
        foreach ($novos_map as $nome => $produto_novo) {
            if (!isset($antigos_map[$nome])) {
                $diferencas[] = "Adicionado produto: {$nome} (Qtd: {$produto_novo['quantidade']}, Preço: R$ {$produto_novo['preco_unitario']})";
            } else {
                $produto_antigo = $antigos_map[$nome];
                $mudancas_produto = [];
                
                if ($produto_antigo['quantidade'] != $produto_novo['quantidade']) {
                    $mudancas_produto[] = "Qtd ({$produto_antigo['quantidade']} → {$produto_novo['quantidade']})";
                }
                
                if ($produto_antigo['preco_unitario'] != $produto_novo['preco_unitario']) {
                    $mudancas_produto[] = "Preço (R$ {$produto_antigo['preco_unitario']} → R$ {$produto_novo['preco_unitario']})";
                }
                
                if ($produto_antigo['desconto'] != $produto_novo['desconto']) {
                    $mudancas_produto[] = "Desconto (R$ {$produto_antigo['desconto']} → R$ {$produto_novo['desconto']})";
                }
                
                if (!empty($mudancas_produto)) {
                    $diferencas[] = "Alterado produto {$nome}: " . implode(", ", $mudancas_produto);
                }
            }
        }
        
        return $diferencas;
    }
}
?>

