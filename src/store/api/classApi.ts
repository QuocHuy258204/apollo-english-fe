import { baseApi } from "./baseApi";

export const classApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClasses: builder.query({
      query: (params) => ({
        url: "/classes",
        method: "GET",
        params,
      }),
      providesTags: ["Class"],
    }),
    getClassById: builder.query({
      query: (id) => `/classes/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Class", id }],
    }),
    createClass: builder.mutation({
      query: (body) => ({
        url: "/classes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Class"],
    }),
    updateClass: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/classes/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Class"],
    }),
    deleteClass: builder.mutation({
      query: (id) => ({
        url: `/classes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Class"],
    }),
    enrollStudent: builder.mutation({
      query: ({ classId, studentId }) => ({
        url: `/classes/${classId}/enroll`,
        method: "POST",
        body: { studentId },
      }),
      invalidatesTags: ["Class"],
    }),
    removeStudent: builder.mutation({
      query: ({ classId, studentId }) => ({
        url: `/classes/${classId}/students/${studentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Class"],
    }),
    bulkCreateClasses: builder.mutation({
      query: (body) => ({
        url: "/classes/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Class"],
    }),
    getClassStudents: builder.query({
      query: ({ classId, ...params }) => ({
        url: `/classes/${classId}/students`,
        method: "GET",
        params,
      }),
      providesTags: (result, _error, { classId }) => 
        result 
          ? [...result.data.map(({ _id }: any) => ({ type: "Student" as const, id: _id })), { type: "Class", id: classId }]
          : [{ type: "Class", id: classId }],
    }),
  }),
});

export const {
  useGetClassesQuery,
  useGetClassByIdQuery,
  useCreateClassMutation,
  useUpdateClassMutation,
  useDeleteClassMutation,
  useGetClassStudentsQuery,
  useEnrollStudentMutation,
  useRemoveStudentMutation,
  useBulkCreateClassesMutation,
} = classApi;
