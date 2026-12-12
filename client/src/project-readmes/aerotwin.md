# AeroTwin — Explainable Aircraft Engine Health & Remaining Useful Life Prediction ✈️

An interactive 3D dashboard for replaying measured turbofan flight telemetry and a reproducible remaining useful life (RUL) benchmark.

This project is built to demonstrate practical, defensible data science and engineering skills in the context of **aerospace predictive maintenance**.

## Problem & Context

**Engine health monitoring** uses sensor telemetry such as temperatures, pressures, and speeds to track degradation. In this project, remaining useful life measures the number of operating cycles to the simulated end of an engine trajectory.

## Why This Matters

Unplanned engine failures or overly conservative maintenance schedules cost airlines millions of dollars annually. By applying Machine Learning to sensor telemetry, we can:
- Maximize the operational lifespan of engine components.
- Transition from *reactive* to *proactive* maintenance.
- Provide explainable insights into which sensors indicate degradation.

*(Note: This project is inspired by publicly documented industry use cases of predictive maintenance and digital twins. It does not use proprietary data or models.)*

## Datasets

The default flight view uses two published recorder files distributed by TU Delft’s OpenAP project.

- **Cessna Citation II, PH-LAB:** left and right fan speed and fuel flow, plus pressure altitude, true airspeed, and vertical rate. [OpenAP study, section 7.3](https://doi.org/10.3390/aerospace7080104) · [Pinned CSV](https://github.com/TUDelft-CNS-ATM/openap/blob/46753acb988c1e8c9d47ec5ae72d6fb75b9cf260/test/data/flight_phlab.csv)
- **Airbus A320, ACPL0000:** a Quick Access Recorder sample with aggregate fuel flow and flight parameters, distributed by OpenAP as an example from the `traffic` library. [OpenAP Handbook, QAR comparison](https://openap.dev/fuel_emission.html) · [Pinned CSV](https://github.com/TUDelft-CNS-ATM/openap/blob/46753acb988c1e8c9d47ec5ae72d6fb75b9cf260/examples/data/flight_a320_qar.csv)

The bundle represents 12,922 source rows. The exporter verifies each original file’s SHA-256, keeps each flight’s elapsed-time origin, and produces 10-second means in engineering units. It records missing measurements as null, converts the A320 fuel-flow values from kg/h to kg/s, and sums the Citation’s two fuel-flow channels when both readings are present. The source links and checksums ship in the recorded manifest. [OpenAP repository and license](https://github.com/TUDelft-CNS-ATM/openap/tree/46753acb988c1e8c9d47ec5ae72d6fb75b9cf260)

The machine learning pipeline uses **NASA C-MAPSS FD001**, a simulated turbofan degradation benchmark with reference RUL labels.

**Reference:**
A. Saxena, K. Goebel, D. Simon, and N. Eklund, "Damage Propagation Modeling for Aircraft Engine Run-to-Failure Simulation", in the Proceedings of the 1st International Conference on Prognostics and Health Management (PHM08), Denver CO, Oct 2008.

**Source:** NASA Open Data Portal / Prognostics Center of Excellence.

- **Dataset Subset:** FD001
- **Engines:** 100 Train / 100 Test
- **Conditions:** Sea Level
- **Fault Mode:** HPC Degradation

## Methodology

The pipeline follows a robust, leakage-free data science process:

1. **Train/Validation Split:** Strict splitting by Engine ID (80/20) applied *before* any scaling or leakage-prone preprocessing.
2. **Data Preprocessing:** Removal of constant/uninformative sensors. MinMax scaling fitted strictly on the training set and applied to validation and test sets. RUL capped at 125 cycles for training targets to focus on the meaningful degradation region.
3. **Feature Engineering:** Creation of causally strict temporal degradation indicators including Rolling Means, Rolling Standard Deviations, Rolling Slopes (Trend), and EWMA. Excluded all look-ahead features (e.g. `cycle_norm`) to prevent failure-time leakage.
4. **Model Selection:** Evaluation of Naive Baselines, Linear Regression, Random Forest, and XGBoost on the validation set.
5. **Final Evaluation:** Following strict NASA C-MAPSS protocol, the selected model is evaluated **only on the final cycle** of each untouched test trajectory against the uncapped true RUL.
6. **Explainability (SHAP):** Extraction of global and local feature importance to answer *why* the model predicted a specific RUL.
7. **Health Intelligence:** Translation of RUL into an interpretable 0-100 Health Score and Risk Category.

## Architecture

```mermaid
graph TD
    A[Raw C-MAPSS Data] --> B[Leakage-Free Train/Val Split]
    B --> C[Preprocessing & Fit Scaler on Train]
    C --> D[Causal Feature Engineering]
    D --> E[Model Training]
    E --> F[Model Selection via Validation]
    F --> G[Evaluate Best Model on Last Test Cycle]
    G --> H[SHAP Explainability]
    G --> I[Health Score Logic]
    I --> J[Validated Telemetry Export]
    H --> J
    G --> J
    J --> K[React Dashboard and Three.js Cutaway]
    L[Published OpenAP Recorder CSVs] --> M[Checksums and 10-Second Means]
    M --> K
```

## Model Results

Final evaluation on the untouched Test set (Last Cycle Evaluation protocol):

| Model             | Test MAE (Cycles) | Test RMSE (Cycles) |
| ----------------- | ----------------: | -----------------: |
| Baseline          |             35.90 |              43.10 |
| Linear Regression |             14.71 |              18.68 |
| Random Forest     |             12.52 |              17.27 |
| **XGBoost**       |         **12.31** |          **17.44** |

*(Note: Metrics reflect actual pipeline execution results based on strict C-MAPSS evaluation protocol).*

## Explainability

Using SHAP (SHapley Additive exPlanations), we identified the most influential sensors driving the model's predictions. The model primarily relies on:
- **Cycle** (Current operational cycle of the engine)
- **Sensor 11 (Static pressure at HPC outlet) - Rolling Mean**
- **Sensor 4 (Total temperature at LPT outlet) - Rolling Mean and EWMA**
- **Sensor 15 (Bypass ratio) - Rolling Mean**

These sensors show strong trends as the High Pressure Compressor (HPC) degrades. Note that SHAP values indicate model contribution, not physical component causation.

## Dashboard

The React dashboard opens on recorded flight telemetry.

- **Flight replay** pairs a 3D turbofan cutaway and switchable illustrative airflow with recorder readings, sparklines that follow the replay position, a pressure-altitude timeline, and CSV export. The Citation fan hotspot links to its measured N1 channel.
- **Flight library** compares recording duration and peak recorded values for the two samples.
- **Sensor traces** overlay shared channels by elapsed time from each recording’s start. Both flights have different aircraft and operating profiles, so the overlay provides descriptive comparison.
- **Model insights** displays C-MAPSS test metrics and SHAP attribution. The simulation explorer opens FD001 trajectories, risk categories, and normalized model inputs.

The exporter restores integer operating cycles from the ordered FD001 trajectories and verifies them against reference RUL. The dashboard serves a fleet manifest and loads engine histories individually. It uses a static turbofan image when WebGL is unavailable. CSV exports include the selected engine's full trajectory.

## Limitations

- The two real flight samples support recorder analysis. Training a real-world RUL model requires matching maintenance or failure histories.
- The simulation scores and predictions are research outputs.
- High SHAP values indicate model reliance, but do not definitively prove physical component causality.

## Future Work

- Implementation of LSTM/GRU networks for deep sequence modeling.
- Probabilistic RUL prediction (predicting a distribution rather than a point estimate).
- Expansion to complex multi-condition datasets (FD002/FD004).

## Getting Started

### Run the React Dashboard

Use Python 3.13 and Node.js 22.12+ or 24.x. From the project root, export the bundled telemetry and start the development server.

```bash
python -m pip install -r requirements-dashboard.txt
python -m src.dashboard_export
npm ci --prefix dashboard
npm run dev --prefix dashboard
```

Open [the local dashboard](http://localhost:5173). After regenerating the pipeline artifacts, rerun the export before building the dashboard.

The two processed flight recorder samples ship with the project. To regenerate them from the checksum-verified OpenAP CSVs, run `python -m src.recorded_export --download` from the project root.

### Deploy

The production build is written to `dashboard/dist`. Serve that directory as a single release so each manifest and its engine payloads are available together. The NGINX image serves the same files as a non-root user, compresses text responses, and caches content-addressed assets. The container exposes `/healthz` on port 8080.

```bash
npm run build --prefix dashboard

docker build -t aerotwin .
docker run --rm --read-only --tmpfs /tmp -p 127.0.0.1:8080:8080 aerotwin
```

### Run the Pipeline

Download the FD001 training, test, and RUL text files and place them in `data/` or pass their directory with `--data-dir`. The original Streamlit dashboard is available at `app/streamlit_app.py`.

```bash
python -m pip install -r requirements.txt
python run_pipeline.py
python -m src.dashboard_export
```

### Run Tests

Generate the telemetry and production build before running the Chromium tests. From the repository root, run the Python tests and then run the dashboard checks.

```bash
python -m pytest -q
cd dashboard
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Contributors

- Arpit Kumar
- Lakshay Bansal
