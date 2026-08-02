import calendar
from datetime import datetime
from flask import Blueprint
calendar_bp=Blueprint("calender",__name__)

@calendar_bp.route("/calendar")
def show_calendar():
    now = datetime.now()

    year = now.year
    month = now.month

    cal = calendar.month(year, month)

    return {
        "month": calendar.month_name[month],
        "year": year,
        "calendar": cal.split("\n")
    }