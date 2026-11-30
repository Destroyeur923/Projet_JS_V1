import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";

export default function ShoppingLists() {
  const [lists, setLists] = useState();
  const [error, setError] = useState(null);
  const [listToDelete, setListToDelete] = useState(null);
  const token = localStorage.getItem("token");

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

  const columns = [
    { key: "name", label: "Nom" },
    {
      key: "createdAt",
      label: "Créée le",
      render: (list) => new Date(list.createdAt).toLocaleDateString("fr-FR"),
    },
    {
      key: "actions",
      label: "Actions",
      render: (list) => (
        <button onClick={() => setListToDelete(list)}>Supprimer</button>
      ),
    },
  ];

  if (error) return <p>{error}</p>;
  if (lists === undefined) return <p>Chargement...</p>;

  return (
    <div>
      <h2>Mes listes de courses</h2>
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