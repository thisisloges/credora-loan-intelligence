import pandas as pd

from sklearn.feature_selection import mutual_info_classif
from sklearn.preprocessing import LabelEncoder

df = pd.read_csv("dataset/train.csv")

# Remove ID
df = df.drop(columns=["id"])

# Separate target
X = df.drop(columns=["loan_status"])
y = df["loan_status"]

# Encode categorical columns
X["education"] = X["education"].map({
    "Graduate": 1,
    "Not Graduate": 0
})

X["self_employed"] = X["self_employed"].map({
    "Yes": 1,
    "No": 0
})

# Fill missing values
X = X.fillna(X.median(numeric_only=True))
X = X.fillna(0)

# Mutual information
mi = mutual_info_classif(X, y, random_state=42)

results = pd.DataFrame({
    "Feature": X.columns,
    "Mutual_Information": mi
})

results = results.sort_values(
    by="Mutual_Information",
    ascending=False
)

print("=== MUTUAL INFORMATION ===")
print(results.to_string(index=False))

print("\n=== TARGET RATE BY CIBIL GROUP ===")

df["cibil_group"] = pd.cut(
    df["cibil_score"],
    bins=[0, 500, 600, 700, 800, 900, 1100],
    include_lowest=True
)

print(
    df.groupby("cibil_group", observed=False)["loan_status"]
    .agg(["count", "mean"])
)