import { Fragment, useEffect, useState } from "react";
import Button from "../components/Button";
import ConfirmModal from "../components/ConfirmModal";
import RecipeDetail from "./RecipeDetail";
const DEFAULT_ITEM = {
    title: "",
    description: "",
    steps: "",
    isPublic: false
};
export default function Recipes({ user }) {
    const [recipes, setRecipes] = useState();
    const [editItem, setEditItem] = useState(null);
    const [addItem, setAddItem] = useState(DEFAULT_ITEM);
    const [deleteItem, setDeleteItem] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const authorization = "Bearer " + localStorage.getItem("token");

    useEffect(() => {
        fetch("/api/recipes", { headers: { Authorization: authorization } })
            .then(response => response.ok ? response.json() : [])
            .then(data => setRecipes(data));
    }, []);

    
    function canEdit(recipe) {
        return recipe.ownerId === user.id || user.role === "ADMIN";
    }

    function handleDelete(recipeId) {
        fetch("/api/recipes/" + recipeId, {
            method: "DELETE",
            headers: { Authorization: authorization }
        }).then(response => {
            if (response.ok) {
                setRecipes((oldRecipes) => oldRecipes.filter(item => item.id !== recipeId));
            }
            setDeleteItem(null);
        });
    }

    function handleChange(event) {
        const { name, type, value, checked } = event.currentTarget;
        const newValue = type === "checkbox" ? checked : value;

        setEditItem((oldValue) => ({ ...oldValue, [name]: newValue }));
    }

    function handleAddChange(event) {
        const { name, type, value, checked } = event.currentTarget;
        const newValue = type === "checkbox" ? checked : value;

        setAddItem((oldValue) => ({ ...oldValue, [name]: newValue }));
    }

    function handleSave() {
        fetch("/api/recipes/" + editItem.id, {
            method: "PATCH",
            body: JSON.stringify(editItem),
            headers: { "Content-Type": "application/json", Authorization: authorization }
        }).then(response => {
            if (!response.ok) return alert("Erreur : titre et etapes obligatoires");
            response.json().then(data => {
                setRecipes((oldRecipes) => oldRecipes.map(item => item.id === data.id ? data : item));
                setEditItem(null);
            });
        });
    }

    function handleAdd() {
        fetch("/api/recipes", {
            method: "POST",
            body: JSON.stringify(addItem),
            headers: { "Content-Type": "application/json", Authorization: authorization }
        }).then(response => {
            if (!response.ok) return alert("Erreur : titre et etapes obligatoires");
            response.json().then(data => {
                setRecipes((oldRecipes) => [data, ...oldRecipes]);
                setAddItem({ ...DEFAULT_ITEM });
            });
        });
    }

    if (recipes === undefined) return <p>Chargement...</p>;

    if (selectedId) {
        return <RecipeDetail recipeId={selectedId} user={user} onBack={() => setSelectedId(null)} />;
    }

    return <>
        <h2>Recettes</h2>
        <table>
            <thead>
                <tr>
                    <th>Titre</th>
                    <th>Description</th>
                    <th>Etapes</th>
                    <th>Publique</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {recipes.length === 0 && <tr>
                    <td colSpan={5}>Pas de recettes.</td>
                </tr>}
                {recipes.map(recipe => <Fragment key={recipe.id}>
                    <tr>
                        <td>{recipe.title}</td>
                        <td>{recipe.description}</td>
                        <td>{recipe.steps}</td>
                        <td>{recipe.isPublic ? "oui" : "non"}</td>
                        <td>
                            <Button content="Ouvrir" onClick={() => setSelectedId(recipe.id)} />
                            {canEdit(recipe) && <>
                                {editItem?.id === recipe.id && <Button content="Cancel" onClick={() => setEditItem(null)} />}
                                {editItem?.id !== recipe.id && <Button content="Edit" onClick={() => setEditItem({ ...recipe })} />}
                                <Button content="Delete" onClick={() => setDeleteItem(recipe)} />
                            </>}
                        </td>
                    </tr>
                    {editItem?.id === recipe.id && <tr>
                        <td><input name="title" value={editItem.title} onChange={handleChange} /></td>
                        <td><textarea name="description" value={editItem.description ?? ""} onChange={handleChange} /></td>
                        <td><textarea name="steps" value={editItem.steps} onChange={handleChange} /></td>
                        <td><input type="checkbox" name="isPublic" checked={editItem.isPublic} onChange={handleChange} /></td>
                        <td><Button content="Save" onClick={handleSave} /></td>
                    </tr>}
                </Fragment>
                )}
            </tbody>
            <tfoot>
                <tr>
                    <td><input name="title" placeholder="Titre" value={addItem.title} onChange={handleAddChange} /></td>
                    <td><textarea name="description" placeholder="Description" value={addItem.description} onChange={handleAddChange} /></td>
                    <td><textarea name="steps" placeholder="Etapes" value={addItem.steps} onChange={handleAddChange} /></td>
                    <td><input type="checkbox" name="isPublic" checked={addItem.isPublic} onChange={handleAddChange} /></td>
                    <td><Button content="Add" onClick={handleAdd} /></td>
                </tr>
            </tfoot>
        </table>
        <ConfirmModal
            open={deleteItem !== null}
            message={`Supprimer la recette "${deleteItem?.title}" ?`}
            onConfirm={() => handleDelete(deleteItem.id)}
            onCancel={() => setDeleteItem(null)}
        />
    </>;
}
