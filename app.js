async function getWeather() {

    const city = document.getElementById("cityInput").value.trim();

    const error = document.getElementById("error");
    const loading = document.getElementById("loading");
    const weatherCard = document.getElementById("weatherCard");
    const searchBtn = document.getElementById("searchBtn");

    if (city === "") {
        error.innerText = "Please enter a city name!";
        weatherCard.hidden = true;
        return;
    }

    error.innerText = "";
    weatherCard.hidden = true;
    loading.hidden = false;
    searchBtn.disabled = true;

    try {

        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city!");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather!");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        const temperature = current.temperature_2m;
        const humidity = current.relative_humidity_2m;
        const feels = current.apparent_temperature;
        const wind = current.wind_speed_10m;
        const code = current.weather_code;
        const isDay = current.is_day;

        let description = "";
        let icon = "";

        if (code === 0) {
            description = "Clear Sky";
            icon = isDay ? "☀️" : "🌙";
        }
        else if (code === 1) {
            description = "Mainly Clear";
            icon = "🌤️";
        }
        else if (code === 2) {
            description = "Partly Cloudy";
            icon = "⛅";
        }
        else if (code === 3) {
            description = "Overcast";
            icon = "☁️";
        }
        else if ([45, 48].includes(code)) {
            description = "Foggy";
            icon = "🌫️";
        }
        else if ([51, 53, 55, 56, 57].includes(code)) {
            description = "Drizzle";
            icon = "🌦️";
        }
        else if ([61, 63, 65, 66, 67].includes(code)) {
            description = "Rainy";
            icon = "🌧️";
        }
        else if ([71, 73, 75, 77].includes(code)) {
            description = "Snowy";
            icon = "❄️";
        }
        else if ([80, 81, 82].includes(code)) {
            description = "Rain Showers";
            icon = "🌧️";
        }
        else if ([85, 86].includes(code)) {
            description = "Snow Showers";
            icon = "🌨️";
        }
        else if ([95, 96, 99].includes(code)) {
            description = "Thunderstorm";
            icon = "⛈️";
        }
        else {
            description = "Unknown Weather";
            icon = "🌡️";
        }

        document.getElementById("city").innerText =
            `${location.name}, ${location.country}`;

        document.getElementById("temperature").innerText =
            `${temperature}°C`;

        document.getElementById("description").innerText =
            description;

        document.getElementById("humidity").innerText =
            `${humidity}%`;

        document.getElementById("wind").innerText =
            `${wind} km/h`;

        document.getElementById("feels").innerText =
            `${feels}°C`;

        document.getElementById("weatherIcon").innerText = icon;

        document.getElementById("date").innerText =
            `Updated: ${current.time.replace("T", " ")}`;

        weatherCard.hidden = false;

    }

    catch (err) {

        console.error(err);
        error.innerText = err.message;

    }

    finally {

        loading.hidden = true;
        searchBtn.disabled = false;

    }

}

document.getElementById("cityInput").addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});