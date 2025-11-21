// import React from 'react';
// import { Container, Card, CardBody, CardHeader, Row, Col } from 'reactstrap';
// import ChartComponent from './barchart'; // Assuming you put the chart in its own file
// import LegendComponent from './LegendComponent'; // Assuming you put the legend in its own file

// // Make sure to register the Chart.js components if you're using it
// import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);


// const topicsData = [
//   { name: 'Engilsh', value: 35, color: '#6A5ACD' },
//   { name: 'Maths', value: 20, color: '#00CED1' },
//   { name: 'Science', value: 15, color: '#3CB371' },
//   { name: 'Social', value: 12, color: '#696969' },
//   { name: 'Telugu', value: 10, color: '#FF6347' },
//   { name: 'Yoga', value: 9, color: '#81d1dbff' },
//    { name: 'Sport', value: 9, color: '#d33c69ff' },
//     { name: 'Health', value: 9, color: '#79e2a5ff' },
// ];

// function App() {
//   return (
   
//       <Card>
//         <CardHeader className="h5">Topic you are interested in</CardHeader>
//         <CardBody>
//           <Row>
//             <Col md="6"> {/* This column for the chart */}
//               <div style={{ height: '300px' }}> {/* Give the chart a height */}
//                 <ChartComponent data={topicsData} />
//               </div>
//             </Col>
//             <Col md="6" className="d-flex align-items-center"> {/* This column for the legend */}
//               <LegendComponent data={topicsData} />
//             </Col>
//           </Row>
//         </CardBody>
//       </Card>
//   );
// }

// export default App;

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardBody, CardHeader, Row, Col, Alert } from "reactstrap";
import ChartComponent from "./barchart";
import LegendComponent from "./LegendComponent";
import { fetchTopicInterest } from "../../../redux/dashboardSlice";

const COLORS = [
  "#6A5ACD", "#00CED1", "#3CB371", "#696969", "#FF6347",
  "#81d1db", "#d33c69", "#79e2a5", "#f4b400", "#ff9800"
];

function TopicInterest() {
  const dispatch = useDispatch();
  const { topicInterest, loading, error } = useSelector((state) => state.dashboard);
   const { userData } = useSelector((state) => state.auth);
  
    const studentId = userData?.student_id;
    const classId = userData?.class_id;

  useEffect(() => {
    dispatch(fetchTopicInterest({ studentId, classId }));
  }, [dispatch, studentId, classId]);

  // if (loading) return <Spinner color="primary" />;
  if (error) return <Alert color="danger">{error}</Alert>;
  if (!topicInterest) return null;

  // Transform API subjects → chart data
  const chartData = topicInterest.map((item, index) => ({
    name: item.name,
    value: item.percentage,
    color: COLORS[index % COLORS.length], // cycle through colors
  }));

  return (
    <Card>
      <CardHeader className="h5">Topic you are interested in</CardHeader>
      <CardBody>
        <Row>
          <Col md="6">
            <div style={{ height: "300px" }}>
              <ChartComponent data={chartData} />
            </div>
          </Col>
          <Col md="6" className="d-flex align-items-center">
            <LegendComponent data={chartData} />
          </Col>
        </Row>
      </CardBody>
    </Card>
  );
}

export default TopicInterest;
