import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import ArticleForm from '../components/ArticleForm.jsx'

export default function CreateArticle() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (formData) => {
    setLoading(true)
    try {
      const data = await api.post('/articles', formData)
      const newId = (data && (data._id || data.id)) ||
                    (data.article && (data.article._id || data.article.id))
      if (newId) {
        navigate(`/article/${newId}`)
      } else {
        navigate('/my-articles')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Nouvel article</h1>
        <p className="subtitle">Partagez vos idées avec la communauté.</p>
      </header>

      <ArticleForm onSubmit={handleSubmit} submitLabel="Publier l'article" loading={loading} />
    </div>
  )
}
