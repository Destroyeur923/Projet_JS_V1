import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";


export default function ShoppingListDetail({ listId, onBack }) {
  const [list, setList] = useState();
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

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
  ];

  if (error) return <p>{error} <button onClick={onBack}>Retour</button></p>;
  if (list === undefined) return <p>Chargement...</p>;

  return (
    <div>
      <button onClick={onBack}>← Retour</button>
      <h2>{list.name}</h2>
      <DataTable columns={columns} rows={list.items} />
    </div>
  );
}