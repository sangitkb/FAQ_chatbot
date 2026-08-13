const sampleFaqs = [
  // Admissions
  {
    category: "Admissions",
    question: "What are the eligibility criteria for B.Tech admissions at CampusQuery College?",
    answer: "Candidates must have passed 10+2 with Physics, Chemistry, and Mathematics with a minimum of 60% aggregate marks (55% for reserved categories) and qualify in the state/national entrance examination."
  },
  {
    category: "Admissions",
    question: "What is the application deadline for undergraduate programs?",
    answer: "The priority application deadline for UG admissions is June 30th every year. Late applications are accepted with a nominal late fee until July 15th subject to seat availability."
  },
  {
    category: "Admissions",
    question: "What documents are required during admission counseling?",
    answer: "Required documents include 10th & 12th mark sheets, Transfer Certificate (TC), Migration Certificate, Entrance exam scorecard, Category/Caste certificate (if applicable), Aadhaar card, and 4 passport-size photographs."
  },
  {
    category: "Admissions",
    question: "Is there a direct admission management quota available?",
    answer: "Yes, 15% of total seats are reserved under Management/NRI quota. Direct admissions are offered based on 10+2 merit score. Interested candidates can contact the Admissions Desk at admissions@campusquery.edu."
  },
  {
    category: "Admissions",
    question: "Can I transfer my admission from another college in the second year?",
    answer: "Lateral entry / transfer admissions into the 2nd year (3rd semester) are permitted subject to university equivalence criteria, credit transfer evaluation, and availability of seats in the target branch."
  },

  // Fees & Scholarships
  {
    category: "Fees",
    question: "What is the annual tuition fee for B.Tech programs?",
    answer: "The annual tuition fee for B.Tech is $3,500 (or INR 1,20,000) per year, payable in two semester installments. Caution deposit and exam fees are charged separately."
  },
  {
    category: "Fees",
    question: "What are the accepted payment modes for fee submission?",
    answer: "Fees can be paid online via Net Banking, Credit/Debit Cards, UPI through the Student Portal, or via Demand Draft (DD) drawn in favor of 'CampusQuery Educational Trust' payable at College Branch."
  },
  {
    category: "Fees",
    question: "What are the consequences of late fee payment?",
    answer: "A fine of $5 (INR 200) per day is levied for payments made after the published due date. Delay beyond 30 days may result in temporary suspension of LMS and library access."
  },
  {
    category: "Fees",
    question: "Does the college offer merit scholarships to students?",
    answer: "Yes! Merit scholarships up to 50% tuition waiver are awarded to students scoring above 90% in 10+2 or top 500 ranks in entrance exams. Need-based financial aid is also available."
  },
  {
    category: "Fees",
    question: "What is the refund policy if I withdraw my admission?",
    answer: "Full tuition refund (minus $20 processing fee) is issued if requested 15 days before classes commence. 80% refund up to 7 days after commencement, after which only security deposit is refundable."
  },

  // Hostel & Campus Facilities
  {
    category: "Hostel",
    question: "What are the hostel room sharing options and fee structure?",
    answer: "Hostel accommodation offers Single, Double, and Triple sharing rooms (AC & Non-AC). Fees range from $1,000 to $1,800 per academic year including mess, Wi-Fi, and laundry facilities."
  },
  {
    category: "Hostel",
    question: "What are the curfew and in-out timings for hostel residents?",
    answer: "Students must return to the hostel by 9:30 PM on weekdays and 10:00 PM on weekends. Out-pass permission from the Warden via the College App is mandatory for overnight stay outside."
  },
  {
    category: "Hostel",
    question: "Is high-speed Wi-Fi available in student hostels?",
    answer: "Yes, 24/7 high-speed Wi-Fi with 100 Mbps bandwidth limit per student is available across all hostel blocks and campus common areas."
  },
  {
    category: "Hostel",
    question: "What items are prohibited inside hostel rooms?",
    answer: "Electric kettles, heaters, induction stoves, iron boxes, alcohol, tobacco, weapons, and unauthorized pets are strictly prohibited inside hostel premises."
  },
  {
    category: "Hostel",
    question: "What medical facilities are available on campus?",
    answer: "A 24/7 Medical Health Center with a resident doctor and nurse is located near Hostel Block B. An emergency ambulance service is available on call for hospital transfers."
  },

  // Exams & Academics
  {
    category: "Exams",
    question: "What is the minimum attendance requirement to appear for semester exams?",
    answer: "Students must maintain a minimum of 75% attendance in each course. Medical condonation up to 10% may be granted by the Dean of Academic Affairs upon valid medical certificate submission."
  },
  {
    category: "Exams",
    question: "How is the grading and CGPA calculated?",
    answer: "Grades follow a 10-point scale (O=10, A+=9, A=8, B+=7, B=6, C=5, F=0). Cumulative Grade Point Average (CGPA) is calculated based on course credits and grade points earned."
  },
  {
    category: "Exams",
    question: "What is the process for re-evaluation or re-totalling of exam answer scripts?",
    answer: "Students can apply for answer script photocopy or re-evaluation within 7 days of result declaration through the Student Portal by paying a nominal fee of $10 per paper."
  },
  {
    category: "Exams",
    question: "When are supplementary / backlog examinations conducted?",
    answer: "Supplementary exams are held twice a year: in July after odd semester results, and in December after even semester results."
  },

  // Library & IT
  {
    category: "Library",
    question: "What are the library opening hours?",
    answer: "The Central Library is open from 8:00 AM to 10:00 PM on weekdays, and 9:00 AM to 5:00 PM on weekends/holidays. During semester exams, extended hours up to 12:00 AM Midnight apply."
  },
  {
    category: "Library",
    question: "How many books can a student borrow and for how long?",
    answer: "Undergraduate students can borrow up to 4 books for 14 days. Postgraduates and research scholars can borrow up to 6 books for 30 days."
  },
  {
    category: "Library",
    question: "How can I access IEEE and online journal databases off-campus?",
    answer: "Students can access IEEE, Springer, and ScienceDirect remote portal using their official campus email ID credentials via the EZproxy remote library login page."
  },

  // Placements & Internship
  {
    category: "Placements",
    question: "Does CampusQuery have a Training & Placement Cell?",
    answer: "Yes, the Career Development & Placement Cell (CDPC) provides aptitude training, resume building, mock interviews, and coordinates campus recruitment drives with 200+ partner companies."
  },
  {
    category: "Placements",
    question: "When do campus placement drives start for final year students?",
    answer: "Placement drives commence at the start of the 7th semester (August) for B.Tech students. Pre-placement offers (PPO) from summer internships are evaluated prior to main drives."
  }
];

module.exports = sampleFaqs;
