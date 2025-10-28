function formatarTelefone(num) {
    return num
        .replace(/\D/g, "") // Remove caracteres não numéricos
        .replace(/^(\d{2})(\d)/g, "($1) $2") // Adiciona parênteses
        .replace(/(\d)(\d{4})$/, "$1-$2"); // Adiciona o traço
}

function formatarCEP(num) {
    const apenasNumeros = num.replace(/\D/g, "");
    if (apenasNumeros.length <= 5) {
        return apenasNumeros;
    } else if (apenasNumeros.length <= 8) {
        return apenasNumeros.replace(/^(\d{5})(\d)/, "$1-$2");
    } else {
        return apenasNumeros.slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
    }
}

function showOrcamentoForm() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Solicitar Orçamento</h2>
            <form id="orcamentoForm">
                <div class="form-group">
                    <label for="fullName">Nome Completo:</label>
                    <input type="text" id="fullName" required>
                </div>
                <div class="form-group">
                    <label for="cpfcnpj">CPF/CNPJ:</label>
                    <input type="text" id="cpf" required placeholder="000.000.000-00" maxlength="18" 
                        oninput="this.value = formatarDoc(this.value)">
                </div>
                <div class="form-group">
                    <label>E-mail:</label>
                    <input type="email" id="email" required>
                </div>
                <div class="form-group">
                    <label>Número de Celular:</label>
                    <input type="text" id="celular" required placeholder="(00) 00000-0000" maxlength="15" 
                        oninput="this.value = formatarTelefone(this.value)">
                </div>
                <div class="form-group">
                    <label>CEP:</label>
                    <input type="text" id="cep" required placeholder="00000-000" maxlength="10" 
                        oninput="this.value = formatarCEP(this.value)">
                </div>
                <div class="form-group">
                    <label>Cidade:</label>
                    <input type="text" id="cidade" required>
                </div>
                <div class="form-group">
                    <label>Endereço:</label>
                    <input type="text" id="endereco" required>
                </div>
                <div class="form-group">
                    <label>Bairro:</label>
                    <input type="text" id="bairro" required>
                </div>
                <div class="form-group">
                    <label for="tipo-aparelho">Tipo de Aparelho:</label>
                    <select id="tipo-aparelho" onchange="showAparelhoFields()">
                        <option value="">Selecione</option>
                        <option value="celular">Celular</option>
                        <option value="tablet">Tablet</option>
                        <option value="notebook">Notebook</option>
                        <option value="desktop">Desktop</option>
                    </select>
                </div>
                <div id="aparelho-info"></div>
                <div class="form-group">
                    <label>Imagens do Aparelho (opcional):</label>
                    <input type="file" id="imagens" accept=".jpg,.jpeg,.png,.pdf" multiple>
                </div>
                <button type="submit">Solicitar Orçamento</button>
            </form>
            <p id="orcamento-message"></p>
        </div>
    `;

    // Adiciona o evento ao formulário
    document
        .getElementById("orcamentoForm")
        .addEventListener("submit", function (event) {
            event.preventDefault(); // Previne o envio padrão do formulário

            // Remover caracteres não numéricos do número de celular
            const celular = document
                .getElementById("celular")
                .value.replace(/\D/g, "");
            const cep = document.getElementById("cep").value.replace(/\D/g, ""); // Remover caracteres não numéricos do CEP

            const celularValido = /^[0-9]{10,11}$/.test(celular);
            const cepValido = /^[0-9]{5}-?[0-9]{3}$/.test(cep);

            if (!celularValido) {
                alert(
                    "Por favor, insira um número de celular válido com 10 ou 11 dígitos.",
                );
                return; // Impede o envio do formulário
            }

            if (!cepValido) {
                alert(
                    "Por favor, insira um CEP válido no formato 12345-678 ou 12345678.",
                );
                return; // Impede o envio do formulário
            }

            const arquivos = document.getElementById("imagens").files;
            const arquivosArray = Array.from(arquivos).map(
                (arquivo) => arquivo.name,
            ); // Mapeia apenas os nomes dos arquivos

            const novoOrcamento = {
                nome: document.getElementById("fullName").value,
                cpfcnpj: document.getElementById("cpfcnpj").value,
                email: document.getElementById("email").value,
                celular: document.getElementById("celular").value,
                cep: document.getElementById("cep").value,
                cidade: document.getElementById("cidade").value,
                endereco: document.getElementById("endereco").value,
                bairro: document.getElementById("bairro").value,
                tipoAparelho: document.getElementById("tipo-aparelho").value,
                marca: document.getElementById("marca")
                    ? document.getElementById("marca").value
                    : "",
                cor: document.getElementById("cor")
                    ? document.getElementById("cor").value
                    : "",
                modelo: document.getElementById("modelo")
                    ? document.getElementById("modelo").value
                    : "",
                detalhes: document.getElementById("defeito")
                    ? document.getElementById("defeito").value
                    : "",
                serie: document.getElementById("numero-serie")
                    ? document.getElementById("numero-serie").value
                    : "",
                imei: document.getElementById("imei")
                    ? document.getElementById("imei").value
                    : "",
                fonte: document.querySelector('input[name="fonte"]:checked')
                    ? document.querySelector('input[name="fonte"]:checked')
                          .value
                    : "",
                bateria: document.querySelector('input[name="bateria"]:checked')
                    ? document.querySelector('input[name="bateria"]:checked')
                          .value
                    : "",
                files: arquivos, // Adiciona os nomes dos arquivos
            };

            // Recupera os orçamentos existentes
            //const orcamentos = JSON.parse(localStorage.getItem('orcamentos')) || [];
            //orcamentos.push(novoOrcamento); // Adiciona o novo orçamento
            //localStorage.setItem('orcamentos', JSON.stringify(orcamentos)); // Salva no localStorage

            const formData = new FormData();
            formData.append("nome", novoOrcamento.nome);
            formData.append("cpfcnpj", novoOrcamento.cpfcnpj);
            formData.append("email", novoOrcamento.email);
            formData.append("celular", novoOrcamento.celular);
            formData.append("cep", novoOrcamento.cep);
            formData.append("cidade", novoOrcamento.cidade);
            formData.append("endereco", novoOrcamento.endereco);
            formData.append("bairro", novoOrcamento.bairro);
            formData.append("tipoAparelho", novoOrcamento.tipoAparelho);
            formData.append("marca", novoOrcamento.marca);
            formData.append("cor", novoOrcamento.cor);
            formData.append("modelo", novoOrcamento.modelo);
            formData.append("detalhes", novoOrcamento.detalhes);
            formData.append("serie", novoOrcamento.serie);
            formData.append("imei", novoOrcamento.imei);
            formData.append("fonte", novoOrcamento.fonte);
            formData.append("bateria", novoOrcamento.bateria);
            for (const file of arquivos) {
                formData.append("arquivos[]", file);
            }

            fetch(
                new URL("../client_access.php?v=1", window.location.origin)
                    .href,
                {
                    method: "POST",
                    body: formData,
                },
            )
                .then((response) => response.text())
                .then((data) => {
                    if (data.includes("success#")) {
                        let os = data.match(/\d+/g)[0];
                        alert(
                            "Orçamento solicitado com sucesso! Número da ordem: " +
                                os,
                        );
                        location.reload();
                    } else {
                        alert(data);
                    }
                })
                .catch((error) => {
                    document.getElementById("error").innerText =
                        "Erro: " + error.message;
                });
        });
}

// Função para mostrar os campos do aparelho dependendo da seleção
function showAparelhoFields() {
    const tipoAparelho = document.getElementById("tipo-aparelho").value;
    let aparelhoInfoHTML = "";

    if (tipoAparelho === "celular" || tipoAparelho === "tablet") {
        aparelhoInfoHTML += `
            <div class="form-group">
                <label for="marca">Marca do Aparelho:</label>
                <input type="text" id="marca">
            </div>
            <div class="form-group">
                <label for="modelo">Modelo:</label>
                <input type="text" id="modelo">
            </div>
            <div class="form-group">
                <label for="cor">Cor:</label>
                <input type="text" id="cor">
            </div>
            <div class="form-group">
                <label for="defeito">Defeito do Aparelho:</label>
                <textarea id="defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
            <div class="form-group">
                <label for="numero-serie">Número de Série:</label>
                <input type="text" id="numero-serie">
            </div>
            ${
                tipoAparelho === "celular"
                    ? `
            <div class="form-group">
                <label for="imei">IMEI:</label>
                <input type="text" id="imei" required placeholder="Digite os 15 números do IMEI" maxlength="15"
                oninput="this.value = this.value.replace(/[^0-9]/g, '')">
            </div>`
                    : ""
            }
        `;
    } else if (tipoAparelho === "notebook") {
        aparelhoInfoHTML += `
            <div class="form-group">
                <label for="marca">Marca do Aparelho:</label>
                <input type="text" id="marca">
            </div>
            <div class="form-group">
                <label for="modelo">Modelo:</label>
                <input type="text" id="modelo">
            </div>
            <div class="form-group">
                <label for="cor">Cor:</label>
                <input type="text" id="cor">
            </div>
            <div class="form-group">
                <label for="numero-serie">Número de Série:</label>
                <input type="text" id="numero-serie">
            </div>
            <div class="form-group">
                <label for="defeito">Defeito do Aparelho:</label>
                <textarea id="defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
            <div class="form-group">
                <label>Está sendo enviado com Fonte de Carregamento?</label>
                <div class="radio-group">
                    <input type="radio" name="fonte" value="Sim"> 
                    <label>Sim</label>
                    <input type="radio" name="fonte" value="Não"> 
                    <label>Não</label>
                </div>
            </div>
            <div class="form-group">
                <label>Está sendo enviado com Bateria?</label>
                <div class="radio-group">
                    <input type="radio" name="bateria" value="Sim"> 
                    <label>Sim</label>
                    <input type="radio" name="bateria" value="Não"> 
                    <label>Não</label>
                </div>
            </div>
        `;
    } else if (tipoAparelho === "desktop") {
        aparelhoInfoHTML += `
            <div class="form-group">
                <label for="marca">Marca do Aparelho:</label>
                <input type="text" id="marca">
            </div>
            <div class="form-group">
                <label for="modelo">Modelo:</label>
                <input type="text" id="modelo">
            </div>
            <div class="form-group">
                <label for="cor">Cor:</label>
                <input type="text" id="cor">
            </div>
            <div class="form-group">
                <label for="numero-serie">Número de Série:</label>
                <input type="text" id="numero-serie">
            </div>
            <div class="form-group">
                <label for="defeito">Defeito do Aparelho:</label>
                <textarea id="defeito" rows="4" style="resize: vertical;" placeholder="Descreva o defeito do aparelho aqui..."></textarea>
            </div>
        `;
    }

    document.getElementById("aparelho-info").innerHTML = aparelhoInfoHTML;
}

// Função para mostrar o formulário de consulta de status
function showStatusForm() {
    const contentArea = document.getElementById("content-area");
    contentArea.innerHTML = `
        <div class="form-container">
            <h2>Status do Meu Aparelho</h2>
            <p>Preencha ao menos um dos campos:</p>
            <div class="consulta-form-group">
                <div class="form-group-inline">
                    <label for="ordem-servico">Número da Ordem:</label>
                    <input type="text" id="ordem-servico" placeholder="" maxlength="15" 
                        oninput="this.value = this.value.replace(/[^0-9]/g, '')" required>
                    
                </div>
                <div class="form-group-inline">
                    <label for="cpfcnpj">Digite seu CPF/CNPJ:</label>
                    <input type="text" id="cpfcnpj" required placeholder="000.000.000-00" maxlength="18" 
                           oninput="this.value = formatarDoc(this.value)">
                </div>
            </div>
            <button onclick="consultarStatus()">Consultar</button>
            <p id="status-message" style="text-align: center;"></p>
        </div>
    `;
}

// Função para consultar o status
function consultarStatus() {
    const ordemServico = document.getElementById("ordem-servico").value;
    const cpfcnpj = document.getElementById("cpfcnpj").value;
    const statusMessage = document.getElementById("status-message");

    const formData = new FormData();
    formData.append("ordemServico", ordemServico);
    formData.append("cpfcnpj", cpfcnpj);
    formData.append("statusMessage", statusMessage);

    fetch(new URL("../client_access.php?v=2", window.location.origin).href, {
        method: "POST",
        body: formData,
    })
        .then((response) => response.json())
        .then((data) => {
            statusMessage.innerHTML = "";
            data.forEach((value) => {
                if (value) {
                    statusMessage.innerHTML += "<br><br>";
                    statusMessage.innerHTML += `
					<b>ID OS</b>: ${value.id_orcamento}<br>
					<b>CPF/CNPJ</b>: ${value.cpfcnpj}<br>
					<b>Status</b>: ${value.status}<br>
				`;
                } else {
                    console.log("Campo ID não encontrado em:", value);
                }
            });
        })
        .catch((error) => {
            document.getElementById("error").innerText =
                "Erro: " + error.message;
        });
}

function initSession() {
    const formData = new FormData();
    fetch(new URL("../client_access.php?v=0", window.location.origin).href, {
        method: "POST",
        body: formData,
    })
        .then((response) => response.json())
        .then((data) => {
            document.getElementById("user-email").innerText = data.email;
        })
        .catch((error) => {
            console.log("Erro: " + error);
        });
}
initSession();
