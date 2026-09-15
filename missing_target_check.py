import pandas as pd

df = pd.read_csv("dataset/train.csv")

features = [
    "no_of_dependents",
    "education",
    "self_employed",
    "income_annum",
    "loan_amount",
    "loan_term",
    "cibil_score",
    "residential_assets_value",
    "commercial_assets_value",
    "luxury_assets_value",
    "bank_asset_value"
]

print("=== MISSING VALUES BY LOAN STATUS ===")

for column in features:
    missing = df[column].isna()

    print(f"\n{column}")
    print(
        df.groupby(missing)["loan_status"]
        .mean()
        .rename({False: "Present", True: "Missing"})
    )