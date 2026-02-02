import React, { useState } from "react";
import styles from "./FAQ.module.css"; // CSS alag file me

const FAQ = () => {
  // step 1: FAQs ka data ek array me
  const faqs = [
    {
      question: "What is included in the test series?",
      answer:
        "Full syllabus coverage, sectional & full-length mocks, previous-year papers, performance analytics and revision packs."
    },
    {
      question: "Can I pause and resume tests?",
      answer:
        "Yes, you can pause a test anytime and resume it later from where you left off."
    },
    {
      question: "Are tests available in Hindi?",
      answer: "Yes, tests are available in both English and Hindi."
    }
  ];

  // step 2: Track kaunsa FAQ open hai
  let [openIndex, setOpenIndex] = useState(null);

  // step 3: Toggle karne ka function
  let toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className={styles.faqcontainer}>
      <h2>Frequently Asked Questions</h2>

      {/* step 4: sabhi FAQs ko loop se render karo */}
      {faqs.map((faq, index) => (
        <div
          key={index}
          className={`${styles.faqitem} ${openIndex === index ? styles.active : ""}`}
          onClick={() => toggleFAQ(index)}
        >
          {/* question part */}
          <div className={styles.faqquestion}>
            <span>{faq.question}</span>
            <span>{openIndex === index ? "▲" : "▼"}</span>
          </div>

          {/* answer part (sirf open wale me show hoga) */}
          {openIndex === index && (
            <div className={styles.faqanswer}>{faq.answer}</div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FAQ;
