import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, f1_score, classification_report, confusion_matrix


# 1. Load dataset
df = pd.read_csv("dataset/train.csv")


# 2. Remove ID
df = df.drop(columns=["id"])


# 3. Feature Engineering

asset_columns = [
    "residential_assets_value",
    "commercial_assets_value",
    "luxury_assets_value",
    "bank_asset_value"
]

# Total assets
df["total_assets"] = df[asset_columns].sum(axis=1, min_count=1)

# Loan compared with income
df["loan_to_income_ratio"] = (
    df["loan_amount"] /
    df["income_annum"].replace(0, np.nan)
)

# Loan compared with total assets
df["loan_to_asset_ratio"] = (
    df["loan_amount"] /
    df["total_assets"].replace(0, np.nan)
)

# Total assets compared with income
df["asset_to_income_ratio"] = (
    df["total_assets"] /
    df["income_annum"].replace(0, np.nan)
)


# 4. Separate features and target
X = df.drop(columns=["loan_status"])
y = df["loan_status"]


# 5. Define columns
categorical_columns = [
    "education",
    "self_employed"
]

numerical_columns = [
    "no_of_dependents",
    "income_annum",
    "loan_amount",
    "loan_term",
    "cibil_score",
    "residential_assets_value",
    "commercial_assets_value",
    "luxury_assets_value",
    "bank_asset_value",
    "total_assets",
    "loan_to_income_ratio",
    "loan_to_asset_ratio",
    "asset_to_income_ratio"
]


# 6. Handle numerical data
numerical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])


# 7. Handle categorical data
categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])


# 8. Combine preprocessing
preprocessor = ColumnTransformer([
    ("numerical", numerical_pipeline, numerical_columns),
    ("categorical", categorical_pipeline, categorical_columns)
])


# 9. Decision Tree
decision_tree = DecisionTreeClassifier(
    random_state=42,
    max_depth=8
)


# 10. Create complete ML pipeline
model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", decision_tree)
])


# 11. Split data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# 12. Train
print("Training improved Decision Tree model...")

model.fit(X_train, y_train)


# 13. Predict
y_pred = model.predict(X_test)


# 14. Evaluate
accuracy = accuracy_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred)

print("\n=== IMPROVED MODEL RESULTS ===")
print(f"Accuracy: {accuracy:.4f}")
print(f"F1 Score: {f1:.4f}")

print("\n=== CLASSIFICATION REPORT ===")
print(classification_report(y_test, y_pred))

print("\n=== CONFUSION MATRIX ===")
print(confusion_matrix(y_test, y_pred))


# 15. Save model
joblib.dump(model, "loan_approval_model_v2.pkl")

print("\nModel saved as: loan_approval_model_v2.pkl")