import calendar
from datetime import datetime

import requests

from config import API_KEY, BASE_URL


def get_weather_calendar(city):
    """
    Returns current month calendar with
    weather forecast attached to available days.
    """

    today = datetime.now()

    year = today.year

    month = today.month

    cal = calendar.Calendar(firstweekday=6)

    month_matrix = cal.monthdayscalendar(year, month)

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

        forecast_data = response.json()

        weather_map = {}

        for item in forecast_data["forecast"]["forecastday"]:

            date = datetime.strptime(item["date"], "%Y-%m-%d")

            weather_map[date.day] = {

                "icon": item["day"]["condition"]["icon"],

                "condition": item["day"]["condition"]["text"],

                "max": round(item["day"]["maxtemp_c"]),

                "min": round(item["day"]["mintemp_c"])

            }

        weeks = []

        for week in month_matrix:

            row = []

            for day in week:

                if day == 0:

                    row.append(None)

                else:

                    row.append({

                        "day": day,

                        "today": day == today.day,

                        "weather": weather_map.get(day)

                    })

            weeks.append(row)

        return {

            "month": calendar.month_name[month],

            "year": year,

            "weekdays": [

                "Sun",

                "Mon",

                "Tue",

                "Wed",

                "Thu",

                "Fri",

                "Sat"

            ],

            "weeks": weeks

        }

    except requests.RequestException:

        return {

            "error": "Unable to load calendar."

        }