<?php
session_start();

// Limpar remember token do banco se existir
if (isset($_SESSION['id']) && isset($_COOKIE['remember_token'])) {
    require_once 'conexao.php';
    try {
        $stmt = $pdo->prepare("UPDATE cadastrofuncionario SET remember_token = NULL WHERE id = ?");
        $stmt->execute([$_SESSION['id']]);
    } catch (PDOException $e) {
        // Continua mesmo se falhar
    }
}

// Destruir todas as variáveis de sessão
$_SESSION = array();

// Limpar cookie de lembrar
if (isset($_COOKIE['remember_token'])) {
    setcookie('remember_token', '', time() - 3600, '/', '', false, true);
}

// Se existe um cookie de sessão, destruí-lo também
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

// Finalmente, destruir a sessão
session_destroy();

// Redirecionar para a página de login
header('Location: index.php');
exit;
?>
