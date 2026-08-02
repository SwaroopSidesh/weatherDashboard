import requests

from utils.logger import logger
from config import API_KEY, BASE_URL


def get_weather(city):
    logger.info(f"Weather request received for {city}")

    if not API_KEY:
        logger.error("API key not found.")
        return {
            "error": "API key is missing."
        }, 500

    url = f"{BASE_URL}?key={API_KEY}&q={city}&aqi=no"

    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()

        data = response.json()

        if "error" in data:
            return {
                "error": data["error"]["message"]
            }, 404

        logger.info("Weather data fetched successfully.")
        return {
    "city": data["location"]["name"],
    "country": data["location"]["country"],

    "temperature": data["current"]["temp_c"],
    "feels_like": data["current"]["feelslike_c"],

    "condition": data["current"]["condition"]["text"],
    "icon": data["current"]["condition"]["icon"],

    "humidity": data["current"]["humidity"],
    "wind_kph": data["current"]["wind_kph"],

    "cloud": data["current"]["cloud"],
    "uv": data["current"]["uv"],
    "pressure_mb": data["current"]["pressure_mb"],
    "visibility_km": data["current"]["vis_km"],

    "is_day": data["current"]["is_day"],

    "localtime": data["location"]["localtime"]
}

    except requests.exceptions.ConnectionError:
        logger.error("No internet connection.")
        return {
            "error": "No internet connection."
        }, 503

    except requests.exceptions.Timeout:
        logger.error("Weather API timeout.")
        return {
            "error": "Weather service timed out."
        }, 504

    except requests.exceptions.HTTPError as e:
        logger.error(f"HTTP Error: {e}")
        return {
            "error": "Weather API returned an HTTP error."
        }, 500

    except Exception as e:
        logger.exception("Unexpected error")
        return {
            "error": str(e)
        }, 500