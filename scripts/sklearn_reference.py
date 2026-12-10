"""
Exports reference results from scikit-learn for the unit tests of src/lib/ml/.

Run by a developer, not in CI:
    python3 -m venv .venv && .venv/bin/pip install scikit-learn numpy
    .venv/bin/python scripts/sklearn_reference.py

It writes src/lib/ml/reference.json. The tests read the same data and the same train/test
indices, so both sides fit on identical rows.
"""

import csv
import json
from pathlib import Path

import numpy as np
import sklearn
from sklearn.cluster import KMeans
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
)
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor

ROOT = Path(__file__).resolve().parent.parent
FEATURES = ["supply_voltage_v", "clock_mhz", "temperature_c", "activity_pct"]


def read_csv(name):
    with open(ROOT / "data" / name, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def clean_chips():
    """Same rule as cleanChips() in src/lib/data/datasets.ts: drop gaps, then exact repeats."""
    seen, out = set(), []
    for row in read_csv("chips.csv"):
        if any(v.strip() == "" for v in row.values()):
            continue
        key = tuple(row.values())
        if key in seen:
            continue
        seen.add(key)
        out.append(row)
    return out


rows = clean_chips()
X = np.array([[float(r[f]) for f in FEATURES] for r in rows])
power = np.array([float(r["power_mw"]) for r in rows])
fail = np.array([1 if r["result"] == "Fail" else 0 for r in rows])

rng = np.random.default_rng(42)
order = rng.permutation(len(rows))
n_test = round(len(rows) * 0.2)
test_idx, train_idx = sorted(order[:n_test].tolist()), sorted(order[n_test:].tolist())
Xtr, Xte = X[train_idx], X[test_idx]

ref = {"sklearn": sklearn.__version__, "rows": len(rows), "train": train_idx, "test": test_idx}

# Linear regression: power from the four settings.
lin = LinearRegression().fit(Xtr, power[train_idx])
pred = lin.predict(Xte)
ref["linear"] = {
    "weights": lin.coef_.tolist(),
    "bias": float(lin.intercept_),
    "mae": mean_absolute_error(power[test_idx], pred),
    "mse": mean_squared_error(power[test_idx], pred),
    "r2": r2_score(power[test_idx], pred),
}

# Scaled features for the models that need them.
scaler = StandardScaler().fit(Xtr)
Str, Ste = scaler.transform(Xtr), scaler.transform(Xte)
ref["scaler"] = {"mean": scaler.mean_.tolist(), "sd": scaler.scale_.tolist()}

# Logistic regression: fail or pass, default settings (L2, C = 1).
log = LogisticRegression().fit(Str, fail[train_idx])
proba = log.predict_proba(Ste)[:, 1]
yhat = (proba >= 0.5).astype(int)
yt = fail[test_idx]
ref["logistic"] = {
    "weights": log.coef_[0].tolist(),
    "bias": float(log.intercept_[0]),
    "proba": proba.tolist(),
    "accuracy": accuracy_score(yt, yhat),
    "precision": precision_score(yt, yhat, zero_division=0),
    "recall": recall_score(yt, yhat, zero_division=0),
    "f1": f1_score(yt, yhat, zero_division=0),
}

# Decision trees.
clf = DecisionTreeClassifier(max_depth=3, random_state=0).fit(Xtr, fail[train_idx])
ref["treeClassifier"] = {"accuracy": accuracy_score(yt, clf.predict(Xte)), "depth": clf.get_depth()}
reg = DecisionTreeRegressor(max_depth=4, random_state=0).fit(Xtr, power[train_idx])
ref["treeRegressor"] = {"mae": mean_absolute_error(power[test_idx], reg.predict(Xte))}

# K-nearest neighbours on scaled features.
knn = KNeighborsClassifier(n_neighbors=5).fit(Str, fail[train_idx])
ref["knn"] = {"predictions": knn.predict(Ste).tolist()}

# Polynomial fit: power from activity, degree 3.
coefs = np.polyfit(Xtr[:, 3], power[train_idx], 3)
ref["poly"] = {"degree": 3, "predictions": np.polyval(coefs, Xte[:, 3]).tolist()}

# K-means on sensor nodes (wake-ups, current), scaled, with fixed starting centres.
jobs = read_csv("sensor_nodes.csv")
J = np.array([[float(j["wakeups_per_hour"]), float(j["avg_current_ma"])] for j in jobs])
Js = StandardScaler().fit_transform(J)
init = Js[[0, 60, 120]]
km = KMeans(n_clusters=3, init=init, n_init=1, algorithm="lloyd").fit(Js)
ref["kmeans"] = {
    "start": [0, 60, 120],
    "labels": km.labels_.tolist(),
    "centres": km.cluster_centers_.tolist(),
    "inertia": float(km.inertia_),
}

out = ROOT / "src" / "lib" / "ml" / "reference.json"
out.write_text(json.dumps(ref) + "\n", encoding="utf-8")
print(f"Wrote {out.relative_to(ROOT)} (scikit-learn {sklearn.__version__})")
