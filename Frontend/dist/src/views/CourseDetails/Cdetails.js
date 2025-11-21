import React, { useEffect, useState, useRef } from "react";
import { useSkin } from "@hooks/useSkin";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Container,
  Row,
  Col,
  Badge,
  Progress,
  ListGroup,
  ListGroupItem,
  UncontrolledCollapse,
  Spinner,
} from "reactstrap";
import classnames from "classnames";
import {
  fetchSubjectVideos,
  trackVideoProgress,
  setVideoProgressLocally,
} from "../../redux/contentSlice";
import "../../@core/scss/base/pages/cdetails.scss";

const clampPercent = (n) => Math.max(0, Math.min(100, Math.floor(Number(n) || 0)));
const parseDuration = (duration) => {
  if (!duration) return 0;
  if (typeof duration === "number") return duration;
  const parts = duration.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(parts[0]) || 0;
};
const secondsToHMS = (sec) => {
  sec = Number(sec) || 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map(v => v.toString().padStart(2, "0")).join(":");
};
const getVideoKey = (subjectId, chapterId, subchapterId) => `${subjectId}-${chapterId}-${subchapterId}`;

/* ------------------ Component ------------------ */
const Cdetails = () => {
  const { skin } = useSkin();
  const dispatch = useDispatch();
  const location = useLocation();
  const { userData } = useSelector((state) => state.auth);
  const { loading, videos, videoProgress, videoMeta } = useSelector((state) => state.content);

  const studentId = userData?.student_id;
  const classId = userData?.class_id;
  const subject = location.state?.subject;

  const [currentVideo, setCurrentVideo] = useState(null);
  const [currentSubchapter, setCurrentSubchapter] = useState(null);
  const [currentChapter, setCurrentChapter] = useState("");
  const [currentChapterId, setCurrentChapterId] = useState("");
  const videoRef = useRef(null);
  // const lastSentPercentage = useRef(0);
  const initialVideoSet = useRef(false);

  // const progressTimeout = useRef(null); 

  /* ---------------- FETCH VIDEOS ---------------- */
  useEffect(() => {
    if (subject && studentId && classId) {
      setCurrentVideo(null);
      setCurrentSubchapter(null);
      setCurrentChapter("");
      initialVideoSet.current = false;
      dispatch(fetchSubjectVideos({ studentId, classId, subjectId: subject.id }));
    }
  }, [subject, studentId, classId, dispatch]);
   // set first video
  useEffect(() => {
    if (!videos?.length || !subject?.id) return;
    const subjectChapters = videos.filter(ch => ch.subject_id === subject.id);
    if (!subjectChapters.length) return;

    if (!initialVideoSet.current) {
      const firstChapter = subjectChapters[0];
      const firstSub = firstChapter.subchapters[0];
console.log("Setting first video:", firstSub.video_name, firstChapter.chapter_name);
      setCurrentVideo(firstSub.video_url);
      setCurrentSubchapter(firstSub);
      setCurrentChapter(`${firstChapter.chapter_name} - ${firstSub.subchapter}`);
      setCurrentChapterId(firstChapter.chapter_id);

      const key = getVideoKey(subject.id, firstChapter.chapter_id, firstSub.id);
      const existingMeta = videoMeta[key] || {};
      // const pct = existingMeta.completed
      //   ? 100
      //   : clampPercent((existingMeta.watchedDuration / (existingMeta.duration || 1)) * 100);
  console.log("Existing videoMeta for first video:", existingMeta);
      dispatch(setVideoProgressLocally({
        subjectId: subject.id,
        chapterId: firstChapter.chapter_id,
        subchapterId: firstSub.id,
        watchedDuration: existingMeta.watchedDuration || 0,
        completed: existingMeta.completed || false,
        is_favourite: existingMeta.is_favourite || false,
        duration: existingMeta.duration || parseDuration(firstSub.video_duration),
      }));

      initialVideoSet.current = true;
    }
  }, [videos, videoMeta, subject?.id, dispatch]);



  // /* ---------------- SET FIRST VIDEO ---------------- */
  // useEffect(() => {
  //   if (!videos?.length || !subject?.id) return;
  //   const subjectChapters = videos.filter((ch) => ch.subject_id === subject.id);
  //   if (!subjectChapters.length) return;

  //   if (!initialVideoSet.current) {
  //     const firstChapter = subjectChapters[0];
  //     const firstSub = firstChapter.subchapters[0];

  //     setCurrentVideo(firstSub.video_url);
  //     setCurrentSubchapter(firstSub);
  //     setCurrentChapter(`${firstChapter.chapter_name} - ${firstSub.subchapter}`);
  //     setCurrentChapterId(firstChapter.chapter_id);

  //     const videoKey = getVideoKey(subject.id, firstChapter.chapter_id, firstSub.id);
  //     const existingMeta = videoMeta[videoKey] || {
  //       watchedDuration: 0,
  //       completed: false,
  //       is_favourite: firstSub.is_favourite || firstSub.is_favourate || false,
  //       duration: parseDuration(firstSub.video_duration),
  //     };

  //     const pct = existingMeta.completed
  //       ? 100
  //       : clampPercent((existingMeta.watchedDuration / (existingMeta.duration || 1)) * 100);

  //     dispatch(
  //       setVideoProgressLocally({
  //         subjectId: subject.id,
  //         chapterId: firstChapter.chapter_id,
  //         subchapterId: firstSub.id,
  //         watchedDuration: existingMeta.watchedDuration,
  //         completed: existingMeta.completed,
  //         is_favourite: existingMeta.is_favourite,
  //         duration: existingMeta.duration,
  //       })
  //     );

  //     lastSentPercentage.current = pct;
  //     initialVideoSet.current = true;
  //   }
  // }, [videos, videoMeta, subject?.id, dispatch]);

  /* ---------------- VIDEO METADATA ---------------- */
   const handleLoadedMetadata = () => {
    if (!videoRef.current || !currentVideo || !currentSubchapter) return;
 const videoEl = videoRef.current;
    const chapterId = currentChapterId || currentSubchapter.parentChapterId || 0;
    const key = getVideoKey(subject.id, chapterId, currentSubchapter.id);
    // const key = getVideoKey(subject.id, currentChapterId, currentSubchapter.id);
    const duration = Math.floor(videoRef.current.duration || 0);
    const lastDuration = Number(videoMeta[key]?.watchedDuration) || 0;
console.log("Updating video progress:", {
    key,
    watched_seconds: lastDuration, // <-- use lastDuration
    duration,
    currentSubchapter: currentSubchapter.video_name
});

    // if (lastDuration > 0 && duration > 0 && lastDuration < duration) {
    //   setTimeout(() => {
    //     videoRef.current.currentTime = Math.min(lastDuration, duration - 0.01);
    //   }, 50);
    // }
    if (lastDuration > 0 && duration > 0) {
  setTimeout(() => {
    // Prevent setting to exactly duration (causes video to end immediately)
    videoRef.current.currentTime = Math.min(lastDuration, duration - 0.05);
  }, 50);
}


    dispatch(
      setVideoProgressLocally({
        subjectId: subject.id,
        chapterId: currentChapterId,
        subchapterId: currentSubchapter.id,
        watchedDuration: lastDuration,
        completed: videoMeta[key]?.completed || false,
        is_favourite: videoMeta[key]?.is_favourite || false,
        duration,
      })
    );
  };

  /* ---------------- TIME UPDATE ---------------- */

// const handleVideoTimeUpdate = (e) => {
//   if (!currentSubchapter) return;

//   const watched_seconds = Math.floor(e.target.currentTime);

//   // Always use currentChapterId if available, otherwise fallback to subchapter's parentChapterId
//   const chapterId = currentChapterId || currentSubchapter.parentChapterId;
//   if (!chapterId) return; // safety check

//   const key = getVideoKey(subject.id, chapterId, currentSubchapter.id);

//   // Use the stored duration if exists, otherwise parse from subchapter
//   const duration = videoMeta[key]?.duration || parseDuration(currentSubchapter.video_duration);

//   // 1️⃣ Update local state first
//   dispatch(setVideoProgressLocally({
//     subjectId: subject.id,
//     chapterId,
//     subchapterId: currentSubchapter.id,
//     watchedDuration: watched_seconds,
//     completed: watched_seconds >= duration,
//     is_favourite: videoMeta[key]?.is_favourite || false,
//     duration,
//   }));

//   // 2️⃣ Update backend
//   dispatch(trackVideoProgress({
//     studentId,
//     classId,
//     subjectId: subject.id,
//     chapterId, // ✅ make sure this is consistent with key
//     subchapterId: currentSubchapter.id,
//     watched_seconds,
//     completed: watched_seconds >= duration,
//   }));
// };

const handleVideoTimeUpdate = (e) => {
  if (!currentSubchapter) return;

  const watched_seconds = Math.floor(e.target.currentTime);
  const chapterId = currentChapterId || currentSubchapter.parentChapterId;
  if (!chapterId) return;

  const key = getVideoKey(subject.id, chapterId, currentSubchapter.id);
  const duration = videoMeta[key]?.duration || parseDuration(currentSubchapter.video_duration);

  // Don't decrease progress if already 100%
  const existingPercent = videoProgress[key] || 0;
  const newPercent = clampPercent((watched_seconds / duration) * 100);
  const finalPercent = Math.max(existingPercent, newPercent);

  dispatch(setVideoProgressLocally({
    subjectId: subject.id,
    chapterId,
    subchapterId: currentSubchapter.id,
    watchedDuration: Math.max(videoMeta[key]?.watchedDuration || 0, watched_seconds),
    completed: videoMeta[key]?.completed || watched_seconds >= duration,
    is_favourite: videoMeta[key]?.is_favourite || false,
    duration,
  }));

  dispatch(trackVideoProgress({
    studentId,
    classId,
    subjectId: subject.id,
    chapterId,
    subchapterId: currentSubchapter.id,
    watched_seconds: Math.max(videoMeta[key]?.watchedDuration || 0, watched_seconds),
    completed: videoMeta[key]?.completed || watched_seconds >= duration,
  }));
};


  /* ---------------- SUBJECT PROGRESS ---------------- */
  const getSubjectProgress = () => {
    if (!videos?.length || !subject?.id) return 0;

    const subjectChapters = videos.filter((ch) => ch.subject_id === subject.id);
    const allSubchapters = subjectChapters.flatMap((ch) =>
      ch.subchapters.map((sub) => ({
        ...sub,
        parentChapterId: ch.chapter_id,
      }))
    );

    if (!allSubchapters.length) return 0;

    let weightedSum = 0;
    let totalDur = 0;

    allSubchapters.forEach((sub) => {
      const key = getVideoKey(subject.id, sub.parentChapterId, sub.id);
      const pct = Number(videoProgress[key]) || 0;
      const dur = Number(videoMeta[key]?.duration) || parseDuration(sub.video_duration) || 0;

      if (dur > 0) {
        weightedSum += (pct / 100) * dur;
        totalDur += dur;
      }
    });

    return totalDur > 0 ? Math.floor((weightedSum / totalDur) * 100) : 0;
  };

  if (!subject) return <p className="text-center mt-5">No course selected.</p>;
  if (loading || !videos)
    return (
      <div className="text-center mt-5">
        <Spinner color="primary" />
      </div>
    );

  return (
    <Container
      fluid
      className={classnames("cdetails-container py-4", { "dark-layout": skin === "dark" })}
      style={{ background: "linear-gradient(135deg, #ffecd2, #fcb69f, #a1c4fd, #c2e9fb)", minHeight: "100vh" }}
    >
      <Row>
        {/* Video Player */}
        <Col md="8" className="mb-4">
          <div className="p-3 rounded-4 shadow-lg" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
            {currentVideo && (
              <>
                <video
                  key={`${subject.id}-${currentVideo}`}
                  width="100%"
                  height="400"
                  controls
                  ref={videoRef}
                  style={{ borderRadius: "15px" }}
                  onTimeUpdate={handleVideoTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                >
                  <source src={currentVideo} type="video/mp4" />
                </video>

                <div className="mt-2">
                  {(() => {
                    const key = getVideoKey(subject.id, currentChapterId, currentSubchapter.id);
                    const meta = videoMeta[key] || {};
                    const watched = clampPercent(videoProgress[key] || 0);
                    const watchedSecs = meta.watchedDuration || 0;
                    const totalSecs = meta.duration || 1;

                    return (
                      <>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span>Progress: {watched}%</span>
                          <span>
                            {secondsToHMS(watchedSecs)} / {secondsToHMS(totalSecs)}
                          </span>
                        </div>
                        <Progress value={watched} color="info" style={{ height: "12px", borderRadius: "6px" }} />
                      </>
                    );
                  })()}
                </div>
              </>
            )}

            <h2 className="mt-3 text-primary fw-bold">🎓 {subject.name}</h2>
            <p className="text-muted">
              {subject.content} - {subject.class_name}
            </p>
            <Badge color="warning" pill>
              {subject.name}
            </Badge>
            <h5 className="mt-4 text-success fw-bold">📖 {currentChapter}</h5>
          </div>
        </Col>

        {/* Sidebar */}
        <Col md="4">
          <div className="p-3 rounded-4 shadow-lg" style={{ backgroundColor: "rgba(255,255,255,0.95)" }}>
            <h4 className="fw-bold text-primary">📚 Course Content</h4>
            <Progress
              value={getSubjectProgress()}
              className="mb-2"
              color="info"
              style={{ height: "15px", borderRadius: "10px" }}
            />
            <small className="fw-bold text-success">{getSubjectProgress()}% completed 🎯</small>

            <ListGroup className="mt-3">
              {videos
                .filter((ch) => ch.subject_id === subject.id)
                .map((chapter) => (
                  <div key={chapter.chapter_id} className="mb-2">
                    <ListGroupItem
                      id={`chapterToggle${chapter.chapter_id}`}
                      action
                      tag="button"
                      className="fw-bold rounded-2 my-1"
                      style={{ background: "#e0f7fa", color: "#0072ff" }}
                    >
                      📖 {chapter.chapter_name}
                    </ListGroupItem>
                    <UncontrolledCollapse toggler={`#chapterToggle${chapter.chapter_id}`}>
                      <ListGroup flush>
                        {chapter.subchapters.map((sub) => {
                          const key = getVideoKey(subject.id, chapter.chapter_id, sub.id);
                          // const watchedPercent = clampPercent(videoProgress[key] || 0);
                          // const watchedTime = videoMeta[key]?.watchedDuration || 0;
                          // const totalTime = videoMeta[key]?.duration || parseDuration(sub.video_duration);
// Get existing values from state
  const existingPercent = videoProgress[key] || 0;
  const watchedSecs = videoMeta[key]?.watchedDuration || 0;
  const totalSecs = videoMeta[key]?.duration || parseDuration(sub.video_duration);

  // Calculate new percent but never lower than existing
  const watchedPercent = Math.max(existingPercent, clampPercent((watchedSecs / totalSecs) * 100));

                          return (
                            // <ListGroupItem
                            //   key={sub.id}
                            //   className="ps-4 rounded-2 my-1"
                            //   action
                            //   tag="button"
                            //   style={{ background: "#f0f9ff", color: "#0072ff", fontWeight: "500" }}
                            //   onClick={() => {
                            //     setCurrentVideo(sub.video_url);
                            //     setCurrentSubchapter(sub);
                            //     setCurrentChapter(`${chapter.chapter_name} - ${sub.subchapter}`);
                            //     setCurrentChapterId(chapter.chapter_id);
                            //   }}
                            // >
                            //   🎬 {sub.video_name} ({sub.subchapter}) — {watchedPercent}%
                            //   <Progress
                            //     value={watchedPercent}
                            //     style={{ height: "6px", borderRadius: "3px" }}
                            //     color="info"
                            //     className="mt-1"
                            //   />
                            //   <small>
                            //     Watched: {secondsToHMS(watchedTime)} / {secondsToHMS(totalTime)}
                            //   </small>
                            // </ListGroupItem>
<ListGroupItem
  key={sub.id}
  className="rounded-2 my-1 d-flex align-items-center"
  action
  tag="button"
  style={{ background: "#f0f9ff", color: "#0072ff", fontWeight: "500" }}
  onClick={() => {
    setCurrentVideo(sub.video_url);
    setCurrentSubchapter(sub);
    setCurrentChapter(`${chapter.chapter_name} - ${sub.subchapter}`);
    setCurrentChapterId(chapter.chapter_id);
  }}
>
  {/* Left: Video Preview with progress */}
  <div style={{ flex: "0 0 120px", marginRight: "16px", position: "relative" }}>
    <video
      src={sub.video_url}
      width="120px"
      height="70px"
      style={{ borderRadius: "4px", objectFit: "cover" }}
      muted
      loop
      playsInline
      preload="metadata"
    />
    {/* Progress overlay */}
    <div
      style={{
        position: "absolute",
        bottom: "2px",
        left: "0px",
        right: "0px",
        height: "4px",
        top: "66px",
        borderRadius: "6px",
        backgroundColor: "#d0e4ff",
        overflow: "hidden",
        objectFit: "cover"
      }}
    >
      <div
        style={{
          width: `${watchedPercent}%`,
          height: "100%",
          backgroundColor: "red",
        }}
      />
    </div>
  </div>

  {/* Right: Text */}
  <div className="flex-grow-1 d-flex flex-column">
    <div className="d-flex justify-content-between align-items-center mb-1">
      <span>{sub.video_name} ({sub.subchapter}) — {watchedPercent}%</span>
    </div>
  </div>
</ListGroupItem>


                          );
                        })}
                      </ListGroup>
                    </UncontrolledCollapse>
                  </div>
                ))}
            </ListGroup>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Cdetails;
