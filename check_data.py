import pandas as pd

train = pd.read_csv("dataset/train.csv")
test = pd.read_csv("dataset/test.csv")

print("=== CIBIL SCORE ===")
print(train["cibil_score"].describe())

print("\n=== LOAN AMOUNT ===")
print(train["loan_amount"].describe())

print("\n=== INCOME ===")
print(train["income_annum"].describe())

print("\n=== LOAN TERM VALUES ===")
print(sorted(train["loan_term"].dropna().unique()))

print("\n=== TEST DATA SHAPE ===")
print(test.shape)

print("\n=== TEST COLUMNS ===")
print(test.columns.tolist())