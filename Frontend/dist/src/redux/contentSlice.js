import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@src/apis/api";
import API_ENDPOINTS from "@src/apis/endpoints";
import toast from "react-hot-toast";

/* ---------------------- UTILITIES ---------------------- */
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
  return [h, m, s].map((v) => v.toString().padStart(2, "0")).join(":");
};

const clampPercent = (n) => Math.max(0, Math.min(100, Math.floor(Number(n) || 0)));
const getVideoKey = (subjectId, chapterId, subchapterId) =>
  `${subjectId}-${chapterId}-${subchapterId}`;

/* ---------------------- THUNKS ---------------------- */

// Fetch content
export const fetchContentData = createAsyncThunk(
  "content/fetchContentData",
  async ({ studentId, classId }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        API_ENDPOINTS.COURSE_MANAGEMENT.MAIN_CONTENT(studentId, classId)
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch content data");
    }
  }
);

// Fetch subjects
export const fetchSubjects = createAsyncThunk(
  "content/fetchSubjects",
  async ({ studentId, classId }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        API_ENDPOINTS.COURSE_MANAGEMENT.SUBJECT_LIST(studentId, classId)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch subjects");
    }
  }
);

export const fetchSubjectVideos = createAsyncThunk(
  "content/fetchSubjectVideos",
  async ({ studentId, classId, subjectId }, { rejectWithValue }) => {
    try {
      const res = await api.get(
        API_ENDPOINTS.COURSE_MANAGEMENT.SUBJECT_VIDEOS(studentId, classId, subjectId)
      );
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch subject videos");
    }
  }
);

export const fetchGeneralContentVideos = createAsyncThunk(
  "generalContent/fetchGeneralContentVideos",
  async ({ studentId, generalContentId }, { rejectWithValue }) => {
    try {
      const res = await api.get(
        API_ENDPOINTS.COURSE_MANAGEMENT.GENERAL_VIDEOS(studentId, generalContentId)
      );
         console.log("General videos API response:", res.data);
      return res.data.data.videos || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch general videos");
    }
  }
);

// export const trackVideoProgress = createAsyncThunk(
//   "content/trackVideoProgress",
//   async ({ studentId, classId, subjectId, subchapterId, watchedDurationSeconds, completed }, { rejectWithValue }) => {
//     try {
//       const payload = {
//         subchapter_id: subchapterId,
//         watched_duration: secondsToHMS(watchedDurationSeconds), // backend expects HH:MM:SS
//         completed,
//       };

//       const res = await api.post(
//         API_ENDPOINTS.COURSE_MANAGEMENT.VIDEOS_TRACKING(studentId, classId),
//         payload
//       );

//       return { subjectId, subchapterId, watchedDurationSeconds, completed };
//     } catch (error) {
//       toast.error("Failed to track progress");
//       return rejectWithValue(error.response?.data || error.message);
//     }
//   }
// );


