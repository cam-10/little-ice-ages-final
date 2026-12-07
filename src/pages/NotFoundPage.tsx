import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container-prose py-28 text-center">
      <div className="eyebrow text-lava-ink">404</div>
      <h1 className="mt-2 text-4xl">Page not found</h1>
      <p className="mt-3 text-text-muted">The page you were looking for doesn't exist.</p>
      <Link to="/" className="link mt-6 inline-block">
        Back to the home page
      </Link>
    </div>
  );
}
