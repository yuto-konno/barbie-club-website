import Flags from "../../components/Flags/Flags";
import WorldMap from "../../components/WorldMap/WorldMap";
import styles from "./Home.module.css";

const JOIN_URL = "https://campus.hellorubric.com/?tab=memberships&s=15862";

const reasons = [
  { title: "BBQ events", text: "Free food and a relaxed night out on campus." },
  { title: "Cultural presentations", text: "Students share food, language and stories from home." },
  { title: "Quizzes and games", text: "Easy ways to meet people when you don't know anyone yet." },
];

function Home() {
  return (
    <>
      <section className={styles.hero}>
        <h1 className={styles.title}>Barbie at Flinders</h1>
        <p className={styles.lede}>
          The Flinders University BBQ Club. Come for the food, stay for the people. New members are always welcome.
        </p>
        <a className="btn" href={JOIN_URL}>
          Become a member
        </a>
      </section>

      <Flags />

      <WorldMap />

      <section className={styles.reasons}>
        <h2>What we do</h2>
        <ul>
          {reasons.map((r) => (
            <li key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default Home;
