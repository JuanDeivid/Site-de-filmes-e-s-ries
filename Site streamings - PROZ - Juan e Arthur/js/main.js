const API_KEY= "a3fda9b9d1d0aaee95df37313c16684e"
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const campoPesquisa = document.getElementById("campoPesquisa");
const botaoPesquisa = document.getElementById ("botaoPesquisa");
const filmesGrid = document.getElementById("filmesGrid");
const inicio = document.getElementById("inicio");
const filmes = document.getElementById("filmes");
const series = document.getElementById("series");
const params = new URLSearchParams(window.location.search);
const tipo = params.get("tipo");



async function requisicaoURL(url) {
    try {
        filmesGrid.classList.add("fade-out");
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Erro na requisição: " + response.status);
        }
        const data = await response.json();
        setTimeout(() => {
            renderizarMidia(data.results);
            filmesGrid.classList.remove("fade-out");
            filmesGrid.classList.add("fade-in");
            setTimeout(() => {
                filmesGrid.classList.remove("fade-in");
            }, 300);
        }, 200);
        
    } catch (error) {
        console.error("Erro:", error);
        filmesGrid.innerHTML = "<p>Ocorreu um erro ao carregar os filmes.</p>";
        return;
    }
}
function pesquisaGeral () {
    const informacao = campoPesquisa.value.trim();
    if (informacao === "") {
        carregarTendenciasGeral();
        return;
    }
    console.log("Aguarde! Pesquisando por:", informacao);
    campoPesquisa.value = "";
    const url = `${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(informacao)}&language=pt-BR`;
    console.log("URL de pesquisa:", url);
    requisicaoURL(url);
    campoPesquisa.value = "";
}
function renderizarMidia(filmes) {
    filmesGrid.innerHTML = "";
    if (!filmes || filmes.length === 0) {
        filmesGrid.innerHTML = "<p>Nenhum filme encontrado.</p>";
        return;
    }
    filmes.forEach(filme => {
        const card = document.createElement("div");
        card.classList.add("card");
        const imagem = filme.poster_path ? IMAGE_BASE_URL + filme.poster_path : "";
        if (filme.title){
            card.innerHTML = `
                <img src="${imagem}" alt="${filme.title}">
                <h3>${filme.title}</h3>
                
        `;
        } else {
            card.innerHTML = `
            <img src="${imagem}" alt="${filme.title}">
            <h3>${filme.name}</h3>
            
        `;
        }

        card.addEventListener("click", () => {
            window.location.href = `pages/detalhe.html?id=${filme.id}&type=${filme.media_type}`;
        });
        filmesGrid.appendChild(card);
    });

}

function carregarTendenciasGeral() {
 const url = `${BASE_URL}/trending/all/week?api_key=${API_KEY}&language=pt-BR`;
 requisicaoURL(url);
}
function buscarFilmes() {
    const url = `${BASE_URL}/trending/movie/week?api_key=${API_KEY}&language=pt-BR`;
    requisicaoURL(url);
}
function buscarSeries() {
    const url = `${BASE_URL}/trending/tv/week?api_key=${API_KEY}&language=pt-BR`;
    requisicaoURL(url);
}
document.addEventListener("DOMContentLoaded", carregarTendenciasGeral);

botaoPesquisa.addEventListener ("click", pesquisaGeral);
campoPesquisa.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        pesquisaGeral();
    }
}
);
document.addEventListener("DOMContentLoaded", carregarTendenciasGeral);
inicio.addEventListener("click", carregarTendenciasGeral);
filmes.addEventListener("click", buscarFilmes);
series.addEventListener("click", buscarSeries);

window.addEventListener("load", function() {
    const loader = document.getElementById("loader");
    if (loader) {
        loader.style.transition = "opacity 3.0s ease";
        loader.style.opacity = "0";
        setTimeout(function() {
            loader.style.display = "none";
        }, 500);
    }
});
document.addEventListener("DOMContentLoaded", function() {
    const params = new URLSearchParams(window.location.search);
    const tipo = params.get("tipo");
    if (tipo === "filme") {
        buscarFilmes();
    } else if (tipo === "serie") {
        buscarSeries();
    } else {
        carregarTendenciasGeral();
    }
    carregarGeneros();
    document.getElementById("filtroGenero").addEventListener("change", filtrarPorGenero);
    
});

async function carregarGeneros (tipo = "movie") {
    const response = await fetch (
        `${BASE_URL}/genre/${tipo}/list?api_key=${API_KEY}&language=pt-BR`
    );
    const data = await response.json();
    const select = document.getElementById("filtroGenero");
    select.innerHTML = '<option value="">Todos os gêneros</option>';
    data.genres.forEach(genero => {
        const option = document.createElement("option");
        option.value = genero.id;
        option.textContent = genero.name;
        select.appendChild(option);
    });
}

function filtrarPorGenero() {
    const generoId = document.getElementById("filtroGenero").value;
    if (!generoId) {
        carregarTendenciasGeral();
        return;
    }
    let endpoint = "movie";
    if (tipo === "serie") {
        endpoint = "tv";
    }
    const url = `${BASE_URL}/discover/${endpoint}?api_key=${API_KEY}&with_genres=${generoId}&language=pt-BR`;
    requisicaoURL(url);
}