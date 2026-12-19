export interface ICategory extends IDefaultFields {
   id: number;
   code: string;
   title: string;
   content?: string;
   is_active: number;
   sort_order: number;
   image_path: string;
}

export interface ICategoryStore {
   id?: number;
   code: string;
   title: string;
   content?: string;
   is_active?: number;
   sort_order?: number;
   image_path?: string;
}

export const useGetCategoryAll = (query?: TQuery<ICategory[]>) => {
   const options: UseQueryOptions<ICategory[]> = {
      queryKey: ["category", "categoryAll"],
      queryFn: async ({ signal }) => {
         // return (await appAxios.get("/category", { signal })).data;

         // simulate data
         await sleepDelay();
         return (await appAxios.get("data/category.json", { signal })).data;
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useGetCategoryById = (query?: TQuery<ICategory>) => {
   const options: UseQueryOptions<ICategory> = {
      queryKey: ["category", "categoryById", query?.params?.id, query?.params?.language],
      queryFn: async ({ signal }) => {
         // return (await appAxios.get(`/category/${toValue(payload?.params?.id)}`, { signal, params: { lang_id: toValue(payload?.params?.language) } })).data;

         // simulate data
         await sleepDelay();
         const result = (await appAxios.get("data/category.json", { signal })).data;
         return {
            ...result,
            data: result.data.find((item: ICategory) => item.id === Number(toValue(query?.params?.id)))
         };
      },
      enabled: query?.enabled
   };

   return useQueryWrapper(options, query);
};

export const useUpdateCategory = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["category", "updateCategory"],
      mutationFn: async (payload: ICategoryStore): Promise<TResponse<ICategory>> => {
         // return (await appAxios.put("/category", data)).data;

         // simulate start
         await sleepDelay();
         return { success: true, message: payload.id?.toString(), data: payload as ICategory, error: false, meta: null, status: 200 };
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["category"] });
         queryClient.invalidateQueries({ queryKey: ["product"] });
      }
   });
};

export const useCreateCategory = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["category", "createCategory"],
      mutationFn: async (payload: ICategoryStore): Promise<TResponse<ICategory>> => {
         // return (await appAxios.post("/category", data)).data;

         // simulate start
         await sleepDelay();
         return { success: true, message: payload.id?.toString(), data: payload as ICategory, error: false, meta: null, status: 200 };
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["category"] });
         queryClient.invalidateQueries({ queryKey: ["product"] });
      }
   });
};

export const useDeleteCategory = () => {
   const queryClient = useQueryClient();
   return useMutation({
      mutationKey: ["category", "deleteCategory"],
      mutationFn: async (payload: { id: number }): Promise<TResponse<boolean>> => {
         // return (await appAxios.delete(`/category/${data?.id}`)).data;

         // simulate start
         await sleepDelay();
         return { success: true, message: payload.id.toString(), data: true, error: false, meta: null, status: 200 };
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["category"] });
         queryClient.invalidateQueries({ queryKey: ["product"] });
      }
   });
};
