# Credora: Loan Approval Prediction

A beginner-level machine learning project that predicts whether a loan application will be **Approved** or **Rejected**, with a simple web interface for entering applicant details and viewing the result.

Built as part of my B.Tech (CSE, AI & Data Science) fundamentals. The code was written with AI-assisted coding, and I use this project to learn and practice the basics of machine learning.

## Screenshots

| Home | How it works |
|---|---|
| ![Home](screenshots/01-home.png) | ![How it works](screenshots/02-how-it-works.png) |

| Applicant profile | Income and loan |
|---|---|
| ![Applicant profile](screenshots/03-applicant-profile.png) | ![Income and loan](screenshots/04-income-and-loan.png) |

| Credit profile | Asset profile |
|---|---|
| ![Credit profile](screenshots/05-credit-profile.png) | ![Asset profile](screenshots/06-asset-profile.png) |

| Downloaded summary | Prediction result |
|---|---|
| ![Downloaded summary](screenshots/07-download-summary.png) | ![Prediction result](screenshots/08-prediction-result.png) |

## What it does

- Trains a **Decision Tree classifier** on a public loan applicant dataset
- Tunes the model's settings using cross-validated grid search
- Evaluates it with accuracy, F1 score, and a confusion matrix
- Serves predictions through a small **Flask** web app with a browser frontend

## Results

Measured on a held-out test set of 854 records (20% of the data):

| Metric | Score |
|---|---|
| Accuracy | 97.9% |
| F1 score | 0.983 |
| Cross-validated F1 (best) | 0.986 |

## Tech used

- Python
- scikit-learn (Pipeline, Decision Tree, GridSearchCV)
- pandas, joblib
- Flask
- HTML, CSS, JavaScript

## Limitations

- This is a learning project, not a real lending system, and should not be used for actual loan decisions.
- The dataset is public, so results may not reflect real-world lending data.
- The model was tested on a single train/test split of this dataset.

## What I learned

- How a machine learning workflow fits together: loading data, preprocessing, training, tuning, and evaluating
- What accuracy, F1 score, and a confusion matrix tell you about a classifier
- How to connect a trained model to a simple web app

## Author

**Logeswaran Balakrishnan**
B.Tech CSE (AI & Data Science), VELS University (VISTAS)
[LinkedIn](https://www.linkedin.com/in/logeswaranbalakrishnan)
