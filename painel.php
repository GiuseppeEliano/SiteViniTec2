<?php
require_once 'session_config.php';
session_start();

// Verificar se o usuário está logado
if (!isset($_SESSION['id']) || !isset($_SESSION['email'])) {
    // Tentar recuperar sessão via cookie de lembrar
    if (isset($_COOKIE['remember_token'])) {
        require_once 'conexao.php';
        try {
            $stmt = $pdo->prepare("SELECT * FROM cadastrofuncionario WHERE remember_token = ?");
            $stmt->execute([$_COOKIE['remember_token']]);
            $funcionario = $stmt->fetch();
            
            if ($funcionario) {
                // Restaurar sessão
                session_regenerate_id(true);
                $_SESSION['id'] = $funcionario['id'];
                $_SESSION['email'] = $funcionario['email'];
                $_SESSION['nome'] = $funcionario['nome'];
                $_SESSION['cargo'] = $funcionario['cargo'];
                $_SESSION['last_activity'] = time();
            } else {
                // Token inválido, limpar cookie
                setcookie('remember_token', '', time() - 3600, '/');
                header('Location: index.php');
                exit;
            }
        } catch (PDOException $e) {
            header('Location: index.php');
            exit;
        }
    } else {
        header('Location: index.php');
        exit;
    }
}

// Atualizar última atividade
$_SESSION['last_activity'] = time();
require_once 'config.php';
require_once 'conexao.php';

// Função para extrair iniciais do nome
function extrairIniciais($nome) {
    $palavras = explode(' ', trim($nome));
    $iniciais = '';

    if (count($palavras) >= 2) {
        // Se tem 2 ou mais palavras, pega primeira letra da primeira e primeira letra da última palavra
        $iniciais = strtoupper(substr($palavras[0], 0, 1) . substr(end($palavras), 0, 1));
    } else {
        // Se tem apenas uma palavra, pega apenas a primeira letra
        $iniciais = strtoupper(substr($palavras[0], 0, 1));
    }

    return $iniciais;
}

// Buscar nome do usuário logado
$nomeUsuario = '';
try {
    $stmt = $pdo->prepare("SELECT nome FROM cadastrofuncionario WHERE id = ?");
    $stmt->execute([$_SESSION['id']]);
    $funcionario = $stmt->fetch();

    if ($funcionario && !empty($funcionario['nome'])) {
        $nomeUsuario = $funcionario['nome'];
    } else {
        // Se não tem nome, usa o email como fallback
        $nomeUsuario = $_SESSION['email'];
    }
} catch (PDOException $e) {
    // Em caso de erro, usa o email como fallback
    $nomeUsuario = $_SESSION['email'];
}

$iniciaisUsuario = extrairIniciais($nomeUsuario);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="css/common.css">
    <link rel="stylesheet" href="css/admin_acess.css">

    <title>Painel do Administrador - <?php echo getProjectName(); ?></title>
    <script>
        // Carregar tema do usuário antes de renderizar a página
        async function carregarTemaUsuario() {
            try {
                const response = await fetch('backend/buscar_perfil_usuario.php');
                const data = await response.json();
                
                if (data.success && data.usuario.tema) {
                    const temaUsuario = data.usuario.tema;
                    let temaAplicar = 'light';
                    
                    // Converter tema do banco para valor aplicável
                    if (temaUsuario === 'escuro') {
                        temaAplicar = 'dark';
                    } else if (temaUsuario === 'auto') {
                        // Detectar preferência do sistema
                        const prefereDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                        temaAplicar = prefereDark ? 'dark' : 'light';
                    } else {
                        temaAplicar = 'light';
                    }
                    
                    // Aplicar tema
                    document.documentElement.setAttribute('data-theme', temaAplicar);
                    
                    // Salvar no localStorage para sincronização
                    localStorage.setItem('theme', temaAplicar);
                }
            } catch (error) {
                console.error('Erro ao carregar tema do usuário:', error);
                // Em caso de erro, usar tema padrão claro
                document.documentElement.setAttribute('data-theme', 'light');
            }
        }
        
        // Executar antes do DOM carregar completamente
        carregarTemaUsuario();
    </script>
