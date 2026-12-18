(() => {
    const STORAGE_KEY = "quai-antique-profile";

    let profile = {};
    try {
        profile = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
        profile = {};
    }

    const nomInput = document.getElementById("NomInput");
    const prenomInput = document.getElementById("PrenomInput");
    const allergieInput = document.getElementById("AllergieInput");
    const convivesInput = document.getElementById("NbConvivesInput");

    if (nomInput) {
        nomInput.value = profile.lastName || nomInput.value;
    }
    if (prenomInput) {
        prenomInput.value = profile.firstName || "";
    }
    if (allergieInput) {
        allergieInput.value = profile.allergies || "";
    }
    if (convivesInput) {
        convivesInput.value = profile.guests || "";
    }

    const form = nomInput?.closest("form");
    form?.addEventListener("submit", (event) => {
        event.preventDefault();

        profile.firstName = prenomInput?.value || profile.firstName || "";
        profile.lastName = nomInput?.value || profile.lastName || "";
        profile.allergies = allergieInput?.value || "";
        profile.guests = convivesInput?.value || "";

        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    });
})();
