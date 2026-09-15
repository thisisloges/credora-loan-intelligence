import pandas as pd

df = pd.read_csv("dataset/train.csv")

y = df["loan_status"]

print("=== TARGET TRANSITIONS ===")

transitions = (y != y.shift()).sum()

print("Number of target changes:", transitions)
print("Total rows:", len(y))

print("\n=== TARGET BY ID RANGE ===")

df["id_group"] = pd.cut(
    df["id"],
    bins=10
)

print(
    df.groupby("id_group", observed=False)["loan_status"]
    .mean()
)

print("\n=== FIRST 20 TARGET VALUES ===")
print(y.head(20).tolist())

print("\n=== LAST 20 TARGET VALUES ===")
print(y.tail(20).tolist())