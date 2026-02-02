import React from 'react'
import styles from "./BankExam.module.css"
import CardLayout from './CardLayout'
const SscExams = () => {
  return (
       <>
    <div className={styles.BankExam}>
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/9b/fb/67/9bfb67e027616eb95a729aad2728da35.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/3e/83/0a/3e830add4763f105ca673f0cb1b8f193.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/e2/ec/da/e2ecda38adcfc76fcc5e5df776d735bf.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
       <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/18/20/e7/1820e702ddbe8390f646aa5e5469481e.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/e8/37/1f/e8371faed64681e1519255c48888b261.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      </div>
   </>
  )
}

export default SscExams;