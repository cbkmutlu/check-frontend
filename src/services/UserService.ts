export interface IUserAuth {
   user_id: string;
   user_email: string;
   access_token: string;
   refresh_token: string;
}

export interface IUserMe {
   id: number;
   name: string;
   surname: string;
   email: string;
   company: {
      id: number;
      name: string;
      description: string;
      image: string;
   };
}

export const useLoginUser = () => {
   return useMutation({
      mutationKey: ["user", "loginUser"],
      mutationFn: async (payload: { email: string; password: string }): Promise<TResponse<IUserAuth>> => {
         return (await appAxios.post("/auth/login", payload)).data;
      }
   });
};

export const useLogoutUser = () => {
   return useMutation({
      mutationKey: ["user", "logoutUser"],
      mutationFn: async (payload: { token: string }): Promise<TResponse<void>> => {
         return (await appAxios.post("/auth/logout", payload)).data;
      }
   });
};

export const useLogoutAllUser = () => {
   return useMutation({
      mutationKey: ["user", "logoutAllUser"],
      mutationFn: async (payload: { user_id: number }): Promise<TResponse<void>> => {
         return (await appAxios.post("/auth/logoutall", payload)).data;
      }
   });
};

export const useGetUser = (query?: TQuery<IUserMe>) => {
   const options: UseQueryOptions<IUserMe> = {
      queryKey: ["user", "user"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/auth/me", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};
