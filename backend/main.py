from schemas import RecipeCreate, RecipeUpdate, RecipeOut
from models import Recipe
from fastapi import Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, SessionLocal
import models

models.Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.get("/api/recipes")
def get_recipes(page: int = 1, limit: int = 10):
    db = SessionLocal()
    offset = (page - 1) * limit

    recipes = db.query(models.Recipe)\
        .order_by(models.Recipe.rating.desc())\
        .offset(offset)\
        .limit(limit)\
        .all()

    total = db.query(models.Recipe).count()

    return {
        "page": page,
        "limit": limit,
        "total": total,
        "data": recipes
    }
@app.post("/api/recipes", response_model=RecipeOut)
def create_recipe(recipe: RecipeCreate):
    db = SessionLocal()
    new_recipe = Recipe(**recipe.dict())
    db.add(new_recipe)
    db.commit()
    db.refresh(new_recipe)
    db.close()
    return new_recipe
@app.put("/api/recipes/{recipe_id}", response_model=RecipeOut)
def update_recipe(recipe_id: int, recipe: RecipeUpdate):
    db = SessionLocal()
    db_recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()

    if not db_recipe:
        db.close()
        raise HTTPException(status_code=404, detail="Recipe not found")

    # Only update fields that were actually sent
    update_data = recipe.dict(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_recipe, key, value)

    db.commit()
    db.refresh(db_recipe)
    db.close()

    return db_recipe
@app.delete("/api/recipes/{recipe_id}")
def delete_recipe(recipe_id: int):
    db = SessionLocal()
    db_recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()

    if not db_recipe:
        db.close()
        raise HTTPException(status_code=404, detail="Recipe not found")

    db.delete(db_recipe)
    db.commit()
    db.close()

    return {"message": "Recipe deleted successfully"}