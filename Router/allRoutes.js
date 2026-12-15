import Route from "./Route.js";

//Définir ici vos routes
export const allRoutes = [
    new Route("/", "Accueil", "/pages/home.html"),
    new Route("/galerie", "Galerie", "/pages/galerie.html")
];

//Le titre s'affiche comme ceci : Route.titre - websiteName
export const websiteName = "Quai Antique";