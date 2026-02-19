const express = require('express');
const router = express.Router();
const axios = require('axios');

// Mock weather data for demo (when no API key)
const getMockWeather = (city) => {
    const mockData = [
        { city: 'Delhi', temp: 32, tempMin: 22, tempMax: 38, humidity: 55, windSpeed: 12, rainProb: 20, description: 'Partly cloudy', icon: '02d' },
        { city: 'Mumbai', temp: 30, tempMin: 26, tempMax: 33, humidity: 80, windSpeed: 18, rainProb: 65, description: 'Light rain', icon: '10d' },
        { city: 'Lucknow', temp: 35, tempMin: 24, tempMax: 40, humidity: 45, windSpeed: 10, rainProb: 10, description: 'Clear sky', icon: '01d' },
        { city: 'Patna', temp: 33, tempMin: 23, tempMax: 38, humidity: 60, windSpeed: 14, rainProb: 30, description: 'Scattered clouds', icon: '03d' },
        { city: 'Hyderabad', temp: 28, tempMin: 22, tempMax: 32, humidity: 70, windSpeed: 16, rainProb: 50, description: 'Moderate rain', icon: '09d' },
    ];
    const found = mockData.find(d => d.city.toLowerCase() === city.toLowerCase());
    return found || { city, temp: 30, tempMin: 22, tempMax: 36, humidity: 58, windSpeed: 13, rainProb: 25, description: 'Partly cloudy', icon: '02d' };
};

const get7DayForecast = (rainProb) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const rain = Math.max(0, Math.min(100, rainProb + (Math.random() * 30 - 15)));
        const temp = Math.round(28 + Math.random() * 12);
        return {
            day: days[d.getDay()],
            date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            temp,
            tempMin: temp - Math.round(Math.random() * 8 + 4),
            rain: Math.round(rain),
            icon: rain > 60 ? '10d' : rain > 30 ? '03d' : '01d'
        };
    });
};

const getIrrigationAdvice = (temp, humidity, rainProb) => {
    if (rainProb > 70) {
        return {
            advice: 'Heavy rain expected. Stop irrigation for next 2 days.',
            adviceHindi: 'भारी वर्षा की संभावना है। अगले 2 दिन सिंचाई बंद रखें।',
            waterSaved: Math.round(12000 + Math.random() * 5000),
            urgency: 'stop'
        };
    } else if (rainProb > 40) {
        return {
            advice: 'Moderate rain expected. Reduce irrigation by 50%.',
            adviceHindi: 'मध्यम वर्षा संभव है। सिंचाई 50% कम करें।',
            waterSaved: Math.round(6000 + Math.random() * 3000),
            urgency: 'reduce'
        };
    } else if (temp > 37) {
        return {
            advice: 'Extreme heat. Irrigate early morning or evening only.',
            adviceHindi: 'अत्यधिक गर्मी। केवल सुबह जल्दी या शाम को सिंचाई करें।',
            waterSaved: 0,
            urgency: 'morning'
        };
    } else {
        return {
            advice: 'Normal conditions. Irrigate as per crop schedule.',
            adviceHindi: 'सामान्य स्थिति। फसल कार्यक्रम के अनुसार सिंचाई करें।',
            waterSaved: 0,
            urgency: 'normal'
        };
    }
};

router.get('/', async (req, res) => {
    const { city = 'Lucknow', lat, lon } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    try {
        let weatherData;

        if (apiKey && apiKey !== 'your_openweather_api_key_here') {
            // Use real OpenWeatherMap API
            const url = lat && lon
                ? `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
                : `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
            const response = await axios.get(url);
            const d = response.data;
            const rainProb = d.rain ? Math.min(100, Math.round((d.rain['1h'] || 0) * 20)) : 20;
            weatherData = {
                city: d.name,
                temp: Math.round(d.main.temp),
                tempMin: Math.round(d.main.temp_min),
                tempMax: Math.round(d.main.temp_max),
                humidity: d.main.humidity,
                windSpeed: Math.round(d.wind.speed * 3.6),
                rainProb,
                description: d.weather[0].description,
                icon: d.weather[0].icon
            };
        } else {
            // Use mock data
            weatherData = getMockWeather(city);
        }

        const irrigation = getIrrigationAdvice(weatherData.temp, weatherData.humidity, weatherData.rainProb);
        const forecast = get7DayForecast(weatherData.rainProb);

        res.json({
            success: true,
            current: weatherData,
            forecast,
            irrigation,
            voiceText: `आज ${weatherData.city} में अधिकतम तापमान ${weatherData.tempMax} डिग्री है। आर्द्रता ${weatherData.humidity} प्रतिशत है। बारिश की संभावना ${weatherData.rainProb} प्रतिशत है। ${irrigation.adviceHindi} ${irrigation.waterSaved > 0 ? `इससे ${irrigation.waterSaved.toLocaleString('hi-IN')} लीटर पानी की बचत होगी।` : ''}`
        });
    } catch (err) {
        const weatherData = getMockWeather(city);
        const irrigation = getIrrigationAdvice(weatherData.temp, weatherData.humidity, weatherData.rainProb);
        const forecast = get7DayForecast(weatherData.rainProb);
        res.json({
            success: true,
            current: weatherData,
            forecast,
            irrigation,
            voiceText: `आज ${weatherData.city} में अधिकतम तापमान ${weatherData.tempMax} डिग्री है। बारिश की संभावना ${weatherData.rainProb} प्रतिशत है। ${irrigation.adviceHindi}`
        });
    }
});

module.exports = router;
