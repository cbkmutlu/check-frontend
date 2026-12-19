import { ISource } from "./SourceService";

export interface IMethod extends IDefaultFields {
   id: number;
   content: string;
   type: number;
   source_list: ISource[];
}

export interface IMethodStore {
   id?: number;
   content: string;
   type: number;
   method_source?: number[];
}

export const useGetMethodAll = (query?: TQuery<IMethod[]>) => {
   const options: UseQueryOptions<IMethod[]> = {
      queryKey: ["method", "methodAll"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/method", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetMethodById = (query?: TQuery<IMethod>) => {
   const options: UseQueryOptions<IMethod> = {
      queryKey: ["method", "methodById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/method/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetMethodBySource = (query?: TQuery<IMethod[]>) => {
   const options: UseQueryOptions<IMethod[]> = {
      queryKey: ["method", "methodBySource", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/method/source/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateMethod = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["method", "createMethod"],
      mutationFn: async (payload: IMethodStore): Promise<TResponse<IMethod>> => {
         return (await appAxios.post("/method", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["method"] });
      }
   });
};

export const useUpdateMethod = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["method", "updateMethod"],
      mutationFn: async (payload: IMethodStore): Promise<TResponse<IMethod>> => {
         return (await appAxios.put("/method", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["method"] });
      }
   });
};

export const useDeleteMethod = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["method", "deleteMethod"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/method/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["method"] });
      }
   });
};