// Track video progress immediately
export const trackVideoProgress = createAsyncThunk(
  "content/trackVideoProgress",
  async ({ studentId, classId, subjectId, subchapterId, watched_seconds, completed }, { rejectWithValue }) => {
    try {
      const payload = { subchapter_id: subchapterId, watched_seconds, completed };
      const res = await api.post(API_ENDPOINTS.COURSE_MANAGEMENT.VIDEOS_TRACKING(studentId, classId), payload);
      return { subjectId, subchapterId, watched_seconds, completed };
    } catch (error) {
      toast.error("Failed to track progress");
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


/* ---------------------- SLICE ---------------------- */

const initialState = {
  loading: false,
  error: null,
  data: null,
  videos: [],
  videoProgress: JSON.parse(localStorage.getItem("videoProgress") || "{}"),
  videoMeta: JSON.parse(localStorage.getItem("videoMeta") || "{}"),
  // videoProgress: {},
  // videoMeta: {},
};

const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    // setVideoProgressLocally: (state, action) => {
    //   const { subjectId, chapterId, subchapterId, watchedDuration = 0, completed = false, duration = 0, is_favourite = false } = action.payload;
    //   const key = getVideoKey(subjectId, chapterId, subchapterId);
    //    console.log("Setting video locally:", { key, watchedDuration, duration, completed });
    //   state.videoProgress[key] = duration > 0 ? clampPercent((watchedDuration / duration) * 100) : completed ? 100 : 0;
    //   state.videoMeta[key] = { watchedDuration, completed, duration, is_favourite };
    //   localStorage.setItem("videoProgress", JSON.stringify(state.videoProgress));
    //   localStorage.setItem("videoMeta", JSON.stringify(state.videoMeta));
    // },
    setVideoProgressLocally: (state, action) => {
  const {
    subjectId,
    chapterId,
    subchapterId,
    watchedDuration = 0,
    completed = false,
    duration = 0,
    is_favourite = false,
  } = action.payload;

  const key = getVideoKey(subjectId, chapterId, subchapterId);
  const existingPercent = state.videoProgress[key] || 0;

  // Compute new percentage
  const newPercent = duration > 0 ? clampPercent((watchedDuration / duration) * 100) : completed ? 100 : 0;

  // Only update if new percent is greater than existing
  const finalPercent = Math.max(existingPercent, newPercent);

  state.videoProgress[key] = finalPercent;
  state.videoMeta[key] = {
    watchedDuration: Math.max(state.videoMeta[key]?.watchedDuration || 0, watchedDuration),
    completed: state.videoMeta[key]?.completed || completed || finalPercent === 100,
    duration,
    is_favourite,
  };

  localStorage.setItem("videoProgress", JSON.stringify(state.videoProgress));
  localStorage.setItem("videoMeta", JSON.stringify(state.videoMeta));
},

  },
  extraReducers: (builder) => {
    builder
     /* Content Data */
      .addCase(fetchContentData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchContentData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(fetchContentData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })

      /* Subjects */
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
 .addCase(fetchSubjectVideos.pending, (state) => { state.loading = true; state.error = null; })
      // .addCase(fetchSubjectVideos.fulfilled, (state, action) => {
      //   state.loading = false;
      //   state.videos = action.payload;

      //   // const subjectId = action.meta.arg.subjectId;
      //   action.payload.forEach((chapter) => {
      //     chapter.subchapters.forEach((sub) => {
      //       const key = getVideoKey(subjectId, chapter.chapter_id, sub.id);
      //       const duration = parseDuration(sub.video_duration);
      //       const localMeta = state.videoMeta[key] || {};
      //       const watchedBackend = parseDuration(sub.watched_duration);
      //       const watched = Math.max(localMeta.watchedDuration || 0, watchedBackend);

      //       state.videoMeta[key] = {
      //         watchedDuration: watched,
      //         completed: watched >= duration || sub.completed,
      //         duration,
      //         is_favourite: localMeta.is_favourite || sub.is_favourate || false,
      //       };
      //       state.videoProgress[key] = duration > 0 ? clampPercent((watched / duration) * 100) : 0;
      //     });
      //   });

      //   localStorage.setItem("videoProgress", JSON.stringify(state.videoProgress));
      //   localStorage.setItem("videoMeta", JSON.stringify(state.videoMeta));
      // })
      .addCase(fetchSubjectVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.videos = action.payload;

        action.payload.forEach((chapter) => {
          chapter.subchapters.forEach((sub) => {
            const key = getVideoKey(chapter.subject_id, chapter.chapter_id, sub.id);
            const duration = parseDuration(sub.video_duration);
            const watchedBackend = parseDuration(sub.watched_duration);
            const existingMeta = state.videoMeta[key] || {};
            const watched = Math.max(existingMeta.watchedDuration || 0, watchedBackend);

            state.videoMeta[key] = {
              watchedDuration: watched,
              completed: watched >= duration || sub.completed,
              duration,
              is_favourite: existingMeta.is_favourite || sub.is_favourate || false,
            };
            state.videoProgress[key] = duration > 0 ? clampPercent((watched / duration) * 100) : 0;
          });
        });

        localStorage.setItem("videoProgress", JSON.stringify(state.videoProgress));
        localStorage.setItem("videoMeta", JSON.stringify(state.videoMeta));
      })
      .addCase(fetchSubjectVideos.rejected, (state, action) => { state.loading = false; state.error = action.payload; toast.error(action.payload); })
  
      .addCase(fetchGeneralContentVideos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGeneralContentVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.videos = action.payload;
      })
      .addCase(fetchGeneralContentVideos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
// .addCase(trackVideoProgress.fulfilled, (state, action) => {
//   const { subchapter: subchapterId, watched_duration, completed } = action.payload;

//   // Find the subchapter in your state
//   const video = state.videos
//     .flatMap(ch => ch.subchapters)
//     .find(sub => sub.id === subchapterId);

//   if (!video) return; // safety check

//   // Get chapterId and subjectId from frontend state
//   const chapterId = video.parentChapterId || 0;
//   const subjectId = video.subjectId || 0; // make sure your subchapter has subjectId

//   const key = getVideoKey(subjectId, chapterId, subchapterId);

//   // Convert durations from "0:00:39" format to seconds
//   const duration = state.videoMeta[key]?.duration || parseDuration(video.video_duration);
//   const watchedSeconds = parseDuration(watched_duration);

//   state.videoMeta[key] = {
//     ...state.videoMeta[key],
//     watchedDuration: watchedSeconds,
//     completed: completed || watchedSeconds >= duration,
//     is_favourite: state.videoMeta[key]?.is_favourite || false,
//     duration,
//   };

//   state.videoProgress[key] = clampPercent((watchedSeconds / duration) * 100);

//   // Save to localStorage
//   localStorage.setItem("videoProgress", JSON.stringify(state.videoProgress));
//   localStorage.setItem("videoMeta", JSON.stringify(state.videoMeta));

//   console.log("trackVideoProgress.fulfilled:", { key, watchedSeconds, duration, completed });
// })
.addCase(trackVideoProgress.fulfilled, (state, action) => {
  const { subjectId, subchapterId, watched_seconds, completed } = action.payload;

  const video = state.videos
    .flatMap(ch => ch.subchapters)
    .find(sub => sub.id === subchapterId);

  if (!video) return;

  const chapterId = video.parentChapterId || 0;
  const key = getVideoKey(subjectId, chapterId, subchapterId);

  const duration = state.videoMeta[key]?.duration || parseDuration(video.video_duration);
  const watchedSeconds = watched_seconds; // ✅ Correct field

  state.videoMeta[key] = {
    ...state.videoMeta[key],
    watchedDuration: watchedSeconds,
    completed: completed || watchedSeconds >= duration,
    is_favourite: state.videoMeta[key]?.is_favourite || false,
    duration,
  };

  state.videoProgress[key] = clampPercent((watchedSeconds / duration) * 100);

  localStorage.setItem("videoProgress", JSON.stringify(state.videoProgress));
  localStorage.setItem("videoMeta", JSON.stringify(state.videoMeta));

  console.log("✅ trackVideoProgress.fulfilled:", { key, watchedSeconds, duration, completed });
})

      .addCase(trackVideoProgress.rejected, (state, action) => { toast.error(action.payload); });

  },
});

export const { setVideoProgressLocally } = contentSlice.actions;
export default contentSlice.reducer;
