import { baseApi } from "./baseApi";

export const roomApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRooms: builder.query({
      query: (params) => ({
        url: "/rooms",
        method: "GET",
        params,
      }),
      providesTags: ["Room"],
    }),
    getRoomById: builder.query({
      query: (id) => `/rooms/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Room", id }],
    }),
    createRoom: builder.mutation({
      query: (body) => ({
        url: "/rooms",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Room"],
    }),
    updateRoom: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/rooms/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Room"],
    }),
    deleteRoom: builder.mutation({
      query: (id) => ({
        url: `/rooms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Room"],
    }),
    bulkCreateRooms: builder.mutation({
      query: (body) => ({
        url: "/rooms/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Room"],
    }),
  }),
});

export const { 
  useGetRoomsQuery, 
  useGetRoomByIdQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useBulkCreateRoomsMutation,
} = roomApi;
