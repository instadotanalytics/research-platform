import React, { useEffect, useState } from "react";
import axios from "axios";
import style from "./Create.module.css";

const Passcode = () => {
  const [data, setData] = useState([]);

  // 🔹 Fetch data from backend
  useEffect(() => {
    const fetchPasscodes = async () => {
      const res = await axios.get("http://localhost:5000/api/super-admin/passcodes/");
      console.log("fetch Pass code:",res.data)
      setData(res.data);
    };
    fetchPasscodes();
  }, []);
   console.log("data :",data)
  

  // 🔹 Create Passcode
  // const createPasscode = async () => {
  //   const newPass = {
  //     name: "New User",
  //     email: "newuser@example.com",
  //     role: "Staff",
  //     expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  //   };
  //   const res = await axios.post("http://localhost:5000/api/super-admin/passcodes/", newPass);
  //   setData([...data, res.data]);
  // };

  // 🔹 Delete Passcode
  const deletePasscode = async (id) => {
    console.log ("delete id")
    await axios.delete(`http://localhost:5000/api/passcodes/${id}`);
    setData(data.filter((p) => p._id !== id));
  };

  return (
    <div className={style.container}>
      <h2 className={style.heading}>Passcode in Database</h2>
       {/* Button */}
      <div className={style.newPass}>
        <h3>Generate New Passcode</h3>
        <button className={style.btn} >Create Passcode</button>
      </div>

      {/* Table */}
      <table className={style.table}>
        <thead>
          <tr>
            <th>User Name</th>
            <th>E-Mail</th>
            <th>Role</th>
            <th>Status</th>
            <th>Created at</th>
            <th>Expires</th>
            <th>Used at</th>
            <th colSpan="2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row._id}>
              <td>{row.name}</td>
              <td>{row.email}</td>
              <td>{row.role}</td>
              <td>{row.status}</td>
              <td>{new Date(row.created).toLocaleDateString()}</td>
              <td>{new Date(row.expires).toLocaleDateString()}</td>
              <td>{row.used ? new Date(row.used).toLocaleDateString() : "N/A"}</td>
              <td className={style.action}>View</td>
              <td className={style.action} onClick={() => deletePasscode(row._id)}>Delete</td>
            </tr>
          ))}
        </tbody>
      </table>
            {/* Card view for Mobile */}
      <div className={style.cardContainer}>
        {data.map((row, i) => (
          <div className={style.card} key={i}>
            <p><strong>Name:</strong>{row.name}</p>
            <p><strong>Email:</strong> {row.email}</p>
            <p><strong>Role:</strong> {row.role}</p>
            <p><strong>Status:</strong> {row.status}</p>
            <p><strong>Created:</strong> {row.created}</p>
            <p><strong>Expires:</strong> {row.expires}</p>
            <p><strong>Used:</strong> {row.used}</p>
            <div className={style.cardActions}>
              <span className={style.action}>View</span>
              <span className={style.actiond}>Delete</span>
            </div>
          </div>
        ))}
      </div>

     
    </div>
  );
};

export default Passcode;
