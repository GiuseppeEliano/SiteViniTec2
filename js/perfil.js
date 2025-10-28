// Funcionalidades do perfil do usuário

window.gerenciarPerfil = function() {
    // Atualizar URL
    window.location.hash = '#ct#perfil';
    
    const contentArea = document.getElementById('content-area');

    contentArea.innerHTML = `
        <h2>Meu Perfil</h2>
        <div class="form-container">
            <div class="form-section">
                <h3>Dados da Conta</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="perfil-nome">Nome:</label>
                        <input type="text" id="perfil-nome" readonly>
                    </div>
                    <div class="form-group">
                        <label for="perfil-email">Email:</label>
                        <input type="email" id="perfil-email" readonly>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="perfil-telefone">Telefone:</label>
                        <input type="text" id="perfil-telefone" readonly>
                    </div>
                    <div class="form-group">
                        <label for="perfil-cargo">Cargo:</label>
                        <input type="text" id="perfil-cargo" readonly>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="perfil-filial">Filial:</label>
                        <input type="text" id="perfil-filial" readonly>
                    </div>
                    <div class="form-group">
                        <label for="perfil-unidade">Unidade:</label>
                        <input type="text" id="perfil-unidade" readonly>
                    </div>
                </div>
            </div>

            <div class="form-section">
                <h3>Alterar Senha</h3>
                <form id="form-alterar-senha">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="senha-atual">Senha Atual:</label>
                            <input type="password" id="senha-atual" required>
                        </div>
                        <div class="form-group">
                            <label for="nova-senha">Nova Senha:</label>
                            <input type="password" id="nova-senha" required minlength="6">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="confirmar-senha">Confirmar Nova Senha:</label>
                            <input type="password" id="confirmar-senha" required>
                        </div>
                        <div class="form-group" style="display: flex; align-items: end;">
                            <button type="submit" class="btn-primary">Alterar Senha</button>
                        </div>
                    </div>
                </form>
            </div>

            <div class="form-section">
                <h3>Autenticação de Dois Fatores (2FA)</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>Status 2FA:</label>
                        <div class="twofa-status">
                            <span id="status-2fa" class="status-badge"></span>
                        </div>
                    </div>
                    <div class="form-group" style="display: flex; align-items: end; gap: 1rem;">
                        <button type="button" id="btn-toggle-2fa" class="btn-primary">Ativar 2FA</button>
                        <button type="button" id="btn-config-2fa" class="btn-primary" style="display: none;">Configurar 2FA</button>
                    </div>
                </div>
            </div>

            <div class="form-section">
                <h3>Preferências</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="tema-selector">Tema da Interface:</label>
                        <select id="tema-selector">
                            <option value="light">Claro</option>
                            <option value="dark">Escuro</option>
                            <option value="auto">Automático (Sistema)</option>
                        </select>
                    </div>
                    <div class="form-group" style="display: flex; align-items: end;">
                        <button type="button" id="btn-salvar-tema" class="btn-primary">Salvar Tema</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Carregar dados do perfil
    carregarDadosPerfil();

    // Configurar event listeners
    configurarEventListeners();
};

async function carregarDadosPerfil() {
    try {
        showLoading();

        const response = await fetch('backend/buscar_perfil_usuario.php', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (data.success) {
            // Preencher campos do perfil
            document.getElementById('perfil-nome').value = data.usuario.nome || '';
            document.getElementById('perfil-email').value = data.usuario.email || '';
            document.getElementById('perfil-telefone').value = data.usuario.telefone || '';
            document.getElementById('perfil-cargo').value = data.usuario.cargo || '';
            document.getElementById('perfil-filial').value = data.usuario.filial || '';
            document.getElementById('perfil-unidade').value = data.usuario.unidade || '';

            // Configurar status 2FA
            const status2FA = data.usuario.twofa === 'sim';
            const statusElement = document.getElementById('status-2fa');
            const btnToggle2FA = document.getElementById('btn-toggle-2fa');

            if (status2FA) {
                statusElement.textContent = 'ATIVADO';
                statusElement.className = 'status-badge status-ativo';
                btnToggle2FA.textContent = 'Desativar 2FA';
                btnToggle2FA.className = 'btn-primary';
            } else {
                statusElement.textContent = 'DESATIVADO';
                statusElement.className = 'status-badge status-inativo';
                btnToggle2FA.textContent = 'Ativar 2FA';
                btnToggle2FA.className = 'btn-primary';
            }

            // Carregar tema do banco de dados
            const temaUsuario = data.usuario.tema || 'claro';
            let temaSelector = 'light';
            
            // Converter tema do banco para valor do seletor
            if (temaUsuario === 'escuro') {
                temaSelector = 'dark';
            } else if (temaUsuario === 'auto') {
                temaSelector = 'auto';
            } else {
                temaSelector = 'light';
            }
            
            document.getElementById('tema-selector').value = temaSelector;
            
            // Aplicar tema ao carregar
            aplicarTema(temaSelector);

        } else {
            showMessage('Erro', data.message || 'Erro ao carregar dados do perfil', 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        showMessage('Erro', 'Erro ao carregar dados do perfil', 'error');
    } finally {
        hideLoading();
    }
}

function configurarEventListeners() {
    // Formulário de alterar senha
    document.getElementById('form-alterar-senha').addEventListener('submit', alterarSenha);

    // Toggle 2FA
    document.getElementById('btn-toggle-2fa').addEventListener('click', toggleTwoFA);

    // Salvar tema
    document.getElementById('btn-salvar-tema').addEventListener('click', salvarTema);

    // Validação de confirmação de senha
    document.getElementById('confirmar-senha').addEventListener('input', validarConfirmacaoSenha);
}

async function alterarSenha(event) {
    event.preventDefault();

    const senhaAtual = document.getElementById('senha-atual').value;
    const novaSenha = document.getElementById('nova-senha').value;
    const confirmarSenha = document.getElementById('confirmar-senha').value;

    // Validações
    if (novaSenha !== confirmarSenha) {
        showMessage('Erro', 'As senhas não coincidem', 'error');
        return;
    }

    if (novaSenha.length < 6) {
        showMessage('Erro', 'A nova senha deve ter pelo menos 6 caracteres', 'error');
        return;
    }

    try {
        showLoading();

        const response = await fetch('backend/alterar_senha.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                senha_atual: senhaAtual,
                nova_senha: novaSenha
            })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('Sucesso', 'Senha alterada com sucesso!', 'success');
            // Limpar formulário
            document.getElementById('form-alterar-senha').reset();
        } else {
            showMessage('Erro', data.message || 'Erro ao alterar senha', 'error');
        }
    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        showMessage('Erro', 'Erro ao alterar senha', 'error');
    } finally {
        hideLoading();
    }
}

async function toggleTwoFA() {
    const statusElement = document.getElementById('status-2fa');
    const isAtivado = statusElement.textContent === 'ATIVADO';

    if (isAtivado) {
        // Desativar 2FA
        criarModalConfirmacao(
            'Confirmar Desativação',
            'Tem certeza que deseja desativar a autenticação de dois fatores?',
            () => desativarTwoFA()
        );
        return;


    } else {
        // Ativar 2FA
        criarModalConfirmacao(
            'Confirmar Ativação',
            'Tem certeza que deseja ativar a autenticação de dois fatores?',
            () => ativarTwoFA()
        );
        return;


    }
}

async function salvarTema() {
    const temaSelecionado = document.getElementById('tema-selector').value;

    // Converter valor do seletor para valor do banco
    let temaBanco = 'claro';
    if (temaSelecionado === 'dark') {
        temaBanco = 'escuro';
    } else if (temaSelecionado === 'auto') {
        temaBanco = 'auto';
    } else {
        temaBanco = 'claro';
    }

    try {
        showLoading();

        // Salvar no banco de dados
        const response = await fetch('backend/salvar_tema.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tema: temaBanco
            })
        });

        const data = await response.json();

        if (data.success) {
            // Salvar no localStorage também para sincronização
            localStorage.setItem('theme', temaSelecionado);

            // Aplicar tema imediatamente
            aplicarTema(temaSelecionado);

            showMessage('Sucesso', 'Tema salvo e aplicado com sucesso!', 'success');
        } else {
            showMessage('Erro', data.message || 'Erro ao salvar tema', 'error');
        }
    } catch (error) {
        console.error('Erro ao salvar tema:', error);
        showMessage('Erro', 'Erro ao salvar tema', 'error');
    } finally {
        hideLoading();
    }
}

function aplicarTema(tema) {
    const html = document.documentElement;
    
    if (tema === 'dark') {
        html.setAttribute('data-theme', 'dark');
    } else if (tema === 'light') {
        html.setAttribute('data-theme', 'light');
    } else if (tema === 'auto') {
        // Detectar preferência do sistema
        const prefereDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        html.setAttribute('data-theme', prefereDark ? 'dark' : 'light');
    }

    // Atualizar o botão do toggle tema se existir
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        const currentTheme = html.getAttribute('data-theme');
        themeToggle.innerHTML = currentTheme === 'dark' ? '☀️' : '🌙';
        themeToggle.title = currentTheme === 'dark' 
            ? 'Alternar para tema claro' 
            : 'Alternar para tema escuro';
    }
}

function validarConfirmacaoSenha() {
    const novaSenha = document.getElementById('nova-senha').value;
    const confirmarSenha = document.getElementById('confirmar-senha').value;
    const inputConfirmar = document.getElementById('confirmar-senha');

    if (confirmarSenha && novaSenha !== confirmarSenha) {
        inputConfirmar.style.borderColor = '#dc3545';
        inputConfirmar.style.backgroundColor = '#fee';
    } else {
        inputConfirmar.style.borderColor = '';
        inputConfirmar.style.backgroundColor = '';
    }
}

// Funções auxiliares
function showLoading() {
    // Implementar loading se necessário
}

function hideLoading() {
    // Implementar hide loading se necessário
}

function showMessage(titulo, mensagem, tipo) {
    // Criar e mostrar modal personalizado
    criarModalPersonalizado(titulo, mensagem, tipo);
}

function criarModalPersonalizado(titulo, mensagem, tipo) {
    // Remover modal anterior se existir
    const modalAnterior = document.getElementById("modal-perfil-temp");
    if (modalAnterior) {
        modalAnterior.remove();
    }

    const modal = document.createElement("div");
    modal.id = "modal-perfil-temp";
    modal.className = "modal";
    modal.style.display = "block";
    modal.style.zIndex = "3000";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    modal.style.backdropFilter = "blur(4px)";

    // Definir cor baseada no tipo
    let cor = "#52c41a"; // success
    if (tipo === 'error') cor = "#e74c3c";
    if (tipo === 'info') cor = "#3498db";

    modal.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 450px; text-align: center; border: 2px solid ${cor};">
            <div style="margin-bottom: 1.5rem;">
                <div style="width: 60px; height: 60px; background: ${cor}; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">${tipo === 'error' ? '✗' : tipo === 'info' ? 'i' : '✓'}</div>
                <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">${titulo}</h2>
                <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">${mensagem}</p>
            </div>
            <div style="text-align: center;">
                <button onclick="document.getElementById('modal-perfil-temp').remove()" style="padding: 0.75rem 2rem; background: ${cor}; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

async function ativarTwoFA() {
    const statusElement = document.getElementById('status-2fa');

    try {
        showLoading();

        const response = await fetch('backend/toggle_2fa.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                acao: 'ativar'
            })
        });

        const data = await response.json();

        if (data.success) {
            statusElement.textContent = 'ATIVADO';
            statusElement.className = 'status-badge status-ativo';

            const btnToggle = document.getElementById('btn-toggle-2fa');
            btnToggle.textContent = 'Desativar 2FA';
            btnToggle.className = 'btn-primary';

            showMessage('Sucesso', '2FA ativado com sucesso!', 'success');
        } else {
            showMessage('Erro', data.message || 'Erro ao ativar 2FA', 'error');
        }
    } catch (error) {
        console.error('Erro ao ativar 2FA:', error);
        showMessage('Erro', 'Erro ao ativar 2FA', 'error');
    } finally {
        hideLoading();
    }
}

async function desativarTwoFA() {
    const statusElement = document.getElementById('status-2fa');

    try {
        showLoading();

        const response = await fetch('backend/toggle_2fa.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                acao: 'desativar'
            })
        });

        const data = await response.json();

        if (data.success) {
            statusElement.textContent = 'DESATIVADO';
            statusElement.className = 'status-badge status-inativo';

            const btnToggle = document.getElementById('btn-toggle-2fa');
            btnToggle.textContent = 'Ativar 2FA';
            btnToggle.className = 'btn-primary';

            showMessage('Sucesso', '2FA desativado com sucesso!', 'success');
        } else {
            showMessage('Erro', data.message || 'Erro ao desativar 2FA', 'error');
        }
    } catch (error) {
        console.error('Erro ao desativar 2FA:', error);
        showMessage('Erro', 'Erro ao desativar 2FA', 'error');
    } finally {
        hideLoading();
    }
}

function criarModalConfirmacao(titulo, mensagem, callback) {
    // Remover modal anterior se existir
    const modalAnterior = document.getElementById("modal-confirmacao-2fa");
    if (modalAnterior) {
        modalAnterior.remove();
    }

    const modal = document.createElement("div");
    modal.id = "modal-confirmacao-2fa";
    modal.className = "modal";
    modal.style.display = "block";
    modal.style.zIndex = "3500";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
    modal.style.backdropFilter = "blur(6px)";

    modal.innerHTML = `
        <div class="modal-content" style="background: var(--bg-primary); margin: 15% auto; padding: 2rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 450px; text-align: center; border: 2px solid #3498db;">
            <div style="margin-bottom: 1.5rem;">
                <div style="width: 60px; height: 60px; background: #3498db; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; color: white; font-size: 1.5rem;">❓</div>
                <h2 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 600;">${titulo}</h2>
                <p style="margin: 0; color: var(--text-secondary); line-height: 1.5; font-size: 1rem;">${mensagem}</p>
            </div>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button onclick="document.getElementById('modal-confirmacao-2fa').remove()" style="padding: 0.75rem 2rem; background: #95a5a6; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">Cancelar</button>
                <button onclick="document.getElementById('modal-confirmacao-2fa').remove(); (${callback.toString()})();" style="padding: 0.75rem 2rem; background: #3498db; color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">Confirmar</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}