import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import ArticleForm from '../components/ArticleForm.jsx'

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

export default function EditArticle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.get(`/articles/${id}`)
      .then((data) => {
        if (cancelled) return
        const a = data.article || data
        setArticle(a)

        // Vérification côté client que l'utilisateur est bien l'auteur
        const userId = user?._id || user?.id
        const authorId = getAuthorId(a)
        const authorEmail = getAuthorLabel(a)
        const isAuthor =
          (userId && authorId && userId === authorId) ||
          (user?.email && authorEmail && user.email === authorEmail)
        if (!isAuthor) {
          setError("Vous n'êtes pas autorisé à modifier cet article.")
        }
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id, user])

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    try {
      await api.put(`/articles/${id}`, formData)
      navigate(`/article/${id}`)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="loader">Chargement…</div>
  if (error) return (
    <div className="page">
      <div className="alert alert-error">{error}</div>
      <button onClick={() => navigate(-1)} className="btn btn-ghost">← Retour</button>
    </div>
  )

  return (
    <div className="page">
      <header className="page-header">
        <h1>Modifier l'article</h1>
        <p className="subtitle">Mettez à jour le contenu et enregistrez.</p>
      </header>

      <ArticleForm
        initialData={article}
        onSubmit={handleSubmit}
        submitLabel="Enregistrer les modifications"
        loading={submitting}
      />
    </div>
  )
}
