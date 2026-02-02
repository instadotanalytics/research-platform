// DashBord.jsx
import React, { useState } from "react";
import styles from "./DashBord.module.css";
import PandingApprovals from "./PandingApprovals";
import Passcode from "./CreatePasscode";
import { FaBars, FaTimes } from "react-icons/fa"; // ✅ hamburger + cross

const DashBord = () => {
  const sidebarItems = [
    { key: "dashboard", label: "Dashboard" },
    { key: "pending", label: "Pending Approvals" },
    { key: "passcode", label: "Create Passcode" },
    { key: "users", label: "Users" },
    { key: "admins", label: "Admins" },
    { key: "creator", label: "Content_creator" },
  ];

  const dashboardData = [
    { label: "Pending Approvals", value: 3, link: "pending" },
    { label: "Total User Registered", value: 2000, link: "users" },
    { label: "Total Admin", value: 3, link: "admins" },
    { label: "Total ContentCreator", value: 6, link: "creator" },
  ];

  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false); // ✅ toggle state

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <div
        className={`${styles.sidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        

        <ul className={styles.menu}>
          {sidebarItems.map((item) => (
            <li
              key={item.key}
              className={`${styles.menuItem} ${
                activePage === item.key ? styles.active : ""
              }`}
              onClick={() => {
                setActivePage(item.key);
                setSidebarOpen(false); // auto close on click
              }}
            >
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* ✅ Menu Icon visible only on mobile */}
        <button
          className={styles.menuIcon}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <FaTimes /> : <FaBars />} {/* Toggle icons */}
        </button>

        {activePage === "dashboard" && (
          <div className={styles.dashboardLayout}>
            {/* Left list */}
            <div className={styles.list}>
              {dashboardData.map((item, index) => (
                <p key={index} className={styles.listItem}>
                  {item.label}:{" "}
                  <span
                    className={styles.linkValue}
                    onClick={() => setActivePage(item.link)}
                  >
                    {item.value}
                  </span>
                </p>
              ))}
            </div>

            {/* Right Profile */}
            <div className={styles.profileBox}>
              <img
                src="https://i.pinimg.com/1200x/82/9e/6e/829e6e1566a3ab2b356e8768cce278c0.jpg"
                alt="Profile"
                className={styles.profileImg}
              />
            </div>
          </div>
        )}

        {activePage === "pending" && (
          <h2 className={styles.heading}>
            <PandingApprovals />
          </h2>
        )}
        {activePage === "passcode" && (
          <h2 className={styles.heading}>
            <Passcode />
          </h2>
        )}
        {activePage === "users" && (
          <h2 className={styles.heading}>Users Page</h2>
        )}
        {activePage === "admins" && (
          <h2 className={styles.heading}>Admins Page</h2>
        )}
        {activePage === "creator" && (
          <h2 className={styles.heading}>Content Creator Page</h2>
        )}
      </div>
    </div>
  );
};

export default DashBord;
