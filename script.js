
import { removeBackground } from "@imgly/background-removal";

// ==========================================
// ELEMENTOS DA PÁGINA
// ==========================================

const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const selectButton = document.getElementById("selectButton");

const editor = document.getElementById("editor");
const originalImage = document.getElementById("originalImage");
const resultImage = document.getElementById("resultImage");

const removeButton = document.getElementById("removeButton");
const resetButton = document.getElementById("resetButton");
const downloadButton = document.getElementById("downloadButton");

const progressArea = document.getElementById("progressArea");
const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");
const statusText = document.getElementById("statusText");

const placeholder = document.getElementById("placeholder");

// ==========================================
// CONFIGURAÇÕES
// ==========================================

const CONFIG = {
    model: "isnet_fp16",

    publicPath:
        "https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/",

    debug: true,

    output: {
        format: "image/png",
        quality: 1
    }
};

// ==========================================
// VARIÁVEIS
// ==========================================

let selectedFile = null;
let resultBlob = null;

let originalURL = null;
let resultURL = null;

let processing = false;

// ==========================================
// SELECIONAR IMAGEM
// ==========================================

selectButton.addEventListener("click", (event) => {
    event.stopPropagation();
    fileInput.click();
});

uploadArea.addEventListener("click", (event) => {
    if (event.target !== selectButton) {
        fileInput.click();
    }
});

// ==========================================
// RECEBER IMAGEM
// ==========================================

fileInput.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (file) {
        loadImage(file);
    }

});

// ==========================================
// CARREGAR IMAGEM
// ==========================================

function loadImage(file) {

    if (!file.type.startsWith("image/")) {
        alert("Selecione uma imagem válida.");
        return;
    }

    if (file.size > 15 * 1024 * 1024) {
        alert("A imagem deve ter no máximo 15 MB.");
        return;
    }

    if (processing) return;

    clearURLs();

    selectedFile = file;
    resultBlob = null;

    originalURL = URL.createObjectURL(file);

    originalImage.src = originalURL;

    resultImage.src = "";
    resultImage.classList.add("hidden");

    placeholder.classList.remove("hidden");

    downloadButton.classList.add("hidden");
    progressArea.classList.add("hidden");

    uploadArea.classList.add("hidden");
    editor.classList.remove("hidden");

    removeButton.disabled = false;
    resetButton.disabled = false;

    removeButton.textContent = "✦ Remover fundo";

    statusText.textContent = "Aguardando processamento...";

    progressFill.style.width = "0%";
    progressPercent.textContent = "0%";
}

// ==========================================
// ARRASTAR E SOLTAR
// ==========================================

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    uploadArea.classList.add("dragover");

});

uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("dragover");

});

uploadArea.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadArea.classList.remove("dragover");

    const file = event.dataTransfer.files[0];

    if (file) {
        loadImage(file);
    }

});

// ==========================================
// REMOVER FUNDO COM INTELIGÊNCIA ARTIFICIAL
// ==========================================

removeButton.addEventListener("click", async () => {

    if (!selectedFile || processing) return;

    processing = true;

    removeButton.disabled = true;
    resetButton.disabled = true;

    downloadButton.classList.add("hidden");

    progressArea.classList.remove("hidden");

    statusText.textContent = "Inicializando inteligência artificial...";

    progressPercent.textContent = "0%";

    progressFill.style.width = "0%";

    console.log("================================");
    console.log("REMOVEBG - INICIANDO PROCESSAMENTO");
    console.log("Modelo:", CONFIG.model);
    console.log("Arquivo:", selectedFile.name);
    console.log("Tamanho:", selectedFile.size);
    console.log("================================");

    try {

        statusText.textContent = "Carregando modelo de IA...";

        const blob = await removeBackground(
            selectedFile,
            {
                ...CONFIG,

                progress: (key, current, total) => {

                    console.log(
                        "Progresso:",
                        key,
                        current,
                        total
                    );

                    if (total > 0) {

                        const percentage = Math.min(
                            100,
                            Math.round((current / total) * 100)
                        );

                        progressFill.style.width =
                            percentage + "%";

                        progressPercent.textContent =
                            percentage + "%";
                    }

                    if (key) {

                        statusText.textContent =
                            "Processando: " + key;

                    }

                }
            }
        );

        // Verificar resultado

        if (!blob || blob.size === 0) {
            throw new Error(
                "A inteligência artificial retornou uma imagem vazia."
            );
        }

        resultBlob = blob;

        // Criar URL do resultado

        resultURL = URL.createObjectURL(blob);

        resultImage.src = resultURL;

        resultImage.classList.remove("hidden");

        placeholder.classList.add("hidden");

        // Finalizar progresso

        progressFill.style.width = "100%";

        progressPercent.textContent = "100%";

        statusText.textContent =
            "Fundo removido com sucesso!";

        // Mostrar download

        downloadButton.classList.remove("hidden");

        console.log("================================");
        console.log("REMOVEBG - SUCESSO");
        console.log("Tamanho do resultado:", blob.size);
        console.log("================================");

    } catch (error) {

        console.error("================================");
        console.error("ERRO NO REMOVEBG:");
        console.error(error);
        console.error("================================");

        statusText.textContent =
            "Falha ao processar a imagem.";

        progressFill.style.width = "0%";

        progressPercent.textContent = "Erro";

        let mensagem = "Não foi possível remover o fundo.";

        if (error.message) {
            mensagem += "\n\nDetalhes: " + error.message;
        }

        mensagem +=
            "\n\nAbra o console do navegador para verificar o erro completo.";

        alert(mensagem);

    } finally {

        processing = false;

        removeButton.disabled = false;

        resetButton.disabled = false;

        removeButton.textContent = "✦ Remover fundo";

    }

});

// ==========================================
// BAIXAR IMAGEM
// ==========================================

downloadButton.addEventListener("click", () => {

    if (!resultBlob || !resultURL) return;

    const link = document.createElement("a");

    link.href = resultURL;

    link.download = "imagem-sem-fundo.png";

    document.body.appendChild(link);

    link.click();

    link.remove();

});

// ==========================================
// LIMPAR URLS TEMPORÁRIAS
// ==========================================

function clearURLs() {

    if (originalURL) {

        URL.revokeObjectURL(originalURL);

        originalURL = null;

    }

    if (resultURL) {

        URL.revokeObjectURL(resultURL);

        resultURL = null;

    }

}

// ==========================================
// ESCOLHER OUTRA IMAGEM
// ==========================================

resetButton.addEventListener("click", () => {

    if (processing) return;

    clearURLs();

    selectedFile = null;

    resultBlob = null;

    fileInput.value = "";

    originalImage.src = "";

    resultImage.src = "";

    editor.classList.add("hidden");

    uploadArea.classList.remove("hidden");

    progressArea.classList.add("hidden");

    downloadButton.classList.add("hidden");

    resultImage.classList.add("hidden");

    placeholder.classList.remove("hidden");

    progressFill.style.width = "0%";

    progressPercent.textContent = "0%";

    statusText.textContent = "Aguardando imagem...";

});
