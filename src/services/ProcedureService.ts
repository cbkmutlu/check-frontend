import { IEmployee } from "./EmployeeService";
import { IEquipment } from "./EquipmentService";
import { IFacility } from "./FacilityService";
import { IPictogram } from "./PictogramService";
import { ISource } from "./SourceService";

export interface IProcedure extends IDefaultFields {
   id: number;
   procedure_id: number;
   unit: string;
   no: string;
   reference: string;
   status: number;
   notes?: string;
   steps?: string;
   removes?: string;
   version: number;
   company_logo: string;
   revised_at?: string;
   revised_by: number;
   prepared_at?: string;
   prepared_by: IEmployee;
   facility: IFacility;
   image_list: IProcedureImage[];
   pictogram_list: IPictogram[];
   approver_list: IEmployee[];
   directive_list: IProcedureDirective[];
}

export interface IProcedureStore {
   id?: number;
   procedure_id: number;
   facility_id: number;
   unit: string;
   no: string;
   reference?: string;
   status: number;
   notes?: string;
   steps?: string;
   removes?: string;
   version?: number;
   revised_at?: string;
   revised_by: number;
   prepared_at?: string;
   prepared_by: number;
   procedure_image?: IProcedureImageStore[];
   procedure_pictogram?: number[];
   procedure_approver?: number[];
   procedure_directive?: IProcedureDirectiveStore[];
}

export interface IProcedureDirective extends IDefaultFields {
   id: number;
   procedure_id: number;
   no: number;
   order: number;
   application_method: string;
   control_method: string;
   source: ISource;
   responsible_list: IEmployee[];
   equipment_list: IEquipment[];
}

export interface IProcedureDirectiveStore {
   id?: number;
   procedure_id: number;
   no: number;
   order: number;
   source_id: number;
   application_method: string;
   control_method: string;
   directive_responsible?: number[];
   directive_equipment?: { id: number; order: number }[];
}

export interface IProcedureImageStore {
   id?: number;
   image: string | File;
   thumb?: string | File;
   image_style: string;
   image_rotate: number;
   dimension_style: string;
   dimension_portrait: boolean;
   dimension_ratio: string;
   source: {
      id: number;
      text: string;
      color: string;
      label_style: string;
      point_style: string;
      line_style: string;
   }[];
   length?: number;
   order: number;
}

export interface IProcedureImage extends IDefaultFields {
   id?: number;
   thumb: string | File;
   image_id?: number;
   blob: File;
   image: File;
   image_style: string;
   image_rotate: number;
   dimension_style: string;
   dimension_portrait: boolean;
   dimension_ratio: string;
   source: {
      id: number;
      text: string;
      color: string;
      label_style: string;
      point_style: string;
      line_style: string;
   }[];
   length?: number;
   order: number;
}

export const useGetProcedureAll = (query?: TQuery<{ data: IProcedure[]; meta: Record<string, any> }>) => {
   const options: UseQueryOptions<{ data: IProcedure[]; meta: Record<string, any> }> = {
      queryKey: ["procedure", "procedureAll", query?.params?.page, query?.params?.limit, query?.params?.filter, query?.params?.sortBy, query?.params?.orderBy],
      queryFn: async ({ signal }) => {
         return (
            await appAxios.get("/procedure", {
               signal,
               params: { ...deepValue(query?.params) }
            })
         ).data;
      },
      select: (data) => ({
         data: data.data,
         meta: data.meta
      }),
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetProcedureById = (query?: TQuery<IProcedure>) => {
   const options: UseQueryOptions<IProcedure> = {
      queryKey: ["procedure", "procedureById", query?.params?.id],
      queryFn: async ({ signal }) => {
         return (await appAxios.get(`/procedure/${toValue(query?.params?.id)}`, { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useCreateProcedure = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["procedure", "createProcedure"],
      mutationFn: async (payload: IProcedureStore): Promise<TResponse<IProcedure>> => {
         return (await appAxios.post("/procedure", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["procedure"] });
      }
   });
};

export const useUpdateProcedure = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["procedure", "updateProcedure"],
      mutationFn: async (payload: IProcedureStore): Promise<TResponse<IProcedure>> => {
         return (await appAxios.put("/procedure", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["procedure"] });
      }
   });
};

export const useDeleteProcedure = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["procedure", "deleteProcedure"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         return (await appAxios.delete(`/procedure/${payload.id}`)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["procedure"] });
      }
   });
};

export const useUploadProcedureImage = () => {
   return useMutation({
      mutationKey: ["procedure", "uploadProcedureImage"],
      mutationFn: async (payload: { id?: number; files: File[] }): Promise<TResponse<string[]>> => {
         return (await appAxios.postForm(`/procedure/image`, createFormData({ files: payload.files }), { params: { id: payload.id } })).data;
      }
   });
};

export const useUpdateProcedureStatus = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["procedure", "updateProcedureStatus"],
      mutationFn: async (payload: { id: number; status: boolean }): Promise<TResponse<boolean>> => {
         return (await appAxios.put("/procedure/status", payload)).data;
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["procedure"] });
      }
   });
};
