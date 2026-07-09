//^ html element
const forecastCards = document.querySelector(".forecast-cards");
const searchInput = document.querySelector("#searchBox");
const locationElement = document.querySelector("p.location");
const rainHours = document.querySelector(".rain-day-hours");
const imagesBox = document.querySelector(".city-items");
const clearALLBtn = document.querySelector("#clearALL");
//& app variables
const keyAPIs = `2a875fb990f343f5860130418251411`;
const BaseURL = `https://api.weatherapi.com/v1/forecast.json?key=${keyAPIs}`;
let locatin = `cairo`;
let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];

//? function

async function getWeather(locatin) {
    try {
        const response = await fetch(`${BaseURL}&q=${locatin}&days=7`);
        const data = await response.json();
        if (data.error) {
            throw new Error("RequestnFailed");
        }
        displayWeather(data);
    }
    catch {
        Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Please enter a valid city or location.",
        });
    }
}

function displayWeather(data) {
    locationElement.innerHTML = `<span class="city-name">${data.location.name}</span> ${data.location.country}`
    const weatherData = data.forecast.forecastday;
    // console.log(weatherData);
    const now = new Date();
    let cardsHTML = "";
    weatherData.forEach((day, index) => {
        const hourData = day.hour[now.getHours()];
        const date = new Date(day.date);
        const sun = day.astro;
        cardsHTML += `<div class = "${index === 0 ? "card active" : "card"}" data-index="${index}">
        <div class="card-header">
            <div class="day">${date.toLocaleDateString("en-us", { weekday: "long" })}</div>
            <div class="time">${now.getHours() > 12 ? now.getHours() - 12 : now.getHours()}:${String(now.getMinutes()).padStart(2, "0")} ${now.getHours() > 11 ? "Pm" : "Am"} </div>
        </div>

        <div class="card-body">
            <img src="./images/conditions/${day.day.condition.text}.svg  " alt="${day.day.condition.text}" />
            <div class="degree">${hourData.temp_c}C°</div>
        </div>

        <div class="card-data">
            <ul class="left-column">
                <li>Real Feel: <span class="real-feel">${hourData.feelslike_c}C°</span></li>
                <li>Wind: <span class="wind"></span>${hourData.wind_mph}Mph</li>
                <li>Pressure: <span class="pressure">${hourData.pressure_mb}Mb</span></li>
                <li>Humidity: <span class="humidity">${hourData.humidity}%</span></li>
            </ul>

            <ul class="right-column">
                <li>Sunrise: <span class="sunrise"> ${sun.sunrise}</span></li>
                <li>Sunset: <span class="sunset">${sun.sunset}</span></li>
            </ul>
        </div>
    </div>`
    });
    forecastCards.innerHTML = cardsHTML;

    rainInfo(weatherData[0])

    const cards = forecastCards.querySelectorAll(".card");
    cards.forEach(card => {
        card.addEventListener("click", (e) => {
            const cardActive = forecastCards.querySelector(".card.active");
            cardActive.classList.remove("active");
            card.classList.add("active");
            rainInfo(weatherData[e.currentTarget.dataset.index]);
        })
    })
    const exist = recentCities.some(e => e.city === data.location.name);
    if (!exist) {
        recentCities.push({ city: data.location.name, country: data.location.country });
        localStorage.setItem("recentCities", JSON.stringify(recentCities));
        displayImageCity(data.location.name, data.location.country);
    }
    else return;
}

function rainInfo(rainData) {
    const hoursElement = rainHours.querySelectorAll(".clock")
    hoursElement.forEach(e => {
        e.querySelector(".percent").style.height = `${rainData.hour[e.dataset.clock].chance_of_rain}%`;
    })
}

async function getImageCity(city) {
    const url = `https://api.unsplash.com/search/photos?page=1&query=${city}&client_id=maVgNo3IKVd7Pw7-_q4fywxtQCACntlNXKBBsFdrBzI&per_page=5&orientation=landscape`;
    const dataImage = await fetch(url);
    const responseImage = await dataImage.json();
    return responseImage.results;
}
async function displayImageCity(city, country) {
    const cityInfo = await getImageCity(city);
    if (cityInfo.length) {
        const random = Math.floor(Math.random() * 5);
        const cardImage = `
                    <div class="item">
                            <div class="city-image">
                                <img src="${cityInfo[random].urls.regular}" alt="Image for ${city} city" />
                            </div>
                            <div class="city-name">
                                <span class="city-name">${city}</span>, ${country}
                            </div>
                    </div>
`;
        imagesBox.innerHTML += cardImage;
    }
}

function success(posetion) {
    locatin = `${posetion.coords.latitude},${posetion.coords.longitude}`;
    getWeather(locatin)
}

function error() {
    getWeather("alex");
}
function searchWeather() {
    const city = searchInput.value.trim();

    if (!city) {
        searchInput.value = "";
        return;
    }
    getWeather(city);
    searchInput.value = "";
}

//* events
window.addEventListener("load", () => {
    navigator.geolocation.getCurrentPosition(success, error);
    recentCities.forEach((e) => {
        displayImageCity(e.city, e.country);
    })
})


searchInput.addEventListener("blur", searchWeather);
searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        searchWeather();
    }
});

clearALLBtn.addEventListener("click", () => {

    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            recentCities = [];
            localStorage.setItem("recentCities", JSON.stringify(recentCities));
            imagesBox.innerHTML = [];
            Swal.fire({
                title: "Deleted!",
                text: "Your file has been deleted.",
                icon: "success"
            });
        }
    });

});
