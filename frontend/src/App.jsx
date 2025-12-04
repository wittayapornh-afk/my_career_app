import { useState } from 'react';
import axios from 'axios';

function App() {
  const [step, setStep] = useState(1); // 1=Grade, 2=Exam, 3=Result
  const [loading, setLoading] = useState(false);
  
  // เก็บเกรด 5 วิชา
  const [grades, setGrades] = useState({
    math: 3.5, sci: 3.0, eng: 2.5, thai: 3.0, social: 3.0
  });

  // --- ส่วนจัดการข้อสอบ ---
  const [currentSection, setCurrentSection] = useState(0); 
  const [currentQ, setCurrentQ] = useState(0); 
  const [showSectionIntro, setShowSectionIntro] = useState(true); 
  
  // เก็บคำตอบรวม 20 ข้อ (เริ่มต้นเป็น 0)
  const [allAnswers, setAllAnswers] = useState(Array(20).fill(0)); 
  const [results, setResults] = useState([]);

  // ข้อมูลข้อสอบ 33 ข้อ (11 สาขา)
  const examData = [
    {
      id: 'math',
      title: "1. คณิตศาสตร์ (Mathematics)",
      desc: "การคิดเชิงตรรกะ ตัวเลข และสมการ",
      ref: "[1] OECD, [2] UNESCO",
      questions: [
        "Q01: คุณชอบแก้โจทย์ตรรกะหรือสมการคณิตศาสตร์",
        "Q02: คุณรู้สึกสนุกเมื่อเรียนแคลคูลัสหรือพีชคณิตเชิงเส้น",
        "Q03: คุณสามารถทำงานวิเคราะห์เชิงเหตุผลเป็นเวลานานได้"
      ]
    },
    {
      id: 'ds',
      title: "2. วิทยาการข้อมูล (Data Science)",
      desc: "การวิเคราะห์ข้อมูล Big Data และ AI",
      ref: "[3] IEEE, [4] NIST",
      questions: [
        "Q04: คุณสนใจการวิเคราะห์ข้อมูลและการค้นหารูปแบบจากข้อมูล",
        "Q05: คุณสนใจเรียนรู้ Machine Learning / AI",
        "Q06: คุณชอบทำ Data Visualization เพื่ออธิบายข้อมูล"
      ]
    },
    {
      id: 'chem',
      title: "3. เคมี (Chemistry)",
      desc: "สสาร สารเคมี และการทดลองในห้องแล็บ",
      ref: "[5] ACS Guidelines",
      questions: [
        "Q07: คุณสนใจทำงานทดลองในห้องปฏิบัติการ",
        "Q08: คุณชอบวิชาเคมีวิเคราะห์หรือเคมีอินทรีย์",
        "Q09: คุณมีความละเอียดรอบคอบในการทำงาน"
      ]
    },
    {
      id: 'bio',
      title: "4. ชีววิทยา (Biology)",
      desc: "สิ่งมีชีวิต พันธุศาสตร์ และเซลล์",
      ref: "[6] ASBMB Core Concepts",
      questions: [
        "Q10: คุณสนใจสิ่งมีชีวิตและกระบวนการชีวภาพ",
        "Q11: คุณสนใจทำวิจัยหรือเพาะเลี้ยงเซลล์",
        "Q12: คุณโอเคกับการทำงานแล็บระยะยาว"
      ]
    },
    {
      id: 'env',
      title: "5. วิทยาศาสตร์สิ่งแวดล้อม",
      desc: "ธรรมชาติ มลพิษ และการจัดการพื้นที่",
      ref: "[7] UNEP Framework",
      questions: [
        "Q13: คุณสนใจปัญหามลพิษและโลกร้อน",
        "Q14: คุณชอบออกภาคสนาม",
        "Q15: คุณสนใจใช้ข้อมูล GIS เพื่อวิเคราะห์พื้นที่"
      ]
    },
    {
      id: 'cs',
      title: "6. วิทยาการคอมพิวเตอร์ (CS)",
      desc: "การเขียนโปรแกรม อัลกอริทึม และตรรกะ",
      ref: "[8] ACM/IEEE CS Curriculum",
      questions: [
        "Q16: คุณสนใจเขียนโปรแกรมเพื่อแก้ปัญหา",
        "Q17: คุณสนใจด้านอัลกอริทึม, AI, หรือระบบซอฟต์แวร์",
        "Q18: คุณชอบงานที่ต้องคิดวิเคราะห์เชิงตรรกะมากๆ"
      ]
    },
    {
      id: 'it',
      title: "7. เทคโนโลยีสารสนเทศ (IT)",
      desc: "ระบบเครือข่าย ฐานข้อมูล และการซัพพอร์ต",
      ref: "[9] ACM IT Curriculum",
      questions: [
        "Q19: คุณสนใจการดูแลระบบคอมพิวเตอร์หรือเครือข่าย",
        "Q20: คุณสนใจงาน Support หรือแก้ปัญหาทางเทคนิค",
        "Q21: คุณสนใจจัดการฐานข้อมูลหรือระบบสารสนเทศ"
      ]
    },
    {
      id: 'media',
      title: "8. มัลติมีเดีย & แอนิเมชัน",
      desc: "กราฟิก ดีไซน์ และสื่อดิจิทัล",
      ref: "[10] DEPA Standard",
      questions: [
        "Q22: คุณสนใจงานกราฟิก วิดีโอ หรือแอนิเมชัน",
        "Q23: คุณชอบใช้ซอฟต์แวร์สร้างสรรค์ (Adobe/Blender)",
        "Q24: คุณมีความคิดสร้างสรรค์และชอบทำงานด้านศิลปะดิจิทัล"
      ]
    },
    {
      id: 'ohs',
      title: "9. อาชีวอนามัยและความปลอดภัย",
      desc: "ความปลอดภัยในโรงงาน และการประเมินความเสี่ยง",
      ref: "[11] ILO Framework",
      questions: [
        "Q25: คุณสนใจการตรวจสอบความปลอดภัยในโรงงาน",
        "Q26: คุณสนใจศึกษากฎหมายด้านความปลอดภัย",
        "Q27: คุณสามารถสื่อสารและประเมินความเสี่ยงได้ดี"
      ]
    },
    {
      id: 'sport',
      title: "10. วิทยาศาสตร์การกีฬา",
      desc: "สุขภาพ การออกกำลังกาย และกายวิภาค",
      ref: "[12] ACSM Standards",
      questions: [
        "Q28: คุณสนใจเรื่องการออกกำลังกายหรือสุขภาพ",
        "Q29: คุณสนใจอาชีพเทรนเนอร์/วิทยาศาสตร์การกีฬา",
        "Q30: คุณสนใจโภชนาการและกายวิภาค"
      ]
    },
    {
      id: 'elder',
      title: "11. การจัดการสุขภาพผู้สูงอายุ",
      desc: "การดูแลผู้สูงวัย และการฟื้นฟูสุขภาพ",
      ref: "[13] WHO Healthy Ageing",
      questions: [
        "Q31: คุณสนใจงานดูแลผู้สูงอายุ",
        "Q32: คุณสนใจสุขภาพกาย/ใจของผู้สูงอายุ",
        "Q33: คุณพร้อมช่วยเหลือผู้อื่นแบบใกล้ชิด"
      ]
    }
  ];

  // คำนวณ index ของข้อปัจจุบันในอาเรย์รวม (Global Index)
  const getGlobalIndex = () => {
    let count = 0;
    for (let i = 0; i < currentSection; i++) {
      count += examData[i].questions.length;
    }
    return count + currentQ;
  };

  const globalIndex = getGlobalIndex();
  
  // Progress Bar
  const progress = (allAnswers.filter(a => a > 0).length / 33) * 100;

  const handleGradeChange = (e) => {
    setGrades({ ...grades, [e.target.name]: parseFloat(e.target.value) });
  };

  // ฟังก์ชันเลือกคำตอบ (แค่บันทึกค่า ไม่เลื่อนหน้า)
  const handleAnswerSelect = (score) => {
    const newAnswers = [...allAnswers];
    newAnswers[globalIndex] = score;
    setAllAnswers(newAnswers);
  };

  // ฟังก์ชันปุ่ม "ถัดไป"
  const handleNext = () => {
    // 1. เช็คว่าตอบหรือยัง?
    if (allAnswers[globalIndex] === 0) {
      alert("กรุณาเลือกคำตอบก่อนไปข้อถัดไปครับ");
      return;
    }

    const currentSectionQuestions = examData[currentSection].questions;

    // 2. ถ้ายังไม่หมดข้อในหมวดนี้ -> ไปข้อถัดไป
    if (currentQ < currentSectionQuestions.length - 1) {
      setCurrentQ(currentQ + 1);
    } 
    // 3. ถ้าหมดข้อในหมวดนี้ -> ไปหมวดถัดไป
    else {
      if (currentSection < examData.length - 1) {
        setCurrentSection(currentSection + 1);
        setCurrentQ(0);
        setShowSectionIntro(true); // โชว์หน้าคั่นหมวด
      } else {
        // 4. ถ้าหมดทุกหมวดแล้ว -> ส่งข้อมูล (Connect Backend)
        submitData();
      }
    }
  };

  // ฟังก์ชันปุ่ม "ย้อนกลับ"
  const handleBack = () => {
    if (currentQ > 0) {
      // ถอยหลังในหมวดเดียวกัน
      setCurrentQ(currentQ - 1);
    } else {
      // ถอยไปหมวดก่อนหน้า
      if (currentSection > 0) {
        setCurrentSection(currentSection - 1);
        // ไปที่ข้อสุดท้ายของหมวดก่อนหน้า
        setCurrentQ(examData[currentSection - 1].questions.length - 1);
        setShowSectionIntro(false); // ไม่ต้องโชว์ Intro ตอนถอยกลับ
      } else {
        // ถอยไปหน้าแรกสุด (กรอกเกรด)
        setStep(1);
      }
    }
  };

  // ฟังก์ชันส่งข้อมูลไป Backend
  const submitData = async () => {
    setLoading(true);
    try {
      console.log("Sending data to backend...", { grades, answers: allAnswers });
      
      // เชื่อมต่อ Backend ที่ Port 8000
      const res = await axios.post('http://localhost:8000/api/predict/', {
        grades: grades,
        answers: allAnswers
      });
      
      setResults(res.data);
      setStep(3);
    } catch (err) {
      console.error(err);
      alert("เชื่อมต่อ Backend ไม่ได้! กรุณาเช็คว่า:\n1. Docker Backend รันอยู่ (สีเขียว)\n2. ไฟล์ settings.py อนุญาต CORS แล้ว");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 mbti-container">
      <div className="text-center mb-4">
        <h1 className="fw-bold text-primary">🎓 ระบบแนะนำสาขาเรียน</h1>
      </div>

      <div className="card shadow-lg border-0" style={{borderRadius: '20px', minHeight: '550px'}}>
        <div className="card-body p-4 p-md-5 d-flex flex-column justify-content-center">
          
          {/* STEP 1: กรอกเกรด */}
          {step === 1 && (
            <div className="animate__animated animate__fadeIn">
              <h3 className="mb-4 text-center fw-bold">📝 ส่วนที่ 1: เกรดเฉลี่ยสะสม (GPA)</h3>
              <div className="row g-4 justify-content-center">
                {Object.keys(grades).map((sub) => (
                  <div key={sub} className="col-md-4">
                    <label className="form-label text-uppercase fw-bold text-muted">{sub}</label>
                    <input type="number" step="0.1" max="4.0" className="form-control form-control-lg text-center" 
                      name={sub} value={grades[sub]} onChange={handleGradeChange} 
                      style={{borderRadius: '15px', border: '2px solid #eef2f5'}} />
                  </div>
                ))}
              </div>
              <div className="text-center mt-5">
                <button className="btn btn-primary btn-lg px-5 rounded-pill shadow-sm" onClick={() => setStep(2)}>
                  เริ่มทำข้อสอบ 👉
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ทำข้อสอบ */}
          {step === 2 && (
            <div className="w-100">
              
              <div className="progress mb-4" style={{height: '8px', borderRadius: '4px', backgroundColor: '#e9ecef'}}>
                <div className="progress-bar bg-info" role="progressbar" style={{width: `${progress}%`, transition: 'width 0.3s'}}></div>
              </div>

              {/* หน้าคั่นหมวด (Section Intro) */}
              {showSectionIntro ? (
                <div className="text-center animate__animated animate__fadeInUp py-5">
                  <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fs-6 mb-3">
                    หมวดที่ {currentSection + 1} / {examData.length}
                  </span>
                  <h2 className="fw-bold display-5 mb-3">{examData[currentSection].title}</h2>
                  <p className="lead text-muted mb-5">{examData[currentSection].desc}</p>
                  <button className="btn btn-primary btn-lg px-5 rounded-pill shadow" 
                    onClick={() => setShowSectionIntro(false)}>
                    เริ่มทำหมวดนี้ 🚀
                  </button>
                </div>
              ) : (
                /* หน้าคำถาม */
                <div className="text-center animate__animated animate__fadeIn">
                  <div className="d-flex justify-content-between text-muted small mb-3 px-md-5">
                    <span>{examData[currentSection].title}</span>
                    <span>ข้อ {currentQ + 1} / {examData[currentSection].questions.length}</span>
                  </div>

                  <div className="question-card py-4 mb-4">
                    <h3 className="fw-bold mb-5" style={{lineHeight: '1.6', fontSize: '1.6rem'}}>
                      {examData[currentSection].questions[currentQ]}
                    </h3>
                    
                    {/* ตัวเลือก Bubble Scale */}
                    <div className="scale-container justify-content-center">
                      <span className="scale-label label-disagree d-none d-md-block me-3">ไม่จริง</span>
                      <div className="bubble-group gap-3">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <div 
                            key={score}
                            className={`bubble bubble-${score} ${allAnswers[globalIndex] === score ? 'active' : ''}`} 
                            onClick={() => handleAnswerSelect(score)}
                          ></div>
                        ))}
                      </div>
                      <span className="scale-label label-agree d-none d-md-block ms-3">จริงที่สุด</span>
                    </div>
                  </div>

                  {/* ปุ่มควบคุม (Navigation Buttons) */}
                  <div className="d-flex justify-content-between mt-4 px-md-5">
                    <button className="btn btn-outline-secondary rounded-pill px-4" onClick={handleBack}>
                      ← ย้อนกลับ
                    </button>
                    
                    <button className="btn btn-primary rounded-pill px-5 shadow" onClick={handleNext}>
                      {currentSection === examData.length - 1 && currentQ === examData[currentSection].questions.length - 1 
                        ? (loading ? 'กำลังประมวลผล...' : 'ส่งคำตอบ ✅') 
                        : 'ถัดไป →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: ผลลัพธ์แบบใหม่ */}
          {step === 3 && (
            <div className="text-center animate__animated animate__zoomIn">
              <h2 className="mb-4 fw-bold text-dark">✨ ผลการวิเคราะห์ความเหมาะสม</h2>
              
              <div className="row justify-content-center">
                {results.map((item, index) => (
                  <div key={index} className="col-lg-10 mb-4">
                    <div className={`card h-100 border-0 shadow-sm ${index === 0 ? 'border border-2 border-' + item.color : ''}`}>
                      <div className="card-body p-4 text-start">
                        
                        {/* หัวข้อสาขาและอันดับ */}
                        <div className="d-flex align-items-center mb-3">
                          <div className={`me-3 rounded-circle bg-${item.color} text-white d-flex justify-content-center align-items-center`} 
                               style={{width: '50px', height: '50px', fontSize: '1.5rem', fontWeight: 'bold'}}>
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="fw-bold mb-0 text-dark">{item.major}</h4>
                            <span className={`badge bg-${item.color} mt-1`}>
                              {item.label}
                            </span>
                          </div>
                        </div>

                        {/* แสดงคะแนนเฉลี่ยแบบ Progress Bar */}
                        <div className="mb-3">
                          <div className="d-flex justify-content-between text-muted small mb-1">
                            <span>ความเหมาะสมเฉลี่ย</span>
                            <span className="fw-bold">{item.average} / 5.00</span>
                          </div>
                          <div className="progress" style={{height: '10px', borderRadius: '5px'}}>
                            <div 
                              className={`progress-bar bg-${item.color}`} 
                              role="progressbar" 
                              style={{width: `${(item.average / 5) * 100}%`}}
                            ></div>
                          </div>
                        </div>

                        {/* คำอธิบาย */}
                        <div className="bg-light p-3 rounded" style={{fontSize: '0.9rem'}}>
                          <strong>💡 ทำไมถึงแนะนำ: </strong> {item.reason}
                        </div>

                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-center gap-3 mt-4">
                <button className="btn btn-outline-secondary rounded-pill px-4" 
                  onClick={() => window.location.reload()}>
                  🔄 เริ่มใหม่
                </button>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => window.print()}>
                  🖨️ พิมพ์ผลลัพธ์
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;