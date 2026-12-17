(() => {
const STORAGE_KEY = "quai-antique-gallery";
const defaultPhoto = "/images/salahgraphic-chef-4625935.jpg";
const MAX_IMAGE_DATA_LENGTH = 250000;

const defaultPhotos = Array.from({ length: 6 }, (_, index) => ({
    id: `photo-${index + 1}`,
    title: "Titre",
    image: defaultPhoto
}));

let photos = loadPhotos();
let editingPhotoId = null;
let deletingPhotoId = null;

function loadPhotos() {
    const savedPhotos = localStorage.getItem(STORAGE_KEY);

    if (!savedPhotos) {
        return [...defaultPhotos];
    }

    try {
        const parsedPhotos = JSON.parse(savedPhotos);
        return Array.isArray(parsedPhotos) ? parsedPhotos : [...defaultPhotos];
    } catch {
        return [...defaultPhotos];
    }
}

function showGalleryError(message) {
    const messageElement = document.getElementById("galleryMessage");
    messageElement.textContent = message;
    messageElement.classList.remove("d-none");
}

function clearGalleryError() {
    const messageElement = document.getElementById("galleryMessage");
    messageElement.textContent = "";
    messageElement.classList.add("d-none");
}

function compressImage(dataUrl) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            let scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
            let quality = 0.75;
            let compressedImage;

            do {
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext("2d");

                if (!context) {
                    reject(new Error("Impossible de traiter cette image."));
                    return;
                }

                context.fillStyle = "#fff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                compressedImage = canvas.toDataURL("image/jpeg", quality);

                if (compressedImage.length <= MAX_IMAGE_DATA_LENGTH) {
                    resolve(compressedImage);
                    return;
                }

                scale *= 0.8;
                quality = Math.max(0.55, quality - 0.05);
            } while (scale >= 0.3);

            resolve(compressedImage);
        };
        image.onerror = () => reject(new Error("Impossible de lire cette image."));
        image.src = dataUrl;
    });
}

async function savePhotos() {
    const photosToSave = await Promise.all(photos.map(async (photo) => {
        if (photo.image.startsWith("data:image/") && photo.image.length > MAX_IMAGE_DATA_LENGTH) {
            return { ...photo, image: await compressImage(photo.image) };
        }

        return photo;
    }));

    localStorage.setItem(STORAGE_KEY, JSON.stringify(photosToSave));
    photos = photosToSave;
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

function renderGallery() {
    const grid = document.getElementById("galleryGrid");

    if (!grid) {
        return;
    }

    grid.innerHTML = photos.map((photo) => `
        <div class="col">
            <div class="image-card text-white">
                <img class="w-100 rounded-5" src="${photo.image}" alt="${escapeHtml(photo.title)}">
                <p class="titre-image">${escapeHtml(photo.title)}</p>
                <div class="action-image-buttons">
                    <button data-show="admin" type="button" class="btn btn-outline-light edit-photo" data-photo-id="${photo.id}" aria-label="Modifier ${escapeHtml(photo.title)}">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button data-show="admin" type="button" class="btn btn-outline-light delete-photo" data-photo-id="${photo.id}" aria-label="Supprimer ${escapeHtml(photo.title)}">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

function readImage(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            resolve(null);
            return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
            try {
                resolve(await compressImage(reader.result));
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

function hideModal(modalElement) {
    bootstrap.Modal.getInstance(modalElement)?.hide();
}

document.getElementById("galleryGrid")?.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-photo");
    if (editButton) {
        editingPhotoId = editButton.dataset.photoId;
        deletingPhotoId = null;

        const photo = photos.find((item) => item.id === editingPhotoId);
        if (!photo) {
            return;
        }

        document.getElementById("EditionPhotoModalLabel").textContent = "Modifier la photo";
        document.getElementById("NamePhotoInput").value = photo.title;
        document.getElementById("ImageInput").value = "";
        bootstrap.Modal.getOrCreateInstance(document.getElementById("EditionPhotoModal")).show();
        return;
    }

    const deleteButton = event.target.closest(".delete-photo");
    if (deleteButton) {
        deletingPhotoId = deleteButton.dataset.photoId;
        editingPhotoId = null;

        const photo = photos.find((item) => item.id === deletingPhotoId);
        if (!photo) {
            return;
        }

        document.getElementById("deletePhotoTitle").textContent = photo.title;
        document.getElementById("deletePhotoImage").src = photo.image;
        bootstrap.Modal.getOrCreateInstance(document.getElementById("SupprimerPhotoModal")).show();
    }
});

const addPhotoButton = document.querySelector('[data-bs-target="#EditionPhotoModal"]:not(.edit-photo)');
if (addPhotoButton) {
    addPhotoButton.addEventListener("click", () => {
        editingPhotoId = null;
        document.getElementById("EditionPhotoModalLabel").textContent = "Ajouter une photo";
        document.getElementById("editionPhotoForm").reset();
    });
}

document.getElementById("editionPhotoForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const titleInput = document.getElementById("NamePhotoInput");
    const imageInput = document.getElementById("ImageInput");
    const title = titleInput.value.trim();

    if (!title) {
        titleInput.focus();
        return;
    }

    let image = null;

    try {
        image = await readImage(imageInput.files[0]);
    } catch (error) {
        showGalleryError(error.message);
        return;
    }

    const previousPhotos = photos;
    if (editingPhotoId) {
        photos = photos.map((photo) => photo.id === editingPhotoId
            ? { ...photo, title, image: image || photo.image }
            : photo);
    } else {
        photos = [{
            id: `photo-${Date.now()}`,
            title,
            image: image || defaultPhoto
        }, ...photos];
    }

    try {
        await savePhotos();
    } catch (error) {
        photos = previousPhotos;
        showGalleryError("L’enregistrement a échoué. Le stockage du navigateur est peut-être plein.");
        return;
    }

    clearGalleryError();
    renderGallery();
    hideModal(document.getElementById("EditionPhotoModal"));
});

document.getElementById("supprimerPhotoForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!deletingPhotoId) {
        return;
    }

    const previousPhotos = photos;
    photos = photos.filter((photo) => photo.id !== deletingPhotoId);

    try {
        await savePhotos();
    } catch {
        photos = previousPhotos;
        showGalleryError("La suppression n’a pas pu être enregistrée dans le navigateur.");
        return;
    }

    clearGalleryError();
    renderGallery();
    hideModal(document.getElementById("SupprimerPhotoModal"));
});

renderGallery();
})();
