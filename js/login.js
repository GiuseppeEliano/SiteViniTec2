document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    const loginButton = loginForm.querySelector(".login-button");
    let spinner = loginButton.querySelector(".spinner");

    // Criar spinner se não existir
    if (!spinner) {
        spinner = document.createElement("span");
        spinner.className = "spinner";
        loginButton.insertBefore(spinner, loginButton.firstChild);
    }

    // Função para mostrar modal de erro seguindo o padrão do código
    function mostrarModalErro(titulo, mensagem) {
        // Criar modal de erro temporário se não existir
        let modalErro = document.getElementById("modalErroLogin");

        if (!modalErro) {
            modalErro = document.createElement("div");
            modalErro.id = "modalErroLogin";
            modalErro.className = "modal";
            modalErro.style.display = "none";
            modalErro.style.zIndex = "4000";
            modalErro.style.position = "fixed";
            modalErro.style.top = "0";
            modalErro.style.left = "0";
            modalErro.style.width = "100%";
            modalErro.style.height = "100%";
            modalErro.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
            modalErro.style.backdropFilter = "blur(4px)";

            modalErro.innerHTML = `
                <div class="modal-content" style="background: var(--bg-primary); margin: 10% auto; padding: 1.8rem; border-radius: 1rem; box-shadow: var(--shadow-lg); width: 90%; max-width: 500px; max-height: 80vh; overflow-y: auto; position: relative; border: 1px solid var(--border-color);">
                    <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);">
                        <h2 id="modalErroTituloLogin" style="margin: 0; color: var(--text-primary); font-size: 1.5rem; font-weight: 600;">${titulo}</h2>
                        <span class="close" onclick="fecharModalErroLogin()" style="color: var(--text-muted); font-size: 2rem; font-weight: bold; cursor: pointer; transition: color 0.3s ease;">&times;</span>
                    </div>
                    <div id="modalErroMensagemLogin" style="margin-bottom: 2rem; color: var(--text-secondary); line-height: 1.6;">${mensagem}</div>
                    <div style="text-align: center;">
                        <button onclick="fecharModalErroLogin()" style="padding: 0.75rem 2rem; background: var(--accent-primary); color: white; border: none; border-radius: 0.5rem; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">OK</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modalErro);
        } else {
            // Atualizar conteúdo se modal já existe
            document.getElementById("modalErroTituloLogin").innerText = titulo;
            document.getElementById("modalErroMensagemLogin").innerText =
                mensagem;
        }

        modalErro.style.display = "block";
    }

    // Função para fechar modal de erro
    window.fecharModalErroLogin = function () {
        const modalErro = document.getElementById("modalErroLogin");
        if (modalErro) {
            modalErro.style.display = "none";
        }
    };

    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        // Mostrar loading
        loginButton.disabled = true;
        loginButton.classList.add("loading");
        spinner.style.display = "inline-block";
        loginButton.innerHTML = '<span class="spinner"></span> Entrando...';

        const formData = new FormData(loginForm);

        fetch("index.php", {
            method: "POST",
            body: formData,
        })
            .then((response) => response.text())
            .then((data) => {
                if (data.includes("success#")) {
                    // Mostrar estado de sucesso
                    loginButton.classList.remove("loading");
                    loginButton.classList.add("success");
                    loginButton.innerHTML = "✓ Sucesso!";

                    const cargo = data.split("#")[1];

                    // Aguardar um pouco antes de redirecionar para mostrar o sucesso
                    setTimeout(() => {
                        switch (cargo) {
                            case "0":
                                window.location.href = "client_access.php";
                                break;
                            case "1":
                            case "2":
                            case "3":
                            case "4":
                                window.location.href = "painel.php";
                                break;
                            default:
                                mostrarModalErro(
                                    "Erro",
                                    "Tipo de usuário não reconhecido",
                                );
                                resetButton();
                        }
                    }, 1000);
                } else {
                    // Erro de login - resetar botão e mostrar modal
                    resetButton();
                    mostrarModalErro("Erro", data);
                }
            })
            .catch((error) => {
                // Erro de conexão - resetar botão e mostrar modal
                resetButton();
                mostrarModalErro("Erro", "Erro de conexão: " + error.message);
            });
    });

    function resetButton() {
        loginButton.disabled = false;
        loginButton.classList.remove("loading", "success");
        loginButton.innerHTML = "Entrar";
    }

    // Fechar modal ao clicar fora dele
    window.onclick = function (event) {
        const modalErro = document.getElementById("modalErroLogin");
        if (event.target === modalErro) {
            fecharModalErroLogin();
        }
    };

    // Fechar modal com a tecla ESC
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            fecharModalErroLogin();
        }
    });
});
