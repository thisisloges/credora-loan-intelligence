import pandas as pd
import joblib


# 1. Load the final trained model
model = joblib.load("loan_approval_model_final.pkl")


# 2. Create a sample applicant
applicant = pd.DataFrame([{
    "no_of_dependents": 2,
    "education": " Graduate",
    "self_employed": " No",
    "income_annum": 5000000,
    "loan_amount": 15000000,
    "loan_term": 10,
    "cibil_score": 750,
    "residential_assets_value": 10000000,
    "commercial_assets_value": 5000000,
    "luxury_assets_value": 8000000,
    "bank_asset_value": 7000000
}])


# 3. Make prediction
prediction = model.predict(applicant)[0]


# 4. Display result
print("\n========== LOAN PREDICTION ==========")

if prediction == "Approved":
    print("Loan Status: APPROVED")
else:
    print("Loan Status: REJECTED")