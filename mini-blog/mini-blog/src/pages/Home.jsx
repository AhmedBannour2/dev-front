import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import ArticleCard from '../components/ArticleCard.jsx'

export default function Home() {
  const { isAuthenticated } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.get('/articles')
      .then((data) => {
        if (cancelled) return
        // Le backend peut renvoyer un tableau direct ou { articles: [...] }
        const list = Array.isArray(data) ? data : data.articles || []
        setArticles(list)
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Tous les articles</h1>
          <p className="subtitle">Découvrez les dernières publications de la communauté.</p>
        </div>
        {isAuthenticated && (
          <Link to="/create" className="btn btn-primary">+ Nouvel article</Link>
        )}
      </header>

      {loading && <div className="loader">Chargement des articles…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && articles.length === 0 && (
        <div className="empty">
          <h3>Aucun article pour le moment</h3>
          <p>Soyez le premier à publier !</p>
          {!isAuthenticated && (
            <Link to="/register" className="btn btn-primary">Créer un compte</Link>
          )}
        </div>
      )}

      <div className="grid">
        {articles.map((article) => (
          <ArticleCard key={article._id || article.id} article={article} />
        ))}
      </div>
    </div>
  )
}
