import { useState } from 'react'


export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [inscription, setInscription] = useState(false)
  const [message, setMessage] = useState('')






  function envoyer(e) {
    e.preventDefault()
    setMessage('')



    const url = inscription ? '/api/security/register' : '/api/security/login'
    let ok

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
      .then((res) =>{
        ok = res.ok
        return res.json()
      })
      .then((data) =>{
        if(!ok) return setMessage(data.erreur || 'une erreur est survenue')

        //des que inscirption fini, on redirige vers la connexion
        if (inscription) {
          setInscription(false)
          setMessage('compte cree avec succes')
          return
        }

        localStorage.setItem('token', data.token)
        onLogin(data.user)
      })

      
      .catch(()=> setMessage('serveur injoignable'))
  }










  return (

    <div>
      <h1>Recettes et liste de courses</h1>
      <h2>{inscription ? 'Inscription' : 'Connexion'}</h2>

      <form onSubmit={envoyer}>
        <p>
          <label>Pseudo </label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
        </p>


        <p>
          <label>Mot de passe </label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </p>


        <button type="submit">{inscription ? "S'inscrire" : 'Se connecter'}</button>
      </form>

      {message && <p>{message}</p>}



      <button onClick={() =>{ setInscription(!inscription); setMessage('') }}>
        {inscription ? "j'ai deja un compte" : 'creer un compte'}
      </button>
    </div>
  )
}
