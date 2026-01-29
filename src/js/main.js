let availableCountries = [];
let selectedCountryData = null;
let selectedCountryCode = null;
let selectedCityLatLng = null;
let countriesSelect = document.getElementById("global-country");
let globalCity = document.getElementById("global-city");
let selectedcountryflag = document.getElementById("selected-country-flag");
let selectedcountryname = document.getElementById("selected-country-name");
let selectedcityname = document.getElementById("selected-city-name");
let selecteddestination = document.getElementById("selected-destination");
let clearselectionbtn = document.getElementById("clear-selection-btn");
let globalsearchbtn = document.getElementById("global-search-btn");
let dashboardcountryinfosection = document.getElementById(
  "dashboard-country-info-section",
);
let currentdatetime = document.getElementById("current-datetime");
let countrylocaltime = document.getElementById("country-local-time");
let pageTitle = document.getElementById("page-title");
let pageSubtitle = document.getElementById("page-subtitle");

// update time function in the top of page
function updateDateTime() {
  const now = new Date();
  const options = {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };
  currentdatetime.textContent = now.toLocaleString("en-US", options);
}

updateDateTime();
setInterval(updateDateTime, 1000);

//  countrties function
async function GetAllcountries() {
  try {
    const response = await fetch(
      "https://date.nager.at/api/v3/AvailableCountries",
    );
    const result = await response.json();
    availableCountries = result.map((country) => ({
      ...country,
      flag: `https://flagcdn.com/w40/${country.countryCode.toLowerCase()}.png`,
    }));

    populateCountriesSelect();
  } catch (error) {
    console.error("Error loading countries:", error);
  }
}

function populateCountriesSelect() {
  availableCountries.forEach((country) => {
    const option = document.createElement("option");
    option.value = country.countryCode;
    option.textContent = `${country.name} (${country.countryCode})`;
    countriesSelect.appendChild(option);
  });
}

countriesSelect.addEventListener("change", function (e) {
  selectedCountryCode = e.target.value;
  getCity(e.target.value);
});

async function getCity(countryCode) {
  globalCity.innerHTML = `<option value="">Select city</option>`;

  try {
    const response = await fetch(
      `https://restcountries.com/v3.1/alpha/${countryCode}`,
    );
    const result = await response.json();

    if (result[0]) {
      selectedCountryData = result[0];

      if (
        selectedCountryData.capital &&
        selectedCountryData.capital.length > 0
      ) {
        selectedCountryData.capital.forEach((city) => {
          const option = document.createElement("option");
          option.value = city;
          option.textContent = city;
          globalCity.appendChild(option);
        });

        globalCity.value = selectedCountryData.capital[0];

        selectedcountryflag.src = selectedCountryData.flags.png;
        selectedcountryname.textContent = selectedCountryData.name.common;
        selectedcityname.textContent = "• " + selectedCountryData.capital[0];
        selecteddestination.classList.remove("hidden");
      }
    }
  } catch (error) {
    console.error("Error loading country details:", error);
  }
}

