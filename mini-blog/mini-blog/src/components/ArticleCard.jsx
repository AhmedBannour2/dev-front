import { Link } from 'react-router-dom'

function formatDate(dateString) {
  if (!dateString) return ''
  const d = new Date(dateString)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function getAuthorLabel(article) {
  // Le backend peut renvoyer author en objet ou en string
  if (!article.author) return 'Auteur inconnu'
  if (typeof article.author === 'string') return article.author
  return article.author.email || article.author.name || 'Auteur inconnu'
}

export default function ArticleCard({ article, showActions = false, onDelete }) {
  const excerpt = (article.content || '').slice(0, 160)

  return (
    <article className="card">
      <header className="card-header">
        <h2 className="card-title">
          <Link to={`/article/${article._id || article.id}`}>{article.title}</Link>
        </h2>
        <div className="card-meta">
          <span>{getAuthorLabel(article)}</span>
          <span className="dot">•</span>
          <span>{formatDate(article.createdAt || article.date)}</span>
        </div>
      </header>

      <p className="card-excerpt">
        {excerpt}
        {(article.content || '').length > 160 ? '…' : ''}
      </p>

      <footer className="card-footer">
        <Link to={`/article/${article._id || article.id}`} className="btn btn-link">
          Lire l'article →
        </Link>
        {showActions && (
          <div className="card-actions">
            <Link to={`/edit/${article._id || article.id}`} className="btn btn-ghost btn-sm">
              Modifier
            </Link>
            <button
              onClick={() => onDelete?.(article._id || article.id)}
              className="btn btn-danger btn-sm"
            >
              Supprimer
            </button>
          </div>
        )}
      </footer>
    </article>
  )
}
