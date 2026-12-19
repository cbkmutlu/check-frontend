export interface IFacility extends IDefaultFields {
   id: number;
   company_id: number;
   name: string;
   company_name: string;
}

export interface IFacilityStore {
   id?: number;
   company_id: number;
   name: string;
}

export const useGetFacilityAll = (query?: TQuery<IFacility[]>) => {
   const options: UseQueryOptions<IFacility[]> = {
      queryKey: ["facility", "facilityAll"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/facility", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetFacilityById = (query?: TQuery<IFacility>) => {
   const options: UseQueryOptions<IFacility> = {
      queryKey: ["facility", "facilityById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/facility/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateFacility = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["facility", "createFacility"],
      mutationFn: async (payload: IFacilityStore): Promise<TResponse<IFacility>> => {
         return (await appAxios.post("/facility", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["facility"] });
      }
   });
};

export const useUpdateFacility = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["facility", "updateFacility"],
      mutationFn: async (payload: IFacilityStore): Promise<TResponse<IFacility>> => {
         return (await appAxios.put("/facility", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["facility"] });
         queryClient.invalidateQueries({ queryKey: ["procedure"] });
      }
   });
};

export const useDeleteFacility = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["facility", "deleteFacility"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/facility/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["facility"] });
      }
   });
};
