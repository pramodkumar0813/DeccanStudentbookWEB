// src/redux/dashboardSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../apis/api";
import API_ENDPOINTS from "../apis/endpoints";

// Async thunk to fetch dashboard data
export const fetchDashboard = createAsyncThunk(
  "dashboard/fetchDashboard",
  async ({ studentId, classId }, thunkAPI) => {
    try {
      const url = API_ENDPOINTS.DASHBOARD.USER_CHART(studentId, classId);
      const response = await api.get(url);
      return response.data.data; // Extract only the "data" object
    } catch (error) {
      // Normalize error to string if API returns object
      const errMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Something went wrong";
      return thunkAPI.rejectWithValue(errMsg);
    }
  }
);
export const fetchTopicInterest = createAsyncThunk(
  "dashboard/fetchTopicInterest",
  async ({ studentId, classId }, thunkAPI) => {
    try {
      const url = API_ENDPOINTS.DASHBOARD.TOPIC_INTEREST(studentId, classId);
      const response = await api.get(url);
      console.log(response);
      
     return response.data.data.subjects; 
    } catch (error) {
      const errMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Something went wrong";
      return thunkAPI.rejectWithValue(errMsg);
    }
  }
);
export const fetchWeeklyTrends = createAsyncThunk(
  "dashboard/fetchWeeklyTrends",
  async ({ studentId, classId }, thunkAPI) => {
    try {
      const url = API_ENDPOINTS.DASHBOARD.WEEKLY_TRENDS(studentId, classId);
      const response = await api.get(url);
    console.log("✅ Weekly Trends API full response:", response.data);

      // Carefully log what you are returning
      console.log("➡️ Returning days:", response.data.data.days);
      
      return response.data.data.days; 
    } catch (error) {
      const errMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Something went wrong";
      return thunkAPI.rejectWithValue(errMsg);
    }
  }
);


const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    data: null,
    topicInterest: null,
    weeklyTrends: {},
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
        .addCase(fetchTopicInterest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTopicInterest.fulfilled, (state, action) => {
        state.loading = false;
        state.topicInterest = action.payload;
      })
      .addCase(fetchTopicInterest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
           .addCase(fetchWeeklyTrends.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
.addCase(fetchWeeklyTrends.fulfilled, (state, action) => {
   console.log("📦 Weekly Trends saved to state:", action.payload);
  state.loading = false;
  state.weeklyTrends = action.payload;
})
      .addCase(fetchWeeklyTrends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default dashboardSlice.reducer;
