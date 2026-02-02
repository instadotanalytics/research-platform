import React from 'react'
import CardLayout from './CardLayout'
import styles from "./BankExam.module.css"

const BankExam = () => {
  // 👇 Array of exam data
  const examData = [
    {
      title: "Bank Exam",
      description: "Prepare with the latest bank exam test series to boost your performance.",
      image: "https://images.unsplash.com/photo-1755095901325-637deba5b2b5?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      buttonText: "Start Test"
    },
    {
      title: "SSC Exam",
      description: "Crack SSC with our specially designed test series.",
      image: "https://i.pinimg.com/736x/f4/e8/84/f4e8847699b55251738ce294c8dc787a.jpg",
      buttonText: "Start Test"
    },
    {
      title: "Railway Exam",
      description: "Get ready for Railway exams with expert level practice sets.",
      image: "https://i.pinimg.com/736x/45/f3/f9/45f3f9fbda6ba8e35c2a60a5cf0a9554.jpg",
      buttonText: "Start Test"
    }
    ,
     {
      title: "Railway Exam",
      description: "Get ready for Railway exams with expert level practice sets.",
      image: "https://i.pinimg.com/1200x/81/2e/89/812e89c14cffde697fd2e45174233ea4.jpg",
      buttonText: "Start Test"
    },
     {
      title: "Railway Exam",
      description: "Get ready for Railway exams with expert level practice sets.",
      image: "https://i.pinimg.com/1200x/39/02/8e/39028e520c15e82c1c21487588029fdb.jpg",
      buttonText: "Start Test"
    },
     {
      title: "Railway Exam",
      description: "Get ready for Railway exams with expert level practice sets.",
      image: "https://i.pinimg.com/736x/ec/f2/dc/ecf2dc6e268c013a7a3dbec5a94faaea.jpg",
      buttonText: "Start Test"
    }
  ];

  return (
    <div className={styles.BankExam}>
      {examData.map((exam, index) => (
        <CardLayout
          key={index}
          title={exam.title}
          description={exam.description}
          image={exam.image}
          buttonText={exam.buttonText}
        />
      ))}
    </div>
  )
}

export default BankExam
