import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix


# 1. Load dataset
df = pd.read_csv("dataset/train.csv")


# 2. Remove ID because it is only an identifier
df = df.drop(columns=["id"])


# 3. Separate features and target
X = df.drop(columns=["loan_status"])
y = df["loan_status"]


# 4. Identify column types
categorical_columns = ["education", "self_employed"]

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


# 5. Preprocessing for numerical columns
numerical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])


# 6. Preprocessing for categorical columns
categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])


# 7. Combine preprocessing
preprocessor = ColumnTransformer([
    ("numerical", numerical_pipeline, numerical_columns),
    ("categorical", categorical_pipeline, categorical_columns)
])


# 8. Create Decision Tree model
decision_tree = DecisionTreeClassifier(
    random_state=42,
    max_depth=8
)


# 9. Combine preprocessing + model
model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", decision_tree)
])


# 10. Split data into training and validation sets
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# 11. Train the model
print("Training Decision Tree model...")
model.fit(X_train, y_train)


# 12. Make predictions
y_pred = model.predict(X_test)


# 13. Evaluate
accuracy = accuracy_score(y_test, y_pred)

print("\n=== MODEL RESULTS ===")
print(f"Accuracy: {accuracy:.4f}")

print("\n=== CLASSIFICATION REPORT ===")
print(classification_report(y_test, y_pred))

print("\n=== CONFUSION MATRIX ===")
print(confusion_matrix(y_test, y_pred))


# 14. Save the complete model
joblib.dump(model, "loan_approval_model.pkl")

print("\nModel saved as: loan_approval_model.pkl")