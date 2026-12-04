import { useEffect, useState } from 'react'
import './App.css'
import Login from './views/Login'
import ShoppingLists from './views/ShoppingLists'
import Admin from './views/Admin'
import Ingredients from './views/Ingredients'
import Recipes from './views/Recipes'


function App() {
  const [user, setUser] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [page, setPage] = useState('listes')







  useEffect(() => {
    const token = localStorage.getItem('token')


    if (!token) return setChargement(false)

    let ok

    fetch('/api/security/me', {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then((res)=>{
        ok = res.ok
        return res.json()
      })

      
      .then((data)=>{
        if (ok) setUser(data)
        else localStorage.removeItem('token')

        setChargement(false)
      })
      .catch(()=>setChargement(false))
  }, [])


  function deconnexion() {
    localStorage.removeItem('token')
    setUser(null)
  }




  if (chargement) return <p>chargement...</p>



  if (!user) return <Login onLogin={setUser} />



  return (
    <div className="app">
      <h1>Recettes et liste de courses</h1>

      <p>
        Vous etes connecte en tant que {user.username} ({user.role}){' '}
        <button onClick={deconnexion}> se deconnecter</button>
      </p>

      <nav>
        <button onClick={() => setPage('listes')}>Mes listes</button>
        <button onClick={() => setPage('recettes')}>Recettes</button>
        <button onClick={() => setPage('ingredients')}>Ingredients</button>
        {user.role === 'ADMIN' && <button onClick={() => setPage('admin')}>Administration</button>}
      </nav>
      
      {page === 'listes' && <ShoppingLists user={user} />}
      {page === 'recettes' && <Recipes user={user} />}
      {page === 'ingredients' && <Ingredients user={user} />}

      {page === 'admin' && user.role === 'ADMIN' && <Admin user={user} />}
    </div>
  )
}

export default App
