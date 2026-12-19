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
               v-model="source.name"
               v-bind:rules="[appRules.required()]"
               v-ucwords />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.abbr')" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="source.abbr"
               v-bind:rules="[appRules.required()]"
               v-uppercase />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.color')" />
         </v-col>
         <v-col md="8">
            <v-color-picker
               v-model="source.color"
               v-bind:mode="'hex'"
               v-bind:swatches="swatches"
               class="mb-4 w-full border p-1 shadow-none [&_.v-color-picker-edit_.v-btn]:hidden [&_.v-color-picker-edit\_\_input]:m-0 [&_.v-color-picker-edit\_\_input_span]:hidden [&_.v-color-picker-swatches\_\_color_div]:border [&_.v-color-picker\_\_controls]:pb-0 [&_canvas]:h-24 [&_canvas]:w-full"
               show-swatches
               @update:mode="false" />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.image')" />
         </v-col>
         <v-col md="8">
            <ImageList
               v-bind:items="[source.image]"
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
import { ISource, ISourceStore, useCreateSource, useDeleteSourceImage, useGetSourceById, useUpdateSource, useUploadSourceImage } from "@/services/SourceService";

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const sourceInitial = { order: 0 } as ISource;
const source = ref({ ...sourceInitial });
const sourceId = computed(() => source.value.id);
const enabled = computed(() => !!sourceId.value);
const upload = ref([] as File[]);
const recordDialog = ref<InstanceType<typeof RecordDialog>>();
const swatches = [["#A52A2A"], ["#FF0000"], ["#FFA500"], ["#00AA00"], ["#00AAAA"], ["#808080"], ["#FFFFFF"], ["#800080"], ["#0000FF"]];

// services
const { isLoading } = useGetSourceById({
   enabled: enabled,
   params: {
      id: sourceId
   },
   onSuccess: (item) => {
      source.value = { ...item };
   }
});
const { mutateAsync: createSource } = useCreateSource();
const { mutateAsync: updateSource } = useUpdateSource();
const { mutateAsync: uploadImage } = useUploadSourceImage();
const { mutateAsync: deleteImage } = useDeleteSourceImage();

// handlers
const deleteImageHandler = async () => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteImage")
      });

      if (confirm) {
         await deleteImage({
            id: source.value.id
         });
         snackbarStore.success(t("app.imageDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};

const open = async (item?: ISource, name?: string) => {
   try {
      if (item?.id) {
         source.value.id = item?.id;
      }

      if (name) {
         source.value.name = name;
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: enabled.value ? t("app.sourceUpdate") : t("app.sourceCreate"),
         loading: isLoading
      });

      if (confirm) {
         const payload: ISourceStore = {
            id: source.value.id,
            name: source.value.name,
            abbr: source.value.abbr,
            color: source.value.color,
            order: source.value.order
         };

         if (upload.value.length) {
            await uploadImage({
               files: upload.value
            }).then((response) => {
               payload.image = response.data[0];
            });
         }

         if (enabled.value) {
            await updateSource(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createSource(payload);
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
   source.value = { ...sourceInitial };
   upload.value = [];
};

defineExpose({ open, isLoading });
</script>
