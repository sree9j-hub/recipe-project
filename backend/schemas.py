from pydantic import BaseModel
from typing import Optional, Dict


class RecipeBase(BaseModel):
    title: str
    cuisine: Optional[str] = None
    rating: Optional[float] = None
    prep_time: Optional[int] = None
    cook_time: Optional[int] = None
    total_time: Optional[int] = None
    description: Optional[str] = None
    nutrients: Optional[Dict] = None
    serves: Optional[str] = None


class RecipeCreate(RecipeBase):
    pass


from pydantic import BaseModel
from typing import Optional, Dict

class RecipeUpdate(BaseModel):
    title: Optional[str] = None
    cuisine: Optional[str] = None
    rating: Optional[float] = None
    prep_time: Optional[int] = None
    cook_time: Optional[int] = None
    total_time: Optional[int] = None
    description: Optional[str] = None
    nutrients: Optional[Dict] = None
    serves: Optional[str] = None


class RecipeOut(RecipeBase):
    id: int

    class Config:
        from_attributes = True