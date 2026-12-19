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
               v-model="pictogram.name"
               v-bind:rules="[appRules.required()]" />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.description')" />
         </v-col>
         <v-col md="8">
            <v-textarea
               v-model="pictogram.description"
               auto-grow
               max-rows="6"
               no-resize />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.image')" />
         </v-col>
         <v-col md="8">
            <ImageList
               v-bind:items="[pictogram.image]"
               @delete="deleteImageHandler" />
            <ImageUpload v-model="upload" />
         </v-col>
      </v-row>
   </RecordDialog>
</template>

<script lang="ts" setup>
import ImageList from "@/components/Form/ImageList.vue";
import ImageUpload from "@/components/Form/ImageUpload.vue";
import RecordDialog from "@/components/Layout/Dialog/RecordDialog.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import { IPictogram, IPictogramStore, useCreatePictogram, useDeletePictogramImage, useGetPictogramById, useUpdatePictogram, useUploadPictogramImage } from "@/services/PictogramService";

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const pictogramInitial = { status: 1, order: 0 } as IPictogram;
const pictogram = ref({ ...pictogramInitial });
const pictogramId = computed(() => pictogram.value.id);
const pictogramType = ref();
const enabled = computed(() => !!pictogramId.value);
const upload = ref([] as File[]);
const recordDialog = ref<InstanceType<typeof RecordDialog>>();

// services
const { isLoading } = useGetPictogramById({
   enabled: enabled,
   params: {
      id: pictogramId
   },
   onSuccess: (item) => {
      pictogram.value = { ...item };
   }
});
const { mutateAsync: createPictogram } = useCreatePictogram();
const { mutateAsync: updatePictogram } = useUpdatePictogram({ invalidate: ["pictogram", "pictogramAll", pictogramType], id: pictogramId });
const { mutateAsync: uploadImage } = useUploadPictogramImage();
const { mutateAsync: deleteImage } = useDeletePictogramImage();

// handlers
const deleteImageHandler = async () => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteImage")
      });

      if (confirm) {
         await deleteImage({
            id: pictogram.value.id
         });
         snackbarStore.success(t("app.imageDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};

const open = async (item?: IPictogram, type?: EPictogramType) => {
   try {
      if (item?.id) {
         pictogram.value.id = item?.id;
      }

      pictogramType.value = type;
      let title: any;
      if (type === EPictogramType.hazard) {
         title = enabled.value ? t("app.hazardUpdate") : t("app.hazardCreate");
      } else if (type === EPictogramType.mandatory) {
         title = enabled.value ? t("app.mandatoryUpdate") : t("app.mandatoryCreate");
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: title,
         loading: isLoading
      });

      if (confirm) {
         const payload: IPictogramStore = {
            id: pictogram.value.id,
            name: pictogram.value.name,
            description: pictogram.value.description,
            type: type!,
            status: pictogram.value.status,
            order: pictogram.value.order
         };

         if (upload.value.length) {
            await uploadImage({
               files: upload.value
            }).then((response) => {
               payload.image = response.data[0];
            });
         }

         if (enabled.value) {
            await updatePictogram(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createPictogram(payload);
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
   pictogram.value = { ...pictogramInitial };
   upload.value = [];
};

defineExpose({ open, isLoading });
</script>
