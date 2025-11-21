import React, { Fragment, useEffect, useState } from "react";
import {
  Row, Col, Card, CardBody, CardTitle, CardText,
  Button, Badge, Input, Spinner
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchSubjects } from "../../redux/contentSlice";
import { BASE_URL } from "../../apis/endpoints";

// utils
// const clampPercent = (n) => Math.max(0, Math.min(100, Math.floor(Number(n) || 0)));
// const parseDuration = (duration) => {
//   if (!duration) return 0;
//   if (typeof duration === "number") return duration;
//   const parts = duration.split(":").map(Number);
//   if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
//   if (parts.length === 2) return parts[0] * 60 + parts[1];
//   return Number(parts[0]) || 0;
// };
// const getVideoKey = (subjectId, chapterId, subchapterId) =>
//   `${subjectId}-${chapterId}-${subchapterId}`;

const Subjects = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const content = useSelector((state) => state.content);
  const { userData } = useSelector((state) => state.auth);

  const studentId = userData?.student_id;
  const classId = userData?.class_id;

  const subjects = Array.isArray(content?.data) ? content.data : [];
  const { videos, videoProgress, videoMeta, loading, error } = content;

  const [selectedSubject, setSelectedSubject] = useState("All Courses");

  useEffect(() => {
    if (studentId && classId) {
      dispatch(fetchSubjects({ studentId, classId }));
    }
  }, [dispatch, studentId, classId]);

  const handleCardClick = (subject) => {
    navigate(`/coursedetails/${subject.id}`, { state: { subject } });
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/placeholder.jpg";
    if (imagePath.startsWith("http")) return imagePath;
    return `${BASE_URL.replace(/\/+$/, "")}${imagePath}`;
  };

  const getEmoji = (name) => {
    switch (name) {
      case "Mathematics": return "🧮";
      case "Physical Science": return "🔬";
      case "Biological Science": return "🧫";
      case "English": return "📘";
      case "Hindi": return "✍";
      case "Telugu": return "📖";
      case "History": return "📜";
      case "Geography": return "🌍";
      case "Political Life": return "🏛️";
      default: return "📚";
    }
  };

  const filteredSubjects = selectedSubject === "All Courses"
    ? subjects
    : subjects.filter(subj => subj.name === selectedSubject);

  /* ---------- FIXED PROGRESS ---------- */
const getSubjectProgress = (subjectId) => {
  const keys = Object.keys(videoProgress).filter(key => key.startsWith(`${subjectId}-`));
  if (!keys.length) return 0;

  let weightedSum = 0;
  let totalDur = 0;

  keys.forEach(key => {
    const pct = videoProgress[key] || 0;
    const dur = videoMeta[key]?.duration || 0;
    if (dur > 0) {
      weightedSum += (pct / 100) * dur;
      totalDur += dur;
    }
  });

  return totalDur > 0 ? Math.floor((weightedSum / totalDur) * 100) : 0;
};


  if (loading) return <div className="text-center mt-5"><Spinner color="primary" /></div>;
  if (error) return <p className="text-center text-danger">{error}</p>;

  return (
    <Fragment>
      <div className="p-4 rounded shadow-sm">
        <Row className="align-items-center mb-4">
          <Col md="6">
            <h4 className="fw-bold">Subjects</h4>
            <p className="text-muted mb-0">
              Total {filteredSubjects.length} subjects available
            </p>
          </Col>
          <Col md="6" className="d-flex justify-content-end align-items-center">
            <Input
              type="select"
              className="me-3"
              style={{ width: "180px" }}
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option>All Courses</option>
              {subjects.map((s) => (
                <option key={s.id}>{s.name}</option>
              ))}
            </Input>
          </Col>
        </Row>

        <Row>
          {filteredSubjects.length > 0 ? (
            filteredSubjects.map((subj) => (
              <Col md="4" sm="6" xs="12" className="mb-4 d-flex" key={subj.id}>
                <Card
                  className="shadow-lg border-0 w-100 d-flex flex-column"
                  style={{ cursor: "pointer", borderRadius: "20px", minHeight: "400px" }}
                  onClick={() => handleCardClick(subj)}
                >
                  <img
                    src={getImageUrl(subj.image)}
                    alt={subj.name}
                    width="100%"
                    height="180"
                    style={{
                      borderTopLeftRadius: "20px",
                      borderTopRightRadius: "20px",
                      objectFit: "cover",
                    }}
                  />
                  <CardBody className="d-flex flex-column flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <Badge color="primary" pill>
                        {subj.content || "General"}
                      </Badge>
                      <small className="text-muted">{subj.class_name}</small>
                    </div>

                    <CardTitle tag="h5" className="fw-bold">
                      {getEmoji(subj.name)} {subj.name}
                    </CardTitle>

                    <CardText className="text-muted mb-2 flex-grow-1" style={{ fontSize: "0.9rem" }}>
                      {subj.content || "No description available"}
                    </CardText>

                    <div className="mb-2">
                      <div
                        style={{
                          background: "#e6e6fa",
                          borderRadius: "10px",
                          height: "8px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${getSubjectProgress(subj.id)}%`,
                            background: subj.color || "#4f46e5",
                            height: "100%",
                          }}
                        ></div>
                      </div>
                      <small className="text-muted">
                        {getSubjectProgress(subj.id)}% Complete
                      </small>
                    </div>

                    <div className="d-flex justify-content-between mt-auto">
                      <Button
                        size="sm"
                        style={{
                          borderRadius: "20px",
                          fontWeight: "600",
                          background: "linear-gradient(45deg, #ff6a00, #ffcc70)",
                          border: "none",
                          color: "#fff",
                          boxShadow: "0 3px 6px rgba(0,0,0,0.2)",
                        }}
                      >
                        👀 Review
                      </Button>

                      <Button
                        size="sm"
                        style={{
                          borderRadius: "20px",
                          fontWeight: "600",
                          background: "linear-gradient(45deg, #00c6ff, #0072ff)",
                          border: "none",
                          color: "#fff",
                          boxShadow: "0 3px 6px rgba(0,0,0,0.2)",
                        }}
                      >
                        ▶ {getSubjectProgress(subj.id) > 0 ? "Continue" : "Start"}
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            ))
          ) : (
            <Col>
              <p className="text-center text-muted">No subjects available</p>
            </Col>
          )}
        </Row>
      </div>
    </Fragment>
  );
};

export default Subjects;
