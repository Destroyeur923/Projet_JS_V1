import { Fragment, useEffect, useState } from "react";
import Button from "../components/Button";
import ConfirmModal from "../components/ConfirmModal";

const DEFAULT_ITEM = {
    ingredientId: "",
    quantity: ""
};

export default function RecipeDetail({ recipeId, user, onBack }) {
    const [recipe, setRecipe] = useState();
    const [ingredients, setIngredients] = useState([]);
    const [editItem, setEditItem] = useState(null);
    const [addItem, setAddItem] = useState(DEFAULT_ITEM);
    const [deleteItem, setDeleteItem] = useState(null);

    const authorization = "Bearer " + localStorage.getItem("token");
    const url = "/api/recipes/" + recipeId;

    // la recette avec ses ingredients
    function loadRecipe() {
        fetch(url, { headers: { Authorization: authorization } })
            .then(response => response.ok ? response.json() : null)
            .then(data => setRecipe(data));
    }

    useEffect(() => {
        loadRecipe();

        fetch("/api/ingredients", { headers: { Authorization: authorization } })
            .then(response => response.ok ? response.json() : [])
            .then(data => setIngredients(data));
    }, [recipeId]);

    function handleAddChange(event) {
        const key = event.currentTarget.name;
        const value = event.currentTarget.value;

        setAddItem((oldValue) => ({
            ...oldValue,
            [key]: value
        }));
    }

    function handleAdd() {
        if (!addItem.ingredientId || addItem.quantity === "") {
            return alert("Choisis un ingredient et une quantite");
        }

        fetch(url + "/ingredients", {
            method: "POST",
            body: JSON.stringify({ ingredientId: addItem.ingredientId, quantity: Number(addItem.quantity) }),
            headers: { "Content-Type": "application/json", Authorization: authorization }
        }).then(response => {
            if (response.status === 409) return alert("Cet ingredient est deja dans la recette");
            if (!response.ok) return alert("Erreur : quantite invalide");
            setAddItem({ ...DEFAULT_ITEM });
            loadRecipe();
        });
    }

    function handleSave() {
        if (editItem.quantity === "") return alert("La quantite est obligatoire");

        fetch(url + "/ingredients/" + editItem.id, {
            method: "PATCH",
            body: JSON.stringify({ quantity: Number(editItem.quantity) }),
            headers: { "Content-Type": "application/json", Authorization: authorization }
        }).then(response => {
            if (!response.ok) return alert("Erreur : quantite invalide");
            setEditItem(null);
            loadRecipe();
        });
    }

    function handleDelete(ingredientId) {
        fetch(url + "/ingredients/" + ingredientId, {
            method: "DELETE",
            headers: { Authorization: authorization }
        }).then(response => {
            if (!response.ok) alert("Erreur : suppression impossible");
            setDeleteItem(null);
            loadRecipe();
        });
    }

    if (recipe === undefined) return <p>Chargement...</p>;
    if (recipe === null) return <p>Recette introuvable. <Button content="Retour" onClick={onBack} /></p>;

    // proprietaire ou admin
    const canEdit = recipe.ownerId === user.id || user.role === "ADMIN";

    return <>
        <Button content="Retour" onClick={onBack} />
        <h2>{recipe.title}</h2>
        <p>{recipe.description}</p>
        <p>{recipe.steps}</p>

        <h3>Ingredients</h3>
        <table>
            <thead>
                <tr>
                    <th>Ingredient</th>
                    <th>Quantite</th>
                    {canEdit && <th>Actions</th>}
                </tr>
            </thead>
            <tbody>
                {recipe.ingredients.length === 0 && <tr>
                    <td colSpan={3}>Pas d&apos;ingredients.</td>
                </tr>}
                {recipe.ingredients.map(ingredient => <Fragment key={ingredient.id}>
                    <tr>
                        <td>{ingredient.name}</td>
                        <td>{ingredient.RecipeIngredient.quantity} {ingredient.unit}</td>
                        {canEdit && <td>
                            {editItem?.id === ingredient.id && <Button content="Cancel" onClick={() => setEditItem(null)} />}
                            {editItem?.id !== ingredient.id && <Button content="Edit" onClick={() => setEditItem({ id: ingredient.id, quantity: ingredient.RecipeIngredient.quantity })} />}
                            <Button content="Delete" onClick={() => setDeleteItem(ingredient)} />
                        </td>}
                    </tr>
                    {editItem?.id === ingredient.id && <tr>
                        <td>{ingredient.name}</td>
                        <td>
                            <input type="number" min="0" step="any" value={editItem.quantity}
                                onChange={(event) => setEditItem({ ...editItem, quantity: event.currentTarget.value })} />
                        </td>
                        <td>
                            <Button content="Save" onClick={handleSave} />
                        </td>
                    </tr>}
                </Fragment>
                )}
            </tbody>
            {canEdit && <tfoot>
                <tr>
                    <td>
                        <select name="ingredientId" value={addItem.ingredientId} onChange={handleAddChange}>
                            <option value="">-- Ingredient --</option>
                            {ingredients.map(ingredient => <option key={ingredient.id} value={ingredient.id}>
                                {ingredient.name} ({ingredient.unit})
                            </option>)}
                        </select>
                    </td>
                    <td>
                        <input type="number" min="0" step="any" name="quantity" placeholder="Quantite"
                            value={addItem.quantity} onChange={handleAddChange} />
                    </td>
                    <td>
                        <Button content="Add" onClick={handleAdd} />
                    </td>
                </tr>
            </tfoot>}
        </table>
        <ConfirmModal
            open={deleteItem !== null}
            message={`Retirer "${deleteItem?.name}" de la recette ?`}
            onConfirm={() => handleDelete(deleteItem.id)}
            onCancel={() => setDeleteItem(null)}
        />
    </>;
}
