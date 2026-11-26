import { useEffect, useState } from 'react'
import './App.css'


function App() {
  const [status, setStatus] = useState('chargement...')


  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('injoignable'))
  }, [])

  return (
    <div>
      <h1>Recettes et liste de courses</h1>
      <p>Api :{status}</p>
    </div>
  )
}

export default App
