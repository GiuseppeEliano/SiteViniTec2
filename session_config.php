<?php
// Configurações de sessão persistente
// Este arquivo deve ser incluído ANTES de session_start()

// Verificar se a sessão já não está ativa
if (session_status() === PHP_SESSION_NONE) {
    // Configurar parâmetros da sessão antes de iniciar
    ini_set('session.cookie_lifetime', 0); // Cookie válido até o navegador ser fechado
    ini_set('session.gc_maxlifetime', 86400 * 30); // 30 dias no servidor
    ini_set('session.cookie_httponly', 1); // Segurança: apenas HTTP
    ini_set('session.cookie_secure', 0); // Para desenvolvimento local
    ini_set('session.use_strict_mode', 1); // Segurança adicional
}
?>
