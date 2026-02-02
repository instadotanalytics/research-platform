import React from 'react'
import styles from "./BankExam.module.css"
import CardLayout from './CardLayout'
const NeetExam = () => {
  return (
       <>
    <div className={styles.BankExam}>
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/8d/04/e8/8d04e8f2ca58f2836e6df113f9954813.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/2e/dc/4e/2edc4e5eb35634fc2a05b35c26165471.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/2e/dc/4e/2edc4e5eb35634fc2a05b35c26165471.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
       <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/2e/dc/4e/2edc4e5eb35634fc2a05b35c26165471.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/44/05/b4/4405b44c801adf3a2aeeffca15f1e869.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      </div>
   </>
  )
}

export default NeetExam