# EduLogic: Smart Student Academic Advisor

**Think Better. Study Smarter.**

EduLogic is a web application for a BS Computer Science course in Discrete Mathematics. It turns a student record into logical propositions, applies stated rules and explains every result.

Created by Armaan Akhtar

## Features

| Page | What it does |
| --- | --- |
| Student advisor | Looks up a StudentID. Shows the record, a radar chart of five characteristics, comparisons with the dataset average, insights and recommendations. |
| Logic engine | Evaluates four propositions and four rules step by step. Values and thresholds can be changed. |
| What-if simulator | Compares a current and a modified scenario and lists the conditions that changed. |
| Math lab | Nine modules: sets, propositional logic, truth tables, conditionals, inference, functions, sequences, induction and graphs. |
| Dataset explorer | Data quality report, distributions, correlation heatmap, filters, sorting and CSV export. |

## Dataset

Students Performance Dataset by Rabie El Kharoua, [Kaggle](https://www.kaggle.com/datasets/rabieelkharoua/students-performance-dataset), CC BY 4.0.

The full CSV with 2,392 records is included in `data/StudentsPerformance.csv`. See [data/README.md](data/README.md) for details.

The app compares the CSV with the counts published on Kaggle. A file that does not match is marked as unverified.

## Run it on your computer

You need Python 3.11 or newer and Node.js 20.19 or newer.

**1. Start the backend** in a terminal opened in the project folder.

Windows:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

macOS or Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**2. Start the frontend** in a second terminal, also opened in the project folder:

```bash
cd frontend
npm ci
npm run dev
```

**3. Open** http://localhost:5173. The interactive API documentation is at http://localhost:8000/docs.

To use one server instead of two, run `npm run build` in `frontend`, then open http://localhost:8000. The backend serves the built site.

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest

cd ../frontend
npm test
```

## Push to GitHub

Create an empty repository named `EduLogic` on GitHub, then run this in the project folder:

```bash
git init
git add .
git commit -m "Build EduLogic"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/EduLogic.git
git push -u origin main
```

The dataset is committed with the code, so the deployed backend has it too. The CC BY 4.0 license allows this with attribution, which the footer and this file give.

## Deploy

**Backend on Render**

1. In Render, choose New, then Blueprint, and select your repository. Render reads `render.yaml`.
2. When asked for `ALLOWED_ORIGINS`, enter your Vercel address, for example `https://edulogic.vercel.app`. Do not add a slash at the end. You can change it later.
3. After the deploy, open `https://YOUR-SERVICE.onrender.com/api/health`. It should say `"dataset":"verified"`.

**Frontend on Vercel**

1. Import the repository and set Root Directory to `frontend`.
2. Add the environment variable `VITE_API_URL` with your Render address.
3. Deploy. `frontend/vercel.json` holds the build settings.
4. If the Vercel address differs from the one you gave Render, update `ALLOWED_ORIGINS`.

A free Render service sleeps when it is not used, so the first request may take about a minute.

## How it is built

```
EduLogic/
├── backend/
│   ├── app/
│   │   ├── main.py            application setup and error handling
│   │   ├── config.py          paths and environment settings
│   │   ├── logic_engine/      expression parser, rules, evaluation
│   │   ├── routes/            API endpoints
│   │   ├── services/          data loading, analytics, sets, mappings
│   │   └── utils/schema.py    column rules and labels
│   └── tests/
├── frontend/
│   └── src/
│       ├── charts/            charts and diagrams
│       ├── components/        shared interface parts
│       ├── hooks/             data loading and shared state
│       ├── lib/               sequences, graphs and logic, with tests
│       ├── pages/             pages and lab modules
│       └── services/api.js
├── data/
├── render.yaml
└── LICENSE
```

## The rules

| Symbol | Proposition |
| --- | --- |
| P | GPA ≥ 2.5 |
| Q | Absences ≤ 10 |
| R | StudyTimeWeekly ≥ 10 |
| S | Tutoring = 1 |

| Rule | Condition | Conclusion |
| --- | --- | --- |
| R1 | P ∧ Q | Academic benchmark met |
| R2 | ¬P ∧ R | Additional academic support recommended |
| R3 | Q ∧ S | Attendance and tutoring conditions satisfied |
| R4 | ¬P ∨ ¬Q | Academic benchmark not met |

R4 is needed because a false condition in R1 does not prove the opposite conclusion. By De Morgan's law, exactly one of R1 and R4 is always activated. The rules are in `backend/app/logic_engine/rules.py`.

## Limits

- The rules are teaching examples, not university policy.
- The data is synthetic. It has no subject marks, weekly history or attendance percentage, and EduLogic does not invent them.
- The simulator applies rules. It does not predict grades.
- Comparisons and correlations do not show cause.