clearselectionbtn.addEventListener("click", function () {
  countriesSelect.value = "";
  globalCity.innerHTML = `<option value="">Select city</option>`;
  selectedcountryflag.src = "";
  selectedcountryname.textContent = "";
  selectedcityname.textContent = "";
  selecteddestination.classList.add("hidden");
  selectedCountryData = null;
  selectedCountryCode = null;
  selectedCityLatLng = null;

  const countryInfo = document.getElementById("dashboard-country-info");
  if (countryInfo) {
    countryInfo.innerHTML = `
      <div class="country-info-placeholder">
        <div class="placeholder-icon">
          <i class="fas fa-globe"></i>
        </div>
        <p>Select a country to view detailed information</p>
      </div>
    `;
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const navItems = document.querySelectorAll(".nav-item");
  const viewSections = document.querySelectorAll(".view");

  // View titles configuration
  const viewTitles = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Welcome back! Ready to plan your next adventure?",
    },
    holidays: {
      title: "Holidays",
      subtitle: "Browse public holidays for your selected country",
    },
    events: {
      title: "Events",
      subtitle: "Discover concerts, sports, theatre and more",
    },
    weather: {
      title: "Weather",
      subtitle: "Check weather forecasts for your destination",
    },
    "long-weekends": {
      title: "Long Weekends",
      subtitle:
        "Find holidays near weekends - perfect for planning mini-trips!",
    },
    currency: {
      title: "Currency Converter",
      subtitle: "Convert between currencies with live exchange rates",
    },
    "sun-times": {
      title: "Sunrise & Sunset",
      subtitle: "Plan your activities around golden hour",
    },
    "my-plans": {
      title: "My Plans",
      subtitle: "Your saved holidays, events, and trip ideas",
    },
  };

  // Function to switch view
  function switchView(viewId) {
    navItems.forEach((item) => item.classList.remove("active"));
    viewSections.forEach((section) => section.classList.remove("active"));

    const activeNavItem = document.querySelector(
      `.nav-item[data-view="${viewId}"]`,
    );
    if (activeNavItem) activeNavItem.classList.add("active");

    // Show corresponding view section
    const targetView = document.getElementById(`${viewId}-view`);
    if (targetView) {
      targetView.classList.add("active");

      // Update page title and subtitle
      if (viewTitles[viewId]) {
        pageTitle.textContent = viewTitles[viewId].title;
        pageSubtitle.textContent = viewTitles[viewId].subtitle;
      }

      const year = document.getElementById("global-year")?.value || "2026";

      if (selectedCountryCode) {
        if (viewId === "holidays") {
          loadHolidays(year, selectedCountryCode);
        } else if (viewId === "long-weekends") {
          loadLongWeekends(year, selectedCountryCode);
        } else if (viewId === "weather") {
          const selectedCity = document.getElementById("global-city").value;
          if (selectedCity) {
            getCityCoordinates(
              selectedCity,
              selectedCountryData?.name?.common,
            ).then((coords) => {
              if (coords) {
                loadWeather(coords.lat, coords.lng);
              }
            });
          }
        } else if (viewId === "sun-times") {
          const selectedCity = document.getElementById("global-city").value;
          if (selectedCity) {
            getCityCoordinates(
              selectedCity,
              selectedCountryData?.name?.common,
            ).then((coords) => {
              if (coords) {
                loadSunTimes(coords.lat, coords.lng);
              }
            });
          }
        } else if (viewId === "events") {
          const selectedCity = document.getElementById("global-city").value;
          if (selectedCity) {
            loadEvents(selectedCity);
          }
        }
      } else if (
        viewId === "holidays" ||
        viewId === "long-weekends" ||
        viewId === "weather" ||
        viewId === "events" ||
        viewId === "sun-times"
      ) {
        const contentDiv =
          document.getElementById(`${viewId}-content`) ||
          document.getElementById(
            `${viewId === "long-weekends" ? "lw" : viewId === "sun-times" ? "sun-times" : viewId}-content`,
          );

        if (contentDiv) {
          contentDiv.innerHTML = `
            <div class="empty-state">
              <i class="fa-solid fa-flag"></i>
              <h3>No Country Selected</h3>
              <p>Please select a country from the dashboard to explore ${viewTitles[viewId].title.toLowerCase()}</p>
            </div>
          `;
        }
      }
    }

    localStorage.setItem("activeView", viewId);
  }

  navItems.forEach((item) => {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      const viewId = this.getAttribute("data-view");
      switchView(viewId);
    });
  });

  // Check for saved view on page load
  const savedView = localStorage.getItem("activeView");
  if (savedView) {
    switchView(savedView);
  }
});

// functions for api and fetch
async function fetchHolidays(year, countryCode) {
  try {
    const response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
    );
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching holidays:", error);
    throw error;
  }
}

async function fetchLongWeekends(year, countryCode) {
  try {
    const response = await fetch(
      `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`,
    );
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching long weekends:", error);
    throw error;
  }
}

async function fetchWeather(latitude, longitude) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching weather:", error);
    throw error;
  }
}

async function fetchSunTimes(latitude, longitude) {
  try {
    const today = new Date().toISOString().split("T")[0];
    const url = `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&date=${today}&formatted=0`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error("Error fetching sun times:", error);
    throw error;
  }
}

