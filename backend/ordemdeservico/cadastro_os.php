<?php
session_start();
require_once '../../conexao.php';

// Função para validar CPF
function validarCPF($cpf) {
    $cpf = preg_replace('/[^0-9]/', '', $cpf);
    if (strlen($cpf) != 11 || preg_match('/(\d)\1{10}/', $cpf)) {
        return false;
    }

    for ($t = 9; $t < 11; $t++) {
        for ($d = 0, $c = 0; $c < $t; $c++) {
            $d += $cpf[$c] * (($t + 1) - $c);
        }
        $d = ((10 * $d) % 11) % 10;
        if ($cpf[$c] != $d) {
            return false;
        }
    }
    return true;
}

// Função para validar CNPJ
function validarCNPJ($cnpj) {
    $cnpj = preg_replace('/[^0-9]/', '', $cnpj);
    if (strlen($cnpj) != 14 || preg_match('/(\d)\1{13}/', $cnpj)) {
        return false;
    }

    $tamanho = strlen($cnpj) - 2;
    $numeros = substr($cnpj, 0, $tamanho);
    $digitos = substr($cnpj, $tamanho);
    $soma = 0;
    $pos = $tamanho - 7;

    for ($i = $tamanho; $i >= 1; $i--) {
        $soma += $numeros[$tamanho - $i] * $pos--;
        if ($pos < 2) $pos = 9;
    }

    $resultado = $soma % 11 < 2 ? 0 : 11 - $soma % 11;
    if ($resultado != $digitos[0]) return false;

    $tamanho = $tamanho + 1;
    $numeros = substr($cnpj, 0, $tamanho);
    $soma = 0;
    $pos = $tamanho - 7;

    for ($i = $tamanho; $i >= 1; $i--) {
        $soma += $numeros[$tamanho - $i] * $pos--;
        if ($pos < 2) $pos = 9;
    }

    $resultado = $soma % 11 < 2 ? 0 : 11 - $soma % 11;
    if ($resultado != $digitos[1]) return false;

    return true;
}

// Função para validar email
function validarEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Função para validar celular
function validarCelular($celular) {
    $celular = preg_replace('/[^0-9]/', '', $celular);
    return preg_match('/^[0-9]{10,11}$/', $celular);
}

