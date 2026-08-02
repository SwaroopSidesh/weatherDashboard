import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("WEATHER_API_KEY")
DEBUG = os.getenv("DEBUG")
BASE_URL = "http://api.weatherapi.com/v1/current.json"