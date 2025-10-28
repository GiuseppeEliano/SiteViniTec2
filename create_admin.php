
<?php
require_once 'config.php';
require_once 'conexao.php';

try {
    // Verificar se já existe um usuário administrador
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM cadastrousuario WHERE cargo = 4');
    $stmt->execute();
    $adminCount = $stmt->fetchColumn();
    
    if ($adminCount == 0) {
        // Criar usuário administrador padrão
        $nome = 'Administrador';
        $cpfcnpj = '00000000000';
        $email = 'admin@' . strtolower(getProjectName()) . '.com';
        $senha = password_hash('admin123', PASSWORD_DEFAULT);
        $cargo = 4; // Cargo de administrador
        
        $stmt = $pdo->prepare('INSERT INTO cadastrousuario (nome, cpfcnpj, email, senha, cargo) VALUES (?, ?, ?, ?, ?)');
        
        if ($stmt->execute([$nome, $cpfcnpj, $email, $senha, $cargo])) {
            echo "✅ Usuário administrador criado com sucesso!<br>";
            echo "<strong>E-mail:</strong> admin@vinitec.com<br>";
            echo "<strong>Senha:</strong> admin123<br>";
            echo "<strong>Cargo:</strong> Administrador (nível 4)<br>";
        } else {
            echo "❌ Erro ao criar usuário administrador.";
        }
    } else {
        echo "ℹ️ Já existe um usuário administrador no sistema.<br>";
        
        // Mostrar informações dos administradores existentes
        $stmt = $pdo->prepare('SELECT nome, email, cargo FROM cadastrousuario WHERE cargo = 4');
        $stmt->execute();
        $admins = $stmt->fetchAll();
        
        echo "<h3>Administradores existentes:</h3>";
        foreach ($admins as $admin) {
            echo "<strong>Nome:</strong> {$admin['nome']}<br>";
            echo "<strong>E-mail:</strong> {$admin['email']}<br>";
            echo "<strong>Cargo:</strong> {$admin['cargo']}<br><br>";
        }
    }
    
} catch (PDOException $e) {
    echo "❌ Erro ao conectar com o banco de dados: " . $e->getMessage();
}
?>

<a href="index.php">← Voltar para o login</a>
