// script.js

// Task 5: API Integration - Replace the placeholder with your actual OpenWeatherMap API key
const API_KEY = "7900aaa7adbc4a7d137b0f9182348cef";  
const DEFAULT_CITY = 'London';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchButton =  document.getElementById('search-btn');
const feedback =  document.getElementById('validation-feedback');
const toggleButton =  document.getElementById('toggle-unit-btn');
//current weather elements
const currentCityEl = document.getElementById('current-city');
const tempValueEl = document.getElementById('temp-value');
const tempUnitEl = document.getElementById('temp-unit');
const iconEl = document.getElementById('current-icon');
const descriptionEl = document.getElementById('current-description');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const forecastContainer = document.getElementById('forecast-cards');
let isCelsius=true;
const toFahrenheit =(celsius)=>(celsius*9/5)+32;

//task 4:iterative button functionality

function toggleTemperatureUnit(){
    let currentTemp = parseFloat(tempValueEl.textCcontent);
    const extractTemp = (element)=>parseFloat(element.textContent.match(/[\d.]+/)[0]);
    let currentFeelsLike = extractTemp(feelsLikeEl);
    if(isCelsius){
        tempValueEl.textContent = toFahrenheit(currentTemp).toFixed(0);
        tempUnitEl.textContent = '°F';
        feelsLikeEl.textContent = `${toFahrenheit(currentFeelsLike).toFixed(0)}°F`;
        toggleButton.textContent='Switch to °C';
    }else{
        tempValueEl.textContent=((currentTemp - 32)*5/9).toFixed(0);
        tempUnitEl.textContent='°C';
        feelsLikeEl.textContent=`${((currentFeelsLike-32)*5/9).toFixed(0)}°C`;
        toggleButton.textContent='Switch to °F';
    }
    isCelsius = !isCelsius;
    }
    toggleButton.addEventListener('click',toggleTemperatureUnit);
    //task 5:API intergration &DOM update
    /**
 * Parses current weather data and updates the left panel of the DOM.
 * @param {object} data - Current weather data from API.
 */
function updateCurrentWeather(data){
    if(data.cod !==200){
        currentCityEl.textContent = 'City Not Found';
        return;
    }
    feedback.textContent = "";
    const tempC =Math.round(data.main.temp);
    const feelsLikeC = Math.round(data.main.feels_like);
    const windKmh = (data.wind.speed*3.6).toFixed(1);
    currentCityEl.textContent=data.name;
    tempValueEl.textContent=tempC;
    tempUnitEl.textContent = '°C';
    descriptionEl.textContent=data.weather[0].description.charAt(0).toUpperCase()+data.weather[0].description.slice(1);
    feelsLikeEl.textContent = `\${feelsLikeC}°C`;
    humidityEl.textContent = `${data.main.humidity}%`;
    windSpeedEl.textContent = `${windKmh}km/h`;
    iconEl.src=`https://openweathermap.org/img/wn/${data.weather[0].icon}.png`;
    iconEl.alt = data.weather[0].description;
    isCelsius = true;
    toggleButton.textContent = 'Switch to °F';

}
/**
 * patses forecast data and dynamically updates the 5day forecast section
 * @param {object}data-5day fprecast data from API.
 */
function updateForecast(data){
    forecastContainer.innerHTML ='';
    const dailyData={};
    data.list.forEach(item =>{
        const date = new Date(item.dt*1000);
        const day = date.toLocaleDateString('en-US',{weekday:'short'});
        if(!dailyData[day]){
            dailyData[day]=item;
        }
    });
    const dailyForecasts=Object.values(dailyData).slice(0, 5);
    if(dailyForecasts.length===0){
        forecastContainer.innerHTML='<p class="text-center text-white-50">5-day forecast day not available.</p>';
        return;
    }
    dailyForecasts.forEach(day=>{
        const date = new Date(day.dt*1000);
        const dayName=date.toLocaleDateString('en-US',{weekday:'short'});
        const icon = day.weather[0].icon;
        const description = day.weather[0].description;
        const tempHigh = Math.round(day.main.temp_max);
        const tempLow= Math.round(day.main.temp_min);
        const card= document.createElement('div');
        card.className='forecast-card card text-center p-2 m-2';
        card.innerHTML= `
        <h6 class="card-title">${dayName}</h6>
        <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${description}" class="mx-auto" style="width: 40px;">
        <p class="card-text"><small class="text-white-50">${description}</small></p>
        <p class="card-text">${tempHigh}° / ${tempLow}°</p>
        `;
        forecastContainer.appendChild(card);
    });
}
/**
 * @param{string}city-The city name to search
 */
async function fetchWeatherData(city){
    const currentWeatherUrl = `${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`;
    const forecastUrl = `${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`;
    if (API_KEY === 'INSERT_YOUR_API_KEY_HERE'){
        feedback.style.color='yellow';
        feedback.textContent = "ATTENTION: Please replace 'INSERT_YOUR_API_KEY_HERE' in script.js witha valid API key to fetchlive data.";
        return;
    }
    try{
        const[currentResponse, forecastResponse] = await Promise.all([fetch(currentWeatherUrl),fetch(forecastUrl)]);
        if(!currentResponse.ok){
            const errorData = await currentResponse.json();
            feedback.style.color = 'red';
            feedback.textContent = errorData.message.charAt(0).toUpperCase() + errorData.message.slice(1)||`Error fetching data for ${city}. Status: ${currentPesponse.status}`;
            currentCityEl.textContent = '---';
            forecastContainer.innerHTML='';
            return;

        }
        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();
        updateCurrentWeather(currentData);
        updateForecast(forecastData);
    }catch(error){
        console.error("Network or parsing error:",error);
        feedback.style.color = 'red';
        feedback.textContent = "A network or internal error occured.";
    }

}
searchButton.addEventListener('click',()=>{
    const city = cityInput.value.trim();
    if(city === ""){
        feedback.style.color ='yellow';
        feedback.textContent ="Please enter a city name!";
        return;
    }
    feedback.textContent = "";
    fetchWeatherData(city);
});
document.addEventListener('DOMContentLoaded',()=>{
    fetchWeatherData(DEFAULT_CITY);
});
                     

                             
                            

       


