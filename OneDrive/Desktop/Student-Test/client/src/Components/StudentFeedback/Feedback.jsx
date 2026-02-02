import React from 'react'
import styles from "./Feedback.module.css"
import Card from './Card'

const Feedback = () => {
  const CardData = [
    {
      image:"https://i.pinimg.com/736x/bc/5d/5b/bc5d5bb45b22f4855e193f2ea36c167b.jpg",
      name:"Anjli Sen",
      desc:"This is a awesome platform for student exam test and preparation"
    },
    {
      image:"https://i.pinimg.com/736x/81/cd/a4/81cda45f8fd14b29a0e61220e43180ff.jpg",
      name:"Vikash Pandit",
      desc:"Awesome platform for student preparation"
    },
    {
      image:"https://i.pinimg.com/1200x/37/84/46/378446f8add809ccca889d8fe6b3ca66.jpg",
      name:"Kritika Singh",
      desc:"Good platform for NEET preparation"
    },
    {
      image:"https://i.pinimg.com/736x/bc/5d/5b/bc5d5bb45b22f4855e193f2ea36c167b.jpg",
      name:"Anjli Sen",
      desc:"This is a awesome platform for student exam test and preparation"
    },
    {
      image:"https://i.pinimg.com/736x/81/cd/a4/81cda45f8fd14b29a0e61220e43180ff.jpg",
      name:"Vikash Pandit",
      desc:"Awesome platform for student preparation"
    },
    {
      image:"https://i.pinimg.com/1200x/37/84/46/378446f8add809ccca889d8fe6b3ca66.jpg",
      name:"Kritika Singh",
      desc:"Good platform for NEET preparation"
    },
     {
      image:"https://i.pinimg.com/736x/bc/5d/5b/bc5d5bb45b22f4855e193f2ea36c167b.jpg",
      name:"Anjli Sen",
      desc:"This is a awesome platform for student exam test and preparation"
    },
    {
      image:"https://i.pinimg.com/736x/81/cd/a4/81cda45f8fd14b29a0e61220e43180ff.jpg",
      name:"Vikash Pandit",
      desc:"Awesome platform for student preparation"
    },
    {
      image:"https://i.pinimg.com/1200x/37/84/46/378446f8add809ccca889d8fe6b3ca66.jpg",
      name:"Kritika Singh",
      desc:"Good platform for NEET preparation"
    },
    {
      image:"https://i.pinimg.com/736x/bc/5d/5b/bc5d5bb45b22f4855e193f2ea36c167b.jpg",
      name:"Anjli Sen",
      desc:"This is a awesome platform for student exam test and preparation"
    },
    {
      image:"https://i.pinimg.com/736x/81/cd/a4/81cda45f8fd14b29a0e61220e43180ff.jpg",
      name:"Vikash Pandit",
      desc:"Awesome platform for student preparation"
    },
    {
      image:"https://i.pinimg.com/1200x/37/84/46/378446f8add809ccca889d8fe6b3ca66.jpg",
      name:"Kritika Singh",
      desc:"Good platform for NEET preparation"
    },
  ];

  return (
    <div className={styles.maincontainer}>
      <h1>Student Feedback</h1>
      <div className={styles.cardContainer}>
        {CardData.map((card, index) => (
          <Card
            key={index}
            image={card.image}
            name={card.name}
            desc={card.desc}
          />
        ))}
      </div>
    </div>
  )
}

export default Feedback;
