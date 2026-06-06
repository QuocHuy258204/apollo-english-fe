import { baseApi } from "./baseApi";

export const attendanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAttendancesByClass: builder.query<any, { classId: string; scheduleId?: string; status?: string; page?: number; limit?: number }>({
      query: ({ classId, ...params }) => ({
        url: `/attendances/class/${classId}`,
        params,
      }),
      providesTags: ["Attendance"],
    }),
    getAttendancesBySchedule: builder.query<any, string>({
      query: (scheduleId) => `/attendances/schedule/${scheduleId}`,
      providesTags: ["Attendance"],
    }),
    getStudentAttendance: builder.query<any, { studentId: string; classId?: string; startDate?: string; endDate?: string }>({
      query: ({ studentId, ...params }) => ({
        url: `/attendances/student/${studentId}`,
        params,
      }),
      providesTags: ["Attendance"],
    }),
    recordAttendance: builder.mutation<any, any>({
      query: (data) => ({
        url: "/attendances",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Attendance"],
    }),
    bulkRecordAttendance: builder.mutation<any, { scheduleId: string; attendances: any[] }>({
      query: (data) => ({
        url: "/attendances/bulk",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Attendance"],
    }),
    updateAttendance: builder.mutation<any, { id: string; status?: string; note?: string }>({
      query: ({ id, ...data }) => ({
        url: `/attendances/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Attendance"],
    }),
    deleteAttendance: builder.mutation<any, string>({
      query: (id) => ({
        url: `/attendances/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Attendance"],
    }),
  }),
});

export const {
  useGetAttendancesByClassQuery,
  useGetAttendancesByScheduleQuery,
  useGetStudentAttendanceQuery,
  useRecordAttendanceMutation,
  useBulkRecordAttendanceMutation,
  useUpdateAttendanceMutation,
  useDeleteAttendanceMutation,
} = attendanceApi;
