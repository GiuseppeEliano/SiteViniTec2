// Variável global para o nome do projeto
let PROJECT_NAME = 'Conforto';

// Função para obter o nome do projeto no JavaScript
function getProjectName() {
    return PROJECT_NAME;
}

// Atualiza elementos com o nome do projeto quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    updateProjectNameElements();
});

// Atualiza elementos com o nome do projeto
function updateProjectNameElements() {
    const elements = document.querySelectorAll('[data-project-name]');
    elements.forEach(element => {
        element.textContent = element.textContent.replace(/ViniTec/g, PROJECT_NAME);
    });
}