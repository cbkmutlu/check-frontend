<template>
   <RecordDialog
      ref="recordDialog"
      @after-leave="reset">
      <v-row no-gutters>
         <v-col md="4">
            <ListTitle v-bind:header="t('app.description')" />
         </v-col>
         <v-col md="8">
            <v-textarea
               v-model="method.content"
               v-bind:rules="[appRules.required()]"
               auto-grow
               max-rows="6"
               no-resize />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.type')" />
         </v-col>
         <v-col md="8">
            <SelectInput
               v-model="method.type"
               v-bind:items="typeAll"
               v-bind:rules="[appRules.required()]"
               item-title="name"
               item-value="code"
               return-object />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.source')" />
         </v-col>
         <v-col md="8">
            <SelectInput
               v-model="method.source_list"
               v-model:filter-raw="sourceFilter"
               v-bind:items="sourceAll"
               v-bind:loading="sourceLoading"
               avatar-image="image"
               item-title="name"
               multiple
               return-object
               @empty="sourceDialog?.open(undefined, sourceFilter)" />
         </v-col>
      </v-row>
   </RecordDialog>

   <SourceDialog ref="sourceDialog" />
</template>

<script lang="ts" setup>
import SelectInput from "@/components/Form/SelectInput.vue";
import RecordDialog from "@/components/Layout/Dialog/RecordDialog.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import { IMethod, IMethodStore, useCreateMethod, useGetMethodById, useUpdateMethod } from "@/services/MethodService";
import { useGetSourceAll } from "@/services/SourceService";
const SourceDialog = defineAsyncComponent(() => import("@/pages/Source/SourceDialog.vue"));
type TMethodEnum = Omit<IMethod, "type"> & {
   type: {
      code: number;
      name: string;
   };
};

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const enumDisplay = useEnumDisplay();

// states
const methodInitial = {} as TMethodEnum;
const method = ref({ ...methodInitial });
const methodId = computed(() => method.value.id);
const enabled = computed(() => !!methodId.value);
const typeAll = enumDisplay.resolve(EMethodType, (key) => t(`enum.${EMethodType[key]}`));
const sourceFilter = ref();
const sourceDialog = ref<InstanceType<typeof SourceDialog>>();
const recordDialog = ref<InstanceType<typeof RecordDialog>>();

// services
const { isLoading } = useGetMethodById({
   enabled: enabled,
   params: {
      id: methodId
   },
   onSuccess: (item) => {
      method.value = {
         ...item,
         type: {
            code: item.type,
            name: t(`enum.${EMethodType[item.type]}`)
         }
      };
   }
});
const { mutateAsync: createMethod } = useCreateMethod();
const { mutateAsync: updateMethod } = useUpdateMethod();
const { data: sourceAll, isLoading: sourceLoading } = useGetSourceAll();

// handlers
const open = async (item?: IMethod) => {
   try {
      if (item?.id) {
         method.value.id = item?.id;
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: enabled.value ? t("app.methodUpdate") : t("app.methodCreate"),
         loading: isLoading
      });

      if (confirm) {
         const payload: IMethodStore = {
            id: method.value.id,
            content: method.value.content,
            type: (method.value.type as unknown as { code: number; name: string })?.code,
            method_source: method.value.source_list?.map((item) => item.id)
         };

         if (enabled.value) {
            await updateMethod(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createMethod(payload);
            snackbarStore.success(t("app.recordCreated"));
         }
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      recordDialog.value?.close();
   }
};

const reset = () => {
   method.value = { ...methodInitial };
};

defineExpose({ open, isLoading });
</script>
