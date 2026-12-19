import { ISource } from "./SourceService";

export interface IEmployee extends IDefaultFields {
   id: number;
   company_id: number;
   name: string;
   surname: string;
   type: number;
   title: string;
   source_list: ISource[];
}

export interface IEmployeeStore {
   id?: number;
   company_id: number;
   name: string;
   surname: string;
   type: number;
   title?: string;
   employee_source?: number[];
}

export const useGetEmployeeAll = (query?: TQuery<IEmployee[]>) => {
   const options: UseQueryOptions<IEmployee[]> = {
      queryKey: ["employee", "employeeAll"],
      queryFn: async ({ signal }) => {
         return (await appAxios.get("/employee", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetEmployeeById = (query?: TQuery<IEmployee>) => {
   const options: UseQueryOptions<IEmployee> = {
      queryKey: ["employee", "employeeById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/employee/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetEmployeeBySource = (query?: TQuery<IEmployee[]>) => {
   const options: UseQueryOptions<IEmployee[]> = {
      queryKey: ["employee", "employeeBySource", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/employee/source/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateEmployee = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["employee", "createEmployee"],
      mutationFn: async (payload: IEmployeeStore): Promise<TResponse<IEmployee>> => {
         return (await appAxios.post("/employee", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["employee"] });
      }
   });
};

export const useUpdateEmployee = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["employee", "updateEmployee"],
      mutationFn: async (payload: IEmployeeStore): Promise<TResponse<IEmployee>> => {
         return (await appAxios.put("/employee", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["employee"] });
      }
   });
};

export const useDeleteEmployee = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["employee", "deleteEmployee"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/employee/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["employee"] });
      }
   });
};
