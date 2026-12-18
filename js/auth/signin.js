const mailInput=document.getElementById("EmailInput");
const passwordInput=document.getElementById("PasswordInput");
const btnSignin=document.getElementById("btnSignin");
const signinForm=document.getElementById("signinForm");

btnSignin.addEventListener("click", checkCredentials);

function checkCredentials (){
    let dataForm = new FormData(signinForm);

        let myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    let raw = JSON.stringify({

        "username": dataForm.get("email"),
        "password": dataForm.get("mdp")
    });

    let requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    fetch(apiUrl+"login", requestOptions)
        .then(response => {
            if (response.ok) {
                return response.json();
            } else {
                mailInput.classList.add("is-invalid");
                passwordInput.classList.add("is-invalid");
                return null;
            }
        })
        .then(result => {
            if (!result) {
                return;
            }

            // il faudra récupérer le bon token
            const token = result.apiToken;
            setToken(token);
            //Placer ce token en cookie
            const role = Array.isArray(result.roles)
                ? result.roles[0]
                : (result.role || "ROLE_CLIENT");
            setCookie(roleCookieName, role, 7);

            let savedProfile = {};
            try {
                savedProfile = JSON.parse(localStorage.getItem("quai-antique-profile") || "{}");
            } catch {
                savedProfile = {};
            }
            localStorage.setItem("quai-antique-profile", JSON.stringify({
                firstName: result.firstName || savedProfile.firstName || "",
                lastName: result.lastName || savedProfile.lastName || "",
                email: dataForm.get("email"),
                allergies: savedProfile.allergies || "",
                guests: savedProfile.guests || ""
            }));
            mailInput.classList.remove("is-invalid");
            passwordInput.classList.remove("is-invalid");
            window.location.replace("/");
        })
        .catch(error => {
            console.log("error", error);
            alert(error.message);
        });
}