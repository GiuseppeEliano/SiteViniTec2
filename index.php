<?php
require_once 'session_config.php';
session_start();

// Se o usuário já estiver logado, redireciona para o painel
if (isset($_SESSION['id']) && isset($_SESSION['email'])) {
    header('Location: painel.php');
    exit;
}
require_once 'config.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_once 'conexao.php';

    try {
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';

        $stmt = $pdo->prepare("SELECT * FROM cadastrofuncionario WHERE email = :email");
        $stmt->bindParam(':email', $email);
        $stmt->execute();
        $account = $stmt->fetch();

        // Renomeando a variável para $funcionario para consistência com a alteração
        $funcionario = $account; 

        if ($funcionario && password_verify($password, $funcionario['senha'])) {
            // Regenerar ID da sessão para segurança
            session_regenerate_id(true);
            
            $_SESSION['id'] = $funcionario['id'];
            $_SESSION['email'] = $funcionario['email'];
            $_SESSION['nome'] = $funcionario['nome'];
            $_SESSION['cargo'] = $funcionario['cargo'];
            $_SESSION['last_activity'] = time();

            // Criar cookie de lembrar login (30 dias)
            $remember_token = bin2hex(random_bytes(32));
            setcookie('remember_token', $remember_token, time() + (86400 * 30), '/', '', false, true);
            
            // Salvar token no banco (opcional para maior segurança)
            try {
                $stmt = $pdo->prepare("UPDATE cadastrofuncionario SET remember_token = ? WHERE id = ?");
                $stmt->execute([$remember_token, $funcionario['id']]);
            } catch (PDOException $e) {
                // Se falhar, continua sem o token
            }

            // Todos os funcionários têm acesso de administrador
            echo 'success#1';
            exit;
        } else {
            echo 'Nome de usuário ou senha inválidos.';
            exit;
        }
    } catch (PDOException $e) {
        echo 'Erro ao processar a solicitação: ' . $e->getMessage();
        exit;
    }
}
?>

<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - <?php echo getProjectName(); ?></title>
    <link rel="stylesheet" href="css/login.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <div class="container">
        <div class="logo">
            <img src="img/Logo (sem fundo).png" alt="Logo">
        </div>

        <h1>Bem-vindo</h1>

        <form id="loginForm">
            <div class="input-group">
                <input type="email" id="email" name="email" placeholder="E-mail" required>
                <i class="fas fa-envelope input-icon"></i>
            </div>

            <div class="input-group">
                <input type="password" id="password" name="password" placeholder="Senha" required>
                <i class="fas fa-lock input-icon"></i>
            </div>

            <button type="submit" class="login-button">Entrar</button>
        </form>

        <div class="links">
            <a href="forgot_pass.php">Esqueci minha senha</a>
        </div>
    </div>

    <script src="js/login.js"></script>
</body>
</html>