
// Common Weather Condition Function
function getWeatherInfo(code) {
    if (code === 0) {
        return { condition: "Clear Sky", icon: "☀️" };
    } else if ([1, 2, 3].includes(code)) {
        return { condition: "Partly Cloudy", icon: "⛅" };
    } else if ([45, 48].includes(code)) {
        return { condition: "Foggy", icon: "🌫️" };
    } else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return { condition: "Rainy", icon: "🌧️" };
    } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return { condition: "Snowy", icon: "❄️" };
    } else if ([95, 96, 99].includes(code)) {
        return { condition: "Thunderstorm", icon: "⛈️" };
    }

    return { condition: "Unknown", icon: "🌡️" };
}


// Change Background According to Weather
function changeWeatherBackground(code) {

    if (code === 0) {
        document.body.style.backgroundImage = 'url("sunny.jpg")';
    } 
    else if ([1, 2, 3, 45, 48].includes(code)) {
        document.body.style.backgroundImage = 'url("cloudy.jpg")';
    } 
    else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        document.body.style.backgroundImage = 'url("rainy.jpg")';
    } 
    else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        document.body.style.backgroundImage = 'url("snowy.jpg")';
    } 
    else if ([95, 96, 99].includes(code)) {
        document.body.style.backgroundImage = 'url("stormy.jpg")';
    }
}


async function getWeather() {

    document.getElementById("loading").style.display = "block";

    const city = document.getElementById("cityInput").value.trim() || "Mumbai";

    try {

        // Get City Coordinates
        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

        const geoResponse = await fetch(geoURL);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("City not found! Please enter a valid city name.");
            return;
        }

        const latitude = geoData.results[0].latitude;
        const longitude = geoData.results[0].longitude;
        const cityName = geoData.results.find(place =>
           place.name.toLowerCase() === city.toLowerCase()
            )?.name || geoData.results[0].name;

        // Get Live Weather
        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);
        const weatherData = await weatherResponse.json();

        const current = weatherData.current;
        const code = current.weather_code;

        // Current Weather Condition
        const weatherInfo = getWeatherInfo(code);

        // Change Weather Background
        changeWeatherBackground(code);

        // Display Current Weather
        document.getElementById("cityName").innerText = cityName;

        document.getElementById("temperature").innerText =
            current.temperature_2m + "°C";

        document.getElementById("condition").innerText =
            weatherInfo.condition;

        document.querySelector(".weather-icon").innerText =
            weatherInfo.icon;

        document.getElementById("humidity").innerText =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").innerText =
            current.wind_speed_10m + " km/h";

        // Feels Like Temperature
        document.getElementById("feelsLike").innerText =
            current.apparent_temperature + "°C";


        // 7-Day Weather Forecast
        const forecast = weatherData.daily;

        const forecastContainer =
            document.getElementById("forecastContainer");

        forecastContainer.innerHTML = "";

        for (let i = 0; i < forecast.time.length; i++) {

            const date = new Date(forecast.time[i] + "T00:00:00");

            const day = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            const weatherCode = forecast.weather_code[i];

            const forecastInfo = getWeatherInfo(weatherCode);

            forecastContainer.innerHTML += `
                <div class="forecast-card">

                    <h3>${day}</h3>

                    <div class="forecast-icon">
                        ${forecastInfo.icon}
                    </div>

                    <p>${forecastInfo.condition}</p>

                    <p><b>${forecast.temperature_2m_max[i]}°C</b></p>

                    <p>${forecast.temperature_2m_min[i]}°C</p>

                </div>
            `;
        }

    } catch (error) {

        alert("Unable to fetch weather. Please check your internet connection.");
        console.error(error);

    } finally {

        document.getElementById("loading").style.display = "none";

    }
}


// Load Mumbai Weather When Page Opens
getWeather();
