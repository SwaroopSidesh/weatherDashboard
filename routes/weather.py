from flask import Blueprint, request
from services.weather_service import get_weather as fetch_weather

weather_bp = Blueprint("weather", __name__)

@weather_bp.route("/weather")
def weather():
    city = request.args.get("city")

    if not city:
        return {
            "error": "Please provide a city name"
        }, 400

    try:
        return fetch_weather(city)
    except Exception as e:
        return {
            "error": str(e)
        }, 500