import React, { useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  CardText,
  Badge,
  Spinner,
} from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { fetchGeneralContentVideos } from "../../redux/contentSlice";
import { BASE_URL } from "../../apis/endpoints";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

const GeneralContentVideos = () => {
  const { id: categoryId } = useParams();
  const dispatch = useDispatch();

  // ✅ Get studentId from auth slice
  const { userData } = useSelector((state) => state.auth);
  const studentId = userData?.student_id;

  // ✅ Use correct slice name
  const { loading, videos, error } = useSelector((state) => state.content);

  useEffect(() => {
    if (studentId && categoryId) {
      dispatch(fetchGeneralContentVideos({ studentId, generalContentId: categoryId }));
    } else {
      toast.error("Missing student or category ID");
    }
  }, [dispatch, studentId, categoryId]);
console.log("studentId:", studentId, "categoryId:", categoryId);

  if (loading)
    return (
      <div className="text-center my-5">
        <Spinner color="primary" />
        <p className="mt-2">Loading videos...</p>
      </div>
    );

  if (error)
    return (
      <div className="text-center text-danger my-5">
        <h5>Failed to load videos 😢</h5>
        <p>{error}</p>
      </div>
    );

  if (!videos?.length)
    return (
      <div className="text-center my-5 text-muted">
        <h5>No videos found in this category.</h5>
      </div>
    );

  return (
    <Container className="mt-4">
      <Row>
        {videos.map((video, idx) => (
          <Col key={idx} md="4" sm="6" className="mb-4">
            <Card className="h-100 shadow-sm hover-scale">
              <div className="video-thumbnail position-relative">
                <video
                  src={`${BASE_URL}${video.video_path}`}
                  controls
                  preload="metadata"
                  style={{ width: "100%", borderRadius: "6px" }}
                />
                {video.completed && (
                  <Badge color="success" className="position-absolute top-0 end-0 m-2">
                    Completed
                  </Badge>
                )}
              </div>
              <CardBody>
                <CardTitle tag="h5">{video.title || "Untitled Video"}</CardTitle>
                <CardText className="text-muted">
                  {video.description || "No description available."}
                </CardText>
                {video.duration && (
                  <Badge color="info" pill>
                    {video.duration}
                  </Badge>
                )}
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default GeneralContentVideos;