// Get city coordinates for weather and sun times APIs
async function getCityCoordinates(cityName, countryName) {
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`,
    );
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      return {
        lat: data.results[0].latitude,
        lng: data.results[0].longitude,
        city: data.results[0].name,
        country: data.results[0].country,
      };
    } else {
      console.log("Using fallback coordinates for", cityName);
      return getFallbackCoordinates(cityName, countryName);
    }
  } catch (error) {
    console.error("Error getting city coordinates:", error);
    return getFallbackCoordinates(cityName, countryName);
  }
}

function getFallbackCoordinates(cityName, countryName) {
  const cityCoordinates = {
    Cairo: { lat: 30.0444, lng: 31.2357 },
    London: { lat: 51.5074, lng: -0.1278 },
    Paris: { lat: 48.8566, lng: 2.3522 },
    "New York": { lat: 40.7128, lng: -74.006 },
    Tokyo: { lat: 35.6762, lng: 139.6503 },
    Dubai: { lat: 25.2048, lng: 55.2708 },
    Rome: { lat: 41.9028, lng: 12.4964 },
    Berlin: { lat: 52.52, lng: 13.405 },
    Madrid: { lat: 40.4168, lng: -3.7038 },
    Moscow: { lat: 55.7558, lng: 37.6173 },
    Beijing: { lat: 39.9042, lng: 116.4074 },
    Delhi: { lat: 28.6139, lng: 77.209 },
    Sydney: { lat: -33.8688, lng: 151.2093 },
    Toronto: { lat: 43.6532, lng: -79.3832 },
    "Mexico City": { lat: 19.4326, lng: -99.1332 },
  };

  if (cityCoordinates[cityName]) {
    return {
      lat: cityCoordinates[cityName].lat,
      lng: cityCoordinates[cityName].lng,
      city: cityName,
      country: countryName || "Unknown",
    };
  }

  return {
    lat: 30.0444,
    lng: 31.2357,
    city: cityName || "Cairo",
    country: countryName || "Egypt",
  };
}

// Display function holidays
async function loadHolidays(year, countryCode) {
  const holidaysContent = document.getElementById("holidays-content");

  if (!holidaysContent) return;

  holidaysContent.innerHTML = `
    <div class="loading-state">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading holidays...</p>
    </div>
  `;

  try {
    const holidays = await fetchHolidays(year, countryCode);
    displayHolidays(holidays);
  } catch (error) {
    holidaysContent.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-exclamation-triangle"></i>
        <h3>Failed to Load Holidays</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

function displayHolidays(holidays) {
  const holidaysContent = document.getElementById("holidays-content");

  if (!holidays || holidays.length === 0) {
    holidaysContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-calendar-times"></i>
        <h3>No Holidays Found</h3>
        <p>No public holidays found for the selected country and year</p>
      </div>
    `;
    return;
  }

  const holidaysHTML = holidays
    .map((holiday) => {
      const date = new Date(holiday.date);
      const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
      const day = date.getDate();
      const month = date.toLocaleDateString("en-US", { month: "short" });

      return `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn" data-holiday='${JSON.stringify(holiday).replace(/'/g, "\\'")}'>
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>${holiday.localName}</h3>
        <p class="holiday-name">${holiday.name}</p>
        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${dayName}
          </span>
          <span class="holiday-type-badge">${holiday.types ? holiday.types[0] : "Public"}</span>
        </div>
      </div>
    `;
    })
    .join("");

  holidaysContent.innerHTML = holidaysHTML;

  // event to save buttons
  document.querySelectorAll(".holiday-action-btn").forEach((button) => {
    button.addEventListener("click", function () {
      const holiday = JSON.parse(this.getAttribute("data-holiday"));
      saveToPlans("holiday", holiday);
      this.innerHTML = '<i class="fa-solid fa-heart"></i>';
    });
  });
}

