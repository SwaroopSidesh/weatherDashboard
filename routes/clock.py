from flask import Blueprint
from datetime import datetime

clock_bp = Blueprint("clock", __name__)


@clock_bp.route("/clock")
def clock():
    now = datetime.now()

    return {
        "time": now.strftime("%I:%M:%S %p"),
        "date": now.strftime("%d-%m-%Y"),
        "day": now.strftime("%A")
    }