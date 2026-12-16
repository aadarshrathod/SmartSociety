"""Run the offline SmartSociety experiments for IIST Module 22."""

import argparse
import csv
import json
import math
import platform
from collections import Counter
from importlib.metadata import version
from pathlib import Path

from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics import accuracy_score, confusion_matrix
from sklearn.naive_bayes import MultinomialNB

DATA = Path(__file__).resolve().parent
SEED = 42
PRIORITIES = ("Low", "Medium", "High")
CATEGORIES = ("Plumbing", "Electrical", "Lift", "Housekeeping")
PRIORITY_FEATURES = (
    "affected_flats",
    "hours_since_start",
    "service_unavailable",
    "immediate_safety_hazard",
)


def priority_inputs(row):
    return (
        int(row["affected_flats"]),
        float(row["hours_since_start"]),
        int(row["service_unavailable"]),
        int(row["immediate_safety_hazard"]),
    )


def complaint_text(row):
    return f"{row['title']} {row['description']}"


def read_splits(name, input_key, label_key, labels):
    splits = []
    for split in ("train", "test"):
        path = DATA / f"{name}-{split}.csv"
        with path.open(encoding="utf-8", newline="") as handle:
            rows = list(csv.DictReader(handle))
        if any(not value or not value.strip() for row in rows for value in row.values()):
            raise ValueError(f"Missing field value in {path.name}")
        if set(row[label_key] for row in rows) != set(labels):
            raise ValueError(f"Unexpected label coverage in {path.name}")
        splits.append(rows)

    train, test = splits
    all_rows = train + test
    if len({row["id"] for row in all_rows}) != len(all_rows):
        raise ValueError(f"Repeated complaint ID in {name} data")
    if len({input_key(row) for row in all_rows}) != len(all_rows):
        raise ValueError(f"Repeated model input in {name} data")
    return train, test


def compare(train, test, label_key, labels, runs):
    expected = [row[label_key] for row in test]
    run_names = list(runs)
    run_metrics = {}
    for name, predicted in runs.items():
        run_metrics[name] = {
            "correct": int(accuracy_score(expected, predicted, normalize=False)),
            "accuracy": float(accuracy_score(expected, predicted)),
            "confusion_matrix": confusion_matrix(expected, predicted, labels=labels).tolist(),
            "incorrect_ids": [
                row["id"]
                for row, actual, guess in zip(test, expected, predicted, strict=True)
                if actual != guess
            ],
        }

    return {
        "label_order": labels,
        "train_rows": len(train),
        "train_label_counts": dict(Counter(row[label_key] for row in train)),
        "test_rows": len(test),
        "test_label_counts": dict(Counter(expected)),
        "runs": run_metrics,
        "changed_label_ids": [
            row["id"]
            for row, before, after in zip(
                test, runs[run_names[0]], runs[run_names[1]], strict=True
            )
            if before != after
        ],
        "predictions": [
            {
                "id": row["id"],
                "expected": expected[index],
                **{name: runs[name][index] for name in run_names},
            }
            for index, row in enumerate(test)
        ],
    }


def scores_by_label(labels, scores):
    return {str(label): round(float(score), 9) for label, score in zip(labels, scores, strict=True)}


def run_priority():
    train, test = read_splits("priority", priority_inputs, "priority", PRIORITIES)
    x_train = [priority_inputs(row) for row in train]
    y_train = [row["priority"] for row in train]
    x_test = [priority_inputs(row) for row in test]
    probe = next(row for row in test if row["id"] == "RF-01")
    x_probe = [priority_inputs(probe)]
    settings = {
        "random_state": SEED,
        "criterion": "gini",
        "max_features": "sqrt",
        "bootstrap": True,
        "n_jobs": 1,
    }
    runs = {}
    probe_details = {}
    for n_estimators in (3, 5):
        name = f"{n_estimators}_trees"
        forest = RandomForestClassifier(n_estimators=n_estimators, **settings)
        forest.fit(x_train, y_train)
        runs[name] = forest.predict(x_test).tolist()
        probe_details[name] = {
            # Each tree uses numeric class indices internally.
            "tree_top_labels": [
                str(forest.classes_[int(tree.predict(x_probe)[0])])
                for tree in forest.estimators_
            ],
            "mean_leaf_probability": scores_by_label(forest.classes_, forest.predict_proba(x_probe)[0]),
        }

    return {
        "settings": settings,
        "control": {"n_estimators": [3, 5]},
        "probe": {
            "id": probe["id"],
            "inputs": dict(zip(PRIORITY_FEATURES, x_probe[0], strict=True)),
            **probe_details,
        },
        **compare(train, test, "priority", PRIORITIES, runs),
    }


def run_category():
    train, test = read_splits(
        "category", lambda row: " ".join(complaint_text(row).casefold().split()),
        "category", CATEGORIES,
    )
    vectorizer = CountVectorizer(lowercase=True, ngram_range=(1, 1))
    x_train = vectorizer.fit_transform(complaint_text(row) for row in train)
    model = MultinomialNB(alpha=1.0, fit_prior=True)
    model.fit(x_train, [row["category"] for row in train])
    probe_index = next(index for index, row in enumerate(test) if row["id"] == "NB-01")
    probe = test[probe_index]
    analyze = vectorizer.build_analyzer()
    runs = {}
    probe_details = {}
    for name, texts in {
        "title_only": [row["title"] for row in test],
        "title_and_description": [complaint_text(row) for row in test],
    }.items():
        x_test = vectorizer.transform(texts)
        tokens = analyze(texts[probe_index])
        probe_matrix = x_test[probe_index]
        runs[name] = model.predict(x_test).tolist()
        probe_details[name] = {
            "known_token_counts": dict(Counter(token for token in tokens if token in vectorizer.vocabulary_)),
            "unknown_tokens": sorted(set(tokens).difference(vectorizer.vocabulary_)),
            "posterior": scores_by_label(model.classes_, model.predict_proba(probe_matrix)[0]),
            "empty_vector_ids": [row["id"] for row, count in zip(test, x_test.getnnz(axis=1), strict=True) if count == 0],
        }

    return {
        "settings": {
            "alpha": model.alpha,
            "fit_prior": model.fit_prior,
            "training_text": "title_and_description",
            "lowercase": vectorizer.lowercase,
            "ngram_range": vectorizer.ngram_range,
            "token_pattern": vectorizer.token_pattern,
            "vocabulary_size": len(vectorizer.vocabulary_),
        },
        "control": {"test_text": ["title_only", "title_and_description"]},
        "class_prior": scores_by_label(model.classes_, map(math.exp, model.class_log_prior_)),
        "word_likelihood": {
            word: scores_by_label(
                model.classes_, map(math.exp, model.feature_log_prob_[:, vectorizer.vocabulary_[word]])
            )
            for word in ("water", "lift", "doors")
        },
        "probe": {"id": probe["id"], "title": probe["title"], "description": probe["description"], **probe_details},
        **compare(train, test, "category", CATEGORIES, runs),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Optional UTF-8 JSON output path")
    args = parser.parse_args()
    results = {
        "environment": {
            "python": platform.python_version(),
            **{name: version(name) for name in ("scikit-learn", "numpy", "scipy", "joblib", "threadpoolctl")},
        },
        "random_forest": run_priority(),
        "naive_bayes": run_category(),
    }
    output = json.dumps(results, indent=2) + "\n"
    if args.output:
        args.output.write_text(output, encoding="utf-8", newline="\n")
    else:
        print(output, end="")


if __name__ == "__main__":
    main()
