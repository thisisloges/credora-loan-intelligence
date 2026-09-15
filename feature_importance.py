import pandas as pd
import joblib

model = joblib.load("loan_approval_model.pkl")

classifier = model.named_steps["classifier"]
preprocessor = model.named_steps["preprocessor"]

feature_names = preprocessor.get_feature_names_out()
importances = classifier.feature_importances_

importance_df = pd.DataFrame({
    "Feature": feature_names,
    "Importance": importances
})

importance_df = importance_df.sort_values(
    by="Importance",
    ascending=False
)

print("=== FEATURE IMPORTANCE ===")
print(importance_df.to_string(index=False))