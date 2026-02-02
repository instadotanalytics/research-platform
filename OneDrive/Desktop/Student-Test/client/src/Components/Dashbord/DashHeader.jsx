import React from 'react'
import styles from "./DashHeader.module.css"
import DashBord from './components/DashBord'
const DashHeader = () => {
  return (
    <>
    <div className={styles.dashheader}>
    <div className={styles.logoimg}>
        <img src="https://sun9-24.userapi.com/impg/c855628/v855628159/1d6126/krry8STrKhA.jpg?size=520x0&quality=95&sign=7b4e318234f0f51b52d9788ee5e73213" alt="admin img" />
    </div>
    <div className={styles.profile}>
        <div className={styles.adminname}>
            <h2>Super Admin</h2>
            <h4>Jeetendra sahu</h4>
        </div>
        <div className={styles.adminimg}> 
            <img src="https://img.freepik.com/premium-vector/avatar-profile-icon-flat-style-male-user-profile-vector-illustration-isolated-background-man-profile-sign-business-concept_157943-38764.jpg" alt="" />
        </div>
    </div>
    </div>
    <DashBord/>
    </>
  )
}

export default DashHeader