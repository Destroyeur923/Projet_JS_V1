import { Fragment, useEffect, useState } from "react";
import Button from "../components/Button";
import ConfirmModal from "../components/ConfirmModal";

const UNITS = ["g", "kg", "ml", "l", "piece"];

const DEFAULT_ITEM = {
    name: "",
    unit: "g"
};

export default function Ingredients({ user }) {
    const [ingredients, setIngredients] = useState();
    const [editItem, setEditItem] = useState(null);
    const [addItem, setAddItem] = useState(DEFAULT_ITEM);
    const [deleteItem, setDeleteItem] = useState(null);

    const isAdmin = user.role === "ADMIN";
    const authorization = "Bearer " + localStorage.getItem("token");

    useEffect(() => {
        fetch("/api/ingredients", { headers: { Authorization: authorization } })
            .then(response => response.ok ? response.json() : [])
            .then(data => setIngredients(data));
    }, []);

    function handleDelete(ingredientId) {
        fetch("/api/ingredients/" + ingredientId, {
            method: "DELETE",
            headers: { Authorization: authorization }
        }).then(response => {
            if (response.ok) {
                setIngredients((oldIngredients) =>
                    oldIngredients.filter(item => item.id !== ingredientId)
                );
            }
            setDeleteItem(null);
        });
    }

    function handleChange(event) {
        const key = event.currentTarget.name;
        const value = event.currentTarget.value;

        setEditItem((oldValue) => ({
            ...oldValue,
            [key]: value
        }));
    }

    function handleAddChange(event) {
        const key = event.currentTarget.name;
        const value = event.currentTarget.value;

        setAddItem((oldValue) => ({
            ...oldValue,
            [key]: value
        }));
    }

    function handleSave() {
        fetch("/api/ingredients/" + editItem.id, {
            method: "PATCH",
            body: JSON.stringify(editItem),
            headers: {
                "Content-Type": "application/json",
                Authorization: authorization
            }
        }).then(response => {
            if (!response.ok) return alert("Erreur : nom vide ou deja utilise");
            response.json().then(data => {
                setIngredients((oldIngredients) =>
                    oldIngredients.map(item => item.id === data.id ? data : item)
                );
                setEditItem(null);
            });
        });
    }

    function handleAdd() {
        fetch("/api/ingredients", {
            method: "POST",
            body: JSON.stringify(addItem),
            headers: {
                "Content-Type": "application/json",
                Authorization: authorization
            }
        }).then(response => {
            if (!response.ok) return alert("Erreur : nom vide ou deja utilise");
            response.json().then(data => {
                setIngredients((oldIngredients) => [...oldIngredients, data]);
                setAddItem({ ...DEFAULT_ITEM });
            });
        });
    }

    if (ingredients === undefined) return <p>Chargement...</p>;

    return <>
        <h2>Ingredients</h2>
        <table>
            <thead>
                <tr>
                    <th>Nom</th>
                    <th>Unite</th>
                    {isAdmin && <th>Actions</th>}
                </tr>
            </thead>
            <tbody>
                {ingredients.length === 0 && <tr>
                    <td colSpan={3}>Pas d&apos;ingredients.</td>
                </tr>}
                {ingredients.map(ingredient => <Fragment key={ingredient.id}>
                    <tr>
                        <td>{ingredient.name}</td>
                        <td>{ingredient.unit}</td>
                        {isAdmin && <td>
                            {editItem?.id === ingredient.id && <Button content="Cancel" onClick={() => setEditItem(null)} />}
                            {editItem?.id !== ingredient.id && <Button content="Edit" onClick={() => setEditItem({ ...ingredient })} />}
                            <Button content="Delete" onClick={() => setDeleteItem(ingredient)} />
                        </td>}
                    </tr>
                    {editItem?.id === ingredient.id && <tr>
                        <td><input name="name" value={editItem.name} onChange={handleChange} /></td>
                        <td>
                            <select name="unit" value={editItem.unit} onChange={handleChange}>
                                {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                            </select>
                        </td>
                        <td>
                            <Button content="Save" onClick={handleSave} />
                        </td>
                    </tr>}
                </Fragment>
                )}
            </tbody>
            {isAdmin && <tfoot>
                <tr>
                    <td><input name="name" value={addItem.name} onChange={handleAddChange} /></td>
                    <td>
                        <select name="unit" value={addItem.unit} onChange={handleAddChange}>
                            {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                        </select>
                    </td>
                    <td>
                        <Button content="Add" onClick={handleAdd} />
                    </td>
                </tr>
            </tfoot>}
        </table>
        <ConfirmModal
            open={deleteItem !== null}
            message={`Supprimer l'ingredient "${deleteItem?.name}" ?`}
            onConfirm={() => handleDelete(deleteItem.id)}
            onCancel={() => setDeleteItem(null)}
        />
    </>;
}
