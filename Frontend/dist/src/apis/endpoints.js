export const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const API_ENDPOINTS = {
  CLASSES: `${BASE_URL}/class-list`,
  CLASS_DEMO_VIDEO: `${BASE_URL}/class-list-demo-vedio`,

  AUTH: {
    LOGIN: `${BASE_URL}/login`,
    REGISTER: `${BASE_URL}/student-register`,
    VERIFY_OTP: `${BASE_URL}/student-activation`,
    LOGOUT: `${BASE_URL}/logout`,
    ACTIVATE_OTP: `${BASE_URL}/verify-otp`,      
    RESEND_OTP: `${BASE_URL}/resend_otp`,
    FORGOT_PASSWORD: `${BASE_URL}/user-forgot-password`,
    CHANGE_PASSWORD: `${BASE_URL}/user-change-password`,
    REFRESH: `${BASE_URL}/token_refresh`, 
     BOARD_LIST: `${BASE_URL}/board_list`,
    STATE_LIST: `${BASE_URL}/state_list`
  },

  STUDENTS: {
    LIST: `${BASE_URL}/student-list`,
    DETAILS: (id) => `${BASE_URL}/student-detail/${id}`,
    PROFILE: (studentId, classId) => `${BASE_URL}/student-profile/${studentId}/${classId}/`
  },
  PAYMENT: {
    CREATE_ORDER: `${BASE_URL}/payment-create-order`,
    VERIFY: `${BASE_URL}/verify-payment`
  },
    COURSE_MANAGEMENT: {
    MAIN_CONTENT: (studentId, classId) =>
      `${BASE_URL}/maincontent/${studentId}/${classId}`,
    SUBJECT_LIST: (studentId, classId) =>
      `${BASE_URL}/class_subject_list/${studentId}/${classId}`,
    SUBJECT_VIDEOS: (studentId, classId, subjectId) =>
      `${BASE_URL}/subject_videos/${studentId}/${classId}/${subjectId}`,
      VIDEOS_TRACKING: (studentId, classId) =>
      `${BASE_URL}/vedios_tracking/${studentId}/${classId}`,

    GENERAL_VIDEOS: (studentId, generalContentId) =>
    `${BASE_URL}/general_content_vedios/${studentId}/${generalContentId}`,
  GENERAL_VIDEOS_TRACKING: (studentId, generalContentId) =>
    `${BASE_URL}/general_vedios_tracking/${studentId}/${generalContentId}`,
  },
   DASHBOARD: {
   USER_CHART: (studentId, classId) =>
      `${BASE_URL}/dashboard/${studentId}/${classId}`,
   TOPIC_INTEREST: (studentId, classId) => 
    `${BASE_URL}/dashboard/topic_interest/${studentId}/${classId}`,
    WEEKLY_TRENDS: (studentId, classId) =>
      `${BASE_URL}/dashboard/weekly_trends/${studentId}/${classId}`,
  },
};

export default API_ENDPOINTS;
