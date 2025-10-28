document
    .getElementById("forgotPasswordForm")
    .addEventListener("submit", function (event) {
        event.preventDefault(); // Impede o envio padrão do formulário

        const email = document.getElementById("email").value.trim(); // Obtém o e-mail inserido

        // Simulação de lista de e-mails cadastrados (substitua por uma verificação com o banco de dados no backend)
        const registeredEmails = ["usuario@example.com", "cliente@exemplo.com"]; // Exemplo de e-mails cadastrados

        // Verifica se o e-mail está cadastrado
        if (registeredEmails.includes(email)) {
            // Lógica para enviar um link de recuperação (substitua pelo real)
            mostrarModalEsqSenha(
                "Sucesso",
                "Um link para redefinir sua senha foi enviado para o seu e-mail.",
            );
        } else {
            // Mostra mensagem de erro caso o e-mail não esteja cadastrado
            mostrarModalEsqSenha(
                "Erro",
                "Nenhum usuário encontrado com este e-mail.",
            );
        }
    });

// Função para mostrar modal seguindo o padrão do sistema
function mostrarModalEsqSenha(titulo, mensagem) {
    // Criar modal de erro temporário se não existir
    let modal = document.getElementById("modalForgotPass");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "modalForgotPass";
        modal.className = "modal";
        modal.style.display = "none";
        modal.style.zIndex = "3000";
        modal.style.position = "fixed";
        modal.style.top = "0";
        modal.style.left = "0";
        modal.style.width = "100%";
        modal.style.height = "100%";
        modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
        modal.style.backdropFilter = "blur(4px)";

        modal.innerHTML = `
            <div class="modal-content" style="background: var(--bg-primary); margin: 10% auto; padding: 1.8rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; max-height: 80vh; overflow-y: auto; position: relative; border: 1px solid var(--border-color);">
                <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                    <h2 id="modalTitulo" style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                    <span class="close" onclick="fecharModal()">×</span>
                </div>
                <div id="modalMensagem" style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">${mensagem}</div>
                <div style="text-align: center;">
                    <button onclick="fecharModal()" style="padding: 0.75rem 2rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    } else {
        // Atualizar conteúdo se modal já existe
        document.getElementById("modalTitulo").innerText = titulo;
        document.getElementById("modalMensagem").innerText = mensagem;
    }

    modal.style.display = "block";
}

// Função para fechar modal
function fecharModal() {
    const modal = document.getElementById("modalForgotPass");
    if (modal) {
        modal.style.display = "none";
    }
}