</head>
<body>
    <div class="container">
        <header>
            <div class="header-content">
                <h1><?php echo getProjectName(); ?> - Painel Administrativo</h1>
                <div class="header-right">
                    <div class="user-profile">
                        <div class="profile-avatar"><?php echo $iniciaisUsuario; ?></div>
                        <span><?php echo htmlspecialchars($nomeUsuario); ?></span>
                        <div class="user-actions">
                            <button onclick="gerenciarPerfil()" class="btn-perfil">
                                <i class="fas fa-user"></i> Perfil
                            </button>
                            <a href="logout.php" class="btn-logout">Sair</a>
                        </div>
                    </div>
                    <button class="mobile-menu-toggle" onclick="toggleMobileMenu()">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </div>
        </header>

        <div class="mobile-overlay" onclick="toggleMobileMenu()"></div>

        <div class="main-content">
            <nav class="sidebar">
                <h2>Menu</h2>
                <div class="menu-option">
                    <span onclick="voltarHome()">Home</span>
                </div>
                <div class="menu-option">
                    <span onclick="toggleSubmenu('ordemServico')">Ordem de Serviço</span>
                    <div id="ordemServico" class="submenu">
                        <button onclick="cadastrarOrdemServico()">Cadastrar</button>
                        <button onclick="consultarOrdemServico()">Consultar</button>
                    </div>
                </div>
                <div class="menu-option">
                    <span onclick="toggleSubmenu('vendasProdutos')">Vendas e Produtos</span>
                    <div id="vendasProdutos" class="submenu">
                        <button onclick="cadastrarNovaVenda()">Nova Venda</button>
                        <button onclick="consultarVenda()">Consultar Venda</button>
                        <button onclick="gerenciarEstoque()">Estoque</button>
                    </div>
                </div>
                <div class="menu-option">
                    <span onclick="toggleSubmenu('usuarios')">Usuários</span>
                    <div id="usuarios" class="submenu">
                        <button onclick="cadastrarUsuario()">Cadastrar</button>
                        <button onclick="consultarUsuarios()">Consultar</button>
                    </div>
                </div>
                <div class="menu-option">
                    <span onclick="toggleSubmenu('unidades')">Unidades</span>
                    <div id="unidades" class="submenu">
                        <button onclick="gerenciarUnidades()">Gerenciar</button>
                    </div>
                </div>
                <div class="menu-option">
                    <span onclick="toggleSubmenu('financas')">Finanças</span>
                    <div id="financas" class="submenu">
                        <button onclick="gerenciarFinanceiro()">Gerir</button>
                    </div>
                </div>

                <div class="menu-option user-actions-menu">
                    <div class="menu-separator"></div>
                    <span onclick="toggleSubmenu('userActions')">Conta</span>
                    <div id="userActions" class="submenu">
                        <button onclick="gerenciarPerfil()">
                            <i class="fas fa-user"></i> Perfil
                        </button>
                        <button onclick="unidadeManager.showUnitModal()">
                            <i class="fas fa-building"></i> Selecionar Unidade
                        </button>
                        <button onclick="window.location.href='logout.php'" class="btn-logout-menu">
                            <i class="fas fa-sign-out-alt"></i> Sair
                        </button>
                    </div>

                </div>
            </nav>

            <div id="myModal" class="modal" style="display:none;">
                <div class="modal-content">
                    <div id="orcamentoDetailsForm">
                        <!-- Detalhes do orçamento serão preenchidos aqui -->
                    </div>
                </div>
            </div>

            <!-- Modal para mensagens gerais -->
            <div id="messageModal" class="modal" style="display:none;">
                <div class="modal-content">
                    <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                        <h2 id="modalTitle" style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;"></h2>
                        <span class="close" onclick="fecharModalMensagem()">&times;</span>
                    </div>
                    <div id="modalMessage" style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;"></div>
                    <div style="text-align: center;">
                        <button onclick="fecharModalMensagem()" style="padding: 0.75rem 2rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                    </div>
                </div>
            </div>

            <!-- Estrutura do modal -->
            <div id="modalAdicionarProduto" class="modal modal-adicionar-produto" style="display:none;">
                <div class="modal-content">
                    <div id="produtoForm"></div> <!-- Formulário do produto que será preenchido -->
                </div>
            </div>

            <main class="content-area" id="content-area">
                <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 60vh; text-align: center;">
                    <h2 style="margin-bottom: 1rem;">Visão Geral do Painel</h2>
                    <p style="font-size: 1.25rem; color: var(--text-secondary);">Bem-vindo ao painel administrativo de <?php echo getProjectName(); ?></p>
                </div>
            </main>
        </div>
    </div>

    <script src="js/config.js"></script>
    <script src="js/menu.js"></script>
    <script src="js/core.js"></script>
    <script src="js/vp.js"></script>
    <script src="js/os.js"></script>
    <script src="js/financas.js"></script>
    <script src="js/usuarios.js"></script>
    <script src="js/unidades.js"></script>
    <script src="js/perfil.js"></script>
    
    <script>
        // Sistema de roteamento baseado em hash
        function initRouter() {
            let isNavigating = false;
            
            function handleRoute() {
                const hash = window.location.hash.substring(1); // Remove o #
                if (!hash || isNavigating) return;
                
                const parts = hash.split('#');
                if (parts.length !== 2) return;
                
                const [section, action] = parts;
                
                // Prevenir execução duplicada durante navegação programática
                isNavigating = true;
                
                // Mapeamento das rotas
                const routes = {
                    'home': {
                        'dashboard': () => voltarHome()
                    },
                    'os': {
                        'cadastrar': () => cadastrarOrdemServico(),
                        'consultar': () => consultarOrdemServico()
                    },
                    'vp': {
                        'nova_venda': () => cadastrarNovaVenda(),
                        'consultar_venda': () => consultarVenda(),
                        'estoque': () => gerenciarEstoque()
                    },
                    'us': {
                        'cadastrar': () => cadastrarUsuario(),
                        'consultar': () => consultarUsuarios()
                    },
                    'uni': {
                        'gerenciar': () => gerenciarUnidades()
                    },
                    'fin': {
                        'gerir': () => gerenciarFinanceiro()
                    },
                    'ct': {
                        'perfil': () => gerenciarPerfil()
                    }
                };
                
                if (routes[section] && routes[section][action]) {
                    routes[section][action]();
                }
                
                // Permitir nova navegação após um pequeno delay
                setTimeout(() => {
                    isNavigating = false;
                }, 100);
            }
            
            // Escutar mudanças no hash apenas uma vez
            window.addEventListener('hashchange', handleRoute);
            
            // Executar rota inicial se houver hash na URL
            if (window.location.hash) {
                setTimeout(handleRoute, 100);
            }
        }
        
        // Inicializar roteador quando a página carregar
        document.addEventListener('DOMContentLoaded', initRouter);
    </script>
</body>
</html>