<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="css/login.css"> <!-- Você pode usar um CSS comum aqui -->
    <title>Esqueci a Senha - <?php require_once 'config.php'; echo getProjectName(); ?></title>
</head>
<body>
    <div class="container">
        <h1>Esqueci minha Senha</h1>
        <form id="forgotPasswordForm">
            <div class="input-group">
                <label for="email">Digite seu e-mail:</label>
                <input type="email" id="email" required>
            </div>
            <button type="submit">Enviar Link</button>
        </form>
        <div class="links">
            <a href="index.php">Voltar ao Login</a>
        </div>
    </div>

    <script src="js/forgot_pass.js"></script>
</body>
</html>