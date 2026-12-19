export interface IPictogram extends IDefaultFields {
   id: number;
   name: string;
   description?: string;
   type: number;
   image: string;
   status: number;
   order: number;
}

export interface IPictogramStore {
   id?: number;
   name: string;
   description?: string;
   type: number;
   image?: string;
   status: number;
   order: number;
}

export const useGetPictogramAll = (query?: TQuery<IPictogram[]>) => {
   const options: UseQueryOptions<IPictogram[]> = {
      queryKey: ["pictogram", "pictogramAll", query?.params?.type],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/pictogram", { signal, params: query?.params })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetPictogramById = (query?: TQuery<IPictogram>) => {
   const options: UseQueryOptions<IPictogram> = {
      queryKey: ["pictogram", "pictogramById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/pictogram/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreatePictogram = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["pictogram", "createPictogram"],
      mutationFn: async (payload: IPictogramStore): Promise<TResponse<IPictogram>> => {
         return (await appAxios.post("/pictogram", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["pictogram"] });
      }
   });
};

export const useUpdatePictogram = (mutation?: TMutation) => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["pictogram", "updatePictogram"],
      mutationFn: async (payload: IPictogramStore): Promise<TResponse<IPictogram>> => {
         return (await appAxios.put("/pictogram", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["pictogram", "pictogramById", mutation?.id] });
         queryClient.invalidateQueries({ queryKey: mutation?.invalidate });
      }
   });
};

export const useUpdatePictogramOrder = (mutation?: TMutation) => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["pictogram", "updatePictogramOrder"],
      mutationFn: async (payload: IOrderStore[]): Promise<TResponse<boolean>> => {
         return (await appAxios.put("/pictogram/order", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: mutation?.invalidate });
      }
   });
};

export const useDeletePictogram = (mutation?: TMutation) => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["pictogram", "deletePictogram"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/pictogram/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: mutation?.invalidate });
      }
   });
};

export const useUploadPictogramImage = () => {
   return useMutation({
      mutationKey: ["pictogram", "uploadPictogramImage"],
      mutationFn: async (payload: { files: File[] }): Promise<TResponse<string[]>> => {
         return (await appAxios.postForm("/pictogram/image", createFormData(payload))).data;
      }
   });
};

export const useDeletePictogramImage = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["pictogram", "deletePictogramImage"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/pictogram/image/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["pictogram"] });
      }
   });
};
