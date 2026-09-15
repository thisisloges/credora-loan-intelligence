import pandas as pd

df = pd.read_csv("dataset/train.csv")

print("=== CATEGORICAL VALUES ===")

print("\nEducation:")
print(df["education"].value_counts(dropna=False))

print("\nSelf Employed:")
print(df["self_employed"].value_counts(dropna=False))

print("\n=== NUMERICAL SUMMARY ===")
print(df.describe().T)

print("\n=== DUPLICATE ROWS ===")
print(df.duplicated().sum())