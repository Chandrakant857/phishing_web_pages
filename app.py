import json
import os
from functools import lru_cache
from pathlib import Path

from flask import Flask, jsonify, render_template, request
import joblib

ROOT = Path(__file__).resolve().parent
MODEL_PATH = Path(os.environ.get("PHISHING_MODEL_PATH", ROOT / "phishing_email_model.joblib"))
QUESTIONS = json.loads((ROOT / "questions.json").read_text(encoding="utf-8"))

EXAMPLES = {
    "routine": "Hi team, our meeting is tomorrow at 10. I’ve booked the usual room.",
    "suspicious": "You’ve won an unexpected cash prize. Send us your card details to claim it.",
}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 256 * 1024


@lru_cache(maxsize=1)
def load_model():
    return joblib.load(MODEL_PATH)


@app.get("/")
def home():
    return render_template("index.html", page="home")


@app.get("/detection")
def detection():
    example = EXAMPLES.get(request.args.get("example"), "")
    return render_template("index.html", page="detection", example=example)


@app.get("/examples")
def examples():
    return render_template("index.html", page="examples", examples=EXAMPLES)


@app.get("/tips")
def tips():
    return render_template("index.html", page="tips")


@app.get("/awareness")
def awareness():
    return render_template("index.html", page="awareness", questions=QUESTIONS)


@app.post("/analyse")
def analyse():
    payload = request.get_json(silent=True)
    email = payload.get("email") if isinstance(payload, dict) else None
    if not isinstance(email, str) or not email.strip():
        return jsonify(error="Paste an email before analysing."), 400
    if len(email) > 20000:
        return jsonify(error="Use 20,000 characters or fewer."), 400
    if len(email.split()) < 5:
        return jsonify(error="Paste at least five words for a more useful result."), 400

    try:
        prediction = load_model().predict([email.strip()])[0]
    except FileNotFoundError:
        return jsonify(error="Analysis is unavailable because the trained model file is missing."), 503
    except Exception:
        app.logger.error("Email analysis failed. Check the model file and dependency versions.")
        return jsonify(error="Analysis is temporarily unavailable."), 503

    if prediction == "phishing":
        return jsonify(
            title="Potential phishing",
            advice="Avoid links and attachments. Verify the request using contact details you already trust.",
            level="warning",
        )
    if prediction == "legitimate":
        return jsonify(
            title="Lower predicted risk",
            advice="If the request is unexpected, verify it before taking action.",
            level="low",
        )
    return jsonify(error="The model returned an unsupported label."), 503


if __name__ == "__main__":
    app.run()
