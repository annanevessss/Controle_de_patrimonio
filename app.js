if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
        navigation.serviceWorker.register('sw.js');
    })
}

const STORAGE_KEY = 'patrimonios';
let patrimonios = [];

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', () => {
    event.preventDefault();
    deferredPrompt = event;

    const installBtn = document.getElementById('installBtn');
    if(installBtn){
        installBtn.hidden = false;
    }
})

//Carregando
document.addEventListener('DOMContentLoaded', () => {
    carregaPatrimonios();
    renderPatrimonios();
    document.getElementById('patrimonioForm').addEventListener('submit', 
        adicionarPatrimonio);

    const installBtn = document.getElementById('installBtn');
    if(installBtn){
        installBtn.addEventListener('click', () => {
            if(!deferredPrompt) return; //para por aqui
            
            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            installBtn.hidden = true;
        })
    }
})

//carrega Patrimonios do localStorage
function carregaPatrimonios(){
    const dados = localStorage.getItem(STORAGE_KEY);
    patrimonios = dados ? JSON.parse(dados):[];
}

//renderiza patrimonios na tela
function renderPatrimonios(){
    const list = document.getElementById("patrimonioList");

    if(patrimonios.length === 0){
        list.innerHTML = '<p class="empty">Nenhum patrimônio cadastrado.</p>';
        return; //para por aqui 
    }
    lista.innerHTML = patrimonios.map(p => `
        <div class="patrimonio-item">
            <strong>${escapeHtml(p.nome)}</strong>
            <p>${escapeHtml(p.descricao)}</p>
            <div class="patrimonio-actions">
                <button class="btn btn-check ${p.conferido ? 'checked': ''}" onclick="alternarConferido(${p.id})">
                    ${p.conferido ? 'Conferido' : 'A conferido'}
                </button>

                <button class="btn btn-delete" onclick="deletarPatrimonio(${p.id})">
                Remover
                </button>
            </div>
        </div>
        `).join()
}

//alterar TOGGLE do formulario 
function toggleFormSection(){
    const formSection = document.getElementById('formSection');
    formSection.classList.toggle('visible');

    if(formSection.classList.contains('visible')){
        document.getElementById('numeroPatrimonio').focus();
    }
}

//Notificação Temporária 
function showNotification(mensagem){
    const el = document.createElement('div');
    el.textContent = mensagem;
    el.className = 'toast';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}

//grava no localStorage
function salvarPatrimonios(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patrimonios))
}

//adiciona novo registro
function adicionarPatrimonio(e){
    e.preventDefault();

    const numeroPatrimonio = document.getElementById('numeroPatrimonio').value.trim()
    const descricao = document.getElementById('descricao').value.trim()

    if(!numeroPatrimonio || !descricao){
        alert('Preencha todos os campos');
        return; ///encerra por aqui
    }

    if(patrimonios.some(p => p.nome === numeroPatrimonio)){
        alert("Já existe um patrimônio com esse número!")
        return; //encerra por aqui
    }

    const novoPatrimonio = {
        id: Date.now(),
        numero: numeroPatrimonio,
        descricao: descricao,
        conferido: false,
        dataCriacao: new Date().toLocaleString('pt-BR'),
        dataConferencia: null
    }

    patrimonios.push(novoPatrimonio)
    salvarPatrimonios();

    document.getElementById('patrimonioForm').reset();
    toggleFormSection();

    renderizarPatrimonios();

    mostrarNotificacao("Patrimônio adicionado");
}

function alternarConferido(id){
    const patrimonio = patrimonios.find(p => p.id === id);
    if(patrimonio){
        patrimonio.conferido = !patrimonio.conferido;
        patrimonio.dataConferencia = patrimonio.conferido ? new Date().toLocaleString("pt-BR") : null;
        salvarPatrimonios();
        renderizarPatrimonios();

        const status = patrimonio.conferido ? "Patrimônio conferido" : 'Patrimônio não conferido';
        mostrarNotificacao(`Patrimônio ${status}`, 'success');
    }
}

//deletar
function deletarPatrimonio(id){
    if(!confirm("Tem certeza que deseja apagar este patrimônio?")){
        patrimonios = patrimonios.filter(p => p.id !== id);
        salvarPatrimonios();
        renderizarPatrimonios();

        mostrarNotificacao("Patrimônio removido com sucesso", 'success');
    }
}

function escapeHtml(text){
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;   
}