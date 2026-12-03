import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";

export default function ShoppingListDetail({ listId, onBack }) {
  const [list, setList] = useState();
  const [error, setError] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [newIngredientId, setNewIngredientId] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [formError, setFormError] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const token = localStorage.getItem("token");
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipeId, setSelectedRecipeId] = useState("");

  useEffect(() => {
    fetch("/api/shopping-lists/" + listId, {
      headers: { Authorization: "Bearer " + token },
    })
      .then((response) => {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      })
      .then((data) => setList(data))
      .catch(() => setError("Liste introuvable."));

    fetch("/api/ingredients", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((response) => response.json())
      .then((data) => setIngredients(data));

    fetch("/api/recipes", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((response) => response.json())
      .then((data) => setRecipes(data));
  }, [listId, token]);

  function handleToggle(item) {
    fetch(`/api/shopping-lists/${listId}/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ checked: !item.checked }),
    }).then((response) => {
      if (response.ok) {
        setList((oldList) => ({
          ...oldList,
          items: oldList.items.map((i) =>
            i.id === item.id ? { ...i, checked: !item.checked } : i
          ),
        }));
      }
    });
  }

  function handleAdd(event) {
    event.preventDefault();
    fetch(`/api/shopping-lists/${listId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ ingredientId: newIngredientId, quantity: Number(newQuantity) }),
    }).then(async (response) => {
      if (response.status === 201) {
        const item = await response.json();
        const ingredient = ingredients.find((i) => i.id === item.ingredientId);
        setList((oldList) => ({ ...oldList, items: [...oldList.items, { ...item, ingredient }] }));
        setNewIngredientId("");
        setNewQuantity("");
        setFormError(null);
      } else {
        setFormError("Choisis un ingrédient et une quantité valide.");
      }
    });
  }








    function handleAddRecipe(event) {
    event.preventDefault();
    if (!selectedRecipeId) return;
    fetch(`/api/shopping-lists/${listId}/from-recipe/${selectedRecipeId}`, {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    }).then((response) => {
      if (response.status !== 201) {
        setFormError("Impossible d'ajouter cette recette.");
        return;
      }
      // on recharge la liste pour avoir les nouveaux articles avec leur ingredient
      fetch("/api/shopping-lists/" + listId, {
        headers: { Authorization: "Bearer " + token },
      })
        .then((r) => r.json())
        .then((data) => {
          setList(data);
          setSelectedRecipeId("");
          setFormError(null);
        });
    });
  }








  function handleConfirmDelete() {
    fetch(`/api/shopping-lists/${listId}/items/${itemToDelete.id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token },
    }).then((response) => {
      if (response.ok) {
        setList((oldList) => ({
          ...oldList,
          items: oldList.items.filter((i) => i.id !== itemToDelete.id),
        }));
      }
      setItemToDelete(null);
    });
  }








  const columns = [
    {
      key: "checked",
      label: "Acheté",
      render: (item) => (
        <input type="checkbox" checked={item.checked} onChange={() => handleToggle(item)} />
      ),
    },
    { key: "ingredient", label: "Ingrédient", render: (item) => item.ingredient.name },
    {
      key: "quantity",
      label: "Quantité",
      render: (item) => item.quantity + " " + item.ingredient.unit,
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => <button onClick={() => setItemToDelete(item)}>Supprimer</button>,
    },
  ];

  if (error) return <p>{error} <button onClick={onBack}>Retour</button></p>;
  if (list === undefined) return <p>Chargement...</p>;


  return (
    <div>
      <button onClick={onBack}>← Retour</button>
      <h2>{list.name}</h2>

      <form onSubmit={handleAdd}>
        <select value={newIngredientId} onChange={(e) => setNewIngredientId(e.target.value)}>
          <option value="">-- Ingrédient --</option>
          {ingredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.id}>
              {ingredient.name} ({ingredient.unit})
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          step="any"
          placeholder="Quantité"
          value={newQuantity}
          onChange={(e) => setNewQuantity(e.target.value)}
        />
        <button type="submit">Ajouter</button>
      </form>
      
      <form onSubmit={handleAddRecipe}>
        <select value={selectedRecipeId} onChange={(e) => setSelectedRecipeId(e.target.value)}>
          <option value="">-- Recette --</option>
          {recipes.map((recipe) => (
            <option key={recipe.id} value={recipe.id}>
              {recipe.title}
            </option>
          ))}
        </select>
        <button type="submit">Ajouter les ingrédients de la recette</button>
      </form>
      {formError && <p>{formError}</p>}

      <DataTable columns={columns} rows={list.items} />

      <ConfirmModal
        open={itemToDelete !== null}
        message={`Retirer "${itemToDelete?.ingredient.name}" de la liste ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
}