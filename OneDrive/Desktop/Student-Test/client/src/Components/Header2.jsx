import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Header2.module.css";
import { IoPlay } from "react-icons/io5";
import { SlMenu } from "react-icons/sl";
import { IoClose } from "react-icons/io5";

const Header2 = () => {
  const [hoverItem, setHoverItem] = useState(null); 
  const [sidebarOpen, setSidebarOpen] = useState(false); // sidebar state

  const menus = {
    exams: [
      { name: "Bank Exam", path: "/exam/bank" },
      { name: "SSC", path: "/exam/ssc" },
      { name: "Railways", path: "/exam/railway" },
      { name: "State Exams", path: "/exam/state" },
    ],
    testseries: [
      { name: "Aptitude", path: "/testseries/aptitude" },
      { name: "Reasoning", path: "/testseries/reasoning" },
      { name: "Current Affairs", path: "/testseries/current-affairs" },
      { name: "Mock Papers", path: "/testseries/mock-papers" },
    ],
    other: [
      { name: "Blog", path: "/blog" },
      { name: "Study Material", path: "/study-material" },
      { name: "Contact Us", path: "/contact-us" },
    ],
  };

  const renderDropdown = (items) =>
    items.map((item, idx) => (
      <Link
        key={idx}
        to={item.path}
        className={styles.dropdownLink}
        onClick={() => setSidebarOpen(false)} // sidebar close on click
      >
        {item.name}
      </Link>
    ));

  return (
    <div className={styles.header2}>
      {/* Nav for Desktop */}
      <nav className={styles.navlink}>
        <div
          className={styles.dropdownWrapper}
          onMouseEnter={() => setHoverItem("exams")}
          onMouseLeave={() => setHoverItem(null)}
        >
          <span className={styles.navItem}>Exam</span>
          {hoverItem === "exams" && (
            <div className={styles.dropdownContent}>
              {renderDropdown(menus.exams)}
            </div>
          )}
        </div>

        <div
          className={styles.dropdownWrapper}
          onMouseEnter={() => setHoverItem("testseries")}
          onMouseLeave={() => setHoverItem(null)}
        >
          <span className={styles.navItem}>Test Series</span>
          {hoverItem === "testseries" && (
            <div className={styles.dropdownContent}>
              {renderDropdown(menus.testseries)}
            </div>
          )}
        </div>

        <Link to="/quizzes" className={styles.navItem}>
          Quizzes
        </Link>

        <Link to="/news" className={styles.navItem}>
          News
        </Link>

        <div
          className={styles.dropdownWrapper}
          onMouseEnter={() => setHoverItem("other")}
          onMouseLeave={() => setHoverItem(null)}
        >
          <span className={styles.navItem}>Other</span>
          {hoverItem === "other" && (
            <div className={styles.dropdownContent}>
              {renderDropdown(menus.other)}
            </div>
          )}
        </div>
      </nav>

      {/* Button */}
      <button className={styles.startbutton}>
        <IoPlay className={styles.playicon} />
        Start Your Test
      </button>

      {/* Menu Icon for Mobile */}
      <div className={styles.menu} onClick={() => setSidebarOpen(true)}>
        <SlMenu />
      </div>
{/* Sidebar */}
{sidebarOpen && (
  <div className={styles.sidebar}>
    <div className={styles.sidebarHeader}>
      <h3>Menu</h3>
      <IoClose
        className={styles.closeIcon}
        onClick={() => setSidebarOpen(false)}
      />
    </div>
    <div className={styles.sidebarContent}>
      
      {/* Exams with dropdown */}
      <h4>Exams</h4>
      {renderDropdown(menus.exams)}

      {/* Quizzes simple link */}
      <Link
        to="/quizzes"
        className={styles.dropdownLink}
        onClick={() => setSidebarOpen(false)}
      >
        Quizzes
      </Link>
    </div>
  </div>
)}

    </div>
  );
};

export default Header2;
