export interface ICompany extends IDefaultFields {
   id: number;
   name: string;
   description: string;
   image?: string;
   order: number;
}

export interface ICompanyStore {
   id?: number;
   name: string;
   description?: string;
   image?: string;
}

export const useGetCompanyAll = (query?: TQuery<ICompany[]>) => {
   const options: UseQueryOptions<ICompany[]> = {
      queryKey: ["company", "companyAll"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/company", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetCompanyById = (query?: TQuery<ICompany>) => {
   const options: UseQueryOptions<ICompany> = {
      queryKey: ["company", "companyById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/company/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetCompanyBySource = (query?: TQuery<ICompany[]>) => {
   const options: UseQueryOptions<ICompany[]> = {
      queryKey: ["company", "companyBySource", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/company/source/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateCompany = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["company", "createCompany"],
      mutationFn: async (payload: ICompanyStore): Promise<TResponse<ICompany>> => {
         return (await appAxios.post("/company", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["company"] });
      }
   });
};

export const useUpdateCompany = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["company", "updateCompany"],
      mutationFn: async (payload: ICompanyStore): Promise<TResponse<ICompany>> => {
         return (await appAxios.put("/company", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["company"] });
      }
   });
};

export const useDeleteCompany = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["company", "deleteCompany"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/company/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["company"] });
      }
   });
};

export const useUploadCompanyImage = () => {
   return useMutation({
      mutationKey: ["company", "uploadCompanyImage"],
      mutationFn: async (payload: { files: File[] }): Promise<TResponse<string[]>> => {
         return (await appAxios.postForm("/company/image", createFormData(payload))).data;
      }
   });
};

export const useDeleteCompanyImage = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["company", "deleteCompanyImage"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/company/image/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["company"] });
      }
   });
};
