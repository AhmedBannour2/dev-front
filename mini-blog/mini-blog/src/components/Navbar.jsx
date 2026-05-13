import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">N</span>
          <span className="brand-name">Mini&nbsp;Blog</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
              Accueil
            </NavLink>
          </li>

          {isAuthenticated ? (
            <>
              <li>
                <NavLink to="/create" className={({ isActive }) => isActive ? 'active' : ''}>
                  Nouvel article
                </NavLink>
              </li>
              <li>
                <NavLink to="/my-articles" className={({ isActive }) => isActive ? 'active' : ''}>
                  Mes articles
                </NavLink>
              </li>
              <li className="user-chip" title={user?.email || ''}>
                {user?.email || 'Utilisateur'}
              </li>
              <li>
                <button onClick={handleLogout} className="btn btn-ghost">
                  Déconnexion
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink to="/login" className={({ isActive }) => isActive ? 'active' : ''}>
                  Connexion
                </NavLink>
              </li>
              <li>
                <NavLink to="/register" className="btn btn-primary">
                  Inscription
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  )
}
