import { baseApi } from "./baseApi";

export const enrollmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEnrollments: builder.query<any, any>({
      query: (params) => ({
        url: "/enrollments",
        params,
      }),
      providesTags: ["Enrollment"],
    }),
    getEnrollmentById: builder.query<any, string>({
      query: (id) => `/enrollments/${id}`,
      providesTags: ["Enrollment"],
    }),
    createEnrollment: builder.mutation<any, any>({
      query: (body) => ({
        url: "/enrollments",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Enrollment"],
    }),
    approveEnrollment: builder.mutation<any, { id: string; classId?: string }>({
      query: ({ id, classId }) => ({
        url: `/enrollments/${id}/approve`,
        method: "PUT",
        body: { classId },
      }),
      invalidatesTags: ["Enrollment", "Class", "Student"],
    }),
    rejectEnrollment: builder.mutation<any, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/enrollments/${id}/reject`,
        method: "PUT",
        body: { reason },
      }),
      invalidatesTags: ["Enrollment"],
    }),
    getStudentEnrollments: builder.query<
      any,
      { studentId: string; status?: string; page?: number; limit?: number }
    >({
      query: ({ studentId, ...params }) => ({
        url: `/enrollments/student/${studentId}`,
        params,
      }),
      providesTags: ["Enrollment"],
    }),
  }),
});

export const {
  useGetEnrollmentsQuery,
  useGetEnrollmentByIdQuery,
  useCreateEnrollmentMutation,
  useApproveEnrollmentMutation,
  useRejectEnrollmentMutation,
  useGetStudentEnrollmentsQuery,
} = enrollmentApi;
