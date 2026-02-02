import React, { useState } from "react";
import styles from "./Header.module.css";
import { CiUser } from "react-icons/ci";
import { BsSearch } from "react-icons/bs";

const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.logo}>TS</div>
        <div className={styles.search}>
          <input
            type="text"
            placeholder="Search Test Series - e.g Bank PO,SSC,NEET"
          />
          <button>
            <BsSearch className={styles.searchicon} />
          </button>
        </div>
        <div className={styles.logsign}>
          <button onClick={() => setOpen(true)}>
            <CiUser className={styles.usericon} /> Login/SignUp
          </button>
        </div>
      </header>

      {/* Conditional render of LoginForm */}
      {open && <LoginForm setOpen={setOpen} />}
    </>
  );
};

export default Header;

// ++++++++++++++++++++++++=LoginForm///////////////////////////////////////

const LoginForm = ({ setOpen }) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.loginForm}>
        <button className={styles.redclose} onClick={() => setOpen(false)}>
          ❌
        </button>
        <h2>Login</h2>
        <input type="email" placeholder="Email" />
        <input type="password" placeholder="Password" />
        <button className={styles.submitBtn}>Submit</button>
      </div>
    </div>
  );
};