// Função para validar CEP
function validarCEP($cep) {
    $cep = preg_replace('/[^0-9]/', '', $cep);
    return preg_match('/^[0-9]{8}$/', $cep);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Capturar e sanitizar dados
        $nome = trim($_POST['nome'] ?? '');
        $cpfcnpj = trim($_POST['cpfcnpj'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $celular = preg_replace('/[^0-9]/', '', $_POST['celular'] ?? '');
        $cep = preg_replace('/[^0-9]/', '', $_POST['cep'] ?? '');
        $cidade = trim($_POST['cidade'] ?? '');
        $endereco = trim($_POST['endereco'] ?? '');
        $bairro = trim($_POST['bairro'] ?? '');
        $tipoAparelho = trim($_POST['tipoAparelho'] ?? '');
        $marca = trim($_POST['marca'] ?? '');
        $modelo = trim($_POST['modelo'] ?? '');
        $detalhes = trim($_POST['detalhes'] ?? '');
        $cor = trim($_POST['cor'] ?? '');
        $serie = trim($_POST['serie'] ?? '');
        $imei = trim($_POST['imei'] ?? '');
        $fonte = trim($_POST['fonte'] ?? '');
        $bateria = trim($_POST['bateria'] ?? '');
        $observacao = trim($_POST['observacao'] ?? '');
        $pin = trim($_POST['pin'] ?? '');

        // Validações obrigatórias
        if (empty($nome) || empty($cpfcnpj) || empty($email) || empty($celular) || 
            empty($cep) || empty($cidade) || empty($endereco) || empty($bairro) || empty($tipoAparelho)) {
            echo 'Todos os campos obrigatórios devem ser preenchidos.';
            exit;
        }

        // Validar CPF ou CNPJ
        if (!validarCPF($cpfcnpj) && !validarCNPJ($cpfcnpj)) {
            //echo 'CPF ou CNPJ inválido.';
            //exit;
        }

        // Validar email
        if (!validarEmail($email)) {
            echo 'E-mail inválido.';
            exit;
        }

        // Validar celular
        if (!validarCelular($celular)) {
            echo 'Número de celular inválido.';
            exit;
        }

        // Validar CEP
        if (!validarCEP($cep)) {
            echo 'CEP inválido.';
            exit;
        }

        // Verificar campos específicos do aparelho
        if (($tipoAparelho === 'celular' || $tipoAparelho === 'notebook') && 
            (empty($marca) || empty($modelo) || empty($detalhes))) {
            echo 'Preencha todas as informações do aparelho.';
            exit;
        }

        // Verificar campos obrigatórios de fonte e bateria para notebook
        if ($tipoAparelho === 'notebook') {
            if (empty($fonte)) {
                echo 'Por favor, selecione se está sendo enviado com Fonte de Carregamento.';
                exit;
            }
            if (empty($bateria)) {
                echo 'Por favor, selecione se está sendo enviado com Bateria.';
                exit;
            }
        }

        // Verificar se o cliente existe
        $stmt = $pdo->prepare("SELECT cpfcnpj FROM cadastrocliente WHERE cpfcnpj = ?");
        $stmt->execute([$cpfcnpj]);

        if (!$stmt->fetch()) {
            // Inserir cliente se não existir
            $senhaTemp = password_hash('123456', PASSWORD_DEFAULT);
            $stmtCliente = $pdo->prepare("INSERT INTO cadastrocliente (nome, cpfcnpj, email, senha, celular, cep, cidade, endereco, bairro) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmtCliente->execute([$nome, $cpfcnpj, $email, $senhaTemp, $celular, $cep, $cidade, $endereco, $bairro]);
        } else {
            // Cliente existe, atualizar dados
            $stmtCliente = $pdo->prepare("UPDATE cadastrocliente SET nome = ?, email = ?, celular = ?, cep = ?, cidade = ?, endereco = ?, bairro = ? WHERE cpfcnpj = ?");
            $stmtCliente->execute([$nome, $email, $celular, $cep, $cidade, $endereco, $bairro, $cpfcnpj]);
        }

        // Gerar ID da OS sequencial por unidade
        $dataAtual = date('Y-m-d H:i:s');

        // Verificar se há sessão ativa
        if (!isset($_SESSION['id'])) {
            echo 'Usuário não autenticado';
            exit;
        }

        // Buscar informações do funcionário logado
        $stmt = $pdo->prepare("SELECT id, id_filial, id_unidade FROM cadastrofuncionario WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
        $funcionario = $stmt->fetch();

        if (!$funcionario) {
            echo 'Funcionário não encontrado';
            exit;
        }

        $usuario_id = $funcionario['id'];
        $id_filial = $funcionario['id_filial'];
        $unidade_id = $funcionario['id_unidade'];

        // Buscar o próximo id_os para a unidade
        $stmt = $pdo->prepare("SELECT COALESCE(MAX(id_os), 0) + 1 as proximo_id_os FROM cadastroos WHERE id_filial = ? AND id_unidade = ?");
        $stmt->execute([$id_filial, $unidade_id]);
        $resultado_id = $stmt->fetch();
        $id_os = $resultado_id['proximo_id_os'];

        // Processar upload de fotos
        $nomesArquivos = '';

        // Debug: verificar se arquivos foram enviados
        error_log("DEBUG - FILES: " . print_r($_FILES, true));

        if (isset($_FILES['arquivos'])) {
            // Criar pasta fotos se não existir
            $pastaFotos = 'fotos/';
            if (!is_dir($pastaFotos)) {
                mkdir($pastaFotos, 0755, true);
                error_log("DEBUG - Pasta fotos criada");
            }

            $arquivosSalvos = [];
            $timestamp = date('YmdHis');

            // Verificar se é um array ou um único arquivo
            if (is_array($_FILES['arquivos']['name'])) {
                // Múltiplos arquivos
                foreach ($_FILES['arquivos']['tmp_name'] as $key => $tmpName) {
                    if (!empty($tmpName) && is_uploaded_file($tmpName)) {
                        $nomeOriginal = $_FILES['arquivos']['name'][$key];
                        $extensao = strtolower(pathinfo($nomeOriginal, PATHINFO_EXTENSION));

                        // Validar extensões permitidas
                        $extensoesPermitidas = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
                        if (!in_array($extensao, $extensoesPermitidas)) {
                            error_log("DEBUG - Extensão não permitida: " . $extensao);
                            echo 'Formato de arquivo não permitido. Use: JPG, JPEG, PNG, GIF ou WEBP.';
                            exit;
                        }

                        // Gerar nome único para o arquivo
                        $nomeArquivo = $timestamp . '_' . $key . '.' . $extensao;
                        $caminhoCompleto = $pastaFotos . $nomeArquivo;

                        // Mover arquivo para a pasta
                        if (move_uploaded_file($tmpName, $caminhoCompleto)) {
                            $arquivosSalvos[] = $nomeArquivo;
                            error_log("DEBUG - Arquivo salvo: " . $caminhoCompleto);
                        } else {
                            error_log("DEBUG - Falha ao mover arquivo: " . $tmpName);
                        }
                    }
                }
            } else {
                // Arquivo único
                if (!empty($_FILES['arquivos']['tmp_name']) && is_uploaded_file($_FILES['arquivos']['tmp_name'])) {
                    $nomeOriginal = $_FILES['arquivos']['name'];
                    $extensao = strtolower(pathinfo($nomeOriginal, PATHINFO_EXTENSION));

                    // Validar extensões permitidas
                    $extensoesPermitidas = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
                    if (!in_array($extensao, $extensoesPermitidas)) {
                        error_log("DEBUG - Extensão não permitida: " . $extensao);
                        echo 'Formato de arquivo não permitido. Use: JPG, JPEG, PNG, GIF ou WEBP.';
                        exit;
                    }

                    // Gerar nome único para o arquivo
                    $nomeArquivo = $timestamp . '_0.' . $extensao;
                    $caminhoCompleto = $pastaFotos . $nomeArquivo;

                    // Mover arquivo para a pasta
                    if (move_uploaded_file($_FILES['arquivos']['tmp_name'], $caminhoCompleto)) {
                        $arquivosSalvos[] = $nomeArquivo;
                        error_log("DEBUG - Arquivo único salvo: " . $caminhoCompleto);
                    } else {
                        error_log("DEBUG - Falha ao mover arquivo único: " . $_FILES['arquivos']['tmp_name']);
                    }
                }
            }

            // Juntar nomes dos arquivos salvos
            $nomesArquivos = implode(',', $arquivosSalvos);
            error_log("DEBUG - Nomes dos arquivos salvos: " . $nomesArquivos);
        }

        // Mapear valores de aparelho_liga
        $aparelhoLigaMap = [
            'sim' => 'sim',
            'nao' => 'não', 
            'não' => 'não'
        ];
        $aparelhoLiga = isset($_POST['aparelho_liga']) ? ($aparelhoLigaMap[$_POST['aparelho_liga']] ?? 'sim') : 'sim';

        // Mapear valores de fonte
        $fonteMap = [
            'sim' => 'sim',
            'nao' => 'não',
            'não' => 'não'
        ];
        $fonteEnviada = !empty($fonte) ? ($fonteMap[$fonte] ?? 'não') : 'não';

        // Mapear valores de bateria
        $bateriaMap = [
            'sim' => 'sim', 
            'nao' => 'não',
            'não' => 'não'
        ];
        $bateriaEnviada = !empty($bateria) ? ($bateriaMap[$bateria] ?? 'não') : 'não';

        // Preparar defeito (apenas o defeito, sem fonte e bateria)
        $defeito = $detalhes;

        // Preparar dados de pagamento
        $pago = $_POST['pago'] ?? 'a_decidir';
        $metodo_pagamento = $_POST['metodo_pagamento'] ?? null;
        $parcelas = intval($_POST['parcelas'] ?? 1);
        $valor_total = floatval($_POST['valor_total'] ?? 0);
        $valor_pago = floatval($_POST['valor_pago'] ?? 0);
        $valor_restante = $valor_total - $valor_pago;
        $status = $_POST['status'] ?? 'pendente';

        // Inserir dados na tabela cadastroos
        $stmt = $pdo->prepare("INSERT INTO cadastroos (
            id_os, id_filial, id_unidade, cpfcnpj, dispositivo, 
            marca, modelo, cor, pin, serial, imei, aparelho_liga, fonte, bateria,
            status, defeito, fotos, diagnostico, observacao, data, usuario,
            pago, metodo_pagamento, parcelas, valor_total, valor_pago, valor_restante
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )");

        $stmt->execute([
            $id_os,
            $id_filial,
            $unidade_id,
            $cpfcnpj,
            $tipoAparelho,
            $marca,
            $modelo,
            $cor,
            $pin, // PIN do formulário
            $serie,
            $imei,
            $aparelhoLiga,
            $fonteEnviada,
            $bateriaEnviada,
            $status,
            $defeito,
            $nomesArquivos, // Nomes dos arquivos de fotos
            '', // Diagnóstico vazio
            $observacao, // Observação correta
            $dataAtual,
            $usuario_id,
            $pago,
            $metodo_pagamento,
            $parcelas,
            $valor_total,
            $valor_pago,
            $valor_restante
        ]);

        $id_os_inserida = $pdo->lastInsertId();

        // Inserir itens se existirem
        if (isset($_POST['itens']) && !empty($_POST['itens'])) {
            $itens = json_decode($_POST['itens'], true);
            if (is_array($itens)) {
                foreach ($itens as $item) {
                    // Validar dados do item antes de inserir
                    if (!isset($item['id_estoque']) || !isset($item['quantidade']) || !isset($item['preco_unitario'])) {
                        echo 'Dados de item inválidos.';
                        exit;
                    }

                    $id_estoque_referencia = intval($item['id_estoque']);
                    $quantidade = intval($item['quantidade']);
                    $preco_unitario = floatval($item['preco_unitario']);
                    $desconto = isset($item['desconto']) ? floatval($item['desconto']) : 0;
                    $valor_total_item = ($preco_unitario * $quantidade) - $desconto;

                    // Buscar o ID correto (chave primária) baseado no id_estoque
                    $stmt = $pdo->prepare("SELECT id, tipo, quantidade as estoque_disponivel FROM estoque WHERE id_estoque = ? AND id_filial = ? AND id_unidade = ?");
                    $stmt->execute([$id_estoque_referencia, $id_filial, $unidade_id]);
                    $produto_info = $stmt->fetch();
                    
                    if (!$produto_info) {
                        echo 'Produto não encontrado no estoque.';
                        exit;
                    }
                    
                    $id_estoque = $produto_info['id']; // Usar o ID correto (chave primária)

                    // Verificar informações do produto no estoque
                    $stmt = $pdo->prepare("SELECT tipo, quantidade as estoque_disponivel FROM estoque WHERE id = ? AND id_filial = ? AND id_unidade = ?");
                    $stmt->execute([$id_estoque, $id_filial, $unidade_id]);
                    $produto_estoque = $produto_info; // Usar os dados já buscados

                    // Verificar estoque disponível para produtos/serviços
                    if ($produto_estoque && $produto_estoque['tipo'] === 'produto/serviço') {
                        $estoque_disponivel = $produto_estoque['estoque_disponivel'] ?? 0;
                        if ($estoque_disponivel < $quantidade) {
                            echo 'Estoque insuficiente para um dos produtos selecionados.';
                            exit;
                        }
                    }

                    $stmt = $pdo->prepare("INSERT INTO itensos (id_os, id_estoque, quantidade, preco_unitario, desconto, valor_total) VALUES (?, ?, ?, ?, ?, ?)");
                    $stmt->execute([
                        $id_os_inserida,
                        $id_estoque,
                        $quantidade,
                        $preco_unitario,
                        $desconto,
                        $valor_total_item
                    ]);

                    // Atualizar estoque apenas para produtos/serviços
                    if ($produto_estoque && $produto_estoque['tipo'] === 'produto/serviço') {
                        $stmt = $pdo->prepare("UPDATE estoque SET quantidade = quantidade - ? WHERE id = ?");
                        $stmt->execute([$quantidade, $id_estoque]);
                    }
                }
            }
        }

        // Registrar log da criação da OS
        require_once '../log_helper.php';
        $logHelper = new LogHelper($pdo, $usuario_id);
        $logHelper->registrarLogOS("Criou ordem de serviço ID #{$id_os_inserida} para cliente {$nome} - Dispositivo: {$tipoAparelho} {$marca} {$modelo}");

        echo 'success';

    } catch (PDOException $e) {
        error_log("Erro no cadastro OS: " . $e->getMessage());
        echo 'Erro interno do servidor. Tente novamente mais tarde.'.$e;
    } catch (Exception $e) {
        error_log("Erro geral: " . $e->getMessage());
        echo 'Erro inesperado. Tente novamente.';
    }
} else {
    echo 'Método de requisição inválido.';
}
?>