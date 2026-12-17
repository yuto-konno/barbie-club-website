import laos from "../../assets/flags/la.svg";
import bhutan from "../../assets/flags/bt.svg";
import vanuatu from "../../assets/flags/vu.svg";
import pakistan from "../../assets/flags/pk.svg";
import korea from "../../assets/flags/kr.svg";
import philippines from "../../assets/flags/ph.svg";
import styles from "./Flags.module.css";

const cultures = [
  { country: "Laos", hello: "Sabaidee!", flag: laos },
  { country: "Bhutan", hello: "Kuzuzangpo la!", flag: bhutan },
  { country: "Vanuatu", hello: "Halo!", flag: vanuatu },
  { country: "Pakistan", hello: "Assalam-o-Alaikum!", flag: pakistan },
  { country: "Korea", hello: "Annyeonghaseyo!", flag: korea },
  { country: "Philippines", hello: "Kumusta!", flag: philippines },
];

function Flags() {
  return (
    <section className={styles.flags}>
      <h2>Cultures we've shared</h2>
      <ul>
        {cultures.map((c) => (
          <li key={c.country}>
            <img src={c.flag} alt={`Flag of ${c.country}`} />
            <b>{c.hello}</b>
            <span>{c.country}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Flags;
