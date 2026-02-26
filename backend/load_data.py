import json
from database import SessionLocal
from models import Recipe

db = SessionLocal()

with open("recipes.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for key in data:
    item = data[key]

    recipe = Recipe(
        cuisine=item.get("cuisine"),
        title=item.get("title"),
        rating=float(item.get("rating")) if item.get("rating") not in ["NaN", None] else None,
        prep_time=item.get("prep_time"),
        cook_time=item.get("cook_time"),
        total_time=item.get("total_time"),
        description=item.get("description"),
        nutrients=item.get("nutrients"),
        serves=item.get("serves")
    )

    db.add(recipe)

db.commit()
db.close()

print("Data Loaded Successfully!")