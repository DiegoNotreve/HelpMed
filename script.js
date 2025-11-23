let cardContainer = document.querySelector(".resultados");
let campoBusca = document.querySelector(".card-container input");
let dados = [];

function normalizarTexto(texto) {
    return texto.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

async function iniciarBusca() {
    // 1. Carrega os dados se ainda não foram carregados
    if (dados.length === 0) {
        try {
            // Assumindo que o seu JSON corrigido está em 'data.json'
            let resposta = await fetch("data.json"); 
            dados = await resposta.json();
        } catch (error) {
            console.error("Erro ao carregar JSON:", error);
            cardContainer.innerHTML = "<h2>Erro ao carregar dados.</h2>"; // Feedback de erro
            return;
        }
    }

    const termoBusca = normalizarTexto(campoBusca.value);

    // Se o campo de busca estiver vazio, renderiza TODOS os itens (ou zero, se preferir).
    if (termoBusca === "") {
        // Opção 1 (Mostrar todos, como antes): renderizarCards(dados);
        
        // Opção 2 (Recomendada para "Busca Explícita"): Mostrar 0 resultados ou uma mensagem.
        renderizarCards([]); 
        return;
    }
    
    // --- LÓGICA DE FILTRO (Permanece a mesma e está correta para sintomas) ---
    const dadosFiltrados = dados.filter(item => {
        let nome = normalizarTexto(item.nome || "");
        let descricao = normalizarTexto(item.descricao || "");
        
        // 1. Verifica se o nome ou a descrição contêm o termo de busca
        const buscaBasica = nome.includes(termoBusca) || descricao.includes(termoBusca);

        // 2. Prepara e verifica os sintomas:
        let sintomas = "";
        
        // Certifica-se de que é um array antes de usar .join()
        if (Array.isArray(item.sintomas_indicacao)) { 
            sintomas = normalizarTexto(item.sintomas_indicacao.join(" "));
        }
        
        const buscaSintomas = sintomas.includes(termoBusca);

        // Retorna TRUE se a busca básica OU a busca de sintomas for positiva
        return buscaBasica || buscaSintomas; 
    });
    // ----------------------------------------

    renderizarCards(dadosFiltrados);
}

function renderizarCards(lista) {
    cardContainer.innerHTML = `<h2>Resultados (${lista.length} medicamentos)</h2>`;
    
    if (lista.length === 0 && campoBusca.value !== "") {
        cardContainer.innerHTML += "<p style='padding: 20px;'>Nenhum medicamento encontrado para o termo buscado.</p>";
        return;
    } else if (lista.length === 0 && campoBusca.value === "") {
        cardContainer.innerHTML += "<p style='padding: 20px;'>Use a barra de busca acima para encontrar um medicamento por nome ou sintoma.</p>";
        return;
    }

    for (let dado of lista) {
    let card = document.createElement("div");
    card.classList.add("card-item");

    // Prepara a categoria para ser uma classe CSS válida (ex: 'Genérico' -> 'generico')
    let classeCategoria = normalizarTexto(dado.categoria.split(',')[0].trim()); // Pega a primeira categoria e normaliza

    card.innerHTML = `
        <h3 class="${classeCategoria}">${dado.nome}</h3> 
        <ul>
            <p class="descricao"><strong>Descrição:</strong> ${dado.descricao}</p>
            <p><strong>Categoria:</strong> ${dado.categoria}</p>
            <p><strong>Tipo:</strong> ${dado.tipo}</p>
            <p class="funcao"><strong>Indicações:</strong> ${Array.isArray(dado.sintomas_indicacao) ? dado.sintomas_indicacao.join(", ") : "N/A"}</p>
        </ul>
    `;

    cardContainer.appendChild(card);
    }
}

// ❌ MODIFICADO/REMOVIDO: Remove a busca automática na inicialização.
// Em vez de iniciar a busca automaticamente, apenas pré-carregamos o JSON se for a primeira vez.
async function carregarDadosIncialmente() {
    if (dados.length === 0) {
        try {
            let resposta = await fetch("data.json");
            dados = await resposta.json();
            // Mostra a mensagem inicial sem resultados, forçando o usuário a buscar
            renderizarCards([]); 
        } catch (error) {
            console.error("Erro ao carregar JSON:", error);
            cardContainer.innerHTML = "<h2>Erro ao carregar dados.</h2>";
        }
    }
}

// 1. Define o carregamento inicial dos dados, mas não a busca completa.
document.addEventListener("DOMContentLoaded", carregarDadosIncialmente); 


// 2. Adiciona listener para o botão de busca (caso ele exista)
document.querySelector("#searchButton")?.addEventListener("click", iniciarBusca); 

// 3. Adiciona listener para a tecla Enter
campoBusca.addEventListener("keydown", (e) => {
    if (e.key === "Enter") iniciarBusca();
});

// ❌ REMOVIDO: campoBusca.addEventListener("input", iniciarBusca); 
// Isso elimina a busca em tempo real.