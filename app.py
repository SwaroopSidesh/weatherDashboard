from flask import Flask, render_template

from routes.weather import weather_bp
from routes.clock import clock_bp
from routes.calendar import calendar_bp

app = Flask(__name__)

app.register_blueprint(weather_bp)
app.register_blueprint(clock_bp)
app.register_blueprint(calendar_bp)


@app.route("/")
def home():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True)