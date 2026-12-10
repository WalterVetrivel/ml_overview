# Machine Learning: An Overview · Lab Notebooks

> In this website repository, only `student/` and `data/` are included. The simulator is in [`scripts/datagen/`](../scripts/datagen/). Each notebook opens in Google Colab from the site's Resources page.

Four short, beginner-level Google Colab labs that go with a general introduction to machine learning.
The examples come from electronics, embedded systems and chip design. All data is **simulated**.
The language is kept simple and each lab has only a few steps. The labs have the same structure as the
*ML for 3D Printing* labs, with new datasets.

## Learning outcomes

| # | Learning outcome | Covered in |
|---|---|---|
| LO1 | Explain what ML is, its main types, and how it differs from rule-based programming | Theory |
| LO2 | Prepare engineering test data: load, inspect and clean it, and choose useful features | Lab 1 |
| LO3 | Train and use regression and classification models to predict chip power and timing failures | Lab 2 |
| LO4 | Apply clustering and anomaly detection to group sensor nodes and find supply-voltage faults | Lab 3 |
| LO5 | Evaluate and improve models with suitable metrics, and recognise limits such as overfitting | Lab 4 |

## Labs

| Lab | What participants do | Data |
|---|---|---|
| 1 · Prepare the Data | Load, look, remove empty and repeated rows, remove two unneeded columns, one chart | chips.csv |
| 2 · Regression and Classification | Predict power (linear regression) and timing pass/fail (logistic regression), try new settings | chips.csv |
| 3 · Clustering and Anomaly Detection | Group wireless sensor nodes with K-means; find unusual supply-rail voltages with Isolation Forest | sensor_nodes.csv, supply_voltage_log.csv |
| 4 · How Good Is the Model? | MAE and R²; confusion matrix, accuracy, recall, precision; one easy improvement for each model | chips.csv |

## Datasets

- `chips.csv` (308 rows): tests of one processor chip design. Settings: supply voltage (V), clock (MHz),
  temperature (°C), switching activity (%). Results: power (mW), critical-path delay (ns), timing Pass/Fail.
  Includes 2 unneeded columns (`chip_id`, `tray_slot`), a few empty cells and 8 repeated rows.
  Power follows dynamic power (activity × C × V² × f) plus leakage that grows with temperature.
- `sensor_nodes.csv` (180 rows): wireless nodes in a smart building: wake-ups per hour, data sent (kB/h),
  average current (mA). Three hidden types: environment sensor, motion/door sensor, camera node.
- `supply_voltage_log.csv` (2,160 rows): a 3.3 V supply rail every 5 s for 3 hours, with ADC glitches,
  a brown-out near 80 minutes and regulator drift from 160 minutes. The `fault` column is the answer key.

## Folders

- `student/`: the four lab notebooks for participants.
- `instructor/`: the same notebooks with answers, instructor notes and all results shown.
- `data/`: the three CSV files.
- `tools/`: the simulator (`generators.py`) and `make_datasets.py` to rebuild `data/`
  (`python tools/make_datasets.py data`).

## Running a lab in Colab

1. Open the notebook in Google Colab and choose **File › Save a copy in Drive**.
2. Run the **Setup check** cell (Shift + Enter), then the **Data tools** and **Load the libraries** cells.
3. Read each step, then run its code cell. Run the cells in order.
4. No data upload is needed: if the data file is missing, the notebook makes the same data again.

Tested with Python 3, pandas 3.0, scikit-learn 1.10 and seaborn 0.13. All libraries are preinstalled in Colab.
