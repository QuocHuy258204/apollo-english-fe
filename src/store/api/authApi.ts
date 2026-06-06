import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    loginWithToken: builder.query<any, void>({
      query: () => ({
        url: '/auth/login-with-token',
        method: 'POST',
      }),
      providesTags: ['User'],
    }),
    getMe: builder.query<any, void>({
      query: () => ({
        url: '/auth/login-with-token',
        method: 'POST',
      }),
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation({
      query: (profileData) => ({
        url: '/auth/profile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const { 
  useLoginMutation, 
  useRegisterMutation, 
  useLoginWithTokenQuery,
  useGetMeQuery,
  useUpdateProfileMutation,
} = authApi;
