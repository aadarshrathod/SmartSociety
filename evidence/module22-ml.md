# SmartSociety · IIST Module 22 ML experiments

16 December 2026 (IST). Two offline SmartSociety complaint experiments following the original IIST student guide, **22. Advanced models · Random Forest se Transformer tak** (`d4-m22`). §22.2 compares a fixed input with three and five trees. §22.5 changes the words supplied to Naive Bayes and shows how the posterior changes. The practical guide asks for a learner prediction before the run and an observation and next test in the learning log. [Original IIST guide](../../IIST-Student-Notes-Hinglish.txt#L4677)

## Before the run

| Experiment and test input | Expected label and pre-run hypothesis | Learner's prediction |
| --- | --- | --- |
| Random Forest, `RF-01`. Eight flats have no water for three hours. Immediate safety hazard flag is `0`. | Synthetic ground truth **High**. I expected **High → High** because a complete outage affects multiple flats. | **Low → High** with three and five trees. |
| Naive Bayes, `NB-01`. Title “Water on the floor.” Description “The lift doors are jammed and the car is stuck between floors.” | Synthetic ground truth **Lift**. I expected **Plumbing → Lift** because the title mentions water and the description identifies the lift fault. | **Plumbing → Lift** with title only and with title plus description. |

Both guesses were recorded before either model ran. After seeing the results, the learner highlighted **“High priority”** (spelling normalized).

## Data and command

The four files contain hand-authored synthetic complaints and labels. Each training and test file has its own complaint IDs. The runner checks unique IDs and model inputs within and across each pair. The models fit on training rows, and the Naive Bayes vocabulary is built from training text. Accuracy is the number of matching test predictions divided by the number of test complaints. Each experiment reuses its own test rows and labels for the two settings.

| Experiment | Training file and class counts | Test file and class counts |
| --- | --- | --- |
| Priority | [priority-train.csv](../experiments/module22-ml/priority-train.csv) · 48, with 16 per priority | [priority-test.csv](../experiments/module22-ml/priority-test.csv) · 18, with 6 per priority |
| Category | [category-train.csv](../experiments/module22-ml/category-train.csv) · 40, with 10 per category | [category-test.csv](../experiments/module22-ml/category-test.csv) · 16, with 4 per category |

Run from the repository root in PowerShell.

```powershell
python -B experiments/module22-ml/run_experiments.py --output experiments/module22-ml/results.json
```

The recorded run used Python 3.12.8 and scikit-learn 1.8.0 with the versions in [requirements.txt](../experiments/module22-ml/requirements.txt). On a Python environment that needs these dependencies, install them with `python -m pip install -r experiments/module22-ml/requirements.txt`. The dependencies were already installed for the recorded run. The [runner](../experiments/module22-ml/run_experiments.py) reads the four CSVs and writes [results.json](../experiments/module22-ml/results.json), which contains every held-out prediction, probe scores, and confusion matrices. A repeat file-mode run reproduced the JSON byte for byte. A separate calculation from the CSV labels and saved predictions reproduced all four accuracy counts, error lists, and confusion matrices.

## 1. Random Forest · complaint priority

The four numeric inputs are affected flats, hours since the issue began, whether the affected service is unavailable, and whether an immediate safety hazard was reported. The two flags use `0` for no and `1` for yes. The ground-truth labels are **Low** for routine cosmetic or minor complaints, **Medium** for functional issues with a workaround or limited impact, and **High** for hazards, widespread outages, or critical access loss. The fixture scenarios carry the annotation context. The model receives the four numeric fields.

Both runs used `RandomForestClassifier` with seed `42`, Gini splits, bootstrap sampling, `max_features="sqrt"`, no depth cap, and one worker. The control was `n_estimators`, changed from **3** to **5**.

| Setting | Individual tree labels for `RF-01` | Mean leaf probability for High / Medium / Low | Forest label | Test accuracy |
| --- | --- | --- | --- | --- |
| 3 trees | High, High, Medium | 66.7% / 33.3% / 0.0% | **High** | **16/18 (88.9%)** |
| 5 trees | High, High, Medium, High, High | 80.0% / 20.0% / 0.0% | **High** | **16/18 (88.9%)** |

The forest picks the class with the highest mean leaf probability. Both extra trees favored High on this input. The score for High rose by 13.3 percentage points, while all 18 predicted labels stayed the same. The learner's five-tree prediction matched the result.

| Test error in both settings | Expected → predicted | What the model missed |
| --- | --- | --- |
| `RF-06` · the only accessible lift is out for two flats that depend on it | **High → Medium** | The same numeric inputs fit a small outage. The model has no field for reliance on the only accessible service. |
| `RF-11` · side gate repeatedly jams and another entry is available | **Medium → Low** | The features say the service is available. They omit how often it fails and what residents have to do when it does. |

High-priority recall was **5/6 (83.3%)** in both settings. The hand-written labels encode classroom triage assumptions, and 18 test cases give a coarse estimate. The reported hazard flag and the three other fields cover only a subset of a caretaker's decision. The experiment's priorities are suggestions for human review.

**Next test.** Add a structured flag for whether the outage affects the only accessible option. Compare the four-feature baseline with that one added field, using the same training cases and a fresh holdout with paired scenarios that differ in accessible alternatives. Measure High recall, count High complaints downgraded to Medium or Low, and count Medium complaints raised to High.

## 2. Multinomial Naive Bayes · complaint category

The inputs are the complaint title and description. The synthetic labels identify the main issue to route to **Plumbing**, **Electrical**, **Lift**, or **Housekeeping**. When multiple things are mentioned, the labelled category follows the primary fault described by the fixture. Training used title plus description for all 40 cases. `CountVectorizer` produced lowercase unigram counts with the default token pattern for at least two word characters and learned 228 terms. One `MultinomialNB` model used Laplace smoothing (`alpha=1.0`) and learned class priors. The only control was the words available at test time, **title only → title plus description**.

| Test input for `NB-01` | Top posterior | Other relevant posterior | Test accuracy |
| --- | --- | --- | --- |
| Title only | **Plumbing 95.30%** | Lift 2.79% | **8/16 (50.0%)** |
| Title + description | **Lift 99.99%** | Plumbing 0.0086% | **16/16 (100.0%)** |

Each class starts with a **25% prior** because the training counts are balanced. In the fitted vocabulary, `water` has an estimated word likelihood of **3.90%** under Plumbing and **0.27%** under Lift. `lift` has a likelihood of **4.11%** under Lift and **0.28%** under Plumbing. `doors` also favors Lift. The model combines the priors and observed word counts into posterior scores. Both of the learner's predictions matched. The description corrected eight labels and raised accuracy by **50.0 percentage points** on the same 16 complaints.

| Test row | Title | Expected | Title-only prediction |
| --- | --- | --- | --- |
| `NB-01` | Water on the floor | Lift | Plumbing |
| `NB-03` | Power issue in lobby | Lift | Electrical |
| `NB-04` | Phir se atak gayi | Lift | Electrical |
| `NB-05` | Slippery landing | Plumbing | Lift |
| `NB-08` | Leak beside switchboard | Plumbing | Electrical |
| `NB-09` | Lift lobby dark | Electrical | Lift |
| `NB-14` | Lobby water spill | Housekeeping | Plumbing |
| `NB-16` | Bad smell near drain | Housekeeping | Plumbing |

All eight rows above matched their expected labels after the description was included. In the title-only setting, `NB-04` and `NB-12` had zero training-vocabulary matches. Both received Electrical from the class tie, so `NB-12` was counted as correct with zero recognized title words. Adding the description gave the model just one known word in each case, `lift` and `switchboard`, respectively.

Unigram counts discard word order and the model assumes terms are conditionally independent within each category. This limits how it handles negation, related words, and mixed issues. The mostly English training set leaves many Hinglish terms unseen. The 16/16 score comes from a small, balanced synthetic test with clear cues in the descriptions. The model's posterior values have no measured calibration on real complaints.

**Next test.** Freeze this model and run a fresh, separately labelled synthetic set with Hinglish paraphrases, negations such as “lift is working, lobby lights are out,” and multi-issue complaints. Report per-category recall, the number of inputs with zero recognized words, and the errors that a caretaker would need to correct.
