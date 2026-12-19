import { ISource } from "./SourceService";

export interface IEquipment extends IDefaultFields {
   id: number;
   name: string;
   description: string;
   image: string;
   order: number;
   source_list: ISource[];
}

export interface IEquipmentStore {
   id?: number;
   name: string;
   description?: string;
   image?: string;
   equipment_source?: number[];
}

export const useGetEquipmentAll = (query?: TQuery<IEquipment[]>) => {
   const options: UseQueryOptions<IEquipment[]> = {
      queryKey: ["equipment", "equipmentAll"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/equipment", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetEquipmentById = (query?: TQuery<IEquipment>) => {
   const options: UseQueryOptions<IEquipment> = {
      queryKey: ["equipment", "equipmentById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/equipment/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetEquipmentBySource = (query?: TQuery<IEquipment[]>) => {
   const options: UseQueryOptions<IEquipment[]> = {
      queryKey: ["equipment", "equipmentBySource", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/equipment/source/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateEquipment = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["equipment", "createEquipment"],
      mutationFn: async (payload: IEquipmentStore): Promise<TResponse<IEquipment>> => {
         return (await appAxios.post("/equipment", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["equipment"] });
      }
   });
};

export const useUpdateEquipment = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["equipment", "updateEquipment"],
      mutationFn: async (payload: IEquipmentStore): Promise<TResponse<IEquipment>> => {
         return (await appAxios.put("/equipment", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["equipment"] });
      }
   });
};

export const useDeleteEquipment = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["equipment", "deleteEquipment"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/equipment/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["equipment"] });
      }
   });
};

export const useUploadEquipmentImage = () => {
   return useMutation({
      mutationKey: ["equipment", "uploadEquipmentImage"],
      mutationFn: async (payload: { files: File[] }): Promise<TResponse<string[]>> => {
         return (await appAxios.postForm("/equipment/image", createFormData(payload))).data;
      }
   });
};

export const useDeleteEquipmentImage = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["equipment", "deleteEquipmentImage"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/equipment/image/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["equipment"] });
      }
   });
};
