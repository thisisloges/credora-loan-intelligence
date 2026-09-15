import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report,
    confusion_matrix
)


# 1. Load dataset
df = pd.read_csv("dataset/loan_approval_dataset.csv")


# 2. Clean column names and text values
df.columns = df.columns.str.strip()

for column in df.select_dtypes(include="object").columns:
    df[column] = df[column].str.strip()


print("Dataset shape:", df.shape)


# 3. Remove ID column
df = df.drop(columns=["loan_id"])


# 4. Separate input features and target
X = df.drop(columns=["loan_status"])
y = df["loan_status"]


# 5. Define categorical columns
categorical_columns = [
    "education",
    "self_employed"
]


# 6. Define numerical columns
numerical_columns = [
    "no_of_dependents",
    "income_annum",
    "loan_amount",
    "loan_term",
    "cibil_score",
    "residential_assets_value",
    "commercial_assets_value",
    "luxury_assets_value",
    "bank_asset_value"
]


# 7. Preprocessing
preprocessor = ColumnTransformer([
    (
        "categorical",
        OneHotEncoder(handle_unknown="ignore"),
        categorical_columns
    )
], remainder="passthrough")


# 8. Create Decision Tree
decision_tree = DecisionTreeClassifier(
    random_state=42
)


# 9. Create ML pipeline
model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", decision_tree)
])


# 10. Split dataset into training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# 11. Train the model
print("\nTraining Decision Tree...")

model.fit(X_train, y_train)


# 12. Make predictions
y_pred = model.predict(X_test)


# 13. Calculate evaluation metrics
accuracy = accuracy_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred, pos_label="Approved")


# 14. Display results
print("\n========== MODEL RESULTS ==========")
print(f"Accuracy : {accuracy:.4f}")
print(f"F1 Score : {f1:.4f}")


print("\n========== CLASSIFICATION REPORT ==========")
print(classification_report(y_test, y_pred))


print("\n========== CONFUSION MATRIX ==========")
print(confusion_matrix(y_test, y_pred))
# 15. Save the trained model
import joblib

joblib.dump(model, "loan_approval_model_new.pkl")

print("\nModel saved as: loan_approval_model_new.pkl")