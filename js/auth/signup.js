const inputNom = document.getElementById('NomInput');
const inputPrenom = document.getElementById('PrenomInput');
const inputEmail = document.getElementById('EmailInput');
const inputPassword = document.getElementById('PasswordInput');
const inputValidationPassword = document.getElementById('ValidationPasswordInput');
const btnValidation = document.getElementById('btn-validation-inscription');
const formInscription = document.getElementById("formulaireInscription");

inputNom.addEventListener('keyup', validateForm);
inputPrenom.addEventListener('keyup', validateForm);
inputEmail.addEventListener('keyup', validateForm);
inputPassword.addEventListener('keyup', validateForm);
inputValidationPassword.addEventListener('keyup', validateForm);
btnValidation.addEventListener("click", InscrireUtilisateur)

function validateForm() {
    const nomOk=validateRequired(inputNom);
    const prenomOk=validateRequired(inputPrenom);
    const emailOk=validateMail(inputEmail);
    const passwordOk=validatePassword(inputPassword);
    const validationPwdOK=validateConfirmationPassword(inputPassword,inputValidationPassword);
    

    if(nomOk && prenomOk && emailOk && passwordOk && validationPwdOK){
        btnValidation.disabled = false;
    }
    else{
        btnValidation.disabled = true;
    }
}

function validateRequired(input){
    if(input.value !=''){
        input.classList.add('is-valid');
        input.classList.remove('is-invalid');
        return true;
    }
    else{
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        return false;
    }
}

function validateMail(input){
    //Définir mon regex
    const emailRegex = /^[^@\s]+@[^@\s.]+\.[^@\s.]+$/;
    const mailUser = input.value;
    if(mailUser.match(emailRegex)){
        input.classList.add("is-valid");
        input.classList.remove("is-invalid"); 
        return true;
    }
    else{
        input.classList.remove("is-valid");
        input.classList.add("is-invalid");
        return false;
    }
}

function validatePassword(input){
    //Définir mon regex
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{8,}$/;
    const passwordUser = input.value;
    if(passwordUser.match(passwordRegex)){
        input.classList.add("is-valid");
        input.classList.remove("is-invalid"); 
        return true;
    }
    else{
        input.classList.remove("is-valid");
        input.classList.add("is-invalid");
        return false;
    }
}

function validateConfirmationPassword(inputPwd, inputConfirmPwd){
    if(inputPwd.value == inputConfirmPwd.value){
        inputConfirmPwd.classList.add("is-valid");
        inputConfirmPwd.classList.remove("is-invalid");
        return true;
    }
    else{
        inputConfirmPwd.classList.add("is-invalid");
        inputConfirmPwd.classList.remove("is-valid");
        return false;
    }
}

function InscrireUtilisateur() {
    let dataForm = new FormData(formInscription);

    let myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    let raw = JSON.stringify({
        "firstName": dataForm.get("nom"),
        "lastName": dataForm.get("prenom"),
        "email": dataForm.get("email"),
        "password": dataForm.get("mdp")
    });

    let requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    fetch(apiUrl+"registration", requestOptions)
        .then(response => {
            if (response.ok) {
                return response.json();
            } else {
                // On lève une erreur pour stopper la chaîne et passer directement au .catch()
                throw new Error("Erreur lors de l'inscription.");
            }
        })
        .then(result => {
            const prenomValue = dataForm.get("prenom");
            const prenom = typeof prenomValue === "string" ? prenomValue : "";

            localStorage.setItem("quai-antique-profile", JSON.stringify({
                firstName: dataForm.get("nom"),
                lastName: prenom,
                email: dataForm.get("email")
            }));
            alert("Bravo " + prenom + ", vous êtes maintenant inscrit et vous pouvez vous connecter");
            document.location.href = "/signin";
        })
        .catch(error => {
            console.log("error", error);
            alert(error.message);
        });
}
