import React, { useEffect, useState } from "react";
import style from "./Panding.module.css"; // ✅ CSS file ka naam aapke paas same rahe
import axios from "axios";

const PendingApprovals = () => {
  const [users, setUsers] = useState([]);

  // ✅ Fetch pending users
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/super-admin/pending-approvals/pending")
      .then((res) => {
        console.log("✅ Pending data fetched:", res.data);
        setUsers(res.data);
      })
      .catch((err) =>
        console.error("❌ Error fetching pending users:", err.message)
      );
  }, []);

  // ✅ Approve user
  const approveUser = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/super-admin/pending-approvals/approve/${id}`
      );
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== id));
    } catch (err) {
      console.error("❌ Error approving user:", err.message);
    }
  };

  // ✅ Reject user
  const rejectUser = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/super-admin/pending-approvals/reject/${id}`
      );
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== id));
    } catch (err) {
      console.error("❌ Error rejecting user:", err.message);
    }
  };

  return (
    <div className={style.container}>
      <h2 className={style.heading}>Pending Approvals</h2>

      {/* ✅ Desktop Table */}
      <table className={style.table}>
        <thead>
          <tr>
            <th>User Name</th>
            <th>E-Mail</th>
            <th>Mobile</th>
            <th>Role</th>
            <th>Create Date</th>
            <th>Login Method</th>
            <th>Social Provider</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.mobile}</td>
                <td>{u.role}</td>
                <td>{new Date(u.date).toLocaleDateString()}</td>
                <td>{u.loginMethod}</td>
                <td>{u.socialProvider}</td>
                <td>
                  <button className={style.viewBtn}>View</button>
                  <button
                    className={style.approveBtn}
                    onClick={() => approveUser(u._id)}
                  >
                    Approve
                  </button>
                  <button
                    className={style.rejectBtn}
                    onClick={() => rejectUser(u._id)}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" style={{ textAlign: "center", color: "gray" }}>
                No pending users found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ✅ Mobile / Tablet Cards */}
      <div className={style.cardContainer}>
        {users.length > 0 ? (
          users.map((u) => (
            <div className={style.card} key={u._id}>
              <div className={style.cardRow}>
                <b>Name:</b> {u.name}
              </div>
              <div className={style.cardRow}>
                <b>Email:</b> {u.email}
              </div>
              <div className={style.cardRow}>
                <b>Mobile:</b> {u.mobile}
              </div>
              <div className={style.cardRow}>
                <b>Role:</b> {u.role}
              </div>
              <div className={style.cardRow}>
                <b>Date:</b> {new Date(u.date).toLocaleDateString()}
              </div>
              <div className={style.cardRow}>
                <b>Login:</b> {u.loginMethod}
              </div>
              <div className={style.cardRow}>
                <b>Social:</b> {u.socialProvider}
              </div>
              <div className={style.cardBtn}>
                <button className={style.viewBtn}>View</button>
                <button
                  className={style.approveBtn}
                  onClick={() => approveUser(u._id)}
                >
                  Approve
                </button>
                <button
                  className={style.rejectBtn}
                  onClick={() => rejectUser(u._id)}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        ) : (
          <p style={{ textAlign: "center", color: "gray" }}>
            No pending users found.
          </p>
        )}
      </div>
    </div>
  );
};

export default PendingApprovals;
