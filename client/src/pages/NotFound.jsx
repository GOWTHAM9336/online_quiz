import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="hero-main" style={{ minHeight: '100vh' }}>
      <div>
        <h1 style={{ fontSize: '3rem' }}>404</h1>
        <p className="lead">This page took a wrong turn and never made it back.</p>
        <Link className="btn btn-primary" to="/">Back to safety</Link>
      </div>
    </div>
  );
}
