export interface ISource extends IDefaultFields {
   id: number;
   name: string;
   abbr: string;
   image: string;
   color: string;
   order: number;
}

export interface ISourceStore {
   id?: number;
   name: string;
   abbr: string;
   image?: string;
   color?: string;
   order?: number;
}

export const useGetSourceAll = (query?: TQuery<ISource[]>) => {
   const options: UseQueryOptions<ISource[]> = {
      queryKey: ["source", "sourceAll"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/source", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetSourceById = (query?: TQuery<ISource>) => {
   const options: UseQueryOptions<ISource> = {
      queryKey: ["source", "sourceById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/source/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateSource = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["source", "createSource"],
      mutationFn: async (payload: ISourceStore): Promise<TResponse<ISource>> => {
         return (await appAxios.post("/source", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["source"] });
      }
   });
};

export const useUpdateSource = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["source", "updateSource"],
      mutationFn: async (payload: ISourceStore): Promise<TResponse<ISource>> => {
         return (await appAxios.put("/source", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["source"] });
      }
   });
};

export const useUpdateSourceOrder = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["source", "updateSourceOrder"],
      mutationFn: async (payload: IOrderStore[]): Promise<TResponse<boolean>> => {
         return (await appAxios.put("/source/order", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["source"] });
      }
   });
};

export const useDeleteSource = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["source", "deleteSource"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/source/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["source"] });
      }
   });
};

export const useUploadSourceImage = () => {
   return useMutation({
      mutationKey: ["source", "uploadSourceImage"],
      mutationFn: async (payload: { files: File[] }): Promise<TResponse<string[]>> => {
         return (await appAxios.postForm("/source/image", createFormData(payload))).data;
      }
   });
};

export const useDeleteSourceImage = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["source", "deleteSourceImage"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/source/image/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["source"] });
      }
   });
};
