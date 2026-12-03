import { useEffect, useState } from 'react'
import DataTable from '../components/DataTable'

export default function Ingredients({ user }) {
  const [ingredients, setIngredients] = useState([])
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('g')

  const token = localStorage.getItem('token')

  useEffect(() => {
    fetch('/api/ingredients', { headers: { Authorization: 'Bearer ' + token } })
      .then((response) => response.json())
      .then((data) => setIngredients(data))
  }, [])

  function handleAdd(event) {
    event.preventDefault()
    fetch('/api/ingredients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ name, unit })
    }).then(async (response) => {
      if (!response.ok) return alert('Erreur : nom vide ou deja utilise')
      const data = await response.json()
      setIngredients((old) => [...old, data])
      setName('')
    })
  }

  function handleDelete(id) {
    fetch('/api/ingredients/' + id, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token }
    }).then((response) => {
      if (response.ok) setIngredients((old) => old.filter((item) => item.id !== id))
    })
  }

  const columns = [
    { key: 'name', label: 'Nom' },
    { key: 'unit', label: 'Unite' }
  ]

  // bouton supprimer reserve a l'admin
  if (user.role === 'ADMIN') {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (item) => <button onClick={() => handleDelete(item.id)}>Supprimer</button>
    })
  }

  return (
    <div>
      <h2>Ingredients</h2>

      {user.role === 'ADMIN' && (
        <form onSubmit={handleAdd}>
          <input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} />
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="g">g</option>
            <option value="kg">kg</option>
            <option value="ml">ml</option>
            <option value="l">l</option>
            <option value="piece">piece</option>
          </select>
          <button type="submit">Ajouter</button>
        </form>
      )}

      <DataTable columns={columns} rows={ingredients} searchable />
    </div>
  )
}