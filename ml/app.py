import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from pydantic import ValidationError

from features_schema import FeatureVector
from model import classify_features, model_info

app = Flask(__name__)
CORS(app)


@app.get("/health")
def health():
    return jsonify({"ok": True, "service": "behavior-ml"})


@app.get("/train-info")
def train_info():
    return jsonify(model_info())


@app.post("/classify")
def classify():
    """
    Request body JSON example:
    {
      "overspendRatio": 0.65,
      "txnVolatility": 30,
      "meanInvestGapDays": 9,
      "equityBias": 0.6,
      "dipBuying": 0.2
    }
    """
    try:
        data = request.get_json(force=True, silent=False)
    except Exception:
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    if not isinstance(data, dict):
        return jsonify({"error": "Payload must be a JSON object"}), 400

    try:
        fv = FeatureVector(**data)
    except ValidationError as e:
        # Pydantic error details are JSON serializable
        return jsonify({"error": "Validation error", "details": e.errors()}), 400

    result = classify_features(fv)
    return jsonify(result)


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5001"))
    # For dev only; adjust for prod (e.g., gunicorn)
    app.run(host="0.0.0.0", port=port, debug=True)
