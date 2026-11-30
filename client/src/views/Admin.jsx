import { useEffect, useState } from 'react'
import DataTable from '../components/DataTable'
import ConfirmModal from '../components/ConfirmModal'





export default function Admin({ user }){
  const [comptes, setComptes] = useState([])
  const [message, setMessage] = useState('')
  const [aSupprimer, setASupprimer] = useState(null)

  const token = localStorage.getItem('token')





  function charger() {
    fetch('/api/users', { headers: { Authorization: 'Bearer ' + token } })
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((data) => setComptes(data))
      .catch(() => setMessage('erreur, impossible de charger les comptes'))
  }


  useEffect(() => { charger() }, [])







  function changerRole(compte) {
    const nouveauRole = compte.role === 'ADMIN' ? 'USER' : 'ADMIN'
    let ok

    fetch('/api/users/' +compte.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ role: nouveauRole })
    })
      .then((res) =>{
        ok = res.ok
        return res.json()
      })
      .then((data)=>{
        if (!ok) return setMessage(data.erreur || 'erreur')

        setMessage(compte.username + ' est maintenant ' + nouveauRole)
        charger()
      })
      .catch(()=>setMessage('serveur injoignable'))
  }













  function supprimer() {
    const compte = aSupprimer
    setASupprimer(null)

    fetch('/api/users/' + compte.id,{
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token }
    })
      .then((res) => {
        if (!res.ok) return setMessage('erreur, impossible de supprimer')

        setMessage(compte.username + ' a ete supprime')
        charger()
      })
      .catch(() => setMessage('serveur injoignable'))
  }






  const colonnes = [
    { key: 'username', label: 'Pseudo' },
    { key: 'role', label: 'Role' },
    {
      key: 'actions',
      label: 'Actions',
      render: (ligne) => ligne.id === user.id ? (
        <span>votre compte</span>
      ) : (
        <span>
          <button onClick={() => changerRole(ligne)}>
            {ligne.role === 'ADMIN' ? 'changer en USER' : 'changer en ADMIN'}
          </button>
          <button onClick={() => setASupprimer(ligne)}>supprimer</button>
        </span>
      )
    }
  ]




  return (
    <div>
      <h2>Administration des comptes</h2>

      {message && <p>{message}</p>}

      <DataTable columns={colonnes} rows={comptes} searchable />

      <ConfirmModal
        open={aSupprimer !== null}
        message={`Supprimer le compte "${aSupprimer?.username}" ?`}
        onConfirm={supprimer}
        onCancel={() => setASupprimer(null)}
      />
    </div>
  )
}
