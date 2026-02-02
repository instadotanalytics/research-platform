import React, { useState } from 'react';
import styles from "./PopularTestSeries.module.css";
import BankExam from './ExamsCatergory/BankExam';
import RailwaysExam from "./ExamsCatergory/RailwaysExam";
import DefenceExam from "./ExamsCatergory/DefenceExam";
import NeetExam from "./ExamsCatergory/NeetExam";
import PoliceExam from "./ExamsCatergory/PoliceExam";
import SscExams from './ExamsCatergory/SscExams';

// ================= Main Component =================
const PopularTestSeries = () => {
  const [currentstate, setcurrentstate] = useState("bankexam");

  return (
    <div className={styles.populartestContainer}>
      <h1>Popular Test Series</h1>

      <div className={styles.filterexamcat}>
        {/* Left Column: Buttons */}
        <div className={styles.popularexams}>
          <button
            className={currentstate === "bankexam" ? styles.active : ""}
            onClick={() => setcurrentstate("bankexam")}
          >
            Bank Exam
          </button>
          <button
            className={currentstate === "ssc" ? styles.active : ""}
            onClick={() => setcurrentstate("ssc")}
          >
            SSC
          </button>
          <button
            className={currentstate === "railways" ? styles.active : ""}
            onClick={() => setcurrentstate("railways")}
          >
            Railways
          </button>
          <button
            className={currentstate === "defence" ? styles.active : ""}
            onClick={() => setcurrentstate("defence")}
          >
            Defence
          </button>
          <button
            className={currentstate === "police" ? styles.active : ""}
            onClick={() => setcurrentstate("police")}
          >
            Police
          </button>
          <button
            className={currentstate === "neet" ? styles.active : ""}
            onClick={() => setcurrentstate("neet")}
          >
            NEET
          </button>
        </div>

        {/* Right Column: Rendered Exam Content */}
        <div className={styles.examcontainer}>
          {currentstate === "bankexam" && <BankExam />}
          {currentstate === "ssc" && <SscExams/>}
          {currentstate === "railways" && <RailwaysExam />}
          {currentstate === "defence" && <DefenceExam />}
          {currentstate === "police" && <PoliceExam />}
          {currentstate === "neet" && <NeetExam />}
        </div>
      </div>
    </div>
  );
};

export default PopularTestSeries;

