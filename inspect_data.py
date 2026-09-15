import pandas as pd

df = pd.read_csv("dataset/train.csv")

print("Dataset Shape:")
print(df.shape)

print("\nColumns:")
print(df.columns.tolist())

print("\nFirst 5 Rows:")
print(df.head())

print("\nMissing Values:")
print(df.isnull().sum())

print("\nData Types:")
print(df.dtypes)

print("\nLoan Status Distribution:")
print(df["loan_status"].value_counts())