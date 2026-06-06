import { baseApi } from "./baseApi";

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    chatAi: builder.mutation<any, { message: string }>({
      query: (body) => ({
        url: "/ai/chat",
        method: "POST",
        body,
      }),
    }),
    getAiHistory: builder.query<any, void>({
      query: () => ({
        url: "/ai/history",
        method: "GET",
      }),
      providesTags: ["AI"],
    }),
    clearAiHistory: builder.mutation<any, void>({
      query: () => ({
        url: "/ai/history",
        method: "DELETE",
      }),
      invalidatesTags: ["AI"],
    }),
  }),
});

export const {
  useChatAiMutation,
  useGetAiHistoryQuery,
  useClearAiHistoryMutation,
} = aiApi;
