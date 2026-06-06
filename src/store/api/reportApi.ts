import { baseApi } from "./baseApi";

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<any, void>({
      query: () => "/reports/dashboard",
      providesTags: ["Report"],
    }),
    getStudentReport: builder.query<any, { studentId: string; classId?: string }>({
      query: ({ studentId, ...params }) => ({
        url: `/reports/student/${studentId}`,
        params,
      }),
      providesTags: ["Report"],
    }),
    getClassReport: builder.query<any, string>({
      query: (classId) => `/reports/class/${classId}`,
      providesTags: ["Report"],
    }),
    getCourseStatistics: builder.query<any, string>({
      query: (courseId) => `/reports/course/${courseId}`,
      providesTags: ["Report"],
    }),
    getTeacherReport: builder.query<any, string>({
      query: (teacherId) => `/reports/teacher/${teacherId}`,
      providesTags: ["Report"],
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetStudentReportQuery,
  useGetClassReportQuery,
  useGetCourseStatisticsQuery,
  useGetTeacherReportQuery,
} = reportApi;
