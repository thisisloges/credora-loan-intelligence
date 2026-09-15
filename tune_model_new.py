import pandas as pd
import joblib

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report,
    confusion_matrix,
    make_scorer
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
    "bank_asset_value"
]


# 6. Preprocessing
preprocessor = ColumnTransformer([
    (
        "categorical",
        OneHotEncoder(handle_unknown="ignore"),
        categorical_columns
    )
], remainder="passthrough")


# 7. Create Decision Tree
decision_tree = DecisionTreeClassifier(
    random_state=42
)


# 8. Create pipeline
model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", decision_tree)
])


# 9. Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# 10. Create F1 scorer
# Approved is the positive class
f1_scorer = make_scorer(
    f1_score,
    pos_label="Approved"
)


# 11. Parameters to test
param_grid = {
    "classifier__criterion": ["gini", "entropy"],
    "classifier__max_depth": [3, 5, 7, 10, 15, 20, None],
    "classifier__min_samples_split": [2, 5, 10],
    "classifier__min_samples_leaf": [1, 2, 5]
}


# 12. Grid Search with 5-fold Cross-Validation
print("\nStarting hyperparameter tuning...")
print("Testing different Decision Tree configurations...\n")

grid_search = GridSearchCV(
    estimator=model,
    param_grid=param_grid,
    cv=5,
    scoring=f1_scorer,
    n_jobs=-1
)


# 13. Train all parameter combinations
grid_search.fit(X_train, y_train)


# 14. Display best parameters
print("\n========== BEST PARAMETERS ==========")
print(grid_search.best_params_)


print("\nBest Cross-Validation F1 Score:")
print(f"{grid_search.best_score_:.4f}")


# 15. Get best model
best_model = grid_search.best_estimator_


# 16. Predict on test data
y_pred = best_model.predict(X_test)


# 17. Evaluate tuned model
accuracy = accuracy_score(y_test, y_pred)

f1 = f1_score(
    y_test,
    y_pred,
    pos_label="Approved"
)


print("\n========== TUNED MODEL RESULTS ==========")
print(f"Accuracy : {accuracy:.4f}")
print(f"F1 Score : {f1:.4f}")


# 18. Classification report
print("\n========== CLASSIFICATION REPORT ==========")
print(classification_report(y_test, y_pred))


# 19. Confusion matrix
print("\n========== CONFUSION MATRIX ==========")
print(confusion_matrix(y_test, y_pred))


# 20. Retrain the best model using the complete dataset
print("\nRetraining final model using all 4,269 records...")

best_model.fit(X, y)


# 21. Save the final production model
joblib.dump(
    best_model,
    "loan_approval_model_final.pkl"
)

print("\nFinal model saved as: loan_approval_model_final.pkl")