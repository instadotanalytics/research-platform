import React from 'react'
import styles from "./BankExam.module.css"
import CardLayout from './CardLayout'
const RailwaysExam = () => {
  return (
       <>
    <div className={styles.BankExam}>
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/63/5c/54/635c540500ffd54b35be235aa3d30e7c.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/63/5c/54/635c540500ffd54b35be235aa3d30e7c.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/d8/b9/58/d8b958cba6af27acbbbba5685965dfab.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
       <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/1200x/d8/b9/58/d8b958cba6af27acbbbba5685965dfab.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      <CardLayout 
        title="Bank Exam"
        description="Prepare with the latest bank exam test series to boost your performance."
        image="https://i.pinimg.com/736x/e7/95/62/e795627187c41df5439486de5f8d766a.jpg"  // 👈 Replace with real image
        buttonText="Start Test"
      />
      </div>
   </>
  )
}

export default RailwaysExam