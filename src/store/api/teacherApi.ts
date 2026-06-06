import { baseApi } from './baseApi';

export const teacherApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTeachers: builder.query({
      query: (params) => ({
        url: '/teachers',
        method: 'GET',
        params,
      }),
      providesTags: ['Teacher'],
    }),
    getTeacherById: builder.query({
      query: (id) => ({
        url: `/teachers/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'Teacher', id }],
    }),
    createTeacher: builder.mutation({
      query: (teacher) => ({
        url: '/teachers',
        method: 'POST',
        body: teacher,
      }),
      invalidatesTags: ['Teacher'],
    }),
    updateTeacher: builder.mutation({
      query: ({ id, ...teacher }) => ({
        url: `/teachers/${id}`,
        method: 'PUT',
        body: teacher,
      }),
      invalidatesTags: (_result, _error, { id }) => ['Teacher', { type: 'Teacher', id }],
    }),
    deleteTeacher: builder.mutation({
      query: (id) => ({
        url: `/teachers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Teacher'],
    }),
  }),
});

export const {
  useGetTeachersQuery,
  useGetTeacherByIdQuery,
  useCreateTeacherMutation,
  useUpdateTeacherMutation,
  useDeleteTeacherMutation,
} = teacherApi;
