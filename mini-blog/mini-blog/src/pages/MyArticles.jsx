import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import ArticleCard from '../components/ArticleCard.jsx'

function getAuthorId(article) {
  if (!article || !article.author) return null
  if (typeof article.author === 'string') return article.author
  return article.author._id || article.author.id || null
}

function getAuthorLabel(article) {
  if (!article || !article.author) return null
  if (typeof article.author === 'string') return article.author
  return article.author.email || null
}

export default function MyArticles() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // On tente d'abord la route dédiée /articles/mine si elle existe
      let list = null
      try {
        const data = await api.get('/articles/mine')
        list = Array.isArray(data) ? data : data.articles || []
      } catch {
        // Sinon on filtre depuis la liste publique
        const data = await api.get('/articles')
        const all = Array.isArray(data) ? data : data.articles || []
        const userId = user?._id || user?.id
        list = all.filter((a) => {
          const authorId = getAuthorId(a)
          const authorEmail = getAuthorLabel(a)
          return (
            (userId && authorId && userId === authorId) ||
            (user?.email && authorEmail && user.email === authorEmail)
          )
        })
      }
      setArticles(list)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet article ? Cette action est irréversible.')) return
    try {
      await api.delete(`/articles/${id}`)
      setArticles((prev) => prev.filter((a) => (a._id || a.id) !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Mes articles</h1>
          <p className="subtitle">Gérez vos publications.</p>
        </div>
        <Link to="/create" className="btn btn-primary">+ Nouvel article</Link>
      </header>

      {loading && <div className="loader">Chargement…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && articles.length === 0 && (
        <div className="empty">
          <h3>Vous n'avez encore rien publié</h3>
          <p>Lancez-vous avec votre premier article.</p>
          <Link to="/create" className="btn btn-primary">Écrire un article</Link>
        </div>
      )}

      <div className="grid">
        {articles.map((article) => (
          <ArticleCard
            key={article._id || article.id}
            article={article}
            showActions
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  )
}
