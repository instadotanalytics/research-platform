import React from 'react'
import styles from "./BankExam.module.css"
import CardLayout from './CardLayout'
const PoliceExam = () => {
  return (
       <>
    <div className={styles.BankExam}>
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/05/9d/12/059d122acf48d2ab6fc023051ae22288.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/f2/e1/b4/f2e1b4810084da693928324732063b98.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/55/52/2e/55522e018d4062f6c43fe48cab37ac52.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
       <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/55/52/2e/55522e018d4062f6c43fe48cab37ac52.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/0d/c7/e9/0dc7e97673a640628270b6ecd3b0bc4b.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      </div>
   </>
  )
}

export default PoliceExam