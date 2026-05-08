// ---------------------------------------------------------------
// 🔑 CLÉ API OpenWeatherMap
// Remplace "VOTRE_CLÉ_ICI" par ta vraie clé (voir Étape 4)
// ---------------------------------------------------------------
const API_KEY = "VOTRE_CLÉ_API_ICI";//remplace par ta clé API s'il te plait

// ---------------------------------------------------------------
// 📍 SÉLECTION DES ÉLÉMENTS HTML
// On "attrape" les éléments du DOM pour pouvoir les modifier en JS
// document.getElementById("id") renvoie l'élément HTML correspondant
// ---------------------------------------------------------------
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");
const errorMsg = document.getElementById("error-msg");
const loadingMsg = document.getElementById("loading-msg");

// Éléments à remplir avec les données météo
const elCityName = document.getElementById("city-name");
const elCountry = document.getElementById("country-code");
const elIcon = document.getElementById("weather-icon");
const elTemp = document.getElementById("temperature");
const elDesc = document.getElementById("weather-desc");
const elFeelsLike = document.getElementById("feels-like");
const elHumidity = document.getElementById("humidity");
const elWind = document.getElementById("wind");
const elPressure = document.getElementById("pressure");


// ---------------------------------------------------------------
// ⌨️  ÉVÉNEMENT CLAVIER
// Permet de lancer la recherche en appuyant sur "Entrée"
// "keydown" se déclenche à chaque appui d'une touche
// ---------------------------------------------------------------
cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {   // Si la touche est "Entrée"
    searchWeather();             // On lance la recherche
  }
});


// ---------------------------------------------------------------
// 🔍 FONCTION PRINCIPALE : searchWeather()
// Appelée au clic sur le bouton OU à l'appui sur Entrée
// ---------------------------------------------------------------
function searchWeather() {

  // Récupère le texte tapé par l'utilisateur et supprime les espaces
  const city = cityInput.value.trim();

  // Si le champ est vide, on ne fait rien
  if (!city) return;

  // --- Réinitialise l'interface avant chaque nouvelle recherche ---
  hideElement(weatherCard);   // Cache la carte de résultat
  hideElement(errorMsg);      // Cache les erreurs précédentes
  showElement(loadingMsg);    // Affiche "Chargement..."

  // --- Construction de l'URL de l'API ---
  // On envoie : la ville, l'unité (metric = Celsius), la langue et notre clé
  const url = `https://api.openweathermap.org/data/2.5/weather`
    + `?q=${encodeURIComponent(city)}`  // encodeURIComponent gère les accents
    + `&units=metric`                   // Température en Celsius
    + `&lang=fr`                        // Descriptions en français
    + `&appid=${API_KEY}`;

  // --- Appel API avec fetch() ---
  // fetch() est asynchrone : il retourne une "Promesse" (Promise)
  // .then() s'exécute quand la réponse arrive
  // .catch() s'exécute en cas d'erreur réseau
  fetch(url)
    .then(function (response) {
      // La réponse HTTP arrive. Si le statut n'est pas 200 (OK),
      // on lance une erreur manuellement pour passer dans le .catch()
      if (!response.ok) {
        throw new Error("Ville non trouvée");
      }
      // Convertit la réponse en objet JavaScript (JSON → objet JS)
      // .json() est aussi asynchrone, donc on retourne une autre promesse
      return response.json();
    })
    .then(function (data) {
      // Ici, data contient toutes les données météo
      // On appelle la fonction qui met à jour l'interface
      hideElement(loadingMsg);
      displayWeather(data);
    })
    .catch(function (error) {
      // En cas d'erreur (ville inconnue, pas internet, etc.)
      console.error("Erreur :", error); // Affiche l'erreur dans la console
      hideElement(loadingMsg);
      showElement(errorMsg);            // Affiche le message d'erreur
    });
}


// ---------------------------------------------------------------
// 🌤️  FONCTION D'AFFICHAGE : displayWeather(data)
// Reçoit l'objet JSON de l'API et met à jour tous les éléments HTML
// ---------------------------------------------------------------
function displayWeather(data) {

  // --- Extraction des données depuis l'objet JSON ---
  // data.name         → nom de la ville (ex: "Paris")
  // data.sys.country  → code pays (ex: "FR")
  // data.main.temp    → température en °C (nombre décimal)
  // Math.round()      → arrondit au nombre entier le plus proche
  const cityName = data.name;
  const country = data.sys.country;
  const temp = Math.round(data.main.temp);
  const feelsLike = Math.round(data.main.feels_like);
  const humidity = data.main.humidity;         // En %
  const pressure = data.main.pressure;         // En hPa
  const windSpeed = Math.round(data.wind.speed * 3.6); // m/s → km/h (× 3.6)
  const description = data.weather[0].description;       // Ex: "ciel dégagé"
  const weatherId = data.weather[0].id;                // Code numérique

  // --- Conversion du code météo en emoji ---
  const icon = getWeatherEmoji(weatherId);

  // --- Injection des données dans le HTML ---
  // .textContent modifie le texte d'un élément
  elCityName.textContent = cityName;
  elCountry.textContent = country;
  elIcon.textContent = icon;
  elTemp.textContent = temp;
  elDesc.textContent = description;
  elFeelsLike.textContent = `${feelsLike} °C`;
  elHumidity.textContent = `${humidity} %`;
  elWind.textContent = `${windSpeed} km/h`;
  elPressure.textContent = `${pressure} hPa`;

  // --- Affiche la carte météo ---
  weatherCard.style.display = "block";
}


// ---------------------------------------------------------------
// 😀 FONCTION UTILITAIRE : getWeatherEmoji(id)
// Convertit le code météo OpenWeatherMap en emoji lisible
// Voir la liste complète : https://openweathermap.org/weather-conditions
// ---------------------------------------------------------------
function getWeatherEmoji(id) {
  if (id >= 200 && id < 300) return "⛈️";   // Orage
  if (id >= 300 && id < 400) return "🌦️";   // Bruine
  if (id >= 500 && id < 600) return "🌧️";   // Pluie
  if (id >= 600 && id < 700) return "❄️";    // Neige
  if (id >= 700 && id < 800) return "🌫️";   // Brume/brouillard
  if (id === 800) return "☀️";    // Ciel dégagé
  if (id === 801) return "🌤️";   // Quelques nuages
  if (id === 802) return "⛅";    // Nuages épars
  if (id >= 803) return "☁️";    // Nuageux/couvert
  return "🌡️";                               // Cas par défaut
}


// ---------------------------------------------------------------
// 🛠️  FONCTIONS UTILITAIRES
// Simplifient l'affichage/masquage des éléments HTML
// elem.style.display contrôle la visibilité CSS en JS
// ---------------------------------------------------------------
function showElement(elem) {
  elem.style.display = "block";
}

function hideElement(elem) {
  elem.style.display = "none";
}