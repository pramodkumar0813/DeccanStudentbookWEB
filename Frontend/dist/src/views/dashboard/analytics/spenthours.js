// import React from "react";
// import { Clock, Activity, BookOpen, Calendar, TrendingUp, TrendingDown } from "react-feather";
// import Avatar from "@components/avatar"; // Assuming Avatar component handles user image

// // Reusable Stat Item
// const StatItem = ({ icon, color, label, value, unit = "" }) => (
//   <div className="d-flex align-items-center gap-2">
//     <Avatar color={`light-${color}`} icon={icon} />
//     <div>
//       {/* Label is now bold */}
//       <p className="mb-0 fw-bold">{label}</p>
//       <h6 className={`mb-0 text-${color}`}>
//         {value}
//         {unit}
//       </h6>
//     </div>
//   </div>
// );

// const DashboardStats = () => {
//   const userData = {
//     name: "Sai",
//     hoursSpent: 34,
//     testResults: 82,
//     coursesCompleted: 14,
//     totalTime: "231h 14m",
//     progress: 72,
//     weeklyHours: 12,
//     activeHours: 18,
//     avatarUrl: "/path/to/felecia-avatar.jpg", // Placeholder
//   };

//   return (
//     <div className="dashboard-container p-4">
//       {/* Welcome Section */}
//       <div className="welcome-section mb-4 d-flex align-items-center gap-3">
//         <div>
//           <h2 className="display-6 fw-bold mb-0">
//             Welcome, {userData.name} 👋🏻
//           </h2>
//           <p className="text-muted lead-sm">
//             Keep up the great work on your learning journey!
//           </p>
//         </div>
//       </div>

//       {/* Stats in horizontal row */}
//       <div className="stats-grid d-flex flex-wrap gap-5 justify-content-start">
//         <StatItem
//           icon={<Clock size={25} />}
//           color="primary"
//           label="Total Hours Spent"
//           value={userData.hoursSpent}
//           unit="h"
//         />
//         <StatItem
//           icon={<Activity size={25} />}
//           color="info"
//           label="Test Results"
//           value={userData.testResults}
//           unit="%"
//         />
//         <StatItem
//           icon={<BookOpen size={25} />}
//           color="warning"
//           label="Videos Completed"
//           value={userData.coursesCompleted}
//         />
//         <StatItem
//           icon={<Calendar size={25} />}
//           color="success"
//           label="Weekly Hours"
//           value={userData.weeklyHours}
//           unit="h"
//         />
//         <StatItem
//           icon={<TrendingUp size={25} />}
//           color="info"
//           label="Attend Assignments"
//           value={userData.activeHours}
//           unit="h"
//         />
//           <StatItem
//           icon={<TrendingDown size={25} />}
//           color="danger"
//           label="Pending Assignments"
//           value={userData.activeHours}
//           unit="h"
//         />
//       </div>
//     </div>
//   );
// };

// export default DashboardStats;
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Clock, Activity, BookOpen, Calendar, TrendingUp, TrendingDown } from "react-feather";
import { Spinner } from "reactstrap";
import Avatar from "@components/avatar";
import { fetchDashboard } from "../../../redux/dashboardSlice";

const StatItem = ({ icon, color, label, value, unit = "" }) => (
  <div className="d-flex align-items-center gap-2">
    <Avatar color={`light-${color}`} icon={icon} />
    <div>
      <p className="mb-0 fw-bold">{label}</p>
      <h6 className={`mb-0 text-${color}`}>
        {value}
        {unit}
      </h6>
    </div>
  </div>
);

const DashboardStats = () => {
  const dispatch = useDispatch();
  const { data, loading, error } = useSelector((state) => state.dashboard);
 const { userData } = useSelector((state) => state.auth);

  const studentId = userData?.student_id;
  const classId = userData?.class_id;

 useEffect(() => {
    if (studentId && classId) {
      dispatch(fetchDashboard({ studentId, classId }));
    }
  }, [dispatch, studentId, classId]);

  // if (loading) return <p>Loading dashboard...</p>;
   if (loading) return <Spinner color="primary" />;
  if (error) return <p className="text-danger">Error: {error}</p>;

  const stats = data?.stats || {};
  const user = data?.user || {};

  return (
    <div className="dashboard-container p-4">
      <div className="welcome-section mb-4 d-flex align-items-center gap-3">
        <div>
          <h2 className="display-6 fw-bold mb-0">Welcome, {user.name} 👋🏻</h2>
          <p className="text-muted lead-sm">
            Keep up the great work on your learning journey!
          </p>
        </div>
      </div>

      <div className="stats-grid d-flex flex-wrap gap-5 justify-content-start">
        <StatItem
          icon={<Clock size={25} />}
          color="primary"
          label="Total Hours Spent"
          value={stats.totalHours || "0:00:00"}
        />
        <StatItem
          icon={<Activity size={25} />}
          color="info"
          label="Average Score"
          value={stats.averageScore || 0}
          unit="%"
        />
        <StatItem
          icon={<BookOpen size={25} />}
          color="warning"
          label="Videos Completed"
          value={stats.videosCompleted || 0}
        />
        <StatItem
          icon={<Calendar size={25} />}
          color="success"
          label="Weekly Hours"
          value={stats.weeklyHours || "0:00:00"}
        />
        <StatItem
          icon={<TrendingUp size={25} />}
          color="info"
          label="Attended Assignments"
          value={stats.attendedAssignments || 0}
        />
        <StatItem
          icon={<TrendingDown size={25} />}
          color="danger"
          label="Pending Assignments"
          value={stats.pendingAssignments || 0}
        />
      </div>
    </div>
  );
};

export default DashboardStats;
