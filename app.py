import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import joblib


# Create Flask application
# Point static_folder to the frontend directory so CSS, JS, and other assets
# are served automatically from /styles.css, /app.js, etc.
app = Flask(__name__, static_folder="frontend", static_url_path="")

# Allow cross-origin requests (kept for compatibility)
CORS(app)


# Load the trained Decision Tree model once at startup
model = joblib.load("loan_approval_model_final.pkl")


# ── Frontend ──────────────────────────────────────────────────────────────────

@app.route("/")
def index():
    """Serve the Credora single-page application."""
    return send_from_directory(app.static_folder, "index.html")


# ── Prediction API ────────────────────────────────────────────────────────────

@app.route("/predict", methods=["POST"])
def predict():
    try:
        # Receive applicant data from frontend
        data = request.get_json()
        if not data:
            return jsonify({"error": "No applicant data provided"}), 400

        # Convert received data into a DataFrame
        applicant = pd.DataFrame([data])

        # Make prediction using the trained Decision Tree pipeline
        prediction = model.predict(applicant)[0]

        # Return the prediction result
        return jsonify({
            "loan_status": prediction
        })
    except Exception as e:
        return jsonify({"error": f"Prediction error: {str(e)}"}), 400


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", debug=False, port=port)