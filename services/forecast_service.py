import requests

from config import API_KEY, BASE_URL


def get_forecast(city):
    """
    Returns a clean 7-day weather forecast.
    """

    url = (
        f"{BASE_URL}/forecast.json"
        f"?key={API_KEY}"
        f"&q={city}"
        f"&days=7"
        f"&aqi=no"
        f"&alerts=no"
    )

    try:

        response = requests.get(url, timeout=10)

        response.raise_for_status()

        data = response.json()

        forecast = []

        for day in data["forecast"]["forecastday"]:

            forecast.append({

                "date": day["date"],

                "day": day["date"][-2:],

                "weekday": day["date"],

                "max_temp": round(day["day"]["maxtemp_c"]),

                "min_temp": round(day["day"]["mintemp_c"]),

                "avg_temp": round(day["day"]["avgtemp_c"]),

                "condition": day["day"]["condition"]["text"],

                "icon": day["day"]["condition"]["icon"],

                "humidity": day["day"]["avghumidity"],

                "rain_chance": day["day"]["daily_chance_of_rain"],

                "snow_chance": day["day"]["daily_chance_of_snow"],

                "uv": day["day"]["uv"],

                "sunrise": day["astro"]["sunrise"],

                "sunset": day["astro"]["sunset"],

                "moonrise": day["astro"]["moonrise"],

                "moonset": day["astro"]["moonset"],

                "moon_phase": day["astro"]["moon_phase"]

            })

        return forecast

    except requests.exceptions.RequestException:

        return {

            "error": "Unable to fetch forecast."

        }

    except Exception:

        return {

            "error": "Unexpected error while fetching forecast."

        }