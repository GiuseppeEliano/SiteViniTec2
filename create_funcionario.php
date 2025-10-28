
<?php
require_once 'config.php';
require_once 'conexao.php';

try {
    // Verificar se já existe um funcionário
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM cadastrofuncionario');
    $stmt->execute();
    $funcionarioCount = $stmt->fetchColumn();
    
    if ($funcionarioCount == 0) {
        // Verificar se existe uma unidade
        $stmt = $pdo->prepare('SELECT id_unidade FROM unidades LIMIT 1');
        $stmt->execute();
        $unidade = $stmt->fetch();
        
        if (!$unidade) {
            echo "❌ Erro: Nenhuma unidade encontrada. Criando unidade padrão...<br>";
            
            // Criar unidade padrão
            $stmt = $pdo->prepare('INSERT INTO unidades (id_unidade, id_conta, nome_unidade, nome_empresa) VALUES (?, ?, ?, ?)');
            $stmt->execute([1, 1, 'Unidade Principal', getProjectName()]);
            
            echo "✅ Unidade padrão criada!<br>";
        }
        
        // Criar funcionário padrão
        $nome = 'Funcionário Teste';
        $cpfcnpj = '12345678900';
        $cargo = 'Técnico';
        $email = 'funcionario@' . strtolower(getProjectName()) . '.com';
        $senha = password_hash('funcionario123', PASSWORD_DEFAULT);
        $celular = '(11) 99999-9999';
        $telefone = '(11) 3333-3333';
        $id_unidade = 1;
        
        $stmt = $pdo->prepare('INSERT INTO cadastrofuncionario (id_unidade, nome, cpfcnpj, cargo, email, senha, celular, telefone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        
        if ($stmt->execute([$id_unidade, $nome, $cpfcnpj, $cargo, $email, $senha, $celular, $telefone])) {
            echo "✅ Funcionário criado com sucesso!<br>";
            echo "<strong>Nome:</strong> $nome<br>";
            echo "<strong>E-mail:</strong> $email<br>";
            echo "<strong>Senha:</strong> funcionario123<br>";
            echo "<strong>Cargo:</strong> $cargo<br>";
        } else {
            echo "❌ Erro ao criar funcionário.";
        }
    } else {
        echo "ℹ️ Já existem funcionários no sistema.<br>";
        
        // Mostrar funcionários existentes
        $stmt = $pdo->prepare('SELECT nome, email, cargo FROM cadastrofuncionario');
        $stmt->execute();
        $funcionarios = $stmt->fetchAll();
        
        echo "<h3>Funcionários existentes:</h3>";
        foreach ($funcionarios as $funcionario) {
            echo "<strong>Nome:</strong> {$funcionario['nome']}<br>";
            echo "<strong>E-mail:</strong> {$funcionario['email']}<br>";
            echo "<strong>Cargo:</strong> {$funcionario['cargo']}<br><br>";
        }
    }
    
} catch (PDOException $e) {
    echo "❌ Erro ao conectar com o banco de dados: " . $e->getMessage();
}
?>

<a href="index.php">← Voltar para o login</a>
