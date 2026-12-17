import { Link } from "react-router-dom";
import styles from "./Header.module.css";

const JOIN_URL = "https://campus.hellorubric.com/?tab=memberships&s=15862";

function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        Barbie at Flinders
      </Link>
      <a className="btn" href={JOIN_URL}>
        Join
      </a>
    </header>
  );
}

export default Header;
