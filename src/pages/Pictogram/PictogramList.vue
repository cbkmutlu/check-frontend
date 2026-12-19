<template>
   <Container v-bind:loading="isLoading">
      <v-row>
         <v-col md="12">
            <InfoNotify>
               <div class="flex items-center text-xs">
                  {{ t("app.pictogramListInfo") }}
               </div>
            </InfoNotify>
         </v-col>
         <v-col md="6">
            <Header>
               <template v-slot:title>{{ t("app.hazardList") }}</template>
               <template v-slot:append>
                  <v-btn
                     v-bind:disabled="isLoading"
                     color="primary"
                     icon="$plus"
                     variant="flat"
                     @click="pictogramDialog?.open(undefined, EPictogramType.hazard)" />
               </template>
            </Header>

            <Content v-bind:loading="isPending && pictogramType === EPictogramType.hazard">
               <v-list class="rounded-sm">
                  <v-list-item v-if="hazardAll.length === 0">
                     <v-list-item-title>{{ t("app.noData") }}</v-list-item-title>
                  </v-list-item>

                  <ListDrag
                     v-else
                     v-model="hazardAll"
                     v-bind:show-order="10"
                     group="hazard"
                     @change="dragHandler(EPictogramType.hazard)"
                     @delete="(item) => deleteHandler(item, EPictogramType.hazard)"
                     @edit="(item) => pictogramDialog?.open(item, EPictogramType.hazard)" />
               </v-list>
            </Content>
         </v-col>
         <v-col md="6">
            <Header>
               <template v-slot:title>{{ t("app.mandatoryList") }}</template>
               <template v-slot:append>
                  <v-btn
                     v-bind:disabled="isLoading"
                     color="primary"
                     icon="$plus"
                     variant="flat"
                     @click="pictogramDialog?.open(undefined, EPictogramType.mandatory)" />
               </template>
            </Header>

            <Content v-bind:loading="isPending && pictogramType === EPictogramType.mandatory">
               <v-list class="rounded-sm">
                  <v-list-item v-if="mandatoryAll.length === 0">
                     <v-list-item-title>{{ t("app.noData") }}</v-list-item-title>
                  </v-list-item>

                  <ListDrag
                     v-else
                     v-model="mandatoryAll"
                     v-bind:show-order="10"
                     group="mandatory"
                     @change="dragHandler(EPictogramType.mandatory)"
                     @delete="(item) => deleteHandler(item, EPictogramType.mandatory)"
                     @edit="(item) => pictogramDialog?.open(item, EPictogramType.mandatory)" />
               </v-list>
            </Content>
         </v-col>
      </v-row>

      <PictogramDialog ref="pictogramDialog" />
   </Container>
</template>

<script lang="ts" setup>
import ListDrag from "@/components/Drag/ListDrag.vue";
import InfoNotify from "@/components/Notify/InfoNotify.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import { IPictogram, useDeletePictogram, useGetPictogramAll, useUpdatePictogramOrder } from "@/services/PictogramService";
const PictogramDialog = defineAsyncComponent(() => import("@/pages/Pictogram/PictogramDialog.vue"));

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();
const dataRender = useDataRender({ chunkSize: 10 });

// states
const hazardRaw = ref([] as IPictogram[]);
const hazardAll = dataRender.render(computed(() => hazardRaw.value));
const mandatoryRaw = ref([] as IPictogram[]);
const mandatoryAll = dataRender.render(computed(() => mandatoryRaw.value));
const pictogramDialog = ref<InstanceType<typeof PictogramDialog>>();
const pictogramType = ref();

// services
const { isLoading: hazardLoading } = useGetPictogramAll({
   params: {
      type: EPictogramType.hazard
   },
   onSuccess: (list) => {
      hazardRaw.value = list;
   }
});
const { isLoading: mandatoryLoading } = useGetPictogramAll({
   params: {
      type: EPictogramType.mandatory
   },
   onSuccess: (list) => {
      mandatoryRaw.value = list;
   }
});
const { mutateAsync: updatePictogramOrder, isPending } = useUpdatePictogramOrder({ invalidate: ["pictogram", "pictogramAll", pictogramType] });
const { mutateAsync: deletePictogram } = useDeletePictogram({ invalidate: ["pictogram", "pictogramAll", pictogramType] });

// status
const isLoading = computed(() => hazardLoading.value || mandatoryLoading.value);

// handlers
const deleteHandler = async (item: IPictogram, type: EPictogramType) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         pictogramType.value = type;
         await deletePictogram({ id: item.id });
         pictogramType.value = false;
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};

const dragHandler = async (type: EPictogramType) => {
   const data = type === EPictogramType.hazard ? hazardAll : mandatoryAll;
   const origin = data.value.map((item) => ({ ...item }));
   data.value = data.value.map((item, index) => ({ ...item, order: index + 1 }));

   const changed = data.value.filter((i) => origin.find((o) => o.id === i.id)?.order !== i.order);
   const payload: IOrderStore[] = changed.map((item) => ({ id: item.id, order: item.order }));

   pictogramType.value = type;
   await updatePictogramOrder(payload);
   pictogramType.value = false;
};
</script>
