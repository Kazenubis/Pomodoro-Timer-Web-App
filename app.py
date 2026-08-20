"""
Pomodoro Timer Web App — Flask serves the page and default intervals; the
countdown itself runs client-side in JS (static/timer.js) so switching
modes doesn't need a server round trip.
"""

from flask import Flask, render_template

app = Flask(__name__)

DEFAULT_WORK_MINUTES = 25
DEFAULT_BREAK_MINUTES = 5


@app.route("/")
def index():
    return render_template(
        "index.html",
        default_work_minutes=DEFAULT_WORK_MINUTES,
        default_break_minutes=DEFAULT_BREAK_MINUTES,
    )


if __name__ == "__main__":
    app.run(debug=True)
