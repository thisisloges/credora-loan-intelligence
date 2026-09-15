import pandas as pd

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score


# Load data
df = pd.read_csv("dataset/train.csv")

# Remove ID
df = df.drop(columns=["id"])

# Features and target
X = df.drop(columns=["loan_status"])
y = df["loan_status"]


# Column groups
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


# Preprocessing
numerical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("numerical", numerical_pipeline, numerical_columns),
    ("categorical", categorical_pipeline, categorical_columns)
])


# Decision Tree
tree = DecisionTreeClassifier(random_state=42)


# Complete pipeline
pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", tree)
])


# Parameters to test
param_grid = {
    "classifier__max_depth": [5, 8, 12, 16, 20, None],
    "classifier__min_samples_split": [2, 5, 10],
    "classifier__min_samples_leaf": [1, 2, 5]
}


# Train/validation split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# Grid search
print("Searching for the best Decision Tree...")

grid_search = GridSearchCV(
    pipeline,
    param_grid,
    cv=5,
    scoring="accuracy",
    n_jobs=-1
)

grid_search.fit(X_train, y_train)


# Results
print("\n=== BEST PARAMETERS ===")
print(grid_search.best_params_)

print("\n=== BEST CROSS-VALIDATION ACCURACY ===")
print(f"{grid_search.best_score_:.4f}")


# Test set evaluation
best_model = grid_search.best_estimator_

y_pred = best_model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)

print("\n=== VALIDATION ACCURACY ===")
print(f"{accuracy:.4f}")