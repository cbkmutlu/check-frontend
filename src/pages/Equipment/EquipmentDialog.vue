<template>
   <RecordDialog
      ref="recordDialog"
      @after-leave="reset">
      <v-row no-gutters>
         <v-col md="4">
            <ListTitle v-bind:header="t('app.name')" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="equipment.name"
               v-bind:rules="[appRules.required()]"
               v-ucwords />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.description')" />
         </v-col>
         <v-col md="8">
            <v-textarea
               v-model="equipment.description"
               auto-grow
               max-rows="6"
               no-resize />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.source', 2)" />
         </v-col>
         <v-col md="8">
            <SelectInput
               v-model="equipment.source_list"
               v-model:filter-raw="sourceFilter"
               v-bind:items="sourceAll"
               v-bind:loading="sourceLoading"
               avatar-image="image"
               item-title="name"
               multiple
               return-object
               @empty="sourceDialog?.open(undefined, sourceFilter)" />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.image')" />
         </v-col>
         <v-col md="8">
            <ImageList
               v-bind:items="[equipment.image]"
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
import SelectInput from "@/components/Form/SelectInput.vue";
import RecordDialog from "@/components/Layout/Dialog/RecordDialog.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import { IEquipment, IEquipmentStore, useCreateEquipment, useDeleteEquipmentImage, useGetEquipmentById, useUpdateEquipment, useUploadEquipmentImage } from "@/services/EquipmentService";
import { useGetSourceAll } from "@/services/SourceService";
const SourceDialog = defineAsyncComponent(() => import("@/pages/Source/SourceDialog.vue"));

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const equipmentInitial = {} as IEquipment;
const equipment = ref({ ...equipmentInitial });
const equipmentId = computed(() => equipment.value.id);
const enabled = computed(() => !!equipmentId.value);
const upload = ref([] as File[]);
const sourceFilter = ref();
const sourceDialog = ref<InstanceType<typeof SourceDialog>>();
const recordDialog = ref<InstanceType<typeof RecordDialog>>();

// services
const { isLoading } = useGetEquipmentById({
   enabled: enabled,
   params: {
      id: equipmentId
   },
   onSuccess: (item) => {
      equipment.value = { ...item };
   }
});
const { mutateAsync: createEquipment } = useCreateEquipment();
const { mutateAsync: updateEquipment } = useUpdateEquipment();
const { mutateAsync: deleteImage } = useDeleteEquipmentImage();
const { mutateAsync: uploadImage } = useUploadEquipmentImage();
const { data: sourceAll, isLoading: sourceLoading } = useGetSourceAll();

// handlers
const deleteImageHandler = async () => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteImage")
      });

      if (confirm) {
         await deleteImage({
            id: equipment.value.id
         });
         snackbarStore.success(t("app.imageDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};

const open = async (item?: IEquipment, name?: string, source?: number) => {
   try {
      if (item?.id) {
         equipment.value.id = item?.id;
      }

      if (name) {
         equipment.value.name = name;
      }

      if (source) {
         equipment.value.source_list = sourceAll.value?.filter((item) => item.id === source)!;
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: enabled.value ? t("app.equipmentUpdate") : t("app.equipmentCreate"),
         loading: isLoading
      });

      if (confirm) {
         const payload: IEquipmentStore = {
            id: equipment.value.id,
            name: equipment.value.name,
            description: equipment.value.description,
            equipment_source: equipment.value.source_list?.map((item) => item.id)
         };

         if (upload.value.length) {
            await uploadImage({
               files: upload.value
            }).then((response) => {
               payload.image = response.data[0];
            });
         }

         if (enabled.value) {
            await updateEquipment(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createEquipment(payload);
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
   equipment.value = { ...equipmentInitial };
   upload.value = [];
};

defineExpose({ open, isLoading });
</script>
