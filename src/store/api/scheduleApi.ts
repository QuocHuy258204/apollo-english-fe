import { baseApi } from "./baseApi";

export const scheduleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSchedules: builder.query<any, any>({
      query: (params) => ({
        url: "/schedules",
        params,
      }),
      providesTags: ["Schedule"],
    }),
    getScheduleById: builder.query<any, string>({
      query: (id) => `/schedules/${id}`,
      providesTags: ["Schedule"],
    }),
    createSchedule: builder.mutation<any, any>({
      query: (body) => ({
        url: "/schedules",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Schedule"],
    }),
    updateSchedule: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({
        url: `/schedules/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Schedule"],
    }),
    deleteSchedule: builder.mutation<any, string>({
      query: (id) => ({
        url: `/schedules/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Schedule"],
    }),
    cancelSchedule: builder.mutation<any, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/schedules/${id}/cancel`,
        method: "PUT",
        body: { reason },
      }),
      invalidatesTags: ["Schedule"],
    }),
    bulkCreateSchedule: builder.mutation<any, any>({
      query: (body) => ({
        url: "/schedules/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Schedule"],
    }),
  }),
});

export const {
  useGetSchedulesQuery,
  useGetScheduleByIdQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation,
  useCancelScheduleMutation,
  useBulkCreateScheduleMutation,
} = scheduleApi;
