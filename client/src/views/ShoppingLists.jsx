import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";
import ShoppingListDetail from "./ShoppingListDetail";






export default function ShoppingLists({user}) {
  const [lists, setLists] = useState();
  const [error, setError] = useState(null);
  const [listToDelete, setListToDelete] = useState(null);
  const token = localStorage.getItem("token");
  const [newName, setNewName] = useState("");
  const [formError, setFormError] = useState(null);
  const [selectedListId, setSelectedListId] = useState(null);







  useEffect(() => {
    fetch("/api/shopping-lists", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((response) => {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      })
      .then((data) => setLists(data))
      .catch(() => setError("Impossible de charger les listes (es-tu connecté ?)"));
  }, [token]);







  function handleConfirmDelete() {
    fetch("/api/shopping-lists/" + listToDelete.id, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token },
    }).then((response) => {
      if (response.ok) {
        setLists((oldLists) => oldLists.filter((list) => list.id !== listToDelete.id));
      }
      setListToDelete(null);
    });
  }
    function handleCreate(event) {
    event.preventDefault();
    fetch("/api/shopping-lists", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ name: newName }),
    }).then(async (response) => {
      if (response.status === 201) {
        const list = await response.json();
        setLists((oldLists) => [list, ...oldLists]);
        setNewName("");
        setFormError(null);
      } else if (response.status === 422) {
        setFormError("Le nom de la liste est obligatoire.");
      } else {
        setFormError("Erreur lors de la création.");
      }
    });
  }






  const columns = [
    { key: "name", label: "Nom" },
    ...(user?.role === "ADMIN" 
    ? [{ key: "owner", label: "Propriétaire", render: (list) => list.owner?.username ?? "vous" }]
    : []),
    {
      key: "createdAt",
      label: "Créée le",
      render: (list) => new Date(list.createdAt).toLocaleDateString("fr-FR"),
    },
    {
      key: "actions",
      label: "Actions",
      render: (list) => (
        <>
        <button onClick={() => setSelectedListId(list.id)}>Ouvrir</button>
        <button onClick={() => setListToDelete(list)}>Supprimer</button> 
        </>
      ),
    },
  ];







  if (error) return <p>{error}</p>;
  if (lists === undefined) return <p>Chargement...</p>;

  if (selectedListId) {
    return <ShoppingListDetail listId={selectedListId} onBack={() => setSelectedListId(null)} />;
  }





  return (
    <div>
      <h2>Mes listes de courses</h2>
            <form onSubmit={handleCreate}>
             <input
               name="name"
               placeholder="Nom de la nouvelle liste"
               value={newName}
               onChange={(e) => setNewName(e.target.value)}
             />
             <button type="submit">Créer</button>
             </form>
      {formError && <p>{formError}</p>}
      <DataTable columns={columns} rows={lists} searchable />
      <ConfirmModal
        open={listToDelete !== null}
        message={`Supprimer la liste "${listToDelete?.name}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setListToDelete(null)}
      />
    </div>
  );
}