<template>
   <RecordDialog
      ref="recordDialog"
      @after-leave="reset">
      <v-row no-gutters>
         <v-col md="4">
            <ListTitle header="Adı" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="company.name"
               v-bind:rules="[appRules.required()]"
               v-ucwords />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.description')" />
         </v-col>
         <v-col md="8">
            <v-textarea
               v-model="company.description"
               auto-grow
               max-rows="6"
               no-resize />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.image')" />
         </v-col>
         <v-col md="8">
            <ImageList
               v-bind:items="[company.image]"
               @delete="deleteImageHandler" />
            <ImageUpload v-model="upload" />
         </v-col>
      </v-row>
   </RecordDialog>

   <SourceDialog ref="sourceDialog" />
</template>

<script lang="ts" setup>
import ImageList from "@/components/Form/ImageList.vue";
import ImageUpload from "@/components/Form/ImageUpload.vue";
import RecordDialog from "@/components/Layout/Dialog/RecordDialog.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import { ICompany, ICompanyStore, useCreateCompany, useDeleteCompanyImage, useGetCompanyById, useUpdateCompany, useUploadCompanyImage } from "@/services/CompanyService";
const SourceDialog = defineAsyncComponent(() => import("@/pages/Source/SourceDialog.vue"));

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const companyInitial = {} as ICompany;
const company = ref({ ...companyInitial });
const companyId = computed(() => company.value.id);
const enabled = computed(() => !!companyId.value);
const upload = ref([] as File[]);
const recordDialog = ref<InstanceType<typeof RecordDialog>>();

// services
const { isLoading } = useGetCompanyById({
   enabled: enabled,
   params: {
      id: companyId
   },
   onSuccess: (item: any) => {
      company.value = { ...item };
   }
});
const { mutateAsync: createCompany } = useCreateCompany();
const { mutateAsync: updateCompany } = useUpdateCompany();
const { mutateAsync: deleteImage } = useDeleteCompanyImage();
const { mutateAsync: uploadImage } = useUploadCompanyImage();

// handlers
const deleteImageHandler = async () => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteImage")
      });

      if (confirm) {
         await deleteImage({
            id: company.value.id
         });
         snackbarStore.success(t("app.imageDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};

const open = async (item?: ICompany, name?: string) => {
   try {
      if (item?.id) {
         company.value.id = item?.id;
      }

      if (name) {
         company.value.name = name;
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: enabled.value ? t("app.equipmentUpdate") : t("app.equipmentCreate"),
         loading: isLoading
      });

      if (confirm) {
         const payload: ICompanyStore = {
            id: company.value.id,
            name: company.value.name,
            description: company.value.description,
         };

         if (upload.value.length) {
            await uploadImage({
               files: upload.value
            }).then((response: any) => {
               payload.image = response.data[0];
            });
         }

         if (enabled.value) {
            await updateCompany(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createCompany(payload);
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
   company.value = { ...companyInitial };
   upload.value = [];
};

defineExpose({ open, isLoading });
</script>