async function loadLongWeekends(year, countryCode) {
  const lwContent = document.getElementById("lw-content");

  if (!lwContent) return;

  lwContent.innerHTML = `
    <div class="loading-state">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading long weekends...</p>
    </div>
  `;

  try {
    const longWeekends = await fetchLongWeekends(year, countryCode);
    displayLongWeekends(longWeekends);
  } catch (error) {
    lwContent.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-exclamation-triangle"></i>
        <h3>Failed to Load Long Weekends</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

function displayLongWeekends(longWeekends) {
  const lwContent = document.getElementById("lw-content");

  if (!longWeekends || longWeekends.length === 0) {
    lwContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-umbrella-beach"></i>
        <h3>No Long Weekends Found</h3>
        <p>No long weekend opportunities found for the selected country and year</p>
      </div>
    `;
    return;
  }

  const longWeekendsHTML = longWeekends
    .map((lw, index) => {
      const startDate = new Date(lw.startDate);
      const endDate = new Date(lw.endDate);

      const startFormatted = startDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const endFormatted = endDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      // Create day visual
      let daysVisualHTML = "";
      const currentDate = new Date(startDate);
      const dayCount = lw.dayCount;

      for (let i = 0; i < dayCount; i++) {
        const dayName = currentDate.toLocaleDateString("en-US", {
          weekday: "short",
        });
        const dayNum = currentDate.getDate();
        const isWeekend =
          currentDate.getDay() === 0 || currentDate.getDay() === 6;

        daysVisualHTML += `
        <div class="lw-day ${isWeekend ? "weekend" : ""}">
          <span class="name">${dayName}</span>
          <span class="num">${dayNum}</span>
        </div>
      `;

        currentDate.setDate(currentDate.getDate() + 1);
      }

      return `
      <div class="lw-card">
        <div class="lw-card-header">
          <span class="lw-badge">
            <i class="fa-solid fa-calendar-days"></i> ${dayCount} Days
          </span>
          <button class="holiday-action-btn" data-longweekend='${JSON.stringify(lw).replace(/'/g, "\\'")}'>
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>Long Weekend #${index + 1}</h3>
        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i> ${startFormatted} - ${endFormatted}
        </div>
        <div class="lw-info-box ${lw.needBridgeDay ? "warning" : "success"}">
          <i class="fa-solid fa-${lw.needBridgeDay ? "info-circle" : "check-circle"}"></i>
          ${lw.needBridgeDay ? "Requires taking a bridge day off" : "No extra days off needed!"}
        </div>
        <div class="lw-days-visual">
          ${daysVisualHTML}
        </div>
      </div>
    `;
    })
    .join("");

  lwContent.innerHTML = longWeekendsHTML;

  // event to save buttons
  document
    .querySelectorAll(".lw-card .holiday-action-btn")
    .forEach((button) => {
      button.addEventListener("click", function () {
        const longWeekend = JSON.parse(this.getAttribute("data-longweekend"));
        saveToPlans("long-weekend", longWeekend);
        this.innerHTML = '<i class="fa-solid fa-heart"></i>';
      });
    });
}

async function loadWeather(latitude, longitude) {
  const weatherContent = document.getElementById("weather-content");

  if (!weatherContent) return;

  weatherContent.innerHTML = `
    <div class="loading-state">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading weather data...</p>
    </div>
  `;

  try {
    const weatherData = await fetchWeather(latitude, longitude);
    displayWeather(weatherData);
  } catch (error) {
    weatherContent.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-exclamation-triangle"></i>
        <h3>Failed to Load Weather</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

function displayWeather(data) {
  const weatherContent = document.getElementById("weather-content");

  if (!data || !data.current) {
    weatherContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-cloud-sun"></i>
        <h3>No Weather Data</h3>
        <p>Unable to load weather information</p>
      </div>
    `;
    return;
  }

  const weatherCodeMap = {
    0: { desc: "Clear sky", icon: "fa-sun", class: "sunny" },
    1: { desc: "Mainly clear", icon: "fa-cloud-sun", class: "partly-cloudy" },
    2: { desc: "Partly cloudy", icon: "fa-cloud-sun", class: "partly-cloudy" },
    3: { desc: "Overcast", icon: "fa-cloud", class: "cloudy" },
    45: { desc: "Fog", icon: "fa-smog", class: "foggy" },
    48: { desc: "Depositing rime fog", icon: "fa-smog", class: "foggy" },
    51: { desc: "Light drizzle", icon: "fa-cloud-rain", class: "rainy" },
    53: { desc: "Moderate drizzle", icon: "fa-cloud-rain", class: "rainy" },
    55: { desc: "Dense drizzle", icon: "fa-cloud-rain", class: "rainy" },
    61: { desc: "Slight rain", icon: "fa-cloud-rain", class: "rainy" },
    63: {
      desc: "Moderate rain",
      icon: "fa-cloud-showers-heavy",
      class: "rainy",
    },
    65: { desc: "Heavy rain", icon: "fa-cloud-showers-heavy", class: "rainy" },
    71: { desc: "Slight snow", icon: "fa-snowflake", class: "snowy" },
    73: { desc: "Moderate snow", icon: "fa-snowflake", class: "snowy" },
    75: { desc: "Heavy snow", icon: "fa-snowflake", class: "snowy" },
    80: { desc: "Rain showers", icon: "fa-cloud-rain", class: "rainy" },
    81: {
      desc: "Heavy showers",
      icon: "fa-cloud-showers-heavy",
      class: "rainy",
    },
    82: {
      desc: "Violent showers",
      icon: "fa-cloud-showers-heavy",
      class: "rainy",
    },
    95: { desc: "Thunderstorm", icon: "fa-bolt", class: "stormy" },
    96: {
      desc: "Thunderstorm with hail",
      icon: "fa-cloud-bolt",
      class: "stormy",
    },
    99: { desc: "Heavy thunderstorm", icon: "fa-cloud-bolt", class: "stormy" },
  };

  const current = data.current;
  const daily = data.daily;
  const selectedCity = document.getElementById("global-city").value;
  const currentWeather =
    weatherCodeMap[current.weather_code] || weatherCodeMap[0];

  // Current weather HTML
  const currentWeatherHTML = `
    <div class="weather-hero-card weather-${currentWeather.class}">
      <div class="weather-location">
        <i class="fa-solid fa-location-dot"></i>
        <span>${selectedCity || "Location"}</span>
        <span class="weather-time">${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
      </div>
      <div class="weather-hero-main">
        <div class="weather-hero-left">
          <div class="weather-hero-icon">
            <i class="fa-solid ${currentWeather.icon}"></i>
          </div>
          <div class="weather-hero-temp">
            <span class="temp-value">${Math.round(current.temperature_2m)}</span>
            <span class="temp-unit">°C</span>
          </div>
        </div>
        <div class="weather-hero-right">
          <div class="weather-condition">${currentWeather.desc}</div>
          <div class="weather-feels">Feels like ${Math.round(current.apparent_temperature)}°C</div>
          <div class="weather-high-low">
            <span class="high"><i class="fa-solid fa-arrow-up"></i> ${Math.round(daily.temperature_2m_max[0])}°</span>
            <span class="low"><i class="fa-solid fa-arrow-down"></i> ${Math.round(daily.temperature_2m_min[0])}°</span>
          </div>
        </div>
      </div>
    </div>
  `;

  // Weather details HTML
  const weatherDetailsHTML = `
    <div class="weather-details-grid">
      <div class="weather-detail-card">
        <div class="detail-icon humidity">
          <i class="fa-solid fa-droplet"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">Humidity</span>
          <span class="detail-value">${current.relative_humidity_2m}%</span>
        </div>
      </div>
      <div class="weather-detail-card">
        <div class="detail-icon wind">
          <i class="fa-solid fa-wind"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">Wind</span>
          <span class="detail-value">${Math.round(current.wind_speed_10m)} km/h</span>
        </div>
      </div>
      <div class="weather-detail-card">
        <div class="detail-icon uv">
          <i class="fa-solid fa-sun"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">UV Index</span>
          <span class="detail-value">${Math.round(current.uv_index)}</span>
        </div>
      </div>
      <div class="weather-detail-card">
        <div class="detail-icon precip">
          <i class="fa-solid fa-cloud-rain"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">Precipitation</span>
          <span class="detail-value">${daily.precipitation_probability_max[0] || 0}%</span>
        </div>
      </div>
    </div>
  `;

  let hourlyHTML = "";
  if (data.hourly && data.hourly.time) {
    hourlyHTML = `
      <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
        <div class="hourly-scroll">
          ${data.hourly.time
            .slice(0, 8)
            .map((time, index) => {
              const hour = new Date(time).getHours();
              const temp = Math.round(data.hourly.temperature_2m[index]);
              const code = data.hourly.weather_code[index];
              const weather = weatherCodeMap[code] || weatherCodeMap[0];
              const displayTime =
                hour === new Date().getHours() ? "Now" : `${hour}:00`;

              return `
              <div class="hourly-item ${hour === new Date().getHours() ? "now" : ""}">
                <span class="hourly-time">${displayTime}</span>
                <div class="hourly-icon"><i class="fa-solid ${weather.icon}"></i></div>
                <span class="hourly-temp">${temp}°</span>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  // 7days forecast HTML
  let forecastHTML = "";
  if (daily && daily.time) {
    forecastHTML = `
      <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
        <div class="forecast-list">
          ${daily.time
            .slice(0, 7)
            .map((date, index) => {
              const dayDate = new Date(date);
              const isToday = index === 0;
              const dayName = isToday
                ? "Today"
                : dayDate.toLocaleDateString("en-US", { weekday: "short" });
              const dateStr = dayDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });
              const maxTemp = Math.round(daily.temperature_2m_max[index]);
              const minTemp = Math.round(daily.temperature_2m_min[index]);
              const code = daily.weather_code[index];
              const weather = weatherCodeMap[code] || weatherCodeMap[0];
              const precip = daily.precipitation_probability_max[index] || 0;

              return `
              <div class="forecast-day ${isToday ? "today" : ""}">
                <div class="forecast-day-name">
                  <span class="day-label">${dayName}</span>
                  <span class="day-date">${dateStr}</span>
                </div>
                <div class="forecast-icon"><i class="fa-solid ${weather.icon}"></i></div>
                <div class="forecast-temps">
                  <span class="temp-max">${maxTemp}°</span>
                  <span class="temp-min">${minTemp}°</span>
                </div>
                <div class="forecast-precip">
                  ${precip > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precip}%</span>` : ""}
                </div>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  weatherContent.innerHTML =
    currentWeatherHTML + weatherDetailsHTML + hourlyHTML + forecastHTML;
}

async function loadSunTimes(latitude, longitude) {
  const sunTimesContent = document.getElementById("sun-times-content");

  if (!sunTimesContent) return;

  sunTimesContent.innerHTML = `
    <div class="loading-state">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading sun times...</p>
    </div>
  `;

  try {
    const sunTimesData = await fetchSunTimes(latitude, longitude);
    displaySunTimes(sunTimesData);
  } catch (error) {
    sunTimesContent.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-exclamation-triangle"></i>
        <h3>Failed to Load Sun Times</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

function displaySunTimes(data) {
  const sunTimesContent = document.getElementById("sun-times-content");
  const selectedCity = document.getElementById("global-city").value;

  if (!data) {
    sunTimesContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-sun"></i>
        <h3>No Sun Times Data</h3>
        <p>Unable to load sunrise and sunset information</p>
      </div>
    `;
    return;
  }

  // format time utc and localtime
  const formatTime = (utcTime) => {
    const date = new Date(utcTime);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // handle day length in hours and minutes
  const dayLengthSeconds = data.day_length;
  const dayLengthHours = Math.floor(dayLengthSeconds / 3600);
  const dayLengthMinutes = Math.floor((dayLengthSeconds % 3600) / 60);

  const dayPercentage = (dayLengthSeconds / 86400) * 100;

  const sunTimesHTML = `
    <div class="sun-main-card">
      <div class="sun-main-header">
        <div class="sun-location">
          <h2><i class="fa-solid fa-location-dot"></i> ${selectedCity || "Location"}</h2>
          <p>Sun times for your selected location</p>
        </div>
        <div class="sun-date-display">
          <div class="date">${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
          <div class="day">${new Date().toLocaleDateString("en-US", { weekday: "long" })}</div>
        </div>
      </div>

      <div class="sun-times-grid">
        <div class="sun-time-card dawn">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dawn</div>
          <div class="time">${formatTime(data.civil_twilight_begin)}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>
        <div class="sun-time-card sunrise">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunrise</div>
          <div class="time">${formatTime(data.sunrise)}</div>
          <div class="sub-label">Golden Hour Start</div>
        </div>
        <div class="sun-time-card noon">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Solar Noon</div>
          <div class="time">${formatTime(data.solar_noon)}</div>
          <div class="sub-label">Sun at Highest</div>
        </div>
        <div class="sun-time-card sunset">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunset</div>
          <div class="time">${formatTime(data.sunset)}</div>
          <div class="sub-label">Golden Hour End</div>
        </div>
        <div class="sun-time-card dusk">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dusk</div>
          <div class="time">${formatTime(data.civil_twilight_end)}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>
        <div class="sun-time-card daylight">
          <div class="icon">
            <i class="fa-solid fa-hourglass-half"></i>
          </div>
          <div class="label">Day Length</div>
          <div class="time">${dayLengthHours}h ${dayLengthMinutes}m</div>
          <div class="sub-label">Total Daylight</div>
        </div>
      </div>
    </div>

    <div class="day-length-card">
      <h3>
        <i class="fa-solid fa-chart-pie"></i> Daylight Distribution
      </h3>
      <div class="day-progress">
        <div class="day-progress-bar">
          <div class="day-progress-fill" style="width: ${dayPercentage.toFixed(1)}%"></div>
        </div>
      </div>
      <div class="day-length-stats">
        <div class="day-stat">
          <div class="value">${dayLengthHours}h ${dayLengthMinutes}m</div>
          <div class="label">Daylight</div>
        </div>
        <div class="day-stat">
          <div class="value">${dayPercentage.toFixed(1)}%</div>
          <div class="label">of 24 Hours</div>
        </div>
        <div class="day-stat">
          <div class="value">${24 - dayLengthHours}h ${60 - dayLengthMinutes}m</div>
          <div class="label">Darkness</div>
        </div>
      </div>
    </div>
  `;

  sunTimesContent.innerHTML = sunTimesHTML;
}

// Events functions
async function loadEvents(city) {
  const eventsContent = document.getElementById("events-content");

  if (!eventsContent) return;

  eventsContent.innerHTML = `
    <div class="loading-state">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading events...</p>
    </div>
  `;

  try {
    const eventsData = getStaticEvents(city);
    displayEvents(eventsData);
  } catch (error) {
    eventsContent.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-exclamation-triangle"></i>
        <h3>Failed to Load Events</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

function getStaticEvents(city) {
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const twoWeeks = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);

  const events = [
    {
      name: `Concert in ${city}`,
      dates: {
        start: {
          localDate: nextWeek.toISOString().split("T")[0],
          localTime: "20:00",
        },
      },
      _embedded: {
        venues: [
          {
            name: `${city} Arena`,
            city: { name: city },
          },
        ],
      },
      images: [
        {
          url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop",
        },
      ],
      url: "#",
    },
    {
      name: `Sports Game in ${city}`,
      dates: {
        start: {
          localDate: twoWeeks.toISOString().split("T")[0],
          localTime: "19:30",
        },
      },
      _embedded: {
        venues: [
          {
            name: `${city} Stadium`,
            city: { name: city },
          },
        ],
      },
      images: [
        {
          url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=200&fit=crop",
        },
      ],
      url: "#",
    },
    {
      name: `Theatre Play in ${city}`,
      dates: {
        start: {
          localDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          localTime: "21:00",
        },
      },
      _embedded: {
        venues: [
          {
            name: `${city} Cultural Center`,
            city: { name: city },
          },
        ],
      },
      images: [
        {
          url: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400&h=200&fit=crop",
        },
      ],
      url: "#",
    },
    {
      name: `Symphony Orchestra in ${city}`,
      dates: {
        start: {
          localDate: new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          localTime: "19:30",
        },
      },
      _embedded: {
        venues: [
          {
            name: `${city} Opera House`,
            city: { name: city },
          },
        ],
      },
      images: [
        {
          url: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=200&fit=crop",
        },
      ],
      url: "#",
    },
  ];

  return {
    _embedded: {
      events: events,
    },
  };
}

function displayEvents(data) {
  const eventsContent = document.getElementById("events-content");

  if (
    !data ||
    !data._embedded ||
    !data._embedded.events ||
    data._embedded.events.length === 0
  ) {
    eventsContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-ticket"></i>
        <h3>No Events Found</h3>
        <p>No events found for the selected city</p>
      </div>
    `;
    return;
  }

  const eventsHTML = data._embedded.events
    .map((event) => {
      const eventDate = new Date(event.dates.start.localDate);
      const formattedDate = eventDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const eventTime = event.dates.start.localTime || "";

      return `
      <div class="event-card">
        <div class="event-card-image">
          <img src="${event.images[0]?.url || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop"}" 
               alt="${event.name}" />
          <span class="event-card-category">${event.name.includes("Concert") ? "Music" : event.name.includes("Sports") ? "Sports" : event.name.includes("Theatre") ? "Arts" : "Event"}</span>
          <button class="event-card-save" data-event='${JSON.stringify(event).replace(/'/g, "\\'")}'>
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="event-card-body">
          <h3>${event.name}</h3>
          <div class="event-card-info">
            <div><i class="fa-regular fa-calendar"></i>${formattedDate} ${eventTime ? "at " + eventTime : ""}</div>
            <div><i class="fa-solid fa-location-dot"></i>${event._embedded.venues[0]?.name || "Venue TBA"}, ${event._embedded.venues[0]?.city?.name || "City"}</div>
          </div>
          <div class="event-card-footer">
            <button class="btn-event save-event-btn" data-event='${JSON.stringify(event).replace(/'/g, "\\'")}'>
              <i class="fa-regular fa-heart"></i> Save
            </button>
            <a href="${event.url || "#"}" target="_blank" class="btn-buy-ticket">
              <i class="fa-solid fa-ticket"></i> Buy Tickets
            </a>
          </div>
        </div>
      </div>
    `;
    })
    .join("");

  eventsContent.innerHTML = `
    <div class="events-grid-layout">
      ${eventsHTML}
    </div>
  `;

  // event to save buttons
  document
    .querySelectorAll(".save-event-btn, .event-card-save")
    .forEach((button) => {
      button.addEventListener("click", function () {
        const event = JSON.parse(this.getAttribute("data-event"));
        saveToPlans("event", event);
        this.innerHTML = '<i class="fa-solid fa-heart"></i>';
        if (this.classList.contains("event-card-save")) {
          this.innerHTML = '<i class="fa-solid fa-heart"></i>';
        }
      });
    });
}

// country data display
globalsearchbtn.addEventListener("click", async function () {
  if (!selectedCountryData) {
    alert("Please select a country first");
    return;
  }

  displayCountryData();

  // Load data for all views
  const year = document.getElementById("global-year")?.value || "2026";
  const selectedCity = document.getElementById("global-city").value;

  if (selectedCountryCode) {
    await Promise.all([
      loadHolidays(year, selectedCountryCode),
      loadLongWeekends(year, selectedCountryCode),
    ]);

    if (selectedCity) {
      // Get coordinates for the selected city
      const coords = await getCityCoordinates(
        selectedCity,
        selectedCountryData?.name?.common,
      );
      if (coords) {
        await Promise.all([
          loadWeather(coords.lat, coords.lng),
          loadSunTimes(coords.lat, coords.lng),
          loadEvents(selectedCity),
        ]);
      }
    }
  }
});

function displayCountryData() {
  if (!selectedCountryData) return;

  const cartona = `
    <div class="section-card country-info-section" id="dashboard-country-info-section">
      <div class="section-header">
        <h2><i class="fa-solid fa-flag"></i> Country Information</h2>
      </div>
      <div id="dashboard-country-info" class="dashboard-country-info">
        <div class="dashboard-country-header">
          <img src="${selectedCountryData.flags.png}" alt="${selectedCountryData.name.common}" class="dashboard-country-flag" />
          <div class="dashboard-country-title">
            <h3>${selectedCountryData.name.common}</h3>
            <p>${selectedCountryData.name.official}</p>
            <span class="region">
              <i class="fa-solid fa-location-dot"></i> ${selectedCountryData.region} • ${selectedCountryData.subregion || "N/A"}
            </span>
          </div>
        </div>

        <div class="dashboard-local-time">
          <div class="local-time-display">
            <i class="fa-solid fa-clock"></i>
            <span class="local-time-value" id="country-local-time"></span>
            <span class="local-time-zone">${selectedCountryData.timezones?.[0] || "N/A"}</span>
          </div>
        </div>

        <div class="dashboard-country-grid">
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-building-columns"></i>
            <span class="label">Capital</span>
            <span class="value">${selectedCountryData.capital?.[0] || "N/A"}</span>
          </div>
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-users"></i>
            <span class="label">Population</span>
            <span class="value">${selectedCountryData.population?.toLocaleString() || "N/A"}</span>
          </div>
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-ruler-combined"></i>
            <span class="label">Area</span>
            <span class="value">${selectedCountryData.area?.toLocaleString() || "N/A"} km²</span>
          </div>
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-globe"></i>
            <span class="label">Continent</span>
            <span class="value">${selectedCountryData.continents?.[0] || "N/A"}</span>
          </div>
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-phone"></i>
            <span class="label">Calling Code</span>
            <span class="value">${selectedCountryData.idd?.root || ""}${selectedCountryData.idd?.suffixes?.[0] || "N/A"}</span>
          </div>
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-car"></i>
            <span class="label">Driving Side</span>
            <span class="value">${selectedCountryData.car?.side || "N/A"}</span>
          </div>
          <div class="dashboard-country-detail">
            <i class="fa-solid fa-calendar-week"></i>
            <span class="label">Week Starts</span>
            <span class="value">${selectedCountryData.startOfWeek || "N/A"}</span>
          </div>
        </div>

        <div class="dashboard-country-extras">
          <div class="dashboard-country-extra">
            <h4><i class="fa-solid fa-coins"></i> Currency</h4>
            <div class="extra-tags">
              ${
                selectedCountryData.currencies
                  ? Object.values(selectedCountryData.currencies)
                      .map(
                        (c) =>
                          `<span class="extra-tag">${c.name} (${c.symbol})</span>`,
                      )
                      .join("")
                  : '<span class="extra-tag">N/A</span>'
              }
            </div>
          </div>
          <div class="dashboard-country-extra">
            <h4><i class="fa-solid fa-language"></i> Languages</h4>
            <div class="extra-tags">
              ${
                selectedCountryData.languages
                  ? Object.values(selectedCountryData.languages)
                      .map((lang) => `<span class="extra-tag">${lang}</span>`)
                      .join("")
                  : '<span class="extra-tag">N/A</span>'
              }
            </div>
          </div>
          <div class="dashboard-country-extra">
            <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
            <div class="extra-tags">
              ${
                selectedCountryData.borders
                  ? selectedCountryData.borders
                      .map(
                        (border) =>
                          `<span class="extra-tag border-tag" id="${border}">${border}</span>`,
                      )
                      .join("")
                  : '<span class="extra-tag">None</span>'
              }
            </div>
          </div>
        </div>
        
        <div class="dashboard-country-actions">
          <a href="${selectedCountryData.maps?.googleMaps || "#"}" target="_blank" class="btn-map-link">
            <i class="fa-solid fa-map"></i> View on Google Maps
          </a>
        </div>
      </div>
    </div>`;

  if (dashboardcountryinfosection) {
    dashboardcountryinfosection.innerHTML = cartona;
  }
}
// border clcik event
document.addEventListener("click", async function (e) {
  if (e.target.classList.contains("border-tag")) {
    const borderCode = e.target.id;
    await getCity(borderCode);
    countriesSelect.value = borderCode;
    selectedCountryCode = borderCode;
    displayCountryData();
  }
});
// save to plans function
function saveToPlans(type, data) {
  let plans = JSON.parse(localStorage.getItem("myPlans") || "[]");

  // Check if already saved
  const alreadySaved = plans.some(
    (plan) =>
      plan.type === type && JSON.stringify(plan.data) === JSON.stringify(data),
  );

  if (alreadySaved) {
    alert("Already saved to your plans!");
    return;
  }

  plans.push({
    type: type,
    data: data,
    savedAt: new Date().toISOString(),
  });

  localStorage.setItem("myPlans", JSON.stringify(plans));

  // Show success message with SweetAlert2
  Swal.fire({
    icon: "success",
    title: "Saved!",
    text: "Added to your plans",
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 2000,
  });

  updatePlansCount();
}

function updatePlansCount() {
  const plans = JSON.parse(localStorage.getItem("myPlans") || "[]");
  const plansCount = document.getElementById("plans-count");

  if (plansCount) {
    plansCount.textContent = plans.length;
    plansCount.classList.toggle("hidden", plans.length === 0);
  }
}

// Initialize countries and plans count on page load
document.addEventListener("DOMContentLoaded", function () {
  GetAllcountries();
  updatePlansCount();
});
