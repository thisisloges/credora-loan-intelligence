import pandas as pd

df = pd.read_csv("dataset/train.csv")

print("=== TARGET BY EDUCATION ===")
print(pd.crosstab(df["education"], df["loan_status"], normalize="index"))

print("\n=== TARGET BY SELF EMPLOYED ===")
print(pd.crosstab(df["self_employed"], df["loan_status"], normalize="index"))

print("\n=== TARGET BY DEPENDENTS ===")
print(pd.crosstab(df["no_of_dependents"], df["loan_status"], normalize="index"))

print("\n=== CORRELATION WITH TARGET ===")
print(
    df.select_dtypes(include="number")
      .corr()["loan_status"]
      .sort_values(ascending=False)
)