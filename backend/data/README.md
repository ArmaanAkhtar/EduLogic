# Data

EduLogic uses one dataset:

**Students Performance Dataset** by Rabie El Kharoua
https://www.kaggle.com/datasets/rabieelkharoua/students-performance-dataset
License: CC BY 4.0. Synthetic data, 2,392 records, 15 attributes.

## Status

The full CSV is included as `StudentsPerformance.csv`. It is the unmodified Kaggle file (`Student_performance_data _.csv`), renamed. All 2,392 records pass the loader's checks: no missing values, duplicate IDs, wrong types or invalid numbers.

The Dataset page should say "Verified Kaggle dataset".

## Replace or restore the CSV

If the file is missing, the app falls back to the 50 preview records and shows a banner.

1. Sign in to Kaggle, open the link above and download the dataset.
2. Extract the ZIP and save the CSV in this folder as `StudentsPerformance.csv`.
3. Restart the backend.

You can also import the CSV on the Dataset page while the banner is showing.

## Files in this folder

| File | Purpose |
| --- | --- |
| `StudentsPerformance.csv` | The full dataset. |
| `preview/kaggle_preview_50.csv` | Records 1001 to 1050, copied unchanged from Kaggle's public data preview. The app uses them only if the full CSV is missing, and to check that the CSV is genuine. |
| `kaggle_reference.json` | Record count, ID range and value counts shown on the Kaggle page. The app compares the CSV with these. |

## Known differences

- Kaggle's description gives the GPA scale as 2.0 to 4.0. The recorded values run from 0 to 4.
- In 168 records, GradeClass does not match the documented GPA band. The app shows the recorded value and says so.
