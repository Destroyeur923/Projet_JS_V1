import { useState } from 'react'
import './Login.css'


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
      .then((res) => {
        ok = res.ok
        return res.json()
      })
      .then((data) => {
        if (!ok) return setMessage(data.erreur || 'erreur ')

        //apres une inscription on repasse sur le formulaire de connexion
        if (inscription) {
          setInscription(false)
          setMessage('compte cree, vous pouvez vous connecter')
          return
        }

        localStorage.setItem('token', data.token)
        onLogin(data.user)
      })
      .catch(() => setMessage('serveur injoignable'))
  }


  return (
    <div className="login">
      <h1>Recettes et liste de courses</h1>

      <div className="login-carte">
        <h2>{inscription ? 'Inscription' : 'Connexion'}</h2>

        <form onSubmit={envoyer}>
          <div className="login-champ">
            <label htmlFor="username">Pseudo</label>
            <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>

          <div className="login-champ">
            <label htmlFor="password">Mot de passe</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <button type="submit" className="login-valider">
            {inscription ? "S'inscrire" : 'Se connecter'}
          </button>
        </form>

        {message && <p className="login-message">{message}</p>}
      </div>

      <button className="login-bascule" onClick={() => { setInscription(!inscription); setMessage('') }}>
        {inscription ? "j'ai deja un compte" : 'creer un compte'}
      </button>
    </div>
  )
}
