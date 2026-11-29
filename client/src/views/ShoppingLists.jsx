import { useState } from "react";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";

const MOCK_LISTS = [
  { id: 1, name: "Courses semaine", createdAt: "2026-11-25" },
  { id: 2, name: "Barbecue", createdAt: "2026-11-27" },
  { id: 3, name: "Anniversaire", createdAt: "2026-11-28" },
];

export default function ShoppingLists() {
  const [lists, setLists] = useState(MOCK_LISTS);
  const [listToDelete, setListToDelete] = useState(null);

  function handleConfirmDelete() {
    setLists((oldLists) => oldLists.filter((list) => list.id !== listToDelete.id));
    setListToDelete(null);
  }

  const columns = [
    { key: "name", label: "Nom" },
    { key: "createdAt", label: "Créée le" },
    {
      key: "actions",
      label: "Actions",
      render: (list) => (
        <button onClick={() => setListToDelete(list)}>Supprimer</button>
      ),
    },
  ];

  return (
    <div>
      <h2>Mes listes de courses</h2>
      <DataTable columns={columns} rows={lists} searchable/>
      <ConfirmModal
        open={listToDelete !== null}
        message={`Supprimer la liste "${listToDelete?.name}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setListToDelete(null)}
        
      />
    </div>
    
  );
}