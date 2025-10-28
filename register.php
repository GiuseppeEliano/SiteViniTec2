<?php
require_once 'config.php';
require_once 'conexao.php';

try {
    $pdo = new PDO("mysql:host=$servername;dbname=$database;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Captura os dados enviados
        $nome = $_POST['nome'] ?? '';
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        $celular = $_POST['celular'] ?? '';
        $cpfcnpj = $_POST['cpfcnpj'] ?? '';

        if (empty($nome) || empty($email) || empty($password) || empty($celular) || empty($cpfcnpj)) {
            echo 'Todos os campos são obrigatórios.';
            exit;
        }
		
		if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
			echo "E-mail inválido.";
			exit;
		}

        $stmt = $pdo->prepare('SELECT COUNT(*) FROM cadastrousuario WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetchColumn() > 0) {
            echo 'O e-mail já está registrado.';
            exit;
        }

        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare('INSERT INTO cadastrousuario (
			id, 
			nome, 
			cpfcnpj, 
			email, 
			senha
		) VALUES (
			null,
			?,
			?,
			?,
			?
		)');
        if ($stmt->execute(
				[$nome, 
				$cpfcnpj, 
				$email, 
				$hashedPassword]
			)) {
            echo 'success';
        } else {
            echo 'Erro ao cadastrar usuário.';
        }
    } else {
        echo 'Método de solicitação inválido.';
    }
} catch (PDOException $e) {
    echo 'Erro ao conectar com o banco de dados: ' . $e->getMessage();
}
?>