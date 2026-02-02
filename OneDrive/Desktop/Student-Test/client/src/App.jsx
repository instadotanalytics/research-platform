import './App.css';
import Header from './Components/Header';
import Header2 from './Components/Header2';
import Home from './Components/Home';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PopularTestSeries from './Components/PopularTestSerieses/PopularTestSeries';
import Feedback from './Components/StudentFeedback/Feedback';
import FAQ from './Components/FAQ';
import FreeTrial from './Components/FreeTrial';
import Footer from './Components/Footer';
import DashHeader from './Components/Dashbord/DashHeader';


function App() {
  return (
    <>
    <div className='layout'>
    <Router> 
        
        <Header />
        <Header2 />
        <Routes>
          {/* All links will render Home component */}
          <Route path="/" element={<Home />} />
          <Route path="/exam/:examId" element={<Home />} />
          <Route path="/testseries/:seriesId" element={<Home />} />
          <Route path="/blog" element={<Home />} />
          <Route path="/study-material" element={<Home />} />
          <Route path="/contact-us" element={<Home />} />
          <Route path="/quizzes" element={<Home />} />
          <Route path="/news" element={<Home />} />
        </Routes>
        <PopularTestSeries/>
        <Feedback/>
        <FAQ/>
        <FreeTrial/>
        <Footer/> 
        <DashHeader/> 
      
    </Router>
    </div>
    </>
  );
}

export default App;
