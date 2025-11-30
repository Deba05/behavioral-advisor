from typing import Dict, Any
import numpy as np
from sklearn.tree import DecisionTreeClassifier

from features_schema import FeatureVector

LABELS = ["Impulsive", "Moderate", "Disciplined"]


def _build_training_data():
    X = []
    y = []

    # Impulsive (label 0): high overspend, high volatility, long gaps, low equity discipline
    for overspend in [0.7, 0.8, 0.9, 1.0, 1.2]:
        for vol in [35, 50, 65, 80]:
            for gap in [14, 21, 30]:
                for bias in [0.3, 0.4, 0.5]:
                    X.append([overspend, vol, gap, bias, 0.0])
                    y.append(0)

    # Moderate (label 1): around break-even overspend, medium volatility, weekly-ish gaps
    for overspend in [0.5, 0.6, 0.65]:
        for vol in [15, 25, 35]:
            for gap in [5, 7, 10]:
                for bias in [0.5, 0.6, 0.65]:
                    X.append([overspend, vol, gap, bias, 0.3])
                    y.append(1)

    # Disciplined (label 2): low overspend, low volatility, frequent investing, decent equity bias
    for overspend in [0.2, 0.3, 0.4]:
        for vol in [3, 7, 12]:
            for gap in [2, 3, 5]:
                for bias in [0.6, 0.7, 0.8]:
                    X.append([overspend, vol, gap, bias, 0.7])
                    y.append(2)

    return np.array(X, dtype=float), np.array(y, dtype=int)


# Train a simple tree at import time (fast for this size)
_X, _y = _build_training_data()
_clf = DecisionTreeClassifier(
    max_depth=5,
    min_samples_split=10,
    random_state=42,
)
_clf.fit(_X, _y)


def classify_features(fv: FeatureVector) -> Dict[str, Any]:
    """
    Classify a FeatureVector into a behavior label and probabilities.
    """
    x = np.array(
        [
            [
                fv.overspendRatio,
                fv.txnVolatility,
                fv.meanInvestGapDays,
                fv.equityBias,
                fv.dipBuying,
            ]
        ],
        dtype=float,
    )

    pred = int(_clf.predict(x)[0])
    probs = _clf.predict_proba(x)[0]
    label = LABELS[pred]

    return {
        "label": label,
        "tags": [label],
        "prediction": pred,
        "confidence": float(round(probs[pred], 3)),
        "probabilities": {
            "Impulsive": float(round(probs[0], 3)),
            "Moderate": float(round(probs[1], 3)),
            "Disciplined": float(round(probs[2], 3)),
        },
    }


def model_info() -> Dict[str, Any]:
    return {
        "samples": int(len(_X)),
        "features": [
            "overspendRatio",
            "txnVolatility",
            "meanInvestGapDays",
            "equityBias",
            "dipBuying",
        ],
        "labels": LABELS,
        "model": "DecisionTreeClassifier",
        "params": {
            "max_depth": _clf.get_params().get("max_depth"),
            "min_samples_split": _clf.get_params().get("min_samples_split"),
        },
    }
