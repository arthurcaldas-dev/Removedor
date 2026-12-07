
import { removeBackground } from "@imgly/background-removal";

// Elementos da página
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

// Variáveis
let selectedFile = null;
let resultBlob = null;
let originalURL = null;
let resultURL = null;
let processing = false;

// Selecionar imagem
selectButton.addEventListener("click", () => {
    fileInput.click();
});

uploadArea.addEventListener("click", (event) => {
    if (event.target !== selectButton) {
        fileInput.click();
    }
});

// Receber imagem
fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (file) {
        loadImage(file);
    }
});

// Carregar imagem
function loadImage(file) {

    if (!file.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido.");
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

    resultImage.classList.add("hidden");
    placeholder.classList.remove("hidden");

    downloadButton.classList.add("hidden");
    progressArea.classList.add("hidden");

    uploadArea.classList.add("hidden");
    editor.classList.remove("hidden");

    removeButton.disabled = false;
    removeButton.textContent = "✦ Remover fundo";
}

// Arrastar e soltar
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

// Remover fundo com IA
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

    try {

        const blob = await removeBackground(selectedFile, {

            model: "medium",

            output: {
                format: "image/png",
                quality: 1
            },

            publicPath:
                "https://staticimgly.com/@imgly/background-removal-data/1.7.0/",

            progress: (key, current, total) => {

                if (total > 0) {

                    const percentage = Math.round(
                        (current / total) * 100
                    );

                    progressFill.style.width = percentage + "%";
                    progressPercent.textContent = percentage + "%";
                }

                statusText.textContent = "Processando: " + key;
            }
        });

        resultBlob = blob;

        resultURL = URL.createObjectURL(blob);

        resultImage.src = resultURL;

        resultImage.classList.remove("hidden");
        placeholder.classList.add("hidden");

        progressFill.style.width = "100%";
        progressPercent.textContent = "100%";

        statusText.textContent = "Imagem processada com sucesso!";

        downloadButton.classList.remove("hidden");

    } catch (error) {

        console.error("Erro ao remover fundo:", error);

        statusText.textContent =
            "Não foi possível processar a imagem.";

        alert(
            "Ocorreu um erro ao remover o fundo. " +
            "Verifique sua conexão com a internet e tente novamente."
        );

    } finally {

        processing = false;

        removeButton.disabled = false;
        resetButton.disabled = false;

        removeButton.textContent = "✦ Remover fundo";
    }
});

// Baixar resultado
downloadButton.addEventListener("click", () => {

    if (!resultBlob) return;

    const link = document.createElement("a");

    link.href = resultURL;
    link.download = "imagem-sem-fundo.png";

    document.body.appendChild(link);
    link.click();
    link.remove();
});

// Limpar URLs temporárias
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

// Escolher outra imagem
resetButton.addEventListener("click", () => {

    if (processing) return;

    clearURLs();

    selectedFile = null;
    resultBlob = null;

    fileInput.value = "";

    editor.classList.add("hidden");
    uploadArea.classList.remove("hidden");

    progressArea.classList.add("hidden");
    downloadButton.classList.add("hidden");

    resultImage.classList.add("hidden");
    placeholder.classList.remove("hidden");
});
