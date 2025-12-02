let allVinyls = [];

const albumGallery = document.querySelector(".albumGallery");
const albumlb = document.querySelector(".album-lightbox");




albumGallery.addEventListener("click", lighter);


// ===============================
// Cargar JSON
// ===============================
async function loadVinyls() {
    const response = await fetch('./vinyls.json');
    const data = await response.json();
    return data;
}

loadVinyls().then(vinyls => {
    allVinyls = vinyls;
    galleryinfo();
});

// ===============================
// Pintar galería
// ===============================
function galleryinfo() {
    albumGallery.innerHTML = "";
    allVinyls.forEach(element => {
        albumGallery.innerHTML += `
            <img data-id="${element.id}" src="${element.cover}" />
        `;
    });
}

// ===============================
// Lightbox al hacer click
// ===============================
function lighter(e) {
    if (e.target.tagName === "IMG") {
        let id = e.target.dataset.id;
        let album = allVinyls.find(album => album.id == id);

        // Generar contenido dinámico del lightbox
        albumlb.innerHTML = `
            <div class="lightbox-content">
                <img src="${album.cover}" />
                <div class="info">
                    <h1>${album.title}</h1>
                    <h2>${album.artist}</h2>
                    <p>${album.year}</p>
                    <div class="tracklist">
                        <h3>Tracklist</h3>
                        <ol class="tracklist-items"></ol>
                    </div>
                </div>
                <div id="close-btn">
                &times;
                </div>
            </div>
        `;
        const tracklistContainer = document.querySelector(".tracklist-items");
        const clsbtn = document.querySelector("#close-btn");

        album.tracklist.forEach(track => {
        tracklistContainer.innerHTML += `<li>${track}</li>`;});

        // Seleccionar el nuevo contenedor recién generado
        const newLightboxContent = document.querySelector(".lightbox-content");

        // Sacar el color promedio
        getAverageColor(album.cover, function(color) {
            // Pintar el fondo dinámico
            newLightboxContent.style.backgroundColor = color;

            // Sacar el mejor color para el texto (blanco o negro)
            const textColor = getTextColorFromBackground(color);

            // Aplicar color a todos los elementos dentro del lightbox
            newLightboxContent.querySelectorAll("*").forEach(el => {
                el.style.color = textColor;
            });
        });

        // Mostrar el lightbox
        albumlb.style.display = "flex";

        
        clsbtn.addEventListener("click", closer);
    }
}

function closer() {
    albumlb.style.display = "none";
}

// ===============================
// Sacar color promedio del cover
// ===============================
function getAverageColor(imgSrc, callback) {
    const img = new Image();
    img.crossOrigin = "Anonymous";

    img.onload = function () {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0, img.width, img.height);

        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const data = imageData.data;

        let r = 0, g = 0, b = 0;
        let totalPixels = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
        }

        r = Math.floor(r / totalPixels);
        g = Math.floor(g / totalPixels);
        b = Math.floor(b / totalPixels);

        const rgbString = `rgb(${r}, ${g}, ${b})`;
        callback(rgbString);
    };

    img.src = imgSrc;
}

// ===============================
// Elegir blanco o negro según fondo
// ===============================
function getTextColorFromBackground(rgbString) {
    const rgb = rgbString.match(/\d+/g).map(Number);
    const [r, g, b] = rgb;

    const luminance = (0.299 * r) + (0.587 * g) + (0.114 * b);

    return luminance > 150 ? "black" : "white";
}