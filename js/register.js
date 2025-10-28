document.getElementById('registerForm').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const nome = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const cpfcnpj = document.getElementById('cpfcnpj').value;
    const celular = document.getElementById('celular').value;

    if (validateInput(nome, 'text') 
        && validateInput(email, 'email') 
        && validateInput(cpfcnpj, 'cpfcnpj') 
        && validateInput(celular, 'celular')) {
        
        const formData = new FormData();
        formData.append('nome', nome);
        formData.append('email', email);
        formData.append('cpfcnpj', cpfcnpj);
        formData.append('celular', celular);

        fetch('../register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.text())
        .then(data => {
            if (data === 'success') {
                alert('Cadastro realizado com sucesso!');
            } else {
                alert('Erro: ' + data);
            }
        })
        .catch(error => alert('Erro: ' + error.message));
    }
});

function validateInput(value, type) {
    if (type === 'text' && value.length < 4) {
        alert('Insira um nome válido');
        return false;
    }
    if (type === 'email' && !value.includes('@')) {
        alert('Insira um e-mail válido');
        return false;
    }
    if (type === 'cpfcnpj' && !/^\d{11}|\d{14}$/.test(value)) {
        alert('Insira um CPF ou CNPJ válido');
        return false;
    }
    if (type === 'celular' && !/^\(\d{2}\) \d{5}-\d{4}$/.test(value)) {
        alert('Insira um número de celular válido');
        return false;
    }
    return true;
}