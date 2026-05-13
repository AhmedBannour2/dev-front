import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function formatDate(dateString) {
  if (!dateString) return ''
  const d = new Date(dateString)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

function getAuthorLabel(article) {
  if (!article || !article.author) return 'Auteur inconnu'
  if (typeof article.author === 'string') return article.author
  return article.author.email || article.author.name || 'Auteur inconnu'
}

function getAuthorId(article) {
  if (!article || !article.author) return null
  if (typeof article.author === 'string') return article.author
  return article.author._id || article.author.id || null
}

export default function ArticleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.get(`/articles/${id}`)
      .then((data) => {
        if (cancelled) return
        // Le backend peut renvoyer l'article direct ou { article: ... }
        setArticle(data.article || data)
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id])

  const isAuthor = isAuthenticated && article && user && (
    getAuthorId(article) === (user._id || user.id) ||
    getAuthorLabel(article) === user.email
  )

  const handleDelete = async () => {
    if (!confirm('Voulez-vous vraiment supprimer cet article ? Cette action est irréversible.')) return
    setDeleting(true)
    try {
      await api.delete(`/articles/${id}`)
      navigate('/')
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (loading) return <div className="loader">Chargement…</div>
  if (error) return (
    <div className="page">
      <div className="alert alert-error">{error}</div>
      <Link to="/" className="btn btn-ghost">← Retour à l'accueil</Link>
    </div>
  )
  if (!article) return null

  return (
    <article className="article-detail">
      <Link to="/" className="back-link">← Retour aux articles</Link>

      <header className="article-header">
        <h1>{article.title}</h1>
        <div className="article-meta">
          <span className="author-chip">{getAuthorLabel(article)}</span>
          <span>·</span>
          <time>{formatDate(article.createdAt || article.date)}</time>
        </div>
      </header>

      <div className="article-body">
        {article.content.split('\n').map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {isAuthor && (
        <div className="article-actions">
          <Link to={`/edit/${id}`} className="btn btn-ghost">Modifier</Link>
          <button onClick={handleDelete} className="btn btn-danger" disabled={deleting}>
            {deleting ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      )}
    </article>
  )
}
