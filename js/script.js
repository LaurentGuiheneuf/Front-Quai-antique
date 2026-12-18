const tokenCookieName = "accesstoken";
const signoutButton = document.getElementById("signout-btn");
const roleCookieName="role";
const apiUrl = "https://quaiantique16.alwaysdata.net/api/";

signoutButton?.addEventListener("click", signout);

function signout(){
    eraseCookie(tokenCookieName);
    eraseCookie(roleCookieName);
    window.location.reload();
}

function setToken(token){
    setCookie(tokenCookieName,token,7);
}

function getToken(){
    return getCookie(tokenCookieName);
}


function setCookie(name,value,days) {
    let expires = "";
    if (days) {
        let date = new Date();
        date.setTime(date.getTime() + (days*24*60*60*1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

function getCookie(name) {
    let nameEQ = name + "=";
    let ca = document.cookie.split(';');
    for(const element of ca) {
        let c = element;
        while (c.startsWith(' ')) c = c.substring(1,c.length);
        if (c.startsWith(nameEQ)) return c.substring(nameEQ.length,c.length);
    }
    return null;
}

function eraseCookie(name) {   
    document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function isConnected(){
    if (getToken() == null || getToken()==undefined){
        return false;
    } else{
        return true;
    }
}

function getRole(){
    const role = getCookie(roleCookieName);
    if (!role) {
        return null;
    }

    const normalizedRole = role.replace(/^ROLE_/i, "").toLowerCase();
    return normalizedRole === "user" ? "client" : normalizedRole;
}

function showAndHideElementForRoles(){
    const userConnected= isConnected();
    const role=getRole();

    document.querySelectorAll("[data-show]").forEach((element) => {
        let shouldShow;
        switch(element.dataset.show){
            case 'disconnected':
                shouldShow = !userConnected;
                break;
            case 'connected':
                shouldShow = userConnected;
                break;
            case 'admin' :
                shouldShow = userConnected && role === "admin";
                break;
            case 'client' :
                shouldShow = userConnected && role === "client";
                break;
            default:
                return;
        }
        element.classList.toggle("d-none", !shouldShow);
    });
}

function getInfosUser(){
    let myHeaders = new Headers();
    myHeaders.append("X-AUTH-TOKEN", getToken());

let requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };
    fetch(apiUrl+"account/me", requestOptions)
    .then (response=>{
        if (response.ok){
            return response.json();
        }
        else {
            console.log("Impossible de récupérer les inforamtions");
            return null;
        }
    })
    .then(result => {
        if (result) {
            return result;
        }
    })
    .catch(error => {
        console.log("Erreur dans la récupéréation", error);
    });
}

if (isConnected()) {
    getInfosUser();
}

