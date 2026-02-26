import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

interface Recipe {
  id: number;
  title: string;
  cuisine: string;
  rating: number | null;
  total_time: number;
  description: string;
}

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [darkMode, setDarkMode] = useState(true);

  const limit = 9;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [newRecipe, setNewRecipe] = useState({
    title: "",
    cuisine: "",
    rating: "",
    total_time: "",
    description: ""
  });

  useEffect(() => {
    fetchRecipes();
  }, [page]);

  const fetchRecipes = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/recipes?page=${page}&limit=${limit}`
      );
      setRecipes(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredRecipes = recipes.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) &&
      (r.rating ?? 0) >= minRating
  );

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this recipe?")) return;
    await axios.delete(`http://127.0.0.1:8000/api/recipes/${id}`);
    fetchRecipes();
  };

  const handleEdit = (recipe: Recipe) => {
    setShowForm(true);
    setEditingId(recipe.id);
    setNewRecipe({
      title: recipe.title,
      cuisine: recipe.cuisine,
      rating: recipe.rating?.toString() || "",
      total_time: recipe.total_time?.toString() || "",
      description: recipe.description || ""
    });
  };

  const handleSave = async () => {
    const payload = {
      ...newRecipe,
      rating: newRecipe.rating ? Number(newRecipe.rating) : null,
      total_time: newRecipe.total_time
        ? Number(newRecipe.total_time)
        : null
    };

    if (editingId) {
      await axios.put(
        `http://127.0.0.1:8000/api/recipes/${editingId}`,
        payload
      );
    } else {
      await axios.post("http://127.0.0.1:8000/api/recipes", payload);
    }

    setShowForm(false);
    setEditingId(null);
    setNewRecipe({
      title: "",
      cuisine: "",
      rating: "",
      total_time: "",
      description: ""
    });

    fetchRecipes();
  };

  return (
    <div className={darkMode ? "container dark" : "container light"}>
      <div className="hero">
        <h1>🍽 Recipe Explorer</h1>
        <p>Discover, create and manage delicious recipes</p>

        <button
          className="toggle-btn"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      <div className="controls">
        <input
          placeholder="Search recipes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
        >
          <option value={0}>All Ratings</option>
          <option value={3}>3+ Stars</option>
          <option value={4}>4+ Stars</option>
          <option value={5}>5 Stars</option>
        </select>

        <button
          onClick={() => {
            setShowForm(true);
            setEditingId(null);
          }}
          className="add-btn"
        >
          + Add Recipe
        </button>
      </div>

      <div className="grid">
        {filteredRecipes.map((r) => (
          <div className="card" key={r.id}>
            <h3>{r.title}</h3>
            <p className="cuisine">{r.cuisine}</p>
            <p>⭐ {r.rating ?? "N/A"}</p>
            <p>⏱ {r.total_time} mins</p>
            <p className="desc">
              {r.description?.substring(0, 100)}...
            </p>

            <div className="card-buttons">
              <button onClick={() => handleEdit(r)} className="edit-btn">
                Edit
              </button>
              <button
                onClick={() => handleDelete(r.id)}
                className="delete-btn"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button onClick={() => setPage(page - 1)} disabled={page === 1}>
          ⬅ Prev
        </button>
        <span>Page {page}</span>
        <button onClick={() => setPage(page + 1)}>Next ➡</button>
      </div>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingId ? "Edit Recipe" : "Add Recipe"}</h2>

            <input
              placeholder="Title"
              value={newRecipe.title}
              onChange={(e) =>
                setNewRecipe({ ...newRecipe, title: e.target.value })
              }
            />

            <input
              placeholder="Cuisine"
              value={newRecipe.cuisine}
              onChange={(e) =>
                setNewRecipe({ ...newRecipe, cuisine: e.target.value })
              }
            />

            <input
              placeholder="Rating"
              value={newRecipe.rating}
              onChange={(e) =>
                setNewRecipe({ ...newRecipe, rating: e.target.value })
              }
            />

            <input
              placeholder="Total Time"
              value={newRecipe.total_time}
              onChange={(e) =>
                setNewRecipe({ ...newRecipe, total_time: e.target.value })
              }
            />

            <textarea
              placeholder="Description"
              value={newRecipe.description}
              onChange={(e) =>
                setNewRecipe({ ...newRecipe, description: e.target.value })
              }
            />

            <div className="modal-buttons">
              <button onClick={handleSave}>
                {editingId ? "Update" : "Save"}
              </button>
              <button onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;